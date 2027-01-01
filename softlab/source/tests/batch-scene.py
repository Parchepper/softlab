# SPDX-License-Identifier: GPL-3.0-or-later
"""Blender 5.3, background, extension installed and source npm dependencies available."""
from pathlib import Path
from unittest.mock import patch
import json
import subprocess
import tempfile
import time

import bpy
import bl_ext.user_default.softlab as addon

ops = bpy.ops.softlab
ctx = bpy.context
app = Path(addon.__file__).with_name('app')
assert bpy.app.background and not bpy.data.filepath
ctx.scene.render.fps = 30
bpy.ops.import_scene.gltf(filepath=str(app / 'Mica.glb'))
belly = ctx.scene.objects['Belly']
rig = belly.find_armature()
# An unpainted mesh with its own Blender identity and a small rest gap.
vest = belly.copy()
vest.data = belly.data.copy()
vest.name = 'Test vest'
for point in vest.data.vertices:
    point.co.z += .007
ctx.scene.collection.objects.link(vest)
ctx.view_layer.objects.active = rig
rig.select_set(True)
hop, wave = [bpy.data.actions[name] for name in ('Hop','Wave')]
rig.animation_data.action = wave
ctx.scene.frame_set(9)
belly.shape_key_add(name='Basis', from_mix=False)
face = belly.shape_key_add(name='Smile', from_mix=False)
face.driver_add('value').driver.expression = '0.23'
ctx.view_layer.update()


def send(restore=False):
    assert ops.send_selected() == {'FINISHED'}
    s = addon._session
    for _ in range(200):
        addon._tick()
        if s.url:
            break
        time.sleep(.05)
    assert s.url
    config = dict(origin=s.url.split('/#')[0], key=s.key, wasm=str(app/'character.wasm'), restore=restore)
    subprocess.run(['node', str(Path(__file__).with_suffix('.mjs'))], input=json.dumps(config),
                   text=True, timeout=150, check=True)
    addon._tick()
    assert not s.binding.regions.error, s.binding.regions.error
    return s


def entries():
    return {a[addon.playback.SOURCE]: (t, a, names)
            for t, a, names in addon.binding.managed_tracks(belly.data)}


def verify(active):
    rig.animation_data.action = active
    ctx.view_layer.update()
    ctx.scene.frame_set(9)
    assert len(entries()) == 2
    garment_tracks = list(addon.binding.managed_tracks(vest.data))
    assert len(garment_tracks) == 2
    for track, action, names in garment_tracks:
        linked = action[addon.playback.SOURCE]
        assert track.mute == (active != linked)
        assert (max(vest.data.shape_keys.key_blocks[n].value for n in names) > .001) == (active == linked)
    assert abs(belly.data.shape_keys.key_blocks['Smile'].value - .23) < 1e-5
    for a, (track, _, names) in entries().items():
        assert track.mute == (active != a)
        max_weight = max(belly.data.shape_keys.key_blocks[n].value for n in names)
        assert (max_weight > .001) == (active == a)


s = send()
assert len(s.results) == 2
assert len(rig.get(addon.binding.ACTION_LINKS)) == 2
assert len(json.loads(rig.softlab_region_store)['bakeRecords']) == 2
assert {b.get('surfaceRole') for b in json.loads(rig.softlab_region_store)['blocks']} == {'body','garment'}
first, second = list(s.results)
assert ops.check_result(result_id=first) == {'FINISHED'} and first in s.unchecked
assert ops.check_result(result_id=first) == {'FINISHED'} and first not in s.unchecked
# Make the second receipt invalid after selection. Neither result may be written.
data = s.results[second]
label = data['clip']
data['clip'] = 'Wrong'
assert ops.apply_selected(result_ids=first + ',' + second) == {'CANCELLED'}
assert not entries() and len(belly.data.shape_keys.key_blocks) == 2
data['clip'] = label
assert ops.apply_selected() == {'FINISHED'}
assert set(s.applied_ids) == {first, second} == s.unchecked
assert rig.animation_data.action == wave
verify(wave)
verify(hop)

# A mid-write failure must leave the previous track and expression intact.
prior = entries()[hop][1]
stage = addon.apply._Update.stage


def broken_stage(self, origin, source, muted):
    stage(self, origin, source, muted)
    if source == hop:
        raise RuntimeError('intentional write failure')


s.unchecked.clear()
with patch.object(addon.apply._Update, 'stage', broken_stage):
    assert ops.apply_selected() == {'FINISHED'}
assert entries()[hop][1] == prior
assert len(belly.data.shape_keys.key_blocks) == 2 + sum(len(n) for _, _, n in entries().values())
assert len(s.unchecked) == 1
verify(wave)
assert ops.end_session() == {'FINISHED'}
wave.name, hop.name = 'New Wave', 'New Hop'
vest.name = 'Test vest Renamed'
copy = wave.copy()
copy.name = 'Copy'
rig.animation_data.action = copy
ctx.view_layer.update()
verify(copy)
with tempfile.TemporaryDirectory() as folder:
    path = str(Path(folder) / 'Batch.blend')
    bpy.ops.wm.save_as_mainfile(filepath=path)
    bpy.ops.wm.open_mainfile(filepath=path)
    belly = ctx.scene.objects['Belly']
    vest = ctx.scene.objects['Test vest Renamed']
    rig = belly.find_armature()
    wave, hop, copy = [bpy.data.actions[name] for name in ('New Wave', 'New Hop', 'Copy')]
    verify(wave)
    verify(hop)
    verify(copy)
    send(True)
    assert ops.end_session() == {'FINISHED'}
    # Moving the mesh in the export order must still resolve the object.
    vest.name = 'Renamed vest'
    send('reordered')
    assert ops.end_session() == {'FINISHED'}
print('PASS  Batch checks, rollback, facial driver and action switching', bpy.app.version)
print('PASS  Unpainted garment received both bakes and kept its link after rename and reopen')
