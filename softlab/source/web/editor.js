import { bindComparison } from './compare.js';
import { bindProjects } from './project-ui.js';
import { unpackProject, restoreProject } from './project.js';
import { previewRefresh, confirmRefresh } from './project-refresh.js';
import {bindQuickStart, importAdvice} from './getting-started.js';
import capeProject from './Mica-Cape.softlab';
import { bindReport,FrameWindow } from './diagnostics.js';
import { bindTimeline } from './blend-timeline.js';
import { bindPlayback } from './playback.js';
import { bindOverrides } from './override-ui.js';
import { fabricActive, skinActive } from './surface.js';
import { bindClothing } from './surface-ui.js';
import { motionSpec, trackFor } from './blend-keys.js';
import { pairFor } from './preset-pairs.js';
import { showLocalState } from './blender.js';
import { bindBake } from './bake-dialog.js';
import { Rig } from './rig.js';
import { solverFile } from './solver.js';
import { bindMeshPanel } from './mesh-panel.js';
import { Regions, maxRegions, physicsSliders, displayPhysics } from './regions.js';
import { bindBonePaint } from './bone-paint-ui.js';
import { bindPresets } from './preset-ui.js';
import { RigView } from './rig-view.js';
import { bindLayout } from './layout.js';
import { icon } from './icons.js';

