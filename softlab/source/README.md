# SoftLab editor · Engine 2.0.0 RC2

SoftLab is a real-time 3D soft-body simulator written in C++17 and compiled to WebAssembly with Emscripten. The character editor applies secondary motion to painted regions of an imported rigged GLB. Everything runs on the client.

This folder contains the editor source for the SoftLab Blender extension. For normal use, install the extension ZIP as described in the top-level README. The built application lives in `../app/`.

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

## RC2 verification

The regular suite exercises nested expression tracks, loop startup failure, muted actions, late cancellation and recovery. Run `tests/actions.py` inside a clean Blender profile with this extension installed to exercise retiming, tangent edits, strip edits, undo, redo and reopening a saved scene. Keep the installed Three.js version pinned when rebuilding. The node-local shape animation adapter uses the loader’s track creation hook, which is covered by `tests/mixed-targets.mjs`.

Run `npm run test:long` to exercise a 330-second repeated Hop at 30 fps with two simulated meshes. It checks the replay path, cancellation and rebaking. Run `tests/long-scene.py` in an empty background Blender instance with the extension enabled and Node on PATH to check a 3,609-sample round trip, including the preview range and fractional current frame. The regular suite also checks malformed late keys, expression timing, mixed shape targets, queued edits and a million-weight mask.

Run `npm test` after building. The tests include suggested layer order, contact diagnostics, archive revisions, import guidance and the morph-track checks. Run `python3 tests/recovery-bridge.py` for the local helper, including stale writes, file rotation and recovery after corruption.

With Blender and Godot on PATH, use `npm run test:engines`. Set `BLENDER` and `GODOT` to override the executable paths. This optional test creates single-clip, combined and shared-compression GLBs in a temporary folder, imports them into both applications, switches actions and samples local deformation. It checks Godot with its default animation import settings and with the optimizer off. Tested with Blender 5.3.0 and Godot 4.8.

## Loop cache and collision changes in Beta 9

`web/loop-cache.js` plans a bounded set of preview poses on the absolute frame grid. It includes both range endpoints, treats the reset pose as free and stores checkpoints within the existing cache limit. During a build, the preview worker advances at 120 Hz from the nearest usable earlier state. It sends checkpoint data for requested poses and small acknowledgements for intermediate steps. The editor keeps its visible pose and solver state. A cancelled build can resume from saved checkpoints. A changed physics recipe invalidates the build.

The SIMD collision path filters batches of candidate garment faces before exact contact checks. It also refits bounds in groups and uses an optional projection cache for eligible body surfaces. The cache requires up to 1.25 MiB of solver memory and stays inactive for large or unsuitable surfaces. Scalar fallback remains available.

Run `node tests/loop-cache.mjs` for fractional frame rates, range endpoints and memory limits, then `node tests/worker.mjs` for worker replay, cancellation and state checks. Use `node tests/first-pass.mjs /path/to/previous.wasm --dense` for the four-layer stress test.

## Worker skinning and parallel contacts

The worker takes an initial copy of rest positions, joint indices, skin weights, local inputs and the active binding. The animation mixer sends the current bone palette and only morph primitives whose influences changed since the previous queued pose. A transferable output buffer holds the skinned pose, state and any exact cloth view. The editor adopts completed packets in tick order, recycles the transfer buffers and retains its own cache. A seek, edit or rig change cannot apply an old recipe to the current model.

The SIMD build with imported shared memory lives at `dist/character-parallel.wasm`. The web build embeds it and the helper code in `app.js`. It compiles that module only when the physics worker selects a pool. Each helper gets a private 256 KiB stack in the worker's linear memory. The driver updates the hierarchy and dispatches disjoint ranges of contact queries. Welded seam groups stay together. Independent loose-cloth queries, active swept checks and sufficiently large clearance updates can run in parallel. The driver sums per-lane counters and takes maxima after the barrier. Order-sensitive constraints, garment-pair corrections and adaptive refinement stay serial.

