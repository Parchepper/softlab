import { blenderSession, openFromBlender } from './blender.js';
import { CharacterEditor } from './editor.js';
import { mountIcons } from './icons.js';

async function launch() {
  const link = blenderSession();
  if (!link) return;
  const notice = document.getElementById('blenderLaunch');
  notice.textContent = 'Connecting to Blender…';
  try {
    // Only the packaged panel from the authenticated local helper belongs here.
    const panel = document.createElement('template');
    panel.innerHTML = await link.panel();
    if (!panel.content.querySelector('#characterApp') || panel.content.querySelector('script,iframe,object'))
      throw Error('Invalid editor panel. Reinstall the Blender add-on.');
    notice.replaceWith(panel.content);
  } catch (err) {
    notice.textContent = err.message;
    return;
  }

  mountIcons();
  const editor = new CharacterEditor();
  function frame(now) {
    if (editor.rig) editor.frame(now);
    requestAnimationFrame(frame);
  }

  document.addEventListener('visibilitychange', () => {
    editor.last = editor.fpsSince = performance.now();
    editor.frames = editor.acc = 0;
  });
  requestAnimationFrame(frame);
  await openFromBlender(editor, link);
}

launch();
