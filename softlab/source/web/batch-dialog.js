import { trackSummary } from './export-check.js';
import { canApplyClip, inspectClips, makeJob, runBatch, batchName, statusOf } from './bake-queue.js';
import { sampleText } from './bake-samples.js';
import { canZip, zipBakes, ZIP_LIMIT } from './bake-zip.js';
import { bakeCombined, combinedDefaults, combinedEstimate, combinedName } from './combined.js';
import { clearFit,showFit,advice } from './fit-ui.js';

const $ = id => document.getElementById(id);
const mb = bytes => (bytes / 1e6).toFixed(1) + ' MB';
const modes = { auto: 'Auto', compressed: 'Compressed', high: 'High detail', exact: 'Exact' };
function element(tag, cls, text = '') {
  const el = document.createElement(tag);
  el.className = cls;
  el.textContent = text;
  return el;
}
function save(blob, filename) {
  const a = document.createElement('a');
  a.download = filename;
  a.href = URL.createObjectURL(blob);
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 15000);
}

export function bindBatch(editor, sending) {
  const panel = $('batchPanel'), dialog = $('bakeDialog'), list = $('batchList');
  const rate = $('batchRate'), quality = $('batchQuality'), start = $('batchStart');
  const status = $('batchStatus'), progress = $('batchProgress'), close = $('batchClose');
  const retry = $('batchRetry'), resume = $('batchResume'), zip = $('batchZip');
  const cap = $('combinedCap'), tolerance = $('combinedError'), combinedSave = $('combinedSave');
  let combined = false, lastResult = null, savedCap = combinedDefaults.cap;
  const settings = () => ({ cap: savedCap, error: +tolerance.value });
  const selection = () => rows.filter(row => row.pick.checked);
  const signature = jobs => JSON.stringify([settings(), jobs.map(j => [j.index, j.recipe])]);
  let rows = [], info, controller, packing, staged, lastTab = false;
  const outputs = new Map(), prefs = new Map(), failuresByClip = new Map();
  const files = () => [...outputs.values()].filter(o => o.blob);
  const busy = () => !!(controller || packing);
  const stagedLimit = (globalThis.navigator?.deviceMemory || 8) <= 4 ? ZIP_LIMIT / 2 : ZIP_LIMIT;

  editor.resetBakePrefs = () => {
    prefs.clear();
    failuresByClip.clear();
    rate.value = '30';
    quality.value = 'auto';
    combined = false;
    savedCap = combinedDefaults.cap;
    cap.value = String(savedCap);
    tolerance.value = String(combinedDefaults.error);
  };
  editor.releaseBakes = () => {
    outputs.clear();
    lastResult = null;
    $('combinedResult').hidden = true;
    $('combinedNames').replaceChildren();
    editor.resetBakePrefs();
    rows = [];
    info = null;
    lastTab = false;
    list.replaceChildren();
  };
  for (const option of $('bakeRate').options) rate.add(option.cloneNode(true));
  rate.value = '30';
  const fillModes = el => {
    for (const [value, label] of Object.entries(modes)) el.add(new Option(label, value));
  };
  fillModes(quality);
  editor.batchPrefs = {
    read() {
      return {
        batchTab: lastTab,
        batch: {
          fps: +rate.value, quality: quality.value,
          ...((combined || savedCap !== combinedDefaults.cap || +tolerance.value !== combinedDefaults.error)
            && { combined: { selected: combined, ...settings() } }),
          rows: prefs.size ? editor.rig.clips.map((_, i) => ({ ...prefs.get(i) })) : [],
        },
      };
    },
    restore(data) {
      editor.resetBakePrefs();
      lastTab = !!data?.batchTab;
      if (!data) return;
      if (data.batch.combined) {
        const prefs = data.batch.combined;
        combined = prefs.selected && lastTab;
        savedCap = prefs.cap;
        cap.value = String(savedCap);
        tolerance.value = String(prefs.error);
      }
      rate.value = String(data.batch.fps);
      quality.value = data.batch.quality;
      data.batch.rows.forEach((row, i) => prefs.set(i, { ...row }));
    },
  };

  function drawOutput(row) {
    const out = outputs.get(row.index);
    row.result.replaceChildren();
    row.result.hidden = combined || !out;
    if (!out) return;
    const job = out.job;
    const name = out.receipt ? out.name : job.filename;
    const detail = [name, job.options.fps + ' fps', job.compressed ? 'Compressed' : 'Exact',
      job.closed ? 'Loop' : 'Once', out.shapes + ' shapes', mb(out.size)];
    if (out.fabric) detail.push('Fabric ticks · '+out.fabric.self+' self, '+out.fabric.between+' between, '+out.fabric.blocked+' blocked, '+out.fabric.capped+' limited, '+out.fabric.dragged+' with friction'+(out.fabric.faces<out.fabric.original?' · '+out.fabric.detail+' proxy':''));
    if(out.fabric?.edges) detail.push(out.fabric.edges+' ticks with moving edge crossings');
    if(advice(out)) detail.push(advice(out));
    if (out.sweep) detail.push(out.sweep.crossings+' swept crossings, '+out.sweep.capped+' limited');
    if (out.rms != null) detail.push((out.rms * 100).toFixed(2) + '% RMS');
    const label = element('span', '', detail.join(' · '));
    row.result.append(label);
    if (out.blob) {
      const download = element('button', 'secondary', out.saved ? 'Save again' : 'Save GLB');
      download.type = 'button';
      download.setAttribute('aria-label', 'Save GLB ' + job.filename);
      download.onclick = () => {
        save(out.blob, job.filename);
        out.saved = true;
        download.textContent = 'Save again';
        showFiles();
      };
      row.result.append(download);
    } else {
      row.result.append(element('strong', '', out.receipt ? 'Sent' : 'Released'));
    }
  }
  function showFiles() {
    const available = files(), total = available.reduce((n, o) => n + o.size, 0);
    const small = canZip(available);
    $('batchSaves').hidden = combined || available.length === 0;
    zip.hidden = available.length < 2 || !small;
    zip.disabled = !!packing || (!!controller && !staged);
    zip.textContent = packing ? 'Packing…' : 'Download ZIP (' + available.length + ')';
    $('batchSize').textContent = mb(total) + (small ? ' · All available GLBs' : ' · Save each GLB separately');
    resume.hidden = !staged;
    resume.disabled = !!packing || available.some(o => !o.saved);
  }
  function budget(blocked) {
    const picked = selection(), jobs = picked.map(row => row.job);
    const estimate = $('batchEstimate');
    $('combinedBudget').hidden = true;
    start.textContent = 'Export one GLB (' + picked.length + ')';
    start.disabled = true;
    const current = lastResult && !blocked && lastResult.key === signature(jobs);
    if (lastResult) {
      $('combinedResult').dataset.old = String(!current);
      $('combinedSize').textContent = (current ? 'Exported' : 'Previous export') + ' · ' +
        lastResult.filename + ' · ' + mb(lastResult.blob.size);
    }
    if (!picked.length) { estimate.textContent = 'Select the source animations to bake.'; return; }
    try {
      if (blocked) throw Error('Fix or uncheck the blocked clips. This file needs every selected clip.');
      if (!cap.validity.valid || !cap.value) throw Error('Choose 1–512 new shapes per mesh.');
      const plan = combinedEstimate(editor.rig, jobs, settings(), info.geometry);
      const limit = plan.limit < savedCap ? ' Memory limits the cap to ' + plan.limit + '.' : '';
      estimate.textContent = plan.samples.toLocaleString() + ' samples · ' + plan.originalClips +
        ' original + ' + picked.length + ' baked · ' + (plan.fit ? 'Shared compression needed.' :
        plan.separate > plan.limit ? 'May retry with shared compression.' : 'Separate shape ranges.') + limit +
        ' Estimated ' + plan.recording.passes + (plan.recording.passes===1 ? ' simulation pass' : ' simulation passes') +
        (plan.recording.storage ? ' · ' + mb(plan.recording.storage) + ' peak sample cache' : '') + '.';
      $('combinedTotals').textContent = 'Estimate · up to +' + plan.ceiling + ' shapes/mesh · ' +
        mb(plan.expanded) + ' expanded · ' + plan.tracks.toLocaleString() + ' shape tracks';
      $('combinedMeshes').replaceChildren(...plan.meshStats.map(m => element('div', '',
        m.name + ' · ' + m.old + ' existing + up to ' + m.added + ' physics · ' +
        mb(m.added * m.vertices * 24))));
      $('combinedBudget').hidden = false;
      start.disabled = false;
    } catch (e) {
      estimate.dataset.error = 'true';
      estimate.textContent = e.message + ' Use Batch for individual files.';
    }
  }
  function refresh() {
    if (panel.hidden || !info || busy()) return;
    const r = editor.rig, link = r.blenderLink;
    let count = 0, blocked = 0, samples = 0, expanded = 0, failures = 0, pending = 0;
    $('batchEstimate').dataset.error = 'false';
    $('combinedResult').hidden = !combined || !lastResult;
    $('batchIntro').textContent = combined
      ? 'Download ' + combinedName(r.fileName) + ' with one rig, all source clips and a _Baked version of each checked clip. Play the baked clips in Godot’s AnimationPlayer.'
      : sending()
      ? link?.canApply && !link.detached
        ? 'Each clip goes to the Blender sidebar. Review the targets there before choosing Apply Selected.'
        : 'Each clip goes to the Blender sidebar. Choose a result there to import as a new copy.'
      : 'Bake one GLB per clip. Save each result or download a ZIP of all available files up to 128 MiB.';
    for (const row of rows) {
      const { clip, pick, mode, loop, index, detail, state, error } = row;
      const setting = mode.value || quality.value;
      prefs.set(index, { checked: pick.checked, mode: mode.value, loop: loop.checked });
      const record = r.regions.bakeRecords.find(rec => rec.id === clip.id);
      const meta = [clip.duration.toFixed(2) + ' s'];
      if (clip.overridden) meta.push('Override');
      if (clip.clothing) meta.push(clip.clothing);
      if (!clip.activeRegions && !clip.clothing) meta.push('No active regions');
      row.job = null;
      let problem = '';
      try {
        row.job = makeJob(r, info, clip, Number(rate.value), setting, loop.checked, !combined && sending() && canApplyClip(link, index));
        const job = row.job;
        meta.push(job.samples + ' samples', job.compressed ? 'Compressed' : 'Exact');
        if (!combined) meta.push(sampleText(job.recording));
        if (clip.keys) meta.push(clip.keys + ' blend keys');
      } catch (e) { problem = e.message; }
      if (clip.mismatch) meta.push('Once');
      if (clip.unassigned) meta.push('Unassigned older blend keys');
      if (!combined && sending() && clip.dest) {
        if (clip.dest.kind === 'AMBIGUOUS') meta.push('Import copy only');
        else if (clip.dest.kind === 'ACTION') meta.push('Slot ' + clip.dest.slot);
        if (clip.dest.replacing) meta.push('Existing bake');
      }
      if (!combined && sending() && link?.staged?.includes(index)) meta.push('Pending in Blender');
      row.current = statusOf(clip, row.job, record, outputs.get(index), link);
      const included = row.job && lastResult?.recipes.get(index) === row.job.recipe;
      if (combined) row.current = included ? 'Exported' : 'Ready';
      row.result.hidden = combined || !outputs.has(index);
      state.textContent = problem ? 'Blocked' : !combined && row.failure ? 'Failed' : row.current;
      state.dataset.kind = problem || (!combined && row.failure) ? 'blocked' :
        ['Current','Exported'].includes(row.current) ? 'ok' : '';
      state.title = row.current === 'Needs review' ?
        'The source or previous output could not be verified. Check this clip before baking.' : '';
      detail.textContent = meta.join(' · ');
      error.textContent = problem || (!combined && row.failure) || '';
      row.retry.hidden = combined || !row.failure || !row.job;
      if (row.failure && row.job) failures++;
      if (!pick.checked) continue;
      count++;
      if (problem) { blocked++; continue; }
      if (sending() && link?.staged?.includes(index)) pending++;
      samples += row.job.samples;
      expanded += row.job.expanded;
    }
    $('batchCount').textContent = count + ' of ' + rows.length + ' selected';
    const ready = count - blocked;
    $('batchEstimate').textContent = (ready ? ready + ' ready · ' + samples.toLocaleString() +
      ' samples · Up to ' + mb(expanded) + ' expanded shapes on import.' : 'Select at least one ready clip.') +
      (blocked ? ' Skipping ' + blocked + ' blocked.' : '') +
      (pending ? ' Sending replaces ' + pending + ' pending result(s).' : '');
    start.disabled = !ready;
    start.textContent = 'Bake selected (' + ready + ')';
    retry.hidden = combined || !failures;
    retry.textContent = 'Retry failed (' + failures + ')';
    if (combined) budget(blocked);
    showFiles();
  }

  function changed() {
    status.textContent = '';
    status.dataset.error = 'false';
    progress.hidden = true;
    refresh();
  }
  function build() {
    const r = editor.rig;
    info = inspectClips(r, $('enableRig').checked);
    const saved = info.clips.filter(c => c.previous);
    if (!prefs.size && saved.length) {
      rate.value = String(saved[0].previous.fps);
      quality.value = saved[0].previous.quality;
    }
    rows = info.clips.map(clip => {
      const index = clip.index, pref = prefs.get(index), previous = clip.previous;
      const el = element('div', 'batchRow');
      const left = element('label', 'batchSource');
      const pick = element('input', 'batchPick');
      pick.type = 'checkbox';
      pick.checked = pref?.checked ?? true;
      const stack = element('span', 'batchTitle');
      const name = element('strong', '', (index + 1) + ' · ' + clip.label);
      name.title = clip.label;
      const detail = element('span', 'batchDetail');
      stack.append(name, detail);
      left.append(pick, stack);
      const controls = element('div', 'batchOptions');
      const state = element('span', 'batchState');
      const loopLabel = element('label', 'batchLoop');
      const loop = element('input', '');
      loop.type = 'checkbox';
      loop.disabled = !!clip.mismatch;
      loop.checked = !loop.disabled && (pref?.loop ?? previous?.loop ?? true);
      loop.setAttribute('aria-label', 'Loop ' + name.textContent);
      loopLabel.title = clip.mismatch ? 'Loop unavailable · ' + clip.mismatch : 'Seamless loop';
      loopLabel.append(loop, 'Loop');
      const mode = element('select', 'batchMode');
      mode.setAttribute('aria-label', 'Quality for ' + name.textContent);
      mode.add(new Option('Default', ''));
      fillModes(mode);
      mode.value = pref?.mode ?? (previous && previous.quality !== quality.value ? previous.quality : '');
      for (const control of [pick, loop, mode]) control.onchange = changed;
      const result = element('div', 'batchResult');
      const error = element('div', 'batchError');
      const again = element('button', 'secondary', 'Retry');
      again.type = 'button';
      again.hidden = true;
      controls.append(state, loopLabel, mode);
      el.append(left, controls, error, again, result);
      const row = { index, el, clip, pick, mode, loop, result, detail, error, state, retry: again,
        failure: failuresByClip.get(index) };
      again.onclick = () => run([row]);
      drawOutput(row);
      return row;
    });
    list.replaceChildren(...rows.map(row => row.el));
  }
  function tab(batch, one = false) {
    if (busy()) return;
    lastTab = batch;
    combined = batch && one;
    status.textContent = '';
    status.dataset.error = 'false';
    $('bakeDestination').hidden = combined || !editor.rig.blenderLink;
    $('combinedOptions').hidden = !combined;
    $('combinedBudget').hidden = true;
    $('batchChanged').hidden = combined;
    dialog.classList.toggle('combinedOpen', combined);
    dialog.classList.toggle('batchOpen', batch);
    $('singleTab').setAttribute('aria-pressed', String(!batch));
    $('batchTab').setAttribute('aria-pressed', String(batch && !combined));
    $('combinedTab').setAttribute('aria-pressed', String(combined));
    $('singleBake').hidden = dialog.querySelector('.bakeSummary').hidden = batch;
    panel.hidden = !batch;
    if (batch && !info) build();
    refresh();
  }
  function lock() {
    const running = busy();
    $('verifyClothing').disabled=running;
    $('combinedTab').disabled = combinedSave.disabled = cap.disabled = tolerance.disabled = running;
    for (const id of ['bakeToFile','bakeToBlender','singleTab','batchTab','batchAll','batchNone','batchChanged'])
      $(id).disabled = running;
    for (const row of rows) {
      row.pick.disabled = row.mode.disabled = row.retry.disabled = running;
      row.loop.disabled = running || !!row.clip.mismatch;
    }
    rate.disabled = quality.disabled = running;
    retry.disabled = running;
    start.hidden = running;
    close.textContent = running ? 'Stop' : 'Close';
    progress.hidden = !running;
    editor.baking = running;
    showFiles();
  }
  function stop() {
    if (!busy()) return false;
    if (packing) {
      packing.abort();
      return true;
    }
    controller?.abort();
    status.textContent = combined ? 'Cancelling the combined file…' : 'Stopping… Completed results stay available.';
    staged?.();
    return true;
  }
  async function before(job) {
    const active = files();
    const size = active.reduce((n, o) => n + o.size, 0);
    if (!size || size + editor.rig.source.byteLength <= stagedLimit) return;
    await new Promise(resolve => {
      staged = resolve;
      status.textContent = 'Paused before “' + job.label + '” to free memory. Save every available GLB, then choose Saved · Continue to release these files.';
      showFiles();
    });
    staged = null;
    showFiles();
  }
  resume.onclick = () => {
    if (!staged || resume.disabled) return;
    for (const o of files()) {
      o.blob = null;
      drawOutput(rows[o.job.index]);
    }
    staged();
  };
  async function run(selected) {
    if (busy()) return;
    refresh();
    const jobs = selected.filter(row => row.job).map(row => row.job);
    if (!jobs.length) return;
    const send = sending();
    controller = new AbortController();
    for (const job of jobs) {
      const row = rows[job.index];
      row.state.dataset.kind = row.error.textContent = '';
      row.state.textContent = 'Queued';
      row.retry.hidden = true;
    }
    progress.value = 0;
    status.textContent = 'Preparing ' + jobs.length + ' clips…';
    clearFit();
    lock();
    try {
      const totals = await runBatch(editor.rig, jobs, {
        verifyClothing:$('verifyClothing').checked,
        send, signal: controller.signal, returnTime: editor.time, before,
        event({ job, number, type, result, value, stage, message }) {
          const row = rows[job.index];
          if (type === 'progress') {
            row.state.textContent = Math.round(value * 100) + '%';
            progress.value = (number + value) / jobs.length;
            status.textContent = (number + 1) + ' / ' + jobs.length + ' · ' + job.label + ' · ' + stage +
              ' · ' + row.state.textContent;
            return;
          }
          if (result) {
            showFit(result.fit);
            outputs.set(row.index, result);
            drawOutput(row);
            showFiles();
          }
          row.state.textContent = type === 'done' ? 'Complete' : 'Failed';
          row.state.dataset.kind = type === 'done' ? 'ok' : 'blocked';
          // Queuing a retry does not resolve a failed job. Keep it available
          // if the batch stops before this clip has produced a new result.
          if (type === 'done') {
            row.failure = null;
            failuresByClip.delete(job.index);
          }
          if (message) {
            row.error.textContent = row.failure = message;
            failuresByClip.set(job.index, message);
            editor.lastError = result?.failed ? 'SEND' : 'BAKE';
          }
        },
      });
      status.textContent = totals.done + ' completed · ' + totals.failed + ' failed · ' + totals.stopped + ' stopped.' +
        (totals.done && send ? ' Review returned clips in Blender.' : '') +
        (files().length ? ' Save your GLBs before changing characters or closing the page.' : '');
    } catch (e) {
      status.textContent = e.message || 'Batch stopped. Save the completed GLBs.';
    } finally {
      controller = null;
      staged = null;
      lock();
      editor.view.pickKey = null;
      editor.view.dirty = true;
      refresh();
    }
  }

  function showCombined(result) {
    const { clips, meshStats, expanded, worst } = result;
    $('combinedStats').textContent = clips.length + ' baked · ' + result.originalClips + ' original · ' +
      (result.shared ? 'Shared compression' : 'Separate ranges') + ' · ' + mb(expanded) +
      ' expanded · ' + result.tracks.toLocaleString() + ' shape tracks · ' +
      (worst.error ? 'Largest RMS error ' + (100 * worst.error).toFixed(2) + '% on ' + worst.name + ' / ' + worst.mesh : 'No compression error');
    $('combinedNames').replaceChildren(...clips.map(c => element('div', '',
      c.name + ' · ' + c.fps + ' fps · ' + c.samples + ' samples · ' + (c.closed ? 'Loop' : 'Once')+
      (c.fabric?' · Fabric ticks · '+c.fabric.self+' self, '+c.fabric.between+' between, '+c.fabric.blocked+' blocked, '+c.fabric.capped+' limited, '+c.fabric.dragged+' with friction'+(c.fabric.faces<c.fabric.original?' · '+c.fabric.detail+' proxy':''):'')+
      (c.fabric?.edges?' · Edge crossings on '+c.fabric.edges+' ticks':'')+
      (c.sweep?' · '+c.sweep.crossings+' swept crossings, '+c.sweep.capped+' limited':'')+(advice(c)?' · '+advice(c):''))),
      ...meshStats.map(m => element('div', '', m.name + ' · ' + m.old + ' existing + ' + m.added + ' physics')));
  }
  async function runCombined() {
    if (busy()) return;
    refresh();
    if (start.disabled) return;
    const jobs = selection().map(row => row.job);
    controller = new AbortController();
    lock();
    progress.value = 0;
    status.dataset.error = 'false';
    status.textContent = 'Preparing the selected clips…';
    clearFit();
    try {
      const result = await bakeCombined(editor.rig, jobs, {
        verifyClothing:$('verifyClothing').checked,
        ...settings(), signal: controller.signal, returnTime: editor.time,
        onProgress(value, stage) {
          progress.value = value;
          status.textContent = stage + ' · ' + Math.round(value * 100) + '%';
        },
      });
      lastResult = { ...result, key: signature(jobs), recipes: new Map(jobs.map(j => [j.index, j.recipe])) };
      showCombined(lastResult);
      showFit(result.fit);
      save(result.blob, result.filename);
      status.textContent = trackSummary(result.trackCheck)+' In Godot, play ' + result.clips[0].name + ' in AnimationPlayer.';
    } catch (e) {
      const stopped = e.name === 'AbortError';
      status.dataset.error = String(!stopped);
      if (!stopped) editor.lastError = 'BAKE';
      status.textContent = stopped ? 'Export cancelled. No partial file was saved.' :
        e.message + ' Choose Batch to export separate files.';
    } finally {
      controller = null;
      lock();
      editor.view.pickKey = null;
      editor.view.dirty = true;
      refresh();
    }
  }
  combinedSave.onclick = () => { if (lastResult) save(lastResult.blob, lastResult.filename); };
  cap.oninput = () => {
    if (cap.validity.valid && cap.value) savedCap = +cap.value;
    changed();
  };
  cap.onchange = () => { cap.value = String(savedCap); changed(); };
  tolerance.onchange = changed;
  zip.onclick = async () => {
    if (zip.disabled || packing) return;
    const available = files(), previous = progress.value, message = status.textContent;
    packing = new AbortController();
    lock();
    status.textContent = 'Packing GLBs…';
    try {
      const archive = await zipBakes(available, packing.signal, value => { progress.value = value; });
      save(archive, batchName(editor.rig.fileName));
      for (const file of available) file.saved = true;
      status.textContent = message;
    } catch (e) {
      status.textContent = staged ? message : e.name === 'AbortError' ? 'ZIP cancelled. GLBs are still available.' :
        'Could not create the ZIP. Save each GLB separately.';
    } finally {
      progress.value = previous;
      packing = null;
      lock();
      refresh();
    }
  };
  $('singleTab').onclick = () => tab(false);
  $('batchTab').onclick = () => tab(true);
  $('combinedTab').onclick = () => tab(true, true);
  for (const id of ['batchAll', 'batchNone', 'batchChanged']) $(id).onclick = () => {
    for (const row of rows) row.pick.checked = id === 'batchAll' || (id === 'batchChanged' && row.current !== 'Current');
    changed();
  };
  rate.onchange = quality.onchange = changed;
  start.onclick = () => combined ? runCombined() : run(selection());
  retry.onclick = () => run(rows.filter(row => row.failure));
  close.onclick = () => { if (!stop()) dialog.close(); };
  return {
    refresh, stop,
    open() {
      const count = editor.rig.clips.length;
      $('bakeTabs').hidden = !count;
      $('batchTab').textContent = 'Batch (' + count + ')';
      status.textContent = '';
      tab(lastTab && !!count, combined);
    },
    close() {
      info = null;
      rows = [];
      list.replaceChildren();
    },
  };
}
