import { icon } from './icons.js';
import { physicsSettings, physicsSliders, displayPhysics } from './regions.js';
import { driveBlend, presetPairs, pairFor, pairedRegions, blendSettings, blendPercent } from './preset-pairs.js';
import {
  PresetLibrary, defaultPreset, bodyPresets, promoPresets, builtins, presetBody, presetName, samePhysics,
  named, presetDocument, mergePresets, maxPresetBytes,
} from './presets.js';

const $ = (id) => document.getElementById(id);
const titles = ['Stiffness', 'Damping', 'Surface cohesion', 'Gravity', 'Max travel'];

export function bindPresets(editor) {
  const select = $('physicsPreset'), dialog = $('presetDialog'), field = $('presetName');
  const submit = $('confirmPreset'), form = $('presetForm'), list = $('presetList');
  // Preset history and display names stay local. Regions store the resulting
  // slider positions and any generated paint through the normal edit paths.
  let previous = new WeakMap(), preferred = new WeakMap();
  const region = () => editor.regions.current;
  let library, busy = false, edit = null, readError = '';
  // A saved copy of a promo preset can share its label and even its values.
  // Built-in identities are stable. Saved entries are recreated on refresh.
  const key = (item) => builtins.includes(item) ? item : item.name;
  const choices = [];
  const link = $('switchAs');
  const buttons = { regular: $('regularAll'), exaggerated: $('exaggeratedAll') };
  for (const pair of presetPairs) link.append(new Option(pair.regular.name, pair.id));
  const blend = $('presetBlend');
  let lastSwitch = null, gesture = null;
  function showBlend(percent) {
    const mixed = percent === null;
    if (+blend.value !== (percent ?? 50)) blend.value = percent ?? 50;
    blend.style.setProperty('--fill', (percent ?? 0) + '%');
    $('blendAmount').textContent = mixed ? (blend.disabled ? '—' : 'Mixed') : percent + '%';
    blend.setAttribute('aria-valuetext', mixed ? (blend.disabled ? 'No linked regions' : 'Mixed settings') :
      (100 - percent) + '% regular, ' + percent + '% exaggerated');
  }

  function reflectSwitch() {
    const items = editor.regions.items;
    const { linked, skipped, percent: base } = pairedRegions(items);
    const keyed = editor.regions.animated;
    const percent = keyed && linked.length ? Math.round(keyed.percent) : base;
    const mode = percent === 0 ? 'regular' : percent === 100 ? 'exaggerated' : null;
    if (gesture && (gesture.items !== items || gesture.entries.some(({ layer, settings, pair }) =>
      !items.includes(layer) || pairFor(layer) !== pair || !samePhysics(layer.parameters, settings)))) gesture = null;
    blend.disabled = !linked.length;
    showBlend(gesture?.pending ?? percent);
    const status = $('switchStatus');
    link.value = pairFor(region())?.id ?? 'none';
    status.textContent = linked.length ?
      linked.length + (skipped.length ? ' of ' + items.length : '') + ' linked' + (percent === null ? ' · Mixed' : '') :
      'Link a region in Physics → Switch as';
    status.title = skipped.length ? 'Unlinked regions · ' + skipped.map(layer => layer.name).join(', ') :
      'All regions follow the switch, including muted regions.';
    for (const [name, button] of Object.entries(buttons)) {
      button.disabled = !linked.length;
      button.setAttribute('aria-pressed', String(mode === name));
    }
    // The inverse contains physics only. Brush strokes, region selection,
    // name changes and mute switches never consume or invalidate it.
    if (lastSwitch && !lastSwitch.every(({ layer, settings }) =>
      items.includes(layer) && samePhysics(layer.parameters, settings))) lastSwitch = null;
    $('undoSwitch').hidden = !lastSwitch || !!keyed;
    editor.timeline.render(linked.length, base === null);
  }

  const snapshot = layer => ({
    choice: preferred.get(layer), settings: physicsSettings(layer.parameters), switchAs: layer.switchAs ?? null,
  });

  function startSwitch() {
    editor.view.finish();
    if (editor.regions.animated) {
      if (editor.playing) editor.setPlaying(false);
      return { keyed: true, motion: editor.rig.motion, items: editor.regions.items, entries: [] };
    }
    const { linked, skipped } = pairedRegions(editor.regions.items);
    return {
      items: editor.regions.items, skipped, priorSwitch: lastSwitch, pending: null,
      entries: linked.map(({ layer, pair }) => ({
        layer, pair, before: snapshot(layer), prior: previous.get(layer), settings: layer.parameters,
      })),
    };
  }
  function restoreHistory({ layer, before, prior }) {
    if (prior) previous.set(layer, prior);
    else previous.delete(layer);
    preferred.set(layer, before.choice);
  }
  function applyBlend(batch, percent) {
    if (batch.items !== editor.regions.items) return false;
    if (batch.keyed) {
      if (batch.motion !== editor.rig.motion) return false;
      driveBlend(editor.regions, percent);
      batch.keyValue = percent;
      editor.showPhysics();
      return true;
    }
    const { entries } = batch;
    for (const entry of entries) entry.settings = blendSettings(entry.pair, percent);
    if (entries.every(({ layer, settings }) => samePhysics(layer.parameters, settings))) return false;
    // Always interpolate the factory pair. Retain just one snapshot per
    // gesture, including when a drag returns to its original percentage.
    editor.regions.setPhysics(entries);
    const changed = [];
    for (const entry of entries) {
      const { layer, pair, before, settings } = entry;
      if (samePhysics(before.settings, settings)) restoreHistory(entry);
      else {
        previous.set(layer, before);
        preferred.set(layer, percent === 0 ? pair.regular : percent === 100 ? pair.exaggerated : undefined);
        changed.push(entry);
      }
    }
    lastSwitch = changed.length ? changed : batch.priorSwitch;
    editor.showPhysics();
    return true;
  }
  // Coalesce pointer events before the next simulation step. A release,
  // focus change or keyboard adjustment commits the final position directly.
  function flushBlend() {
    if (gesture?.pending == null) return;
    const percent = gesture.pending;
    gesture.pending = null;
    applyBlend(gesture, percent);
  }
  function finishBlend() {
    flushBlend();
    const batch = gesture;
    gesture = null;
    if (batch?.keyValue != null && batch.items === editor.regions.items && batch.motion === editor.rig.motion)
      editor.timeline.put(batch.keyValue);
  }
  blend.addEventListener('pointerdown', event => {
    if (event.button !== 0) return;
    finishBlend();
    gesture = { ...startSwitch(), pointer: true };
  });
  blend.oninput = () => {
    const percent = +blend.value;
    gesture ??= startSwitch();
    gesture.pending = percent;
    if (gesture.pointer) showBlend(percent);
    else flushBlend();
  };
  for (const event of ['change', 'pointerup', 'pointercancel', 'lostpointercapture', 'blur'])
    blend.addEventListener(event, finishBlend);
  for (const [mode, button] of Object.entries(buttons)) button.onclick = () => {
    finishBlend();
    if (editor.regions.animated) return editor.timeline.put(mode === 'regular' ? 0 : 100);
    const batch = startSwitch(), { entries: linked, skipped } = batch;
    if (!applyBlend(batch, mode === 'regular' ? 0 : 100)) return;
    editor.notify(button.textContent + ' · ' + linked.length + (linked.length === 1 ? ' region' : ' regions') +
      (skipped.length ? ' · ' + skipped.length + ' unlinked' : '') + '. Paint kept.');
  };
  $('undoSwitch').onclick = () => {
    finishBlend();
    editor.view.finish();
    if (!lastSwitch) return;
    editor.regions.setPhysics(lastSwitch.map(({ layer, before }) => ({ layer, settings: before.settings })));
    for (const entry of lastSwitch) restoreHistory(entry);
    lastSwitch = null;
    editor.showPhysics();
    editor.notify('Previous physics settings restored. Paint kept.');
  };
  link.onchange = () => {
    editor.view.finish();
    const layer = region();
    editor.regions.setParameters(layer.parameters, link.value);
    // An explicit relink also survives the individual Revert action.
    if (previous.has(layer)) previous.get(layer).switchAs = link.value;
    editor.showPhysics();
  };

  function reflectTime() {
    if (blend.disabled) return;
    const p = Math.round(editor.regions.animated.percent);
    if (+blend.value !== p) {
      showBlend(p);
      buttons.regular.setAttribute('aria-pressed', String(p === 0));
      buttons.exaggerated.setAttribute('aria-pressed', String(p === 100));
    }
    if (select.disabled) editor.readPhysics();
  }

  function reflect() {
    if (!editor.regions) return;
    editor.overrides.hint();
    reflectSwitch();
    const layer = region(), value = layer.parameters;
    const keyed = !!editor.regions.animated && !!pairFor(layer);
    for (const id of [...physicsSliders, 'resetRig', 'managePresets']) $(id).disabled = keyed;
    $('savePreset').disabled = !!readError || keyed;
    select.disabled = keyed;
    if (keyed) {
      select.options[0].text = 'Keyframed · ' + pairFor(layer).regular.name;
      select.selectedIndex = 0;
      select.title = 'Turn off Use keys or unlink this region to edit static settings.';
      $('revertPreset').disabled = true;
      return;
    }
    const matches = (p) => samePhysics(p.settings, value);
    const choice = choices.find((p) => key(p) === preferred.get(layer) && matches(p)) || choices.find(matches);
    // Label an intermediate blend without inserting a saved library entry.
    const pair = pairFor(layer), percent = blendPercent(pair, value);
    select.options[0].text = percent > 0 && percent < 100 ?
      pair.regular.name + ' · ' + percent + '% blend' : 'Custom settings';
    select.selectedIndex = choices.indexOf(choice) + 1;
    select.title = select.options[select.selectedIndex]?.text || 'Custom settings';
    $('revertPreset').disabled = !previous.has(layer) || samePhysics(previous.get(layer).settings, value);
  }
  function setValues(settings, choice, switchAs) {
    editor.view.finish();
    preferred.set(region(), choice);
    for (const id of physicsSliders) $(id).value = settings[id];
    // Use the slider path for live preview, region sync and subsequent bakes.
    editor.parameters(switchAs);
  }
  function apply(item) {
    const layer = region();
    if (!samePhysics(item.settings, layer.parameters)) previous.set(layer, snapshot(layer));
    // A generated region stays linked to its original body part when
    // trying different settings. Individual built-ins can link manual regions.
    const pair = presetPairs.find(p => p.regular === item || p.exaggerated === item);
    const target = !layer.promoTarget && presetBody(item) ? pair?.id ?? 'none' : undefined;
    setValues(item.settings, key(item), target);
  }
  select.onchange = () => {
    const item = choices[select.selectedIndex - 1];
    if (!item) return;
    apply(item);
    // Only an explicit built-in choice requests paint. Restoring a setup,
    // matching slider values, reverting and custom presets are settings-only.
    const body = presetBody(item);
    if (body) editor.bonePaint.selected(body);
  };
  $('revertPreset').onclick = () => {
    const prior = previous.get(region());
    if (!prior) return;
    previous.delete(region());
    setValues(prior.settings, prior.choice, prior.switchAs);
  };

  function rebuild() {
    select.replaceChildren();
    const custom = new Option('Custom settings', '');
    custom.disabled = true;
    select.append(custom, new Option(defaultPreset.name, defaultPreset.name));
    choices.length = 0;
    choices.push(defaultPreset);
    for (const [label, entries] of [
      ['Body parts', bodyPresets], ['Exaggerated (promo)', promoPresets], ['My presets', library.items],
    ]) {
      if (!entries.length) continue;
      const group = document.createElement('optgroup');
      group.label = label;
      for (const item of entries) {
        const savedCopy = entries === library.items && named(promoPresets, item.name);
        const option = new Option(item.name + (savedCopy ? ' (saved)' : ''), item.name);
        const body = presetBody(item);
        if (body) option.dataset.body = body;
        choices.push(item);
        group.append(option);
      }
      select.append(group);
    }
    $('myPresetsLabel').textContent = library.items.length ? 'My presets (' + library.items.length + ')' : 'My presets';
    $('presetWarning').hidden = !readError && !library.temporary;
    $('presetWarning').textContent = readError || 'Session only. Use My presets → Export all before closing.';
    $('savePreset').disabled = !!readError;
    reflect();
  }
  async function refresh() {
    try {
      await library.load();
      readError = '';
    } catch (error) {
      readError = error.message;
    }
    rebuild();
  }
  function message(text = '', error = false) {
    const el = $('presetMessage');
    el.hidden = !text;
    el.textContent = text;
    el.classList.toggle('error', error);
  }
  function show(title, manager) {
    message();
    $('presetTitle').textContent = title;
    $('presetManager').hidden = !manager;
    form.hidden = manager;
    if (!dialog.open) dialog.showModal();
  }
  function action(parent, label, glyph, fn) {
    const button = document.createElement('button');
    button.type = 'button';
    button.title = label;
    button.setAttribute('aria-label', label);
    button.className = 'plain';
    button.innerHTML = icon(glyph);
    button.onclick = fn;
    parent.append(button);
    return button;
  }
  function manage() {
    edit = null;
    show('My presets', true);
    $('presetLocation').textContent = readError || (library.temporary
      ? 'Available in this tab only. Export all to keep your presets.'
      : library.link ? 'Saved in your Blender profile for all characters.'
        : 'Saved in this browser. Export a backup to use elsewhere.');
    list.replaceChildren();
    if (!library.items.length) {
      const empty = document.createElement('p');
      empty.textContent = 'Choose Save preset in Physics or import a SoftLab preset file.';
      list.append(empty);
    }
    for (const item of library.items) {
      const row = document.createElement('div');
      row.className = 'savedPreset';
      const use = document.createElement('button');
      use.type = 'button';
      use.className = 'applyPreset';
      use.title = 'Apply “' + item.name + '” to ' + region().name;
      use.setAttribute('aria-label', use.title);
      const name = document.createElement('span'), label = document.createElement('span');
      name.textContent = item.name;
      label.textContent = 'Apply';
      use.append(name, label);
      use.onclick = () => { apply(item); dialog.close(); };
      row.append(use);
      action(row, 'Rename ' + item.name, 'pencil', () => prompt('rename', item)).disabled = !!readError;
      action(row, 'Delete ' + item.name, 'trash', () => prompt('delete', item)).disabled = !!readError;
      list.append(row);
    }
    $('exportPresets').disabled = !library.items.length;
    $('importPresets').disabled = !!readError;
  }
  function prompt(mode, item) {
    const settings = item?.settings || physicsSettings(region().parameters);
    edit = { mode, item, settings, revision: library.revision };
    const texts = {
      save: ['Save physics preset', 'Save the five values below for other characters. Paint and brush settings stay with this region.', 'Save preset'],
      rename: ['Rename preset', 'Choose a new name for “' + item?.name + '”.', 'Rename'],
      delete: ['Delete preset?', 'Remove “' + item?.name + '” from My presets? Applied settings on characters will stay the same.', 'Delete'],
      replace: ['Replace preset?', 'Replace “' + item?.name + '” with these values? Existing regions keep their settings.', 'Replace'],
    };
    const [title, description, button] = texts[mode];
    show(title, false);
    $('presetPrompt').textContent = description;
    field.disabled = field.hidden = mode === 'delete' || mode === 'replace';
    field.value = item?.name || '';
    submit.textContent = button;
    submit.classList.toggle('danger', mode === 'delete' || mode === 'replace');
    const summary = $('presetSummary');
    summary.replaceChildren();
    for (const [i, id] of physicsSliders.entries()) {
      const name = document.createElement('dt'), value = document.createElement('dd');
      name.textContent = titles[i];
      value.textContent = displayPhysics(id, settings[id]);
      summary.append(name, value);
    }
    if (field.disabled) $('cancelPreset').focus();
    else { field.focus(); field.select(); }
  }

  // Prevent an asynchronous file read or save from being applied to a new dialog.
  async function run(task) {
    if (busy) return;
    busy = true;
    dialog.setAttribute('aria-busy', 'true');
    const controls = [...dialog.querySelectorAll('button:enabled,input:enabled')];
    for (const el of controls) el.disabled = true;
    let done;
    try {
      done = await task();
    } catch (error) {
      message(error.message, true);
    } finally {
      busy = false;
      dialog.removeAttribute('aria-busy');
      for (const el of controls) el.disabled = false;
    }
    if (done) done();
  }
  async function write(items) {
    try {
      await library.commit(items.sort((a, b) => a.name.localeCompare(b.name)));
    } catch (error) {
      // On a stale revision a later attempt must see the current library.
      await refresh();
      throw error;
    }
    rebuild();
  }
  $('managePresets').onclick = () => {
    manage();
    void run(async () => { await refresh(); return manage; });
  };
  $('savePreset').onclick = () => {
    const selected = choices[select.selectedIndex - 1];
    const choice = preferred.get(region()) ?? (selected && key(selected));
    const active = typeof choice === 'string' ? named(library.items, choice) : undefined;
    prompt('save', { name: active?.name || '', settings: physicsSettings(region().parameters) });
  };
  $('cancelPreset').onclick = () => {
    if (edit.mode === 'replace') prompt('save', edit.item);
    else if (edit.mode === 'save') dialog.close();
    else manage();
  };
  $('closePresets').onclick = () => dialog.close();
  dialog.addEventListener('cancel', (event) => { if (busy) event.preventDefault(); });
  form.onsubmit = (event) => {
    event.preventDefault();
    if (!edit || busy) return;
    const { mode, item, settings } = edit;
    const items = library.items.slice();
    let name;
    try {
      name = mode === 'delete' || mode === 'replace' ? item.name : presetName(field.value);
      const existing = named(items, name);
      if (mode !== 'save' && edit.revision !== library.revision)
        throw Error('The library changed. Cancel and review My presets before editing.');
      if (mode === 'save' && existing) {
        prompt('replace', { name: existing.name, settings });
        return;
      }
      if (mode === 'rename' && existing && existing !== item) throw Error('That name is already in use.');
      if (mode === 'save') items.push({ name, settings });
      else {
        const index = mode === 'replace' ? items.indexOf(existing) : items.indexOf(item);
        if (index < 0) throw Error('Reopen My presets to see the current list.');
        if (mode === 'delete') items.splice(index, 1);
        else items[index] = { name, settings };
      }
    } catch (error) {
      message(error.message, true);
      return;
    }
    void run(async () => {
      await write(items);
      return () => {
        if (mode === 'save' || mode === 'replace') {
          preferred.set(region(), name);
          reflect();
          dialog.close();
          editor.notify(library.temporary ? 'Preset in this tab only. Export it from My presets.' : 'Saved “' + name + '”.');
        } else {
          if (mode === 'rename' && preferred.get(region()) === item.name) preferred.set(region(), name);
          reflect();
          manage();
        }
      };
    });
  };
  $('exportPresets').onclick = () => {
    const body = JSON.stringify(presetDocument(library.items), null, 2);
    const link = document.createElement('a');
    link.download = 'SoftLab-presets.json';
    link.href = URL.createObjectURL(new Blob([body], { type: 'application/json' }));
    link.click();
    setTimeout(() => URL.revokeObjectURL(link.href), 5000);
  };
  $('importPresets').onclick = () => $('presetFile').click();
  $('presetFile').onchange = () => {
    const file = $('presetFile').files[0];
    $('presetFile').value = '';
    if (!file || !dialog.open || edit) return;
    void run(async () => {
      if (file.size > maxPresetBytes) throw Error('Choose a preset JSON file up to 512 KB.');
      let doc;
      try { doc = JSON.parse(await file.text()); }
      catch { throw Error('Choose a valid SoftLab preset JSON file.'); }
      const result = mergePresets(library.items, doc);
      if (result.added) await write(result.items);
      return () => {
        manage();
        message(result.added ? 'Imported ' + result.added + (result.added === 1 ? ' preset.' : ' presets.') +
          (result.renamed ? ' Kept both versions where names matched.' : '') :
          'No new presets. Your library is unchanged.');
      };
    });
  };

  let storage;
  try {
    storage = window.localStorage;
    void storage.length;
  } catch { storage = null; }
  library = new PresetLibrary({ storage });
  void refresh();
  return {
    reflect,
    scopeChanged() {
      // A revert from the previous motion must not write into this one.
      previous = new WeakMap();
      preferred = new WeakMap();
      gesture = lastSwitch = null;
    },
    flushBlend, finishBlend, reflectTime,
    // Retain an older single-preset match when the first slider is edited.
    keepPair: () => region().promoTarget ? undefined : region().switchAs ?? pairFor(region())?.id,
    reset: () => apply(defaultPreset),
    async connect(link) {
      library = new PresetLibrary({ link });
      await refresh();
    },
  };
}
