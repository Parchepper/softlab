import { trackSummary } from './export-check.js';
import { bakeBlend, bakePlan, bakeGLB, loopIssue } from './bake.js';
import { samplePlan, sampleText } from './bake-samples.js';
import { bindBatch } from './batch-dialog.js';
import { motionSpec } from './blend-keys.js';
import { clearFit,showFit,advice } from './fit-ui.js';
import { canApplyClip, inspectClips, makeJob } from './bake-queue.js';
import { remember } from './bake-history.js';

const $ = (id) => document.getElementById(id);
export function outputFile(r, name) {
  const suffix = r.clips.length > 1 ? '-' + name.replace(/[^a-zA-Z0-9._-]+/g, '-').slice(0, 80) : '-Baked';
  return r.fileName.replace(/\.glb$/i, '') + suffix + '.glb';
}

export function targetText(r, send, plan, name = plan.outputName) {
  if (!send) return outputFile(r, name) + ' · Use Save project to keep the character and paint editable.';
  const link = r.blenderLink;
  const staged = link.staged?.includes(plan.idx < 0 ? name : plan.idx)
    ? ' Sending again replaces the pending result for this clip.' : '';
  if (!link.canApply || link.detached) return (link.detached ? 'Scene changed. Resend the character or use ' : '') +
    'Import as New Copy · ' + name + '.' + staged;
  const clip = link.target?.clips[plan.idx];
  if (clip?.kind === 'AMBIGUOUS') return 'Multiple slots match. Use Import as New Copy or resend with Timeline.' + staged;
  const label = clip?.kind === 'ACTION' ? 'Action ' + clip.label + ' · Slot ' + clip.slot :
    (clip?.label || plan.sourceName);
  const existing = clip?.replacing || (plan.idx < 0 && link.target?.tests?.includes(plan.sourceName));
  return [link.target?.rig, label].filter(Boolean).join(' · ') +
    (existing ? ' · Existing bake at launch. Apply replaces it.' : ' · Confirm the target in Blender before applying.') + staged;
}

