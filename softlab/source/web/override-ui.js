import { clipId } from './overrides.js';
import { trackFor } from './blend-keys.js';

const $ = id => document.getElementById(id);

export function bindOverrides(editor) {
  const panel = $('clipSettings'), toggle = $('clipOverride'), source = $('copySource');
  const copy = $('copyOverride'), reset = $('resetOverride');
  const label = () => $('rigMotion').selectedOptions[0]?.textContent || 'Animation';

  function hint() {
    if (panel.hidden) return;
    const l = editor.regions, id = clipId(editor.rig);
    const text = !id ? 'This action has no unique link. Send it separately or open its GLB.' :
      l.profiles.active ? 'Physics and region switches apply to this clip. Paint stays shared.' :
      l.profiles.entries.has(id) ? 'Using character defaults. Turn on to restore your saved settings.' :
      'Changes apply to all animations using character defaults.';
    const msg = text + (trackFor(editor.rig)?.enabled ? ' Turn off Use keys to edit linked sliders.' : '');
    if ($('overrideHint').textContent !== msg) $('overrideHint').textContent = msg;
  }

  function render() {
    const r = editor.rig, l = editor.regions;
    panel.hidden = !r.motion?.startsWith('clip-');
    if (panel.hidden) return;
    const id = clipId(r);
    const enabled = !!l.profiles.forId(id);
    $('clipLabel').textContent = $('clipLabel').title = label();
    $('clipScope').textContent = enabled ? 'Override' : 'Character';
    panel.classList.toggle('overridden', enabled);
    toggle.checked = enabled;
    toggle.disabled = !id;
    const previous = source.value;
    source.replaceChildren(new Option('Copy settings from…', ''));
    for (const option of $('rigMotion').options) {
      const key = clipId(r, option.value);
      if (!key || key === id) continue;
      const extra = l.profiles.forId(key) ? ' · Override' : ' · Character';
      source.add(new Option(option.textContent + extra, option.value));
    }
    if ([...source.options].some(o => o.value === previous)) source.value = previous;
    source.hidden = copy.hidden = source.options.length === 1;
    source.disabled = !id;
    copy.disabled = !id || !source.value;
    reset.disabled = !l.profiles.entries.has(id);
    $('copyOptions').hidden = !id || (source.hidden && reset.disabled);
    hint();
  }

  function edit(action) {
    const r = editor.rig, l = editor.regions;
    if (!r || editor.baking || editor.busy) return;
    const replacing = l.profiles.entries.has(clipId(r));
    if ((action === 'reset' || (action === 'copy' && replacing)) && !window.confirm(
        (action === 'reset' ? 'Discard the override for ' : 'Replace the saved settings for ') +
        label() + '? Paint and blend keys will stay unchanged.')) return render();
    editor.presets.finishBlend();
    editor.view.finish();
    editor.setPlaying(false);
    try {
      l.override(action, source.value);
      editor.presets.scopeChanged();
      editor.showRegion();
      editor.timeline.sync();
      editor.playback.resume();
      editor.updateHint();
      if (action === 'copy') editor.notify('Physics copied to ' + label() + '. Paint and blend keys kept.');
      if (action === 'reset') editor.notify(label() + ' now uses the character defaults.');
    } catch (e) { editor.notify(e.message); }
    render();
  }

  source.onchange = () => { copy.disabled = !source.value; };
  toggle.onchange = () => edit(toggle.checked ? 'on' : 'off');
  reset.onclick = () => edit('reset');
  copy.onclick = () => edit('copy');
  return { render, hint };
}
