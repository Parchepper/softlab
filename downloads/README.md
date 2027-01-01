# SoftLab 2.0.0 Alpha 2 for Blender

**[Download the Alpha 2 Blender add-on (.zip)](./SoftLab-2.0.0-Alpha-2.zip?raw=true)** · [Release notes](https://github.com/Parchepper/softlab/releases/tag/v2.0.0-alpha.2) · [Alpha 1 (.zip)](./SoftLab-2.0.0-Alpha-1.zip?raw=true) · [1.22.1 beta (.zip)](./SoftLab-1.22.1.zip?raw=true)

This pre-release was tested in Blender 5.3. Its local editor requires an active Blender session at launch. Install **SoftLab-2.0.0-Alpha-2.zip**. It includes the editor, physics solver, Mica, source and user guide. GitHub’s automatic source archives contain the entire repository.

**SHA-256** `c525e9293b59cca3df986006e1c75e22e98df329c90977565ec3bf7587e2b12c`

## Install or update

1. Back up your .blend and .softlab projects, then finish any active session. Alpha 2 uses the existing SoftLab extension ID. Keep the downloaded ZIP intact.
2. Open **Edit → Preferences → Get Extensions**. Open the top-right menu, choose **Install from Disk** and select the ZIP. Confirm that **SoftLab** is enabled in **Add-ons**.
3. In the 3D Viewport, press **N** and open the **SoftLab** tab.

Already have a character bound in Alpha 1? The saved binding opens with collisions **Off**. Go straight to [Check and correct clipping](#check-and-correct-clipping) to try the new controls.

## Bind fitted clothing

Use a rigged character with outward-facing skin beneath the clothing. Keep the body and clothing as separate meshes or separately exported material primitives. The included Mica sample is useful for the animation exercises below.

1. Select the rig and choose **Send Selected Character** in Blender. You can also use **Open GLB in SoftLab**.
2. For secondary motion, use **Selection → Select by part** and **Solo** to paint the body or apply a preset. Turn Solo off. You can skip painting to test collision correction alone.
3. Open **Clothing → Bind clothing**. Check the proposed roles, especially on meshes with generic names. Search by mesh or material name, or enable **Assigned only** to review the selection.

| Role | Example | Motion |
| --- | --- | --- |
| **Body** | Torso | Supplies simulated motion to nearby fabric. |
| **Garment** | Fitted top | Follows the closest eligible body triangle. |
| **Detail** | Trim or seams | Follows a garment triangle whose three vertices are linked. |
| **Ignore** | Hair or rigid accessories | Keeps its own animation and painted response. |

4. Start with a **Search distance** of **20 mm** and choose **Auto bind**. The distance limits how far SoftLab looks in the rest pose. Increasing it can link more vertices, but nearby limbs can attract the wrong points. Check the counts before choosing **Apply binding**. **Cancel** keeps your existing setup.
5. Play a clip and adjust **Follow strength**. At 100% each linked point uses the transferred motion once. At 0% or with **Follow Surface** off, it keeps its own response before collision correction. **Edit binding → Unbind** removes the links and preserves the paint.
6. Scrub through fast movements and check close contact between limbs. Save with **Save setup** or **Save project**. For a character sent from Blender, wait for **Regions synced** and save the .blend.

**If a part does not follow the body**, check that the body has an active painted region beneath it. Unmatched points keep their original motion. Check the model’s scale, roles and search distance before rebinding. The distance controls matching and does not create physical clearance.

## Check and correct clipping

New bindings start with **Auto correct**. Keep **All physics** enabled. Press **C** for comparison, pause where the skin shows through the garment and inspect the simulated side on the right.

1. Choose **Clothing → Body collisions → Detect only**. Enable **Show contact points**. Yellow marks points closer than the requested clearance, red marks skin penetration and violet marks points that hit the push limit during correction. Markers draw through the mesh and stay out of the bake.
2. Switch to **Auto correct** to move the linked fabric and its trim. The solver checks garment points against the moving body and also looks for skin projecting through the interior of linked fabric triangles.
3. Hide the markers and orbit around the character. Scrub the clip and check fast movements. To compare with the garment’s own response, turn off both **Body collisions** and **Follow Surface**.

| Control | Default | When to adjust it |
| --- | --- | --- |
| **Clearance** | 2 mm | Sets the target gap during animation. Reduce it if clothing floats or increase it slightly if skin still shows through. The range is 0–10 mm. |
| **Max push** | 25 mm | Limits the correction per fabric vertex. Check scale, fit, normals and binding roles before increasing it. The range is 1–60 mm. |
| **Search distance** | 20 mm | Determines which vertices match in the rest pose when binding. Rebind if the problem area has no links. |

**Read the counts before judging the fit.** The status reports contacts before correction. **Below clearance** includes the **Inside** samples. One vertex can contribute several samples. The same counts can appear in both modes even when the fabric has moved. Check the peak push and any warnings about skipped checks or limited points.

**Save and bake.** The binding, Follow strength and collision settings apply across animations. Each clip keeps its overrides and blend keys. Auto correct works even with muted painted regions. Save a project or setup, or wait for **Regions synced** and save the linked Blender scene.

Single bakes, batches and combined GLBs include the correction. Compressed bakes use a tighter accuracy target within the selected shape budget, which can increase file size. Inspect the exported motion between frames. Try a higher sample rate or **High detail** for fast motion. After editing shared settings or renaming meshes, review the links and rebake affected clips.

> [!NOTE]
> This alpha handles local contacts with the body under fitted fabric. Unlinked vertices, sharp folds, other limbs and movement between samples can still cause clipping. The solver skips unstable projections on collapsed or steeply angled triangles. Loose fabric dynamics and self-collision are outside this release.

## Tune physics for one animation

1. Open **Mica** and choose **Hop**. Above the region list, turn on **Override for this animation**. SoftLab copies the current character settings into Hop.
2. Select the belly and set **Damping** to **80%** in **Physics**. Switch to **Wave**. The **Character** badge means changes here affect all clips that inherit the defaults. The **Override** badge marks clips with independent settings.
3. To give Wave the same starting point as Hop, select **Wave**, choose **Hop** under **Copy settings from…** and click **Copy**. Edit Wave independently. Copying preserves Wave’s own blend keys.
4. Turn an override off to temporarily use character defaults. Turn it back on to restore it. **Reset** discards the selected clip’s override after confirmation.

| Scope | Settings |
| --- | --- |
| Per animation with an override | Each region’s stiffness, damping, surface cohesion, gravity, max travel, preset link and on/off switch |
| Shared by the character | Paint weights, clothing binding, Follow strength, collision settings, region list, region names, brush settings and the **All physics** switch |
| Per animation with blend keys | The curve drives linked regions while **Use keys** is enabled. Turn it off to edit the underlying values. |

When working with a scene rig, choose **Motion → Actions** for independent overrides. **Timeline** combines the whole range into one clip. If an action has no unique link, send it separately. Wait for **Regions synced** and save your .blend. Linked actions keep their settings through renames. **Save project** and **Save setup** also retain overrides. Each character supports up to 256.

Single bakes, batches and **One GLB · Godot** use each animation’s settings. Mute every region in an override to remove painted secondary motion for that clip. Body collisions remain active across clips when enabled. Look for **Override** on the affected bake rows.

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
- **Edits** to paint, region settings or blend keys refresh the motion. Pause or scrub after a live adjustment to see its effect from the start. Scrubbing removes temporary nudges and pulls.
- **Projects** remember the playhead. The cache and preview loop are temporary. Switching clips or reopening the project rebuilds the motion as needed.
- **Baking** simulates the full selected clips using your bake settings. Preview loop boundaries never trim an export. Loop warm-up and compression can affect the final motion. Apply a bake to see the resulting shape keys on Blender’s timeline.

## Export several animations in one GLB for Godot

1. Choose **Mica** to try the two sample animations. For your own rig, use **Send Selected Character** with **Motion → Actions**, or open a project or GLB containing several source clips.
2. Enable a painted region or bind clothing with **Auto correct**. Choose **Bake GLB → One GLB · Godot**. Check the animations to bake. Start with **30 fps** and **Auto**. Choose the loop and quality settings for each clip.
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

The project contains the source GLB with its rig, textures and animations, plus the painted regions, clothing bindings, collision settings, brush and physics settings, animation overrides, preset links, blend keys, preview rate, view and batch history. **Save completed GLBs separately** before switching sessions. Use **Save setup** to share a smaller JSON file without the model. **Load setup** requires the same GLB.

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

Choose **Needs bake** to select new clips, changed clips and results SoftLab cannot verify. An override or blend curve edit affects one animation. A change to shared paint, binding or collision correction can affect several. If an older setup has duplicate clip names, choose the matching source number when prompted.

Choose **GLB file** for numbered exports. Each GLB keeps the original rig and clips and adds one animation ending in `_Baked`. Use **Save GLB** or **Download ZIP** for sets up to 128 MiB. If a larger queue pauses, verify the downloads before choosing **Saved · Continue**. Save files before changing characters or closing the page. **Save setup** keeps editable settings and batch history separately.

## Get help

Open **Guide → Support report** in the editor. Review the text and click **Copy report** to share timing, renderer and error details without including your model, file path or session link.

[Back to SoftLab](../README.md) · [Full user guide](../softlab/README.md) · [License](../LICENSE) · [Third-party notices](../softlab/app/THIRD_PARTY.txt)
