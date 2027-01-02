# SPDX-License-Identifier: GPL-3.0-or-later
"""Persist masks on an armature object and translate between GLB and mesh vertex order."""
import base64
import hashlib
import json
import math
import os
import re
import secrets
import weakref
import zlib

import bpy
import numpy as np

from .binding import topology, uid
from .character import _rig

FORMAT = 'myolab-regions-v2'
LIMIT = 1_000_000
PAIR = np.dtype([('id', '<u4'), ('weight', '<f4')])
COLORS = ('#3df9b5', '#ffa372', '#ba99ff', '#59caff', '#ff82b8', '#ffda62', '#8be0f1',
          '#a7ed6e', '#fc7972', '#799cff', '#e3ae81', '#e878fc', '#78cc98', '#d3ddf7',
          '#ecbbfa', '#c6cd61')
RANGES = dict(brushSize=(5, 150, 1), brushWeight=(1, 100, 1), brushFalloff=(0, 100, 1),
              smoothStrength=(0, 100, 1), rigStiffness=(0, 100, .01),
              rigDamping=(0, 100, .01), rigCohesion=(0, 100, .01), rigGravity=(0, 2, .0005),
              rigTravel=(.5, 15, .005))


def _require(ok, message='Invalid SoftLab region data.'):
    if not ok:
        raise ValueError(message)


def _json(data):
    return json.dumps(data, separators=(',', ':'), ensure_ascii=True, allow_nan=False)


def _publish(path, data):
    tmp = path.with_suffix('.tmp')
    tmp.write_text(_json(data), 'ascii')
    os.replace(tmp, path)


def _blend_tracks(tracks):
    # Only validated metadata crosses the local bridge in either direction.
    _require(isinstance(tracks, list) and len(tracks) <= 256)
    ids, result, count = set(), [], 0
    for track in tracks:
        _require(isinstance(track, dict))
        name, mode = track.get('id'), track.get('interpolation')
        keys, enabled = track.get('keys'), track.get('enabled')
        _require(isinstance(name, str) and 0 < len(name.encode('utf-16-le')) <= 1024 and name not in ids)
        ids.add(name)
        _require(type(enabled) is bool and mode in ('linear', 'smooth', 'hold'))
        _require(isinstance(keys, list) and len(keys) > 0)
        count += len(keys)
        _require(count <= 16000)
        previous = -1
        for pair in keys:
            _require(isinstance(pair, list) and len(pair) == 2)
            tick, value = pair
            _require(type(tick) is int and previous < tick <= 432000)
            _require(type(value) is int and 0 <= value <= 100)
            previous = tick
        result.append(dict(id=name, enabled=enabled, interpolation=mode, keys=keys))
    return result


LOOSE = ('skirt','dress','cape')
FABRICS = ('garment', *LOOSE)


def _fabric(role, value):
    _require(isinstance(value,dict) and role in FABRICS, 'Invalid fabric settings.')
    limits = dict(pin=(0,95), stiffness=(0,100), damping=(0,100), gravity=(0,200),
                  inertia=(0,100), travel=(5,600), wind=(-100,100))
    for k,v in value.items():
        if k == 'layer':
            _require(type(v) is int and 0 <= v <= 4, 'Invalid garment layer.')
        elif k == 'clearance':
            _require(type(v) in (int,float) and 0 <= v <= 30 and int(v*2)==v*2)
        else:
            _require(role in LOOSE and k in limits and type(v) is int and limits[k][0] <= v <= limits[k][1])
    return dict(value)


