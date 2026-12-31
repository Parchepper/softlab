# SPDX-License-Identifier: GPL-3.0-or-later
"""Read only the new morph deltas and curves from SoftLab's appended GLB data."""
import json
import struct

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


def _coordinates(bake, mesh, link, prims, old, total):
    # A Blender point may be split at UV, normal or material boundaries.
    # Average only the exports of the very same point. Never weld by location.
    base = points(mesh)
    counts = np.bincount(np.concatenate(link.indices), minlength=len(base))
    divisor = np.maximum(counts, 1)[:, None]
    coords = np.empty((total - old, *base.shape), dtype=np.float32)
    delta = np.empty_like(base, dtype=np.float64)
    for i in range(old, total):
        delta.fill(0)
        for p, indices in zip(prims, link.indices):
            vectors = bake.floats(p['targets'][i]['POSITION'], len(indices), 'VEC3')
            np.add.at(delta, indices, vectors)
        coords[i - old] = base + (delta / divisor) @ link.inverse
    _check(np.isfinite(coords).all())
    return coords


def _prepare(context, binding, original, bake, receipt):
    scene = context.scene
    objects = {uid(obj): obj for obj in scene.objects}
    rig = objects.get(binding.rig_id)
    _check(uid(scene) == binding.scene_id and rig and rig.type == 'ARMATURE'
           and uid(rig.data) == binding.armature_id, 'Return to the original scene and rig or send it again.')
    _check(abs(scene.render.fps / scene.render.fps_base - binding.rate) < 1e-5,
           'Scene FPS changed since export. Restore it or send the character again.')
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
        coords = _coordinates(bake, mesh, link, after, old, total)
        plans.append((obj, coords, frames, values))
    _check(plans, 'No new physics shapes were found in the bake.')
    return plans


def prepare(context, binding, source, path, receipt):
    with source.open('rb') as src, path.open('rb') as dst:
        try:
            return _prepare(context, binding, _GLB(src), _GLB(dst), receipt)
        except (KeyError, IndexError, TypeError, struct.error) as exc:
            raise ValueError('This GLB does not match the sent character. Send it again.') from exc