`web/collision-plan.js` selects the pool. A minimum of 1,024 rows per eligible stage also applies in C++. Auto requires at least four reported CPU cores and chooses from one, two or four solver threads. It considers loose vertex count, the number of active garment parts, body faces, fitted work and sweeping. Auto considers a layered outfit with at least 3,072 loose points and 12,288 body triangles, a garment with at least 4,096 loose points and 20,480 body triangles, or at least 16,384 loose points. For these cases, fitted points cannot outnumber half the loose points. A fitted-only swept pass can qualify with at least 8,192 points and 20,480 body triangles. Trim and unrelated mesh detail do not count. These thresholds reflect short tests and can be overridden in the cache menu. User-requested Parallel still requires an eligible pass and at least two cores. On a custom server, set `Cross-Origin-Opener-Policy` to `same-origin` and `Cross-Origin-Embedder-Policy` to `require-corp` and serve the application on loopback or HTTPS. The local Blender bridge already does this.

Run `npm run build` before testing. `node tests/worker.mjs` checks animated skinning, morph holds, cache restoration, re-seeking and recovery. `node tests/parallel.mjs` uses real helper threads, checks selection rules, compares every world position and report over a four-layer fixture on one, two and four solver threads, and forces a helper launch failure. Both run in `npm test`.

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

Worker tick timing includes palette preparation, skinning, solving and packing. Main-thread timing includes posing, solving and storing checkpoints. Compare actual playback speed to include scheduling and transfers. Dense interacting layers can still take longer than real time to compute. Previewing the range once before scrubbing helps. Saved projects and earlier bake records remain compatible.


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

## Compare an animation in one minute

Open Mica, choose **Hop**, then click **Compare** or press **C**. Watch the belly as Mica lands. Pause with **Space**, step with **.** and try **Nudge**. The left pane shows the skinned animation without secondary motion. The right pane shows the simulated result. For a subtle effect, zoom in or use **Frame** on a painted patch. Change **Preset blend** during playback on characters with linked presets.

Drag the divider, use its arrow keys or double-click to centre it. Drag the reference to orbit both cameras together. Shift-drag to pan. Paint, erase, smooth or pull a region in the right pane. Select Surface to hide the weights. **C** closes the split. Hold **O** or the eye button for a full-width reference. Release to return. SoftLab keeps a single simulation running, so a view change keeps the playhead, weights and undo history. Only simulated motion is baked. Drawing both views costs extra rendering time. If playback slows down, try Fast preview or use the hold button.

In **Bake GLB**, review the filename or the Blender rig and clip. Expand **Estimate** for the existing and maximum new shape counts on each affected mesh. Expanded memory estimates cover new positions and normals only. **Exported** shows actual shape counts, GLB size and the estimated RMS error for compressed meshes. Try **Compressed** at 30 fps for longer clips. Match the first and last poses and preset blend values for a seamless loop.

Launch the editor from Blender to return a bake. The sidebar checks the destination again and asks before replacing a clip’s bake. **Import as New Copy** keeps the original untouched. Use **Save project** to reopen the character with its paint and settings.

For help, open **Character guide → Support report**, review the text and choose **Copy report**. It contains SoftLab’s version, renderer, counts, recent frame timing and the last error category. Nothing is sent automatically.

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

## Batch baking

Try **Mica → Bake GLB → Batch**. Select **Wave** and **Hop**, leave **30 fps** and **Auto** selected, then click **Bake selected**. Each clip uses shared paint with its own blend keys and effective region settings. You can override quality and looping by row. A seamless loop needs matching poses and blend values at both ends. Use **Single clip** for test motions or a per-mesh estimate.

SoftLab checks each clip first and skips blocked rows with an explanation. Jobs run one at a time. **Stop** keeps completed results. Click **Retry** on a failed row or **Retry failed** to run just the failed jobs. The original motion, playhead and selected region return after the batch.