def _sweeps(src, dst):
    skin = src.get('skinFriction', 0)
    _require(type(skin) is int and 0 <= skin <= 100, 'Invalid skin friction.')
    if skin:
        dst['skinFriction'] = skin
    if 'fabric' in src:
        f = src['fabric']
        _require(isinstance(f, dict) and f.get('mode') in ('off', 'detect', 'correct')
                 and type(f.get('self')) is bool and type(f.get('between')) is bool
                 and type(f.get('gap')) in (int, float) and 0.5 <= f['gap'] <= 20
                 and int(f['gap']*2) == f['gap']*2
                 and type(f.get('passes')) is int and 1 <= f['passes'] <= 5
                 and type(f.get('limit')) is int and 1 <= f['limit'] <= 60, 'Invalid fabric collisions.')
        dst['fabric'] = {k: f[k] for k in ('mode', 'self', 'between', 'gap', 'passes', 'limit')}
        friction = f.get('friction', 0)
        detail = f.get('detail', 'full')
        _require(type(f.get('adaptive', True)) is bool, 'Invalid adaptive refinement setting.')
        if f.get('adaptive') is False:
            dst['fabric']['adaptive'] = False
        _require(type(friction) is int and 0 <= friction <= 100, 'Invalid fabric friction.')
        _require(detail in ('full', 'balanced', 'fast'), 'Invalid collision detail.')
        if friction:
            dst['fabric']['friction'] = friction
        if detail != 'full':
            dst['fabric']['detail'] = detail
    _require(type(src.get('swept', False)) is bool, 'Invalid swept collision mode.')
    threshold = src.get('threshold', 4)
    _require(type(threshold) is int and 0 <= threshold <= 30, 'Invalid sweep threshold.')
    if src.get('swept'):
        dst.update(swept=True, threshold=threshold)


