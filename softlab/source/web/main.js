import { openFromBlender } from './blender.js';
import { CharacterEditor } from './editor.js';
import { mountIcons } from './icons.js';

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
openFromBlender(editor).catch((err) => {
  editor.open();
  editor.status(err.message, true);
});
