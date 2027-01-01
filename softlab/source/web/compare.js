// Comparison is a view option, never simulation state. One animation and
// one set of constraints feed both panes. Coordinates are in CSS pixels.
const $ = id => document.getElementById(id);
export function panesFor(width, fraction, compare, holding) {
  if (!compare || holding || width < 2) return [{ x: 0, width, original: holding }];
  const left = Math.min(width - 1, Math.max(1, Math.round(width * fraction)));
  return [{ x: 0, width: left, original: true }, { x: left, width: width - left, original: false }];
}

export function bindComparison(editor) {
  const view = editor.view, stage = $('rigStage'), split = $('splitHandle');
  const toggle = $('compareView'), peek = $('holdOriginal'), badge = $('physicsBadge');
  let enabled = false, holding = false, fraction = .5, previous = null, resizing = null;
  const blocked = () => !editor.rig || editor.baking || view.pointers.size || view.drag ||
    document.querySelector('dialog[open]');
  function invalidate() {
    view.pickKey = view.floorKey = view.overlayKey = null;
    view.cursor.hidden = true;
    view.dirty = true;
    stage.classList.toggle('comparing', enabled && !holding);
    stage.classList.toggle('peeking', holding);
    toggle.setAttribute('aria-pressed', String(enabled));
    peek.setAttribute('aria-pressed', String(holding));
    $('compareLabels').hidden = !(enabled || holding);
    split.hidden = badge.hidden = !enabled || holding;
    $('originalBadge').textContent = holding ? 'Original · No physics' : 'Without physics';
    if (editor.rig && editor.tool) editor.updateHint();
  }
  function slide(percent) {
    const next = Math.min(70, Math.max(30, Math.round(percent)));
    fraction = next / 100;
    stage.style.setProperty('--split', next + '%');
    split.setAttribute('aria-valuenow', String(next));
    split.setAttribute('aria-valuetext', next + '% original, ' + (100 - next) + '% simulation');
    view.cursor.hidden = true;
    view.dirty = true;
  }
  function change() {
    if (blocked() || holding || resizing !== null) return;
    enabled = !enabled;
    if (enabled) {
      previous = view.mode;
      editor.display(1);
    } else {
      if (previous !== null && view.mode === 1) editor.display(previous);
      previous = null;
    }
    invalidate();
  }
  function hold(on) {
    if (on === holding || (on && (blocked() || resizing !== null))) return;
    holding = on;
    invalidate();
  }
  toggle.addEventListener('click', e => {
    change();
    // After a mouse click, Space should control playback in the viewport.
    // Keyboard activation keeps focus on the button for accessibility.
    if (e.detail > 0) view.el.focus({ preventScroll: true });
  });
  peek.addEventListener('pointerdown', e => {
    if (e.button !== 0) return;
    peek.setPointerCapture(e.pointerId);
    hold(true);
  });
  for (const event of ['lostpointercapture', 'pointercancel', 'pointerup', 'blur'])
    peek.addEventListener(event, () => hold(false));
  const activation = e => e.key === ' ' || e.key === 'Enter';
  peek.addEventListener('keydown', e => {
    if (activation(e)) { e.preventDefault(); hold(true); }
  });
  peek.addEventListener('keyup', e => { if (activation(e)) hold(false); });
  window.addEventListener('keyup', e => { if (e.key.toLowerCase() === 'o') hold(false); });
  const release = () => {
    if (resizing !== null) view.dirty = true;
    resizing = null;
    split.classList.remove('dragging');
    hold(false);
  };
  window.addEventListener('blur', release);
  document.addEventListener('visibilitychange', release);
  const resize = e => {
    const rect = view.el.getBoundingClientRect();
    if (rect.width) slide((e.clientX - rect.left) * 100 / rect.width);
  };
  split.addEventListener('pointerdown', e => {
    if (e.button !== 0 || blocked() || resizing !== null) return;
    split.setPointerCapture(e.pointerId);
    resizing = e.pointerId;
    split.classList.add('dragging');
    resize(e);
  });
  split.addEventListener('pointermove', e => { if (e.pointerId === resizing) resize(e); });
  for (const event of ['lostpointercapture', 'pointercancel', 'pointerup'])
    split.addEventListener(event, e => { if (e.pointerId === resizing) release(); });
  split.addEventListener('dblclick', () => slide(50));
  split.addEventListener('keydown', e => {
    const step = e.shiftKey ? 10 : 2;
    const value = { ArrowLeft: fraction * 100 - step, ArrowRight: fraction * 100 + step,
      Home: 30, End: 70, Enter: 50 }[e.key];
    if (value !== undefined) { e.preventDefault(); slide(value); }
  });
  return {
    get active() { return enabled && !holding; },
    get holding() { return holding; },
    get resizing() { return resizing !== null; },
    snapshot() { return { compare: enabled, split: Math.round(fraction * 100) }; },
    restore(state) {
      enabled = state.compare;
      holding = false;
      previous = null;
      slide(state.split);
      invalidate();
    },
    panes(w) {
      if (enabled && !holding) {
        const ready = $('enableRig').checked && !!(editor.regions.simulated ||
          editor.regions.surfaceStats?.loose || editor.regions.surface?.contact?.mode==='correct');
        const label = ready ? 'With physics' : $('enableRig').checked ? 'No active region' : 'Physics off';
        if (badge.textContent !== label) {
          badge.textContent = label;
          badge.classList.toggle('inactive', !ready);
        }
      }
      return panesFor(w, fraction, enabled, holding);
    },
    key(e) {
      if (e.repeat) return;
      if (e.key.toLowerCase() === 'o') hold(true);
      else if (e.key === 'Escape') {
        if (holding) hold(false);
        else if (enabled) change();
      } else change();
    },
    reset() {
      enabled = holding = false;
      previous = resizing = null;
      split.classList.remove('dragging');
      slide(50);
      invalidate();
    },
    chooseMode() { previous = null; },
  };
}
