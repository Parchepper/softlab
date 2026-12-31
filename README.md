# SoftLab for Blender

Add soft-body motion to rigged characters. Start with a body-part preset, let SoftLab paint from the rig’s bone weights, then refine the result with a brush. Save the regions with your character and reuse them across animations.

**[Download SoftLab 1.18.0 for Blender (.zip)](./downloads/SoftLab-1.18.0.zip?raw=true)** · Tested in Blender 5.3 · Includes Mica, a rigged robot with two animations

## New in 1.18

**Compare the same animation with and without physics.** The original plays on the left and the simulated character on the right. Both views share one camera and playhead, so you can pause on a landing and see exactly what moved.

| Control | Action |
| --- | --- |
| **C** | Open or close the side-by-side comparison. |
| Hold **O** | See the original at full width. Release to return. |
| **Space** | Pause or resume playback. |
| **Period (.)** | Step through the motion while paused. |
| Drag the divider | Resize the views. Double-click to centre it. |
| Drag on the left | Orbit both views together. |
| Edit on the right | Paint, smooth or test a region on the simulated character. |

The bake window now shows estimated and actual shape counts per mesh, file size and compression error when available. Blender asks before replacing an existing bake for the same clip.

## Try it in Blender

1. Keep the ZIP intact. In **Edit → Preferences → Get Extensions**, open the top-right menu and choose **Install from Disk**. Select the ZIP and enable **SoftLab**.
2. In the 3D Viewport, press **N** and open the **SoftLab** tab. Choose **Mica** to launch the editor in a local browser tab.
3. Select **Hop** and press **C**. Watch Mica’s belly as the robot lands. Try **Nudge** to make the motion easier to see.

## Work with your own character

Select a rig or skinned mesh and choose **Send Selected Character**. You can also open a GLB from disk. Use **Preset blend** to adjust the motion during playback. Choose **Add key** to animate it separately for each clip.

Choose **Bake GLB → Bake for Blender**. For a character sent from the scene, choose **Apply to Original** to add shape keys to the rigged mesh. **Import as New Copy** creates a separate character and also works for samples and GLB files.

[Installation and baking guide](./downloads/README.md) · [License](./LICENSE) · [Third-party notices](./softlab/app/THIRD_PARTY.txt)

## Source and documentation

The [Blender add-on](./softlab/) includes the compiled editor and WebAssembly solver. See the [user guide](./softlab/README.md) or [rebuild and test SoftLab 1.18.0](./softlab/source/README.md#rebuild).
