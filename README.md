# SoftLab for Blender

Paint soft-body regions, bind clothing and compare the simulation with the original animation. Bake shape keys onto your Blender rig or export several clips in one GLB for Godot.

**[Download SoftLab 2.0.0 RC2 for Blender (.zip)](./downloads/SoftLab-2.0.0-RC2.zip?raw=true)** · Pre-release · Tested in Blender 5.3

[Install or update](./downloads/README.md#install-or-update) · [Release notes](https://github.com/Parchepper/softlab/releases/tag/v2.0.0-rc.2) · [Source](./softlab/source/) · [RC1](https://github.com/Parchepper/softlab/releases/tag/v2.0.0-rc.1) · [1.22.1 beta (.zip)](./downloads/SoftLab-1.22.1.zip?raw=true)

## Release Candidate 2

RC2 protects your work when you switch actions, replace a bake or recover a project. Save a copy of your scene before upgrading.

- **Safer rebakes.** SoftLab checks the whole selected batch before writing. If you edited source keys, Bézier handles or timing, resend the character. Use **Import as New Copy** to preserve edits to generated curves and NLA strips. The new comparisons for generated animation cover bakes created with RC2 onward.
- **Playback.** Nested garments keep independent shape keys. A failed loop worker releases its cache so you can keep scrubbing.
- **Export.** Cancelling a batch preserves earlier results. Clips destined for a new copy retain their expression timing.
- **Recovery.** SoftLab warns about local edits after a Blender disconnect and asks before a restore discards pending changes.

[RC2 test results](./downloads/README.md#rc2-verification) · [Upgrade notes](./softlab/README.md#release-candidate-2)

### Release Candidate 1

RC1 focuses on long animations and characters with layered clothing. Back up your scene and project before upgrading.

- Rebaking an action keeps earlier physics on garments excluded from the current Blender export.
- GLB downloads preserve expression keys between physics samples. Mixed normal and position targets no longer distort the mesh.
- Scrubbing and key placement use the requested clip time. Long clips import with the correct preview end frame.
- Character changes wait for pending recovery saves and Blender edits. Invalid animation samples are caught before replacing your character.

[RC1 test results](./downloads/README.md#rc1-verification) · [Long clips and layered characters](./softlab/README.md#long-clips-and-layered-characters)

### Beta 10 tools

Open **Mica · Layered Cape** and choose **Guide → Quick start**. Search the guide for a tool or follow the steps to compare and bake a clip.

- **Suggest setup** proposes garment roles, fabric settings and layer order. Review the preview before applying changes.
- **Check this pose** locates clipping and clearance issues. Inspect the map and try a suggested correction. Use **Undo fix** to revert it.
- **Recovery** keeps the latest and previous revisions. Save a separate project before major edits.
- **Bake validation** checks shape keys and animation resets. If subtle movement disappears in Godot 4.8, disable the animation optimizer and reimport.

[Beta 10 verification](./downloads/README.md#beta-10-verification) · [Getting started](./softlab/README.md#getting-started-in-beta-10)

### Loop caching in Beta 9

**Review heavy outfits at a steady pace.** Open **Timeline → Cache**, set the start and end of a difficult section, then choose **Build loop cache**. The worker prepares poses without moving the playhead. Cancel and resume as needed, then play forward or backward. If the proposed frame rate is low, shorten the range or raise the cache limit.

Beta 9 also speeds up some body and garment collision checks. Dense outfits can still take longer than real time on the first pass. Baking keeps the full clip and its own frame rate.

[Beta 9 verification](./downloads/README.md#beta-9-verification) · [Loop cache guide](./softlab/README.md#reviewing-heavy-outfits-in-beta-9)

### Worker improvements in Beta 8

SoftLab now skins meshes and simulates uncached animation in a background worker. The editor sends bone transforms and changed morph inputs so the camera and controls stay responsive while the worker calculates the next pose.

**Try it on a layered outfit.** Open **Timeline → Cache** and leave **Preview solver** and **Collision threads** on **Auto**. Large contact checks can use two or four threads. Small collision surfaces often run faster on one. Switch to **Single** or **Parallel** and use **Guide → Support report → Measure playback** with **Clear cache first** to compare your clip.

[Beta 8 verification](./downloads/README.md#beta-8-verification) · [Worker skinning and collision threads](./softlab/README.md#worker-skinning-and-collision-threads-in-beta-8)

### Other changes since Beta 2.1

- **Layered outfits.** The solver now follows moving edges between poses, skips distant garment pairs and checks the body again when one layer pushes another. [Set the lining to layer 1 and the outer shell to layer 2](./downloads/README.md#choose-which-layer-moves).
- **Editing.** Orbiting a paused comparison reuses geometry on each side. Selecting an existing region keeps its simulation intact. Linked saves send changed masks and check for conflicting edits.
- **Baking.** Long compressed clips can reuse recorded samples. [Combined GLB exports](./downloads/README.md#choose-a-shape-budget) avoid unnecessary simulation passes and no longer double-count contacts after a retry. Clothing verification still checks keys and midpoints.
- **Blender.** Applying multiple bakes reuses mesh mappings and refreshes playback once. The sidebar shares action lookups across returned clips.

## Paint beneath clothing

**Hide a whole outfit in one click.** In the sidebar above **Clothing**, click **Hide outfit** beside **Meshes**. Choose **Paint** and brush the exposed body. Click **Show outfit** to check the result in motion. Any parts you hid individually stay hidden.

- Expand [Meshes](./downloads/README.md#paint-beneath-clothing) to search by name or material. Select a row, toggle its eye or solo the mesh. Use the shirt icon to decide which items count as clothing and accessories.
- In the viewport, **Alt-click** selects a mesh and **H** hides it. **Shift+Alt-click** hides a mesh directly. **Alt+H** restores everything.
- Hidden meshes keep their weights, including during mirrored strokes. They still simulate, bake and export. [Save a project](./downloads/README.md#save-and-reopen-a-project) to keep your visibility and outfit choices.

## Inspect clothing in motion

- **Find clipping on a specific frame.** Pause and choose [Body crossings](./downloads/README.md#inspect-body-crossings) under **Clothing → Visualization**. Red marks show which garment triangles intersect the body. Narrow the view to one piece with **Selected fabric only**.
- **Improve contact on fast limbs.** [Auto correct and Swept collisions](./downloads/README.md#check-fast-motion) help fitted sleeves clear tight folds and catch limbs passing through the middle of a loose panel.
- **Preview dense fabric.** Fast and Balanced modes skip distant patches during [adaptive refinement](./downloads/README.md#adaptive-refinement). Dense garments also reuse edge lengths. Try [Mica · Layered Cape](./downloads/README.md#try-the-layered-cape) to experiment with layered fabric.

> [!IMPORTANT]
> Back up your .blend and .softlab projects before updating. Rebuild affected bakes to use the new collision solver. Deep folds, pinned fabric and fast motion between samples can still clip. Review [Check baked clothing](./downloads/README.md#check-baked-clothing) before replacing existing bakes.

[Guided setup](./downloads/README.md#guided-setup) · [Bind clothing](./downloads/README.md#bind-clothing) · [Adjust friction](./downloads/README.md#adjust-friction) · [Collision detail](./downloads/README.md#choose-collision-detail) · [Fabric layers](./downloads/README.md#separate-folds-and-garments) · [Paint pins](./downloads/README.md#paint-pins) · [Clip overrides](./downloads/README.md#override-clothing-for-one-clip)

## Tune body physics for individual animations

**Give each animation its own physics.** Dampen a walk, let a landing bounce and mute a region during an idle. All three animations share the same painted weights.

- Open **Regions by clip** and enable **Override for this animation** to change stiffness, damping, surface cohesion, gravity, max travel, preset links and region switches for just that clip.
- Copy settings from another animation while keeping the destination’s blend keys. Turn an override off to compare it with the character defaults, or use **Reset** to discard it.
- Type a frame number in **F** or step with `[` and `]`. Preview at 1–120 fps, including fractional rates such as 29.97. Playback speed and bake sample rate stay independent.

Overrides travel with the Blender character, saved setups and SoftLab projects. Single bakes, batches and combined GLB exports use each animation’s settings.

[Set up animation overrides](./downloads/README.md#tune-physics-for-one-animation) · [Navigate by frame](./downloads/README.md#navigate-by-frame) · [Scrub with cached physics](./downloads/README.md#scrub-with-physics)

## Try it with Mica

Choose the original **Mica** sample for these two animation exercises. Choose **Mica · Layered Cape** to try the clothing controls on **Twist**.

1. In Blender, open **Edit → Preferences → Get Extensions**. Use the top-right menu to choose **Install from Disk**, select the downloaded ZIP intact and enable **SoftLab**.
2. In the 3D Viewport, press **N**, open **SoftLab** and choose **Mica**. The editor opens in a local browser tab.
3. Choose **Hop**, expand **Regions by clip** and enable **Override for this animation**, then set the belly’s **Damping** to **80%** in **Physics**.
4. Set the preview to **30 fps**, enter **40** in **F** and press **C**. The view pauses at the landing, 1.300 seconds into the clip. Toggle the override off and on to compare the two settings on the simulated side.
5. Switch to **Wave**. The **Character** badge means Wave still uses the defaults. Switch back to **Hop** to see your override again.

## Export Wave and Hop

**Blender** — Choose **Bake GLB → Batch → Blender**, check **Wave** and **Hop**, then click **Bake selected**. In the sidebar, choose a result under **Returned clips** and click **Import as New Copy**.

**Godot** — Choose **Bake GLB → One GLB · Godot**, check both animations, leave **30 fps** and **Auto** selected and click **Export one GLB**. Copy the GLB into your Godot project. In **AnimationPlayer**, compare **Hop_Baked** and **Wave_Baked** with the originals. The clips share one rig and keep root motion and facial expressions.

## Choose a bake destination

| Workflow | How to use the result |
| --- | --- |
| **Send Selected Character** from your current scene | Use **Apply to Original** for one action or **Apply Selected** for a batch. |
| **Open SoftLab Project**, **Open GLB in SoftLab** or either **Mica** sample in Blender | Use **Import as New Copy**. Reopened projects have no live link to an earlier rig. |
| **One GLB · Godot** | Download one GLB with all selected bakes. The Blender scene stays unchanged. |
| **Batch → GLB file** | Download one GLB per animation or a ZIP of separate files. |

## Bake actions on your own character

Select an armature or skinned mesh. In the SoftLab sidebar, set **Motion** to **Actions** and choose **Send Selected Character**. SoftLab includes assigned and stashed actions. Choose **Timeline** instead to capture a blended NLA performance as one clip.

Bind clothing or paint regions. Use an animation override to change painted motion for one action. Open **Clothing by clip** and enable **Override clothing for this clip** to change fabric motion for that action. To vary the response during the action, adjust **Preset blend** and use **Add key**. Enabled keys drive linked regions during playback and baking. Bake your selection to Blender. In **Object Mode**, check the **New** and **Replace** labels under **Returned clips**, then choose **Apply Selected**. You can also use **Apply to Original** for a single result. Wait for **Regions synced** and save the .blend. Keep SoftLab enabled for automatic switching in the Action Editor.

**Needs bake** selects new, changed and unverified clips. Retry a failed job without repeating completed bakes. The **Batch** tab can also package separate GLBs in a ZIP for sets up to 128 MiB.

## Save and reopen a project

**Save your character and physics in one `.softlab` project.** Move the file to another computer or reopen it later without finding the original GLB. Your rig, embedded textures, source clips, painted regions, mesh visibility, outfit grouping, clothing bindings, painted pins, fabric settings, body and clothing overrides, blend keys, preview rate, view and bake settings travel together.

- **Save project** (**Ctrl+S** or **⌘S**) downloads a fresh copy. Use **Open SoftLab Project** in Blender’s sidebar to reopen it and send bakes back to Blender.
- **Local recovery** keeps one optional backup in your Blender profile. Turn it on for the session and wait for the saved time. Use **Recover SoftLab Project** in the sidebar to resume after an interruption.
- **Open → Update animations from GLB** checks a new export against the current mesh and rig. Review the added or revised clips before carrying your paint, overrides and blend keys over.

A project includes the model. To share settings without the character, use **Save setup**. Keep finished baked GLBs separately.

## Playback and comparison controls

Both views share one camera and playhead.

| Control | Action |
| --- | --- |
| **Alt-click** / **H** | Select a visible mesh, then hide the selected mesh. |
| **Shift+Alt-click** / **Alt+H** | Hide the mesh under the pointer or show all meshes. |
| **C** | Open or close the side-by-side comparison. |
| Hold **O** | See the original at full width. Release to return. |
| **Space** | Pause or resume playback. |
| **F** field | Jump to a clip-local frame. Frame 1 starts at 0 seconds. |
| `[` / `]` | Step back or forward by one preview frame. |
| **Comma (,)** / **Period (.)** | Step back or forward by one physics tick (1/120 second). |
| Reverse triangle | Play backwards or pause reverse playback. |
| **Esc** while painting pins | Return to the previous tool and visualization. |
| **Esc** while seeking | Stop at the last computed pose. |
| Drag the divider | Resize the views. Double-click to centre it. |
| Drag on the left | Orbit both views together. |
| Edit on the right | Paint, smooth or test a region on the simulated character. |

## Source and documentation

The [Blender add-on](./softlab/) includes the compiled editor and WebAssembly solver. See the [installation, playback and baking guide](./downloads/README.md) or the [full user guide](./softlab/README.md). For development, open the [source folder](./softlab/source/) and follow the [Beta 5 build and test instructions](./softlab/source/README.md#rebuild).

[License](./LICENSE) · [Third-party notices](./softlab/app/THIRD_PARTY.txt)
