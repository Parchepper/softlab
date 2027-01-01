# SoftLab for Blender

Paint soft-body regions, simulate layered clothing and compare the result with the original animation. Bake the motion to shape keys on your Blender rig or export several clips in one GLB for Godot.

**[Download SoftLab 2.0.0 Alpha 8 for Blender (.zip)](./downloads/SoftLab-2.0.0-Alpha-8.zip?raw=true)** · Pre-release · Tested in Blender 5.3

[Release notes](https://github.com/Parchepper/softlab/releases/tag/v2.0.0-alpha.8) · [Install or update](./downloads/README.md#install-or-update) · [Alpha 7](https://github.com/Parchepper/softlab/releases/tag/v2.0.0-alpha.7) · [1.22.1 beta (.zip)](./downloads/SoftLab-1.22.1.zip?raw=true)

## New in 2.0.0 Alpha 8

**Try layered clothing in a minute.** In Blender’s 3D Viewport, press **N** and choose **SoftLab → Mica · Layered Cape**. Play **Twist** in Compare. Watch the lining and red shell on the right, then toggle **Override clothing for this clip** to compare the two friction settings. [Walk through the sample](./downloads/README.md#try-the-layered-cape).

- **Set up your character.** [Guided setup](./downloads/README.md#guided-setup) takes you through body meshes, fabric roles and binding. Pick from nine presets for fitted clothes, skirts, dresses and capes. SoftLab suggests a collision detail level and pass count for your outfit.
- **Separate tight layers.** [Adaptive refinement](./downloads/README.md#adaptive-refinement) retries deep contacts and checks the original vertices of dense garments after a reduced mesh solve. The fabric map shows where it intervened and where layers are still too close.
- **Find problems after export.** [Check baked clothing](./downloads/README.md#check-baked-clothing) tests the exported mesh at each key and midpoint. Use the reported time and part to inspect a fold, a pin or a loss of clearance from compression.
- **Measure your results.** Time five seconds of [playback](./downloads/README.md#measure-playback) or [compare cleanup time](./downloads/README.md#compare-cleanup-time) on the same animation.

> [!IMPORTANT]
> Back up your scene and projects before upgrading. Adaptive refinement starts **on** for older projects too. Existing bakes stay intact. Review the motion before rebaking, especially around fast limbs, tight folds and locked pins. Turn refinement off for fixed fabric passes.

[Bind clothing](./downloads/README.md#bind-clothing) · [Adjust friction](./downloads/README.md#adjust-friction) · [Collision detail](./downloads/README.md#choose-collision-detail) · [Fabric layers](./downloads/README.md#separate-folds-and-garments) · [Swept collisions](./downloads/README.md#check-fast-motion) · [Paint pins](./downloads/README.md#paint-pins) · [Clip overrides](./downloads/README.md#override-clothing-for-one-clip)

## Tune body physics for individual animations

**Give each animation its own physics.** Dampen a walk, let a landing bounce and mute a region during an idle. All three animations share the same painted weights.

- Enable **Override for this animation** to change stiffness, damping, surface cohesion, gravity, max travel, preset links and region switches for just that clip.
- Copy settings from another animation while keeping the destination’s blend keys. Turn an override off to compare it with the character defaults, or use **Reset** to discard it.
- Type a frame number in **F** or step with `[` and `]`. Preview at 1–120 fps, including fractional rates such as 29.97. Playback speed and bake sample rate stay independent.

Overrides travel with the Blender character, saved setups and SoftLab projects. Single bakes, batches and combined GLB exports use each animation’s settings.

[Set up animation overrides](./downloads/README.md#tune-physics-for-one-animation) · [Navigate by frame](./downloads/README.md#navigate-by-frame) · [Scrub with cached physics](./downloads/README.md#scrub-with-physics)

## Try it with Mica

Choose the original **Mica** sample for these two animation exercises. Choose **Mica · Layered Cape** to try the clothing controls on **Twist**.

1. In Blender, open **Edit → Preferences → Get Extensions**. Use the top-right menu to choose **Install from Disk**, select the downloaded ZIP intact and enable **SoftLab**.
2. In the 3D Viewport, press **N**, open **SoftLab** and choose **Mica**. The editor opens in a local browser tab.
3. Choose **Hop**, enable **Override for this animation** above the region list and set the belly’s **Damping** to **80%** in **Physics**.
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

Bind clothing or paint regions. Use an animation override to change painted motion for one action. Use **Override clothing for this clip** separately to change fabric motion for that action. To vary the response during the action, adjust **Preset blend** and use **Add key**. Enabled keys drive linked regions during playback and baking. Bake your selection to Blender. In **Object Mode**, check the **New** and **Replace** labels under **Returned clips**, then choose **Apply Selected**. You can also use **Apply to Original** for a single result. Wait for **Regions synced** and save the .blend. Keep SoftLab enabled for automatic switching in the Action Editor.

**Needs bake** selects new, changed and unverified clips. Retry a failed job without repeating completed bakes. The **Batch** tab can also package separate GLBs in a ZIP for sets up to 128 MiB.

## Save and reopen a project

**Save your character and physics in one `.softlab` project.** Move the file to another computer or reopen it later without finding the original GLB. Your rig, embedded textures, source clips, painted regions, clothing bindings, painted pins, fabric settings, body and clothing overrides, blend keys, preview rate, view and bake settings travel together.

- **Save project** (**Ctrl+S** or **⌘S**) downloads a fresh copy. Use **Open SoftLab Project** in Blender’s sidebar to reopen it and send bakes back to Blender.
- **Local recovery** keeps one optional backup in your Blender profile. Turn it on for the session and wait for the saved time. Use **Recover SoftLab Project** in the sidebar to resume after an interruption.
- **Open → Update animations from GLB** checks a new export against the current mesh and rig. Review the added or revised clips before carrying your paint, overrides and blend keys over.

A project includes the model. To share settings without the character, use **Save setup**. Keep finished baked GLBs separately.

## Playback and comparison controls

Both views share one camera and playhead.

| Control | Action |
| --- | --- |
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

The [Blender add-on](./softlab/) includes the compiled editor and WebAssembly solver. See the [installation, playback and baking guide](./downloads/README.md) or the [full user guide](./softlab/README.md). For development, open the [source folder](./softlab/source/) and follow the [Alpha 8 build and test instructions](./softlab/source/README.md#rebuild).

[License](./LICENSE) · [Third-party notices](./softlab/app/THIRD_PARTY.txt)