- **Blender** sends one result per clip to the sidebar. The next send for the same clip replaces its pending result. For a character sent from the scene with **Motion → Actions**, review the checked targets in **Returned clips** and choose **Apply Selected** in Object Mode. SoftLab checks the whole selection before writing. If staging one clip fails, its previous shape keys are kept and the other clips can finish. Save the .blend. Samples and files opened from disk use **Import as New Copy** individually.
- **GLB file** creates a numbered file for each motion. Each file keeps the rig and source clips, with a new animated clip ending in `_Baked`. Use **Save GLB** or **Download ZIP** for all available results up to 128 MiB. Larger sets can pause between clips. Check that the current downloads are saved, then choose **Saved · Continue** to free their memory. Keep the page and character open until you have saved the results.
- **Needs bake** selects new, changed and unverified clips. **Current** means the recipe matches a result the editor can identify. **Needs rebake** means the clip, active regions, blend curve or export settings changed. **Needs review** means SoftLab could not verify the previous result or its source. A setup JSON contains settings and recent batch records. Keep your baked files separately. After reloading a file, the editor cannot verify a previous browser download.

## Switch editor layouts

The editor starts in **Blender view** with a left toolbar, a properties panel on the right and playback controls at the bottom. Click an axis in the viewport to align the camera. Click it again to flip sides. Use the grid button to toggle the floor.

Select **Classic view** in the import window or the top bar for the previous interface. **Blender view** switches back. The two layouts share one editor and undo history. The extension saves it in SoftLab’s local preferences.

## Run the add-on

