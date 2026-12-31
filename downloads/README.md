# SoftLab 1.18.0 for Blender

**[Download the Blender add-on (.zip)](./SoftLab-1.18.0.zip?raw=true)**

Tested in Blender 5.3. The ZIP includes the editor, physics solver, Mica sample, source code and user guide.

## Install or update

1. Leave the ZIP intact. Open **Edit → Preferences → Get Extensions** in Blender.
2. Open the top-right menu, choose **Install from Disk** and select the ZIP. Confirm that **SoftLab** is enabled in **Add-ons**.
3. In the 3D Viewport, press **N** and open the **SoftLab** tab.

## Compare your first animation

Choose **Mica** under **Try a sample**. In the local browser editor, choose **Hop** and press **C**. The left side shows the original animation. Watch the belly on the right as Mica lands.

Press **Space** in the viewport to pause, then press the **period key** to step through the motion. Drag the divider to resize the views or double-click it to centre them. Hold **O** for a full-width look at the original. If playback slows down, try **Fast** preview. Baking still uses the full mesh.

## Bake back to Blender

1. Choose **Bake GLB**. Select a clip and expand **Estimate** to check the shape count for each mesh. For longer clips, try **Auto** or **Compressed** at 30 fps.
2. Choose **Blender → Bake for Blender**. When the bake finishes, expand **Exported** to review the actual counts and file size.
3. Return to the SoftLab sidebar in Blender. For Mica or a GLB opened from disk, choose **Import as New Copy**. For a character sent from your scene, check the rig, action and slot before choosing **Apply to Original**. Blender asks before replacing the same clip’s bake.

## Animate the blend

Choose a clip and link your regions to presets. Set **Preset blend** and click **Add key**. Move to another time, adjust the slider and add a second key. Choose **Linear**, **Smooth** or **Hold** interpolation. Each clip keeps its own curve. Save the Blender scene after the regions sync to keep your edits.

## Get help

Open **Guide → Support report** in the editor. Review the text and click **Copy report** to share timing, renderer and error details without including your model, file path or session link.

[Back to SoftLab](../README.md) · [License](../LICENSE) · [Third-party notices](../softlab/app/THIRD_PARTY.txt)
