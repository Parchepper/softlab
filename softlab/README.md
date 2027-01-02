# SoftLab 2.0.0 RC2 for Blender

Select a character already in your Blender scene or open a GLB from disk. Paint regions, preview secondary motion in a local browser tab and apply the baked shape keys to the original character or import a separate copy. The ZIP includes the editor, compiled WebAssembly solver and a local helper. It works with Blender’s bundled Python. No external service, API key, extra Python installation or separate web server setup is needed.

## Release Candidate 2

Before installing, keep copies of your `.blend` and `.softlab` files. Install the intact ZIP from **Edit → Preferences → Get Extensions → Install from Disk** and reopen SoftLab from Blender. If you have a tab open from an earlier build, use **Save project** in that tab first.

### Safer rebakes in Blender

- **Apply to Original** checks the source action again before writing. If you retimed the clip, edited its keys or changed a Bézier handle, send the character again and rebake. SoftLab checks the selected batch before applying its first clip.
- If you changed the generated animation, fades or strip arrangement, use **Import as New Copy** to inspect the result without replacing your work. The additional curve and strip checks apply to bakes created in RC2 or later. Older bakes do not have the stored comparison data.
- The sidebar follows undo and redo. If Blender disconnects or another tab takes over, SoftLab warns about local region edits. Use **Save project** to keep them before reopening the character.
- These checks cover the exported action slot and generated bake data. Resend the rig after editing constraints, drivers or other parts of the scene that change the motion.

### Playback, baking and recovery

- Nested clothing meshes retain their own shape key animation. SoftLab checks inactive shape keys and animation channel sizes while opening a character.
- A failed background worker releases the loop cache so that you can continue scrubbing. Stopping a batch keeps earlier results and allows failed jobs to be retried.
- Exports for **Import as New Copy** preserve the timing of expression curves even when a different clip can be applied directly. The bake list also tracks changes to the meshes reset by a fully muted clip.
- Restoring a revision asks before discarding edits waiting for local recovery. Cancel the prompt to finish saving those changes first.

## Release Candidate 1

Back up your .blend and .softlab files before upgrading. Install the intact ZIP in Blender using **Edit → Preferences → Get Extensions → Install from Disk**. Reopen the editor from Blender after updating.

### Long clips and layered characters

- **Scrubbing.** Worker requests stay within the selected clip. If you add a blend key before a seek completes, the editor uses the value at the requested time.
- **Motion and expressions.** GLB exports retain expression keys between physics samples. Normal-only shape keys no longer enlarge a mesh with position targets. Large expression tracks count toward the export budget. Direct application to the original rig leaves existing expression animation in Blender.
- **Action switching.** Rebaking an action preserves physics on garments excluded from that scene export. Importing a long timeline as a new copy avoids a spurious final preview frame from floating-point rounding.
- **Opening files.** SoftLab checks all animation tracks for invalid times and non-finite samples before replacing your character. It releases temporary texture images after copying the viewport pixels and uses typed arrays for large paint masks.
- **Saving edits.** When switching characters, SoftLab waits for pending recovery saves and linked Blender edits. If a write cannot be confirmed, cancel the switch and save a project backup. Save the .blend file after Blender confirms the sync.

For a long take, set the preview range around a difficult section and use **Timeline → Cache → Build loop cache**. Bake with **Auto** or **Compressed** at your delivery frame rate. Baking includes the full clip. Review **Check baked clothing** and inspect folds and fast movement before replacing production bakes. Compression can smooth small movements and dense outfits may still simulate below real time.

## Getting started

1. Open **Mica · Layered cape** and choose **Guide → Quick start**. The guide adapts to the loaded character and jumps to presets, clothing, comparison, loop caching or the bake dialog. **Search guide** finds tools, topics and keyboard shortcuts. You can also tick **Show quick start after opening** in the file picker.
2. Choose **Edit binding → Suggest setup**. For a new outfit, use **Bind clothing → Suggest setup**. SoftLab considers the mesh and material names, roles and overlap in the rest pose. Suggestions are estimates. Check which pieces are skin, loose fabric and trim. Review the proposed fabric settings and layers. Higher layers yield to lower ones.
3. Existing materials and layers stay in place by default. Toggle **Suggest replacements** to compare changes. Use **Back** to edit roles or presets. **Auto bind** previews the links. Apply only when the preview looks right. Binding affects every clip.
4. Pause at a difficult frame and wait for the seek to finish. Choose **Clothing → Check this pose**. Inspect the most affected pieces first. Open a map to locate a problem. A small gap can be intentional. A fully painted pin can prevent correction. Suggested changes show the affected scope and require a click. Use **Undo fix** before changing the setup or switching animations.
5. Use **Check baked clothing** to test animation keys and midpoints. A pose check only covers one pose. Neither check can guarantee a collision-free animation.

### Importing test bakes

Every bake checks shape counts and weight tracks on the affected meshes, including tracks that reset physics when switching to an original animation. To test, play the clip ending in `_Baked` and then an original clip. Check both the cloth and the painted region. In Blender, inspect the affected mesh’s shape keys. In Godot, use AnimationPlayer.

If subtle motion disappears in Godot 4.8, open Advanced Import Settings, select AnimationPlayer, disable **Optimizer → Enabled** and reimport. This can increase animation size. On the bundled robot with a simulated cape and trim, the largest sampled local vertex difference against the exported GLB was 0.194 mm with default Godot import and under 0.001 mm with optimization off. Blender 5.3 was also under 0.001 mm. These figures measure import playback before skinning on a test fixture. Compression and fitting errors are separate.

## Reviewing heavy outfits in Beta 9

Use **Timeline → Cache → Build loop cache** when the first pass plays too slowly to judge a garment. SoftLab pauses playback and computes the selected range in a worker while the playhead stays in place.

1. Choose **Set start** and **Set end** at the poses you want to review, or use **Full clip**. Enable physics and use **Auto** or **Worker** as the preview solver.
2. Check the proposed frame rate and memory estimate. The cache keeps both ends of the range and can store every second or third frame, or fewer, to fit the memory limit. Shorten the range or increase the limit for smoother playback.
3. Choose **Build loop cache**. SoftLab simulates any earlier motion needed to reach the start. **Cancel** or **Esc** stops the build. **Resume build** reuses saved poses.
4. Once **Loop ready** appears, play forward or backward. Scrubbing between saved poses can still need a few simulation steps. **Release loop** gives the space back to the ordinary playback cache.

The cache lasts for the current session. Motion and physics edits invalidate affected results. Changing the range or preview FPS releases the prepared loop. The solver still runs at 120 Hz, and baking uses the full clip and the chosen bake rate.

On compatible browsers, the solver also checks groups of possible garment contacts together and skips clearly separated surfaces before doing detailed collision calculations. The first pass can still be slower than real time on dense, layered outfits.

## Worker skinning and collision threads in Beta 8

SoftLab now sends bone transforms to the physics worker for each fresh animation step. The worker skins the mesh, simulates the motion and returns the pose with the solver state. The editor still evaluates animation tracks and prepares changed morph inputs. Cached frames, hands-on tests, live brush edits and final bakes keep their existing paths. Project files, region settings, loop ranges and baked shape keys remain compatible.

Open **Timeline → Cache → Preview solver** and leave it on **Auto**. Heavy painted rigs and bound clothing use the worker. For small body regions, choose **Worker** to try it explicitly. **Main thread** reduces memory use and disables extra collision threads.

The new **Collision threads** menu controls the physics worker.

| Setting | What happens on a fresh step |
| --- | --- |
| **Auto** | SoftLab checks active garment points, layers, collision mode and available CPU cores. Large independent contact passes can use two or four threads. |
| **Single** | One worker handles skinning and simulation. Select this to compare performance or leave more CPU capacity for other applications. |
| **Parallel** | Requests up to four threads for eligible checks, including smaller outfits that Auto would leave on one thread. Tiny passes and order-dependent operations still run serially. |

The thread count includes the physics worker. The status below the menu reports the number of parallel passes actually dispatched for the current solver. Check this number after playing into an uncached range. If the motion is fully cached, switching thread modes will keep that cache. For a fair comparison, use **Guide → Support report → Clear cache first → Measure playback** with the same animation, range, camera and quality. Compare the amount of animation played as well as FPS. Worker startup and transferring a large rig can add time on the first seek.

Auto counts the triangles tagged as body collision surfaces. A character with thousands of garment points but few body triangles may run faster with one worker. On a 118,415-vertex test rig with four loose pieces and 4,382 body triangles, extra threads slowed the median solver step. Auto keeps this case on one thread. The status shows **Light body contact mesh**. Larger collision surfaces are more likely to benefit from sharing the work.

Blender's local server supplies the isolation headers required for shared memory. The bundled editor needs no external server. If shared memory, SIMD or enough CPU cores are unavailable, the ordinary worker can still skin and simulate. A failed parallel pass is retried from the last complete checkpoint with one worker. If workers are blocked, the editor can fall back to the main thread.

## First-pass simulation in Beta 6

When a skirt, coat or lining moves across a dense rig, SoftLab checks which parts of the body and other garments it could touch. Beta 6 speeds up those checks on the first playthrough, during uncached seeks and while baking. The changes apply automatically. Existing projects, pins, collision settings and bake records stay compatible.

