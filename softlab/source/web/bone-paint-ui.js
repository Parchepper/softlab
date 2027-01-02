import { targets, boneName, proposePaint } from './bone-paint.js';
import { applyExaggerated } from './promo-regions.js';

const $ = id => document.getElementById(id);
const count = n => n.toLocaleString('en-US');
const short = (names, n) => names.slice(0, n).join(', ') + (names.length > n ? ' +' + (names.length - n) : '');
const summary = result => (result.estimated ? 'Estimated' : 'Bone weights') + ' · ' +
  count(result.count) + ' vertices';
const details = result => short(result.bones, 6) + '  ·  ' + short(result.meshes, 3);
const hasPaint = layer => layer.count > 0 || layer.values.some(v => v > 0);

export function bindBonePaint(editor) {
  const auto = $('autoPaint'), dialog = $('boneDialog'), source = $('boneSource'),
    scope = $('boneScope'), confirm = $('confirmBonePaint');
  const current = () => editor.regions.current;
  const states = new WeakMap();
  let preview;

  // Only an untouched automatic fill can be exchanged for a different one.
  // Brush strokes, part operations, undo/redo and setup loads break this link.
  function state() {
    const layer = current(), old = states.get(layer);
    if (!old || old.revision !== layer.paintRevision) {
      states.set(layer, { revision: layer.paintRevision, target: old?.target || layer.promoTarget });
    }
    return states.get(layer);
  }
  function refresh() {
    const rig = editor.rig;
    if (!rig || !editor.regions) return;
    const layer = current(), s = state(), skinned = rig.bones.length > 0;
    auto.disabled = $('fromBones').disabled = $('applyExaggerated').disabled = !skinned;
    refreshBatch();
    const text = $('boneStatus');
    let note = s.message;
    if (!skinned) note = 'No skin weights. Paint by hand.';
    else if (!note && layer.count) note = count(layer.count) + ' vertices';
    text.textContent = note || '';
    text.title = s.detail || '';
    text.classList.toggle('warning', !!s.warning);
    $('boneResult').hidden = !note;
    $('refinePaint').textContent = layer.count ? 'Refine' : 'Paint';
  }
  function note(message, detail = '', warning = false) {
    Object.assign(state(), { message, detail, warning });
    refresh();
  }
  function install(result, target, scopeKey, automatic) {
    const rig = editor.rig, layer = current();
    const index = scopeKey.startsWith('mesh:') ? Number(scopeKey.slice(5)) : rig.soloIndex;
    // A single-mesh operation never clears paint on other meshes, including
    // concealed pieces when the editor is in Solo mode.
    const part = rig.parts[index];
    const start = part?.begin ?? 0, end = part ? start + part.v : rig.n;
    if (!part) rig.keepHidden(result.values,rig.mask);
    const next = result.values.subarray(start, end);
    const changed = next.some((v, i) => rig.mask[start + i] !== v);
    if (changed) {
      editor.commit(rig.mask.slice());
      rig.mask.set(next, start);
      rig.updateWeights();
    }
    states.set(layer, { target, revision: layer.paintRevision, automatic, solo: rig.soloIndex,
      message: summary(result), detail: details(result) });
    editor.display(0);
    editor.refreshCount();
    editor.notify(changed ? 'Painted ' + count(result.count) + ' vertices. Choose Refine to brush or Ctrl+Z to undo.' :
      'Paint already matches these weights.');
  }
  function selected(name) {
    const rig = editor.rig, layer = current(), target = targets.get(name);
    if (!target || !rig.bones.length) return;
    const s = state();
    s.target = target;
    if (!auto.checked) {
      note('Auto-paint off. Settings applied.');
      return;
    }
    if (hasPaint(layer) && (!s.automatic || s.solo !== rig.soloIndex)) {
      note('Existing paint kept.', 'Choose From bones to replace paint, or add an empty region.');
      return;
    }
    const result = proposePaint(rig, target);
    if (!result) {
      note('No matching weights. Try From bones.', 'Only the physics settings changed.', true);
      return;
    }
    install(result, target, 'body', true);
  }
  function example() {
    Object.assign(state(), { automatic: true, example: true, solo: -1 });
  }

  function refreshBatch() {
    $('promoResult').hidden = !editor.regions.lastBatch;
  }
  $('applyExaggerated').onclick = () => {
    editor.view.finish();
    const rig = editor.rig;
    let batch;
    try {
      batch = applyExaggerated(editor.regions, state().example);
    } catch (error) {
      editor.notify(error.message);
      return;
    }
    const { added, kept, missing, results } = batch;
    const solo = rig.soloIndex >= 0;
    const unmatched = missing.length ? ' No match for ' + missing.join(', ') + '.' : '';
    if (!added.length) {
      editor.notify(kept.length ? 'Matching promo regions already exist. Edits kept.' + unmatched :
        solo ? 'No matching weights on this mesh. Turn off Solo mesh and try again.' :
          'No matching body weights. Try From bones to select individual bones.');
      return;
    }
    // Treat the new masks like saved paint. Comparing physics presets on one
    // region should never swap its body part for another one.
    added.forEach((layer, i) => {
      const result = results[i];
      states.set(layer, { target: layer.promoTarget, revision: layer.paintRevision,
        message: summary(result), detail: details(result) });
    });
    $('promoStatus').textContent = 'Painted ' + added.length + (added.length === 1 ? ' region' : ' regions') +
      (solo ? ' on the solo mesh' : '') + '.' + (kept.length ? ' Kept ' + kept.length + ' existing.' : '') + unmatched;
    editor.showRegion();
    editor.regionTab(true);
    editor.display(0);
    editor.notify('Select a region to tune its physics, or choose Refine to adjust the paint.');
  };
  $('undoExaggerated').onclick = () => {
    editor.view.finish();
    if (!editor.regions.undoBatch()) return;
    editor.showRegion();
    editor.display(0);
    $('applyExaggerated').focus({ preventScroll: true });
    editor.notify('Previous regions restored.');
  };

  // Explicit paint is also available when the preset is already selected or
  // a custom rig uses unrecognised joint names. Show the match before writing.
  function updatePreview() {
    const rig = editor.rig, target = source.value;
    const result = target && proposePaint(rig, target, scope.value);
    preview = result ? { rig, layer: current(), revision: current().paintRevision, result,
      target, scope: scope.value } : null;
    confirm.disabled = !preview;
    $('bonePreview').textContent = !target ? 'Choose a body part or an individual bone.' :
      !result ? 'No matching weights on these meshes. Try another bone or mesh.' :
        summary(result) + ' on ' + result.meshes.length + (result.meshes.length === 1 ? ' mesh' : ' meshes');
    $('boneMatches').hidden = !result;
    $('boneMatches').textContent = result ? details(result) : '';
    const single = scope.value.startsWith('mesh:');
    const replace = hasPaint(current());
    confirm.textContent = replace ? 'Replace paint' : 'Paint region';
    $('bonePrompt').textContent = (replace ? 'Replace paint in “' : 'Paint “') + current().name +
      (single ? '” on this mesh only.' : '”.') +
      (replace && !single ? ' This clears the previous selection.' : '') + ' Physics settings stay the same.';
  }
  $('fromBones').onclick = () => {
    editor.view.finish();
    const rig = editor.rig;
    source.replaceChildren(new Option('Choose weights…', ''));
    const regions = document.createElement('optgroup'), bones = document.createElement('optgroup');
    regions.label = 'Body parts';
    bones.label = 'Individual bones';
    const unique = new Set();
    for (const [name, id] of targets) {
      if (unique.has(id)) continue;
      unique.add(id);
      regions.append(new Option(id === 'chest' ? 'Chest' : name, id));
    }
    rig.bones.forEach((b, i) => bones.append(new Option(boneName(b, i), 'bone:' + i)));
    source.append(regions, bones);
    const partKey = $('rigPart').value;
    const picker = $('physicsPreset');
    source.value = state().target || targets.get(picker.options[picker.selectedIndex]?.dataset.body) ||
      (partKey.startsWith('bone:') ? partKey : '');
    scope.replaceChildren();
    const solo = rig.soloIndex >= 0;
    if (!solo) scope.append(new Option('Body meshes (auto)', 'body'), new Option('Visible skinned meshes', 'all'));
    rig.parts.forEach((p, i) => {
      if (rig.isVisible(i) && (solo || p.skin))
        scope.append(new Option((solo ? 'Solo · ' : '') + p.label, 'mesh:' + i));
    });
    scope.disabled = solo;
    updatePreview();
    dialog.showModal();
    (hasPaint(current()) ? $('cancelBonePaint') : source).focus();
  };
  source.onchange = scope.onchange = updatePreview;
  $('cancelBonePaint').onclick = () => dialog.close();
  dialog.addEventListener('close', () => { preview = null; });
  confirm.onclick = () => {
    const p = preview;
    if (!p || p.rig !== editor.rig || p.layer !== current() || p.revision !== current().paintRevision ||
        p.target !== source.value || p.scope !== scope.value) {
      dialog.close();
      editor.notify('Selection changed. Reopen From bones.');
      return;
    }
    install(p.result, p.target, p.scope, false);
    dialog.close();
  };
  auto.onchange = () => {
    note(auto.checked ? 'Choose a body preset to auto-paint.' : 'Presets now change settings only.');
  };
  $('refinePaint').onclick = () => {
    editor.selectTool('paint');
    editor.display(0);
    $('rigScene').focus({ preventScroll: true });
  };
  return { selected, refresh, refreshBatch, example };
}
