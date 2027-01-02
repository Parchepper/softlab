# SPDX-License-Identifier: GPL-3.0-or-later
"""Session-only mapping between glTF primitives and Blender's original vertices."""
from contextlib import contextmanager
from dataclasses import dataclass
import hashlib
import json
import secrets
import re

import bpy
import numpy as np

_active = None
_OWNER = 'softlab_shapes_v1'
ACTION_LINKS = 'softlab_source_links_v1'


def uid(data):
    return getattr(data, 'session_uid', None) or data.as_pointer()


def points(mesh):
    keys = mesh.shape_keys
    source = keys.reference_key.points if keys else mesh.vertices
    result = np.empty((len(source), 3), dtype=np.float32)
    source.foreach_get('co', result.ravel())
    return result


def topology(mesh):
    digest = hashlib.blake2b(digest_size=20)
    digest.update(len(mesh.vertices).to_bytes(8, 'little'))
    for items, field in [(mesh.loops, 'vertex_index'), (mesh.polygons, 'loop_start')]:
        indices = np.empty(len(items), dtype=np.int32)
        items.foreach_get(field, indices)
        digest.update(indices)
    return digest.digest()


def signature(mesh, connectivity=None):
    digest = hashlib.blake2b(digest_size=20)
    digest.update(connectivity or topology(mesh))
    digest.update(points(mesh))
    return digest.digest()


def managed_tracks(mesh):
    keys = mesh.shape_keys
    ad = keys and keys.animation_data
    if ad:
        for track in ad.nla_tracks:
            if len(track.strips) != 1:
                continue
            strip = track.strips[0]
            action = strip.action
            if not action or not action.get(_OWNER) or not action.get('softlab_geometry'):
                continue
            try:
                names = json.loads(action[_OWNER])
                if isinstance(names, list) and names and all(
                    isinstance(n, str) and n.startswith('SoftLab_') for n in names
                ):
                    yield track, action, names
            except (ValueError, TypeError):
                continue


@dataclass
class MeshLink:
    object_id: int
    mesh_id: int
    vertex_count: int
    signature: bytes
    topology: bytes
    indices: list
    inverse: np.ndarray


def slot_handle(owner):
    return getattr(getattr(owner, 'action_slot', None), 'handle', 0)


def curve_digest(action, slot=0):
    """Snapshot only animation data, never names, UI selection or current values."""
    modes = bpy.types.Keyframe.bl_rna.properties['interpolation'].enum_items
    bezier = modes['BEZIER'].value
    if hasattr(action, 'slots'):
        curves = (curve for layer in action.layers for strip in layer.strips
                  for bag in strip.channelbags if not slot or bag.slot_handle == slot
                  for curve in bag.fcurves)
    else:
        curves = action.fcurves
    digest = hashlib.blake2b(digest_size=16)
    for curve in curves:
        keys = curve.keyframe_points
        samples = curve.sampled_points
        digest.update(repr((curve.data_path, curve.array_index, curve.mute, curve.extrapolation,
                            tuple(m.type for m in curve.modifiers), len(keys), len(samples))).encode())
        if keys:
            co = np.empty(len(keys) * 2, dtype=np.float32)
            keys.foreach_get('co', co)
            digest.update(co)
            interp = np.empty(len(keys), dtype=np.int32)
            keys.foreach_get('interpolation', interp)
            digest.update(interp)
            # A change in the Graph Editor can alter the motion between
            # unmodified keys. Only include handles used by a Bézier segment.
            segments = interp[:-1] == bezier
            if segments.any():
                for name, span in (('handle_right', slice(None, -1)), ('handle_left', slice(1, None))):
                    keys.foreach_get(name, co)
                    digest.update(co.reshape(-1, 2)[span][segments])
            if np.any((interp != bezier) & (interp != modes['CONSTANT'].value) &
                      (interp != modes['LINEAR'].value)):
                for name in ('easing', 'amplitude', 'back', 'period'):
                    values = np.empty(len(keys), dtype=np.int32 if name == 'easing' else np.float32)
                    keys.foreach_get(name, values)
                    digest.update(values)
        if samples:
            co = np.empty(len(samples) * 2, dtype=np.float32)
            samples.foreach_get('co', co)
            digest.update(co)
    return digest.hexdigest()


@dataclass(frozen=True)
class Origin:
    kind: str
    label: str
    start: float
    action_id: int = 0
    slot: int = 0
    end: float = None
    curves: str = ''

    @property
    def key(self):
        return (self.kind, self.action_id, self.slot)


