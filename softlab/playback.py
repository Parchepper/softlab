# SPDX-License-Identifier: GPL-3.0-or-later
"""Route managed shape animation when the armature's active Action or slot changes."""
from contextlib import contextmanager
import bpy
from bpy.app.handlers import persistent

from .binding import managed_tracks, slot_handle, uid

KIND = 'softlab_bake_type'
SOURCE = 'softlab_source_action'
SLOT = 'softlab_source_slot'
LABEL = 'softlab_clip_label'
MANUAL = 'softlab_manual_bake'
_busy = 0
_watched = {}
_object_count = -1


@contextmanager
def suspended():
    # The glTF exporter switches actions internally while gathering samples.
    global _busy
    _busy += 1
    try:
        yield
    finally:
        _busy -= 1


def source_for(origin, actions=None):
    if origin.kind != 'ACTION':
        return None
    source = (actions.get(origin.action_id) if actions is not None else
              next((a for a in bpy.data.actions if uid(a) == origin.action_id), None))
    if source is None or (origin.slot and not any(s.handle == origin.slot for s in source.slots)):
        raise ValueError('The original action or slot was removed. Resend the character.')
    if origin.end is not None and tuple(source.frame_range) != (origin.start, origin.end):
        raise ValueError('The action range changed. Resend the character or import a copy.')
    return source


def tag(action, origin, source):
    action[KIND] = origin.kind
    action[LABEL] = origin.label
    if source is not None:
        # A real Blender ID reference survives rename, reload and unassigning
        # the last rig user. An action copy is a distinct animation.
        action[SOURCE] = source
        action[SLOT] = origin.slot


def identity(action):
    kind = action.get(KIND, 'LEGACY')
    if kind == 'ACTION':
        source = action.get(SOURCE)
        if not isinstance(source, bpy.types.Action):
            return ('MISSING', uid(action), 0)
        return (kind, uid(source), action.get(SLOT, 0))
    return (kind, 0, 0)


def label(action):
    source = action.get(SOURCE)
    if isinstance(source, bpy.types.Action):
        return source.name
    return action.get(LABEL, 'Earlier bake')


def active_key(rig):
    ad = rig.animation_data
    if ad and ad.action:
        return ('ACTION', uid(ad.action), slot_handle(ad))
    return ('NONE', 0, 0)


def chosen_key(rig):
    manual = rig.get(MANUAL)
    return (manual, 0, 0) if manual else active_key(rig)


def select_mode(rig, key):
    if key[0] in ('ACTION', 'NONE'):
        if MANUAL in rig:
            del rig[MANUAL]
    else:
        rig[MANUAL] = key[0]


def meshes(rig):
    from .character import _rig
    for obj in bpy.data.objects:
        if obj.type == 'MESH' and obj.data.shape_keys and _rig(obj) == rig:
            yield obj


def tracks(rig):
    for obj in meshes(rig):
        for track, action, names in managed_tracks(obj.data):
            yield obj, track, action, names


def choices(rig, receipts=None):
    # Multiple skinned objects can have one physics action each for a clip.
    by_key = {}
    for _, _, action, _ in tracks(rig):
        by_key.setdefault(identity(action), action)
        if receipts is not None and action.get('softlab_bake_id'):
            receipts.add(action['softlab_bake_id'])
    return by_key


def _switch(rig):
    key = chosen_key(rig)
    for obj, track, action, names in tracks(rig):
        keys = obj.data.shape_keys
        if keys.library or not getattr(keys, 'is_editable', True) or keys.animation_data.use_tweak_mode:
            continue
        enabled = identity(action) == key
        if track.mute == enabled:
            track.mute = not enabled
        if not enabled:
            # Blender preserves the last value of channels on a muted track.
            # Clear only this bake's keys, including meshes absent in the new clip.
            for name in names:
                block = keys.key_blocks.get(name)
                if block and block.value != 0.0:
                    block.value = 0.0
        keys.update_tag()


def _rebuild():
    from .character import _rig
    global _object_count
    _object_count = len(bpy.data.objects)
    _watched.clear()
    for obj in bpy.data.objects:
        if obj.type != 'MESH' or not obj.data.shape_keys or not obj.data.shape_keys.animation_data:
            continue
        if not any(KIND in action for _, action, _ in managed_tracks(obj.data)):
            continue
        rig = _rig(obj)
        if rig and not rig.library:
            _watched[uid(rig)] = [rig.name, None]


@persistent
def update(*_):
    # The steady state is one ID/slot check per linked rig, without parsing
    # curves, touching vertices or rebuilding the dependency graph each frame.
    if _busy:
        return
    with suspended():
        if _object_count != len(bpy.data.objects):
            _rebuild()
        for rid, state in list(_watched.items()):
            rig = bpy.data.objects.get(state[0])
            if not rig or uid(rig) != rid:
                rig = next((o for o in bpy.data.objects if uid(o) == rid), None)
                if not rig:
                    del _watched[rid]
                    continue
                state[0] = rig.name
            current = active_key(rig)
            if current == state[1]:
                continue
            if state[1] is not None:
                select_mode(rig, current)
            _switch(rig)
            state[1] = current


@persistent
def refresh(*_):
    if _busy:
        return
    _rebuild()
    update()


def activate(context, rig, action):
    key = identity(action)
    if key[0] == 'MISSING':
        raise ValueError('The source action was removed.')
    if key[0] == 'ACTION':
        ad = rig.animation_data_create()
        if ad.use_tweak_mode:
            raise ValueError('Exit NLA Tweak Mode to switch actions.')
        source = action[SOURCE]
        slot = next((s for s in getattr(source, 'slots', ()) if s.handle == key[2]), None)
        if key[2] and not slot:
            raise ValueError('This rig action slot was removed.')
        ad.action = source
        if slot:
            ad.action_slot = slot
    select_mode(rig, key)
    refresh()
    context.view_layer.update()


def register():
    for group, fn in _handlers():
        if fn not in group:
            group.append(fn)


def unregister():
    global _object_count
    for group, fn in _handlers():
        if fn in group:
            group.remove(fn)
    _watched.clear()
    _object_count = -1


def _handlers():
    h = bpy.app.handlers
    return ((h.depsgraph_update_pre, update), (h.frame_change_pre, update),
            (h.load_post, refresh), (h.undo_post, refresh), (h.redo_post, refresh))
