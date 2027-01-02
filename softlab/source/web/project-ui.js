import { snapshotProject, packProject, projectName } from './project.js';
import { bindRecovery } from './recovery.js';

const $ = id => document.getElementById(id);
function download(blob, name) {
  const link = document.createElement('a');
  link.href = URL.createObjectURL(blob);
  link.download = name;
  link.click();
  setTimeout(() => URL.revokeObjectURL(link.href), 60000);
}

export function bindProjects(editor) {
  const save = $('saveProject'), open = $('projectFile');
  let saving = false, name;
  function snapshot() {
    const v = editor.view;
    return snapshotProject(editor.rig, {
      enabled: $('enableRig').checked, rate: $('rigRate').value,
      tool: editor.tool, mode: v.mode, time: editor.playback.time, quality: v.quality,
      tuning: editor.tuning, grid: $('floorGrid').getAttribute('aria-pressed') === 'true',
      part: $('rigPart').value, solo: $('soloPart').checked, bones: v.bones,
      yaw: v.yaw, pitch: v.pitch, zoom: v.zoom, camera: [...v.camera],
      ...editor.comparison.snapshot(),
      ...(editor.regions.surface && {clothingView:editor.clothing.snapshot()}),
    }, editor.projectBake.read());
  }
  function consent() {
    return !editor.rig.licensed || window.confirm(
      'This project includes the licensed character and animation in ' + editor.rig.fileName +
      '. Keep the project private. Use Save setup to share settings without the model.\n\nContinue with the full project?');
  }
  let model;
  function archive() {
    const data = snapshot();
    model ??= new Blob([editor.rig.source], { type: 'model/gltf-binary' });
    return packProject(model, data);
  }
  async function saveFile() {
    const r = editor.rig;
    if (!r || saving || editor.busy || editor.baking || !consent()) return;
    const filename = name;
    saving = save.disabled = true;
    save.setAttribute('aria-busy', 'true');
    try {
      editor.presets.finishBlend();
      editor.view.finish();
      editor.notify('Preparing ' + filename + '…');
      const blob = await archive();
      download(blob, filename);
      if (editor.rig === r) editor.notify('Download requested for ' + filename + '. Check your downloads.');
    } catch (err) {
      editor.notify('Could not save the project. ' + err.message);
    } finally {
      saving = save.disabled = false;
      save.removeAttribute('aria-busy');
    }
  }
  save.onclick = saveFile;
  $('pickProject').onclick = () => open.click();
  $('refreshGlb').onclick = () => $('animationFile').click();
  $('animationFile').onchange = e => {
    const file = e.target.files[0];
    e.target.value = '';
    if (file) editor.load(file, null, true);
  };
  open.onchange = e => {
    const file = e.target.files[0];
    e.target.value = '';
    if (file) editor.load(file);
  };
  const recovery = bindRecovery(editor, { archive, consent, download, saveFile });
  // Closing a busy tab cancels browser downloads, bakes and local writes.
  window.addEventListener('beforeunload', event => {
    if (!saving && !editor.baking && !recovery.unsaved) return;
    event.preventDefault();
    event.returnValue = '';
  });
  return {
    snapshot,
    save: saveFile,
    recovery,
    edited: () => recovery.edited(),
    activate(r, project, filename) {
      model = null;
      recovery.pause();
      r.regions.projectChanged = () => recovery.edited();
      name = projectName(filename || r.fileName);
      editor.projectBake.restore(project?.bake);
      if (!project) return editor.clothing.restore();
      const v = project.view, view = editor.view;
      editor.showSetup(project.setup);
      $('rigPart').value = v.part;
      $('soloPart').checked = v.solo;
      editor.solo();
      editor.selectTool(v.tool);
      editor.regionTab(v.tuning);
      $('floorGrid').setAttribute('aria-pressed', String(v.grid));
      view.grid = !view.blender || v.grid;
      editor.display(v.mode);
      editor.setPlaying(false);
      view.quality = $('rigQuality').value = v.quality;
      view.bones = v.bones;
      $('boneOverlay').setAttribute('aria-pressed', String(v.bones));
      view.yaw = v.yaw;
      view.pitch = v.pitch;
      view.zoom = v.zoom;
      view.camera = [...v.camera];
      editor.time = v.time;
      editor.playback.resume();
      editor.comparison.restore(v);
      editor.clothing.restore(v.clothingView);
      view.dirty = true;
    },
  };
}
