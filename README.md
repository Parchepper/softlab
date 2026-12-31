# SoftLab for Blender

Paint soft-body motion onto a rigged character, preview it against the original animation, then bake several actions in one pass. SoftLab can start with the rig’s bone weights, so you can refine a body-part preset with a brush and reuse the painted regions across your character’s animations.

**[Download SoftLab 1.19.0 beta for Blender (.zip)](./downloads/SoftLab-1.19.0.zip?raw=true)** · Tested with Blender 5.3 · Includes Mica, a rigged robot with two animations

## New in 1.19.0 beta

**Batch baking** lets you select several animations, set a shared sample rate and override quality and looping for each clip. Each animation keeps its own preset blend curve.

- **Bake selected** checks each clip and runs the ready ones in order. Stop keeps completed results. Retry a failed clip without repeating the rest.
- **Needs bake** selects new, changed and unverified clips. Editing a blend curve affects that clip. Repainting a shared region can affect the whole set.
- **Apply Selected** adds the checked results to your original character in Blender. Review replacements before confirming. Switch actions to play their matching physics.
- **GLB file** exports one numbered GLB per baked animation. Save files individually or download a ZIP for sets up to 128 MiB.

## Try a batch with Mica

1. Keep the ZIP intact. In Blender, open **Edit → Preferences → Get Extensions**, open the top-right menu and choose **Install from Disk**. Select the ZIP and enable **SoftLab**.
2. In the 3D Viewport, press **N** and open the **SoftLab** tab. Choose **Mica** to launch the editor in a local browser tab.
3. Choose **Hop** and press **C** to compare the original on the left with the simulation on the right. Watch Mica’s belly as the robot lands.
4. Choose **Bake GLB → Batch**. Select **Wave** and **Hop**, keep **30 fps** and **Auto**, then choose **Blender** and **Bake selected**.
5. In Blender, choose a result under **Returned clips** and click **Import as New Copy**. The sample has no original scene object to update.

## Bake actions on your own character

Select an armature or skinned mesh. In the SoftLab sidebar, set **Motion** to **Actions** and choose **Send Selected Character**. SoftLab includes assigned and stashed actions. Choose **Timeline** instead to capture a blended NLA performance as one clip.

Paint your regions, adjust **Preset blend** during playback and use **Add key** to animate the blend for each clip. Bake your selection to Blender. In **Object Mode**, check the **New** and **Replace** labels under **Returned clips**, then choose **Apply Selected**. You can also use **Apply to Original** for a single result. Wait for **Regions synced** and save the .blend. Keep SoftLab enabled for automatic switching in the Action Editor.

For a GLB on disk, choose **Open GLB in SoftLab**. Use **Import as New Copy** to bring a baked result into Blender.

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

The [Blender add-on](./softlab/) includes the compiled editor and WebAssembly solver. See the [installation and baking guide](./downloads/README.md), [full user guide](./softlab/README.md) or [instructions to rebuild and test SoftLab 1.19.0](./softlab/source/README.md#rebuild).

[License](./LICENSE) · [Third-party notices](./softlab/app/THIRD_PARTY.txt)
