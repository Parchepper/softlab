import { after, motionSpec, trackFor, validateTracks, valueAt, withKey } from './blend-keys.js';
import { driveBlend, pairedRegions } from './preset-pairs.js';

const $ = id => document.getElementById(id);
const clamp = (tick, spec) => Math.max(0, Math.min(Math.round(tick), spec.ticks));
const atTick = (time, spec) => clamp((time % spec.duration) * 120, spec);
// Three loops at exactly duration. Allow inspecting the final pose and key.
const seconds = (tick, spec) => tick === spec.ticks ? spec.duration * (1 - 1e-10) : tick / 120;

export function bindTimeline(editor) {
  const range = $('keyTime'), field = $('keySeconds'), graph = $('keyGraph'), marks = $('keyMarkers');
  const use = $('useKeys'), mode = $('keyMode'), add = $('addKey');
  let drawn, length, selected, lastEdit;
  const spec = () => motionSpec(editor.rig);
  const track = () => trackFor(editor.rig);
  const undoable = s => lastEdit?.tracks === editor.regions.blendTracks && lastEdit.id === s.id;

  function draw(t, s) {
    if (t === drawn && length === s.ticks) return;
    drawn = t;
    length = s.ticks;
    selected = null;
    marks.replaceChildren();
    range.max = length;
    field.max = s.duration.toFixed(3);
    $('keyEnd').textContent = '/ ' + s.duration.toFixed(2) + ' s';
    graph.classList.toggle('muted', !t?.enabled);
    const keys = t?.keys || [];
    let path = keys.length ? 'M0 ' + (100 - keys[0][1]) : '';
    let prev = 0, last = 100 - (keys[0]?.[1] ?? 0);
    for (const [tick, value] of keys) {
      const x = tick / length * 100, y = 100 - value;
      if (t.interpolation === 'smooth') {
        const d = (x - prev) / 3;
        path += ' C' + (prev + d) + ' ' + last + ' ' + (x - d) + ' ' + y + ' ' + x + ' ' + y;
      } else if (t.interpolation === 'hold') path += ' H' + x + ' V' + y;
      else path += ' L' + x + ' ' + y;
      if (tick > length) break; // Preserve later keys if a source was shortened.
      prev = x;
      last = y;
      const marker = document.createElement('button');
      marker.type = 'button';
      marker.tabIndex = -1;
      marker.dataset.tick = tick;
      marker.title = seconds(tick, s).toFixed(3) + ' s · ' + value + '%';
      marker.setAttribute('aria-label', marker.title);
      marker.style.left = x + '%';
      marker.style.top = y + '%';
      marker.onclick = () => seek(tick);
      marks.append(marker);
    }
    $('keyCurve').setAttribute('d', path ? path + ' H100' : '');
  }

  function position(s = spec(), t = track()) {
    if (!s || $('blendKeys').hidden) return;
    const tick = atTick(editor.time, s), str = seconds(tick, s).toFixed(3);
    range.value = tick;
    range.setAttribute('aria-valuetext', str + ' seconds');
    if (document.activeElement !== field) field.value = str;
    graph.style.setProperty('--play', tick * 100 / s.ticks + '%');
    const keys = t?.keys || [], i = after(keys, tick), onKey = keys[i - 1]?.[0] === tick;
    const here = onKey ? marks.children[i - 1] : null;
    if (here !== selected) {
      selected?.classList.remove('current');
      here?.classList.add('current');
      selected = here;
    }
    add.classList.toggle('onKey', onKey);
    $('keyAction').textContent = onKey ? 'Update key' : 'Add key';
    $('deleteKey').disabled = !onKey;
    $('prevKey').disabled = !i || (i === 1 && onKey);
    $('nextKey').disabled = !keys[i] || keys[i][0] > s.ticks;
  }

  function render(linked, mixed) {
    const s = spec(), t = track(), n = t?.keys.length || 0;
    const undo = s && undoable(s);
    $('blendKeys').hidden = !linked && !t && !undo;
    $('noKeyMotion').hidden = !!s;
    $('keyEditor').hidden = !s;
    if (!s) return;
    draw(t, s);
    use.checked = !!t?.enabled;
    use.disabled = !n;
    $('keyCount').textContent = n ? 'Use ' + n + (n === 1 ? ' key' : ' keys') : 'Use keys';
    mode.value = t?.interpolation ?? 'linear';
    $('keyOptions').hidden = !n;
    $('undoKey').disabled = !undo;
    add.disabled = !linked || (mixed && !t?.enabled);
    $('keyHelp').textContent = !linked ? 'Link a region with Switch as to use these keys.' :
      add.disabled ? 'Choose a common blend before adding a key.' :
      t?.enabled ? 'Moving the slider pauses playback and sets a key.' :
      n ? 'Keys off. Preview and bake use static settings.' :
      'Add the first key to animate the blend.';
    position(s, t);
  }

  function sync() {
    const t = track();
    driveBlend(editor.regions, t?.enabled ? valueAt(t, atTick(editor.time, spec())) : null);
    editor.showPhysics();
  }

  function pause() {
    editor.view.finish();
    if (editor.playing) editor.setPlaying(false);
  }

  function seek(value) {
    editor.presets.finishBlend();
    pause();
    const s = spec();
    if (!s || !Number.isFinite(value)) return;
    editor.time = seconds(clamp(value, s), s);
    editor.acc = 0;
    editor.rig.poseAt(editor.time);
    editor.rig.e.ch_reset();
    ++editor.rig.shapeVersion;
    sync();
  }

  // Replace the selected track atomically. Each completed gesture generates
  // one undo snapshot and one region sync, independent of playback frames.
  function commit(next) {
    pause();
    const s = spec(), regions = editor.regions, before = regions.blendTracks;
    const previous = track();
    if (JSON.stringify(previous) === JSON.stringify(next)) return sync();
    const tracks = before.filter(item => item.id !== s.id);
    if (next) tracks.push(next);
    try { validateTracks(tracks); }
    catch {
      editor.notify('Could not store the key. Check the clip name and the number of keys.');
      return sync();
    }
    lastEdit = { before, tracks, id: s.id };
    regions.blendTracks = tracks;
    changed();
  }
  function changed() {
    editor.regions.lastBatch = null;
    sync();
    editor.regions.notifyChange();
  }
  function put(percent) {
    const s = spec();
    if (!s) return;
    const t = track() || { id: s.id, interpolation: 'linear', keys: [] };
    const value = percent ?? editor.regions.animated?.percent ?? pairedRegions(editor.regions.items).percent;
    if (value !== null) commit(withKey(t, atTick(editor.time, s), Math.round(value)));
  }

  add.onclick = () => put();
  use.onchange = () => commit({ ...track(), enabled: use.checked });
  mode.onchange = () => commit({ ...track(), interpolation: mode.value });
  $('clearKeys').onclick = () => commit(undefined);
  $('undoKey').onclick = () => {
    if (!undoable(spec())) return;
    pause();
    editor.regions.blendTracks = lastEdit.before;
    lastEdit = null;
    changed();
  };
  $('deleteKey').onclick = () => {
    const t = track(), tick = atTick(editor.time, spec());
    const keys = t.keys.filter(([time]) => time !== tick);
    commit(keys.length ? { ...t, keys } : undefined);
  };
  for (const [id, dir] of [['prevKey', -1], ['nextKey', 1]]) $(id).onclick = () => {
    const keys = track().keys, tick = atTick(editor.time, spec());
    const i = dir < 0 ? after(keys, tick - 1) - 1 : after(keys, tick);
    if (keys[i]) seek(keys[i][0]);
  };
  range.oninput = () => seek(+range.value);
  field.onfocus = pause;
  field.onchange = () => {
    seek(field.valueAsNumber * 120);
    field.value = seconds(atTick(editor.time, spec()), spec()).toFixed(3);
  };
  field.onkeydown = e => { if (e.key === 'Enter') field.blur(); };

  // The view only needs a full skin and a redraw on the last step. During
  // ramps update materials and integrate each intervening pose at solver Hz.
  function advance(steps, enabled) {
    const t = track();
    if (!t?.enabled) return false;
    const s = spec(), r = editor.rig;
    let tick = atTick(editor.time, s);
    for (let i = 1; i <= steps; i++) {
      if (++tick > s.ticks) tick = 1;
      if (i < steps && !enabled) continue;
      editor.time = seconds(tick, s);
      driveBlend(editor.regions, valueAt(t, tick));
      r.poseAt(editor.time, i < steps);
      if (!enabled) r.e.ch_follow();
      else if (i < steps) r.e.ch_bake_step();
      else r.e.ch_advance(1);
    }
    editor.presets.reflectTime();
    position(s, t);
    return true;
  }

  return { render, position, sync, put, advance };
}