def _metadata(data):
    _require(data['format'] == FORMAT and type(data['enabled']) is bool)
    items = data['regions']
    _require(isinstance(items, list) and 1 <= len(items) <= len(COLORS))
    _require(type(data['active']) is int and 0 <= data['active'] < len(items))
    names, colors, result = set(), set(), []
    for item in items:
        name, color, enabled = item['name'], item['color'], item['enabled']
        _require(isinstance(name, str) and name.strip() == name and 0 < len(name) <= 40
                 and min(map(ord, name)) >= 32 and name.lower() not in names)
        _require(color in COLORS and color not in colors and type(enabled) is bool)
        # Older files keep their original, one-sided brush behaviour.
        _require(isinstance(item['parameters'], dict))
        symmetry = item['parameters'].get('brushSymmetry', False)
        _require(type(symmetry) is bool)
        params = {'brushSymmetry': symmetry}
        settings = {'brushFalloff': 40, 'smoothStrength': 50, **item['parameters']}
        for key, (low, high, step) in RANGES.items():
            v = settings[key]
            _require(type(v) in (int, float) and low <= v <= high and abs(v/step - round(v/step)) < 1e-5)
            params[key] = v
        names.add(name.lower())
        colors.add(color)
        meta = dict(name=name, color=color, enabled=enabled, parameters=params)
        # Generation identity and optional preset pairing are independent.
        # Both stay with the region through brush edits and renaming.
        for key in ('promoTarget', 'switchAs'):
            if key not in item:
                continue
            target = item[key]
            _require(isinstance(target, str) and target.isascii() and target.isalpha()
                     and target.islower() and len(target) <= 24)
            meta[key] = target
        result.append(meta)
    out = dict(format=FORMAT, active=data['active'], enabled=data['enabled'], regions=result)
    if 'surface' in data:
        opts = data['surface']
        _require(isinstance(opts, dict) and type(opts.get('version')) is int and opts['version'] == 1
                 and type(opts.get('enabled')) is bool and type(opts.get('gap')) is int
                 and 1 <= opts['gap'] <= 250 and type(opts.get('strength')) is int
                 and 0 <= opts['strength'] <= 100, 'Invalid clothing settings.')
        # Store roles with the persistent object and material block, never a
        # transient glTF node number or any executable solver addresses.
        out['surface'] = dict(version=1, enabled=opts['enabled'], gap=opts['gap'], strength=opts['strength'])
        _require(type(opts.get('muted',False)) is bool)
        if opts.get('muted'):
            out['surface']['muted']=True
        if 'binding' in opts:
            _require(opts['binding'] in ('distance', 'prefer', 'strict'), 'Invalid garment binding mode.')
            if opts['binding'] != 'distance':
                out['surface']['binding'] = opts['binding']
        if 'contact' in opts:
            contact = opts['contact']
            _require(isinstance(contact, dict) and contact.get('mode') in ('off', 'detect', 'correct')
                     and type(contact.get('clearance')) in (int, float) and 0 <= contact['clearance'] <= 30
                     and int(2 * contact['clearance']) == 2 * contact['clearance']
                     and type(contact.get('limit')) is int and 1 <= contact['limit'] <= 60,
                     'Invalid clothing collision settings.')
            out['surface']['contact'] = dict(mode=contact['mode'], clearance=contact['clearance'], limit=contact['limit'])
            _sweeps(contact, out['surface']['contact'])
    if 'clothingOverrides' in data:
        rows = data['clothingOverrides']
        _require('surface' in out and isinstance(rows,list) and len(rows)<=256)
        seen, accepted = set(), []
        for row in rows:
            _require(isinstance(row,dict))
            key = row.get('id')
            _require(isinstance(key,str) and len(key)<=128 and key not in seen and
                     re.fullmatch(r'action:[a-f0-9]{24}:-?\d+|scene:timeline|source:\d+-[a-f0-9]{1,8}:\d+',key))
            seen.add(key)
            _require(all(type(row.get(k)) is bool for k in ('enabled','follow','muted')))
            _require(type(row.get('strength')) is int and 0<=row['strength']<=100)
            _require(isinstance(row.get('fabrics'),list) and 0<len(row['fabrics'])<=4096)
            checked=dict(id=key,enabled=row['enabled'],follow=row['follow'],muted=row['muted'],
                         strength=row['strength'],fabrics=[])
            for pair in row['fabrics']:
                _require(isinstance(pair,list) and len(pair)==2 and pair[0] in FABRICS)
                role, style=pair
                checked['fabrics'].append([role,None if style is None else _fabric(role,style)])
            if 'contact' in row:
                c=row['contact']
                _require(isinstance(c,dict) and c.get('mode') in ('off','detect','correct') and
                         type(c.get('clearance')) in (int,float) and 0<=c['clearance']<=30 and
                         int(c['clearance']*2)==c['clearance']*2 and type(c.get('limit')) is int and 1<=c['limit']<=60)
                checked['contact']=dict(mode=c['mode'],clearance=c['clearance'],limit=c['limit'])
                _sweeps(c, checked['contact'])
            accepted.append(checked)
        out['clothingOverrides']=accepted
    if 'frameRate' in data:
        rate = data['frameRate']
        _require(type(rate) in (int, float) and (rate == 0 or 1 <= rate <= 120))
        out['frameRate'] = rate
    if 'overrides' in data:
        rows = data['overrides']
        _require(isinstance(rows, list) and len(rows) <= 256)
        seen, overrides = set(), []
        for row in rows:
            _require(isinstance(row, dict) and type(row.get('enabled')) is bool)
            key, parts = row.get('id'), row.get('regions')
            _require(isinstance(key, str) and len(key) <= 128 and key not in seen and
                     re.fullmatch(r'action:[a-f0-9]{24}:-?\d+|scene:timeline|source:\d+-[a-f0-9]{1,8}:\d+', key))
            seen.add(key)
            _require(isinstance(parts, list) and len(parts) == len(colors))
            remaining, checked = colors.copy(), []
            for part in parts:
                _require(isinstance(part, dict) and type(part.get('enabled')) is bool
                         and part.get('color') in remaining and isinstance(part.get('parameters'), dict))
                remaining.remove(part['color'])
                values = {}
                for field, (low, high, step) in RANGES.items():
                    if not field.startswith('rig'):
                        continue
                    v = part['parameters'].get(field)
                    _require(type(v) in (int, float) and low <= v <= high and abs(v/step - round(v/step)) < 1e-5)
                    values[field] = v
                item = dict(color=part['color'], enabled=part['enabled'], parameters=values)
                if 'switchAs' in part:
                    link = part['switchAs']
                    _require(isinstance(link, str) and re.fullmatch('[a-z]{1,24}', link))
                    item['switchAs'] = link
                checked.append(item)
            overrides.append(dict(id=key, enabled=row['enabled'], regions=checked))
        out['overrides'] = overrides
    if 'blendTracks' in data:
        out['blendTracks'] = _blend_tracks(data['blendTracks'])
    if 'bakeRecords' in data:
        records = data['bakeRecords']
        _require(isinstance(records, list) and len(records) <= 256)
        checked, ids = [], set()
        for record in records:
            _require(isinstance(record, dict))
            key = record['id']
            _require(isinstance(key, str) and 0 < len(key) <= 128 and key not in ids)
            ids.add(key)
            _require(isinstance(record['recipe'], str) and re.fullmatch(r'[a-f0-9]{16}', record['recipe']))
            _require(type(record['loop']) is bool and type(record['fps']) is int
                     and record['fps'] in (5, 10, 15, 24, 30, 60)
                     and record['quality'] in ('auto', 'compressed', 'high', 'exact'))
            _require(isinstance(record['result'], str) and
                     re.fullmatch('[a-zA-Z0-9_.-]{1,200}', record['result']))
            checked.append(dict(id=key, recipe=record['recipe'], loop=record['loop'],
                                fps=record['fps'], quality=record['quality'], result=record['result']))
        out['bakeRecords'] = checked
    return out