- **Body contact.** The solver uses the orientation and extent of small skin patches to rule out distant triangles, including on tilted surfaces. A loose garment can still make contact with a different limb each tick.
- **Layered fabric.** On SIMD browsers, the solver rejects pairs of moving edges whose paths cannot meet. It still checks their final spacing. Refinement searches use the actual correction radius to skip distant parts of an outfit.
- **Crossing checks.** On eligible rigs, four groups of body faces are checked at once using the current pose. Fast limb sweeps still cover the full movement between ticks.

The 120 Hz simulation, selected collision detail, passes and friction are unchanged. Performance depends on layer overlap, topology and hardware.

**Try it on your character**

1. Open a clip with layered clothing and select the preview range. Leave the camera and quality settings fixed.
2. Open **Guide → Support report**. Enable **Clear cache first**, then click **Measure playback**. Compare **ms per fresh tick** and actual animation speed across builds. One tick at 120 Hz spans 8.33 ms. Displaying a frame also takes time.
3. Run the test again with **Clear cache first** off to see how much of that motion replays from the cache. The report counts fresh simulation separately from exact hits and checkpoint restores.

The report identifies the selected WebAssembly solver. **SIMD** processes several values together. **Four-way body search** checks four groups of moving body faces at once on eligible loose outfits. Its temporary tables use up to about 8 MiB of additional WASM memory per rig. Small outfits, very large hierarchies and memory-limited rigs can use the original search. Browsers without SIMD load the included scalar solver automatically.

Main-thread timing per fresh tick includes posing, solving and storing checkpoints. Worker timing per fresh tick includes preparing the pose and running the worker through packing its response. For both paths, this metric excludes drawing and cache-only restores. Use actual playback speed to include scheduling and transfer overhead. Dense interacting layers can still take longer than real time to compute. Previewing the range once before scrubbing helps. Saved projects and earlier bake records remain compatible.


## Performance in Beta 4

- **Scrub and replay.** Fast clothing replay is on by default in the cache menu. It keeps the visible cloth and collision maps with the solver state, within the selected cache limit. Switch it off to fit more checkpoints in the same space. A first visit still simulates motion, and edits invalidate affected previews. Large outfits or small budgets can use checkpoints alone.
- **Preview and paint.** The solver rejects more distant body triangles and reuses identical distance queries. Bone transforms are checked in WebAssembly. Comparison view keeps each side's geometry while open. Panning a paused view and selecting an existing region avoid unnecessary simulation, buffer uploads and diagnostic work.
- **Measure playback.** The benchmark now shows how much animation time actually advanced alongside FPS, solver ticks, replay hits, restores, misses, triangle counts and render size. Auto detail changes split the results. For comparisons, use the same camera, fixed detail, loop range, outfit and clip. Try a cold run followed by a run with **Clear cache first** unchecked.
- **Bake and verify.** Larger compressed bakes can reuse temporary sample pages for the projection pass, up to 192 MiB on desktop, with smaller limits on low-memory devices. The browser may keep these in RAM. When the recording exceeds the limit or storage fails, the solver can replay it. Combined exports reuse eligible small recordings, skip unnecessary attempts and reset contact counts on retries. Clothing checks use a lighter rig with the same skinning, morphs and crossing tests.
- **Open and save.** Source IDs use a faster byte scan. Recovery saves reuse the checksum of the unchanged source. Imports still verify the archive. Linked Blender saves send changed masks, guard against stale edits and check the 96 MiB transfer limit. Keep a local project if Blender reports a sync error.
- **Apply in Blender.** The sidebar shares a lookup across bake rows. Applying a batch preflights every target, reuses shape-key mappings and refreshes playback once. Large plans can use temporary disk space.

Previous projects remain supported. Preview cache entries are session-only. Bakes still evaluate the requested clip independently of the preview loop.


## Layered clothing in Beta 3

Try **Mica Cape**, or bind the separate pieces of an outfit. In **Clothing → Fabric collisions**, enable **Between garments**. Start with **Detect only** to see the contacts, then choose **Auto correct** to move the fabric.

1. Choose a **Fabric part**. Under **Preset & fit → Collision layer**, assign 1 to the lining, 2 to the shirt and 3 or 4 to the coat. Repeat for each piece. Equal layers share the push. **Exclude** removes that part from fabric checks. Hiding a mesh only changes the view.
2. Start playback with **Fast**, **Adaptive refinement** and one solver pass for a dense outfit. Turn on **Self-collision** only if a piece needs to collide with its own folds. Check the closest folds in **Balanced** or **Full mesh** before the final bake.
3. For fast limbs, enable **Body collisions → Auto correct** and **Swept collisions**. If the lining pushes a coat toward an arm, SoftLab checks that extra motion against the body. A warning in the bake summary gives the first time the body limited a fabric push.
4. Inspect **Fabric contacts** and **Body crossings** around the reported time. Re-bake the affected clips with **Check baked clothing** to inspect the exported GLB at keys and midpoints. Existing bakes keep their old motion until you bake again.

Beta 3 skips pairs of garments that cannot meet during the tick, follows moving edges between poses and carries an inner layer’s correction toward the outside in the same pass. It keeps pin constraints and push limits. The requested gap remains a target. If tightly pinned folds lack room, relax the pins or adjust the rest fit before raising the push limit. An outfit that starts tangled can still need a manual fix.

## Paint beneath clothing

Click **Hide outfit** beside **Meshes** above the Clothing panel. Switch to **Paint** to work on the exposed body. **Show outfit** brings the layers back and preserves parts you hid manually.

- Expand **Meshes**, then search by mesh or material. Click a name to select it, the eye to change visibility or the focus icon to solo that part. Leaving Solo restores the previous view.
- Use the shirt icon to include or exclude any layer in the outfit. **Reset grouping** returns to automatic detection using names, materials and clothing bindings.
- In the viewport, **Alt-click** selects a mesh, **H** hides the selection and **Shift+Alt-click** hides a mesh directly. **Alt+H** or **Show all** restores everything.
- Save a `.softlab` project to keep your visibility and grouping choices. Hidden meshes stay in the simulation, bake and export. The brush skips them, including mirrored strokes.

SoftLab can hide each exported mesh primitive. If clothing and skin share one primitive, separate them into different objects or material slots in Blender before sending the character again.

## Install

1. Keep the ZIP intact. In Blender 5.3, open **Edit → Preferences → Get Extensions**.
2. Open the down-arrow menu at the upper right and choose **Install from Disk**. Select the ZIP, install it and confirm **SoftLab** is enabled in **Add-ons**.
3. Hover over the 3D Viewport and press **N** for the sidebar. Pick the **SoftLab** tab. You can also press **F3** and search for **Send Selected Character** or **Open GLB in SoftLab**.

## Earlier clothing updates

### New in Beta 2

- **Check a problem frame.** Open **Clothing → Visualization**, switch on **Show visualization** and choose **Body crossings**. Red marks the corners of garment faces that cut through the body. The counter shows intersecting triangle pairs at the current pose. Turn on **Selected fabric only** to narrow the check to one piece. This view needs body collisions enabled. Turn it off for normal playback.
- **Fitted sleeves and tight folds.** With **Body collisions → Auto correct** and **Swept collisions** enabled, a trapped corner can slide along the fold. SoftLab checks its neighboring faces and rejects moves that flip a face or fail to reduce crossings. The extra search has a fixed work limit.
- **Skirts, dresses and capes.** The same settings now catch a narrow limb crossing the interior of a fully linked loose panel even when the corners are clear. The correction respects painted pins and the body push limit. It runs on the displayed or baked pose without adding velocity on each redraw.
- **Dense layers.** Fast and Balanced skip patches outside the contact range during adaptive refinement. Dense loose meshes reuse structural edge lengths. Start with **Fast**, keep **Adaptive refinement** enabled for overlapping layers, then compare with **Balanced** before baking.

Existing projects keep their settings. Rebuild affected bakes to use the new solver. Use **Check baked clothing** to inspect the actual GLB at animation keys and midpoints. The live map checks fully linked faces against the selected body. It excludes trim, coplanar overlap and grazing edges. Deep folds, tight pins and motion between samples can still clip.

### New in Beta 1

- **Compact sidebar.** Click **Clothing** to fold the entire section. **Edit binding** and **Mute** stay available. Folding keeps physics active. Use the arrows to open individual groups, or choose **Expand all** or **Collapse all**. The closed rows show current settings and flag warnings. Closing **Paint pins** finishes a stroke and restores the previous visualization.
- **Clip controls.** Open **Clothing by clip** for garment overrides and **Regions by clip** for body overrides. The editor remembers which groups you open separately from your project.
- **Fitted clothing.** Enable **Auto correct** and **Swept collisions** for shots with bent elbows or fast limbs. SoftLab now checks for body triangles passing through the middle of a fully linked panel, even if its corners clear their original anchors. Local retries respect the pin weights and the body push limit. A small clearance margin helps at shallow contacts. Open hems also reject distant skin probes beyond the edge.
- **Loose and layered clothing.** Fast and Balanced modes skip unchanged areas on repeat checks. Moving fabric pairs can be ruled out early when they stay separated. The cache favors frames you viewed when memory fills up and keeps nearby steps for scrubbing. Playback and bake keys reuse poses the solver has already evaluated.
- **Check baked clothing.** This optional check reopens the GLB and tests actual body and garment triangles at each key and halfway between keys. The report lists affected keys and midpoints, the first time and the peak pair count with an example part. These counts are separate from signed clearance samples and fabric proximity warnings. A crossing at a midpoint alone can call for a higher bake rate.
- **Upgrading.** Keep a copy of the original project and bake. Reopen your setup, review the clothing and re-bake affected clips. Unlinked triangles, edge grazes, coplanar contact and motion between sampled poses can escape the check. Tight folds, overlapping skin, full pins and limited travel can still leave clipping. Inspect the flagged times before delivery.

