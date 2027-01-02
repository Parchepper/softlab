# SPDX-License-Identifier: GPL-3.0-or-later
# Run through export-engines.mjs in a temporary Godot project.
extends SceneTree

func _init():
    call_deferred("run_checks")

func xyz(v):
    return Vector3(v[0], v[1], v[2])

func run_checks():
    var strict = OS.get_cmdline_user_args().has("strict")
    var cases = JSON.parse_string(FileAccess.get_file_as_string("res://samples.json"))
    for file in cases:
        var scene = load("res://" + file + ".glb").instantiate()
        root.add_child(scene)
        var player = scene.find_child("AnimationPlayer", true, false)
        var clips = cases[file]
        var names = clips.keys()
        assert(player.get_animation_list().size() == names.size())
        names.append(names[0])
        var max_error := 0.0
        var max_distance := 0.0
        for clip in names:
            assert(player.has_animation(clip), clip)
            player.play(clip, 0)
            for sample in clips[clip]:
                player.seek(sample.frame / 30.0, true)
                for part in sample.parts:
                    var mesh_node = scene.find_child(part, true, false)
                    var ref = sample.parts[part]
                    assert(mesh_node.get_blend_shape_count() == ref.weights.size(), part)
                    var mesh = mesh_node.mesh
                    var base = mesh.surface_get_arrays(0)[Mesh.ARRAY_VERTEX]
                    var targets = mesh.surface_get_blend_shape_arrays(0)
                    var rest = xyz(ref.rest)
                    var index = 0
                    for i in base.size():
                        if base[i].distance_squared_to(rest) < base[index].distance_squared_to(rest):
                            index = i
                    assert(base[index].distance_to(rest) < 1e-5, part)
                    # Godot imports glTF targets as absolute positions in
                    # normalized mode. Compare deformation before skinning.
                    var actual = base[index]
                    for i in ref.weights.size():
                        var weight = mesh_node.get_blend_shape_value(i)
                        var err = abs(weight - ref.weights[i])
                        # Default import simplifies small changes in weight.
                        # Original clips must always reset their shapes.
                        var limit = 1e-5 if strict or not clip.ends_with("_Baked") else 2e-3
                        assert(err < limit, "%s %s %s %d %f mismatch %f" % [file, clip, part, i, weight, err])
                        max_error = max(max_error, err)
                        var offset = targets[i][Mesh.ARRAY_VERTEX][index]
                        if mesh.blend_shape_mode == Mesh.BLEND_SHAPE_MODE_NORMALIZED:
                            offset -= base[index]
                        actual += weight * offset
                    var dist = actual.distance_to(xyz(ref.pose))
                    # Independent local-space limit in meters for this robot.
                    assert(dist < (1e-5 if strict else 2.5e-4), "%s %s %s local error %f" % [file, clip, part, dist])
                    max_distance = max(max_distance, dist)
        print("PASS Godot ", Engine.get_version_info().string, " ", file, " · ", "optimizer off" if strict else "defaults", " · ", clips.size(), " clips · peak weight error ", max_error, " · peak local error ", max_distance * 1000, " mm")
        scene.free()
    quit()
