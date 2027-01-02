# SPDX-License-Identifier: GPL-3.0-or-later
"""Background integration test. Use a clean Blender process with the extension installed."""
import json
from pathlib import Path
import struct
import subprocess
import tempfile
import time

import bpy
import numpy as np
import bl_ext.user_default.softlab as addon

ctx = bpy.context
ops = bpy.ops.softlab
s = ctx.scene
app = Path(addon.__file__).with_name('app')
assert bpy.app.background and not bpy.data.filepath
s.render.fps = 30
assert bpy.ops.import_scene.gltf(filepath=str(app / 'Mica.glb')) == {'FINISHED'}
belly, suit = s.objects['Belly'], s.objects['Suit']
rig = belly.find_armature()
ctx.view_layer.objects.active = rig
rig.select_set(True)
ad = rig.animation_data
hop, wave = [next(a for a in bpy.data.actions if a.name.startswith(name)) for name in ('Hop', 'Wave')]
ad.action = wave
s.frame_set(9)
belly.shape_key_add(name='Basis', from_mix=False)
expression = belly.shape_key_add(name='Smile', from_mix=False)
expression.value = .34
expression.keyframe_insert('value', frame=0)
expression.keyframe_insert('value', frame=80)
face = belly.data.shape_keys.animation_data.action


def send():
    assert ops.send_selected() == {'FINISHED'}
    session = addon._session
    for _ in range(150):
        addon._tick()
        if session.url:
            break
        time.sleep(.05)
    assert session.url
    return session


def bake(replace):
    config = dict(origin=session.url.split('/#')[0], key=session.key,
                  wasm=str(app / 'character.wasm'), replace=replace)
    subprocess.run(['node', str(Path(__file__).with_suffix('.mjs'))],
                   input=json.dumps(config), text=True, timeout=90, check=True)
    addon._tick()
    results = {v['clip']: k for k, v in session.results.items()}
    assert set(results) == {'Hop_Baked', 'Wave_Baked'}
    return results


def apply(receipt):
    assert ops.choose_result(result_id=receipt) == {'FINISHED'}
    assert session.result['id'] == receipt
    name, label, replaces = addon._apply_target(ctx, session.binding, session.result)
    assert name == rig.name
    expected = hop if session.result['clip'] == 'Hop_Baked' else wave
    assert expected.name in label and replaces == (expected in entries(belly))
    assert ops.apply_bake(result_id=receipt) == {'FINISHED'}
    assert addon._apply_target(ctx, session.binding, session.result)[2]


def entries(obj):
    return {a.get(addon.playback.SOURCE): (t, a, names)
            for t, a, names in addon.binding.managed_tracks(obj.data)}


def check(expected, with_suit=True):
    assert ad.action == expected
    assert abs(belly.data.shape_keys.key_blocks['Smile'].value - .34) < 1e-5
    assert belly.data.shape_keys.animation_data.action == face
    for obj in (belly, suit):
        data = entries(obj)
        assert set(data) == ({hop, wave} if obj == belly else {hop} if with_suit else set())
        for src, (track, _, names) in data.items():
            values = np.array([obj.data.shape_keys.key_blocks[n].value for n in names])
            assert track.mute == (src != expected), (src.name, expected, track.mute)
            if src == expected:
                assert values.max() > .01, (src.name, values.max())
            else:
                assert values.max() == 0, (src.name, values.max())
    print('Active', expected.name if expected else 'None', 'frame', s.frame_current, flush=True)


# An omitted outfit can still have a valid bake for the same action.
session = send()
apply(bake(False)['Hop_Baked'])
saved = entries(suit)[hop][1]
suit.hide_set(True)
session = send()
assert addon.uid(suit) not in {link.object_id for link in session.binding.nodes.values()}
apply(bake(False)['Hop_Baked'])
assert entries(suit)[hop][1] == saved
suit.hide_set(False)

# Once the suit is included again, intentionally clearing its paint below
# should still retire its previous track without touching other clips.
session = send()
results = bake(False)
apply(results['Hop_Baked'])
assert ad.action == wave and entries(belly)[hop][0].mute
apply(results['Wave_Baked'])
check(wave)
assert len(belly.data.shape_keys.animation_data.nla_tracks) == 2
unbaked = wave.copy()
unbaked.name = 'Without physics'
unbaked.use_fake_user = True
for action in (hop, wave, unbaked, None, wave, hop):
    ad.action = action
    ctx.view_layer.update()
    check(action)
    s.frame_set(12)
    check(action)
wave.name = 'Renamed Wave'
wave_bake = entries(belly)[wave][1]
wave_names = list(entries(belly)[wave][2])
hop.name = 'Renamed Hop'
new = bake(True)
assert new['Hop_Baked'] != results['Hop_Baked'] and new['Wave_Baked'] == results['Wave_Baked']
assert not (session.work / (results['Hop_Baked'] + '.glb')).exists()
apply(new['Hop_Baked'])
assert entries(belly)[wave][1] == wave_bake and entries(belly)[wave][2] == wave_names
check(hop, False)
assert ops.end_session() == {'FINISHED'}
assert ops.activate_bake(bake_id=str(addon.uid(wave_bake))) == {'FINISHED'}
check(wave, False)
assert ops.toggle_physics() == {'FINISHED'}
ad.action = hop
ctx.view_layer.update()
assert all(belly.data.shape_keys.key_blocks[n].mute for _, _, names in entries(belly).values() for n in names)
assert ops.toggle_physics() == {'FINISHED'}
check(hop, False)
with tempfile.TemporaryDirectory() as folder:
    path = str(Path(folder) / 'Actions.blend')
    assert bpy.ops.wm.save_as_mainfile(filepath=path) == {'FINISHED'}
    assert bpy.ops.wm.open_mainfile(filepath=path) == {'FINISHED'}
    s = ctx.scene
    belly, suit = s.objects['Belly'], s.objects['Suit']
    rig = belly.find_armature()
    ad = rig.animation_data
    hop, wave = [bpy.data.actions[n] for n in ('Renamed Hop', 'Renamed Wave')]
    face = belly.data.shape_keys.animation_data.action
    check(hop, False)
    ad.action = wave
    s.frame_set(15)
    check(wave, False)
    assert ops.send_selected() == {'FINISHED'}
    with addon._session.source.open('rb') as stream:
        length, = struct.unpack_from('<I', stream.read(20), 12)
        doc = json.loads(stream.read(length))
    assert not any(a['name'].startswith('SoftLab') for a in doc['animations'])
    assert max(len(m['primitives'][0].get('targets', [])) for m in doc['meshes']) == 1
    check(wave, False)
    assert ops.end_session() == {'FINISHED'}
print('Multiple action bakes passed', bpy.app.version)