### New in Alpha 8

- **Mica · Layered Cape** opens a bound example from the Blender sidebar. Play Twist, switch the clothing override off and on, and use Compare to check the lining and shell.
- **Bind clothing → Guided setup** walks through skin, clothing and review. Choose a garment role and optional preset, check the suggested quality, then review linked counts before applying. Manual setup remains available.
- **Fabric part** offers nine presets across fitted pieces, skirts, dresses and capes. Fitted presets set body clearance. Loose presets also set top pinning and motion. They leave your brush pins, collision layers and other parts alone. Use a clip override to change one animation.
- **Use recommendation** adjusts detail and pass count using the included parts, vertex and triangle counts. It leaves friction and paint unchanged. It does not turn on disabled collision checks.
- **Adaptive refinement** retries severe fabric contacts and checks high-resolution vertices against nearby garments after a reduced mesh solve. Blue marks local refinement. Red warns of very tight layers after retries. Correction is bounded by pinning, body clearance and maximum push. This setting is on by default, including when opening older projects. Turn it off for fixed fabric passes. Recheck existing bakes after upgrading.
- **Check baked clothing** measures full-resolution exported keys and midpoints. Review the time, affected mesh and guidance. A gap below target does not necessarily mean the surfaces crossed. Very fast motion, tight or inverted folds, fixed pins and the space between samples may still produce clipping.
- **Character guide → Support report → Measure playback** runs a five-second test from the preview range start. Compare matching view sizes, speed, quality and cache conditions. Results remain local until you copy them.

### New in Alpha 7

**Friction works where surfaces touch.** Play a clip with sliding fabric, open **Clothing** and choose **Auto correct** for the relevant collision type.

| Control | What it changes | Suggested starting point |
| --- | --- | --- |
| Body collisions → Skin friction | Sliding over the animated body | 25% for a skirt or sleeves |
| Fabric collisions → Fabric friction | Sliding between layers and across self-contacting folds | 40% for a jacket over a shirt |
| Fabric collisions → Collision detail | Triangles used by self-collision and between-garment checks | Balanced on dense clothing, Fast to preview |

Friction ranges from 0% to 100%. It resists motion along the contact surface, up to the selected fraction of the normal correction. A strong setting can still slip under load. Use pins for permanent attachments. With **Detect only**, that contact type reports problems without moving fabric. Older projects start with both sliders at 0% and **Full mesh**.

**For a dense outfit**, choose the detail level before turning on fabric checks. Start with one solver pass. The readout shows how many triangles the solver actually tests. **Fast** reduces large connected patches most aggressively. **Balanced** keeps more detail. **Full mesh** uses every eligible bound triangle. Small pieces, narrow areas and meshes that cannot be safely reduced can stay at full resolution. If both clothing pieces already fit well, try just **Between garments**.

The reduced mesh follows the rig and transfers contact corrections to the original vertices. Its construction respects connectivity, sharp changes in surface direction and pin boundaries. The rendered mesh, body checks, weights and exported topology stay at full resolution. Tight folds, straps and fast crossings can be missed or pushed too far. Switch to **Full mesh** to inspect those areas. This speeds up fabric contacts and leaves the loose vertex and memory limits in place.

Use **Override clothing for this clip** to vary friction and detail per animation. Changes refresh the playback cache and are saved with setups, projects and the character in Blender. Single, batch and combined bakes use the chosen collision detail. **Check baked clothing** reopens the result and tests full-resolution contacts at keys and midpoints, which can take considerably longer. The optional check reports gaps without changing the export.

### Fabric collisions from Alpha 6

Use **Clothing → Fabric collisions** to keep a fold apart or to separate a jacket from a shirt. These checks start **Off**, including in projects saved with older versions. They work independently of **Body collisions** and **Follow Surface**.

1. Bind the skin as **Body**. Assign **Garment** to fitted pieces and **Skirt**, **Dress** or **Cape** to loose pieces. Make sure the fabric starts on the correct side of the other layers.
2. Set **Fabric collisions** to **Detect only**. Enable **Self-collision** to test folds within a fabric part. Use **Between garments** for separate parts. A part is one glTF mesh primitive, so two materials on the same object can count as two parts. Only triangles with all three corners linked participate. Edging assigned **Detail** follows its parent.
3. Under **Show visualization**, choose **Fabric contacts**. Violet marks self-contact, turquoise marks contact between parts, yellow marks blocked motion and orange marks the push limit. The readout counts unique welded vertices that participated in the current tick. A colored point can already have been corrected.
4. Choose **Auto correct**. In **Fabric part**, choose the lining and set **Collision layer** to 1. Give the outer coat layer 2. The higher layer moves and the lower layer keeps its position during that pair’s correction. Equal layers share the push according to their freedom of movement. **Exclude** skips the part in both fabric checks. Body contact and the part’s own motion still work.
5. Play or scrub the clip. Start with a **Fabric gap** of 4 mm, **3 solver passes** and a **Max fabric push** of 20 mm. Use more passes for crowded folds. Reduce the gap for finely pleated fabric. With slow playback, try one pass, exclude unrelated parts or use a coarser mesh. Fully locked pins stay on their rig. A tight pin band can prevent separation.

For dense clothing, the controls remain visible while checks are off. Set unwanted layers to **Exclude** and choose the tests to run before enabling them. Self-collision on a finely subdivided or double-walled garment can be very slow.

**Override clothing for this clip** stores the mode, switches, gap, passes, push limit and layers for one animation. These choices persist in projects, setup files and synced character settings in Blender. The playback cache stores the corrected motion. Single, batch and combined bakes include the correction in the exported shape keys. The contact colors stay in the editor.

Use **Check baked clothing** to inspect the reopened GLB at each key and midpoint with fresh corrections disabled. If fabric falls below the requested gap, the report includes the smallest detected gap and its time. A small positive gap means the surfaces are close. A zero gap warrants checking for a crossing. Use a higher sample rate or lighter compression if the baked motion loses clearance.

The solver uses a refitted triangle hierarchy, swept vertex-to-face checks, edge proximity and edge-through-face checks. It skips welded neighbours on the same piece. The gap is a target. Tight creases, deeply intersecting starting poses, opposing constraints and very fast edge crossings can still clip. Stitching is unsupported. A layer number controls which surface moves and cannot untangle a garment already on the wrong side.

### Binding and body sweeps from Alpha 5

**Bone-aware binding.** If a sleeve sits against the torso in the rest pose, mark both the arm and the torso as **Body**. Set the sleeve to **Garment**. Under **Fitted fabric & trim**, choose a binding mode, run **Auto bind** and review the counts before applying.

| Binding | When to use it |
| --- | --- |
| **Prefer matching bones** | Default for new bindings. Favors nearby surfaces with similar skin weights. If there is no good match, the nearest surface is still available. |
| **Require shared weights** | Requires at least 25% shared weight at the attachment point. Rejected vertices keep their original animation. Use this to find problem areas or avoid cross-limb links. |
| **Distance only** | Uses the closest triangle. Older projects retain this behavior when reopened. Useful for separate rigs and unweighted accessories. |

The comparison uses actual shared joints, even when two skins list them in a different order. It compares up to four weights per vertex to the weights interpolated at the closest point on the triangle. **Search distance** remains a hard limit. Redirected points found a better match than their nearest triangle. Check weak matches, missing weights and unmatched counts per part. Changing the binding affects all clips. Skirts, dresses and capes keep their own rig and pinned areas. Their trim can use bone-aware matching.

**Swept collisions.** For a high step, kick or fast hand movement, include that limb as **Body**. Enable **Override clothing for this clip** to isolate your changes. Choose **Detect only** or **Auto correct**, then enable **Swept collisions**. Play the action or scrub into the fast pose. A still frame by itself has no motion history.

- **Min. travel per tick** defaults to 4 mm of relative movement in 1/120 second. Lower the value to include slower crossings. Zero tests all speeds. The extra checks cost time on dense characters, so the switch starts off.
- Under **Show visualization**, choose **Swept contacts · Last 50 ms**. Turquoise marks crossings, orange marks limited pushes and yellow marks fully painted pins that blocked a push. Use **Detect only** for a map without added motion. The readout counts recent vertices. The bake report totals crossing events over the clip, so a vertex may appear more than once.
- **Auto correct** pushes along the impacting surface normal. Loose fabric carries that movement into the next step. Fitted fabric shares the push budget with regular contact correction. Attached trim follows the result. Full painted pins remain fixed to the rig. If many points hit **Max push**, check fit and scale before increasing it.
- The sweep switch and threshold follow the clip’s collision override. Cached playback, projects, Blender region sync and single, batch and combined bakes use the saved choices. For a brief hit, compare the exported animation at 30 and 60 fps. Compression and sampling can soften or miss a short movement.

