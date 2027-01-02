# SPDX-License-Identifier: GPL-3.0-or-later
"""Install physics on the original Key datablock, leaving authored actions active."""
import hashlib
import json
import math

import bpy
import numpy as np

from . import playback
from .binding import _OWNER, curve_digest, managed_tracks, uid
from .transfer import prepare


def _digest(keys, names):
    # Avoid replacing an artist's edits or a different key with a familiar name.
    digest = hashlib.blake2b(digest_size=16)
    for name in names:
        key = keys.key_blocks.get(name)
        if not key or key.relative_key != keys.reference_key or key.vertex_group:
            return ''
        coords = np.empty(len(key.points) * 3, dtype=np.float32)
        key.points.foreach_get('co', coords)
        digest.update(coords)
    return digest.hexdigest()


def _animation_digest(action, strip):
    # Track mute is controlled by automatic action switching. Strip retiming,
    # blending and edits to the generated animation belong to the artist.
    return repr((curve_digest(action), strip.frame_start, strip.frame_end,
                 strip.action_frame_start, strip.action_frame_end, strip.scale, strip.repeat,
                 strip.blend_type, strip.extrapolation, strip.use_reverse, strip.mute,
                 strip.use_auto_blend, strip.blend_in, strip.blend_out,
                 strip.use_animated_influence, strip.use_animated_time, len(strip.modifiers)))


def _validate(obj, match):
    mesh = obj.data
    keys = mesh.shape_keys
    if not keys:
        return []
    if keys.library or not keys.use_relative or keys.reference_key != keys.key_blocks[0]:
        raise ValueError(f'{obj.name} needs editable, relative shape keys. Use Import as New Copy.')
    ad = keys.animation_data
    if ad and (ad.use_tweak_mode or not ad.use_nla or any(t.is_solo for t in ad.nla_tracks)):
        raise ValueError(f'Enable NLA playback on {obj.name} and exit Solo or Tweak Mode first.')
    previous = [item for item in managed_tracks(mesh) if playback.identity(item[1]) == match]
    # A second strip on the same track removes it from managed_tracks().
    # Stacking another bake would then evaluate both sets of shape keys.
    if len(previous) > 1 or (ad and any(
            strip.action and strip.action.get(_OWNER) and playback.identity(strip.action) == match
            for track in ad.nla_tracks if len(track.strips) > 1 for strip in track.strips)):
        raise ValueError(f'Previous SoftLab strips on {obj.name} were rearranged. Use Import as New Copy.')
    for track, action, names in previous:
        recorded = action.get('softlab_animation')
        if recorded and recorded != _animation_digest(action, track.strips[0]):
            raise ValueError(f'Previous SoftLab animation on {obj.name} was edited. Use Import as New Copy.')
        if (action.get('softlab_geometry') != _digest(keys, names) or
                any(k.name not in names and k.relative_key.name in names for k in keys.key_blocks)):
            raise ValueError(f'Previous SoftLab keys on {obj.name} were edited or referenced. Use Import as New Copy.')
        paths = {keys.key_blocks[n].path_from_id('value') for n in names}
        if any(f.data_path in paths for f in ad.drivers):
            raise ValueError(f'Previous SoftLab keys on {obj.name} are driven. Use Import as New Copy.')
    return previous


def _write_curves(action, keys, names, frames, values):
    slot = None
    if hasattr(action, 'slots'):
        slot = action.slots.new('KEY', keys.name)
        strip = action.layers.new('SoftLab').strips.new(type='KEYFRAME')
        curves = strip.channelbag(slot, ensure=True).fcurves
    else:
        action.id_root = 'KEY'
        curves = action.fcurves
    linear = bpy.types.Keyframe.bl_rna.properties['interpolation'].enum_items['LINEAR'].value
    interp = np.full(len(frames), linear, dtype=np.int32)
    co = np.empty((len(frames), 2), dtype=np.float32)
    co[:, 0] = frames
    for index, name in enumerate(names):
        curve = curves.new(data_path=keys.key_blocks[name].path_from_id('value'), index=0)
        co[:, 1] = values[:, index]
        k = curve.keyframe_points
        k.add(len(frames))
        k.foreach_set('co', co.ravel())
        k.foreach_set('interpolation', interp)
        curve.update()
    return slot


def _remove(obj, track, action, names):
    keys = obj.data.shape_keys
    if track is not None:
        keys.animation_data.nla_tracks.remove(track)
    if action and not action.users:
        bpy.data.actions.remove(action)
    for name in reversed(names):
        key = keys.key_blocks.get(name)
        if key is not None:
            obj.shape_key_remove(key)