const $ = (id) => document.getElementById(id);
const click = (id, fn) => $(id).addEventListener('click', fn);
const sliders = ['brushSize', 'brushWeight', 'brushFalloff', 'smoothStrength', ...physicsSliders];
const fmt = (n) => n.toLocaleString('en-US');
function showSlider(id) {
  const r = $(id), value = +r.value;
  r.style.setProperty('--fill', (100 * (value - r.min)) / (r.max - r.min) + '%');
  r.closest('label').querySelector('output').textContent =
    id === 'brushSize' ? value + ' px' : displayPhysics(id, value);
}
const solver = solverFile();
const getBytes = async (name) => {
  const response = await fetch(name);
  if (!response.ok) throw new Error('Missing ' + name + ' in the add-on. Reinstall SoftLab from the ZIP.');
  return response.arrayBuffer();
};
function addOption(parent, text, value) {
  const o = document.createElement('option');
  o.value = value;
  o.textContent = text;
  parent.append(o);
}
function group(select, title) {
  const g = document.createElement('optgroup');
  g.label = title;
  select.append(g);
  return g;
}
function choices(name, value) {
  for (const node of document.querySelectorAll('[data-' + name + ']'))
    node.setAttribute('aria-pressed', node.dataset[name] === String(value));
}
export class CharacterEditor {
  constructor() {
    this.busy = false;
    this.view = new RigView(this);
    this.comparison = bindComparison(this);
    bindReport(this);
    this.bind();
    this.layout = bindLayout(this);
    this.bonePaint = bindBonePaint(this);
    this.timeline = bindTimeline(this);
    this.playback = bindPlayback(this);
    this.overrides = bindOverrides(this);
    this.meshes = bindMeshPanel(this);
    this.clothing = bindClothing(this);
    this.presets = bindPresets(this);
    this.projects = bindProjects(this);
    this.quickStart=bindQuickStart(this);
  }
  notify(message) {
    const node = $('rigNotice');
    node.textContent = message;
    node.hidden = false;
    clearTimeout(this.timer);
    this.timer = setTimeout(() => (node.hidden = true), 3600);
  }
  status(text, error = false) {
    $('importMessage').hidden = !text;
    $('importMessage').textContent = text;
    $('importMessage').classList.toggle('error', error);
  }
  open(loading = false) {
    this.status('');
    $('importBox').classList.toggle('opening', loading);
    $('importTitle').textContent = loading ? 'Opening in SoftLab' : 'Open in SoftLab';
    $('dismissImport').hidden = !this.rig;
    $('replaceWarning').hidden = loading || !this.regions?.hasWork;
    $('sampleLinkTip').hidden = loading || !this.rig?.blenderLink;
    $('refreshGlb').hidden = loading || !this.rig;
    if (!$('importBox').open) $('importBox').showModal();
  }
  async load(file, sample = file ? null : 'mica', refresh = false) {
    const mica = sample === 'mica';
    let filename = file?.name || 'Mica.glb';
    if (this.busy || this.baking) return;
    this.measurement?.reset();
    this.open(true);
    this.busy = true;
    $('pickGlb').disabled = $('sampleRig').disabled = true;
    const token = (this.token = Symbol());
    try {
      // Finish the old rig while its masks and controls are still valid.
      // Keep a failed transfer recoverable until the user chooses to leave.
      const sync = this.rig?.blenderLink?.sync;
      if (this.rig) {
        this.view.finish();
        this.presets.finishBlend();
        if (sync?.pending()) {
          this.status('Waiting for Blender to confirm your region edits…');
          const ok = await sync.settle();
          if (token !== this.token || !$('importBox').open) return;
          if (!ok && !window.confirm('Blender has not confirmed the latest region edits. Continue and risk losing them? Cancel to save a project backup first.')) {
            this.open();
            this.status('Your character is still open. Save a backup before switching.');
            return;
          }
        }
        if (this.projects.recovery.unsaved) {
          this.status('Finishing local recovery…');
          const ok = await this.projects.recovery.settle();
          if (token !== this.token || !$('importBox').open) return;
          if (!ok && !window.confirm('The local recovery copy could not be saved. Continue without it? Cancel to save a project backup first.')) {
            this.open();
            this.status('Your character is still open. Save a backup before switching.');
            return;
          }
        }
      }
      let project, projectFile;
      if (refresh && (!this.rig || !/\.glb$/i.test(filename)))
        throw Error('Choose the same character re-exported with new animations as a GLB.');
      if (file && /\.softlab$/i.test(filename)) {
        this.status('Checking project and embedded character…');
        const decoded = await unpackProject(file);
        if (token !== this.token || !$('importBox').open) return;
        project = decoded.project;
        projectFile = filename;
        filename = project.setup.file;
        file = { name: filename, size: decoded.source.byteLength, arrayBuffer: async () => decoded.source };
      }
      if (file && !/\.glb$/i.test(file.name)) throw new Error('Choose a .glb character or a .softlab project.');
      if (file?.size > 180 * 1024 * 1024) throw new Error('Please use a file under 180 MB.');
      this.status('Reading meshes and skin weights…');
      const [data, mod] = await Promise.all([
        file ? file.arrayBuffer() : getBytes(filename),
        this.module || getBytes(solver).then((b) => WebAssembly.compile(b)),
      ]);
      if (token !== this.token || !$('importBox').open) return;
      this.module = mod;
      const r = await Rig.load(data, filename, mod);
      if (token !== this.token || !$('importBox').open) {
        r.dispose();
        return;
      }
      let regions;
      try {
        if (refresh) {
          const proposal = previewRefresh(this.rig, r, this.projects.snapshot());
          if (proposal.same) {
            r.dispose();
            this.open();
            this.status('This GLB is identical. All regions and bakes are already current.');
            return;
          }
          if (!confirmRefresh(proposal, !!this.rig.blenderLink)) {
            r.dispose();
            this.open();
            this.status('Animation update cancelled. Your current project is unchanged.');
            return;
          }
          project = proposal.project;
        }
        regions = project ? restoreProject(r, project) : new Regions(r);
      } catch (error) {
        r.dispose();
        throw error;
      }
      this.rig?.blenderLink?.sync?.dispose();
      this.releaseBakes?.();
      this.rig?.dispose();
      this.rig = r;
      this.followedRig = null;
      this.timing = null;
      this.lastError = null;
      showLocalState(r);
      document.title = r.fileName + ' · SoftLab';
      $('fps').removeAttribute('title');
      for (const id of ['characterApp', 'status', 'fps', 'guide', 'importGlb', 'saveProject', 'bakeGlb', 'switchView'])
        $(id).hidden = false;
      this.regions = regions;
      this.tool = 'paint';
      this.meshes.attach(r);
      this.view.attach(r);
      this.time = 0;
      this.playback.attach();
      this.view.bones = false;
      $('boneOverlay').disabled = !r.bones.length;
      $('boneOverlay').setAttribute('aria-pressed', 'false');
      $('rigFileName').textContent = r.fileName;
      $('rigFileName').title = r.fileName;
      $('rigInfo').textContent =
        fmt(r.n) + ' vertices · ' + fmt(r.parts.length) + ' meshes · ' + fmt(r.bones.length) + ' bones';
      for (const id of sliders) $(id).value = $(id).defaultValue;
      $('enableRig').checked = true;
      $('soloPart').checked = false;
      $('rigRate').value = 1;
      const list = $('rigPart');
      list.replaceChildren();
      const meshes = group(list, 'Meshes');
      r.parts.forEach((p, i) => addOption(meshes, p.label, 'mesh:' + i));
      if (r.bones.length) {
        const bones = group(list, 'Bones · skin weights');
        r.bones.forEach((b, i) =>
          addOption(bones, b.userData.name || b.name || 'Bone ' + (i + 1), 'bone:' + i),
        );
      }
      const motion = $('rigMotion');
      motion.replaceChildren();
      addOption(motion, 'Rest pose', 'rest');
      addOption(motion, 'Test sway', 'sway');
      const counts = new Map();
      for (const c of r.clips) counts.set(c.name, (counts.get(c.name) || 0) + 1);
      for (const [i, clip] of r.clips.entries()) {
        const label = clip.name || 'Animation ' + (i + 1);
        addOption(motion, counts.get(clip.name) > 1 ? (i + 1) + ' · ' + label : label, 'clip-' + i);
      }
      if (mica) {
        list.value = 'mesh:2';
        r.partWeights('mesh:2', 'replace');
        this.bonePaint.example();
      }
      this.solo();
      this.showRegion();
      this.overrides.render();
      this.regionTab(false);
      this.selectTool('paint');
      this.display(0);
      this.setPlaying(false);
      this.projects.activate(r, project, projectFile);
      $('rigPanel').scrollTop = 0;
      this.quickStart.loaded(r);
      $('importBox').close();
      $('rigNotice').hidden = true;
      if (mica) this.notify('Mica’s belly is selected. Choose Hop and press C to compare.');
      else if (!r.bones.length)
        this.notify('No skin found. Paint the static surface and preview it with Test sway.');
      else if (r.skipped || r.missingTexture)
        this.notify('Some textures were unavailable. Using material colours for those parts.');
      else this.notify('Try a body preset in Physics or paint your own region.');
      if (project) this.notify(refresh ? 'Animations updated. Save a new project to keep your changes.' :
        'Project opened. Press Play to resume from the saved pose.');
      return r;
    } catch (err) {
      if (this.token === token && $('importBox').open) {
        this.lastError = 'LOAD';
        this.open();
        this.status(['Could not open the file.',err.message,importAdvice(err.message,filename)].filter(Boolean).join(' '), true);
      }
    } finally {
      this.busy = false;
      $('pickGlb').disabled = $('sampleRig').disabled = false;
    }
  }
  display(mode) {
    this.view.mode = mode;
    choices('display', mode);
    $('weightKey').hidden = mode === 1;
    this.view.dirty = true;
  }
  selectTool(tool) {
    this.clothing.stop();
    if (tool === 'test' && !this.canTest()) return;
    if (this.view.drag) this.view.finish();
    this.tool = tool;
    if (tool !== 'test' || this.view.blender) this.regionTab(false);
    this.updateHint();
    $('opacityRow').hidden = tool !== 'paint';
    $('smoothRow').hidden = tool !== 'smooth';
    $('falloffRow').hidden = $('symmetryRow').hidden = tool === 'test';
    $('toolTipText').hidden = tool !== 'test';
    $('radiusCaption').textContent = tool === 'test' ? 'Grab radius' : 'Brush radius';
    $('brushSize').setAttribute('aria-label', $('radiusCaption').textContent);
    if (tool === 'test') {
      this.display(1);
      if (this.rig.totalSelected) this.setPlaying(true);
    } else {
      this.setPlaying(false);
      if (this.view.mode === 1) this.display(0);
    }
    this.view.cursor.hidden = true;
    this.view.dirty = true;
  }
  setPlaying(on) {
    if(on) this.clothing.stop();
    if(on) (this.frameWindow ??= new FrameWindow()).reset();
    if(!on) this.measurement?.stop();
    this.playing = on;
    this.playback?.playing(on);
    this.acc = 0;
    this.last = this.fpsSince = performance.now();
    this.frames = 0;
    this.simMs = 0;
    this.viewMs = 0;
    $('rigPlay').innerHTML = icon(on ? 'pause' : 'play');
    $('rigPlay').setAttribute('aria-label', on ? 'Pause' : 'Play');
    $('status').classList.toggle('paused', !on);
    this.view.dirty = true;
    $('state').textContent = on ? 'Running' : 'Paused';
    $('fps').textContent = '— FPS';
  }
  updateHint() {
    const canPull = this.rig.totalSelected && this.regions.current.enabled && $('enableRig').checked;
    const tool = this.tuning ? (canPull ? 'test' : 'orbit') : this.tool;
    $('rigStage').dataset.tool = tool;
    for (const el of $('rigTools').querySelectorAll('button')) {
      el.setAttribute('aria-pressed', String(el.dataset.tool === (this.view.blender ? tool : this.tool)));
      if (el.dataset.tool === this.tool) $('toolName').textContent = el.textContent;
    }
    const action = {
      test: 'Pull the selected region',
      paint: 'Paint on the model',
      erase: 'Erase on the model',
      smooth: 'Brush over an edge to blend weights',
      orbit: 'Drag to orbit',
    };
    const mirrored = this.rig.symmetry && (tool === 'paint' || tool === 'erase' || tool === 'smooth');
    $('rigHint').textContent =
      (mirrored ? 'X Symmetry  ·  ' : '') + action[tool] + (tool === 'orbit' ? '' : '  ·  Drag background to orbit') + '  ·  Shift + drag to pan';
    if (this.comparison.active) $('rigHint').textContent = tool === 'orbit'
      ? 'Orbit either view  ·  Shift + drag to pan  ·  C to close comparison'
      : (mirrored ? 'X Symmetry  ·  ' : '') + action[tool] + ' on the right  ·  Orbit on the left  ·  C to exit';
    if (this.pinTool) $('rigHint').textContent = (this.pinTool==='pin'?'Paint':'Erase')+' pins on the selected fabric'+
      (this.comparison.active?' on the right':'')+'  ·  Shared across clips  ·  Right-drag to orbit';
    if (this.comparison.holding) $('rigHint').textContent = 'Original animation  ·  Release to return';
  }
  regionTab(physics) {
    this.tuning = physics;
    this.updateHint();
    this.view.cursor.hidden = true;
    $('regionSelection').hidden = physics;
    $('regionPhysics').hidden = !physics;
    $('editWeights').setAttribute('aria-pressed', String(!physics));
    $('editPhysics').setAttribute('aria-pressed', String(physics));
  }
  showRegion() {
    this.clothing.render();
    const regions = this.regions,
      active = regions.current;
    $('brushSymmetry').checked = active.parameters.brushSymmetry;
    for (const id of sliders) $(id).value = active.parameters[id];
    this.parameters(undefined, true);
    $('characterApp').style.setProperty('--activeRegion', active.color);
    $('weightName').textContent = active.name;
    $('physicsName').textContent = active.name;
    $('physicsName').title = active.name;
    const list = $('regionList');
    const scroll = list.scrollTop;
    list.replaceChildren();
    for (const [i, entry] of regions.items.entries()) {
      const chosen = regions.index === i;
      const row = document.createElement('div');
      row.className = 'regionRow' + (chosen ? ' chosen' : '');
      row.style.setProperty('--swatch', entry.color);
      const select = document.createElement('button');
      select.className = 'selectRegion';
      select.setAttribute('aria-pressed', String(chosen));
      select.setAttribute('aria-label', 'Select ' + entry.name);
      select.title = entry.name;
      const name = document.createElement('span'),
        count = document.createElement('span');
      name.className = 'regionLabel';
      name.textContent = entry.name;
      count.className = 'regionCount';
      select.append(name, count);
      select.onclick = () => {
        if (chosen) return;
        this.view.finish();
        regions.choose(i);
        if (!this.tuning && this.tool === 'test' && (!entry.enabled || !entry.count))
          this.selectTool('paint');
        this.showRegion();
        list.querySelector('.chosen .selectRegion').focus({ preventScroll: true });
      };
      row.append(select);
      if (chosen) {
        for (const [action, glyph] of [
          ['Rename', 'pencil'],
          ['Delete', 'trash'],
        ]) {
          if (action === 'Delete' && regions.items.length === 1) continue;
          const button = document.createElement('button');
          button.className = 'regionAction region' + action;
          button.title = action + ' region';
          button.setAttribute('aria-label', action + ' region');
          button.innerHTML = icon(glyph);
          button.onclick = () => this.editRegion(action === 'Delete');
          row.append(button);
        }
      }
      const toggle = document.createElement('label');
      toggle.className = 'toggle';
      toggle.title = 'Enable physics for ' + entry.name;
      toggle.innerHTML = '<input type="checkbox" role="switch"><span class="track"></span>';
      const checkbox = toggle.firstElementChild;
      checkbox.setAttribute('aria-label', toggle.title);
      checkbox.checked = entry.enabled;
      checkbox.onchange = () => {
        this.view.finish();
        regions.enable(i, checkbox.checked);
        if (chosen && !entry.enabled && this.tool === 'test' && !this.tuning) {
          const running = this.playing;
          this.selectTool('paint');
          this.setPlaying(running);
        }
        this.refreshCount();
      };
      row.append(toggle);
      list.append(row);
    }
    list.scrollTop = scroll;
    const row = list.children[regions.index];
    const delta = row.getBoundingClientRect().top - list.getBoundingClientRect().top;
    if (delta < 0) list.scrollTop += delta;
    else if (delta + row.offsetHeight > list.clientHeight)
      list.scrollTop += delta + row.offsetHeight - list.clientHeight;
    $('addRegion').disabled = regions.items.length >= maxRegions;
    $('addRegion').title = 'Create a new empty region (up to ' + maxRegions + ')';
    this.refreshCount();
  }
  editRegion(deleting) {
    this.view.finish();
    const region = this.regions.current;
    this.deleting = deleting;
    $('regionTitle').textContent = deleting ? 'Delete region?' : 'Rename region';
    $('regionPrompt').hidden = !deleting;
    $('regionPrompt').textContent =
      'Remove “' + region.name + '” and its weights and settings? Other regions will be kept.';
    $('regionError').hidden = true;
    $('confirmRegion').textContent = deleting ? 'Delete' : 'Rename';
    $('confirmRegion').classList.toggle('danger', deleting);
    const input = $('regionName');
    input.hidden = input.disabled = deleting;
    input.value = region.name;
    $('regionDialog').showModal();
    if (deleting) $('cancelRegion').focus();
    else input.select();
  }
  refreshCount() {
    const n = this.rig.totalSelected,
      regions = this.regions,
      active = regions.current;
    this.updateHint();
    this.bonePaint.refresh();
    $('selectionCount').textContent = fmt(n) + ' selected · ' + ((100 * n) / this.rig.n).toFixed(1) + '%';
    $('clearMask').disabled = $('smoothMask').disabled = $('frameMask').disabled = !n;
    $('undoMask').disabled = !active.undo.length;
    $('redoMask').disabled = !active.redo.length;
    const all = $('enableRig').checked;
    const loose=!regions.surface?.muted && regions.surfaceStats?.loose;
    $('simulatedCount').textContent = all ? (loose ? fmt(regions.simulated)+' painted · '+fmt(loose)+' cloth' :
      fmt(regions.simulated) + ' simulated') : 'Physics off';
    $('simulatedCount').title = 'Painted and loose vertex counts can overlap';
    $('regionState').hidden = all && active.enabled && !!n;
    $('regionState').textContent = !all
      ? 'Turn on All physics to preview your settings.'
      : !active.enabled
        ? 'This region is muted. Use its switch to enable it.'
        : !n
          ? (loose ? 'Clothing runs without paint. Paint this region to add body motion.' :
            this.rig.bones.length ? 'Choose a body preset, or paint in Selection.' : 'Use Selection to paint this region.')
          : '';
    for (const [i, entry] of regions.items.entries()) {
      const row = $('regionList').children[i];
      row.classList.toggle('muted', !entry.enabled);
      const count = row.querySelector('.regionCount');
      count.textContent = entry.enabled ? (entry.count ? fmt(entry.count) : 'Empty') : 'Off';
      count.title = fmt(entry.count) + ' selected vertices';
    }
    this.view.dirty = true;
  }
  commit(snapshot) {
    this.regions.record(snapshot);
  }
  modify(fn) {
    this.view.finish();
    this.setPlaying(false);
    const r = this.rig,
      before = r.mask.slice(),
      version = r.maskVersion;
    fn();
    if (version === r.maskVersion) {
      r.keepHidden(r.mask,before);
      r.updateWeights();
    }
    if (before.some((x, i) => x !== r.mask[i])) this.commit(before);
    if (this.tool === 'test') this.selectTool('paint');
    this.refreshCount();
    if (this.view.mode === 1) this.display(0);
  }
  history(redo) {
    this.view.finish();
    this.setPlaying(false);
    this.regions.history(redo);
    if (this.tool === 'test') this.selectTool('paint');
    this.refreshCount();
    this.display(0);
  }
  solo() {
    const [type, num] = $('rigPart').value.split(':');
    $('soloPart').disabled = type !== 'mesh';
    if (type !== 'mesh') $('soloPart').checked = false;
    this.rig.isolate($('soloPart').checked ? Number(num) : -1);
    this.view.pickKey = this.view.overlayKey = null;
    this.view.cursor.hidden = true;
    this.view.dirty = true;
    this.meshes.render();
  }
  readPhysics() {
    // Preserve the solver's precision. Only snap for the five UI sliders.
    const effective = this.regions.response(this.regions.current);
    for (const id of physicsSliders) {
      const input = $(id);
      const step = +input.step;
      input.value = +(Math.round(effective[id] / step) * step).toFixed(4);
      showSlider(id);
    }
  }
  showPhysics() {
    this.readPhysics();
    this.bonePaint.refreshBatch();
    this.presets.reflect();
    this.view.dirty = true;
  }
  parameters(switchAs, displayOnly = false) {
    for (const id of sliders) showSlider(id);
    const settings = Object.fromEntries(sliders.map((id) => [id, +$(id).value]));
    settings.brushSymmetry = $('brushSymmetry').checked;
    const fade = settings.brushFalloff;
    $('characterApp').style.setProperty('--brushCore', 100 - fade + '%');
    $('brushFalloff').setAttribute('aria-valuetext',
      fade === 0 ? '0%, hard edge' : fade === 100 ? '100%, soft from the centre' : fade + '% of the radius');
    // Suppress the inner guide when it would overlap the outline or crosshair.
    const fadeRadius = settings.brushSize * fade / 100;
    this.view.cursor.classList.toggle('feathered', fadeRadius >= 3 && settings.brushSize - fadeRadius >= 3);
    // Brush and selection events may run while the controls display a
    // transient keyed response. Never copy it into the static settings.
    const layer = this.regions.current;
    if (this.regions.animated && pairFor(layer))
      for (const id of physicsSliders) settings[id] = layer.parameters[id];
    if (!displayOnly) this.regions.setParameters(settings, switchAs);
    if (this.regions.animated) this.readPhysics();
    this.bonePaint.refreshBatch();
    this.presets.reflect();
    this.view.dirty = true;
  }
  restart() {
    this.clothing.stop();
    this.frameWindow?.reset();
    this.presets.finishBlend();
    const scope = this.regions.profiles.active;
    this.time = 0;
    this.acc = 0;
    this.rig.changeMotion($('rigMotion').value);
    this.clothing.render();
    this.refreshCount();
    this.playback.restart();
    if (scope !== this.regions.profiles.active) {
      this.presets.scopeChanged();
      this.showRegion();
    }
    this.timeline.sync();
    this.overrides.render();
    this.updateHint();
    this.view.dirty = true;
  }
  canTest() {
    if (!this.rig.totalSelected) {
      this.notify(this.regions.surfaceStats?.loose ?
        'Play or scrub to test clothing. Pull and Nudge need a painted region.' :
        'Paint a region or select a part first.');
      return false;
    }
    if (!this.regions.current.enabled) {
      this.notify('Turn on the selected region to test it.');
      return false;
    }
    if (!$('enableRig').checked) {
      this.notify('Enable soft-body physics to test the selection.');
      return false;
    }
    return true;
  }
  nudge() {
    if (!this.canTest()) return;
    this.playback.interact();
    this.rig.e.ch_kick(1.12, 3.38, 0.45);
    this.setPlaying(true);
  }
  advance(steps) {
    if (this.playback.advance(steps)) return steps;
    // The normal transport already slices work. Limit uncached edits
    // and impulses too, while preserving the fixed integration interval.
    if(this.regions.surfaceStats?.panels>=3000 && !this.regions.surface.muted)
      steps=Math.min(steps,this.editBudget || 1);
    const started=performance.now(),consumed=steps;
    const enabled = $('enableRig').checked;
    if (!this.timeline.advance(steps, enabled)) {
      // Live cloth edits and manual tests use the same fixed integration
      // interval as cached scrubbing and export, even on a slow display.
      if (enabled && !this.regions.surface?.muted && (fabricActive(this.regions) || skinActive(this.regions) || this.regions.surfaceStats?.loose || (this.regions.surface?.contact?.swept && this.regions.surface.contact.mode!=='off')) && steps>1) {
        for (let n=1;n<steps;++n) {
          this.time+=1/120;
          if (this.rig.motion!=='rest') this.rig.poseAt(this.time,true);
          this.rig.e.ch_bake_step();
        }
        steps=1;
      }
      this.time += steps / 120;
      if (this.rig.motion !== 'rest') this.rig.poseAt(this.time);
      if (enabled) this.rig.e.ch_advance(steps);
      else this.rig.e.ch_follow();
      this.timeline.position();
    }
    ++this.rig.shapeVersion;
    if (!enabled) this.followedRig = this.rig.shapeVersion;
    this.playback.liveAdvance(consumed);
    this.view.dirty = true;
    this.editBudget=Math.max(1,Math.min(12,Math.floor(8*consumed/Math.max(.1,performance.now()-started))));
    return consumed;
  }
  frame(now) {
    if (this.baking) return;
    try {
      this.presets.flushBlend();
      const frameStart=performance.now();
      if (this.playback.pump()) this.acc = 0;
      else if (this.playing) {
        this.acc = Math.min(20, this.acc + clampTime(now - this.last) * 0.12 * +$('rigRate').value);
        const steps = Math.min(20, Math.floor(this.acc));
        if (steps > 0) {
          this.acc -= this.advance(steps);
        }
      }
      const sim=performance.now()-frameStart;
      if(this.playing) this.simMs+=sim;
      this.last = now;
      if (this.view.dirty) {
        const t = performance.now();
        this.view.draw();
        if(this.playing) {
          const canvas=this.view.gpu ? this.view.glCanvas : this.view.layer;
          if(document.hidden) this.frameWindow?.reset();
          else this.frameWindow?.draw(now,this.comparison.active?2:1,canvas.width,canvas.height);
        }
        this.clothing.reportContacts(now);
        this.layout.updateClock();
        const draw=performance.now()-t;
        this.viewMs += draw;
        this.measurement?.sample(now,sim,draw);
        ++this.frames;
      }
      if (this.playing && now - this.fpsSince > 800) {
        const fps = (this.frames * 1000) / (now - this.fpsSince);
        if (this.frames) this.timing = { fps, sim: this.simMs / this.frames, draw: this.viewMs / this.frames,
          panes: this.comparison.active ? 2 : 1, window:this.frameWindow?.summary() };
        $('fps').textContent = Math.round(fps) + ' FPS';
        if (this.frames)
          $('fps').title =
            'Main thread per frame · Animation and physics ' +
            (this.simMs / this.frames).toFixed(1) +
            ' ms · Drawing and submission ' +
            (this.viewMs / this.frames).toFixed(1) +
            ' ms. GPU execution and display time are excluded.';
        const budget = Math.min(46, 90 * +$('rigRate').value);
        if (this.view.quality === 'auto' && fps < budget) this.view.autoFast = true;
        this.frames = 0;
        this.simMs = 0;
        this.viewMs = 0;
        this.fpsSince = now;
      }
    } catch (err) {
      this.view.dirty = false;
      this.playback.cancel();
      this.setPlaying(false);
      this.lastError = 'PREVIEW';
      this.notify('Preview stopped. ' + err.message);
      console.error(err);
    }
  }
  save() {
    this.view.finish();
    const r = this.rig,
      data = {
        ...this.regions.save(),
        motion: r.motion,
        rate: $('rigRate').value,
        enabled: $('enableRig').checked,
      };
    const a = document.createElement('a');
    a.download = r.fileName.replace(/\.glb$/i, '') + '.softlab.json';
    a.href = URL.createObjectURL(new Blob([JSON.stringify(data)], { type: 'application/json' }));
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 5000);
  }
  async restore(file) {
    const r = this.rig;
    try {
      if (file.size > 96 * 1024 ** 2)
        throw Error('Choose a SoftLab setup JSON.');
      const data = JSON.parse(await file.text());
      if (this.rig !== r || !r || $('bakeDialog').open) return;
      this.view.finish();
      this.regions.load(data);
      this.projectBake.restore(null);
      this.showSetup(data);
      this.projects.edited();
      this.notify('Setup loaded. Press play to preview.');
    } catch (err) {
      this.notify(err.message);
    }
  }
  showSetup(data) {
    this.setPlaying(false);
    this.selectTool('paint');
    this.display(0);
    $('enableRig').checked = data.enabled !== false;
    if ([...$('rigMotion').options].some((o) => o.value === data.motion))
      $('rigMotion').value = data.motion;
    else if (this.regions.blendTracks.length || this.regions.profiles.entries.size) {
      const motions = [...$('rigMotion').options];
      const keyed = motions.find(o => o.value.startsWith('clip-') &&
        this.regions.profiles.forId(motionSpec(this.rig, o.value)?.id)) ||
        motions.find(o => o.value.startsWith('clip-') && trackFor(this.rig, o.value)) ||
        motions.find(o => trackFor(this.rig, o.value));
      if (keyed) $('rigMotion').value = keyed.value;
    }
    if ([...$('rigRate').options].some((o) => o.value === data.rate)) $('rigRate').value = data.rate;
    $('soloPart').checked = false;
    this.solo();
    this.showRegion();
    this.restart();
  }
  bind() {
    bindBake(this);
    click('editWeights', () => {
      this.view.finish();
      if (
        this.tool === 'test' &&
        (!this.regions.current.enabled || !this.rig.totalSelected || !$('enableRig').checked)
      )
        this.selectTool('paint');
      this.regionTab(false);
    });
    click('editPhysics', () => {
      this.view.finish();
      this.regionTab(true);
    });
    click('regionGuide', () => $('rigHelp').showModal());
    click('addRegion', () => {
      this.view.finish();
      this.regions.add();
      this.selectTool('paint');
      this.showRegion();
      this.notify('Choose a body preset in Physics to auto-paint, or use a brush.');
    });
    click('cancelRegion', () => $('regionDialog').close());
    $('regionForm').onsubmit = (event) => {
      event.preventDefault();
      try {
        if (this.deleting) this.regions.remove();
        else this.regions.rename($('regionName').value);
      } catch (error) {
        $('regionError').textContent = error.message;
        $('regionError').hidden = false;
        return;
      }
      $('regionDialog').close();
      if (
        !this.tuning &&
        this.tool === 'test' &&
        (!this.regions.current.enabled || !this.regions.current.count)
      )
        this.selectTool('paint');
      this.showRegion();
    };
    $('rigQuality').onchange = () => {
      this.view.quality = $('rigQuality').value;
      this.view.autoFast = this.rig.f > 500000;
      this.view.dirty = true;
      this.frames = 0;
      this.simMs = 0;
      this.viewMs = 0;
      this.fpsSince = performance.now();
    };
    click('importGlb', () => this.open());
    click('pickGlb', () => $('glbFile').click());
    click('sampleRig', () => this.load(null, 'mica'));
    click('sampleCape', () => {
      if(this.busy || this.baking) return;
      if(this.regions?.hasWork && !window.confirm('Open the layered cape project? Save your current work first. This replaces the editor session.')) return;
      this.load(Object.assign(new Blob([capeProject]),{name:'Mica-Cape.softlab'}));
    });
    click('dismissImport', () => {
      if (this.rig) $('importBox').close();
    });
    $('importBox').addEventListener('cancel', (event) => {
      if (!this.rig) event.preventDefault();
    });
    $('importBox').addEventListener('close', () => { if (!$('importBox').open) this.token = null; });
    $('glbFile').onchange = (e) => {
      const f = e.target.files[0];
      e.target.value = '';
      if (f) this.load(f);
    };
    click('loadSetup', () => $('jsonFile').click());
    $('jsonFile').onchange = (e) => {
      const f = e.target.files[0];
      e.target.value = '';
      if (f) this.restore(f);
    };
    click('saveSetup', () => this.save());
    click('guide', () => $('rigHelp').showModal());
    click('closeRigHelp', () => $('rigHelp').close());
    for (const el of document.querySelectorAll('[data-tool]'))
      el.onclick = () => this.selectTool(el.dataset.tool);
    for (const el of document.querySelectorAll('[data-display]'))
      el.onclick = () => {
        this.comparison.chooseMode();
        this.display(+el.dataset.display);
      };
    click('boneOverlay', () => {
      this.view.bones = !this.view.bones;
      $('boneOverlay').setAttribute('aria-pressed', this.view.bones);
      this.view.dirty = true;
    });
    click('rigFit', () => this.view.home());
    click('rigIn', () => this.view.magnify(1.28));
    click('rigOut', () => this.view.magnify(1 / 1.28));
    click('frameMask', () => this.view.focus());
    click('undoMask', () => this.history(false));
    click('redoMask', () => this.history(true));
    click('clearMask', () => this.modify(() => this.rig.clearVisible()));
    click('smoothMask', () => this.modify(() => this.rig.e.ch_smooth()));
    for (const [id, action] of [
      ['replacePart', 'replace'],
      ['addPart', 'add'],
      ['removePart', 'subtract'],
    ])
      click(id, () => this.modify(() => this.rig.partWeights($('rigPart').value, action)));
    $('rigPart').onchange = $('soloPart').onchange = () => this.solo();
    $('rigMotion').onchange = () => {
      this.restart();
      this.setPlaying(true);
    };
    $('enableRig').onchange = () => {
      this.clothing.stop();
      this.view.finish();
      this.regions.notifyChange();
      this.rig.e.ch_reset();
      ++this.rig.shapeVersion;
      this.playback.resume();
      this.refreshCount();
      this.view.dirty = true;
    };
    for (const id of sliders) $(id).oninput = () =>
      this.parameters(physicsSliders.includes(id) ? this.presets.keepPair() : undefined);
    $('brushSymmetry').onchange = () => {
      this.view.finish();
      this.parameters();
      this.updateHint();
      if (!this.view.cursor.hidden) this.view.cursorAt(this.view.cursorX, this.view.cursorY);
      if (this.rig.symmetry && !this.rig.mirrorPairs)
        this.notify('No matching left and right vertices found. Strokes will stay on one side.');
    };
    click('rigPlay', () => this.setPlaying(!this.playing));
    click('rigStep', () => {
      if (this.playback.step(1)) return;
      this.setPlaying(false);
      this.advance(1);
    });
    click('rigRestart', () => this.restart());
    click('nudge', () => this.nudge());
    click('resetRig', () => {
      this.presets.reset();
      this.notify('Physics reset for ' + this.regions.current.name + '.');
    });
    document.addEventListener('dragover', (e) => {
      if (!e.dataTransfer.types.includes('Files')) return;
      e.preventDefault();
      $('dropOverlay').hidden = !!document.querySelector('dialog[open]');
      $('pickGlb').classList.add('dragging');
    });
    const end = () => {
      $('dropOverlay').hidden = true;
      $('pickGlb').classList.remove('dragging');
    };
    document.addEventListener('dragleave', (e) => {
      if (!e.relatedTarget) end();
    });
    document.addEventListener('drop', (e) => {
      e.preventDefault();
      end();
      if (this.busy || document.querySelector('dialog[open]:not(#importBox)')) return;
      const f = e.dataTransfer.files[0];
      if (!f) return;
      if (this.rig && /\.json$/i.test(f.name)) {
        this.restore(f);
        return;
      }
      if (this.regions?.hasWork && !$('importBox').open) {
        this.open();
        this.status('Drop the file here again to replace the current project.');
        return;
      }
      this.load(f);
    });
    window.addEventListener('keydown', (e) => {
      if (!this.rig || document.querySelector('dialog[open]') || e.target === $('meshSearch')) return;
      if (e.altKey && !e.ctrlKey && !e.metaKey && e.key.toLowerCase() === 'h') {
        e.preventDefault();
        if (!e.repeat) this.meshes.showAll();
        return;
      }
      if (e.altKey ||
          e.target === $('keySeconds') || e.target === $('previewTime') ||
          e.target === $('frameNumber') || e.target === $('previewFps')) return;
      const key = e.key.toLowerCase();
      if(this.pinTool && key==='escape') { e.preventDefault(); this.clothing.stop(); return; }
      if (key === 'escape' && this.playback.cancel()) { e.preventDefault(); return; }
      if (e.ctrlKey || e.metaKey) {
        if (key === 's' || key === 'o') {
          e.preventDefault();
          if (!e.repeat) $(key === 's' ? 'saveProject' : 'importGlb').click();
          return;
        }
        if (key === 'z' || key === 'y') {
          e.preventDefault();
          const redo=key==='y' || e.shiftKey;
          $(this.pinTool ? (redo?'redoPins':'undoPins') : (redo?'redoMask':'undoMask')).click();
        }
        return;
      }
      const motionShortcut = e.target === $('rigMotion') && (key === 'c' || key === 'o');
      if ((e.target.matches('select') && !motionShortcut) || (key === ' ' && e.target.matches('button,input,summary') &&
          e.target !== $('motionScrub') && e.target !== $('keyTime'))) return;
      if (['c','o','escape'].includes(key)) {
        e.preventDefault();
        if (motionShortcut) $('rigScene').focus({ preventScroll: true });
        this.comparison.key(e);
        return;
      }
      if (['1','2','3'].includes(key)) this.comparison.chooseMode();
      const fn = {
        h: () => { if (!e.repeat) this.meshes.hideSelected(); },
        b: () => this.selectTool('paint'),
        e: () => this.selectTool('erase'),
        s: () => this.selectTool('smooth'),
        x: () => {
          if (!e.repeat && !this.tuning && this.tool !== 'test' && !this.view.drag)
            $('brushSymmetry').click();
        },
        t: () => this.selectTool('test'),
        n: () => this.nudge(),
        f: () => this.view.home(),
        r: () => this.restart(),
        ' ': () => this.setPlaying(!this.playing),
        '.': () => $('rigStep').click(),
        ',': () => this.playback.step(-1),
        '[': () => this.playback.stepFrame(-1),
        ']': () => this.playback.stepFrame(1),
        1: () => this.display(0),
        2: () => this.display(1),
        3: () => this.display(2),
        '?': () => $('rigHelp').showModal(),
        '=': () => this.view.magnify(1.2),
        '+': () => this.view.magnify(1.2),
        '-': () => this.view.magnify(1 / 1.2),
      }[key];
      if (fn) {
        e.preventDefault();
        fn();
      }
    });
  }
}
function clampTime(ms) {
  return Math.min(100, Math.max(0, ms));
}
