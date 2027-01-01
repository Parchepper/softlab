# SoftLab for Blender

Paint soft-body motion onto a rigged character, scrub through the animation and compare it with the original side by side. Bake several actions back to Blender or export them together in one GLB for Godot.

**[Download SoftLab 1.22.0 beta for Blender (.zip)](./downloads/SoftLab-1.22.0.zip?raw=true)** · Tested with Blender 5.3 · Includes Mica, a rigged robot with two animations

## New in 1.22.0 beta

**Scrub through an animation with physics.** Jump back to a landing, play it in reverse or step through the rebound. SoftLab keeps the momentum of painted regions at the selected time, even when the animation has no preset blend keys.

- Drag the timeline above **Play** or enter a time in seconds. The green line shows how far the simulation has run.
- Set a short preview loop to check a movement while you tune the physics. Bakes still use the full selected clips.
- Change paint, region settings or blend keys, then pause or scrub to see the updated motion. Camera and layout changes keep the cache.

The cache runs in the local SoftLab editor. [Learn how to use the cache and adjust its memory limit](./downloads/README.md#scrub-with-physics). Apply a bake to play the result on Blender’s timeline.

## Try it with Mica

1. In Blender, open **Edit → Preferences → Get Extensions**. Use the top-right menu to choose **Install from Disk**, select the downloaded ZIP intact and enable **SoftLab**.
2. In the 3D Viewport, press **N**, open **SoftLab** and choose **Mica**. The editor opens in a local browser tab.
3. Choose **Hop** and press **C**. Drag the timeline to **1.300 s**. Compare Mica’s belly on the right with the original landing on the left.
4. Scrub back to **0.800 s** and press **Space**. Pause on the landing, then use **comma** and **period** to step through the motion in either direction.
5. To repeat the landing, open the cache menu at **0.800 s** and choose **Set start**. At **1.550 s**, choose **Set end**. Press **Play**. Choose **Full clip** to reset the loop.

## Export Wave and Hop

**Blender** — Choose **Bake GLB → Batch → Blender**, check **Wave** and **Hop**, then click **Bake selected**. In the sidebar, choose a result under **Returned clips** and click **Import as New Copy**.

**Godot** — Choose **Bake GLB → One GLB · Godot**, check both animations, leave **30 fps** and **Auto** selected and click **Export one GLB**. Copy the GLB into your Godot project. In **AnimationPlayer**, compare **Hop_Baked** and **Wave_Baked** with the originals. The clips share one rig and keep root motion and facial expressions.

## Choose a bake destination

| Workflow | How to use the result |
| --- | --- |
| **Send Selected Character** from your current scene | Use **Apply to Original** for one action or **Apply Selected** for a batch. |
| **Open SoftLab Project**, **Open GLB in SoftLab** or **Mica** in Blender | Use **Import as New Copy**. Reopened projects have no live link to an earlier rig. |
| **One GLB · Godot** | Download one GLB with all selected bakes. The Blender scene stays unchanged. |
| **Batch → GLB file** | Download one GLB per animation or a ZIP of separate files. |

## Bake actions on your own character

Select an armature or skinned mesh. In the SoftLab sidebar, set **Motion** to **Actions** and choose **Send Selected Character**. SoftLab includes assigned and stashed actions. Choose **Timeline** instead to capture a blended NLA performance as one clip.

Paint your regions, adjust **Preset blend** during playback and use **Add key** to animate the blend for each clip. Bake your selection to Blender. In **Object Mode**, check the **New** and **Replace** labels under **Returned clips**, then choose **Apply Selected**. You can also use **Apply to Original** for a single result. Wait for **Regions synced** and save the .blend. Keep SoftLab enabled for automatic switching in the Action Editor.

**Needs bake** selects new, changed and unverified clips. Retry a failed job without repeating completed bakes. The **Batch** tab can also package separate GLBs in a ZIP for sets up to 128 MiB.

## Save and reopen a project

**Save your character and physics in one `.softlab` project.** Move the file to another computer or reopen it later without finding the original GLB. Your rig, embedded textures, source clips, painted regions, blend keys, view and bake settings travel together.

- **Save project** (**Ctrl+S** or **⌘S**) downloads a fresh copy. Use **Open SoftLab Project** in Blender’s sidebar to reopen it and send bakes back to Blender.
- **Local recovery** keeps one optional backup in your Blender profile. Turn it on for the session and wait for the saved time. Use **Recover SoftLab Project** in the sidebar to resume after an interruption.
- **Open → Update animations from GLB** checks a new export against the current mesh and rig. Review the added or revised clips before carrying your paint and blend keys over.

A project includes the model. To share settings without the character, use **Save setup**. Keep finished baked GLBs separately.

## Playback and comparison controls

Both views share one camera and playhead.

| Control | Action |
| --- | --- |
| **C** | Open or close the side-by-side comparison. |
| Hold **O** | See the original at full width. Release to return. |
| **Space** | Pause or resume playback. |
| **Comma (,)** / **Period (.)** | Step back or forward by one physics tick (1/120 second). |
| Reverse triangle | Play backwards or pause reverse playback. |
| **Esc** while seeking | Stop at the last computed pose. |
| Drag the divider | Resize the views. Double-click to centre it. |
| Drag on the left | Orbit both views together. |
| Edit on the right | Paint, smooth or test a region on the simulated character. |

## Source and documentation

The [Blender add-on](./softlab/) includes the compiled editor and WebAssembly solver. See the [installation, playback and baking guide](./downloads/README.md), [full user guide](./softlab/README.md) or [instructions to rebuild and test SoftLab 1.22.0](./softlab/source/README.md#rebuild).

[License](./LICENSE) · [Third-party notices](./softlab/app/THIRD_PARTY.txt)
