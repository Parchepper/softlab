# SPDX-License-Identifier: GPL-3.0-or-later
"""Create a session-owned GLB on Blender's main thread."""
from contextlib import contextmanager
import json
import re
import struct

import bpy

from .binding import capture
from .playback import suspended
from .session import check_glb


def _rig(obj):
    """Prefer a mesh's skin binding over parenting, including on accessories."""
    if obj is None or obj.type not in {'MESH', 'ARMATURE'}:
        return None
    while obj:
        if obj.type == 'ARMATURE':
            return obj
        if obj.type == 'MESH':
            for mod in obj.modifiers:
                if mod.type == 'ARMATURE' and mod.object and mod.object.type == 'ARMATURE':
                    return mod.object
        obj = obj.parent
    return None


def selected_rig(context):
    if context.mode not in {'OBJECT', 'POSE'}:
        return None
    active = context.view_layer.objects.active
    if active and (context.mode == 'POSE' or active.select_get()):
        rig = _rig(active)
        if rig:
            return rig
    # An Outliner or box selection can have no active object.
    rig = None
    for obj in getattr(context, 'selected_objects', ()):
        candidate = _rig(obj)
        if candidate:
            if rig and rig != candidate:
                return None
            rig = candidate
    return rig


def _members(context, rig):
    layer = context.view_layer
    if not any(obj == rig for obj in layer.objects):
        raise ValueError('Include the armature collection in this view layer and try again.')
    meshes = [obj for obj in layer.objects
              if obj.type == 'MESH' and obj.data.polygons and _rig(obj) == rig
              and obj.visible_get(view_layer=layer)]
    if not meshes:
        raise ValueError('No visible mesh on this rig. Unhide the character or choose another rig.')
    objects = [rig, *meshes]
    # Include animated roots without pulling in sibling props or collection instances.
    seen = set(objects)
    for obj in (rig, *meshes):
        parent = obj.parent
        while parent and parent not in seen and parent.type == 'EMPTY' and parent.instance_type == 'NONE':
            seen.add(parent)
            objects.append(parent)
            parent = parent.parent
    return objects


def _transforms(item):
    kind = item.rotation_mode
    rotation = ('rotation_quaternion' if kind == 'QUATERNION' else
                'rotation_axis_angle' if kind == 'AXIS_ANGLE' else 'rotation_euler')
    return [(item, attr, tuple(getattr(item, attr))) for attr in ('location', rotation, 'scale')]


@contextmanager
def _export_group(context, objects):
    # The glTF exporter can change modes, sample integer frames and switch
    # actions. Restore state even if export fails midway through sampling.
    scene, layer = context.scene, context.view_layer
    mode, active = context.mode, layer.objects.active
    frame, subframe = scene.frame_current, scene.frame_subframe
    selected = {obj for obj in layer.objects if obj.select_get(view_layer=layer)}
    keys = {obj.data.shape_keys for obj in objects if obj.type == 'MESH' and obj.data.shape_keys}
    shapes = [(key, key.value) for data in keys for key in data.key_blocks]
    transforms = [v for obj in objects for v in _transforms(obj)]
    for bone in objects[0].pose.bones:
        transforms.extend(_transforms(bone))
    actions = []
    for owner in [*objects, *keys]:
        data = owner.animation_data
        if data:
            if data.use_tweak_mode:
                raise ValueError('Exit NLA Tweak Mode before sending this character.')
            tracks = [(t, t.mute, t.is_solo) for t in data.nla_tracks]
            actions.append((data, data.action, getattr(data, 'action_slot', None), data.use_nla, tracks))

    # The collection is a transient export filter. Never link it to the scene
    # or replace the user's selection to collect the rig's other meshes.
    group = bpy.data.collections.new('SoftLab Character')
    try:
        for obj in objects:
            group.objects.link(obj)
        if mode == 'POSE':
            bpy.ops.object.mode_set(mode='OBJECT')
        yield group.name
    finally:
        bpy.data.collections.remove(group)
        try:
            for data, action, slot, use_nla, tracks in actions:
                if data.action != action:
                    data.action = action
                if action and getattr(data, 'action_slot', None) != slot:
                    data.action_slot = slot
                if data.use_nla != use_nla:
                    data.use_nla = use_nla
                for track, mute, solo in tracks:
                    if track.mute != mute:
                        track.mute = mute
                    if track.is_solo != solo:
                        track.is_solo = solo
            scene.frame_set(frame, subframe=subframe)
            # Unkeyed channels may have been reset when the exporter changed actions.
            for item, attr, value in transforms:
                if tuple(getattr(item, attr)) != value:
                    setattr(item, attr, value)
            for key, value in shapes:
                if key.value != value:
                    key.value = value
        finally:
            for obj in layer.objects:
                if obj.select_get(view_layer=layer) != (obj in selected):
                    obj.select_set(obj in selected, view_layer=layer)
            if layer.objects.active != active:
                layer.objects.active = active
            if mode == 'POSE' and context.mode != 'POSE':
                bpy.ops.object.mode_set(mode='POSE')
            layer.update()


def snapshot(context, rig, motion, folder, binding=None):
    members = _members(context, rig)
    name = re.sub(r'[^\w.-]+', '-', rig.name)[:48].strip('._-') or 'Character'
    path = folder / f'SoftLab-{name}.glb'
    exporter = bpy.ops.export_scene.gltf
    try:
        props = exporter.get_rna_type().properties
    except (KeyError, RuntimeError, AttributeError):
        raise RuntimeError('Enable Blender’s bundled glTF 2.0 exporter or use Open GLB in SoftLab.') from None
    if 'collection' not in props or 'export_anim_single_armature' not in props:
        raise RuntimeError('This glTF exporter cannot isolate the rig. Use Open GLB in SoftLab.')
    with suspended(), _export_group(context, members) as group, capture(binding, members) as extra:
        # Disable Blender's option to try every action in the file when
        # only one armature is exported. Other rigs may have private clips.
        options = dict(
            filepath=str(path), check_existing=False, export_format='GLB',
            collection=group, use_active_scene=True, will_save_settings=False,
            export_apply=False, export_skins=True, export_all_influences=False,
            export_influence_nb=4, export_materials='EXPORT', export_image_format='AUTO',
            export_morph=True, export_morph_animation=True, export_animations=True,
            export_animation_mode=motion, export_frame_range=(motion == 'SCENE'),
            export_anim_scene_split_object=False, export_force_sampling=True,
            export_anim_single_armature=False, export_anim_slide_to_zero=True,
            export_rest_position_armature=True, export_current_frame=False,
            export_extras=False, export_lights=False, export_cameras=False,
            export_draco_mesh_compression_enable=False, **extra)
        result = exporter('EXEC_DEFAULT', **{k: v for k, v in options.items() if k in props})
        if 'FINISHED' not in result or not path.is_file():
            raise RuntimeError('The glTF export was cancelled. Try Open GLB in SoftLab.')
    with check_glb(path).open('rb') as f:
        f.seek(12)
        length, = struct.unpack('<I', f.read(4))
        f.seek(20)
        doc = json.loads(f.read(length))
    if not doc.get('meshes'):
        raise ValueError('No triangles were exported. Check the visible meshes on this armature.')
    if not any('skin' in node for node in doc.get('nodes', ())):
        raise ValueError('No skinned mesh was exported. Check Armature modifiers and vertex weights.')
    if binding:
        binding.finish(doc)
    return path
