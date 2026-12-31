# SPDX-License-Identifier: GPL-3.0-or-later
"""Run in a clean background Blender process with SoftLab enabled and npm ci in source/."""
import json
from pathlib import Path
import struct
import subprocess
import time

import bpy
import bl_ext.user_default.softlab as addon

ctx = bpy.context
s = ctx.scene
assert bpy.app.background and not bpy.data.filepath
app = Path(addon.__file__).with_name('app')
ops = bpy.ops.softlab
s.render.fps = 24
s.frame_start, s.frame_end = 7, 19
ctx.window_manager.softlab_motion = 'SCENE'
assert bpy.ops.import_scene.gltf(filepath=str(app / 'Mica.glb')) == {'FINISHED'}
suit, belly = (s.objects[n] for n in ('Suit', 'Belly'))
rig = suit.find_armature()
action = rig.animation_data.action
suit.data.materials.append(bpy.data.materials.new('Trim'))
for polygon in list(suit.data.polygons)[::2]:
    polygon.material_index = 1
suit.shape_key_add(name='Basis', from_mix=False)
expression = suit.shape_key_add(name='SoftLab_001', from_mix=False)
for frame, weight in [(7, .2), (19, .8)]:
    expression.value = weight
    expression.keyframe_insert('value', frame=frame)
face = suit.data.shape_keys.animation_data.action
s.frame_set(12, subframe=.25)
original_weight = expression.value
objects = set(s.objects)
for obj in ctx.selected_objects:
    obj.select_set(False)
suit.select_set(True)
ctx.view_layer.objects.active = suit
assert ops.send_selected() == {'FINISHED'}
session = addon._session
assert any(len(link.indices) == 2 for link in session.binding.nodes.values())
for _ in range(150):
    addon._tick()
    assert not session.error
    if session.url:
        break
    time.sleep(.1)
assert session.url
config = dict(origin=session.url.split('/#')[0], key=session.key, wasm=str(app / 'character.wasm'))
subprocess.run(['node', str(Path(__file__).with_suffix('.mjs'))], input=json.dumps(config),
               text=True, timeout=90, check=True)
addon._tick()
assert session.binding.regions.count == 2, session.binding.regions.error
assert rig.softlab_region_store and suit.softlab_mesh_key and belly.softlab_mesh_key
snapshot = rig.softlab_region_store
assert session.result and ops.apply_bake.poll() and ops.import_bake.poll()
suit.select_set(False)
cube = s.objects['Cube']
cube.select_set(True)
ctx.view_layer.objects.active = cube
belly.name = 'Renamed'
# Detect a changed second mesh before either can be modified.
x = belly.data.vertices[0].co.x
belly.data.vertices[0].co.x += .1
try:
    assert ops.apply_bake() == {'CANCELLED'}
except RuntimeError as exc:
    assert 'geometry changed' in str(exc), exc
belly.data.vertices[0].co.x = x
assert not belly.data.shape_keys and len(suit.data.shape_keys.key_blocks) == 2
for _ in range(2):
    assert ops.apply_bake() == {'FINISHED'}
    assert ctx.active_object == cube and not cube.data.shape_keys
    assert objects == set(s.objects) and rig.animation_data.action == action
    assert (s.frame_current, s.frame_subframe, s.render.fps) == (12, .25, 24)
    assert suit.data.shape_keys.animation_data.action == face
    assert abs(expression.value - original_weight) < 1e-5
    for obj, initial in ((suit, 2), (belly, 1)):
        keys = obj.data.shape_keys
        assert len(keys.key_blocks) == initial + 16
        track, = keys.animation_data.nla_tracks
        strip, = track.strips
        assert (strip.frame_start, strip.frame_end) == (7, 19)
        s.frame_set(15)
        assert abs(keys.key_blocks[initial + 10].value - 1) < 1e-5
        s.frame_set(12, subframe=.25)
suit.select_set(True)
ctx.view_layer.objects.active = suit
for mute in (True, False):
    assert ops.toggle_physics() == {'FINISHED'}
    for obj, initial in ((suit, 2), (belly, 1)):
        assert all(k.mute == mute for k in list(obj.data.shape_keys.key_blocks)[initial:])
    assert not expression.mute
    assert abs(expression.value - original_weight) < 1e-5
assert ops.send_selected() == {'FINISHED'}
with addon._session.source.open('rb') as file:
    length, = struct.unpack_from('<I', file.read(20), 12)
    doc = json.loads(file.read(length))
assert max(len(m['primitives'][0].get('targets', [])) for m in doc['meshes']) == 1
assert abs(expression.value - original_weight) < 1e-5
for _ in range(150):
    addon._tick()
    if addon._session.url:
        break
    time.sleep(.05)
config.update(origin=addon._session.url.split('/#')[0], key=addon._session.key, restore=True)
subprocess.run(['node', str(Path(__file__).with_suffix('.mjs'))], input=json.dumps(config),
               text=True, timeout=90, check=True)
assert rig.softlab_region_store == snapshot
belly.hide_set(True)
assert ops.send_selected() == {'FINISHED'}
assert addon._session.binding.regions.warning and rig.softlab_region_store == snapshot
belly.hide_set(False)
assert ops.end_session() == {'FINISHED'}
print('SoftLab original-character test passed', bpy.app.version)