The sweep tests fabric vertices against outward-facing body triangles moving linearly between solver ticks. Fast edge crossings or a body point passing through the middle of a large fabric triangle can still be missed. Use the separate **Fabric collisions** controls for contact between pieces. Open surfaces, reversed normals and deep intersections can still clip. **Check baked clothing** samples clearance on the exported geometry. It does not rerun the sweep.

### Clothing workflow from Alpha 4

- Choose an animation and enable **Override clothing for this clip**. Adjust follow strength, collision mode, clearance, push limit, wind or any fabric setting. **Mute clothing** bypasses the binding, loose solver and contact correction. Separately painted body regions remain active. With the override off, changes affect every clip still using the character defaults.
- Turn the override off to suspend it, turn it back on to restore it, or use **Reset** to remove it. **Copy** takes a snapshot of another clip’s effective clothing settings. Body overrides, painted pins and roles stay independent.
- Choose a **Fabric part → Paint pins → Pin**. Paint directly on visible, linked fabric. A full pin keeps a cuff or seam on the animated rig, even when correction would push it. Use fractional strength or falloff for softer transitions. **Erase**, **Undo pins**, **Redo** and **Clear part** affect painted anchors on the chosen part only. Automatic top pins are separate and still respond to contact. Use **Ctrl+Z** and **Ctrl+Shift+Z** for pin history while the brush is active. Choose **Done** or press **Escape** to return to the previous view.
- Turn on **Check baked clothing** in the bake dialog to reopen each exported GLB in memory. SoftLab samples every physics key and the midpoint of each interval, with no new correction. The report lists minimum gaps, peak shortfalls, the largest drop in minimum clearance from the corrected simulation at matching keys, affected poses, time of the largest shortfall and per-mesh shape sizes. A small compression error across a whole garment can still hide a local intersection. Check the reported poses manually.
- Verification is optional because it needs time and an extra copy of the rig. Exports over 180 MiB or 256 MiB of new expanded shapes skip the extra replay. For more than one million part and key combinations on a clip, the report omits the comparison to the simulated minimum. An incomplete report leaves the GLB available. Gap checks use local samples. They cannot certify a collision-free animation.
- **Help → Support report** shows median and 95th-percentile intervals for up to 300 recent playback frames along with canvas size. Frame intervals include display pacing. CPU simulation and rendering submission are listed separately. Start playback again to measure a new run.

### Bind the fabric

1. Keep the skin under the garment and its normals pointing out. Use separate skinned meshes or material primitives for the body, fabric and trim. Model the character upright at the intended scale. SoftLab reads glTF distances in metres.
2. Choose **Clothing → Bind clothing**. Check the suggested roles. Mark the underlying skin and limbs as **Body**. Use **Garment** for a fitted layer or **Skirt**, **Dress** or **Cape** for a moving panel. Mark nearby edging as **Detail** and unrelated parts as **Ignore**.
3. Choose **Auto bind**, review the counts and click **Apply binding**. **Binding options → Search distance** (default 20 mm) controls rest-pose matching for fitted fabric and details. Loose hems can extend farther. Unmatched points retain their original motion. If a detail attaches to the wrong layer, reduce the distance and bind again.
4. Play a clip or scrub the timeline. Press **C** for a comparison. **Follow Surface** transfers painted body motion to fitted fabric. With strength at 100%, a linked vertex uses that motion once, even if you also painted the garment. Use **Selection → Solo** to reach the skin, then turn Solo off. **Edit binding → Unbind** removes links, clothing overrides and painted pins. Body paint is preserved. Rebinding keeps pins on vertices that remain linked and retains motion settings for matching roles.

### Set the clearance and inspect collisions

- **Surface clearance** sets a target gap for all parts, from 0 to 30 mm in half-millimetre steps. The default is 2 mm. For a thicker layer, select it under **Fabric part**, enable **Custom clearance** and set **Part clearance**. Clear the switch to use the shared value again.
- **Detect only** reports local contacts without pushing the fabric. **Auto correct** moves fabric outward and takes attached trim with it. **Max push** limits the correction per vertex, initially to 25 mm. Check scale, fit, body normals and roles before raising the limit. **Off** disables body contact checks. New bindings use Auto correct. Alpha 1 bindings keep collisions off and Alpha 2 retains its saved choices.
- Turn on **Show visualization** and choose **Clearance · Before** or **Clearance · After**. Both show the current pose with the sampled gap before or after this step’s correction. Red is inside the skin, yellow is short of the target, green meets the target and blue is farther away. The selected part reports minimum gap, vertices inside and vertices below target. “Far” indicates a point outside the local search.
- **Contact points** also shows hidden samples through the mesh. Yellow is close, red is inside and violet has hit the push limit. These counts are taken before correction and can include multiple samples per vertex, including points inside fitted triangles. Use **Selected fabric only** to isolate a part. Colors and markers stay out of the bake.

### Animate skirts, dresses and capes

| Role | Pinned from top | Intended attachment |
| --- | ---: | --- |
| Skirt | 12% | Waistband |
| Dress | 43% | Bodice |
| Cape | 9% | Collar or shoulders |

Choose a **Fabric part** and view **Pins and free fabric**. Blue follows the rig. Green is free to swing. Each piece uses its own vertical extent in the upright rest pose, with a gradual transition below the pin band. Adjust **Pinned from top** until the blue band covers the attachment. The attached vertices still respond to collision correction.

- **Stiffness** resists stretch and folding. **Damping** settles the swing. **Inertia** controls how much the fabric lags behind the rig.
- **Gravity** pulls the free portion down. **Side wind** applies a steady lateral force along the scene X axis. **Travel** bounds motion away from the skinned pose in millimetres. Try a little wind on a cape and scrub through a turn.
- **Reset fabric motion** restores the selected role’s motion settings while retaining clearance. Loose motion works without paint and independently of Follow Surface and the Body collisions switch.

### Save, bake and check

Binding roles and painted pins are shared. A clip can override clothing independently from its body physics and blend keys. Editing clothing changes the preview and bake status of affected clips. Save a project or setup to retain the binding, custom pins and overrides. A project also includes the source character, selected fabric, visualization, timeline and bake preferences. It rebuilds playback checkpoints when reopened. Export baked GLBs separately. With **Send Selected Character**, wait for **Regions synced** and save the Blender file. SoftLab rebuilds the links from your choices when you reopen the character.

Single, batch and combined GLB bakes include the fabric, linked details and enabled correction. Inspect the exported animation between samples. For fast motion, try a higher sample rate or **High detail**. Start with a low-resolution garment. The upper limit is 50,000 loose vertices per character and available memory may lower it. A complex body also increases the cost of collision checks.

The animated body can push clothing. Clothing does not push the skeleton. Each material primitive has its own pin band. Deep overlaps, open or reversed surfaces, thin features and fast crossings between samples can still clip. Inspect several angles before baking.

## Animation overrides and frame controls in 1.22.1

1. Open **Mica**, select **Hop** and enable **Override for this animation** above the region list. The **Override** badge identifies the clip you are editing. Try changing the belly damping to 80% in **Physics**.
2. Switch to **Wave**. The **Character** badge means the clip uses the character defaults. Changes here affect every clip that inherits those defaults. Switch back to Hop to see its own setting.
3. To start Wave from Hop, select **Wave**, choose **Hop** under **Copy settings from…** and click **Copy**. The new override is independent. Copying replaces the destination’s static response, preset links and region switches. The destination keeps its blend keys.
4. Turn the override off to compare with the defaults. Turning it back on restores your saved values. **Reset** discards this clip’s saved override and returns to inherited settings.

Each override saves stiffness, damping, surface cohesion, gravity, max travel, the preset link and the on/off switch for every region. Static preset blending changes these same settings. Paint, names, brush settings and the region list belong to the character. Adding or deleting a region affects all clips. The **All physics** switch is global. Enabled blend keys drive linked regions during playback and baking. Uncheck **Use keys** to edit static settings, or unlink an individual region under **Switch as**.

**Save project** and **Save setup** preserve overrides. On a character sent from Blender, wait for **Regions synced** and save the .blend. Action links survive renaming. For independent action settings use **Motion → Actions**. A combined Blender Timeline export is one motion. If a clip has no unique action link, send the action separately. Up to 256 overrides can be stored per character.

Single bakes, batches and combined GLBs use each chosen animation’s settings. **Override** appears on the affected rows. Muting every region on a clip with an override produces a neutral bake when the character has paint. Combined compression keeps clips with different active regions separate, which can require a larger shape budget. Select fewer clips or raise the shape cap if needed.

### Navigate by frame

- The **F** field uses clip-local frame numbers. Frame **1** is 0 seconds. At **30 fps**, frame **40** is **1.300 s**. Use the buttons beside the field or the **[** and **]** keys to move one frame. Comma and period still move one physics tick.
- Type a preview rate from **1 to 120 fps**, including fractional rates. The setting applies to all clips in the current character and is saved with the setup. Choose **Auto** in the cache menu to use the linked Blender scene rate when available. For GLB files, Auto uses evenly spaced animation samples when recognizable and otherwise uses 30 fps.
- Frame positions are calculated from the start each time and rounded to the nearest 1/120 second. The final frame reaches the end of the clip even if the last interval is shorter. Changing preview FPS keeps the current time. Playback speed and bake sample rate remain independent.

