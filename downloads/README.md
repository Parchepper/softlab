# SoftLab 2.0.0 RC2 for Blender

**[Download the RC2 Blender add-on (.zip)](./SoftLab-2.0.0-RC2.zip?raw=true)** · [Release notes](https://github.com/Parchepper/softlab/releases/tag/v2.0.0-rc.2) · [Source and tests](../softlab/source/README.md#rebuild)

Install **SoftLab-2.0.0-RC2.zip** from the link above or under **Assets** on the release page. This ZIP includes the Blender integration, local editor, WebAssembly solver, both Mica samples, guides and source. The editor launches from an active Blender session. GitHub’s automatic source archives contain the entire repository.

**ZIP SHA-256** `689a5dfc2922b6dfecd7501e9d3dc3d5efedcb94e03767f07cb10f2e279a8776`

Earlier builds · [RC1 (.zip)](./SoftLab-2.0.0-RC1.zip?raw=true) · [Beta 10 (.zip)](./SoftLab-2.0.0-Beta-10.zip?raw=true) · [Beta 9 (.zip)](./SoftLab-2.0.0-Beta-9.zip?raw=true) · [Beta 8 (.zip)](./SoftLab-2.0.0-Beta-8.zip?raw=true) · [Beta 6 (.zip)](./SoftLab-2.0.0-Beta-6.zip?raw=true) · [Beta 5 (.zip)](./SoftLab-2.0.0-Beta-5.zip?raw=true) · [Beta 4 (.zip)](./SoftLab-2.0.0-Beta-4.zip?raw=true) · [Beta 2.1 (.zip)](./SoftLab-2.0.0-Beta-2.1.zip?raw=true) · [Beta 1 (.zip)](./SoftLab-2.0.0-Beta-1.zip?raw=true) · [Alpha 8 (.zip)](./SoftLab-2.0.0-Alpha-8.zip?raw=true) · [Alpha 7 (.zip)](./SoftLab-2.0.0-Alpha-7.zip?raw=true) · [Alpha 6 (.zip)](./SoftLab-2.0.0-Alpha-6.zip?raw=true) · [Alpha 5 (.zip)](./SoftLab-2.0.0-Alpha-5.zip?raw=true) · [Alpha 4 (.zip)](./SoftLab-2.0.0-Alpha-4.zip?raw=true) · [Alpha 3 (.zip)](./SoftLab-2.0.0-Alpha-3.zip?raw=true) · [Alpha 2 (.zip)](./SoftLab-2.0.0-Alpha-2.zip?raw=true) · [Alpha 1 (.zip)](./SoftLab-2.0.0-Alpha-1.zip?raw=true) · [1.22.1 beta (.zip)](./SoftLab-1.22.1.zip?raw=true)

## Install or update

1. Back up your .blend and .softlab projects and end any active SoftLab session. RC2 uses the existing extension ID. Keep the ZIP intact.
2. In Blender 5.3, open **Edit → Preferences → Get Extensions**. Open the top-right menu, choose **Install from Disk** and select the ZIP. Confirm that **SoftLab** is enabled in **Add-ons**.
3. In the 3D Viewport, press **N** and open the **SoftLab** tab. Choose **Mica · Layered Cape** to test clothing or **Mica** for the original Wave and Hop exercises.

**Upgrading from Beta 2.1 or Beta 3.** Reopen a saved project, then try [Fast clothing replay](#manage-the-playback-cache) and [measure playback](#measure-playback). The preview cache fills during this session. Existing shape keys stay intact. Review fast movements and layered outfits, then rebake clips where you want the updated collision response.

**Upgrading from Beta 1.** Reopen an existing project and use **Hide outfit** to try the new visibility controls. Rebuild affected bakes for the new collision corrections. Keep earlier bakes until you have reviewed the result.

**Upgrading from an alpha.** Existing projects retain their bindings, painted pins and saved friction and detail choices. If a project predates those controls, it defaults to 0% friction and Full mesh. [Adaptive refinement](#adaptive-refinement) starts on when the setting is absent. Existing shape keys stay intact. Review the motion before rebaking. Save a fresh project copy to keep your old file compatible with earlier versions.

## Paint beneath clothing

1. Open a character with separate skin and clothing. Above **Clothing**, click **Hide outfit** to hide clothing, accessories and hair together. SoftLab suggests members using mesh names, materials and the clothing binding.
2. Expand **Meshes** to review the list. Filter by **Outfit**, **Other** or **Hidden**, or type a name or material. Click the shirt icon to add a missed accessory or remove a body part from the outfit. **Reset grouping** restores automatic detection.
3. Switch to **Paint** and **Weights**. Click a mesh name to select it, the eye to change its visibility or the focus icon to solo it. Leave Solo to return to the previous view. SoftLab keeps at least one mesh visible.
4. Click **Show outfit** to bring the group back. Manually hidden parts stay hidden. **Show all** restores all parts and exits Solo. Choose **Save project** to preserve these choices in a `.softlab` file.

| Viewport shortcut | Action |
| --- | --- |
| **Alt-click** | Select a visible mesh. |
| **H** | Hide the selected mesh. |
| **Shift+Alt-click** | Hide the mesh under the pointer. |
| **Alt+H** | Reveal all meshes and leave Solo. |

Hidden meshes stay in the simulation, bake and export. Brush strokes, symmetry, Clear, Smooth and bone fills leave their weights untouched. To suspend garment physics, use **Clothing → Mute**.

**If the outfit and body disappear together**, check the shirt icons first. SoftLab can hide individual mesh primitives. If the skin and clothing share a single primitive, separate them into objects or assign distinct materials in Blender, then send the character again.

## Try the layered cape

1. Choose **Mica · Layered Cape** under **Try a sample**. The project opens in Compare with **Twist** selected. Press **Space** to play. Orbit the view to see the lining and red shell move together.
2. Expand **Clothing → Clothing by clip**. Switch **Override clothing for this clip** off and on to compare 0% and 85% fabric friction. The character defaults and other clips keep their settings.
3. Under **Clothing → Visualization**, enable **Show visualization → Fabric contacts**. Turquoise shows where the two parts touched during the current tick. The sample uses Full mesh. For a dense outfit, see [collision detail](#choose-collision-detail).
4. Choose **Bake GLB → Single clip**. Keep **30 fps**, **Compressed** and **Check baked clothing** selected. Inspect any warnings at the reported times. Use **Import as New Copy** in Blender to review the sample. To return shape keys directly to your own rig, begin with **Send Selected Character**.

## Organize the sidebar

After binding, click **Clothing** to hide the garment settings and bring **Regions** and **Brush** back into view. The simulation keeps running. **Edit binding** and **Mute** remain accessible. Click **Clothing** again to restore the groups you had open.

- Click the arrow on a row to open just that group. Use **Expand all** or **Collapse all** for the visible clothing groups. Closed rows show key settings and an amber **!** when there is a warning to inspect.
- Open **Clothing by clip** for garment overrides and **Regions by clip** for body overrides. Check the active clip before changing a setting.
- Select **Fabric part** to choose a garment, then open **Preset & fit** for material and clearance settings. Loose garments have an additional motion group. Closing **Paint pins** or the whole Clothing section finishes the stroke and restores your previous visualization.
- SoftLab saves panel preferences locally, separately from the character and project. The controls work in both Blender and Classic views.

## Guided setup

Open a character with separate skin and clothing, then choose **Clothing → Bind clothing → Guided setup**.

1. **Body** — Select the skin and limbs beneath the fabric. Leave garments unchecked. Click **Choose clothing**.
2. **Clothing** — Assign a role and optional preset to each part. Use **Detail** for trim. Click **Review**.
3. **Review** — Check the search distance, assigned roles and suggested collision settings. For new bindings the checked option enables body correction, self-collision for loose cloth and contact between multiple fabric parts where supported. Choose **Auto bind** to preview the links and **Apply binding** to confirm. Rebinding applies across clips and can remove painted pins on vertices that lose their links.

Switch to **Manual setup** to assign roles directly. To change a material without rebinding, choose a **Fabric part**, expand **Preset & fit**, select a preset and click **Apply**. Enable **Override clothing for this clip** first to change a single animation. Presets keep brush-painted pins and collision layers. Loose presets also change the automatic top pin band.

| Role | Presets | What changes |
| --- | --- | --- |
| Garment | Stretch fit, Fitted shirt, Outer jacket | Body clearance of 1.5, 3 or 6 mm respectively |
| Skirt | Pleated skirt, Light skirt | Waistband pinning, motion and clearance |
| Dress | Day dress, Flowing gown | Bodice pinning, motion and clearance |
| Cape | Heavy cape, Windblown cape | Collar pinning, motion, wind and clearance |

## Bind clothing

Use a rigged character with outward-facing skin beneath the garment. Separate the body, fabric and trim into meshes or material primitives. Keep the character upright in its rest pose. SoftLab reads glTF distances in metres.

1. Select the rig and choose **Send Selected Character** in Blender or use **Open GLB in SoftLab**.
2. Choose **Clothing → Bind clothing**. Review the proposed roles. Search by name or enable **Assigned only** to review the selection.
3. Expand **Binding options** to change bone matching and search distance. Start with the default **Search distance** of 20 mm. Choose **Auto bind**, check the linked counts and choose **Apply binding**. Search distance controls matching in the rest pose for fitted points and trim. Loose hems can reach farther. Unmatched points retain their own motion.

| Role | When to use it |
| --- | --- |
| **Body** | Skin and limbs that can touch a garment. Include the legs beneath a skirt. |
| **Garment** | A fitted layer that should follow the underlying body. |
| **Skirt**, **Dress**, **Cape** | A loose piece with a skinned waistband, bodice or collar. |
| **Detail** | Trim or seams that move with nearby fabric. |
| **Ignore** | Hair, rigid accessories and unrelated parts. |

### Choose a binding mode

If an arm rests against the torso, the closest skin triangle to a sleeve may belong to the chest. SoftLab can compare the sleeve’s skin weights with the weights interpolated at each candidate attachment. It recognizes shared joints even if the two meshes list them in different orders.

| Fitted fabric & trim | How it selects a surface |
| --- | --- |
| **Prefer matching bones** | Default for new bindings. Favors compatible nearby joints and can fall back to the closest triangle. |
| **Require shared weights** | Requires at least 25% shared weight. Points with missing weights or no qualifying match retain their original animation. |
| **Distance only** | Uses the closest triangle. Useful for rigid accessories and independent skeletons. |

All three choices respect **Search distance**. Check the counts for each part. Redirected points found a better weighted match. A large fallback count can indicate that the two skins use different rigs. Matching joint names alone cannot connect separate skeletons. Loose panels keep their own skinning and pin bands.

### Bind fitted clothing

Use **Selection → Select by part** and **Solo** to paint the skin underneath a fitted layer. Turn Solo off to see the garment. At 100% **Follow strength**, each linked point takes the transferred motion once. At 0% or with **Follow Surface** off, the garment keeps its own response before correction. Collision correction and loose motion work without paint. **Edit binding → Unbind** removes links, painted pins and clothing overrides. It preserves body regions and their weights. Rebinding retains pins on vertices that stay linked.

## Check and correct clipping

Keep **All physics** on. Press **C** to compare the original and simulated poses. New bindings start with **Body collisions → Auto correct**.

1. Use **Detect only** to inspect local gaps without pushing fabric. Choose **Auto correct** to move the garment outward and carry linked details with it.
2. Open **Visualization** and enable **Show visualization**. Switch between **Clearance · Before** and **Clearance · After** to compare sampled distances on the same frame. Red means inside the skin, yellow is too close, green meets the target and blue is farther away. **Selected fabric only** isolates a part when several are bound.
3. Select a **Fabric part** and check its minimum gap and remaining vertices inside or below target. “Far” indicates points outside the local search. To change only that layer, open **Preset & fit**, enable **Custom clearance** and set **Part clearance**. Turn the switch off to inherit the shared setting.
4. Choose **Contact points** to see hidden samples through the mesh. Violet marks a capped correction. Turn off the overlay and orbit around folds, edges and fast-moving limbs. Visualization stays out of bakes.

| Control | Default | Adjustment |
| --- | ---: | --- |
| **Surface clearance** | 2 mm | Target gap for all parts, adjustable from 0 to 30 mm in 0.5 mm steps. |
| **Part clearance** | Shared | Override the target on one selected garment. |
| **Max push** | 25 mm | Maximum outward correction per vertex, from 1 to 60 mm. Check fit, scale, normals and roles before increasing it. |

The **Body collisions** readout shows the counts remaining after correction when **Auto correct** is active. **Below clearance** includes **Inside**. Several samples can refer to one vertex, including projections inside fitted triangles. Check the selected part’s remaining gap and any warnings about capped or skipped checks.

## Inspect body crossings

Pause at a frame where skin appears to cut through clothing. With body collisions enabled, open **Clothing → Visualization**, enable **Show visualization** and choose **Body crossings**. The counter shows intersecting triangle pairs at this pose. Red highlights mark the corners of affected garment faces. For a busy outfit, choose a **Fabric part** and enable **Selected fabric only**.

Use **Clearance · After** to inspect the gap as well. The crossing check covers fully linked faces against the selected body. It can miss trim, grazing contacts and coplanar overlaps. Turn off visualization for normal playback. Use [Check baked clothing](#check-baked-clothing) to inspect the exported animation at keys and midpoints.

## Check fast motion

A hand or knee can move through fabric between poses. Swept collisions test the path of each fabric point against the moving triangles of the selected body. The setting starts off.

1. Include the moving limb in **Body**. Enable **Override clothing for this clip** if only one action needs sweeps.
2. Choose **Body collisions → Detect only**, enable **Swept collisions** and play or scrub through the movement. A single still pose has no previous trajectory.
3. Start with **Min. travel per tick** at 4 mm. This is relative travel in one 1/120-second step. Lower it for slower crossings or raise it to concentrate on fast movements. Zero checks all speeds. Dense characters can slow down considerably.
4. Choose **Show visualization → Swept contacts**. Turquoise marks crossings in the last 50 ms. Orange indicates a limited push and yellow indicates a full painted pin. Compare **Clearance · After** with **Clearance · Before** to inspect the final gap.
5. Switch to **Auto correct** and repeat the motion. A fast hit carries into the next loose-fabric step. Fitted contact and swept correction share the push limit. A full painted pin stays on the rig.

With **Auto correct** and **Swept collisions** on, SoftLab checks for limbs passing through the interior of fully linked fitted and loose panels. At a tight fold, a trapped corner can slide along the fold. SoftLab checks neighboring faces and rejects moves that flip a face or fail to reduce crossings. Corrections respect **Max push** and pin weights. Include every moving body part beneath the garment. Check the rest fit if the fabric starts inside the skin.

The preview counts recent vertices. A bake counts crossing events across the clip, so one vertex can contribute several times. **Check baked clothing** measures the resulting geometry. It does not rerun the sweep. Inspect tight areas at the final frame rate, especially around partially linked faces and fast motion between samples.

## Separate folds and garments

Use **Fabric collisions** on fitted or loose pieces. Use **Body collisions** to control clearance from the skin. You can turn the two modes on and off independently. Leave **All physics** on while testing.

### Inspect contact

1. Bind the clothing. Each mesh primitive counts as one fabric part, so two material sections on a single Blender object can count as separate parts. All three corners of a triangle must be linked for it to take part. **Detail** trim follows its parent.
2. Choose **Clothing → Fabric collisions → Detect only**. Enable **Self-collision** to check folds within each part, **Between garments** to check separate parts, or both. The solver skips welded seams and immediate neighbours within a part.
3. Choose **Show visualization → Fabric contacts** and scrub the problem area. Violet marks self-contact, turquoise marks contact between parts, yellow marks motion blocked by pins or the skin and orange marks a push limit. The counts refer to welded vertices touched during the current solver tick. A highlighted vertex may already have moved.
4. Set **Fabric collisions → Auto correct** to separate the surfaces. Press **C** to compare the original and corrected poses.

### Choose which layer moves

SoftLab skips pairs of garments that cannot make contact during the current tick. It follows moving edges and checks whether a push from another layer would drive the cloth into the body. For a lined cape, select the lining under **Fabric part** and set **Collision layer** to 1. Give the outer shell layer 2. During contact the shell moves while the lining keeps its own motion. Start with the layers arranged in the right order. Layer numbers set which part yields and cannot untangle an outfit.

| Control | Starting value | How to adjust it |
| --- | --- | --- |
| Collision layer | 1 | Use layers 1–4. Higher numbers yield to lower numbers. Equal layers share the push according to how freely each point can move. **Exclude** skips both fabric checks for that part and keeps its body contact and motion. |
| Fabric gap | 4 mm | Aim for the distance you want between the two surfaces. Try a smaller gap for fine pleats. The range is 0.5–20 mm. |
| Solver passes | 3 | Start with 1 for speed. Try up to 5 for crowded folds. |
| Max fabric push | 20 mm | Limits each vertex’s displacement per solver tick. The range is 1–60 mm. Check fit, scale and pins before raising the limit. |

With at least 10,000 linked fabric vertices, the controls stay visible when the checks are off. Exclude unrelated parts before enabling the solver. Dense or double-walled pieces can make self-collision too slow for interactive preview. For a jacket over a shirt, try **Between garments** alone.

## Adjust friction

Play a clip with visible sliding and open **Clothing**. Choose **Auto correct** for the type of contact you want to change.

| Control | Try first | What to watch |
| --- | --- | --- |
| Body collisions → Skin friction | 25% | A sleeve moving over the arm or a skirt brushing the legs |
| Fabric collisions → Fabric friction | 40% | An outer coat moving over a lining with **Between garments** enabled, or folds rubbing against each other with **Self-collision** enabled |

Both sliders run from 0% to 100%. At 0% the surfaces slip freely. At 50%, the solver can oppose sliding by up to half the distance it pushes the surfaces apart. Even at 100%, a strong pull can still make the fabric slip. Use [painted pins](#paint-pins) to lock a seam or cuff to the rig.

Friction needs contact and relative motion. If a slider seems to have no effect, play through the movement and check the contact visualization. **Detect only** reports contact without applying friction for that collision type.

## Choose collision detail

Under **Clothing → Fabric collisions**, click **Use recommendation** to set detail and solver passes from the sizes of the participating fabric parts. This keeps your friction, paint and collision mode. You can also choose **Collision detail** and a pass count manually. These choices affect preview and bake.

The table records **Alpha 7** timings for the original fixed-pass solver. Alpha 8 and Beta 1 can perform extra checks. See [Beta 1 test results](#beta-1-test-results) for a direct comparison. Use [Measure playback](#measure-playback) to test your own character.

| Detail | When to use it | Cape triangles tested | Median time per tick |
| --- | --- | ---: | ---: |
| Full mesh | Check narrow straps, tight pleats or a difficult crossing | 14,848 | 101.41 ms |
| Balanced | Tune a detailed garment while keeping more of its folds | 3,158 | 22.45 ms |
| Fast | Preview timing and broad motion on a dense outfit | 1,097 | 11.94 ms |

This test used a two-layer cape with both fabric checks enabled, a 13 mm gap, 60% fabric friction, one solver pass and body checks off. Each mode ran three times in rotating order with four warm-up ticks and 21 timed ticks per run. The medians cover pose evaluation and a 1/120-second WebAssembly step in Node.js. Rendering, initial binding and export compression are excluded. Browser frame rates vary with the character, the scene and the hardware.

**Balanced** and **Fast** build a temporary collision mesh from connected sections of the garment. Corrections transfer to the original vertices. Body checks, skin weights and exported mesh topology keep their original resolution. Small pieces, pin boundaries and narrow sections can retain extra detail. The solver can keep the full mesh if it cannot safely reduce it.

Reduced detail can miss contact or bridge a gap. Preview and bake use the selected detail, so changing it can change motion. For a problem area, switch to **Full mesh**, inspect the movement and rebake. [Check baked clothing](#check-baked-clothing) always inspects the full exported mesh.

## Adaptive refinement

**Fast** and **Balanced** skip patches outside the contact range during refinement. Dense loose garments also reuse structural edge lengths. For a detailed outfit, start with **Fast** and keep **Adaptive refinement** on. Compare the most demanding frames in **Balanced** before baking.

With **Fabric collisions → Auto correct** active, leave **Adaptive refinement** on for close layers. Deep contacts can trigger up to two extra solver passes. With **Fast** or **Balanced**, SoftLab also checks the original vertices against nearby garments after transferring the corrections. Very close vertices can receive up to two local adjustments. This work can increase frame time.

In **Show visualization → Fabric contacts**, blue marks local adjustments and red marks severe remaining shortfalls in the layer gap. Inspect these areas in motion. Check the order of the shell and lining, locked pins, skin clearance and **Max fabric push**. Turn refinement off to compare against a fixed number of passes. If memory or the number of active panel groups prevents the dense layer check, review the warning and test the problem area at **Full mesh**.

### Dense cape results

For a separate stress test, we baked a 14,848-triangle, two-layer cape on **Twist** at 30 fps with compression, a 13 mm target, one base pass, 60% fabric friction and body checks off. The original geometry was checked at 46 keys and 45 midpoints. This cape is denser than the bundled example.

| Measurement between layers | Alpha 7 | Alpha 8 |
| --- | ---: | ---: |
| Balanced · smallest gap | 0.00 mm | 9.58 mm |
| Fast · smallest gap | 0.49 mm | 9.81 mm |
| Balanced · edge and triangle crossings at 0.833 s | 18 | 0 |
| Balanced · sampled poses under 1 mm | 4 | 0 |
| Fast · sampled poses under 1 mm | 3 | 0 |

Both modes fell short of the 13 mm target. A positive gap below target can still mean the surfaces are separate. Fast limbs, tight folds and the time between samples still warrant visual inspection.

## Tune loose clothing

Choose a loose **Fabric part**. Enable **Show visualization → Pins and free fabric** and adjust **Pinned from top** in the motion group for the chosen part. Blue follows the rig and green is free to swing. Each material primitive uses its own upright rest height with a gradual transition below the pin band.

| Role | Default pin band | Keep attached |
| --- | ---: | --- |
| **Skirt** | 12% | Waistband |
| **Dress** | 43% | Bodice |
| **Cape** | 9% | Collar or shoulders |

- Raise **Stiffness** to resist stretch and folding. Increase **Damping** to settle the swing sooner. **Inertia** changes how much the fabric lags behind the rig.
- Adjust **Gravity** and **Travel** to control downward pull and maximum displacement from the skinned pose. **Side wind** applies a steady force along the scene X axis. Reverse it to try a different direction.
- **Reset fabric motion** restores the selected role’s motion defaults and keeps its clearance and collision layer. Turning body collisions off leaves loose motion enabled.

## Paint pins

1. Choose **Clothing → Fabric part**. Turn on **All physics**, open **Paint pins** and select **Pin**. SoftLab pauses playback and shows pin weights on the selected fabric. In Compare, use the right viewport.
2. Paint a cuff, collar or seam. Adjust **Radius**, **Strength** and **Falloff**. Blue areas stay on the rig and green areas move freely. A full painted pin blocks extra motion, including collision correction. Check the warning when a locked point falls below the target gap.
3. Use **Erase** to soften painted anchors. **Undo pins**, **Redo** and **Clear part** affect only the selected fabric. While a pin brush is active, use **Ctrl+Z** and **Ctrl+Shift+Z** for pin history. Choose **Done** or press **Esc** to return to the previous view.

Painted pins are shared across animations. The automatic **Pinned from top** band is separate. It can limit fabric separation even where the body can still push the cloth. Lower that band if the fabric stays attached after you erase the painted pins.

## Override clothing for one clip

Choose **Motion → Actions** when sending the rig. On a uniquely linked animation, open **Clothing by clip** and enable **Override clothing for this clip** before editing. Try increasing skin friction for a jump or choosing **Full mesh** for a close-up. The detail level, pass count and adaptive refinement switch can all vary by clip. Switch back to a walk to check that its friction, detail and layer settings are unchanged. Actions using the character defaults keep their previous motion.

- Turn the switch off to suspend the override. Turn it back on to restore the values. **Reset** discards the selected override.
- Choose a source animation and click **Copy** for an independent copy of its effective clothing settings. This preserves the destination’s painted pins, body overrides and blend keys.
- **Mute** in the Clothing header bypasses Follow Surface, loose simulation and contact correction. A region painted directly on a garment can still move it. Check **Clothing by clip** before muting. Without an active override, a change applies to every clip using the defaults.
- Wait for **Regions synced** and save the .blend to keep settings on a scene rig. **Save project** and **Save setup** also preserve the binding, painted pins and overrides. SoftLab rebuilds the links on load.

## Check baked clothing

Review the time and part in each warning. If only midpoints lose clearance, try a higher sample rate. When checks are skipped, inspect collapsed faces and sharp folds, then rebind and check again. For a locked area, soften the local pin or adjust the rest fit.

Single bakes, batches and **One GLB · Godot** include driven fabric, attached trim and enabled correction. Turn on **Check baked clothing** for an optional full-resolution pass. It can take considerably longer on dense garments, even when you baked with **Fast**. SoftLab loads the exported GLB in a separate preview and measures the baked geometry at each physics key and the midpoint of every interval, with no extra correction.

**Inspect body crossings first.** SoftLab checks the exported triangles of fully linked garment faces against the selected body. It can find a crossing between the sampled points used for clearance. Trim, partially linked faces, edge-only contact, coplanar overlap and motion between test poses can escape this check. If you see **Triangle check incomplete**, review the binding and available memory.

| Report | How to use it |
| --- | --- |
| Body crossings | Scrub to the first and peak times. Look for the named fabric part, check the fit and painted pins, and review the push limit. If only midpoints cross, try a higher bake rate. |
| Body clearance | A negative value means a sampled point is inside the skin. A small positive value can still fall short of the target. |
| Fabric gap | When fabric checks are active, review the keys and midpoints below target. Jump to the time of the smallest measured gap. A positive gap can be below target while the surfaces are still separate. Inspect zero gaps for crossings. |
| Worst shortfall | Inspect the reported time. Soften a blocking pin or adjust the garment fit if the problem is already visible in the simulation. |
| Largest drop from simulation | Compares minimum gaps at matching keys when Auto correct is enabled. Try **High detail** or a higher sample rate if the export loses clearance. |
| Shape data | Review stored shape bytes and estimated expanded positions and normals by mesh. Total GLB size also includes textures, the rig and animation data. |

Verification adds time and requires a second copy of the rig. Files over 180 MiB or exports with more than 256 MiB of expanded new shapes skip replay. The simulation comparison is omitted above one million part and key combinations per clip. An incomplete check leaves the GLB available. Test individual clips if the combined file is too large.

> [!NOTE]
> Start with a low-resolution garment. The maximum is 50,000 loose vertices per character, subject to available memory. Dense body meshes also increase collision costs. Collision detail reduces the work for fabric contacts. It leaves the loose vertex limit in place. SoftLab does not sew seams. Fast edge crossings, deep overlaps and locked folds can still clip. Inspect the final motion from several angles.

## Tune physics for one animation

1. Open **Mica** and choose **Hop**. Expand **Regions by clip** above the region list and turn on **Override for this animation**. SoftLab copies the current character settings into Hop.
2. Select the belly and set **Damping** to **80%** in **Physics**. Switch to **Wave**. The **Character** badge means changes here affect all clips that inherit the defaults. The **Override** badge marks clips with independent settings.
3. To give Wave the same starting point as Hop, select **Wave**, choose **Hop** under **Copy settings from…** and click **Copy**. Edit Wave independently. Copying preserves Wave’s own blend keys.
4. Turn an override off to temporarily use character defaults. Turn it back on to restore it. **Reset** discards the selected clip’s override after confirmation.

| Scope | Settings |
| --- | --- |
| Body override | Each region’s stiffness, damping, surface cohesion, gravity, max travel, preset link and on/off switch |
| Clothing override | Follow Surface, strength, body clearance and sweeps, fabric checks, layers, gap, passes, push limits, automatic top band, fabric motion and mute |
| Shared by the character | Body weights, binding roles and distance, painted pins, region list, names, brush settings and the **All physics** switch |
| Per animation with blend keys | The curve drives linked regions while **Use keys** is enabled. Turn it off to edit the underlying values. |

When working with a scene rig, choose **Motion → Actions** for independent overrides. **Timeline** combines the whole range into one clip. If an action has no unique link, send it separately. Wait for **Regions synced** and save your .blend. Linked actions keep their settings through renames. **Save project** and **Save setup** also retain overrides. A character supports up to 256 body overrides and 256 clothing overrides.

Single bakes, batches and **One GLB · Godot** use each animation’s settings. Mute every region in an override to remove painted secondary motion for that clip. Use **Mute clothing** in a clothing override to disable garment motion for that action. The batch list identifies body and clothing overrides separately.

## Navigate by frame

- Set **fps** to **30** and enter **40** in the **F** field to jump to 1.300 seconds. Frame **1** is always the start of the clip, regardless of the scene’s start frame.
- Use **‹** and **›** or the `[` and `]` keys to step one frame. Use comma and period for finer steps of 1/120 second.
- Set a character-wide preview rate from **1 to 120 fps**, including **29.97**. Choose **Auto** in the cache menu to follow the linked Blender scene rate when available. Otherwise SoftLab looks for evenly spaced samples at a recognized rate and falls back to 30 fps.
- SoftLab calculates each frame from the clip’s start and rounds to the nearest 1/120 second. The last step can be shorter so you can reach the end. Changing preview rate preserves the current time, playback speed and bake sample rate.

## Scrub with physics

1. Open **Mica** and choose **Hop**. For your own character, select an animation or choose **Test sway**. The timeline appears above **Play** in the local editor.
2. Drag the playhead or enter a time in seconds. Try **1.300 s** on Hop and press **C** to compare Mica’s landing with the original. The main timeline and preset blend graph use the same playhead.
3. Press **Space** to play or pause, or choose the reverse triangle to play backwards. **Comma** steps back one physics tick and **period** steps forward. Each tick is 1/120 second regardless of export frame rate.
4. To repeat a section, move the playhead to its beginning and choose **Set start** in the cache menu. Move to the end and choose **Set end**, then press **Play**. Choose **Full clip** to restore the whole range.

### Manage the playback cache

The green line tracks the first simulation pass. A jump into a new part of a long clip can take a few seconds. Drag to another time to change the target or press **Esc** to stop at the latest computed pose. To prepare a whole clip, drag to the end and wait for **Cached**.

- **Fast clothing replay** is enabled by default. It saves the cloth pose, contact maps and solver state together within your limit. Turn it off to fit more checkpoints. Changing this switch clears the preview cache. If the outfit is too large or the budget too small, SoftLab can use checkpoints alone.
- **Memory limit** defaults to **64 MiB** for saved physics states. Choose 16, 32, 64, 128 or 256 MiB. When the clip exceeds the limit, SoftLab favors frames you have viewed, retains nearby checkpoints and simulates the gaps on demand. More memory can smooth out reverse playback. **Clear** removes stored poses. **Off** allows seeking by replaying the simulation without saving checkpoints.
- **Edits** to paint, region settings, friction, collision detail, loose motion or blend keys refresh the motion. Pause or scrub after a live adjustment to see its effect from the start. Scrubbing removes temporary nudges and pulls.
- **Projects** remember the playhead. The cache and preview loop are temporary. Switching clips or reopening the project rebuilds the motion as needed.
- **Baking** simulates the full selected clips using your bake settings. Preview loop boundaries never trim an export. Loop warm-up and compression can affect the final motion. Apply a bake to see the resulting shape keys on Blender’s timeline.

## Export several animations in one GLB for Godot

1. Choose **Mica** to try the two sample animations. For your own rig, use **Send Selected Character** with **Motion → Actions**, or open a project or GLB containing several source clips.
2. Enable a painted region, bind a loose garment or use **Auto correct** on fitted clothing. Choose **Bake GLB → One GLB · Godot**. Check the animations to bake. Start with **30 fps** and **Auto**. Choose the loop and quality settings for each clip.
3. Expand **Estimate** to see the shape counts and expanded memory per mesh. Click **Export one GLB**. The browser downloads a file and the editor lists the baked clips, shape counts and largest estimated compression error. Use **Download again** if needed.
4. Put the GLB in the Godot project and open its imported scene. In **AnimationPlayer**, play **Wave_Baked** and **Hop_Baked** on Mica. Switch to **Wave** or **Hop** to see the original motion. For a closed cycle, enable looping for the animation in Godot’s import settings and reimport.

Each selected animation gets a `_Baked` copy. Original clips, including unchecked ones, stay in the file. The rig, meshes and textures are shared. The export keeps root motion and expression keys and resets unused physics weights when you change animations.

### Choose a shape budget

**New shapes per mesh** defaults to 64. Existing expression shapes are outside the cap. **Max RMS error** defaults to 2% and measures relative displacement error for each clip on each affected mesh. The expanded size estimate covers new positions and normals. The engine also needs memory for the character, textures and animation tracks.

When the budget permits, SoftLab tries separate shape ranges. If the ranges cannot fit, eligible clips can share compressed shapes. A retry resets the contact totals so each sample counts once. Clips with different active regions use separate groups to keep muted regions still. This can require a larger shape budget. Clips explicitly set to **Exact** keep their own ranges. If the selection cannot fit at the requested rate and quality, the editor explains the limit. Adjust the settings, select a smaller group or use **Batch** for individual GLBs.

Check the estimated passes and sample memory before baking. Beyond the 48 MiB sample cache, compressed bakes can use temporary pages up to 192 MiB on desktop. The browser can hold these in memory. Smaller devices may use a lower limit. If the samples exceed the limit or storage fails, SoftLab can run the simulation again for projection. The preview cache slider is independent of this limit.

**One GLB · Godot** always downloads a file. To apply several actions directly to your Blender rig, use **Batch → Blender**.

## Save and reopen a project

1. In the sidebar, choose **Mica**, **Open GLB in SoftLab** or **Send Selected Character**. Set up the physics and choose an animation.
2. Choose **Save project** (**Ctrl+S** or **⌘S**). Check your browser downloads for the `.softlab` file. Each save downloads a new copy.
3. In Blender, choose **Open SoftLab Project** in the sidebar or **File → Import → SoftLab · Open Project (.softlab)**. Select the saved file. Playback starts paused at the saved pose.
4. Press **Play** to continue from the saved time. Open **Bake GLB** to review the saved clip selection, sample rate, quality, loop options and combined export settings.

The project contains the source GLB with its rig, textures and animations, plus the painted regions, mesh visibility, outfit grouping, clothing bindings, painted pins, selected fabric, visualization, bake check preference, fabric settings, brush settings, body and clothing overrides, preset links, blend keys, preview rate, view and batch history. **Save completed GLBs separately** before switching sessions. Use **Save setup** to share a smaller JSON file without the model. **Load setup** requires the same GLB.

A reopened project is independent of the scene that created it. Choose **Import as New Copy** to bring the bake into Blender. To apply physics to the original rig, use **Send Selected Character** on the rig in your saved .blend.

### Recover recent edits

Enable **Local recovery** near the setup buttons for this session. Wait for the saved time after editing. Blender keeps one local project backup. **Recover SoftLab Project** opens it from the sidebar. In the editor’s **Open** window you can also restore, download or discard the copy. If storage is unavailable, use **Download project backup**.

### Add or revise actions

Choose **Open → Update animations from GLB**. Keep the same character, existing action names and exporter settings. SoftLab checks the model, vertex order, skin and rig before showing a summary of the clip changes. Confirm to update the source. Check key timing on shortened clips, then save a new project. This workflow clears temporary bake results and switches to GLB downloads. To refresh an asset in Godot, export the same selection and replace the GLB at the same path. Keep animation names stable for scenes that use them.

## Send Wave and Hop to Blender as separate bakes

1. Choose **Mica** under **Try a sample**. In the local editor, choose **Hop** and press **C**. Compare the original on the left with the simulated landing on the right.
2. Open **Bake GLB → Batch**. Check **Wave** and **Hop**, choose **Blender** and leave **30 fps** and **Auto** selected. To change the bake quality for Hop alone, set its row to **Compressed**. Looping requires matching poses and blend values at both ends.
3. Click **Bake selected**. The editor checks the jobs first. Blocked rows explain what to fix. You can stop the queue and keep completed results, or retry just the failed jobs.
4. Return to the Blender sidebar, select a clip under **Returned clips** and choose **Import as New Copy**. Use this workflow for samples and GLBs opened from disk.

For one motion, choose **Single clip**. Expand **Estimate** to review shape counts by mesh, then choose **Bake for Blender**. Expand **Exported** to see the actual counts and size.

## Apply multiple actions to a scene character

SoftLab checks every selected target before applying the batch. It reuses shape-key mappings and refreshes playback once. Large batches can use temporary disk space. Linked region saves now send changed masks and check against a 96 MiB transfer limit. If sync reports a conflict, save a local project before reconnecting.

Select your armature or skinned mesh, choose **Motion → Actions**, then click **Send Selected Character**. Assign or stash any actions you want included. For overlapping NLA strips, use **Timeline** to capture the scene range as one performance.

Paint your regions. To vary the physics during a clip, link regions to presets, set **Preset blend** and click **Add key**. Move to another time and add a second key. Choose **Linear**, **Smooth** or **Hold** interpolation. Each clip keeps its own curve.

Bake the actions to Blender using **Batch**. In **Object Mode**, review **Returned clips** before clicking **Apply Selected**.

| Label | What happens |
| --- | --- |
| New | SoftLab adds a bake for this action. |
| Replace | Confirm to replace this action’s previous physics. Uncheck it to keep the existing bake. |
| Blocked | Select the row to check the destination. Resend the character or import a separate copy. |

SoftLab checks all selected targets before writing shape keys. You can still choose **Apply to Original** for one result. Wait for **Regions synced**, save the .blend and keep SoftLab enabled to follow the active action.

## Revise or export a batch

Choose **Needs bake** to select new clips, changed clips and results SoftLab cannot verify. An override or blend curve edit affects one animation. Changing the shared paint, pins or binding can affect several clips. Changing clothing defaults affects clips that inherit them. If an older setup has duplicate clip names, choose the matching source number when prompted.

Choose **GLB file** for numbered exports. Each GLB keeps the original rig and clips and adds one animation ending in `_Baked`. Use **Save GLB** or **Download ZIP** for sets up to 128 MiB. If a larger queue pauses, verify the downloads before choosing **Saved · Continue**. Save files before changing characters or closing the page. **Save setup** keeps editable settings and batch history separately.

## RC2 verification

Both the standard editor and recovery suites passed on Linux, with 131 checks in total. We installed the extension in Blender 5.3.0 and tested retimed actions, edited curves, NLA fades, undo and redo, and reopening saved scenes. A 330-second Mica Hop at 30 fps used 9,901 samples and seven added shape keys. Nine import checks passed across Blender 5.3 and Godot 4.8.

Review your own rig and clothing before replacing production bakes. Resend the character after modifying constraints or drivers. [Reproduce the tests](../softlab/source/README.md#rc2-verification).

## RC1 verification

A repeated Mica Hop baked at 30 fps for 330 seconds with 9,901 samples and seven new shape keys. Blender 5.3 and Godot 4.8 retained a 30 ms test expression near 321 seconds. A separate 3,609-sample Blender timeline applied to the original rig and imported as a copy with the correct end frame.

Both playback tests and numerical checks have limits. Inspect fast turns and tight folds with **Check baked clothing** before replacing production bakes. [Reproduce the tests](../softlab/source/README.md#rc2-verification).

## Beta 10 verification

116 automated checks passed. Blender 5.3 tests covered installation, recovery from both revisions, applying bakes, switching actions and batch processing. Blender 5.3 and Godot 4.8 played single, combined and shared shape exports. On the Mica fixture, disabling Godot’s animation optimizer reduced the largest sampled local vertex difference from 0.194 mm to under 0.001 mm. Results depend on the rig. Inspect fast motion between keys.

## Beta 9 verification

Blender 5.3 installation and linked playback passed. Loop tests covered partial ranges, cancellation, resume, reverse playback, fractional rates and memory limits. In a four-layer test across four animations, fresh steps averaged 13% less CPU time than Beta 8. A denser synthetic case showed little change. Both tests matched the previous poses and collision reports.

## Beta 8 verification

The Blender 5.3 integration and both Mica samples passed testing. The 30 fps cape bake matched the previous build byte for byte. One, two and four solver threads produced identical positions and contact reports in the four-layer regression test.

Auto uses garment points and body collision triangles to decide when to split contact checks. Extra threads slowed a four-layer outfit with a small collision surface. Use Single to compare performance on your own rig. After rebuilding, run `node tests/worker.mjs` and `node tests/parallel.mjs` from the source folder.

## Beta 6 verification

The ZIP installed and launched in Blender 5.3. The Mica Cape bake at 30 fps matched Beta 5 byte for byte.

In five alternating trials of eight fresh ticks, median solver CPU time fell by 21% for 61,952 moving skin triangles, 32% for 165,888 and 14% for the turning waist with a fitted liner, dress and two skirts. World positions and contact reports matched Beta 5. These synthetic tests exclude rendering and editor work. Gains vary by rig and hardware.

After the [source build](../softlab/source/README.md#rebuild), run `npm run bench:turn -- /path/to/previous/app/character.wasm` to compare elapsed time and check every tick against a previous solver.

## Beta 5 verification

The ZIP installed and launched in Blender 5.3. The 30 fps Mica Cape Twist GLB matched Beta 4 byte for byte.

The four-layer benchmark measured eight fresh simulation ticks per trial. Median solver times across three trials exclude rendering, cache playback and JavaScript pose preparation.

| Moving body triangles | Loose vertices | Beta 4 | Beta 5 |
| ---: | ---: | ---: | ---: |
| 61,952 | 2,304 | 126.144 ms | 88.434 ms |
| 165,888 | 8,464 | 222.934 ms | 212.870 ms |

World positions and contact reports matched on these fixtures. Gains vary with geometry and hardware. After the [source build](../softlab/source/README.md#rebuild), run `npm run bench:first -- /path/to/previous/app/character.wasm --dense` to compare against a previous solver.

## Beta 4 verification

- **Blender 5.3.** The packaged extension installed, enabled and opened its local editor. [Blender tests](../softlab/source/tests/blender-performance.py) cover split vertices, batch plans, action lookup with up to 100 results, changed masks, painted pins and stale saves.
- **Playback.** [Replay tests](../softlab/source/tests/display-cache.mjs) compare positions, contact reports, heat maps and the first new frame after a rewind. [Renderer tests](../softlab/source/tests/render.mjs) cover comparison buffers, region changes and actual playback speed.
- **Long animations.** The [compression test](../softlab/source/tests/compression.mjs) baked 82.5 seconds at 30 fps with 2,476 sample keys and seven added shapes. It also checked that temporary samples and the replay fallback produce identical shapes and tracks.
- **Layered Cape.** At 30 fps, the compressed Twist test checked 46 keys and 45 midpoints. It found no body crossings on fully linked triangles. The smallest gap between layers was 12.62 mm against a 13 mm target. A gap warning is a reason to inspect the pose. Samples cannot rule out clipping between them.

## Beta 2.1 verification

The Blender 5.3 extension was installed and opened with Mica. The [visibility tests](../softlab/source/tests/visibility.mjs) check that a hidden glove receives no mirrored paint, Solo preserves manual hides and a saved project restores custom grouping. They also bake a hidden painted mesh and check its shape keys in the exported GLB.

The [fast motion tests](../softlab/source/tests/fast-limbs.mjs) check a skinned sleeve, a moving knee, saved crossing visualization and replay after scrubbing. The [dense garment tests](../softlab/source/tests/dense.mjs) cover reduced collision detail, pins and restoration of the full mesh. Use [Measure playback](#measure-playback) for your own rig.

## Beta 1 test results

**Fitted sleeve.** A synthetic 409-vertex sleeve on a 25.54-second dance used 3 mm clearance, a 22 mm push limit and swept correction. Both builds baked compressed shape keys at 30 fps. An independent geometry check examined 768 keys and 767 midpoints in each exported GLB.

| Measurement | Alpha 8 | Beta 1 |
| --- | ---: | ---: |
| Poses with a body crossing | 652 of 1,535 | 224 of 1,535 |
| Intersecting triangle pairs across all poses | 24,914 | 8,479 |
| Poses with negative clearance samples | 63 | 3 |

The sleeve still crossed the body at 109 keys and 115 midpoints in Beta 1, with the peak at 3.90 seconds. A clear result at the sampled points alone can miss a fold. Check the actual animation at the times in the report.

**Mica’s layered cape.** The 30 fps **Twist** export had no detected body crossings across 91 checked poses. The closest layer spacing was 11.25 mm against a 13 mm target. A small gap can trigger a warning even when the surfaces remain separate.

**Playback.** The following figures are median milliseconds per pose for a 45-frame Twist test on one Linux test host. The first pass started with an empty cache and the second reused it. Each run used 64 MiB for caching. The measurements include pose evaluation and cache transfer, excluding rendering, file loading and export.

| Scene | First pass, Alpha 8 → Beta 1 | Cached replay, Alpha 8 → Beta 1 |
| --- | ---: | ---: |
| Mica, Full mesh | 31.00 → 26.16 ms | 2.13 → 1.47 ms |
| Dense cape, Fast | 123.03 → 107.50 ms | 15.90 → 0.76 ms |
| Dense cape, Balanced | 141.68 → 107.16 ms | 20.25 → 0.76 ms |

The dense cape had 14,848 source triangles. Its first pass still exceeded the 33.3 ms budget for 30 fps. Results depend on mesh density, which poses fit in the cache and the playback pattern. Use **Measure playback** on your own character.

## Measure playback

In **Guide → Support report**, enable **Clear cache first**, then click **Measure playback**. Check **ms per fresh tick** against the 8.33 ms available per 120 Hz tick. Rendering and editor work also need time.

Open **Guide → Support report → Measure playback**. Keep the tab visible while SoftLab plays five seconds from the start of the preview range, then pauses. Compare matching view sizes, preview speeds, physics settings and camera layouts. Leave **Clear cache first** on for a fresh run. Turn it off to reuse cached poses. The report includes actual animation time per second, the requested speed, FPS, median and 95th-percentile frame intervals, and CPU time spent simulating and drawing.

At 1× requested speed, 0.5× actual means half a second of animation advanced per second of real time. Check fresh solver ticks, exact display hits, checkpoint restores and misses to see how much work the cache saved. The report lists render size and triangle counts separately when Auto changes detail. Use fixed quality to compare runs.

## Compare cleanup time

In **Guide → Compare cleanup time**, use **Time pass** or enter minutes for a manual pass and a SoftLab pass on the same rig and clip. Include setup, corrections and review in both measurements. Record how many frames still show clipping at the same visual standard. The timer continues when you close the guide. Copy the results before resetting, reloading or closing the tab.

## Get help

Play for a few seconds, then open **Guide → Support report** in the editor. Review the text and click **Copy report** to share timing, renderer and error details without including your model, file path or session link. The report shows canvas size and median and 95th-percentile frame intervals for up to 300 recent frames. CPU times for simulation and drawing are listed separately.

[Back to SoftLab](../README.md) · [Full user guide](../softlab/README.md) · [License](../LICENSE) · [Third-party notices](../softlab/app/THIRD_PARTY.txt)
