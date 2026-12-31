# SPDX-License-Identifier: GPL-3.0-or-later
"""Run in a new background Blender process with the extension enabled."""
import json
from pathlib import Path
import struct
import tempfile
import time

import bpy
import bl_ext.user_default.softlab as addon

ctx = bpy.context
scene = ctx.scene
ops = bpy.ops.softlab
assert bpy.app.background and not bpy.data.filepath
assert ops.open_glb.poll() and not ops.send_selected.poll()
sample = Path(addon.__file__).with_name('app') / 'Mica.glb'
scene.render.fps = 24
scene.frame_start, scene.frame_end = 7, 19
assert bpy.ops.import_scene.gltf(filepath=str(sample)) == {'FINISHED'}
rig = next(o for o in scene.objects if o.type == 'ARMATURE')
meshes = [o for o in scene.objects if o.type == 'MESH' and o.find_armature() == rig]
body, hidden = meshes[:2]
for obj in ctx.selected_objects:
    obj.select_set(False)
hidden.hide_set(True)
body.select_set(True)
ctx.view_layer.objects.active = body
scene.frame_set(10, subframe=.125)
objects, collections = set(scene.objects), set(bpy.data.collections)
action = rig.animation_data.action


def send(motion):
    ctx.window_manager.softlab_motion = motion
    assert ops.send_selected() == {'FINISHED'}
    s = addon._session
    assert s.from_scene and s.work in s.source.parents
    assert (scene.frame_current, scene.frame_subframe) == (10, .125)
    assert set(scene.objects) == objects and set(bpy.data.collections) == collections
    assert rig.animation_data.action == action
    with s.source.open('rb') as f:
        length, = struct.unpack_from('<I', f.read(20), 12)
        doc = json.loads(f.read(length))
    assert len(doc['skins']) == 1
    nodes = [node for node in doc['nodes'] if 'mesh' in node]
    assert len(nodes) == len(meshes) - 1
    assert not any(n['name'] in ('Cube', hidden.name) for n in nodes)
    return s, doc


s, doc = send('ACTIONS')
assert len(doc['animations']) == 2
assert ctx.active_object == body and set(ctx.selected_objects) == {body}
for _ in range(150):
    addon._tick()
    assert not s.error, s.error
    if s.url:
        break
    time.sleep(.1)
assert s.url
with tempfile.TemporaryDirectory() as tmp:
    output = Path(tmp) / 'Source.glb'
    assert ops.save_source(filepath=str(output)) == {'FINISHED'}
    assert output.read_bytes() == s.source.read_bytes()

body.select_set(False)
rig.select_set(True)
ctx.view_layer.objects.active = rig
bpy.ops.object.mode_set(mode='POSE')
timeline, doc = send('SCENE')
assert ctx.mode == 'POSE' and ctx.active_object == rig
assert not s.work.exists()
clip, = doc['animations']
inputs = [doc['accessors'][k['input']] for k in clip['samplers']]
assert min(a['min'][0] for a in inputs) == 0
assert abs(max(a['max'][0] for a in inputs) - .5) < .00001

# Exercise state restoration when an export is interrupted.
try:
    with addon.character._export_group(ctx, [rig, body]):
        scene.frame_set(17)
        raise InterruptedError()
except InterruptedError:
    pass
assert ctx.mode == 'POSE' and set(bpy.data.collections) == collections
assert (scene.frame_current, scene.frame_subframe) == (10, .125)
bpy.ops.object.mode_set(mode='OBJECT')
for mesh in meshes:
    mesh.hide_set(True)
try:
    result = ops.send_selected()
    assert result == {'CANCELLED'}
except RuntimeError as exc:
    assert 'No visible mesh' in str(exc)
assert addon._session == timeline and timeline.source.exists()
assert ops.open_glb(filepath=str(sample)) == {'FINISHED'}
fallback = addon._session
assert not fallback.from_scene and not timeline.work.exists()
assert fallback.source == sample and not ops.save_source.poll()
assert ops.end_session() == {'FINISHED'}
assert sample.exists() and not fallback.work.exists()
print('SoftLab scene and file workflows passed', bpy.app.version)
