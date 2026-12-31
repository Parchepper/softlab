import { bakeBlend, bakePlan, bakeGLB, isPeriodic } from './bake.js';

const $ = (id) => document.getElementById(id);
export function bindBake(editor) {
  const dialog = $('bakeDialog'),
    motion = $('bakeMotion'),
    rate = $('bakeRate'),
    compression = $('bakeCompression'),
    hint = $('bakeModeHint'),
    loop = $('bakeLoop'),
    start = $('bakeStart'),
    cancel = $('bakeCancel'),
    info = $('bakeInfo'),
    progress = $('bakeProgress'),
    message = $('bakeMessage'),
    download = $('bakeDownload');
  const destination = $('bakeDestination'),
    toBlender = $('bakeToBlender'),
    toFile = $('bakeToFile');
  let send = false,
    posting = false;
  function setDestination(connected) {
    send = connected;
    toBlender.setAttribute('aria-pressed', String(send));
    toFile.setAttribute('aria-pressed', String(!send));
    $('bakeAction').textContent = send ? 'Bake for Blender' : 'Bake & export';
    dialog.querySelector('.bakeSummary').textContent = send
      ? editor.rig?.blenderLink?.canApply
        ? 'Bake one clip at a time. Blender keeps a result for each clip. Apply each one to save it on the rig.'
        : 'Send the GLB to Blender to import as a new copy. You can also download it here.'
      : 'Export a new GLB with animated blend shapes. The rig and original clips stay in the file.';
  }
  toBlender.onclick = () => {
    if (!send) {
      setDestination(true);
      update();
    }
  };
  toFile.onclick = () => {
    if (send) {
      setDestination(false);
      update();
    }
  };
  let controller = null,
    playing = false,
    url = null;
  const opts = () => ({
    motion: motion.value,
    fps: Number(rate.value),
    loop: loop.checked,
    compression: compression.value,
  });
  const clearDownload = () => {
    if (url) {
      const old = url;
      setTimeout(() => URL.revokeObjectURL(old), 30000);
    }
    url = null;
    download.hidden = true;
    download.removeAttribute('href');
    cancel.textContent = 'Cancel';
    start.hidden = false;
    progress.hidden = true;
  };
  const error = (reason) => {
    message.classList.add('error');
    message.textContent = reason;
    start.disabled = true;
  };
  function update(reset = false) {
    clearDownload();
    const r = editor.rig;
    const clip = r.clips[Number(motion.value.split('-')[1])];
    const { matchedEnds } = bakeBlend(r, motion.value);
    const periodic = matchedEnds && (motion.value === 'sway' || (clip && isPeriodic(clip)));
    loop.disabled = !periodic;
    if (reset || !periodic) loop.checked = !!periodic;
    $('bakeLoopHint').textContent = periodic
      ? 'Warm up the simulation and match the first and last shapes.'
      : !matchedEnds
        ? 'The blend ends at a different value. Match the start and end to allow looping.'
      : clip
        ? 'The first and last poses differ. This clip will play once.'
        : 'This motion plays once from rest.';
    message.classList.remove('error');
    start.disabled = false;
    info.textContent = hint.textContent = '';
    try {
      if (!$('enableRig').checked) throw Error('Turn on All physics in the Regions panel before baking.');
      const plan = bakePlan(r, opts());
      const regions = editor.regions.items.filter((a) => a.enabled && a.count).length;
      const auto = compression.value === 'auto';
      hint.textContent = plan.compressed
        ? (auto ? 'Auto chose compression. ' : '') +
          'Keep ' +
          plan.fps +
          ' fps with up to ' +
          plan.shapes +
          ' reusable shapes per mesh. ' +
          (compression.value === 'high'
            ? 'High detail uses more memory.'
            : 'High detail can capture more complex motion.')
        : (auto ? 'Auto chose exact baking. ' : '') +
          plan.shapes +
          ' new shapes per mesh, one per unique sample.';
      info.textContent = [
        plan.duration.toFixed(2) + ' s',
        plan.samples + ' samples',
        regions + ' region' + (regions === 1 ? '' : 's'),
        plan.blendTrack ? plan.blendTrack.keys.length + ' blend key' +
          (plan.blendTrack.keys.length === 1 ? '' : 's') + ' (' + plan.blendTrack.interpolation + ')' : 'Static settings',
      ].join(' · ');
      const mb = (plan.expanded * plan.shapes * 24) / 1e6;
      message.textContent =
        mb > 110
          ? 'Large bake. Expanded shapes may use about ' +
            Math.ceil(mb) +
            ' MB on import. ' +
            (plan.compressed ? 'Fewer affected meshes use less memory.' : 'Try Compressed.')
          : plan.kick
            ? 'Nudge starts on ' + editor.regions.current.name + '. All enabled regions are simulated.'
            : 'Bakes at normal speed and full mesh detail. Live mouse drags are excluded.';
    } catch (err) {
      error(err.message);
    }
  }
  $('bakeGlb').onclick = () => {
    if (!editor.rig || editor.baking) return;
    editor.presets.finishBlend();
    editor.view.finish();
    playing = editor.playing;
    editor.setPlaying(false);
    const r = editor.rig;
    motion.replaceChildren();
    r.clips.forEach((c, i) => motion.add(new Option(c.name || 'Animation ' + (i + 1), 'clip-' + i)));
    motion.add(new Option('Test sway', 'sway'));
    motion.add(new Option('Settle from rest', 'rest'));
    motion.add(new Option('Nudge from rest', 'nudge'));
    motion.value = r.motion === 'rest' && r.clips.length ? 'clip-0' : r.motion;
    $('bakeFile').textContent = r.fileName;
    rate.value = '30';
    compression.value = 'auto';
    destination.hidden = !r.blenderLink;
    setDestination(!!r.blenderLink?.online);
    update(true);
    dialog.showModal();
  };
  motion.onchange = () => update(true);
  loop.onchange = compression.onchange = rate.onchange = () => update();
  dialog.oncancel = (event) => {
    if (controller) {
      event.preventDefault();
      if (!posting) controller.abort();
    }
  };
  cancel.onclick = () => {
    if (controller) controller.abort();
    else dialog.close();
  };
  dialog.onclose = () => {
    clearDownload();
    editor.setPlaying(playing);
  };
  start.onclick = async () => {
    if (controller || start.disabled) return;
    controller = new AbortController();
    editor.baking = true;
    start.disabled =
      motion.disabled =
      compression.disabled =
      rate.disabled =
      toBlender.disabled =
      toFile.disabled =
        true;
    const previous = loop.disabled;
    loop.disabled = true;
    cancel.textContent = 'Stop';
    message.textContent = 'Preparing the character…';
    progress.value = 0;
    progress.hidden = false;
    try {
      await new Promise((resolve) => requestAnimationFrame(() => setTimeout(resolve, 0)));
      const { blob, clipName, plan } = await bakeGLB(editor.rig, {
        ...opts(),
        returnTime: editor.time,
        signal: controller.signal,
        onProgress: (value, stage) => {
          progress.value = value;
          message.textContent = stage + ' · ' + Math.round(value * 100) + '%';
        },
      });
      const stem = editor.rig.fileName.replace(/\.glb$/i, '');
      const suffix = editor.rig.clips.length > 1
        ? '-' + clipName.replace(/[^a-zA-Z0-9._-]+/g, '-').slice(0, 80)
        : '-Baked';
      const filename = stem + suffix + '.glb';
      if (plan.compressed) {
        const percent = plan.error * 100;
        info.textContent =
          plan.samples +
          ' samples at ' +
          plan.fps +
          ' fps · ' +
          plan.totalShapes +
          (plan.totalShapes === 1 ? ' new shape' : ' new shapes') +
          ' · ' +
          (percent < 0.01 ? '<0.01' : percent.toFixed(2)) +
          '% RMS error';
        hint.textContent =
          'RMS compares compressed and simulated displacements on the least accurate mesh.' +
          (percent > 5 && compression.value !== 'high' ? ' Try High detail for a closer match.' : '');
      }
      download.download = filename;
      download.href = url = URL.createObjectURL(blob);
      download.hidden = false;
      start.hidden = true;
      cancel.textContent = 'Done';
      progress.hidden = true;
      if (send) {
        download.textContent = 'Download GLB';
        message.textContent = 'Sending bake to Blender…';
        posting = true;
        cancel.disabled = true;
        try {
          await editor.rig.blenderLink.sync?.flush();
          await editor.rig.blenderLink.send(blob, Number(rate.value), plan.closed, plan.idx);
          const choice = editor.rig.blenderLink.canApply
            ? 'Apply to Original or Import as New Copy'
            : 'Import as New Copy';
          message.textContent = '“' + clipName + '” is ready. In Blender, choose SoftLab → ' + choice + '.';
        } catch (err) {
          message.classList.add('error');
          message.textContent = err.message + ' Download the GLB here to keep this bake.';
        }
      } else {
        download.textContent = 'Download again';
        message.textContent =
          'Ready · ' + (blob.size / 1e6).toFixed(1) + ' MB. Choose “' + clipName + '” in Blender or Godot.';
        download.click();
      }
    } catch (err) {
      if (err.name === 'AbortError') {
        message.textContent = 'Bake cancelled. Your regions are unchanged.';
        progress.hidden = true;
        cancel.textContent = 'Close';
      } else {
        progress.hidden = true;
        error(err.message || 'The GLB could not be baked.');
        cancel.textContent = 'Close';
      }
    } finally {
      posting = false;
      cancel.disabled = toBlender.disabled = toFile.disabled = false;
      controller = null;
      editor.baking = false;
      editor.view.pickKey = null;
      editor.view.dirty = true;
      loop.disabled = previous;
      start.disabled = motion.disabled = compression.disabled = rate.disabled = false;
    }
  };
}
