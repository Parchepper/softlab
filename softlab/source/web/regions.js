// Independent editable masks with one shared simulation. WASM receives one
// staging array on edits or keyed response changes.
import { associateTracks, motionSpec, validateTracks } from './blend-keys.js';
import { validateRecords } from './bake-history.js';
import { setupFormat } from './rig.js';
import { prepareSurface, installSurface, showSurface, contactSettings, fabricSettings, settingsFor } from './surface.js';
import { clipId, ClipProfiles } from './overrides.js';
import { clothingFor,editClothing,rebindClothing,saveClothing,restoreClothing,storeClothing,
  switchClothing,updatePins,linkedPins } from './clothing-profiles.js';

const palette = [
  '#3df9b5',
  '#ffa372',
  '#ba99ff',
  '#59caff',
  '#ff82b8',
  '#ffda62',
  '#8be0f1',
  '#a7ed6e',
  '#fc7972',
  '#799cff',
  '#e3ae81',
  '#e878fc',
  '#78cc98',
  '#d3ddf7',
  '#ecbbfa',
  '#c6cd61',
];
export const maxRegions = palette.length;
export const regionsFormat = 'myolab-regions-v2';
export const defaultSettings = {
  brushSize: 38,
  brushWeight: 100,
  brushFalloff: 40,
  brushSymmetry: false,
  smoothStrength: 50,
  rigStiffness: 28,
  rigDamping: 22,
  rigCohesion: 48,
  rigGravity: 0.45,
  rigTravel: 5,
};
const ranges = {
  brushSize: [5, 150],
  brushWeight: [1, 100],
  brushFalloff: [0, 100],
  smoothStrength: [0, 100],
  // A one-percent blend can split each original slider step into 100.
  rigStiffness: [0, 100, 0.01],
  rigDamping: [0, 100, 0.01],
  rigCohesion: [0, 100, 0.01],
  rigGravity: [0, 2, 0.0005],
  rigTravel: [0.5, 15, 0.005],
};
export const physicsSliders = Object.keys(defaultSettings).filter((key) => key.startsWith('rig'));
export function displayPhysics(id, value) {
  if (id !== 'rigGravity') return value + '%';
  return (value === Number(value.toFixed(2)) ? value.toFixed(2) : String(value)) + ' g';
}

// Presets may cross characters. Require a complete set of physics values,
// and never carry brush, mesh or region state along with them.
export function physicsSettings(input) {
  const result = {};
  for (const key of physicsSliders) {
    const value = input?.[key];
    if (!validNumber(key, value)) throw Error('Invalid or missing physics value for ' + key + '.');
    result[key] = value;
  }
  return result;
}

function validNumber(key, value) {
  const [min, max, step = 1] = ranges[key];
  return Number.isFinite(value) && value >= min && value <= max &&
    Math.abs(value / step - Math.round(value / step)) <= 0.00001;
}

