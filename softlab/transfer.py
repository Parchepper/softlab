# SPDX-License-Identifier: GPL-3.0-or-later
"""Read only the new morph deltas and curves from SoftLab's appended GLB data."""
import json
import struct
import tempfile

import numpy as np

from .binding import points, signature, uid
from .character import _rig


def _check(condition, message='Invalid SoftLab shape data. Bake again.'):
    if not condition:
        raise ValueError(message)


class _GLB:
    def __init__(self, stream):
        self.stream = stream
        magic, version, size, n, label = struct.unpack('<4sIII4s', stream.read(20))
        _check((magic, version, label) == (b'glTF', 2, b'JSON') and 0 < n <= 16 * 1024**2)
        self.doc = json.loads(stream.read(n))
        self.size, label = struct.unpack('<I4s', stream.read(8))
        self.offset = stream.tell()
        self.begin = 0
        _check(label == b'BIN\0' and self.offset + self.size == size)

    def match(self, original):
        # The web writer leaves the complete original binary payload in place.
        # Check it in chunks so we don't have to load textures into memory.
        mismatch = 'This bake belongs to a different character snapshot.'
        self.begin = original.size
        _check(self.size > self.begin, mismatch)
        for offset in range(0, self.begin, 1024**2):
            count = min(1024**2, self.begin - offset)
            _check(self.stream.read(count) == original.stream.read(count), mismatch)

    def array(self, ref, count, dtype='<f4'):
        i = ref['bufferView']
        _check(0 <= i < len(self.doc['bufferViews']))
        view = self.doc['bufferViews'][i]
        start = view.get('byteOffset', 0)
        n = count * np.dtype(dtype).itemsize
        _check(view['buffer'] == 0 and 'byteStride' not in view and not ref.get('byteOffset')
               and n == view['byteLength'] and self.begin <= start <= self.size - n)
        self.stream.seek(self.offset + start)
        return np.frombuffer(self.stream.read(n), dtype=dtype, count=count)

    def floats(self, idx, count, kind='SCALAR'):
        _check(0 <= idx < len(self.doc['accessors']))
        acc = self.doc['accessors'][idx]
        _check(acc['componentType'] == 5126 and acc['type'] == kind and acc['count'] == count)
        if kind == 'SCALAR':
            _check('sparse' not in acc)
            values = self.array(acc, count)
        elif 'bufferView' in acc:
            _check('sparse' not in acc)
            values = self.array(acc, count * 3).reshape(count, 3)
        else:
            values = np.zeros((count, 3), dtype=np.float32)
            if 'sparse' in acc:
                s = acc['sparse']
                length = s['count']
                _check(0 < length <= count)
                dtype = {5121: 'u1', 5123: '<u2', 5125: '<u4'}[s['indices']['componentType']]
                ids = self.array(s['indices'], length, dtype)
                _check(ids[-1] < count and np.all(ids[1:] > ids[:-1]))
                values[ids] = self.array(s['values'], length * 3).reshape(length, 3)
        _check(np.isfinite(values).all())
        return values


