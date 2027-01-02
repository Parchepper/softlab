# SPDX-License-Identifier: GPL-3.0-or-later
"""Blender background test. Run through export-engines.mjs."""
import json
import sys
from pathlib import Path
import bpy
from mathutils import Vector

assert bpy.app.background and not bpy.data.filepath
folder = Path(sys.argv[sys.argv.index("--") + 1])
cases = json.loads((folder / "samples.json").read_text())
for name, clips in cases.items():
    bpy.ops.wm.read_factory_settings(use_empty=True)
    scene = bpy.context.scene
    scene.render.fps = 30
    assert bpy.ops.import_scene.gltf(filepath=str(folder / (name + ".glb"))) == {"FINISHED"}
    assert {action.name for action in bpy.data.actions} == set(clips)
    # Evaluate local shape deformations before bone transforms. The rig
    # still plays the same action in its own slot as each shape-key group.
    rig = scene.objects["Belly"].find_armature()
    parts = [scene.objects[n] for n in ("Belly", "Cape", "Cape trim")]
    for obj in parts:
        for mod in obj.modifiers:
            if mod.type == 'ARMATURE':
                mod.show_viewport = False
    max_weight = max_dist = 0.0
    for clip in [*clips, list(clips)[0]]:
        for owner in [rig, *(obj.data.shape_keys for obj in parts)]:
            ad = owner.animation_data
            strip = ad.nla_tracks[clip].strips[0]
            ad.use_nla = False
            ad.action = strip.action
            ad.action_slot = strip.action_slot
        for sample in clips[clip]:
            scene.frame_set(sample["frame"])
            dg = bpy.context.evaluated_depsgraph_get()
            for obj in parts:
                ref = sample["parts"][obj.name]
                keys = obj.data.shape_keys.key_blocks
                assert len(keys) == 1 + len(ref["weights"])
                for k, expected in enumerate(ref["weights"], 1):
                    err = abs(keys[k].value - expected)
                    assert err < 1e-4, (name, clip, sample["frame"], obj.name, k, keys[k].value, expected)
                    max_weight = max(max_weight, err)
                x, y, z = ref["rest"]
                rest = Vector((x, -z, y))
                idx = min(range(len(obj.data.vertices)), key=lambda i: (keys[0].data[i].co - rest).length)
                assert (keys[0].data[idx].co - rest).length < 1e-5
                actual = obj.evaluated_get(dg).data.vertices[idx].co
                x, y, z = ref["pose"]
                dist = (actual - Vector((x, -z, y))).length
                assert dist < 1e-4, (name, clip, sample["frame"], obj.name, dist, actual, ref["pose"])
                max_dist = max(max_dist, dist)
    print(f"PASS Blender {bpy.app.version_string} {name} · {len(clips)} clips · peak weight error {max_weight:.8g} · peak local error {max_dist*1000:.6g} mm")