function parameters(obj) {
  const p = { ...defaultSettings };
  if (obj?.brushSymmetry !== undefined) {
    if (typeof obj.brushSymmetry !== 'boolean') throw Error('Invalid brush symmetry.');
    p.brushSymmetry = obj.brushSymmetry;
  }
  for (const id of Object.keys(ranges)) {
    const value = obj?.[id] ?? p[id];
    if (!validNumber(id, value)) throw Error('Invalid region settings.');
    p[id] = value;
  }
  return p;
}
function makeLayer(n, index, name = 'Region ' + (index + 1), values = new Float32Array(n)) {
  return {
    name,
    color: palette[index],
    enabled: true,
    count: 0,
    values,
    parameters: { ...defaultSettings },
    undo: [],
    redo: [],
  };
}
// Match ch_weld without borrowing the active WASM mask while staging layers.
export function weldMask(r, values) {
  let count = 0;
  for (let i = 0; i < r.n; i++) {
    values[i] = values[r.rep[i]];
    if (values[i] > 0.001) count++;
  }
  return count;
}
function checkName(value, regions, except) {
  const name = typeof value === 'string' ? value.trim() : '';
  if (!name || name.length > 40 || /[\x00-\x1F]/.test(name))
    throw Error('Use a name with 1 to 40 characters.');
  if (regions.some((r) => r !== except && r.name.toLowerCase() === name.toLowerCase()))
    throw Error('Another region already has that name.');
  return name;
}
function stageColor(hex) {
  const n = parseInt(hex.slice(1), 16);
  return ((n & 255) << 16) | (n & 0xff00) | (n >> 16);
}
function checkedTarget(value) {
  if (typeof value !== 'string' || !/^[a-z]{1,24}$/.test(value))
    throw Error('Invalid preset target.');
  return value;
}
function encode(r, layer, reuse = false) {
  const { name, color, enabled, parameters, values } = layer;
  const meta = { name, color, enabled, parameters: { ...parameters } };
  if (layer.promoTarget) meta.promoTarget = layer.promoTarget;
  if (layer.switchAs) meta.switchAs = layer.switchAs;
  if (reuse) return { ...meta, reuse: true };
  // Sparse index/weight pairs retain full Float32 edges and keep small
  // brush strokes cheap on dense characters. Dense masks use the v1 layout.
  let count = 0;
  for (let i = 0; i < values.length; i++) if (values[i] !== 0) count++;
  if (2 * count >= values.length) return { ...meta, encoding: 'full', data: r.pack(values) };
  const bytes = new Uint8Array(8 * count),
    v = new DataView(bytes.buffer);
  for (let i = 0, j = 0; i < values.length; i++)
    if (values[i] !== 0) {
      v.setUint32(j, i, true);
      v.setFloat32(j + 4, values[i], true);
      j += 8;
    }
  let binary = '';
  for (let i = 0; i < bytes.length; i += 8192)
    binary += String.fromCharCode(...bytes.subarray(i, i + 8192));
  return { ...meta, encoding: 'pairs', data: btoa(binary) };
}
function decode(r, item) {
  if (typeof item.data !== 'string' || item.data.length > 4 * Math.ceil((4 * r.n) / 3))
    throw Error('Invalid region weights.');
  if (item.encoding === 'full')
    return r.decodeMask({ format: setupFormat, id: r.id, vertices: r.n, data: item.data });
  if (item.encoding !== 'pairs') throw Error('Unsupported weight encoding.');
  const binary = atob(item.data);
  if (binary.length % 8 !== 0 || binary.length > 4 * r.n) throw Error('Invalid sparse region.');
  const a = new Float32Array(r.n);
  const view = new DataView(Uint8Array.from(binary, (x) => x.charCodeAt(0)).buffer);
  for (let j = 0, last = -1; j < binary.length; j += 8) {
    const i = view.getUint32(j, true),
      w = view.getFloat32(j + 4, true);
    if (i >= r.n || i <= last || !(w > 0 && w <= 1)) throw Error('Invalid region weight or vertex.');
    a[i] = w;
    last = i;
  }
  return a;
}
export class Regions {
  constructor(rig) {
    this.rig = rig;
    this.editRevision = 0;
    this.items = [makeLayer(rig.n, 0)];
    this.profiles = new ClipProfiles(this.items);
    this.frameRate = 0;
    this.surface = this.surfaceStats = null;
    this.baseSurface=null;
    this.garments=new Map();
    this.pins=null;
    this.pinKey='';
    this.pinUndo=[];this.pinRedo=[];
    this.blendTracks = [];
    this.bakeRecords = [];
    this.animated = null;
    this.index = 0;
    this.clock = 0;
    rig.regions = this;
    this.commitMask();
  }
  get current() {
    return this.items[this.index];
  }
  notifyChange() {
    this.profiles.capture(this.items);
    ++this.editRevision;
    this.onChange?.();
    this.projectChanged?.();
  }
  get defaultLayer() {
    const a = this.current;
    return this.items.length === 1 && a.enabled && !a.promoTarget && !a.switchAs && a.name === 'Region 1' &&
      Object.keys(defaultSettings).every(id => a.parameters[id] === defaultSettings[id]);
  }
  get hasWork() {
    return !!this.surface || !!this.profiles.entries.size || !!this.blendTracks.length || !this.defaultLayer || this.current.count > 0;
  }
  setSurface(result) {
    const pins=result && linkedPins(this.rig,result.stats,this.pins,false,result.data);
    this.baseSurface=result?.settings || null;
    rebindClothing(this,this.baseSurface);
    this.pinUndo=[];this.pinRedo=[];
    updatePins(this,pins);
    installSurface(this, result);
    switchClothing(this,this.rig.motion);
    this.notifyChange();
  }
  clothingFor(motion) { return clothingFor(this,motion); }
  overrideClothing(action,sourceMotion) { editClothing(this,action,sourceMotion); }
  muteClothing(muted) {
    if(!this.surface || !!this.surface.muted===muted) return;
    this.surface={...this.surface};
    if(muted) this.surface.muted=true;
    else delete this.surface.muted;
    const current=this.garments.get(clipId(this.rig));
    if(current?.enabled) current.value=this.surface;
    else this.baseSurface=this.surface;
    showSurface(this,!muted);
    this.notifyChange();
  }
  tuneFabric(index,value) {
    const stats=this.surfaceStats,s=this.surface;
    if(!s || !Number.isInteger(index) || !stats.matched[index]) throw Error('Choose a linked fabric part.');
    const style=fabricSettings(stats.roles[index],value);
    if(JSON.stringify(style)===JSON.stringify(stats.styles[index])) return;
    const styles=stats.styles.slice(); styles[index]=style;
    this.surface=settingsFor(this.rig,stats.roles,s.gap,s.strength,s.enabled,s.contact,styles,s.binding);
    if(s.muted) this.surface.muted=true;
    stats.styles=styles;
    storeClothing(this);
  }
  tuneContact(value) {
    if (!this.surface) throw Error('Bind clothing first.');
    const contact=contactSettings(value);
    if(((contact.fabric && contact.fabric.mode!=='off') || (contact.skinFriction && contact.mode==='correct')) && !this.rig.e.ch_fabric_available())
      throw Error('Too little memory for fabric collisions.');
    if(contact.swept && !this.rig.e.ch_sweep_available()) throw Error('Too little memory for swept collisions.');
    if (JSON.stringify(this.surface.contact)===JSON.stringify(contact)) return;
    this.surface={...this.surface,contact};
    storeClothing(this);
  }
  tuneSurface(enabled, strength) {
    if (!this.surface || typeof enabled !== 'boolean' || !Number.isInteger(strength) || strength<0 || strength>100)
      throw Error('Check the Follow Surface settings.');
    if (this.surface.enabled===enabled && this.surface.strength===strength) return;
    this.surface={...this.surface, enabled, strength};
    storeClothing(this);
  }
  forMotion(motion) {
    return this.profiles.view(this.items, clipId(this.rig, motion));
  }
  activateMotion(motion) {
    const changed=switchClothing(this,motion);
    if (!this.profiles.activate(this.items, clipId(this.rig, motion)) && !changed) return false;
    this.animated = null;
    this.compile();
    ++this.editRevision;
    return true;
  }
  override(action, sourceMotion) {
    const source = sourceMotion ? clipId(this.rig, sourceMotion) : null;
    this.profiles.edit(this.items, clipId(this.rig), action, source);
    this.animated = null;
    this.compile();
    this.notifyChange();
  }
  setFrameRate(rate) {
    if (!Number.isFinite(rate) || (rate !== 0 && (rate < 1 || rate > 120)))
      throw Error('Choose a preview rate between 1 and 120 fps.');
    this.frameRate = rate;
    this.notifyChange();
  }
  // Keep the original objects, histories and selection. Only an untouched
  // starter can be displaced. Commit all new masks with one compile and sync.
  addPainted(entries, example = false) {
    if (!entries.length) return [];
    const a = this.current;
    const starter = !this.profiles.entries.size && this.defaultLayer && !a.undo.length && !a.redo.length &&
      (example || !a.values.some(Boolean));
    const items = starter ? [] : this.items.slice();
    const first = items.length;
    const needed = first + entries.length - maxRegions;
    if (needed > 0)
      throw Error('Free ' + needed + ' more region slot' + (needed === 1 ? '' : 's') +
        ' to fit all matches. The limit is ' + maxRegions + '. No changes made.');
    for (const { name, values, count, settings, target } of entries) {
      const free = palette.findIndex(color => !items.some(x => x.color === color));
      const layer = makeLayer(this.rig.n, free, checkName(name, items), values);
      layer.count = count;
      layer.parameters = parameters(settings);
      layer.promoTarget = target;
      items.push(layer);
    }
    this.lastBatch = { items: this.items, index: this.index };
    this.items = items;
    this.select(first);
    return items.slice(first);
  }
  undoBatch() {
    if (!this.lastBatch) return false;
    const { items, index } = this.lastBatch;
    this.lastBatch = null;
    this.items = items;
    this.select(index);
    return true;
  }
  add() {
    if (this.items.length >= maxRegions) throw Error('This setup already has ' + maxRegions + ' regions.');
    const free = palette.findIndex((color) => !this.items.some((x) => x.color === color));
    let i = free + 1;
    while (this.items.some((x) => x.name.toLowerCase() === 'region ' + i)) i++;
    this.lastBatch = null;
    this.items.push(makeLayer(this.rig.n, free, 'Region ' + i));
    this.select(this.items.length - 1);
  }
  rename(name) {
    this.current.name = checkName(name, this.items, this.current);
    if (this.animated) this.retune();
    this.lastBatch = null;
    this.notifyChange();
  }
  remove() {
    if (this.items.length === 1) throw Error('Keep at least one region.');
    this.lastBatch = null;
    this.items.splice(this.index, 1);
    this.select(Math.min(this.index, this.items.length - 1));
  }
  enable(i, on) {
    this.lastBatch = null;
    this.items[i].enabled = !!on;
    this.compile();
    this.notifyChange();
  }
  // Structural edits (including add, remove, batch and load) still rebuild
  // physics. Choosing a row in the editor changes only the brush and tint.
  select(index) {
    this.activateBrush(index);
    this.compile();
    this.notifyChange();
  }
  choose(index) {
    if (index === this.index) return;
    this.activateBrush(index);
    const r = this.rig;
    r.e.ch_tint_begin(stageColor(this.current.color));
    for (const layer of this.items) {
      if (layer === this.current || !layer.enabled || !layer.count) continue;
      r.staging.set(layer.values);
      r.e.ch_tint_add(stageColor(layer.color));
    }
    this.refreshTint();
    this.notifyChange();
  }
  activateBrush(index) {
    if (!Number.isInteger(index) || !this.items[index]) throw Error('Unknown region.');
    this.index = index;
    const r = this.rig;
    r.setSymmetry(this.current.parameters.brushSymmetry);
    r.mask.set(this.current.values);
    r.totalSelected = this.current.count;
    ++r.maskVersion;
  }
  commitMask() {
    this.lastBatch = null;
    const r = this.rig;
    r.totalSelected = this.current.count = r.e.ch_weld();
    this.current.values.set(r.mask);
    // Session-only marker. Selecting a different region never counts as a stroke.
    this.current.paintRevision = (this.current.paintRevision || 0) + 1;
    this.compile();
    this.notifyChange();
  }
  setParameters(p, switchAs = this.current.switchAs ?? null) {
    const next = parameters(p),
      prev = this.current.parameters;
    const relink = switchAs !== (this.current.switchAs ?? null);
    if (!relink && Object.keys(next).every((id) => next[id] === prev[id])) return;
    if (switchAs === null) delete this.current.switchAs;
    else this.current.switchAs = checkedTarget(switchAs);
    this.lastBatch = null;
    this.rig.setSymmetry(next.brushSymmetry);
    this.current.parameters = next;
    this.notifyChange();
    if (
      this.current.enabled &&
      this.current.count &&
      ((this.animated && relink) || Object.keys(next).some((id) => id.startsWith('rig') && next[id] !== prev[id]))
    )
      this.retune();
  }
  // Validate the whole switch first. Only the five response values cross
  // this boundary. Even the current WASM mask stays in place.
  setPhysics(changes) {
    const pending = [];
    const seen = new Set();
    for (const { layer, settings } of changes) {
      if (!this.items.includes(layer) || seen.has(layer)) throw Error('Invalid region for preset switch.');
      seen.add(layer);
      const values = physicsSettings(settings);
      if (physicsSliders.some(id => layer.parameters[id] !== values[id]))
        pending.push({ layer, values });
    }
    if (!pending.length) return;
    this.lastBatch = null;
    for (const { layer, values } of pending) layer.parameters = { ...layer.parameters, ...values };
    if (pending.some(({ layer }) => layer.enabled && layer.count)) this.retune();
    this.notifyChange();
  }
  response(layer) {
    return this.animated?.settings(layer) ?? layer.parameters;
  }
  retune(deferDraw=false) {
    const { e, staging, activeIds } = this.rig;
    const count = e.ch_retune_begin();
    for (const layer of this.items) {
      if (!layer.enabled || !layer.count) continue;
      const values = layer.values, p = this.response(layer);
      for (let k = 0; k < count; k++) staging[k] = values[activeIds[k]];
      e.ch_retune_add(p.rigStiffness / 100, p.rigDamping / 100, p.rigGravity,
        p.rigCohesion / 100, p.rigTravel * 0.032);
    }
    e.ch_retune_end();
    if (!deferDraw && this.surface) e.ch_cache_show();
    ++this.rig.shapeVersion;
  }
  compile() {
    const r = this.rig,
      e = r.e;
    const color = this.current.color;
    e.ch_regions_begin(stageColor(color));
    for (const layer of this.items) {
      if (!layer.enabled || !layer.count) continue;
      const p = this.response(layer);
      r.staging.set(layer.values);
      e.ch_region_add(
        p.rigStiffness / 100,
        p.rigDamping / 100,
        p.rigGravity,
        p.rigCohesion / 100,
        p.rigTravel * 0.032,
        layer === this.current ? 0 : stageColor(layer.color),
      );
    }
    this.simulated = e.ch_regions_finish();
    ++r.shapeVersion;
    this.refreshTint();
  }
  refreshTint() {
    const r = this.rig, color = this.current.color;
    r.accent = [1, 3, 5].map((j) => parseInt(color.slice(j, j + 2), 16));
    ++r.overlayVersion;
  }
  record(snapshot) {
    const a = this.current;
    a.redo.length = 0;
    a.undo.push({ values: snapshot, time: ++this.clock });
    // One history budget across all layers, including their redo stacks.
    const limit = Math.min(30, Math.max(4, Math.floor(24000000 / snapshot.byteLength)));
    const stacks = this.items.flatMap((layer) => [layer.undo, layer.redo]);
    while (stacks.reduce((n, s) => n + s.length, 0) > limit) {
      const oldest = stacks.filter((s) => s.length).sort((a, b) => a[0].time - b[0].time)[0];
      oldest.shift();
    }
  }
  history(redo) {
    const a = this.current,
      r = this.rig;
    const [from, to] = redo ? [a.redo, a.undo] : [a.undo, a.redo];
    if (!from.length) return;
    to.push({ values: r.mask.slice(), time: ++this.clock });
    r.mask.set(from.pop().values);
    r.updateWeights();
  }
  save(reuse = null) {
    const r = this.rig;
    const base=this.baseSurface || this.surface;
    const pins=this.pins && (reuse?.pins ? {reuse:true} : encode(r,{values:this.pins}));
    // A JSON backup can accompany Save Source GLB outside Blender.
    const bindings = r.blenderLink?.target?.clips?.map(c => c?.id || null);
    return {
      format: regionsFormat,
      file: r.fileName,
      id: r.id,
      vertices: r.n,
      active: this.index,
      ...(bindings && { clipBindings: bindings }),
      ...(this.frameRate && { frameRate: this.frameRate }),
      ...(base && {surface:structuredClone(base)}),
      ...(pins && {clothingPins:reuse?.pins ? pins : {encoding:pins.encoding,data:pins.data}}),
      ...(this.garments.size && {clothingOverrides:saveClothing(this)}),
      ...(this.profiles.entries.size && { overrides: this.profiles.save(this.items) }),
      ...(this.blendTracks.length && { blendTracks: validateTracks(this.blendTracks) }),
      ...(this.bakeRecords.length && { bakeRecords: validateRecords(this.bakeRecords) }),
      regions: this.profiles.view(this.items, null).map((a,i) => encode(r, a, reuse?.masks[i])),
    };
  }
  // Only the live Blender transport may omit fields. A local project save
  // and every new session still start from complete, portable masks.
  linkedUpdate(revision, enabled, prior = null) {
    const masks = this.items.map(layer => ({ values: layer.values, paint: layer.paintRevision }));
    const state = { revision, masks, pins: this.pins, pinKey: this.pinKey };
    const reuse = prior?.revision === revision - 1 ? {
      masks: masks.map(({values, paint}, i) =>
        values === prior.masks[i]?.values && paint === prior.masks[i].paint),
      pins: !!this.pins && this.pins === prior.pins && this.pinKey === prior.pinKey,
    } : null;
    return { doc: this.linkedDocument(revision, enabled, reuse), state };
  }
  linkedDocument(revision, enabled, reuse = null) {
    const setup = { ...this.save(reuse), enabled };
    delete setup.id;
    delete setup.file;
    delete setup.clipBindings;
    return {
      revision,
      ...(reuse && { baseRevision: revision - 1 }),
      layout: this.rig.parts.map((p) => [p.nodeIndex, p.primitiveIndex, p.v]),
      setup,
    };
  }
  // The Blender bridge has already checked object identity and topology.
  // Recover GLTFLoader traversal order explicitly for multi-primitive meshes.
  loadLinked({ layout, setup }) {
    const r = this.rig;
    if (layout.length !== r.parts.length || setup.vertices !== r.n)
      throw Error('Saved regions have a different mesh layout.');
    const parts = new Map(r.parts.map((p) => [p.nodeIndex + '/' + p.primitiveIndex, p]));
    let start = 0;
    const segments = layout.map(([node, prim, n]) => {
      const key = node + '/' + prim;
      const p = parts.get(key);
      if (!p || p.v !== n) throw Error('Cannot match a saved region to the exported mesh.');
      parts.delete(key);
      const segment = [start, start + n, p.begin];
      start += n;
      return segment;
    });
    if (start !== r.n || parts.size) throw Error('Incomplete vertex mapping.');
    this.load({ ...setup, id: r.id }, segments);
  }
  load(data, segments = null) {
    const r = this.rig;
    if (!data || ![setupFormat, regionsFormat].includes(data.format))
      throw Error('Choose a SoftLab setup JSON.');
    if (data.id !== r.id || data.vertices !== r.n)
      throw Error('This setup belongs to a different GLB. Open the original file.');
    const legacy = data.format === setupFormat;
    const input = legacy
      ? [{ ...data, encoding: 'full', name: 'Region 1', color: palette[0], enabled: true }]
      : data.regions;
    const active = legacy ? 0 : data.active;
    if (
      !Array.isArray(input) ||
      !input.length ||
      input.length > maxRegions ||
      !Number.isInteger(active) ||
      active < 0 ||
      active >= input.length
    )
      throw Error('Invalid region list.');
    // Validate the complete document before touching the live masks or history.
    const tracks = validateTracks(data.blendTracks);
    const records = validateRecords(data.bakeRecords);
    const frameRate = data.frameRate === undefined ? 0 : data.frameRate;
    if (!Number.isFinite(frameRate) || (frameRate !== 0 && (frameRate < 1 || frameRate > 120)))
      throw Error('Invalid preview frame rate.');
    if (data.overrides !== undefined && (!Array.isArray(data.overrides) || data.overrides.length > 256))
      throw Error('Invalid animation overrides.');
    const overrides = (data.overrides || []).map(o => ({ ...o }));
    if(data.clothingOverrides!==undefined && (!Array.isArray(data.clothingOverrides) || data.clothingOverrides.length>256))
      throw Error('Invalid clothing overrides.');
    const clothing=(data.clothingOverrides || []).map(o=>({...o}));
    if (!segments && (data.clipBindings || r.blenderLink?.target)) {
      const links = data.clipBindings;
      if (links && (!Array.isArray(links) || links.length !== r.clips.length ||
          links.some(v => v !== null && (typeof v !== 'string' ||
            !/^(action:[a-f0-9]{24}:-?\d+|scene:timeline)$/.test(v)))))
        throw Error('Invalid clip links in this setup.');
      const ids = new Map();
      r.clips.forEach((_, i) => {
        const previous = links?.[i] || 'source:' + r.id + ':' + i;
        if (ids.has(previous)) throw Error('Duplicate clip links in this setup.');
        ids.set(previous, motionSpec(r, 'clip-' + i)?.id || previous);
      });
      for (const entry of [...tracks, ...records, ...overrides,...clothing]) entry.id = ids.get(entry.id) || entry.id;
      validateTracks(tracks);
      validateRecords(records);
    }
    const items = [];
    for (const x of input) {
      if (
        !x ||
        !palette.includes(x.color) ||
        items.some((a) => a.color === x.color) ||
        typeof x.enabled !== 'boolean'
      )
        throw Error('Invalid region properties.');
      const name = checkName(x.name, items);
      let values = decode(r, x);
      if (segments) {
        const ordered = new Float32Array(r.n);
        for (const [a, b, dest] of segments) ordered.set(values.subarray(a, b), dest);
        values = ordered;
      }
      const count = weldMask(r, values);
      items.push({
        name,
        ...(x.promoTarget !== undefined && { promoTarget: checkedTarget(x.promoTarget) }),
        ...(x.switchAs !== undefined && { switchAs: checkedTarget(x.switchAs) }),
        color: x.color,
        enabled: x.enabled,
        values,
        count,
        parameters: parameters(x.parameters),
        undo: [],
        redo: [],
      });
    }
    const profiles = new ClipProfiles(items, overrides);
    const associated = associateTracks(r, tracks);
    const surface = prepareSurface(r, data.surface);
    const garments=restoreClothing(surface?.settings,data.surface,clothing);
    let pins=null;
    if(!r.e.ch_fabric_available() && [...garments.values()].some(e=>(e.value.contact?.fabric && e.value.contact.fabric.mode!=='off') || (e.value.contact?.skinFriction && e.value.contact.mode==='correct')))
      throw Error('Reduce mesh size to restore fabric collisions.');
    if(!r.e.ch_sweep_available() && [...garments.values()].some(e=>e.value.contact?.swept))
      throw Error('Reduce mesh size to restore swept collisions.');
    if(data.clothingPins!==undefined) {
      let a=decode(r,data.clothingPins);
      if(segments) {
        const sorted=new Float32Array(r.n);
        for(const [i,j,dest] of segments) sorted.set(a.subarray(i,j),dest);
        a=sorted;
      }
      // Use the staged binding. The live links still belong to the open setup.
      pins=linkedPins(r,surface?.stats,a,true,surface?.data);
    }
    this.garments=garments;
    this.baseSurface=surface?.settings || null;
    this.pinUndo=[];this.pinRedo=[];
    if (surface || this.surface) {
      updatePins(this,pins);
      installSurface(this,surface);
      switchClothing(this,r.motion);
    }
    this.lastBatch = null;
    this.blendTracks = associated;
    this.profiles = profiles;
    this.frameRate = frameRate;
    this.profiles.activate(items, clipId(r));
    this.bakeRecords = records;
    this.animated = null;
    this.items = items;
    this.select(active);
    r.e.ch_reset();
  }
}