class BatchPlans:
    """Private, bounded scratch space for already-validated plans in this operator only."""
    limit = 512 * 1024 ** 2
    memory = 16 * 1024 ** 2

    def __init__(self):
        self.mappings = {}
        self.entries = {}
        self.stream = tempfile.SpooledTemporaryFile(max_size=self.memory, mode='w+b')

    def close(self):
        if self.stream is not None:
            self.stream.close()
        self.entries.clear()
        self.mappings.clear()

    @staticmethod
    def _stamp(path):
        st = path.stat()
        return st.st_dev, st.st_ino, st.st_size, st.st_mtime_ns

    def store(self, source, path, binding, plans):
        if self.stream is None:
            return
        size = sum(a.nbytes for _, *arrays in plans for a in arrays)
        if self.stream.tell() + size > self.limit:
            return  # Re-plan overflow clips individually, still before each write.
        nodes = {link.object_id: index for index, link in binding.nodes.items()}
        try:
            if self.stream.tell() + size > self.memory:
                self.stream.rollover()
            rows = []
            for obj, *arrays in plans:
                fields = []
                for a in arrays:
                    # A slice of a weight track can have leading expression columns.
                    fields.append((self.stream.tell(), a.shape))
                    self.stream.write(np.ascontiguousarray(a, dtype=np.float32).data)
                rows.append((nodes[uid(obj)], fields))
            self.entries[path] = self._stamp(source), self._stamp(path), rows
        except OSError:
            # Disk space is optional. Never keep or use a partial plan.
            self.entries.clear()
            try:
                self.stream.close()
            except OSError:
                pass
            self.stream = None

    def read(self, source, path, binding, objects, rig):
        if path not in self.entries:
            return None
        src, dst, rows = self.entries.pop(path)
        _check(src == self._stamp(source) and dst == self._stamp(path),
               'The file changed after preflight. Review the selection again.')
        result = []
        seen = set()
        for index, fields in rows:
            obj = _destination(objects, rig, binding.nodes[index], seen)
            arrays = []
            for offset, shape in fields:
                self.stream.seek(offset)
                a = np.empty(shape, dtype=np.float32)
                _check(self.stream.readinto(a.data) == a.nbytes, 'Incomplete batch plan. Retry the bake.')
                arrays.append(a)
            result.append((obj, *arrays))
        return result


def _coordinates(bake, mesh, link, prims, old, total, mappings=None):
    # A Blender point may be split at UV, normal or material boundaries.
    # Preserve the original order and accumulate equal point IDs in double precision.
    base = points(mesh)
    key = link.mesh_id if mappings is not None else None
    mapping = mappings.get(key) if mappings is not None else None
    if mapping is None:
        ids = np.concatenate(link.indices).astype(np.intp, copy=False)
        divisor = np.maximum(np.bincount(ids, minlength=len(base)), 1)[:, None]
        if mappings is not None:
            mappings[key] = (ids, divisor)
    else:
        ids, divisor = mapping
    coords = np.empty((total - old, *base.shape), dtype=np.float32)
    delta = np.empty_like(base, dtype=np.float64)
    # Reuse one contiguous vector buffer across all targets of a multi-part mesh.
    joined = np.empty((len(ids), 3), dtype=np.float32) if len(prims) > 1 else None
    for i in range(old, total):
        pos = 0
        for p, indices in zip(prims, link.indices):
            part = bake.floats(p['targets'][i]['POSITION'], len(indices), 'VEC3')
            if joined is not None:
                joined[pos:pos+len(indices)] = part
                pos += len(indices)
        vectors = joined if joined is not None else part
        for col in range(3):
            delta[:, col] = np.bincount(ids, vectors[:, col], minlength=len(base))
        coords[i - old] = base + (delta / divisor) @ link.inverse
    _check(np.isfinite(coords).all())
    return coords


def _destination(objects, rig, link, seen):
    obj = objects.get(link.object_id)
    _check(obj and obj.type == 'MESH' and uid(obj.data) == link.mesh_id and _rig(obj) == rig,
           'An original mesh was removed or rebound. Send the character again.')
    mesh = obj.data
    _check(link.mesh_id not in seen and mesh.users == 1 and not mesh.library
           and getattr(mesh, 'is_editable', True) and getattr(obj, 'is_editable', True),
           f'{obj.name} needs an editable, single-user mesh. Use Import as New Copy.')
    seen.add(link.mesh_id)
    _check(len(mesh.vertices) == link.vertex_count and signature(mesh) == link.signature,
           f'{obj.name} geometry changed. Send the character again or use Import as New Copy.')
    return obj