class SceneBinding:
    def __init__(self, context, rig, motion):
        s = context.scene
        self.scene_id = uid(s)
        self.rig_id = uid(rig)
        self.armature_id = uid(rig.data)
        self.rig_name = rig.name
        self.rate = s.render.fps / s.render.fps_base
        self.start = s.frame_start
        self.actions = {}
        self.rig_actions = {}
        self.aliases = {}
        self.clips = []
        self.motion = motion
        self.nodes = {}
        self.has_previous = False
        self.attribute = '_SOFTLAB_' + secrets.token_hex(6).upper()
        self.by_name = {}
        self.complete = True
        self.regions = None
        self.source_links = {}

    def clip_targets(self, rig, previous):
        """Re-use real Action references. Copies and distinct slots have separate identities."""
        refs = rig.get(ACTION_LINKS, {})
        tokens = {uid(a): token for token, a in refs.items() if isinstance(a, bpy.types.Action)}
        targets = []
        for _, origin in self.clips:
            identifier = None
            if origin.kind == 'ACTION':
                token = tokens.setdefault(origin.action_id, secrets.token_hex(12))
                identifier = f'action:{token}:{origin.slot}'
                self.source_links[identifier] = (token, origin)
            elif origin.kind == 'TIMELINE':
                identifier = 'scene:timeline'
            targets.append(dict(kind=origin.kind, label=origin.label, slot=origin.slot,
                                replacing=origin.key in previous, id=identifier,
                                applied=previous.get(origin.key, {}).get('softlab_bake_id')))
        # A glTF clip that can't be distinguished from another one must not
        # silently target the same action when staged separately.
        for target in targets:
            if target['id'] and sum(t['id'] == target['id'] for t in targets) > 1:
                target['kind'] = 'AMBIGUOUS'
        for target in targets:
            if target['kind'] == 'AMBIGUOUS':
                target['id'] = None
        return targets

    def save_links(self, rig, metadata):
        # Opening the editor alone never adds a user to an action. Keep
        # references only for keyed curves and recipes still in the setup.
        wanted = {entry['id'] for key in ('blendTracks', 'bakeRecords', 'overrides','clothingOverrides')
                  for entry in metadata.get(key, ())}
        tokens = {i.split(':')[1] for i in wanted if re.fullmatch(r'action:[0-9a-f]{24}:-?[0-9]+', i)}
        refs = rig.get(ACTION_LINKS, {})
        keep = {k: a for k, a in refs.items() if k in tokens and isinstance(a, bpy.types.Action)}
        for identifier in wanted.intersection(self.source_links):
            token, origin = self.source_links[identifier]
            action = next((a for a in bpy.data.actions if uid(a) == origin.action_id), None)
            if action is not None:
                keep[token] = action
        if keep:
            if set(keep) != set(refs.keys()) or any(refs.get(k) != a for k, a in keep.items()):
                rig[ACTION_LINKS] = keep
        elif ACTION_LINKS in rig:
            del rig[ACTION_LINKS]

    def add_actions(self, obj):
        ad = obj.animation_data
        if ad is None or self.motion != 'ACTIONS':
            return
        def remember(owner, *labels):
            action = owner.action
            if not action or action.get(_OWNER):
                return
            start, end = action.frame_range
            for label in (action.name, *labels):
                self.actions.setdefault(label, start)
            if uid(obj) != self.rig_id:
                return
            slot = slot_handle(owner)
            item = Origin('ACTION', action.name, start, uid(action), slot, end, curve_digest(action, slot))
            self.rig_actions.setdefault(action.name, set()).add(item)
            for label in labels:
                self.aliases.setdefault(label, set()).add(item)

        remember(ad)
        for track in ad.nla_tracks:
            for strip in track.strips:
                remember(strip, track.name, strip.name)

    def finish(self, doc):
        for i, node in enumerate(doc.get('nodes', [])):
            if 'mesh' in node:
                target = self.by_name.get(node.get('name'))
                if target is not None:
                    self.nodes[i] = target
                else:
                    self.complete = False
        self.by_name.clear()

        for i, clip in enumerate(doc.get('animations', [])):
            label = clip.get('name') or f'Animation_{i + 1}'
            if self.motion == 'SCENE':
                origin = Origin('TIMELINE', 'Timeline', float(self.start))
            else:
                candidates = self.rig_actions.get(label) or self.aliases.get(label) or set()
                if len(candidates) == 1:
                    origin, = candidates
                elif candidates:
                    origin = Origin('AMBIGUOUS', label, 0)
                else:
                    # A mesh-only channel has no armature action to follow.
                    origin = Origin('CLIP:' + label, label, self.actions.get(label, 0.0))
            self.clips.append((label, origin))

    def origin(self, receipt):
        label = re.sub(r'_Baked(?:_[0-9]+)?$', '', receipt['clip'])
        index = receipt.get('source_index')
        if index is None:
            # Older editors did not send the selected glTF animation index.
            matches = [i for i, (name, _) in enumerate(self.clips) if name == label]
            if len(matches) > 1:
                raise ValueError('Duplicate clip names. Resend the character with unique action names.')
            index = matches[0] if matches else -1
        if index == -1 and label in ('Sway', 'Settle', 'Nudge'):
            return Origin('TEST:' + label, label, float(self.start))
        if not 0 <= index < len(self.clips) or self.clips[index][0] != label:
            raise ValueError('The returned animation does not match the sent clips. Send the rig again.')
        result = self.clips[index][1]
        if result.kind == 'AMBIGUOUS' or sum(other.key == result.key for _, other in self.clips) > 1:
            raise ValueError('Multiple rig slots match this clip. Send a single slot or use Timeline.')
        return result


