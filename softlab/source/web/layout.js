// Both layouts use the same editor, viewport, input elements and event handlers.
const $ = (id) => document.getElementById(id);
const storageKey = 'softlab.layout';

export function bindLayout(editor) {
  const root = document.documentElement;
  const view = editor.view;
  const tools = $('rigTools');
  const switches = document.querySelectorAll('[data-switch-view]');
  const theme = document.querySelector('meta[name="theme-color"]');
  const grid = $('floorGrid');
  const clock = $('motionClock');
  let link, saved, lastTime, clipLength, nextWrite = Promise.resolve();
  try { saved = window.localStorage.getItem(storageKey); } catch { /* Private browsing. */ }

  function redraw() {
    view.floorKey = view.overlayKey = view.pickKey = null;
    view.cursor.hidden = true;
    view.dirty = true;
    lastTime = null;
  }
  function apply(layout) {
    const blender = layout !== 'classic';
    view.blender = blender;
    root.dataset.layout = blender ? 'blender' : 'classic';
    theme.content = blender ? '#232323' : '#101419';
    for (const button of switches) {
      const label = blender ? 'Classic view' : 'Blender view';
      button.querySelector('span').textContent = label;
      button.title = 'Switch to ' + label;
    }
    const anchor = $(blender ? 'brushCursor' : 'selectedRow');
    anchor.parentElement.insertBefore(tools, anchor);
    view.grid = !blender || grid.getAttribute('aria-pressed') === 'true';
    if (editor.rig) editor.updateHint();
    redraw();
  }
  for (const button of switches) button.addEventListener('click', () => {
    view.finish();
    const layout = view.blender ? 'classic' : 'blender';
    apply(layout);
    try { window.localStorage.setItem(storageKey, layout); } catch { /* Storage is optional. */ }
    // A new Blender session gets a new local port, with its own browser storage.
    if (link) nextWrite = nextWrite.then(() => link.saveView(layout)).catch(() => {
      if (editor.rig) editor.notify('View changed for this session. Could not save the layout preference.');
    });
  });
  grid.addEventListener('click', () => {
    view.grid = !view.grid;
    grid.setAttribute('aria-pressed', String(view.grid));
    redraw();
  });
  // Blender X, Y, Z correspond to glTF X, -Z, Y. Click again for the opposite side.
  view.axesButtons = [...$('axisNav').querySelectorAll('button')];
  for (const [i, button] of view.axesButtons.entries()) button.addEventListener('click', () => {
    if (!view.eye) return;
    const side = [view.eye[0], -view.eye[2], view.eye[1]][i] > 0.9999 ? -1 : 1;
    view.yaw = i === 0 ? side * Math.PI / 2 : i === 1 && side > 0 ? Math.PI : 0;
    view.pitch = i === 2 ? side * Math.PI / 2 : 0;
    redraw();
  });
  apply(saved);
  return {
    connect(client, layout) {
      if (layout === 'classic' || layout === 'blender') {
        link = client;
        apply(layout);
      }
    },
    updateClock() {
      if (!view.blender) return;
      const action = editor.rig.action;
      const duration = action?.getClip().duration || 0;
      const seconds = duration ? editor.time % duration : editor.time;
      const time = Math.floor(seconds * 100);
      if (time === lastTime && duration === clipLength) return;
      lastTime = time;
      clipLength = duration;
      clock.textContent = (time / 100).toFixed(2) + (duration ? ' / ' + duration.toFixed(2) : '') + ' s';
    },
  };
}