def _scene(context, binding):
    scene = context.scene
    objects = {uid(obj): obj for obj in scene.objects}
    rig = objects.get(binding.rig_id)
    _check(uid(scene) == binding.scene_id and rig and rig.type == 'ARMATURE'
           and uid(rig.data) == binding.armature_id, 'Return to the original scene and rig or send it again.')
    _check(abs(scene.render.fps / scene.render.fps_base - binding.rate) < 1e-5,
           'Scene FPS changed since export. Restore it or send the character again.')
    return objects, rig


def _prepare(objects, rig, binding, original, bake, receipt, mappings):
    bake.match(original)
    src, dst = original.doc, bake.doc
    clip = dst['animations'][0]
    _check(clip['name'] == receipt['clip'])
    start = binding.origin(receipt).start
    samplers = {}
    for ch in clip['channels']:
        t = ch['target']
        if t['path'] == 'weights':
            _check(t['node'] not in samplers)
            samplers[t['node']] = clip['samplers'][ch['sampler']]
    # Discover affected nodes by comparing against the clean snapshot, never
    # by a key name prefix. Existing expression shapes and curves stay local.
    plans = []
    vertices = weights = 0
    seen = set()
    for index, node in enumerate(src['nodes']):
        if 'mesh' not in node:
            continue
        new_node = dst['nodes'][index]
        _check(node.get('name') == new_node.get('name'))
        before = src['meshes'][node['mesh']]['primitives']
        after = dst['meshes'][new_node['mesh']]['primitives']
        old = len(before[0].get('targets', ()))
        total = len(after[0].get('targets', ()))
        if old == total:
            continue
        link = binding.nodes.get(index)
        _check(link and index in samplers, 'No reliable vertex mapping for this mesh. Use Import as New Copy.')
        obj = _destination(objects, rig, link, seen)
        mesh = obj.data
        _check(0 < total - old <= 360 and len(before) == len(after) == len(link.indices))
        for p, q, ids in zip(before, after, link.indices):
            _check(p['attributes']['POSITION'] == q['attributes']['POSITION']
                   and len(ids) == src['accessors'][p['attributes']['POSITION']]['count']
                   and len(q['targets']) == total and q['targets'][:old] == p.get('targets', []))
        sampler = samplers[index]
        n = dst['accessors'][sampler['input']]['count']
        _check(sampler.get('interpolation', 'LINEAR') == 'LINEAR' and 2 <= n <= 216002)
        vertices += max(link.vertex_count, sum(map(len, link.indices))) * (total - old)
        weights += total * n
        _check(vertices <= 18000000 and weights <= 12000000, 'Bake too large for this mesh. Try Compressed.')
        times = bake.floats(sampler['input'], n)
        _check(times[0] == 0 and np.all(times[1:] > times[:-1]) and abs(times[-1] - receipt['duration']) < .001)
        frames = (start + times.astype(np.float64) * binding.rate).astype(np.float32)
        _check(np.all(frames[1:] > frames[:-1]), 'Move the action closer to frame zero and resend.')
        values = bake.floats(sampler['output'], n * total).reshape(n, total)[:, old:]
        _check(values.min() >= -1e-5 and values.max() <= 1.00001)
        coords = _coordinates(bake, mesh, link, after, old, total, mappings)
        plans.append((obj, coords, frames, values))
    _check(plans, 'No new physics shapes were found in the bake.')
    return plans


def prepare(context, binding, source, path, receipt, batch=None, preflight=False):
    objects, rig = _scene(context, binding)
    if batch and not preflight:
        cached = batch.read(source, path, binding, objects, rig)
        if cached is not None:
            return cached
    with source.open('rb') as src, path.open('rb') as dst:
        try:
            plans = _prepare(objects, rig, binding, _GLB(src), _GLB(dst), receipt,
                             batch.mappings if batch else None)
            if batch and preflight:
                batch.store(source, path, binding, plans)
            return plans
        except (KeyError, IndexError, TypeError, struct.error) as exc:
            raise ValueError('This GLB does not match the sent character. Send it again.') from exc