## Scrub with physics in 1.22

1. Choose **Mica → Hop** and drag the timeline above **Play** to **1.300 s**. Watch the belly settle after the landing. Scrub back, play forward or type the same time again. Press **C** to compare with the original motion.
2. Press **Space** to play or pause. The reverse triangle plays backwards. **Comma** and **period** step by 1/120 second. The timeline and preset blend graph share the same playhead. You can scrub even if you have no blend keys.
3. To study a short section, move the playhead to the beginning and choose **Cache → Set start**. Move to the end and choose **Set end**. Press **Play**, then use **Full clip** to remove the preview loop. Each pass uses the motion leading up to the loop.

The green line shows how far SoftLab has simulated the active clip. The first jump into new territory may take a moment. Drag to a new target to change course or press **Escape** to stop at the last computed pose. **Rest pose** has no timeline.

Open the cache menu to see memory use, clear the saved motion or change the limit. SoftLab reserves up to **64 MiB** by default for saved physics states. Choose **16**, **32**, **64**, **128** or **256 MiB**. On long or dense clips it stores fewer poses and replays the gaps. **Off** uses forward simulation without storing checkpoints. Larger limits can make reverse playback faster.

Editing weights, region settings or animation keys refreshes the preview. While adjusting a playing clip, pause or scrub to see the result with your new settings applied from the start. Pulls and nudges are temporary live tests. Scrub to return to the animation. Camera changes, switching views and changing the brush size keep cached motion.

The cache belongs to the active animation in this session. Switching animations or opening a project rebuilds it as needed. A project remembers the playhead without storing the cache. Bakes always simulate the selected clips in full with their own settings. Loop warm-up and compression can make the exported result differ slightly from the preview.

## Export several animations in one Godot GLB in 1.21

1. Open **Mica** to try it. For your own character, open a GLB or project with several clips. In Blender, use **Send Selected Character** with **Motion → Actions** to include assigned and stashed actions.
2. Paint or enable at least one region. Open **Bake GLB → One GLB · Godot**, check the clips you want, and choose the sample rate. Try **Wave** and **Hop** at **30 fps** with **Auto**.
3. Expand **Estimate** to see the shape counts and expanded memory. Choose **Export one GLB**. The browser downloads the file. Use **Download again** if the browser blocks the first download.
4. Copy the GLB into a Godot project and open its imported scene. In **AnimationPlayer**, select **Wave_Baked** or **Hop_Baked**. Switch to **Wave** or **Hop** to compare with the original. For a repeating action, enable looping in Godot’s animation import settings. A closed bake matches the endpoints, while Godot controls playback.

The file contains one copy of the character with all source clips plus one `_Baked` clip for each selection. SoftLab keeps the skin, textures, root motion, expression targets and each clip’s preset blend keys. It makes names unique, replaces unsupported punctuation and writes neutral physics weights on the original clips. Unchecked clips keep their original animation only.

**New shapes per mesh** defaults to 64. Existing expressions stay outside this cap. **Max RMS error** defaults to 2% and checks the estimated relative error of the simulated displacements on each mesh for each clip. The result shows the worst pair. Expanded size covers the new positions and normals, excluding the rest of the scene and engine overhead.

SoftLab tries separate shape ranges first. When they exceed the budget, eligible clips can share compressed shapes. Clips explicitly set to **Exact** keep their own shapes. If the cap, memory budget or error limit prevents the export, adjust the settings or use **Batch** for separate files. The editor keeps the requested sample rate and never exports a partial selection.

**Save project** remembers the selection and export settings. Keep the downloaded GLB separately. To revise an animation, update the source clips in your project, export the set again, and replace the GLB at the same path in Godot. Keep clip names stable when other scenes refer to them. For **Apply to Original** in Blender, use **Batch → Blender**. The combined export always downloads a file.

## Save and reopen a project in 1.20

Choose **Save project** or press **Ctrl+S** (**⌘S** on Mac). The browser downloads a `.softlab` file. Check your downloads before closing the editor. Each save requests a new download. Renaming that file is fine.

1. Open Mica and choose **Hop**. Change the paint, move the playhead and try **Compare**.
2. In **Bake GLB → Batch**, select just Hop, choose **Compressed** for that row and close the dialog.
3. Choose **Save project**. Reopen the downloaded file through **Open → Open project**, drop it into the editor, or use **Open SoftLab Project** in Blender’s sidebar. The original GLB can be offline.
4. Press **Play** to restart simulation at the saved pose. Open **Bake GLB** to check the batch selection and quality.

The file contains one copy of the source GLB, including its rig, embedded textures and source clips. It stores the region list, active selection, weights, mute switches, brush and physics settings, preset links, per-clip keys and overrides, preview frame rate, camera, display, playback speed, comparison split, single and batch bake options and recent batch history. Only animations present in the source can travel with a project. Use **Motion → Actions** when sending several actions from Blender.

**Keep your baked GLBs separately.** The project excludes finished exports, pending Blender results, solver state, undo history and the user’s preset library. Playback starts paused. A downloaded result may show **Needs review** until baked again. Export custom presets through **My presets** to move the entire library.

**Blender scene safety.** Projects carry no link to a scene object. Use **Open SoftLab Project** in Blender to send bakes back for **Import as New Copy**. Opening a file directly in the editor uses GLB downloads. For **Apply to Original**, use **Send Selected Character** on that rig and save the .blend after **Regions synced**. Existing GLB and setup JSON workflows are still available. **Save setup** at the bottom of the panel leaves the model out. **Load setup** requires the same GLB.

### Local recovery

Turn on **Local recovery** for this session. Edits trigger automatic saves. Use **Save now** to capture pending work and wait for the saved time. Unchanged snapshots do not use another slot. The latest save and one previous revision can each include the full character. These two slots are shared across projects in the same storage location. Download important copies before starting another project.

In **Open**, choose **Latest** or **Previous** when both are available. Use **Restore** to open a separate project or **Download** to keep a file. If a revision fails to open, try the earlier one. **Discard both** clears both local saves. Recovery starts off in a new session. Pausing leaves existing copies in place.

Blender keeps recovery in your extension profile. The SoftLab sidebar also offers **Recover SoftLab Project** with revision choices when both exist. Recovered work is detached from the original character. Browser storage depends on the profile and location. If storage is unavailable or full, download a backup. Keep a separate project file before changing computers, deleting local data or switching how you launch the editor.

### Updating animations

Use **Open → Update animations from GLB** to check an export of the same character with new or revised actions. Retain existing action names. Review the list and confirm before replacing the source. Identical files leave the current session alone. SoftLab compares the model data, including primitive order, vertex buffers, indices, morphs, materials, textures, bones, skin weights and inverse bind matrices. Use the same exporter settings. An ambiguous action or an unsupported change may require opening the GLB separately.

Blend keys keep their original times, so review shortened clips. An accepted update starts a separate project and clears in-memory results. Save finished exports before updating and choose **Save project** afterward.

## Try a sample

In **3D Viewport → N → SoftLab**, click **Mica** to open the robot with its belly selected. Choose **Hop**, **Wave** or **Nudge**. To bring the result into the scene, use **Bake GLB → Blender → Bake for Blender**. Choose **Import as New Copy** in the sidebar. Samples have no original scene object to update.

Opening a new file or sample from the browser switches to local GLB downloads. Save any edits with **Save project** first. To reopen a saved setup, choose the same character and use **Load setup**.

## Compare an animation in one minute

Open Mica, choose **Hop**, then click **Compare** or press **C**. Watch the belly as Mica lands. Pause with **Space**, step with **.** and try **Nudge**. The left pane shows the skinned animation without secondary motion. The right pane shows the simulated result. For a subtle effect, zoom in or use **Frame** on a painted patch. Change **Preset blend** during playback on characters with linked presets.

Drag the divider, use its arrow keys or double-click to centre it. Drag the reference to orbit both cameras together. Shift-drag to pan. Paint, erase, smooth or pull a region in the right pane. Select Surface to hide the weights. **C** closes the split. Hold **O** or the eye button for a full-width reference. Release to return. SoftLab keeps a single simulation running, so a view change keeps the playhead, weights and undo history. Only simulated motion is baked. Drawing both views costs extra rendering time. If playback slows down, try Fast preview or use the hold button.

In **Bake GLB**, review the filename or the Blender rig and clip. Expand **Estimate** for the existing and maximum new shape counts on each affected mesh. Expanded memory estimates cover new positions and normals only. **Exported** shows actual shape counts, GLB size and the estimated RMS error for compressed meshes. Try **Compressed** at 30 fps for longer clips. Match the first and last poses and preset blend values for a seamless loop.

Launch the editor from Blender to return a bake. The sidebar checks the destination again and asks before replacing a clip’s bake. **Import as New Copy** keeps the original untouched. Use **Save project** to reopen the character with its paint and settings.

For help, open **Character guide → Support report**, review the text and choose **Copy report**. It contains SoftLab’s version, renderer, counts, recent frame timing and the last error category. Nothing is sent automatically.

## Batch baking

Try **Mica → Bake GLB → Batch**. Select **Wave** and **Hop**, leave **30 fps** and **Auto** selected, then click **Bake selected**. Each clip uses shared paint with its own blend keys and effective region settings. You can override quality and looping by row. A seamless loop needs matching poses and blend values at both ends. Use **Single clip** for test motions or a per-mesh estimate.