def _decode(item, n):
    blob = item['data']
    _require(isinstance(blob, str) and len(blob) <= 4 * math.ceil(n*4/3))
    raw = base64.b64decode(blob, validate=True)
    if item['encoding'] == 'full':
        _require(len(raw) == n * 4)
        vector = np.frombuffer(raw, '<f4')
    else:
        _require(item['encoding'] == 'pairs' and len(raw) % 8 == 0 and len(raw) <= n * 4)
        pairs = np.frombuffer(raw, PAIR)
        ids = pairs['id']
        _require(not len(ids) or (ids[-1] < n and np.all(ids[1:] > ids[:-1])))
        vector = np.zeros(n, '<f4')
        vector[ids] = pairs['weight']
    _require(np.all((vector >= 0) & (vector <= 1)))
    return vector


def _encode(values):
    used = np.flatnonzero(values)
    if 2*len(used) < len(values):
        pairs = np.empty(len(used), PAIR)
        pairs['id'], pairs['weight'] = used, values[used]
        return dict(encoding='pairs', data=base64.b64encode(pairs).decode('ascii'))
    return dict(encoding='full', data=base64.b64encode(values).decode('ascii'))


def _unpack(encoded, n):
    _require(isinstance(encoded, str) and len(encoded) < 6*n + 1024)
    stream = zlib.decompressobj()
    raw = stream.decompress(base64.b64decode(encoded, validate=True), n*4+1)
    _require(stream.eof and not stream.unused_data and len(raw) == n*4)
    values = np.frombuffer(raw, '<f4')
    _require(np.all((values >= 0) & (values <= 1)))
    return values


def _editable(obj):
    return not obj.library and getattr(obj, 'is_editable', True)