Install the add-on ZIP in Blender. In the 3D Viewport, press **N**, open **SoftLab** and select **Mica**, **Send Selected Character** or **Open GLB in SoftLab**. Blender starts the local helper and opens its editor in your browser. For a development build, see [Rebuild](#rebuild).

## Performance on full characters

The character editor uses WebGL 2 when available. The renderer label beneath the model name shows **WebGL 2** or **Software**, followed by the number of triangles being drawn.

Choose playback quality next to the renderer label.

| Mode | Behavior during motion |
| --- | --- |
| Auto | Uses the lighter view on large meshes over 500,000 triangles, on software rendering, or if the FPS falls below a playback-rate-adjusted threshold. Reselect Auto to reevaluate. |
| Fast | Reduces viewport resolution where needed and uses a simplified triangle list when available. |
| Full | Keeps all triangles during motion. Useful for examining small areas and complex materials. |

Pausing after a camera move or animation restores the original mesh. The soft-body solver, bone weights and saved selections always use the imported vertices. Existing SoftLab 1.1 setup files remain compatible with their original GLBs. Simplification can make fine details or tiny painted regions less visible during playback. Choose Full when inspecting a particular feature. Importing a large mesh can take a little longer because the preview is built once at load time.

If playback still feels slow, choose **Surface**, **Fast** and a 1× animation. Check that the renderer shows **WebGL 2**. If it shows **Software**, check the browser's graphics acceleration setting and restart the browser if you change it. Save your setup before refreshing. On a desktop, hover over the FPS reading after a second of playback to see CPU milliseconds spent animating, simulating and drawing. This excludes asynchronous GPU and compositor time. If animation and physics dominate, narrow the selection to areas that actually need secondary motion. The cost of the solver scales with the number of selected vertices and physics steps.

### Measuring changes

After installing the dependencies, generate the optional dense benchmark with Python 3 and run the Node benchmark from the project root.

```sh
python3 scripts/make_example.py --density 5 --out dense.glb
npm run bench -- dense.glb
```

The generated animated fixture has 368,680 vertices, 720,960 triangles and 24,480 vertices in the belly selection. Each sample advances two 1/120-second physics steps in the Wave clip. The script reports median wall time after ten warm-up iterations. The software rows include rasterization. The WebGL rows end after normal calculation and vertex packing. They exclude browser interaction, GPU upload, shader execution and presentation. Use the browser FPS reading for actual playback. Provide a previous character.wasm as a second argument to compare the WASM kernels under the same loader.

### How playback works

The loader builds a meshoptimizer preview for eligible meshes with at least 65,000 triangles. It simplifies individual primitives with borders locked and keeps an index mapping to the original vertices. The reduction target is approximate. Unreducible meshes retain their original triangle list. On suitable large models, Fast packs just the referenced positions, normals and weights into one dynamic GPU buffer. The original solver continues to update all active vertices at its fixed timestep. Static texture coordinates, material data and indices stay on the GPU. The WebGL path generates a full-resolution visibility buffer in WASM on demand for pointer input, avoiding a GPU readback every frame. If the WebGL context becomes unavailable, the editor uses its WASM software renderer.

## Auto-paint from bone weights

1. Start with an empty region or choose **Add region**. Open **Physics** and leave **Auto-paint** on. Pick a body part in **Physics preset**. For example, choose **Thighs** to start with the combined left and right thigh weights.
2. Check the overlay. **Bone weights** means a direct match. **Estimated** means the area shares bones with a larger surface. Hover over the vertex count to see the matching bones and meshes. You can compare presets while the automatic paint is untouched.
3. Click **Refine** to pause playback and switch to the brush. Use **B** for Paint, **E** for Erase, **S** for Smooth and **X** for optional mirrored strokes. **Ctrl+Z** undoes one stroke or one fill. **Revert** restores the previous physics sliders. Add another region for each area that needs separate settings.

Changing presets keeps hand edits, manually selected parts and paint restored from Blender or a setup file. To explicitly replace existing weights, choose **From bones…**, check the proposed vertex count and press **Replace paint**. You can also choose an individual bone if SoftLab cannot match a name. If you want a one-sided start, pick the left or right bone here. Turn off **Auto-paint** to try built-in settings alone. Custom presets always change just the five physics values.

**Body meshes (auto)** uses mesh and material names to prefer the body. Use **All skinned meshes** to include weighted clothing or choose one mesh to limit the fill. A single-mesh operation preserves the rest of the region. **Solo mesh** locks the target to the isolated mesh. If clothing hides the paint, isolate the body in **Selection → Select by part** to reach it.

The fill uses the skin influences available in the imported GLB, up to four per vertex. The original skin weights and bones stay unchanged. On a rig without separate chest, face or glute bones, SoftLab can use the rest pose to narrow spine, head or hip weights. These estimates work best with humanoid proportions and named left and right bones. If no usable weights match, the preset changes physics only. Select a source under **From bones…** or paint by hand.

## Physics presets

Open **Physics** and choose a body part from **Physics preset**. A built-in body preset can generate paint as described above. Each preset changes the five physics sliders for the active region and keeps its brush values, name, enable switch and other regions intact. **Revert** restores the previous values for that region in this session. Adjust a slider to fine-tune the response and click **Save preset** to save a reusable copy. Applying a preset copies its values. Later edits to a saved preset do not propagate to existing characters.

The add-on uses the Blender profile via the authenticated local helper. **My presets** offers rename, delete, **Export all** and **Import**. Use the JSON export to transfer up to 256 custom presets between Blender profiles and computers. If storage is unavailable and the editor shows **Session only**, export before closing that tab. Import validates all entries before merging, skips identical name and value pairs, and numbers conflicting names.

The portable format is `softlab-physics-presets-v1`. Each entry contains a name of up to 48 characters and settings for `rigStiffness`, `rigDamping`, `rigCohesion`, `rigGravity` and `rigTravel` in slider units. The character setup format is unchanged.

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

## Paint soft-body motion on your character

In **Selection → Brush**, turn on **X Symmetry** or press **X** to mirror new Paint, Erase and Smooth strokes. The second dashed outline previews the paired location. Ctrl+Z undoes both sides at once. Each region stores the switch independently. It starts off, including for older files. Unmatched vertices still accept direct strokes. Turn off **Solo mesh** to include separate matching parts.

The editor finds left and right pairs once per character when symmetry is first used. It uses neutral positions along the bind-space X axis with the hips or pelvis as the centre when available. Matching uses reciprocal nearest neighbours within each primitive or a compatible pair of separate left and right pieces. A posed or rotated view keeps the same vertex pairs. Uneven topology or asymmetrical accessories may yield partial matches. The solver applies the greater brush influence once where the two sides overlap.

**Selection → Brush → Falloff** sets the fraction of the radius that fades to zero for Paint, Erase and Smooth. Use 0% for a hard edge, 40% for the original brush or 100% for a fade from the centre. Each region stores its own value. The dashed guide marks the start of the fade, and the small preview updates as you move the slider.

Press **S** for **Smooth**. Click to blend weights once or drag over a boundary to soften it locally. The purple brush uses the same radius and falloff as Paint and Erase. Each region remembers its own **Smooth strength**. Repeated strokes build up the effect. One undo reverses one stroke. Use **Smooth region** for a single pass over the entire active region.

1. Choose **Open** or drop a binary glTF 2.0 file on the page. Under **Try a sample**, choose **Mica** for the robot with its belly selected. Your own GLB starts with an empty selection and playback paused.
2. Choose a body preset in **Physics** and click **Refine** to edit the paint. You can also start in **Selection** and paint the visible surface or choose a mesh or bone under **Select by part**. **Select** replaces the active region. **Add** expands the same region. **Remove** subtracts influence. A mesh contributes full weight. A bone contributes its skin weights across all affected meshes. Alt-click a visible surface to find its mesh. Use **Solo mesh** to reach a layer under clothing.
3. Choose **Physics** and adjust stiffness, damping, surface cohesion, gravity and max travel. Play an animation, drag the selected region or use **Nudge** to test it. A rig without animation can use **Test sway**.
4. Click **Add region** for a fresh mask and its own settings. Up to 16 regions can run together. Click a region to edit it, the pencil to rename it or its switch to mute or restore its motion. Change regions during playback without rewinding. **All physics** switches the whole simulation on and off. **Reset** restores the five settings for the current region only.
5. **Save setup** downloads all regions in one JSON. Reopen the same GLB and choose **Load setup** or drop the JSON into the character editor. Loading replaces the current regions. Single-mask setups from earlier versions open as Region 1. Earlier editors cannot open the new multi-region format.

The Weights view shows the active region in a blue-to-region-color gradient. Other enabled regions have a dimmer tint. When several masks cover the same vertex the simulation blends all five settings in proportion to the weights and uses the greatest weight for falloff. For instance, 75% and 25% weights give a 3-to-1 blend with 75% overall influence. Erasing one leaves the other intact. The simulated count includes each affected vertex once. Mesh connectivity can carry secondary motion between adjacent regions.

When opened through **Send Selected Character**, the editor syncs region edits to Blender after a short pause. **Sync now** sends pending edits immediately. Wait for **Regions synced**, then save your .blend. Blender matches the next export to the original mesh vertices. This keeps regions across animation changes. The manual JSON workflow remains tied to its original GLB.

The editor reads the GLB locally. A setup stores the file identity, vertex count, full-precision masks, names, colors, enabled states, settings and playback choices. It contains no geometry or textures. Import the byte-identical GLB because an export can reorder vertices. Each region has its own weight undo and redo history within a shared memory budget. History lasts for the current editing session.

| Character action | Input |
| --- | --- |
| Paint, erase, smooth, test, nudge | B, E, S, T, N |
| Toggle X Symmetry for this region | X |
| Undo, redo a weight edit | Ctrl or Cmd with Z, then Ctrl or Cmd with Y or Shift+Z for redo |
| Orbit | Drag the background, or right-drag anywhere in the viewport |
| Pan | Shift-drag, middle-drag or two fingers |
| Zoom | Wheel, pinch or plus/minus |
| Show the original framing | F |
| Weights, surface, wire mesh | 1, 2, 3 |
| Play/pause, single step, restart motion | Space, period, R |
| Show the character guide | ? |

### Physics controls

Stiffness returns each weighted point to its animated position. Damping reduces oscillation. Surface cohesion encourages neighbors to move together. Gravity pulls the selection along negative Y. Max travel limits the offset as a percentage of the normalized character scale. Start with a small travel limit and a soft weight gradient near rigid joints. Each region has independent settings. Use **Save setup** to keep a separate copy of a variant.

### Preparing a GLB

Export the armature and bound mesh together as a binary GLB. Include the animation clips you want to test and embed PNG or JPEG textures. Leave Draco off. Four nonnegative skin weights per vertex give the most predictable result. Split clothing into separate objects or material primitives if you want to isolate it. A single connected mesh also works with the brush or bone selector.

- The loader uses the default scene, primitive-level selection, the first four joint influences, animated node transforms and position morphs. Meshopt is supported. Static meshes can also be painted and moved with Test sway.
- The preview shows material colors, vertex colors, basic texture and alpha cutout shading. It simplifies transparency and lighting. It skips advanced PBR maps. Per-map preview size is capped at 2,048 pixels on the longer side with a shared 16-megapixel budget.
- Linked files, required Draco or KTX2 compression and GPU-instanced meshes are unsupported. Hard limits include 180 MiB of input, one million imported vertices, two million triangles and 4,096 mesh primitives. Split vertices count toward the limit. Memory and frame rate depend on geometry, selected area, screen size and hardware. A lower-detail game mesh usually gives a smoother preview.
- The editor adds spring motion to the animated surface. Body collisions can correct local gaps on fitted and loose garments. The solver does not generate an internal volume mesh. Use **Save setup** for editable SoftLab parameters and **Bake GLB** for a playable animation.

### Character implementation

Three.js reads glTF and evaluates animation tracks. The separate Emscripten module in `dist/character.wasm` performs linear blend skinning, connected brush selection, damping, spring integration, soft dragging, picking and rasterization. Coincident seams inside each primitive share a state when their original joint bindings match. The brush starts at the frontmost triangle and traverses connected vertices with a depth check. Each stroke adds weight up to the chosen brush intensity, with a feathered perimeter.

For the original single-mask API, see `web/rig.js` and `web/editor.js`. Instantiate a fresh module instance per rig using `Rig.load(arrayBuffer, filename, compiledModule)`. The adapter allocates typed views after growing the WASM memory. Use `rig.changeMotion('clip-0')` for the first clip, if available. After writing a normalized Float32 mask to `rig.mask`, call `rig.updateWeights()`. Update the animation with `rig.poseAt(timeInSeconds)` and call `rig.e.ch_step(steps, stiffness, damping, gravity, cohesion, maxTravel)` with 1 to 24 fixed 1/120-second steps. The UI converts travel percent to normalized distance by multiplying by 0.032. Read packed XYZ triples from `rig.world` and triangle indices from `rig.indices`. The underlying target positions are in `rig.pose`. For zero-weight vertices the two arrays have identical positions. Avoid growing the memory after binding these views.

For multiple regions, construct `new Regions(rig)` from `web/regions.js`. Call `rig.updateWeights()` after editing `rig.mask` or use `rig.partWeights()`. Use `regions.add()`, `regions.select(index)`, `regions.enable(index, enabled)` and `regions.setParameters({...regions.current.parameters, rigStiffness: 35})`. Advance the pose once, then call `rig.e.ch_advance(steps)` for the whole character. The active mask is available as `rig.mask` and the combined falloff in `rig.strength`. The solver computes vertex parameters when settings or masks change and reuses them at 120 Hz. It never runs a separate copy of the character per layer. Full-resolution linear memory grows by 32 bytes per imported vertex over the single-mask version. Each saved mask in the editor uses an additional four bytes per vertex in JavaScript memory.

## Bake a GLB for Blender or Godot

1. Import a character, paint or load the regions you want, and enable **All physics**. Mute any region you want to exclude. Save a setup alongside the original GLB if you plan to adjust the settings later.
2. Click **Bake GLB**. Select a motion and a sample rate. Start with **30 fps** and **Auto**. Choose **Compressed · High detail** for complex motion. A rig without clips can use **Test sway**, **Settle from rest** or **Nudge from rest**. Settle and Nudge run for two seconds. Nudge applies the push to the current enabled region.
3. Leave **Seamless loop** on for a repeating walk. The option is available for Test sway and clips whose start and end poses match, provided the blend also matches at both ends. It runs a warm-up, then reuses the first set of shape weights at the end. Turn this off for a single pass starting with zero displacement.
4. Click **Bake & export**. The browser downloads a new file ending in `-Baked.glb`. If the automatic download is blocked, use **Download again**. Click **Done** to return to editing.

The first clip in the new file has a name like `Walk_Baked`. It animates all enabled regions along with the original skeleton. The original clips, materials, textures and skin remain in the file. The source GLB stays unchanged. Baking runs locally at normal speed on the full mesh with 120 solver steps per second of motion. Preview quality and machine frame rate do not affect the sampling. A bake replays the chosen motion and excludes manual pulls. Playback in another application needs no SoftLab runtime. New forces, contacts or a different walk require another bake or a live simulation in the target application.

### Play the result

- **SoftLab sidebar in Blender**. Use **Send Selected Character** to start, then **Bake for Blender**. In Object Mode choose **Apply to Original** to add physics to the existing meshes. For multiple clips, use **Actions** when sending the rig. Apply each returned clip and save the project. With the add-on enabled, changing the assigned armature action activates its matching physics. **Import as New Copy** imports the entire GLB and also works with files opened from disk.
- **Blender GLB import**. Choose your scene frame rate first. Import the GLB through File → Import → glTF 2.0. Scrub the baked action on the armature and the matching animated shape keys on the mesh. If switching actions manually, switch both together. The new keys start with `SoftLab_`. For a 1.10-second loop at 30 fps with keys from frame 0 through 33, set playback to **0–32**. Frame 33 repeats the start.
- **Godot 4**. Copy the GLB into the project and open the imported scene. In its AnimationPlayer, play the clip ending in `_Baked`. For a repeated walk, enable linear looping for the clip in the advanced import settings and reimport. The secondary motion appears as blend shape tracks. The original clip is available for comparison.

### File size and limits

With **Auto**, up to 90 shapes are stored exactly if they fit. Longer clips switch to **Compressed**. The 120 Hz solver computes the original physical motion. Only vertices that affect the bake need to be skinned during intermediate steps. The export writes standard animated glTF morph targets and preserves the source animation. No glTF decoder extension is required.

The compressor in `web/pca.js` fits a separate basis for each affected mesh using a deterministic sparse projection and PCA on local position offsets. It uses an orthonormal basis of the projected range and diagonalizes the smaller covariance matrix. A compensation target per group of up to eight directions keeps weights between zero and one. This also keeps a neutral displacement neutral at playback. The normal offsets in compressed mode use the derivative of the area-weighted surface normal. Original expression targets and their original animation channels remain available.

**Compressed** uses up to 48 new shapes per affected mesh and **Compressed · High detail** uses up to 96. The fit ends early if it meets its target for relative RMS error in local displacements. These targets are 1% and 0.25% respectively. They are goals. Motion complexity or memory limits can raise the actual error. The reported estimate compares captured energy with total input energy on the least accurately represented mesh. It excludes normal differences and any adjustments made by destination importers.

A cache of up to 48 MiB holds selected offsets. Larger recordings can keep up to 192 MiB in temporary pages for projection. Above the device limit or if a page fails, SoftLab uses a second deterministic simulation pass. The spatial basis is limited to 192 MiB. The time-dependent coefficients have a separate cap. Compressed tracks use the selected sample rate with a final key at the source endpoint. The old **Exact** mode stores one new shape per unique sample with a limit of 360. Looping clips reuse the first set of weights at the endpoint.

Use one embedded binary buffer, triangle geometry and up to four skin weights per vertex. Avoid zero-scale bones. The clip duration limit is one hour. Expanded shapes are limited to 18 million vertex samples across affected meshes, and the new playback tracks have a combined budget of 12 million weights. The binary payload is limited to 384 MiB. The return helper accepts up to 400 MiB in total with at most 16 MiB of JSON. The input GLB limit is 180 MiB. Individual limits can be reached first. Work with the original GLB for future adjustments.

## Compare first-pass performance

Run `npm run bench:turn -- /path/to/previous/app/character.wasm` for a turning waist with 76,800 moving skin triangles and 6,146 clothing vertices across a fitted liner, a dress and two skirts. Each trial measures eight fresh ticks. The test compares positions, body corrections, sweeps and fabric reports at every tick. The optional second path selects another build, such as `dist/character-scalar.wasm`. The default is the local SIMD build.

After building, run `npm run bench:first`. To check the previous solver too, run `npm run bench:first -- /path/to/previous/app/character.wasm --dense`. The dense fixture moves 165,888 skin triangles and four loose layers with 8,464 vertices. Each trial resets the simulation and checks eight fresh ticks. A warm-up runs before timing. The benchmark compares all world coordinates and the body, cloth and swept contact reports with the optional baseline. It times the WebAssembly step alone, excluding rendering, the timeline cache and JavaScript pose preparation.

The build produces `dist/character.wasm` with SIMD and `dist/character-scalar.wasm` for compatibility. Keep both with the matching editor. The browser checks instruction support before requesting the solver. A previous skin contact supplies an initial upper bound after its barycentric point is reprojected onto the current pose. The new search still considers all closer surfaces and retries the full radius if the hint fails.

## Reproduce the layer benchmark

After building, run `npm run bench:layers`. To compare versions, pass the previous extension’s extracted module with `npm run bench:layers -- /path/to/previous/app/character.wasm`. The script also prints the final heights of four stacked pieces and a moving-edge crossing test. The regression assertions run with `npm test`.

The table shows milliseconds per simulation tick on an AMD EPYC 9V74 host using Node.js 24.24.0. Each case animates four tilted grids with two fabric passes. After warm-up the harness alternates versions and reports the median of five runs of six ticks. The face count is the total input before proxy reduction. The benchmark includes pose updates and the solver. It excludes scene loading, binding, rendering and export.

| Four-layer case | Detail | Faces | Beta 2.1 (ms) | Beta 3 (ms) |
| --- | --- | ---: | ---: | ---: |
| Separated | Full mesh | 10,952 | 17.04 | 0.20 |
| In contact | Full mesh | 9,800 | 101.93 | 54.27 |
| Contact with self-collision enabled | Full mesh | 7,688 | 75.46 | 54.00 |
| Separated | Fast | 23,328 | 12.44 | 0.83 |
| In contact | Fast | 23,328 | 43.84 | 11.98 |
| In contact | Balanced | 25,992 | 86.64 | 27.29 |

Separated sheets benefit most from early rejection. Draped garments with overlapping bounds and a detailed animated body can take much longer. These numbers do not predict viewport frame rates. In the compressed 30 fps Mica Cape test, the minimum measured fabric gap improved from 11.25 to 12.62 mm against a 13 mm target. The exported clip showed no detected body crossings across 91 checked poses. Sampled checks can miss collisions between poses.

## Rebuild

The character module was built with **Emscripten 4.0.23**. Use an activated Emscripten SDK with `em++` on PATH and a recent Node.js runtime with npm. The lockfile pins Three.js, meshoptimizer and esbuild. All three are resolved at build time. The build can also use an alternate compiler path from `EMXX`.

With an existing [Emscripten SDK](https://github.com/emscripten-core/emsdk) checkout, run these commands from its directory on Linux or macOS.

```sh
./emsdk install 4.0.23
./emsdk activate 4.0.23
source ./emsdk_env.sh
```

In Windows Command Prompt, the equivalent commands are `emsdk.bat install 4.0.23`, `emsdk.bat activate 4.0.23` and `emsdk_env.bat`. In the same shell, change to the extension’s source folder and run the following.

```sh
npm ci
npm run build
npm test
```

Use `npm run web` for UI changes that reuse the compiled character module. The extension loads the files in `../app/`. Keep `web/character.html` in the source folder when packaging. Blender’s local helper serves this UI fragment only to the active session. Start the editor from the SoftLab panel in Blender. Copy the contents of `dist/` there before packaging the extension. Run `python tests/local.py` to test a complete GLB round trip with Mica.

## Verification

The batch tests cover a failed middle clip, successful retries, duplicate clip names, a cancelled queue, edit detection and ZIP output. Bone paint tests cover rig naming, remapped joint palettes, fractional and combined influences, bind-space estimates under animation, target isolation, manual selection, undo and setup restoration. The test suite checks the editor entry point and packaged assets, character import, animation, paint tools, multi-region settings, saved setups, full-detail picking and GLB baking. Symmetry tests cover centre crossings, mirrored falloff, separate pieces, undo, isolation, animation and older setups. Preset tests exercise the solver response, travel limits, region isolation, import and storage. The bake tests reconstruct the animation and compare every sample against a fresh run of the solver. The compression test includes an 82.5-second loop at 30 fps, cancellation, two affected meshes, both cache paths and an existing animated morph. The local test checks the Blender helper and the JavaScript client together.

Third-party notices are in `dist/THIRD_PARTY.txt` and `../app/THIRD_PARTY.txt`.