SoftLab checks each clip first and skips blocked rows with an explanation. Jobs run one at a time. **Stop** keeps completed results. Click **Retry** on a failed row or **Retry failed** to run just the failed jobs. The original motion, playhead and selected region return after the batch.

- **Blender** sends one result per clip to the sidebar. The next send for the same clip replaces its pending result. For a character sent from the scene with **Motion → Actions**, review the checked targets in **Returned clips** and choose **Apply Selected** in Object Mode. SoftLab checks the whole selection before writing. If staging one clip fails, its previous shape keys are kept and the other clips can finish. Save the .blend. Samples and files opened from disk use **Import as New Copy** individually.
- **GLB file** creates a numbered file for each motion. Each file keeps the rig and source clips, with a new animated clip ending in `_Baked`. Use **Save GLB** or **Download ZIP** for all available results up to 128 MiB. Larger sets can pause between clips. Check that the current downloads are saved, then choose **Saved · Continue** to free their memory. Keep the page and character open until you have saved the results.
- **Needs bake** selects new, changed and unverified clips. **Current** means the recipe matches a result the editor can identify. **Needs rebake** means the clip, active regions, blend curve or export settings changed. **Needs review** means SoftLab could not verify the previous result or its source. A setup JSON contains settings and recent batch records. Keep your baked files separately. After reloading a file, the editor cannot verify a previous browser download.

## Switch editor layouts

SoftLab opens in **Blender view** the first time. Find the brush tools on the left, region and physics settings on the right, and playback controls below the viewport. Click **X**, **Y** or **Z** to look along an axis. Click the same axis again to see the opposite side. The grid button shows or hides the floor.

Choose **Classic view** in the import window or the top bar to restore the previous layout. Select **Blender view** to switch back. You can switch during playback without losing your paint, brush settings or undo history. SoftLab remembers the layout in your local add-on preferences, separately from the character and the Blender file.

## Send a character from your scene

1. In **Object Mode**, select the armature or one of its skinned meshes. In **Pose Mode**, use the active rig. The sidebar shows which rig will be sent. If you have several characters selected, make the one you want active.
2. Leave **Motion** on **Actions** for separate assigned and stashed clips. For blended NLA tracks or a performance driven by constraints, choose **Timeline**. That samples the scene's **Start** through **End** frames into a single clip starting at zero. Shorten the range first for a quick test.
3. Click **Send Selected Character**. Blender prepares a temporary GLB and opens the Character Editor. You can use an unsaved scene. Large characters may take a few seconds to prepare.

SoftLab includes visible meshes connected by an Armature modifier or parent hierarchy, including attached clothing and accessories. Hide any variants you want to omit in the current view layer. Keep at least one skinned mesh visible. The export uses Blender's bundled glTF 2.0 exporter with skins, shape keys and compatible materials. For a custom control rig, choose **Apply to Original** after baking. That keeps the character’s Blender-specific controls, constraints and drivers in the scene.

The editor works on a snapshot. After changing the rig or its animation in Blender, send the character again. **Reopen** loads the existing snapshot and most recently synced regions.

## Keep paint with your Blender character

1. Click **Send Selected Character**. Paint or tune one or more regions. SoftLab syncs changes to the original armature object as you work. You can leave the rig unselected while painting.
2. Wait for **Regions synced · Save .blend** in the browser. Use **Sync now** to send an edit immediately or retry after an interruption. In Blender, save your project with **Ctrl+S** or **File → Save**. You can save the regions before baking.
3. Open the saved project later, select the character and use **Send Selected Character** again. **Regions restored** confirms that your paint and settings loaded.

Each character keeps its own region names, order, colours, full-precision weights, brush settings, physics values, active region, individual enable switches and **All physics** switch. Choose the animation you want each time. History, camera view, motion selection and bake options are local to the editor. SoftLab never saves the .blend file for you.

The setup uses original Blender vertex indices within each material section. You can rename the rig or meshes, choose another action, change timeline ranges, and reapply a bake. Keep the painted meshes visible and their topology and material boundaries intact. If a painted mesh cannot be matched, SoftLab protects the existing setup and reports the problem. Restore the missing mesh and resend. To start over after a topology change, end the session, select the rig, and click the trash icon beside **Regions on character**. Confirm **Clear Regions**. Applied shape keys remain.

For older setups, use **Load setup** on a matching source sent from the scene. After the regions sync, save your .blend once. If your old JSON only matches a separately exported GLB, keep that original GLB and JSON together. A baked GLB alone cannot recover editable region settings.

## Auto-paint from bone weights

1. Start with an empty region or choose **Add region**. Open **Physics** and leave **Auto-paint** on. Pick a body part in **Physics preset**. For example, choose **Thighs** to start with the combined left and right thigh weights.
2. Check the overlay. **Bone weights** means a direct match. **Estimated** means the area shares bones with a larger surface. Hover over the vertex count to see the matching bones and meshes. You can compare presets while the automatic paint is untouched.
3. Click **Refine** to pause playback and switch to the brush. Use **B** for Paint, **E** for Erase, **S** for Smooth and **X** for optional mirrored strokes. **Ctrl+Z** undoes one stroke or one fill. **Revert** restores the previous physics sliders. Add another region for each area that needs separate settings.

Changing presets keeps hand edits, manually selected parts and paint restored from Blender or a setup file. To explicitly replace existing weights, choose **From bones…**, check the proposed vertex count and press **Replace paint**. You can also choose an individual bone if SoftLab cannot match a name. If you want a one-sided start, pick the left or right bone here. Turn off **Auto-paint** to try built-in settings alone. Custom presets always change just the five physics values.

**Body meshes (auto)** uses mesh and material names to prefer the body. Use **All skinned meshes** to include weighted clothing or choose one mesh to limit the fill. A single-mesh operation preserves the rest of the region. **Solo mesh** locks the target to the isolated mesh. If clothing hides the paint, isolate the body in **Selection → Select by part** to reach it.

The fill uses the skin influences available in the imported GLB, up to four per vertex. The original skin weights and bones stay unchanged. On a rig without separate chest, face or glute bones, SoftLab can use the rest pose to narrow spine, head or hip weights. These estimates work best with humanoid proportions and named left and right bones. If no usable weights match, the preset changes physics only. Select a source under **From bones…** or paint by hand.

## Reuse physics settings on other characters

1. Select a painted region, open **Physics** and choose a **Physics preset**. Try **Nudge** or play your animation to compare responses. You can change presets during playback. **Revert** brings back the five values from before the last preset change for that region. **Reset** returns to the SoftLab defaults.
2. Adjust the sliders to suit your character and choose **Save preset**. Give it a name, such as *Walk – relaxed*. Reusing an existing custom name asks before replacing it.
3. Send another character or open a different GLB. Select or paint a region, open **Physics** and choose your saved name under **My presets** in the dropdown. The new region keeps its own paint, symmetry, brush controls and enable switch.

The 11 original options under **Body parts** are **Cheeks**, **Shoulders**, **Upper arms**, **Pectorals**, **Chest · gentle**, **Chest · soft**, **Abdomen**, **Waist**, **Glutes**, **Thighs** and **Calves**. They adjust stiffness, damping, surface cohesion, gravity and max travel. Painted weights and mesh density also affect the result. Try reducing Max travel to limit motion or increasing Damping to settle it sooner.

**My presets** lets you apply, rename and delete saved entries. Editing a preset later leaves previously applied values and existing bakes unchanged. When a scene character is connected, applying a preset syncs the values to that region. Save your .blend to keep those changes and rebake clips when you want to update their motion.

The add-on stores custom presets in your local Blender profile, shared by both scene and file workflows. Use **My presets → Export all** to back up custom presets before changing Blender profiles. Use **My presets → Import** to merge that JSON file elsewhere. Matching names with different settings get a numbered copy. Identical entries are skipped. The preset file contains only names and physics settings. Use **Save setup** separately to back up painted regions for a specific GLB.

### Blend physics during playback

1. In **Regions**, choose **Create exaggerated regions** for a fresh character or use your existing linked regions.
2. Start the animation. Drag **Preset blend** below the **Regular** and **Exaggerated** buttons. At **0%** each region uses its regular settings. At **100%** it uses its exaggerated settings. **50%** puts each of the five physics values halfway between that body part’s two presets. Use the arrow keys for 1% adjustments. The buttons jump to either end.
3. Press **C** to compare both versions during playback. Choose **Undo switch** to restore the settings from before the last drag, including custom adjustments. Use **Revert** for the selected region alone.

The blend changes the five physics sliders on all linked regions. It preserves brush settings, stroke history, painted weights and playback position. Muted regions get the new settings and stay muted. **Mixed** means the linked regions do not share one blend value. Adjusting the blend replaces any custom physics values on linked regions. Hover over the linked count to see which regions are excluded.

**Physics → Switch as** links the active region to one of seven pairs without changing its current paint or sliders. Choose **Unlinked** to keep it out of the switch. SoftLab recognizes generated regions by their original body part, even after renaming. For older manual regions it can also recognize matching built-in settings or an exact body-part name. Check the link before switching if you used a preset as a starting point for another part. Choosing an individual paired body preset on a manual region also sets its link.