class _Update:
    """Stage a whole replacement before detaching any previous SoftLab data."""
    def __init__(self, obj, coords, frames, values, match):
        self.obj = obj
        self.coords = coords
        self.frames = frames
        self.values = values
        self.previous = _validate(obj, match)
        keys = obj.data.shape_keys
        self.had_keys = keys is not None
        self.had_ad = bool(keys and keys.animation_data)
        self.active = obj.active_shape_key.name if obj.active_shape_key else None
        self.names = []
        self.action = self.track = None

    def stage(self, origin, source, muted):
        obj = self.obj
        if not self.had_keys:
            obj.shape_key_add(name='Basis', from_mix=False)
        keys = obj.data.shape_keys
        short = origin.label.encode('utf8')[:36].decode('utf8', 'ignore')
        for i, xyz in enumerate(self.coords, 1):
            key = obj.shape_key_add(name=f'SoftLab_{short}_{i:03d}', from_mix=False)
            self.names.append(key.name)
            key.relative_key = keys.reference_key
            key.points.foreach_set('co', xyz.ravel())
            key.value = 0
            key.mute = muted
        self.action = bpy.data.actions.new('SoftLab · ' + origin.label)
        playback.tag(self.action, origin, source)
        slot = _write_curves(self.action, keys, self.names, self.frames, self.values)
        self.action[_OWNER] = json.dumps(self.names)
        self.action['softlab_geometry'] = _digest(keys, self.names)
        ad = keys.animation_data_create()
        self.track = ad.nla_tracks.new()
        self.track.name = 'SoftLab · ' + origin.label
        start, end = float(self.frames[0]), float(self.frames[-1])
        strip = self.track.strips.new(self.action.name, math.floor(start), self.action)
        if slot:
            strip.action_slot = slot
        strip.blend_type = 'REPLACE'
        strip.extrapolation = 'NOTHING'
        # Keep fractional source samples when the recording and scene FPS differ.
        strip.frame_start = start
        strip.frame_end = end
        strip.action_frame_start = start
        strip.action_frame_end = end
        strip.scale = 1.0
        if abs(strip.frame_start - start) > .001 or abs(strip.frame_end - end) > .001:
            raise ValueError('Blender could not fit the animation strip to the source range.')
        self.action['softlab_animation'] = _animation_digest(self.action, strip)

    def rollback(self):
        obj = self.obj
        _remove(obj, self.track, self.action, self.names)
        keys = obj.data.shape_keys
        if keys and not self.had_ad:
            keys.animation_data_clear()
        if keys and not self.had_keys:
            obj.shape_key_remove(keys.reference_key)
        self.restore()

    def restore(self):
        obj = self.obj
        if obj.data.shape_keys:
            keys = obj.data.shape_keys
            obj.active_shape_key_index = max(0, keys.key_blocks.find(self.active)) if self.active else 0
            keys.update_tag()
        obj.data.update()


def _plan_bake(context, binding, source, path, receipt, batch=None, preflight=False):
    # Resolve and validate every destination before adding even a Basis key.
    origin = binding.origin(receipt)
    action = playback.source_for(origin)
    if action and origin.curves and curve_digest(action, origin.slot) != origin.curves:
        raise ValueError('The original action keys changed. Resend the character or import a copy.')
    plans = prepare(context, binding, source, path, receipt, batch, preflight)
    rig = next(o for o in context.scene.objects if uid(o) == binding.rig_id)
    updates = [_Update(*plan, origin.key) for plan in plans]
    updated = {uid(u.obj) for u in updates}
    old_keys = []
    retire = []
    # Repainting a clip may remove its influence on an entire mesh. Clear
    # that clip's obsolete tracks only on original meshes in this snapshot.
    # Hidden outfits, excluded collections and newly added parts may have
    # independent bakes for the same action and were never sent for editing.
    sent = {link.object_id: link.mesh_id for link in binding.nodes.values()}
    for obj in playback.meshes(rig):
        for _, _, names in managed_tracks(obj.data):
            old_keys.extend(obj.data.shape_keys.key_blocks.get(name) for name in names)
        if uid(obj) in updated or sent.get(uid(obj)) != uid(obj.data):
            continue
        if any(playback.identity(a) == origin.key for _, a, _ in managed_tracks(obj.data)):
            if obj.data.users != 1 or obj.data.library or not getattr(obj.data, 'is_editable', True):
                raise ValueError(f'Cannot replace the previous bake on {obj.name}. Make this mesh single-user.')
            retire.extend((obj, prior) for prior in _validate(obj, origin.key))
    muted = bool(old_keys) and all(k is not None and k.mute for k in old_keys)
    return rig, origin, action, updates, retire, muted


def preflight_bake(context, binding, source, path, receipt, batch=None):
    _plan_bake(context, binding, source, path, receipt, batch, preflight=True)


def refresh_bakes(context):
    playback.refresh()
    scene = context.scene
    scene.frame_set(scene.frame_current, subframe=scene.frame_subframe)
    context.view_layer.update()


def apply_bake(context, binding, source, path, receipt, batch=None):
    rig, origin, action, updates, retire, muted = _plan_bake(context, binding, source, path, receipt, batch)
    staged = []
    with playback.suspended():
        try:
            for u in updates:
                staged.append(u)
                u.stage(origin, action, muted)
                if receipt.get('id'):
                    u.action['softlab_bake_id'] = receipt['id']
        except Exception:
            for u in reversed(staged):
                u.rollback()
            raise
        for u in updates:
            for prior in u.previous:
                _remove(u.obj, *prior)
            u.restore()
        for obj, prior in retire:
            _remove(obj, *prior)
            obj.data.update()
        # A bake for a stashed clip must not switch the user's current action.
        playback.select_mode(rig, origin.key)
    if batch is None:
        refresh_bakes(context)
    return sum(len(u.names) for u in updates), len(updates), float(updates[0].frames[0]), float(updates[0].frames[-1])