class glTF2ExportUserExtension:
    """Observed by Blender only during an export with the matching caller ID."""

    def gather_attribute_keep(self, attr, settings):
        if _active and settings.get('gltf_export_id') == _active.attribute:
            # Preserve SoftLab's usual export policy for all other custom data.
            attr.keep = attr.attr_name == _active.attribute

    def gather_actions_hook(self, obj, params, settings):
        # Muting previous shapes removes their geometry. Filter their generated
        # actions too, so they never appear as motions in the next session.
        if not _active or settings.get('gltf_export_id') != _active.attribute:
            return
        if hasattr(params, 'actions'):
            for key, groups in list(params.actions.items()):
                if groups and groups[0].action.get(_OWNER):
                    del params.actions[key]
        elif hasattr(params, 'blender_actions'):
            params.blender_actions = [a for a in params.blender_actions if not a.get(_OWNER)]

    def gather_node_hook(self, node, obj, settings):
        binding = _active
        if not binding or settings.get('gltf_export_id') != binding.attribute or node.mesh is None:
            return
        # Pop the temporary attribute before the glTF buffer is serialized.
        # The GLB and any saved setups remain independent of the session.
        ids = [p.attributes.pop(binding.attribute, None) for p in node.mesh.primitives]
        if obj.type != 'MESH' or any(a is None for a in ids):
            return
        mesh = obj.data
        if node.name in binding.by_name:
            binding.by_name[node.name] = None
            return
        mapping = []
        for p, a in zip(node.mesh.primitives, ids):
            if a.type != 'SCALAR' or a.component_type != 5126 or a.count != p.attributes['POSITION'].count:
                return
            indices = np.frombuffer(a.buffer_view.data, dtype='<f4')
            if (len(indices) != a.count or not np.isfinite(indices).all() or
                    indices.min() < 0 or indices.max() >= len(mesh.vertices) or
                    not np.array_equal(indices, indices.astype(np.int32))):
                return
            mapping.append(indices.astype(np.int32))
        # Exporter bakes the object transform into skinned positions, then
        # converts Z-up to Y-up. Translation never contributes to a delta.
        linear = np.array(obj.matrix_world.to_3x3()) if node.skin is not None else np.eye(3)
        if settings['gltf_yup']:
            linear = np.array(((1, 0, 0), (0, 0, 1), (0, -1, 0))) @ linear
        if not np.isfinite(linear).all() or np.linalg.cond(linear) > 1e8:
            return
        connectivity = topology(mesh)
        binding.by_name[node.name] = MeshLink(
            uid(obj), uid(mesh), len(mesh.vertices), signature(mesh, connectivity),
            connectivity, mapping, np.linalg.inv(linear).T)


@contextmanager
def capture(binding, members):
    """Stamp point indices for this export only and restore the active attribute."""
    global _active
    if not binding or __package__ not in bpy.context.preferences.addons:
        yield {}
        return
    temporary, muted = [], []
    try:
        _active = binding
        seen = set()
        for obj in members:
            binding.add_actions(obj)
            if obj.type != 'MESH' or obj.data in seen:
                continue
            mesh = obj.data
            seen.add(mesh)
            if mesh.shape_keys:
                binding.add_actions(mesh.shape_keys)
            if mesh.library or not getattr(mesh, 'is_editable', True):
                continue
            for track, action, names in managed_tracks(mesh):
                binding.has_previous = True
                for name in names:
                    k = mesh.shape_keys.key_blocks.get(name)
                    if k and not k.mute:
                        muted.append(k)
                        k.mute = True
            attr_index = mesh.attributes.active_index
            a = mesh.attributes.new(binding.attribute, 'FLOAT', 'POINT')
            temporary.append((mesh, attr_index))
            a.data.foreach_set('value', np.arange(len(mesh.vertices), dtype=np.float32))
        yield dict(export_attributes=True, gltf_export_id=binding.attribute)
    finally:
        _active = None
        for mesh, index in temporary:
            a = mesh.attributes.get(binding.attribute)
            if a is not None:
                mesh.attributes.remove(a)
            if mesh.attributes.active_index != index and index >= 0:
                mesh.attributes.active_index = index
        for key in muted:
            key.mute = False