Without keys, the slider sets one blend for the entire animation. Your saved setup and Blender character keep that static response and the region links.

### Animate the preset blend

1. Choose an animation or **Test sway**. Click **Restart** to start at zero. Set **Preset blend** to the starting amount and click **Add key**. This pauses playback and turns on **Use keys**. If you see **Mixed**, choose a common blend first.
2. Drag the playhead across the graph or type a time in seconds and press Enter. Times snap to the nearest 1/120 second. Move the blend slider and release it to insert a key. Moving the slider during playback pauses at that point. The **Regular** and **Exaggerated** buttons set keys at 0% and 100%.
3. Click a diamond or use the previous and next buttons to visit a key. Moving the slider there updates the existing key. The trash button removes it. **Clear** removes the selected animation’s keys. The undo arrow restores the last key edit, separately from paint undo.
4. Choose **Linear** for a steady rate, **Smooth** to ease in and out or **Hold** for a step at the next key. Each curve holds its first and last values outside the keyed interval. Try 20% at 0 s, 95% at 1 s and 20% at 2 s with Smooth. Scrub either timeline to preview the changes with momentum.
5. In **Bake GLB**, check the motion and the key count. Exact and compressed bakes both evaluate the blend at 120 physics steps per second before sampling at the export rate. The result is animated shape keys in Blender or blend shapes in Godot. Loop warm-up needs matching start and end poses and blend values. Bake again after editing a curve.

**Use keys** applies the curve to all linked regions for preview and bake. Turn it off to compare or edit the shared static settings without deleting keys. Unlink a region to give it independent physics. Paint stays editable either way.

Curves follow the original Blender action and slot through a rename. A copied action gets independent keys. GLBs use the source file and clip index, so duplicate names stay separate. Earlier name-based curves transfer automatically on a unique match. If prompted, choose a source number or cancel to keep those keys unassigned. Save the setup JSON, or wait for **Regions synced** and save the .blend, to keep the editable curves. The exported GLB carries the resulting movement. **Rest pose** and **Nudge** use static settings.

### Exaggerated motion from the promo

In **Regions**, click **Create exaggerated regions**. SoftLab uses the character’s skin weights to create up to seven individually named, coloured regions. The button paints even when **Auto-paint** is off. Leave **Solo mesh** off to cover the whole character. If a body part has no matching weights, SoftLab skips it and you can use **From bones** to paint a new region manually.

Select a region to check its sliders in **Physics** or click **Refine** to paint, erase or smooth it. Left and right share one region per body part. Pectorals and soft chest have separate masks. **Undo** below the button restores the previous setup until you edit a region.

The button keeps your existing regions. Click it again to add missing parts without duplicating generated regions, even after renaming, editing or reloading them. Delete a generated region first if you want to recreate it from scratch. If the new matches would take you over the 16-region limit, the setup stays unchanged.

For one region at a time, open **Physics → Physics preset** and look under **Exaggerated (promo)**. The seven **Promo** options use the exact slider values from the video. Choose the matching entry under **Body parts** to compare the original response. **Revert** returns to the previous slider values.

| Region | Stiffness | Damping | Surface cohesion | Gravity | Max travel |
| --- | ---: | ---: | ---: | ---: | ---: |
| Upper arms | 14% | 15% | 51% | 0.20 g | 3.5% |
| Pectorals | 19% | 17% | 62% | 0.20 g | 2.5% |
| Chest · soft | 12% | 13% | 62% | 0.25 g | 2.5% |
| Abdomen | 16% | 17% | 51% | 0.25 g | 3% |
| Glutes | 14% | 16% | 54% | 0.30 g | 3% |
| Thighs | 12% | 14% | 47% | 0.30 g | 4% |
| Calves | 22% | 21% | 55% | 0.15 g | 2.5% |

**Auto-paint** uses your rig’s weights for the chosen area. The video used masks refined for the dancer. To try the same approach, apply **Promo · Pectorals** and **Promo · Chest · soft** to separate regions. On a rig with shared chest bones, click **Refine** to taper the overlap and preview a landing. Increase **Damping** to settle the motion faster or lower **Max travel** to limit the displacement.

The built-ins are available immediately in both layouts. If you imported the promo pack earlier, those copies remain editable under **My presets**. The picker marks matching custom names **(saved)**. Saved copies apply the sliders only.

## Mirror brush strokes

1. Select a region and open **Selection → Brush**. Enable **X Symmetry** or press **X** with Paint, Erase or Smooth active. The switch is available in both layouts and starts off for new regions and older setups.
2. Brush either side. A second, dashed outline previews the matching position on the other side. Both sides use the same weight or strength and falloff. Where the two brush areas overlap, each vertex receives the stronger influence once.
3. Press **Ctrl+Z** to undo both sides of the stroke together. Press **X** again for one-sided edits. Toggling symmetry leaves earlier strokes untouched. The option is saved per region in Blender and in the setup JSON.

SoftLab pairs nearby matching vertices across the left and right sides of the unposed character along X. You can orbit the view or pause an animation and paint in that pose. Symmetry works best on matching geometry. Unmatched details, such as a one-sided hairstyle, receive only direct strokes. **Solo mesh** protects hidden pieces. Turn it off to mirror between separate parts such as a pair of gloves. The switch affects brush strokes only. Test, bone and mesh selection, and **Smooth region** work as before.

## Adjust the brush edge

In **Selection → Brush**, use **Falloff** with Paint, Erase or Smooth. **Brush radius** sets the overall size. **Falloff** sets how much of that radius fades towards the edge. The small circle beside the slider previews the fade. The inner dashed circle on the model marks the full-strength area when there is room to show it.

| Falloff | Result |
| --- | --- |
| 0% | A hard edge for precise boundaries |
| 40% | The original SoftLab brush, with full strength across the inner 60% of the radius |
| 80% | A broad, soft transition with a small full-strength centre |
| 100% | A smooth fade from the centre to the outer edge |

Each region remembers its own value in the Blender project and setup JSON. Older projects start at 40%. The slider affects future strokes. Paint keeps the higher weight where strokes overlap.

## Smooth part of a painted region

1. Select the region you want to touch up. Choose **Selection → Brush → Smooth** or press **S**. A purple circle marks the brush.
2. Centre the brush on a rough edge. Try **50% Smooth strength** and **80% Falloff**. Click for a single pass or drag along the edge. Repeat for more blending. Lower the strength for finer adjustments.
3. Press **Ctrl+Z** to undo a whole stroke. Use **B** to return to Paint or **E** for Erase.

Smooth blends neighbouring weights under the brush and, with X Symmetry enabled, on the matching patch. It can soften both sides of a boundary. Other regions stay unchanged. **Smooth region** under **Select by part** still applies one pass to the entire active region.

Each region remembers Smooth strength separately from Paint weight. Wait for **Regions synced** and save your .blend. Existing action bakes keep their recorded motion until you rebake them.

## Open an existing GLB

Use **Open GLB in SoftLab** in the same sidebar or **File → Import → SoftLab · Open in Browser (.glb)**. Choose a self-contained GLB. This works without selecting or importing anything into your Blender scene. A GLB opened from disk has no link to the original Blender vertices, so it offers **Import as New Copy** only.

## First bake

1. Look for **Blender connected** under the model name in the browser. If automatic launch fails, click **Copy Link** in the sidebar and paste it into a local browser.
2. Choose a body preset in **Physics** and click **Refine**, or start with a brush, mesh or bone in **Selection**. Use **Physics** to tune the response. Use **Add region** for another mask with independent settings. Mute regions to exclude them. The editor supports up to 16 regions and blends overlaps.
3. Choose a motion at the bottom of the viewport. Play it or press **Space** to preview. Use **Test** to pull the surface, or **Nudge** to apply a push. If the GLB has no animation, choose **Test sway**.
4. For a scene character, wait for **Regions synced** and save your .blend. For a file opened from disk, use **Save setup** for an editable .softlab.json backup. Reopen the same GLB and choose **Load setup**. To keep a portable backup of a scene character, also choose **Save Source GLB**. Manual JSON imports require the matching GLB.
5. Click **Bake GLB**. Choose **Blender**, your motion and a sample rate. Start with **30 fps** and **Auto**. For fast movements, try **Compressed · High detail**. Enable **Seamless loop** for a repeating clip if available. Click **Bake for Blender**. Use **Download GLB** afterward to save a permanent copy, or choose the **GLB file** destination for a download only.
6. Return to Blender in **Object Mode**, open **N → SoftLab** and check the clip and rig names. Choose **Apply to Original** or **Import as New Copy**. Play the animation and save your Blender project.

## Bake several actions on one rig

1. Select the armature or a skinned mesh. Set **Motion → Actions**, then **Send Selected Character**. The browser lists the assigned and stashed clips. If a clip is missing, assign it to the armature or stash it in the Action Editor and send again.
2. Open **Bake GLB → Batch** and choose **Blender**. Check the clips you want. Set the shared sample rate and choose **Bake selected**.
3. In Blender’s Object Mode, check **New** and **Replace** under **Returned clips**. Uncheck anything you want to leave alone. Click **Apply Selected** and confirm replacements. Select a row to see its destination or why it is blocked. Individual **Apply to Original** and **Import as New Copy** remain available for eligible results. Save the .blend before closing.
4. Use the armature’s Action Editor or click a name under **Saved bakes**. SoftLab plays the physics linked to the active action and slot. Choosing an unbaked action or clearing the action turns off linked physics. Renaming the action keeps its link. Choose **Mute Physics** to compare with the original motion.

