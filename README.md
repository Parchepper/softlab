# SoftLab for Blender

Paint soft-body motion onto a rigged character, compare it with the original animation and bake several actions in one pass. Start with a body-part preset that uses the rig’s bone weights, then refine individual regions with the brush.

**[Download SoftLab 1.20.0 beta for Blender (.zip)](./downloads/SoftLab-1.20.0.zip?raw=true)** · Tested with Blender 5.3 · Includes Mica, a rigged robot with two animations

## New in 1.20.0 beta

**Save your character and physics in one `.softlab` project.** Move the file to another computer or reopen it later without finding the original GLB. Your rig, embedded textures, source clips, painted regions, blend keys, view and bake settings travel together.

- **Save project** (**Ctrl+S** or **⌘S**) downloads a fresh copy. Use **Open SoftLab Project** in Blender’s sidebar to reopen it and send bakes back to Blender.
- **Local recovery** keeps one optional backup in your Blender profile. Turn it on for the session and wait for the saved time. Use **Recover SoftLab Project** in the sidebar to resume after an interruption.
- **Open → Update animations from GLB** checks a new export against the current mesh and rig. Review the added or revised clips before carrying your paint and blend keys over.

A project includes the model. To share settings without the character, use **Save setup**. Keep finished baked GLBs separately.

## Try it with Mica

1. In Blender, open **Edit → Preferences → Get Extensions**. Use the top-right menu to choose **Install from Disk**, select the downloaded ZIP intact and enable **SoftLab**.
2. In the 3D Viewport, press **N**, open **SoftLab** and choose **Mica**. The editor opens in a local browser tab.
3. Choose **Hop** and press **C**. Watch Mica’s belly on landing as you compare the original animation on the left with the simulation on the right.
4. Click **Save project** and check your browser downloads. In Blender, choose **Open SoftLab Project**, select the saved file and press **Play** in the editor.
5. Choose **Bake GLB → Batch**, check **Wave** and **Hop**, then choose **Blender → Bake selected**. Select a result under **Returned clips** in Blender and click **Import as New Copy**.

## Choose how to return a bake

| Starting point | How to use the result |
| --- | --- |
| **Send Selected Character** from your current scene | Use **Apply to Original** for one action or **Apply Selected** for a batch. |
| **Open SoftLab Project**, **Open GLB in SoftLab** or **Mica** in Blender | Use **Import as New Copy**. Reopened projects have no live link to an earlier rig. |
| **Open** in the browser tab | Download the baked GLBs and import them into Blender or Godot. |

## Bake actions on your own character

Select an armature or skinned mesh. In the SoftLab sidebar, set **Motion** to **Actions** and choose **Send Selected Character**. SoftLab includes assigned and stashed actions. Choose **Timeline** instead to capture a blended NLA performance as one clip.

Paint your regions, adjust **Preset blend** during playback and use **Add key** to animate the blend for each clip. Bake your selection to Blender. In **Object Mode**, check the **New** and **Replace** labels under **Returned clips**, then choose **Apply Selected**. You can also use **Apply to Original** for a single result. Wait for **Regions synced** and save the .blend. Keep SoftLab enabled for automatic switching in the Action Editor.

**Needs bake** selects new, changed and unverified clips. Retry a failed job without repeating completed bakes. For file exports, save each GLB individually or download a ZIP for sets up to 128 MiB.

## Compare an animation

Both views share one camera and playhead.

| Control | Action |
| --- | --- |
| **C** | Open or close the side-by-side comparison. |
| Hold **O** | See the original at full width. Release to return. |
| **Space** | Pause or resume playback. |
| **Period (.)** | Step through the motion while paused. |
| Drag the divider | Resize the views. Double-click to centre it. |
| Drag on the left | Orbit both views together. |
| Edit on the right | Paint, smooth or test a region on the simulated character. |

## Source and documentation

The [Blender add-on](./softlab/) includes the compiled editor and WebAssembly solver. See the [installation and baking guide](./downloads/README.md), [full user guide](./softlab/README.md) or [instructions to rebuild and test SoftLab 1.20.0](./softlab/source/README.md#rebuild).

[License](./LICENSE) · [Third-party notices](./softlab/app/THIRD_PARTY.txt)
