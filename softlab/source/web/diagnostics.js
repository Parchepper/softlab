import pkg from '../package.json' with { type: 'json' };

// Allowlist every output, even error values. Never copy raw exceptions,
// model data, names, paths, URLs, connection credentials or browser metadata.
const number = x => Number.isFinite(x) && x >= 0 ? Math.round(x * 10) / 10 : 0;
export function report(editor) {
  const { rig, view, timing, lastError } = editor;
  return [
    'SoftLab ' + pkg.version,
    (view.gpu ? 'WebGL 2' : 'Software') + ' · ' + (editor.comparison.active ? 2 : 1) + ' viewport(s)',
    number(rig.n) + ' vertices · ' + number(rig.f) + ' triangles',
    number(editor.regions.items.length) + ' regions · ' + number(editor.regions.simulated) + ' active vertices',
    ...(editor.regions.surfaceStats ? ['Clothing · '+number(editor.regions.surfaceStats.fitted)+' fitted · '+
      number(editor.regions.surfaceStats.loose)+' loose · '+(editor.regions.surface.contact?.mode || 'off')] : []),
    timing ? number(timing.fps) + ' fps · ' + number(timing.panes) + ' viewport(s) at last measurement' : 'Play for one second to measure timing',
    timing ? 'CPU per frame · ' + number(timing.sim) + ' ms simulation · ' + number(timing.draw) + ' ms drawing and submission' : '',
    'Last error · ' + (['LOAD','PREVIEW','BAKE','SEND','SETUP','GRAPHICS'].includes(lastError) ? lastError : 'none'),
  ].filter(Boolean).join('\n');
}

export function bindReport(editor) {
  const $ = id => document.getElementById(id);
  const panel = $('support'), field = $('supportText'), status = $('copyResult');
  panel.ontoggle = () => {
    status.textContent = '';
    if (panel.open && editor.rig) field.value = report(editor);
  };
  $('rigHelp').addEventListener('close', () => { panel.open = false; });
  $('copyReport').onclick = async () => {
    try {
      await navigator.clipboard.writeText(field.value);
      status.textContent = 'Copied';
    } catch {
      field.focus();
      field.select();
      status.textContent = 'Selected · Press Ctrl+C or ⌘C';
    }
  };
}
