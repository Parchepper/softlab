# SoftLab for Blender

Paint soft-body motion onto a rigged character and compare it with the original animation. Bake several actions back to Blender or export them together in one GLB for Godot.

**[Download SoftLab 1.21.0 beta for Blender (.zip)](./downloads/SoftLab-1.21.0.zip?raw=true)** · Tested with Blender 5.3 · Includes Mica, a rigged robot with two animations

## New in 1.21.0 beta

**Export multiple baked animations in one GLB.** Select the clips you want in **Bake GLB → One GLB · Godot**. The file keeps one character, its rig, textures and all original clips. Each checked clip gets a second version ending in `_Baked`. Switch between them in Godot’s **AnimationPlayer** to compare the motion.

- Keep root motion, facial expressions and each clip’s animated physics. Switching to an original clip clears the added physics weights.
- Set a limit on new shapes per mesh and review the estimated memory use. **Auto** can share compressed shapes across animations to fit the budget.
- Save your selection and export settings in a `.softlab` project. Keep the exported GLB separately.

## Try it with Mica

1. In Blender, open **Edit → Preferences → Get Extensions**. Use the top-right menu to choose **Install from Disk**, select the downloaded ZIP intact and enable **SoftLab**.
2. In the 3D Viewport, press **N**, open **SoftLab** and choose **Mica**. The editor opens in a local browser tab.
3. Choose **Hop** and press **C**. Watch Mica’s belly on landing as you compare the original animation on the left with the simulation on the right.
4. Open **Bake GLB → One GLB · Godot**, check **Wave** and **Hop**, leave **30 fps** and **Auto** selected, then click **Export one GLB**.
5. Copy the downloaded GLB into your Godot project and open the imported scene. In **AnimationPlayer**, try **Hop_Baked** and **Wave_Baked**, then compare them with **Hop** and **Wave**.

To try both actions in Blender, choose **Bake GLB → Batch → Blender** and click **Bake selected**. In the sidebar, choose a result under **Returned clips** and click **Import as New Copy**.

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

The [Blender add-on](./softlab/) includes the compiled editor and WebAssembly solver. See the [installation and baking guide](./downloads/README.md), [full user guide](./softlab/README.md) or [instructions to rebuild and test SoftLab 1.21.0](./softlab/source/README.md#rebuild).

[License](./LICENSE) · [Third-party notices](./softlab/app/THIRD_PARTY.txt)