function showChecks(plan, size) {
  const result = size !== undefined;
  const meshes = plan.meshStats, body = $('bakeMeshes');
  const mb = meshes.reduce((n, m) => n + m.vertices * m.added * 24, 0) / 1e6;
  const total = meshes.reduce((n, m) => n + m.added, 0);
  $('bakeChecks').hidden = false;
  $('bakeTotals').textContent = (result ? 'Exported' : 'Estimate') + ' · ' + meshes.length +
    (meshes.length === 1 ? ' mesh · ' : ' meshes · ') + (result ? '+' : 'up to +') + total +
    (total === 1 ? ' shape · ' : ' shapes · ') +
    (result ? (size / 1e6).toFixed(2) + ' MB GLB' : Math.ceil(mb) + ' MB expanded');
  $('shapeHeader').textContent = result ? 'Added' : 'Max added';
  body.replaceChildren();
  for (const m of meshes) {
    const row = body.insertRow();
    const rms = m.error == null ? '—' : m.error < .0001 ? '<0.01%' : (m.error * 100).toFixed(2) + '%';
    for (const text of [m.name, m.old, m.added, rms]) row.insertCell().textContent = text;
  }
  $('bakeFootnote').textContent = plan.fps + ' fps · ' + plan.samples + ' samples · ' +
    Math.ceil(mb) + ' MB estimated for new shape positions and normals on import. ' +
    (plan.compressed ? 'RMS estimates motion error after compression.' : 'Exact samples use no compression.');
  if(result) {
    if(plan.sampleMode==='chunks') $('bakeFootnote').textContent+=' Motion fitted from temporary samples in one simulation pass.';
    if(plan.sampleMode==='replay') $('bakeFootnote').textContent+=' Motion fitted by replaying the simulation.';
    const reports=plan.sweep ? [plan.sweep] : [];
    if(reports.length) {
      const sum=k=>reports.reduce((n,s)=>n+s[k],0);
      $('bakeFootnote').textContent+=' Swept collisions found '+sum('crossings')+' vertex crossings over '+
        sum('ticks')+' solver ticks. '+sum('capped')+' at the push limit. Check fast motion at the export frame rate.';
    }
  }
  if(result && plan.fabric) {
    const f=plan.fabric;
    if(f.faces<f.original) $('bakeFootnote').textContent+=' Approximate fabric contacts used '+f.faces+' of '+f.original+' triangles.';
    if(f.extra) $('bakeFootnote').textContent+=' Extra passes ran on '+f.extra+' ticks, with local refinement on '+f.refined+'.';
    if(f.edges) $('bakeFootnote').textContent+=' Moving edges crossed on '+f.edges+' ticks.';
    if(f.guarded) $('bakeFootnote').textContent+=' Body clearance limited the fabric push on '+f.guarded+' ticks.';
    if(f.dragged) $('bakeFootnote').textContent+=' Fabric friction acted on '+f.dragged+' ticks.';
    $('bakeFootnote').textContent+=' Fabric contact in '+f.self+' solver ticks within parts and '+f.between+
      ' between garments. Peak push '+f.peak.toFixed(1)+' mm. '+f.blocked+' ticks blocked, '+f.capped+' at the limit.';
  }
  if (result && plan.contact) {
    const c=plan.contact;
    if(c.gripped) $('bakeFootnote').textContent+=' Skin friction acted on '+c.gripped+' samples.';
    $('bakeFootnote').textContent+=' Clothing moved in '+c.active+' samples. Peak push '+c.peak.toFixed(1)+
      ' mm. '+c.limited+' samples hit the cap, '+c.invalid+' had skipped checks. Inspect the exported fit.';
  }
  if(result) $('bakeFootnote').textContent+=' '+advice(plan);
}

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
  const batch = bindBatch(editor, () => send);
  let remembered = null, previewMotion, openedRig;
  editor.projectBake = {
    read() {
      return { single: dialog.open ? opts() : remembered,verifyClothing:$('verifyClothing').checked,...editor.batchPrefs.read() };
    },
    restore(state) {
      remembered = state?.single || null;
      $('verifyClothing').checked=!!state?.verifyClothing;
      previewMotion = editor.rig.motion;
      editor.batchPrefs.restore(state);
    },
  };
  function setDestination(connected) {
    send = connected;
    toBlender.setAttribute('aria-pressed', String(send));
    toFile.setAttribute('aria-pressed', String(!send));
    $('bakeAction').textContent = send ? 'Bake for Blender' : 'Bake & export';
    dialog.querySelector('.bakeSummary').textContent = send
      ? editor.rig?.blenderLink?.canApply
        ? 'Send a single clip to Blender. Choose Batch to bake multiple actions and apply them together.'
        : 'Send the GLB to Blender to import as a new copy. You can also download it here.'
      : 'Export a new GLB with animated blend shapes. The rig and original clips stay in the file.';
  }
  toBlender.onclick = () => {
    if (!send) {
      setDestination(true);
      update();
      batch.refresh();
    }
  };
  toFile.onclick = () => {
    if (send) {
      setDestination(false);
      update();
      batch.refresh();
    }
  };
  let controller = null,
    playing = false,
    url = null;
  const linearReturn = () => send && canApplyClip(editor.rig.blenderLink,
    motion.value.startsWith('clip-') ? Number(motion.value.slice(5)) : -1);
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
    const mismatch = clip && loopIssue(clip);
    const periodic = matchedEnds && (motion.value === 'sway' || (clip?.duration && !mismatch));
    loop.disabled = !periodic;
    if (reset || !periodic) loop.checked = !!periodic;
    $('bakeLoopHint').textContent = periodic
      ? 'Warm up the simulation and match the first and last shapes.'
      : !matchedEnds
        ? 'The blend ends at a different value. Match the start and end to allow looping.'
      : clip
        ? 'The first and last poses differ. Match the end keys on ' + (mismatch || 'the pose') + ' to loop.'
        : 'This motion plays once from rest.';
    message.classList.remove('error');
    start.disabled = false;
    info.textContent = hint.textContent = $('bakeTarget').textContent = '';
    $('bakeChecks').hidden = true;
    try {
      if (!$('enableRig').checked) throw Error('Turn on All physics in the Regions panel before baking.');
      const plan = bakePlan(r, { ...opts(), linearReturn: linearReturn() });
      $('bakeTarget').textContent = targetText(r, send, plan);
      showChecks(plan);
      const regions = plan.regionCount;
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
        sampleText(samplePlan(plan)),
        ...((regions || !r.regions.surface) ? [regions + ' region' + (regions === 1 ? '' : 's')] : []),
        ...(plan.garmentMuted ? ['Clothing muted'] : plan.garmentCount ?
          [plan.garmentCount+' fabric part'+(plan.garmentCount===1?'':'s'),plan.garmentOverride?'Clothing override':'Shared clothing'] : []),
        ...(r.regions.profiles.entries.size ? [r.regions.profiles.forId(motionSpec(r, motion.value)?.id)
          ? 'Animation override' : 'Character defaults'] : []),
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
            : 'Bakes all vertices at normal speed using this clip’s collision detail. Live mouse drags are excluded.';
      const surface=r.regions.clothingFor(motion.value);
      if(surface && !surface.muted) {
        const f=surface.contact?.fabric;
        if(f?.mode==='detect' || surface.contact?.mode==='detect') message.textContent+=' Detect only reports contact without correcting it.';
        if(f?.mode==='correct' && (f.self || f.between) && f.detail) message.textContent+=' '+(f.detail==='fast'?'Fast':'Balanced')+' can miss folds. Enable Check baked clothing to inspect the exported mesh.';
      }
    } catch (err) {
      error(err.message);
    }
  }
  $('bakeGlb').onclick = () => {
    if (!editor.rig || editor.baking) return;
    editor.clothing.stop();
    $('fitChecks').hidden=!editor.regions.surfaceStats;
    clearFit();
    editor.presets.finishBlend();
    editor.view.finish();
    playing = editor.playing;
    editor.setPlaying(false);
    const r = editor.rig;
    motion.replaceChildren();
    const labels = new Map([...$('rigMotion').options].map(o => [o.value, o.text]));
    r.clips.forEach((c, i) => motion.add(new Option(labels.get('clip-' + i) || c.name || 'Animation ' + (i + 1), 'clip-' + i)));
    motion.add(new Option('Test sway', 'sway'));
    motion.add(new Option('Settle from rest', 'rest'));
    motion.add(new Option('Nudge from rest', 'nudge'));
    openedRig = r;
    const useMotion = remembered && previewMotion === r.motion;
    motion.value = useMotion ? remembered.motion : r.motion === 'rest' && r.clips.length ? 'clip-0' : r.motion;
    $('bakeFile').textContent = r.fileName;
    rate.value = String(remembered?.fps || 30);
    compression.value = remembered?.compression || 'auto';
    destination.hidden = !r.blenderLink;
    setDestination(!!r.blenderLink?.online);
    update(true);
    if (useMotion && !loop.disabled) {
      loop.checked = remembered.loop;
      update();
    }
    batch.open();
    dialog.showModal();
  };
  motion.onchange = () => update(true);
  loop.onchange = compression.onchange = rate.onchange = () => update();
  dialog.oncancel = (event) => {
    if (batch.stop()) return event.preventDefault();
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
    if (editor.rig !== openedRig) return;
    remembered = opts();
    previewMotion = editor.rig.motion;
    batch.close();
    clearDownload();
    editor.playback.resume();
    editor.setPlaying(playing);
    editor.projects?.edited();
  };
  start.onclick = async () => {
    if (controller || start.disabled) return;
    controller = new AbortController();
    $('combinedTab').disabled = $('batchTab').disabled = $('singleTab').disabled = true;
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
    clearFit();
    $('verifyClothing').disabled=true;
    progress.value = 0;
    progress.hidden = false;
    try {
      await new Promise((resolve) => requestAnimationFrame(() => setTimeout(resolve, 0)));
      const direct = linearReturn();
      const { blob, clipName, plan } = await bakeGLB(editor.rig, {
        ...opts(),
        linearReturn: direct,
        verifyClothing:$('verifyClothing').checked,
        returnTime: editor.time,
        signal: controller.signal,
        onProgress: (value, stage) => {
          progress.value = value;
          message.textContent = stage + ' · ' + Math.round(value * 100) + '%';
        },
      });
      const filename = outputFile(editor.rig, clipName);
      showChecks(plan, blob.size);
      $('bakeFootnote').textContent+=' '+trackSummary(plan.trackCheck);
      if(!send) $('bakeFootnote').textContent+=' If small shape movements disappear in Godot, try reimporting with AnimationPlayer’s optimizer disabled.';
      showFit(plan.fit);
      function completed(reference) {
        if(plan.idx<0) return;
        // Use the same recipe and eligibility as the queue. History is
        // optional for unlinked actions and clips outside the batch limits.
        try {
          const info=inspectClips(editor.rig,true),clip=info.clips[plan.idx];
          const job=makeJob(editor.rig,info,clip,plan.fps,compression.value,plan.closed,direct);
          remember(editor.regions,{id:job.id,recipe:job.recipe,loop:job.closed,fps:plan.fps,
            quality:compression.value,result:reference || job.filename});
        } catch { /* The GLB still belongs to the user. */ }
      }
      $('bakeTarget').textContent = targetText(editor.rig, send, plan, clipName);
      hint.textContent = 'Exact · ' + plan.shapes + ' new shapes per mesh.';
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
          const receipt = await editor.rig.blenderLink.send(blob, Number(rate.value), plan.closed, plan.idx);
          const link = editor.rig.blenderLink;
          completed(receipt.id);
          if (plan.idx >= 0) link.receipts = { ...link.receipts, [plan.idx]: receipt.id };
          link.staged = [...new Set([...(link.staged || []), plan.idx < 0 ? clipName : plan.idx])];
          const choice = canApplyClip(link, plan.idx)
            ? 'Apply to Original or Import as New Copy'
            : 'Import as New Copy';
          message.textContent = '“' + clipName + '” is ready. In Blender, choose SoftLab → ' + choice + '.';
        } catch (err) {
          editor.lastError = 'SEND';
          message.classList.add('error');
          message.textContent = err.message + ' Download the GLB here to keep this bake.';
        }
      } else {
        download.textContent = 'Download again';
        message.textContent =
          'Ready · ' + (blob.size / 1e6).toFixed(1) + ' MB. Choose “' + clipName + '” in Blender or Godot.';
        download.click();
        completed(/^[a-zA-Z0-9_.-]{1,200}$/.test(filename)?filename:null);
      }
    } catch (err) {
      if (err.name === 'AbortError') {
        message.textContent = 'Bake cancelled. Your regions are unchanged.';
        progress.hidden = true;
        cancel.textContent = 'Close';
      } else {
        progress.hidden = true;
        editor.lastError = 'BAKE';
        error(err.message || 'The GLB could not be baked.');
        cancel.textContent = 'Close';
      }
    } finally {
      posting = false;
      $('combinedTab').disabled = $('batchTab').disabled = $('singleTab').disabled = false;
      $('verifyClothing').disabled=false;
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
