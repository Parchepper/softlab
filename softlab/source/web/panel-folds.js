// Editor preferences only. Keep fold state outside the character, undo
// history and bake recipes. All original controls stay mounted.
const $ = id => document.getElementById(id);
const key = 'softlab.sidebar.v1';
const number = n => n.toLocaleString('en-US');

export function panelFolds(editor, tools) {
  const main = $('clothingToggle'), controls = $('surfaceControls'), all = $('foldClothing');
  const sections = [...controls.querySelectorAll('details.panelFold')];
  const panels = [...sections, $('clipSettings'), $('bindOptions')];
  let expanded = true, attached = false, link, previous, writer = Promise.resolve();
  const state = () => Object.fromEntries([['clothing', expanded], ...panels.map(p => [p.id, p.open])]);

  // A linked editor gets a fresh localhost port on each launch. Save
  // its preferences with Blender when a user configuration is available.
  function save() {
    const data = state(), text = JSON.stringify(data);
    if (previous === text) return;
    previous = text;
    if (link) {
      writer = writer.then(() => link.saveSidebar(data)).catch(() => {
        if (editor.rig) editor.notify('Panel layout changed for this session. Could not save the preference.');
      });
    } else {
      try { localStorage.setItem(key, text); } catch { /* Browser storage is optional. */ }
    }
  }
  function restore(value) {
    expanded = value?.clothing !== false;
    for (const p of panels) p.open = value?.[p.id] === true;
    previous = JSON.stringify(state());
    sync();
  }
  function visible() {
    return sections.filter(p => !p.closest('[hidden]'));
  }
  function sync() {
    main.hidden = $('clothingMuteRow').hidden = !attached;
    $('clothingEmpty').hidden = attached;
    main.setAttribute('aria-expanded', String(expanded));
    main.title = expanded ? 'Collapse clothing settings' : 'Expand clothing settings';
    controls.hidden = !attached || !expanded;
    if (controls.hidden) return;
    const list = visible();
    all.hidden = !list.length;
    all.textContent = list.some(p => p.open) ? 'Collapse all' : 'Expand all';
    all.setAttribute('aria-label', all.textContent + ' clothing sections');
  }
  function warnings() {
    const enabled = attached && !$('clothingMute').checked && $('enableRig').checked;
    const body = enabled && $('contactMode').value !== 'off';
    const fabric = enabled && $('fabricMode').value !== 'off';
    const flag = (id, value) => {
      const section = $(id), summary = section.firstElementChild;
      if (section.classList.contains('needsReview') === !!value) return;
      section.classList.toggle('needsReview', !!value);
      if (value) summary.title = 'Open to review clothing warnings';
      else summary.removeAttribute('title');
    };
    flag('bodyFold', body && $('contactNote').classList.contains('warning'));
    flag('fabricFold', fabric && $('fabricNote').classList.contains('warning'));
    flag('pinPanel', body && $('pinWarning').textContent);
    flag('fitPanel', body && $('gapReadout').textContent && $('gapReadout').classList.contains('warning'));
    const any = !$('bindingWarning').hidden || sections.some(p => !p.hidden && p.classList.contains('needsReview'));
    main.querySelector('.foldNotice').hidden = !any || expanded;
  }
  main.onclick = () => {
    const panel = $('surfacePanel'), aside = $('rigPanel');
    const offset = panel.getBoundingClientRect().top - aside.getBoundingClientRect().top;
    expanded = !expanded;
    if (!expanded) tools.stop();
    sync();
    warnings();
    // A sticky header can be several screens away from its starting
    // position. Keep it in sight when its content disappears.
    if (offset < 0 && aside.scrollHeight > aside.clientHeight)
      aside.scrollTop = Math.max(0, aside.scrollTop + offset - 6);
    save();
  };
  all.onclick = () => {
    const list = visible(), open = !list.some(p => p.open);
    if (!open) tools.stop();
    for (const p of list) p.open = open;
    sync();
    save();
  };
  for (const panel of panels) panel.addEventListener('toggle', () => {
    sync();
    save();
  });
  function bindingSummary() {
    const field = $('surfaceGap'), distance = field.value;
    const valid = !!distance && field.validity.valid;
    $('bindOptions').classList.toggle('needsReview', !valid);
    const mode = $('surfaceBinding').selectedOptions[0]?.textContent;
    $('bindingSummary').textContent = (valid ? distance + ' mm' : 'Use 1–250 mm') + ' · ' + mode;
  }
  $('surfaceGap').addEventListener('input', bindingSummary);
  $('surfaceBinding').addEventListener('change', bindingSummary);

  function render(opts, stats) {
    attached = !!opts;
    if (attached) {
      const parts = $('fabricPart').options.length;
      const skipped = stats.requested - stats.total;
      $('surfaceCount').textContent = number(parts) + (parts === 1 ? ' part' : ' parts') +
        ' · ' + number(stats.total) + ' linked';
      $('surfaceCount').title = 'Shared binding across clips' +
        (opts.binding ? ' · ' + number(stats.audit.changed) + ' redirected by bone weights' : '');
      $('bindingWarning').hidden = !skipped;
      if (skipped) $('bindingWarning').textContent = number(skipped) + ' unmatched. Check Edit binding.';
      $('clothingClip').hidden = $('clothingOptions').hidden;
      $('followPanel').hidden = !stats.fitted;
      $('followSummary').textContent = opts.enabled ? opts.strength + '%' : 'Off';
      const mode = (field, gap) => field.value === 'off' ? 'Off' :
        field.selectedOptions[0].textContent + ' · ' + gap.value + ' mm';
      $('bodySummary').textContent = mode($('contactMode'), $('contactGap'));
      $('fabricSummary').textContent = mode($('fabricMode'), $('fabricGap'));
      const layer = $('fabricLayer').value;
      const fit = [];
      if (!$('fabricLayerRow').hidden) fit.push(layer === '0' ? 'Excluded' : 'Layer ' + layer);
      if (!$('partClearance').hidden) fit.push($('partGap').value + ' mm');
      $('partSummary').textContent = fit.join(' · ');
      $('fitPanel').hidden = $('garmentPresets').hidden && !fit.length;
      warnings();
    }
    sync();
  }
  let saved;
  try { saved = JSON.parse(localStorage.getItem(key)); } catch { /* Use compact defaults. */ }
  restore(saved);
  return {
    render, bindingSummary, warnings,
    connect(client, prefs) { link = client; restore(prefs); }
  };
}