Keep SoftLab enabled for automatic switching. Once applied, the browser can close. All rig actions share the character’s current paint setup, and each action keeps its own baked deformation. A new bake for the same action replaces that action’s previous physics, including any meshes removed from its selection. Other actions, shape key animation and facial drivers stay in place. To keep alternate versions for one motion, duplicate its rig action first and bake the duplicate.

**Upgrading a previous project**. For a physics track created with SoftLab 1.4 or 1.5, select its original action on the armature and click **Link Earlier Bake** once. This attaches the existing physics without simulating it again. Unlinked earlier bakes stay available separately when you add a new action.

**Timeline and test motions**. Timeline captures one scene performance, including blended NLA strips. That bake and the test motions are separate manual choices under **Saved bakes**. Choose **Follow Active Action** or change the rig action to resume automatic switching. For separate action bakes, use **Actions**. The switch follows the assigned rig action and slot. It does not crossfade the physics of overlapping NLA strips.

## Apply to Original

Start with **Send Selected Character** in this version of SoftLab. Keep the same Blender scene open until you apply the bake. You can change your selection. SoftLab remembers the original armature and meshes, including how Blender split their vertices at seams and material boundaries.

- **Apply to Original** creates relative shape keys on the affected meshes and a separate **SoftLab** track named for the clip on each mesh’s shape key data in the Nonlinear Animation (NLA) editor. The original material assignments, rig, modifiers, existing shape keys and actions stay in place. The track uses standard Blender animation and works after saving and reopening the project.
- Play the source action you chose for the bake. **Actions** aligns the keys to the start of that action, including a stashed action. **Timeline** aligns the keys to the start of the exported frame range. A 30 fps bake in a 24 fps scene uses fractional frames to preserve the motion’s duration. The original scene FPS, playhead and playback range stay unchanged.
- For comparison, select the rig or a skinned mesh and click **Mute Physics** or **Enable Physics** in the SoftLab sidebar. The toggle applies to SoftLab’s keys on the selected rig in the current view layer. If the mesh displays only one shape, turn off Blender’s **Show Only Shape Key** pin.
- Reapplying replaces only the keys and track for that same clip. A hand-made key with a similar name is kept. To keep both results, save a version of your project first or choose **Import as New Copy**. Undo is available immediately after applying. Sending the character again leaves managed physics keys out of the new snapshot.
- Changing the base geometry, replacing a mesh, changing scene FPS or reopening the project breaks the mapping. Send the character again after making changes. Linked data, shared mesh data and absolute shape keys need a separate copy or an editable single-user mesh with relative keys.
- Only the simulated shapes and their weights are transferred. Use **Import as New Copy** to bring back the entire animation, including the extra root motion from **Test sway**.

## Import as New Copy

This option imports the full baked GLB as new scene objects, including its skeleton, materials and animation. Hide overlapping characters to inspect the result. Play the action ending in `_Baked`. When switching actions manually, keep the action on the armature and the shape key action in sync.

**Match FPS and range for copy** is off by default. Enable it before importing a copy to set the scene FPS to the chosen bake rate, preview the clip from frame 0 and exclude a repeated loop endpoint. This changes the FPS for the entire scene and only applies when importing a copy.

## Longer animations at 30 fps

**Sample rate** controls when SoftLab records the motion. **Blend shapes** controls how those samples are stored. The solver runs at 120 Hz for all modes.

| Blend shapes | When to use it |
| --- | --- |
| Auto | Uses Exact for up to 90 shapes when the mesh fits. Switches to Compressed for longer or denser recordings. |
| Compressed | Keeps the chosen sample rate while reusing up to 48 new shapes per mesh. A good first pass for long clips and game assets. |
| Compressed · High detail | Uses up to 96 new shapes per mesh. Try it on fast dance moves or when several regions move independently. |
| Exact | Stores a shape for each distinct sample. Useful for short shots. Subject to the original memory limits. |

Compression uses principal component analysis (PCA) on the motion of painted vertices. The export contains ordinary glTF blend shapes with animated weights between zero and one. The clip keeps its original duration, including any final fraction of a frame. After baking, the dialog shows the number of new shapes and an estimated relative RMS error for the mesh with the largest error. The percentage measures the simulated displacement in local coordinates. A lower value indicates a closer fit.

Keep **Actions** selected in Blender to include the complete assigned animation. **Timeline** samples only the scene Start through End range. For a long action, check that the range reaches the last pose if you use Timeline. **Match FPS and range for copy** makes it easy to play the whole imported clip.

SoftLab keeps the full mesh resolution. Larger recordings may need a second simulation pass to stay within the memory budget. The number of shapes may drop on very dense characters. If the bake is larger than desired, use Compressed, reduce the number of affected meshes, or send a shorter frame range. Always start a new bake with the source character to avoid layering additional shapes on a previous bake.

## What the bake contains

The editor reruns all enabled regions at 120 physics steps per second on the original mesh. Preview speed, frame rate, quality and manual mouse drags do not determine the stored frames. Settle and Nudge are available as two-second motions. The GLB keeps the source skeleton and clips. It adds one clip using new shape keys that start with `SoftLab_`. Godot reads them as blend shapes. The result plays without SoftLab. New forces during gameplay require a live solver.

Use one binary buffer with embedded textures, triangle meshes and at most four bone influences per vertex. The editor accepts GLBs up to 180 MiB, one million vertices and two million triangles. The maximum clip length is one hour. Output size and weight-track limits can be reached sooner, especially with many affected meshes. See `source/README.md` for the limits.

## Local sessions and troubleshooting

- SoftLab uses a helper bound to **127.0.0.1** on a temporary port. Blender lists network and file permissions for this purpose. The helper stages one returned GLB per clip in a temporary directory. Large characters with many clips need enough free disk space for these files. No model is uploaded to a website.
- Keep Blender open during editing. Keep the session link private. Use one editor tab per session. Wait for the sync confirmation before closing the tab. For GLBs opened from disk, choose **Save setup** before refreshing.
- To start a new session, send a character or open another GLB in Blender. Opening a replacement using the browser’s **Open** control switches to the file download workflow. The connection only applies to the GLB Blender opened.
- A new bake replaces the temporary result for that clip only. **End Session**, starting a new session, disabling the extension or closing Blender clears the temporary files. Download your GLB and save the setup first. Synced regions on the original rig, applied shape keys, imported objects and separately saved files remain. Save the Blender project to keep scene changes.
- If the browser loses the connection, save a GLB from the bake dialog and use Blender’s regular glTF importer. If import is unavailable, enable the bundled glTF 2.0 importer in Blender. If preview is slow, choose **Fast**, keep WebGL 2 enabled and reduce the simulated area.
- If **Send Selected Character** is disabled, switch to Object Mode and select the armature or its mesh. Check that the rig is in the current view layer and the mesh has vertex weights and a working Armature modifier. Exit NLA Tweak Mode before sending. For a rig that needs custom export settings, use the GLB file workflow.

## Source and tests

`__init__.py` defines the Blender panel and operators. `character.py` resolves the armature, filters the visible meshes and restores Blender state after export. `binding.py` records the per-vertex correspondence during the temporary export. `regions.py` matches mesh instances and stores compressed Float32 masks on the rig. `transfer.py` reads only the new morph data and maps it into Blender coordinates. `apply.py` writes the shape keys and tracks. `playback.py` follows armature actions and clears the previous clip’s weights on a switch. `session.py` manages the child process, snapshot and temporary bake. `bridge.py` serves the bundled `app/` files, the chosen GLB and the authenticated return route. Only Blender’s main thread uses the Blender API. The helper uses Python’s standard library.

The editor source and C++ solver are in `source/`. The Blender helper loads `source/web/character.html` for the active session. Keep this folder in the extension. To rebuild from source, use a separate development copy. Follow `source/README.md` to install build dependencies and run `npm run build` followed by `npm test` inside that folder. Copy the contents of `source/dist/` into `app/`. You can omit `character-parallel.wasm` because the editor embeds it in `app.js`. From `source/`, run `python tests/local.py` to verify selection, transfer, baking and cleanup with the included Mica sample. From the folder containing the manifest, run `blender --command extension build`. With the extension enabled in the default user repository, test both workflows in a clean background Blender process using `blender -b --python-exit-code 1 --python source/tests/scene.py`. With development dependencies installed in the source folder, run `blender -b --python-exit-code 1 --python source/tests/apply.py` to test region sync, stale tabs, multiple materials, hidden meshes, shape key preservation, repeat baking and muting. Run `blender -b --python-exit-code 1 --python source/tests/actions.py` to test multiple clips, same-frame switching, replacement, persistence, and export. Run `blender -b --python-exit-code 1 --python source/tests/batch-scene.py` to test bulk application, rollback, facial drivers and clip identities after saving and reopening. The development dependencies are unnecessary for installation.

The Blender extension code is distributed under GPL-3.0-or-later. See [LICENSE.txt](LICENSE.txt). Bundled dependencies, fonts and their notices are listed in `app/THIRD_PARTY.txt`.
