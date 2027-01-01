# SoftLab 2.0.0 Alpha 5 for Blender

**[Download the Alpha 5 Blender add-on (.zip)](./SoftLab-2.0.0-Alpha-5.zip?raw=true)** · [Release notes](https://github.com/Parchepper/softlab/releases/tag/v2.0.0-alpha.5) · [Alpha 4 (.zip)](./SoftLab-2.0.0-Alpha-4.zip?raw=true) · [Alpha 3 (.zip)](./SoftLab-2.0.0-Alpha-3.zip?raw=true) · [Alpha 2 (.zip)](./SoftLab-2.0.0-Alpha-2.zip?raw=true) · [Alpha 1 (.zip)](./SoftLab-2.0.0-Alpha-1.zip?raw=true) · [1.22.1 beta (.zip)](./SoftLab-1.22.1.zip?raw=true)

Install **SoftLab-2.0.0-Alpha-5.zip**. The ZIP includes the Blender integration, local editor, WebAssembly solver, Mica, guides and source. The editor launches from an active Blender session. GitHub’s automatic source archives contain the entire repository.

**ZIP SHA-256** `79039c7fb3f23efa62dd236772f2c222976eab0d5604c4acebd11367890a32bd`

## Install or update

1. Back up your .blend and .softlab projects and end any open SoftLab session. Alpha 5 uses the existing extension ID. Keep the ZIP intact.
2. In Blender 5.3, open **Edit → Preferences → Get Extensions**. Open the top-right menu, choose **Install from Disk** and select the ZIP. Confirm that **SoftLab** is enabled in **Add-ons**.
3. In the 3D Viewport, press **N** and open the **SoftLab** tab. Choose **Mica** to test animation and baking, or use a character with separate clothing for the exercises below.

Existing projects retain their binding and collision choices. To upgrade an older binding, open **Edit binding** and select **Prefer matching bones**. Review the new links before applying. Save a fresh copy to keep the old file compatible with earlier versions.

## Bind clothing

Use a rigged character with outward-facing skin beneath the garment. Separate the body, fabric and trim into meshes or material primitives. Keep the character upright in its rest pose. SoftLab reads glTF distances in metres.

1. Select the rig and choose **Send Selected Character** in Blender or use **Open GLB in SoftLab**.
2. Choose **Clothing → Bind clothing**. Review the proposed roles. Search by name or enable **Assigned only** to review the selection.
3. Start with the default **Search distance** of 20 mm. Choose **Auto bind**, check the linked counts and choose **Apply binding**. Search distance controls matching in the rest pose for fitted points and trim. Loose hems can reach farther. Unmatched points retain their own motion.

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
2. Enable **Show visualization**. Switch between **Clearance · Before** and **Clearance · After** to compare sampled distances on the same frame. Red means inside the skin, yellow is too close, green meets the target and blue is farther away. **Selected fabric only** isolates a part when several are bound.
3. Select a **Fabric part** and check its minimum gap and remaining vertices inside or below target. “Far” indicates points outside the local search. To change only that layer, enable **Custom clearance** and set **Part clearance**. Turn the switch off to inherit the shared setting.
4. Choose **Contact points** to see hidden samples through the mesh. Violet marks a capped correction. Turn off the overlay and orbit around folds, edges and fast-moving limbs. Visualization stays out of bakes.

| Control | Default | Adjustment |
| --- | ---: | --- |
| **Surface clearance** | 2 mm | Target gap for all parts, adjustable from 0 to 30 mm in 0.5 mm steps. |
| **Part clearance** | Shared | Override the target on one selected garment. |
| **Max push** | 25 mm | Maximum outward correction per vertex, from 1 to 60 mm. Check fit, scale, normals and roles before increasing it. |

The global counts describe incoming samples. **Below clearance** includes **Inside**. Several samples can refer to one vertex, including projections inside fitted triangles. Check the selected part’s remaining gap and the warnings for capped or skipped checks.

## Check fast motion

A hand or knee can move through fabric between poses. Swept collisions test the path of each fabric point against the moving triangles of the selected body. The setting starts off.

1. Include the moving limb in **Body**. Enable **Override clothing for this clip** if only one action needs sweeps.
2. Choose **Body collisions → Detect only**, enable **Swept collisions** and play or scrub through the movement. A single still pose has no previous trajectory.
3. Start with **Min. travel per tick** at 4 mm. This is relative travel in one 1/120-second step. Lower it for slower crossings or raise it to concentrate on fast movements. Zero checks all speeds. Dense characters can slow down considerably.
4. Choose **Show visualization → Swept contacts**. Turquoise marks crossings in the last 50 ms. Orange indicates a limited push and yellow indicates a full painted pin. Compare **Clearance · After** with **Clearance · Before** to inspect the final gap.
5. Switch to **Auto correct** and repeat the motion. A fast hit carries into the next loose-fabric step. Fitted contact and swept correction share the push limit. A full painted pin stays on the rig.

The preview counts recent vertices. A bake counts crossing events across the clip, so one vertex can contribute several times. **Check baked clothing** measures the resulting geometry. It does not rerun the sweep. Inspect tight areas at the final frame rate, especially where a limb can pass through the middle of a large triangle without hitting any cloth vertices.

## Tune loose clothing

Choose a loose **Fabric part**. Enable **Show visualization → Pins and free fabric** and adjust **Pinned from top**. Blue follows the rig and green is free to swing. Each material primitive uses its own upright rest height with a gradual transition below the pin band.

| Role | Default pin band | Keep attached |
| --- | ---: | --- |
| **Skirt** | 12% | Waistband |
| **Dress** | 43% | Bodice |
| **Cape** | 9% | Collar or shoulders |

- Raise **Stiffness** to resist stretch and folding. Increase **Damping** to settle the swing sooner. **Inertia** changes how much the fabric lags behind the rig.
- Adjust **Gravity** and **Travel** to control downward pull and maximum displacement from the skinned pose. **Side wind** applies a steady force along the scene X axis. Reverse it to try a different direction.
- **Reset fabric motion** restores the selected role’s motion defaults and keeps its clearance. Turning body collisions off leaves loose motion enabled.

## Paint pins

1. Choose **Clothing → Fabric part**. Turn on **All physics**, open **Paint pins** and select **Pin**. SoftLab pauses playback and shows pin weights on the selected fabric. In Compare, use the right viewport.
2. Paint a cuff, collar or seam. Adjust **Radius**, **Strength** and **Falloff**. Blue areas stay on the rig and green areas move freely. A full painted pin blocks extra motion, including collision correction. Check the warning when a locked point falls below the target gap.
3. Use **Erase** to soften painted anchors. **Undo pins**, **Redo** and **Clear part** affect only the selected fabric. While a pin brush is active, use **Ctrl+Z** and **Ctrl+Shift+Z** for pin history. Choose **Done** or press **Esc** to return to the previous view.

Painted pins are shared across animations. The automatic **Pinned from top** band is separate and still allows collision correction. Lower that band if the fabric stays attached after you erase the painted pins.

## Override clothing for one clip

Choose **Motion → Actions** when sending the rig. On a uniquely linked animation, enable **Override clothing for this clip** before editing. Try increasing side wind or enabling swept collisions for a jump, then switch back to a walk. Actions using the character defaults keep their previous motion.

- Turn the switch off to suspend the override. Turn it back on to restore the values. **Reset** discards the selected override.
- Choose a source animation and click **Copy** for an independent copy of its effective clothing settings. This preserves the destination’s painted pins, body overrides and blend keys.
- **Mute clothing** bypasses Follow Surface, loose simulation and contact correction. A region painted directly on a garment can still move it. Check the scope above the switch before muting. Without an active override, a change applies to every clip using the defaults.
- Wait for **Regions synced** and save the .blend to keep settings on a scene rig. **Save project** and **Save setup** also preserve the binding, painted pins and overrides. SoftLab rebuilds the links on load.

## Check baked clothing

Single bakes, batches and **One GLB · Godot** include driven fabric, attached trim and enabled correction. Turn on **Check baked clothing** for an optional final pass. SoftLab loads the exported GLB in a separate preview and measures the baked geometry at each physics key and the midpoint of every interval, with no extra correction.

| Report | How to use it |
| --- | --- |
| Minimum gap | Negative means a sampled point is inside. A positive value below target indicates less space than requested. |
| Worst shortfall | Inspect the reported time. Soften a blocking pin or adjust the garment fit if the problem is already visible in the simulation. |
| Largest drop from simulation | Compares minimum gaps at matching keys when Auto correct is enabled. Try **High detail** or a higher sample rate if the export loses clearance. |
| Shape data | Review stored shape bytes and estimated expanded positions and normals by mesh. Total GLB size also includes textures, the rig and animation data. |

Verification adds time and requires a second copy of the rig. Files over 180 MiB or exports with more than 256 MiB of expanded new shapes skip replay. The simulation comparison is omitted above one million part and key combinations per clip. An incomplete check leaves the GLB available. Test individual clips if the combined file is too large.

> [!NOTE]
> Start with a low-resolution garment. The maximum is 50,000 loose vertices per character, subject to available memory. Dense body meshes also increase collision costs. This alpha handles one-way contact with the body. It does not sew panels, handle fabric friction, resolve self-collision or prevent separate garments from crossing. Fast motion, deep overlaps and open edges can still clip.

## Tune physics for one animation

1. Open **Mica** and choose **Hop**. Above the region list, turn on **Override for this animation**. SoftLab copies the current character settings into Hop.
2. Select the belly and set **Damping** to **80%** in **Physics**. Switch to **Wave**. The **Character** badge means changes here affect all clips that inherit the defaults. The **Override** badge marks clips with independent settings.
3. To give Wave the same starting point as Hop, select **Wave**, choose **Hop** under **Copy settings from…** and click **Copy**. Edit Wave independently. Copying preserves Wave’s own blend keys.
4. Turn an override off to temporarily use character defaults. Turn it back on to restore it. **Reset** discards the selected clip’s override after confirmation.

| Scope | Settings |
| --- | --- |
| Body override | Each region’s stiffness, damping, surface cohesion, gravity, max travel, preset link and on/off switch |
| Clothing override | Follow Surface, strength, collision mode, clearance, maximum push, automatic top band, fabric motion and mute |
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

- **Memory limit** defaults to **64 MiB** for saved physics states. Choose 16, 32, 64, 128 or 256 MiB. When the clip exceeds the limit, SoftLab saves checkpoints and simulates the gaps. More memory can smooth out reverse playback. **Clear** removes stored poses. **Off** allows seeking by replaying the simulation without saving checkpoints.
- **Edits** to paint, region settings, loose clothing or blend keys refresh the motion. Pause or scrub after a live adjustment to see its effect from the start. Scrubbing removes temporary nudges and pulls.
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

SoftLab tries separate shape ranges first. If they exceed the budget, eligible clips can share compressed shapes. Clips with different active regions use separate groups to keep muted regions still. This can require a larger shape budget. Clips explicitly set to **Exact** keep their own ranges. If the selection cannot fit at the requested rate and quality, the editor explains the limit. Adjust the settings, select a smaller group or use **Batch** for individual GLBs.

**One GLB · Godot** always downloads a file. To apply several actions directly to your Blender rig, use **Batch → Blender**.

## Save and reopen a project

1. In the sidebar, choose **Mica**, **Open GLB in SoftLab** or **Send Selected Character**. Set up the physics and choose an animation.
2. Choose **Save project** (**Ctrl+S** or **⌘S**). Check your browser downloads for the `.softlab` file. Each save downloads a new copy.
3. In Blender, choose **Open SoftLab Project** in the sidebar or **File → Import → SoftLab · Open Project (.softlab)**. Select the saved file. Playback starts paused at the saved pose.
4. Press **Play** to continue from the saved time. Open **Bake GLB** to review the saved clip selection, sample rate, quality, loop options and combined export settings.

The project contains the source GLB with its rig, textures and animations, plus the painted regions, clothing bindings, painted pins, selected fabric, visualization, bake check preference, fabric settings, brush settings, body and clothing overrides, preset links, blend keys, preview rate, view and batch history. **Save completed GLBs separately** before switching sessions. Use **Save setup** to share a smaller JSON file without the model. **Load setup** requires the same GLB.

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

## Get help

Play for a few seconds, then open **Guide → Support report** in the editor. Review the text and click **Copy report** to share timing, renderer and error details without including your model, file path or session link. The report shows canvas size and median and 95th-percentile frame intervals for up to 300 recent frames. CPU times for simulation and drawing are listed separately.

[Back to SoftLab](../README.md) · [Full user guide](../softlab/README.md) · [License](../LICENSE) · [Third-party notices](../softlab/app/THIRD_PARTY.txt)
