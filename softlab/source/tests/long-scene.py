# SPDX-License-Identifier: GPL-3.0-or-later
"""Run with the extension enabled in background Blender and npm ci in source/."""
from pathlib import Path
import json
import subprocess
import time

import bpy
import bl_ext.user_default.softlab as addon

ctx, ops = bpy.context, bpy.ops.softlab
assert bpy.app.background and not bpy.data.filepath
# 3608/30 seconds is slightly longer than 3608 frames as a float32.
duration = 3608
s = ctx.scene
s.render.fps = 30
s.frame_start, s.frame_end = 0, duration
ctx.window_manager.softlab_motion = 'SCENE'
ctx.window_manager.softlab_match_timing = True
bpy.ops.mesh.primitive_uv_sphere_add(segments=12, ring_count=8)
body = ctx.active_object
bpy.ops.object.armature_add()
rig = ctx.active_object
bone = rig.pose.bones[0]
body.parent = rig
body.modifiers.new('Motion', 'ARMATURE').object = rig
body.vertex_groups.new(name=bone.name).add(list(range(len(body.data.vertices))), 1, 'REPLACE')
for frame in [*range(0, duration, 15), duration]:
    bone.location.x = .14 if frame // 15 % 2 else 0
    bone.keyframe_insert('location', frame=frame)
s.frame_set(129, subframe=.5)
assert ops.send_selected() == {'FINISHED'}
session = addon._session
for _ in range(200):
    addon._tick()
    if session.url:
        break
    time.sleep(.05)
assert session.url
app = Path(addon.__file__).with_name('app')
config = dict(origin=session.url.split('/#')[0], key=session.key, wasm=str(app / 'character.wasm'), frames=duration)
subprocess.run(['node', str(Path(__file__).with_suffix('.mjs'))], input=json.dumps(config),
               text=True, timeout=180, check=True)
addon._tick()
assert session.result
assert ops.apply_bake() == {'FINISHED'}
assert s.frame_current == 129 and s.frame_subframe == .5
track, = body.data.shape_keys.animation_data.nla_tracks
strip, = track.strips
assert strip.frame_start == 0 and abs(strip.frame_end - duration) < .001
assert ops.import_bake() == {'FINISHED'}
end = duration - int(session.result['loop'])
assert (s.frame_preview_start, s.frame_preview_end) == (0, end), (session.result, s.frame_preview_end, end)
assert ops.end_session() == {'FINISHED'}
print('PASS  Two-minute compressed timeline, original rig and new copy preview range', bpy.app.version)