class RegionSync:
    """Only the Blender main thread reads or changes these object properties."""
    def __init__(self, binding, folder):
        self.binding = weakref.proxy(binding)
        self.folder = folder
        self.revision = 0
        self.error = ''
        self.warning = ''
        self.count = 0
        self.mapping = {}
        self._packed = None
        self.layout = [(i, j, len(ids)) for i, link in binding.nodes.items()
                       for j, ids in enumerate(link.indices)]
        self.n = sum(length for _, _, length in self.layout)
        restored = None
        try:
            rig, objects = self._targets()
            _require(_editable(rig), 'This rig is read-only. Use Save setup for a JSON backup.')
            _require(binding.complete and 0 < self.n <= LIMIT,
                     'Vertex mapping is incomplete. Use Save setup for a JSON backup.')
            if rig.softlab_region_store:
                restored = self._restore(json.loads(rig.softlab_region_store), objects)
                self.count = len(restored['regions'])
        except Exception as exc:
            self.warning = (str(exc) if type(exc) is ValueError else
                            'Cannot read saved regions. The original setup is protected.')
        _publish(folder / 'regions.json', dict(revision=0, layout=self.layout,
                                             setup=restored, warning=self.warning))

    def _targets(self):
        scene = next((s for s in bpy.data.scenes if uid(s) == self.binding.scene_id), None)
        _require(scene, 'Reopen the original scene and send the character again.')
        objects = {uid(o): o for o in scene.objects}
        rig = objects.get(self.binding.rig_id)
        _require(rig and rig.type == 'ARMATURE' and uid(rig.data) == self.binding.armature_id,
                 'Original armature unavailable. Send the character again.')
        return rig, objects

    def _order(self, node, part):
        # Canonical order is by Blender point ID within a material primitive.
        # This also preserves two different masks on either side of a seam.
        if (node, part) not in self.mapping:
            ids = self.binding.nodes[node].indices[part]
            points, inverse = np.unique(ids, return_inverse=True)
            token = hashlib.blake2b(points.astype('<u4'), digest_size=16).hexdigest()
            self.mapping[node, part] = (token, len(points), inverse.ravel().astype(np.int32))
        return self.mapping[node, part]

    def _restore(self, saved, objects):
        _require(saved['version'] == 1)
        setup = _metadata(saved)
        blocks = saved['blocks']
        _require(isinstance(blocks, list) and len(blocks) <= 4096)
        lookup, offsets = {}, {}
        pos = 0
        for node, part, n in self.layout:
            obj = objects[self.binding.nodes[node].object_id]
            if obj.softlab_mesh_key:
                lookup.setdefault(obj.softlab_mesh_key, set()).add(node)
            offsets[node, part] = slice(pos, pos+n)
            pos += n
        vectors = np.zeros((len(setup['regions']), self.n), dtype='<f4')
        pins = None
        ordering = []
        claimed = set()
        selected = []
        for block in blocks:
            candidates = lookup.get(block['key'], set())
            _require(len(candidates) == 1,
                     'A painted mesh is hidden, missing or duplicated. Restore it and resend. Saved regions are protected.')
            node, = candidates
            link = self.binding.nodes[node]
            _require(link.topology.hex() == block['topology'],
                     'Painted mesh topology changed. Saved regions are protected.')
            matches = [j for j in range(len(link.indices)) if self._order(node, j)[0] == block['vertices']]
            part = matches[0] if len(matches) == 1 else block['part']
            _require(part in matches and (node, part) not in claimed,
                     'Painted material boundaries changed. Saved regions are protected.')
            claimed.add((node, part))
            if 'surfaceRole' in block:
                role = block['surfaceRole']
                _require('surface' in setup and role in ('body', 'detail', *FABRICS))
                row = [node, part, role]
                if 'fabric' in block:
                    row.append(_fabric(role, block['fabric']))
                selected.append(row)
                ordering.append(block.get('surfaceOrder',len(ordering)))
            _, size, inverse = self._order(node, part)
            if 'clothingPins' in block:
                _require(block.get('surfaceRole') in FABRICS)
                if pins is None:
                    pins=np.zeros(self.n,dtype='<f4')
                pins[offsets[node,part]]=_unpack(block['clothingPins'],size)[inverse]
            _require(len(block['layers']) == len(vectors))
            for values, blob in zip(vectors, block['layers']):
                if blob is not None:
                    values[offsets[node, part]] = _unpack(blob, size)[inverse]
        setup['vertices'] = self.n
        if 'surface' in setup:
            assigned = {row[2] for row in selected}
            _require('body' in assigned and assigned.intersection(FABRICS), 'Incomplete saved clothing setup.')
            # Settings follow object identity even when the GLB exporter
            # visits material primitives or objects in a different order.
            _require(sorted(ordering)==list(range(len(selected))))
            selected=[part for _,part in sorted(zip(ordering,selected))]
            setup['surface']['parts'] = selected
            for row in setup.get('clothingOverrides',()):
                _require([s[0] for s in row['fabrics']]==[p[2] for p in selected if p[2] in FABRICS])
            if pins is not None:
                setup['clothingPins']=_encode(pins)
        for region, values in zip(setup['regions'], vectors):
            region.update(_encode(values))
        return setup

    def _save(self, msg):
        _require(not self.warning, self.warning)
        rig, objects = self._targets()
        _require(_editable(rig), 'This armature is read-only.')
        data = msg['setup']
        meta = _metadata(data)
        _require(data['vertices'] == self.n and isinstance(msg['layout'], list)
                 and len(msg['layout']) == len(self.layout))
        layout = [tuple(p) for p in msg['layout']]
        _require(sorted(layout) == sorted(self.layout), 'These regions belong to another mesh layout.')
        # Unchanged masks already have validated, seam-merged compressed
        # values. Reuse only the last acknowledged layout and revision.
        prior = {}
        count = 0
        if 'baseRevision' in msg:
            _require(self._packed and not self.error and msg['baseRevision'] == self.revision
                     and self._packed[0] == layout, 'Sync again to refresh all masks.')
            _, count, prior = self._packed

        def decode(item, eligible):
            if item.get('reuse') is True:
                _require(eligible and 'data' not in item and 'encoding' not in item)
                return None
            return _decode(item, self.n)

        layers = [decode(item, i < count) for i, item in enumerate(data['regions'])]
        has_pins = 'clothingPins' in data
        pins = decode(data['clothingPins'], bool(count)) if has_pins else None
        _require(not has_pins or 'surface' in meta)
        next_packed = {}
        ordering={}
        roles, fabrics = {}, {}
        if 'surface' in meta:
            selected = data['surface'].get('parts')
            _require(isinstance(selected, list) and 2 <= len(selected) <= len(layout))
            allowed = {(i,j) for i,j,_ in layout}
            for row in selected:
                _require(isinstance(row,list) and len(row) in (3,4) and type(row[0]) is int and type(row[1]) is int)
                i,j,role = row[:3]
                _require((i,j) in allowed and (i,j) not in roles and role in ('body','detail',*FABRICS))
                if len(row)==4:
                    fabrics[i,j] = _fabric(role,row[3])
                ordering[i,j]=len(roles)
                roles[i,j] = role
            _require('body' in roles.values() and set(roles.values()).intersection(FABRICS))
            for row in meta.get('clothingOverrides',()):
                _require([s[0] for s in row['fabrics']]==[r for r in roles.values() if r in FABRICS])
        blocks, tokens, checked = [], {}, {}
        keys = [objects[link.object_id].softlab_mesh_key for link in self.binding.nodes.values()
                if link.object_id in objects]
        pos = 0
        for node, part, n in layout:
            previous, old_anchor = prior.get((node, part), ([None] * count, None))
            masks = [previous[i] if values is None else values[pos:pos+n] for i, values in enumerate(layers)]
            anchor = (pins[pos:pos+n] if pins is not None else old_anchor) if has_pins else None
            if isinstance(anchor, np.ndarray) and not np.any(anchor):
                anchor = None
            if anchor is not None:
                _require(roles.get((node, part)) in FABRICS, 'Pins must belong to a fabric part.')
            pos += n
            if (node, part) not in roles and not any(isinstance(v, str) or
                                                     (v is not None and np.any(v)) for v in masks):
                continue
            link = self.binding.nodes[node]
            obj = objects.get(link.object_id)
            if node not in checked:
                _require(obj and obj.type == 'MESH' and _editable(obj)
                         and uid(obj.data) == link.mesh_id and _rig(obj) == rig and not obj.data.is_editmode
                         and topology(obj.data) == link.topology,
                         'A painted mesh changed or cannot be edited. Use Save setup before resending.')
                key = obj.softlab_mesh_key or secrets.token_hex(16)
                _require(keys.count(key) <= 1, 'Duplicate painted mesh. Hide the extra copy and resend.')
                checked[node] = key
                if not obj.softlab_mesh_key:
                    tokens[obj] = key
            vertices, size, inverse = self._order(node, part)
            packed = []
            for v in masks:
                if v is None or isinstance(v, str):
                    packed.append(v)
                    continue
                if not np.any(v):
                    packed.append(None)
                    continue
                weights = np.zeros(size, dtype='<f4')
                np.maximum.at(weights, inverse, v)
                packed.append(base64.b64encode(zlib.compress(weights, 2)).decode('ascii'))
            blocks.append(dict(key=checked[node], part=part, topology=link.topology.hex(),
                               vertices=vertices, layers=packed))
            if (node, part) in roles:
                blocks[-1]['surfaceRole'] = roles[node,part]
                blocks[-1]['surfaceOrder'] = ordering[node,part]
            if anchor is not None:
                if not isinstance(anchor, str):
                    weights = np.zeros(size, dtype='<f4')
                    np.maximum.at(weights, inverse, anchor)
                    anchor = base64.b64encode(zlib.compress(weights, 2)).decode('ascii')
                blocks[-1]['clothingPins'] = anchor
            next_packed[node, part] = (packed, anchor)
            if (node, part) in fabrics:
                blocks[-1]['fabric'] = fabrics[node,part]
        # Validate and encode the entire edit before touching the saved setup.
        serialized = _json(dict(version=1, blocks=blocks, **meta))
        self.binding.save_links(rig, meta)
        for obj, key in tokens.items():
            obj.softlab_mesh_key = key
        if rig.softlab_region_store != serialized:
            rig.softlab_region_store = serialized
        self.count = len(layers)
        self._packed = (layout, self.count, next_packed)

    def flush(self):
        receipt = self.folder / 'regions-revision.json'
        if not receipt.exists():
            return False
        rev = json.loads(receipt.read_text('ascii'))['revision']
        if rev <= self.revision:
            return False
        message = json.loads((self.folder / 'regions.json').read_bytes())
        if message.get('revision') != rev:
            return False  # another atomic write in progress
        try:
            self._save(message)
            self.error = ''
        except Exception as exc:
            self.error = (str(exc) if type(exc) is ValueError else
                          'Region sync failed. Use Save setup to keep a JSON backup.')
        self.revision = rev
        _publish(self.folder / 'regions-ack.json', dict(revision=rev, error=self.error))
        return True
