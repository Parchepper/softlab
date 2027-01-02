// Portable, fully local project. Do not serialize the editor object, its
// Blender client, source paths, cached results or solver memory.
import { crcStep, zipStored } from './bake-zip.js';
import { validVisibility } from './mesh-visibility.js';
import { motionSpec } from './blend-keys.js';
import { Regions, regionsFormat } from './regions.js';
import pkg from '../package.json' with { type: 'json' };

const MiB = 1024 ** 2;
export const PROJECT_LIMIT = 180 * MiB + 96 * MiB + 1024;
const format = 'softlab-project', version = 1;
const decoder = new TextDecoder('utf-8', { fatal: true });
const check = (ok, message) => {
  if (!ok) throw Error(message || 'Damaged or unsupported .softlab project. Choose a complete project file.');
};
const validName = s => typeof s === 'string' && s.length <= 512 && /^[^/\\:\0-\x1f]+\.glb$/i.test(s);
const rates = [5, 10, 15, 24, 30, 60];
const qualities = ['auto', 'compressed', 'high', 'exact'];
const bool = x => typeof x === 'boolean';
const between = (x, low, high) => Number.isFinite(x) && x >= low && x <= high;
const okIndex = (i, n) => Number.isInteger(i) && i >= 0 && i < n;
const motionOK = (m, n) => typeof m === 'string' &&
  (['rest','sway'].includes(m) || (/^clip-(0|[1-9]\d*)$/.test(m) && okIndex(+m.slice(5), n)));

export function projectName(name) {
  const base = name.split(/[\\/]/).pop().replace(/\.(?:glb|softlab)$/i, '');
  return (base.replace(/[<>:"|?*\x00-\x1f]/g, '-').replace(/^\.+|[. ]+$/g, '').slice(0, 150) || 'Character') + '.softlab';
}

export function validateSettings(project) {
  check(project?.format === format);
  check(project.version === version, 'Unsupported SoftLab project version. Use a compatible version of SoftLab.');
  const { setup, clips, view: v, bake } = project;
  check(setup?.format === regionsFormat && validName(setup.file) &&
    typeof setup.id === 'string' && /^\d+-[a-f0-9]{1,8}$/.test(setup.id) &&
    Number.isInteger(setup.vertices) && between(setup.vertices, 1, 1000000) && !setup.clipBindings);
  check(bool(setup.enabled) && Array.isArray(clips) && clips.length <= 65535);
  const n = clips.length;
  check(motionOK(setup.motion, n) && ['.25','.5','1','1.5'].includes(setup.rate));
  const ids = new Set(['sway']);
  for (const [i, clip] of clips.entries()) {
    check(clip && clip.index === i && typeof clip.name === 'string' && clip.name.length <= 4096 &&
      between(clip.duration, 0, Number.MAX_SAFE_INTEGER) && typeof clip.id === 'string' &&
      /^source:\d+-[a-f0-9]{1,8}:\d+$/.test(clip.id) && !ids.has(clip.id));
    ids.add(clip.id);
  }
  for (const entries of [setup.blendTracks, setup.bakeRecords, setup.overrides,setup.clothingOverrides]) {
    if (entries === undefined) continue;
    check(Array.isArray(entries) && entries.every(t => ids.has(t?.id)));
  }
  check(v && ['paint','erase','smooth','test'].includes(v.tool) && [0,1,2].includes(v.mode) &&
    ['auto','fast','full'].includes(v.quality) && between(v.time, 0, Number.MAX_SAFE_INTEGER) &&
    bool(v.solo) && bool(v.bones) && bool(v.grid) && bool(v.tuning) && bool(v.compare) && between(v.split, 30, 70) &&
    between(v.zoom, .3, 22) && between(v.yaw, -1e8, 1e8) && between(v.pitch, -1.58, 1.58) &&
    Array.isArray(v.camera) && v.camera.length === 3 && v.camera.every(x => between(x,-1e7,1e7)) &&
    typeof v.part === 'string' && /^(mesh|bone):\d+$/.test(v.part), 'Invalid project view settings.');
  if (v.visibility !== undefined)
    check(validVisibility(v.visibility,setup.vertices), 'Invalid mesh visibility settings.');
  const cv=v.clothingView;
  if(cv!==undefined) check(setup.surface && cv && Number.isInteger(cv.part) && cv.part>=0 &&
    bool(cv.map) && bool(cv.only) && ['before','after','points','pins','sweeps','crossings','fabric'].includes(cv.display),'Invalid clothing view.');
  check(bake && bool(bake.batchTab) && (bake.verifyClothing===undefined || bool(bake.verifyClothing)));
  const { single, batch } = bake;
  if (single !== null) check(single && (motionOK(single.motion, n) || single.motion === 'nudge') &&
    bool(single.loop) && rates.includes(single.fps) && qualities.includes(single.compression));
  check(batch && rates.includes(batch.fps) && qualities.includes(batch.quality) &&
    Array.isArray(batch.rows) && (batch.rows.length === n || !batch.rows.length));
  for (const row of batch.rows) check(row && bool(row.checked) && bool(row.loop) &&
    (row.mode === '' || qualities.includes(row.mode)));
  const combined = batch.combined;
  if (combined !== undefined) check(combined && bool(combined.selected) &&
    Number.isInteger(combined.cap) && between(combined.cap, 1, 512) && [1,2,5].includes(combined.error),
    'Invalid combined export settings.');
  return project;
}

export function snapshotProject(r, view, bake) {
  const saved = r.regions.save();
  const portable = new Map([['sway','sway']]);
  const clips = r.clips.map((clip,index) => {
    const id = r.projectIds?.[index] || 'source:' + r.id + ':' + index;
    const old = motionSpec(r, 'clip-' + index)?.id;
    if (old) portable.set(old, id);
    return { index, id, name: clip.name, duration: clip.duration };
  });
  // Carry only curves for animations in the file. Live Action references
  // and the local helper's opaque receipt identifiers stay with Blender.
  delete saved.clipBindings;
  if(saved.clothingOverrides) saved.clothingOverrides=saved.clothingOverrides.filter(t=>portable.has(t.id))
    .map(t=>({...t,id:portable.get(t.id)}));
  const sceneFps = r.blenderLink?.target?.fps;
  if (!saved.frameRate && Number.isFinite(sceneFps) && sceneFps >= 1 && sceneFps <= 120)
    saved.frameRate = sceneFps;
  if (saved.overrides) saved.overrides = saved.overrides.filter(t => portable.has(t.id))
    .map(t => ({ ...t, id: portable.get(t.id) }));
  if (saved.blendTracks) saved.blendTracks = saved.blendTracks.filter(t => portable.has(t.id))
    .map(t => ({ ...t, id: portable.get(t.id) }));
  if (saved.bakeRecords) saved.bakeRecords = saved.bakeRecords.filter(t => portable.has(t.id))
    .map(t => ({ ...t, id: portable.get(t.id), result: t.result.endsWith('.glb') ? t.result : 'previous-bake.glb' }));
  const { enabled, rate, ...viewport } = view;
  const visibility = r.visibility?.snapshot();
  if (visibility && (visibility.hideOutfit || visibility.hidden.length || visibility.include.length || visibility.exclude.length))
    viewport.visibility = visibility;
  saved.file = validName(r.fileName) ? r.fileName : 'Character.glb';
  const setup = { ...saved, motion: r.motion, rate, enabled };
  return validateSettings({ format, version, createdWith: pkg.version, setup, clips, view: viewport, bake });
}

export async function packProject(source, project, progress) {
  const manifest = new Blob([JSON.stringify(validateSettings(project))], { type: 'application/json' });
  const model = source instanceof Blob ? source : new Blob([source], { type: 'model/gltf-binary' });
  check(manifest.size <= 96 * MiB && model.size <= 180 * MiB, 'The project exceeds the size limit. Save the setup separately.');
  return zipStored([['project.json', manifest], ['source.glb', model]], undefined, progress);
}

// This is a narrow ZIP profile. Only these two entries, in this order, with
// no compression, links, arbitrary paths, encryption or trailing payloads.
export function unpackProject(file) {
  return readProject(file, false);
}

// Check a stored revision before rotating it into the previous slot.
// Stream its checksums without keeping another copy of the model in memory.
export async function intactProject(file) {
  try { await readProject(file, true); return true; }
  catch { return false; }
}

async function readProject(file, verifyOnly) {
  check(file && file.size >= 220 && file.size <= PROJECT_LIMIT, 'Choose a complete .softlab project within the size limit.');
  const chunk = async (offset, size) => {
    check(offset >= 0 && size >= 0 && offset + size <= file.size);
    return new Uint8Array(await file.slice(offset, offset + size).arrayBuffer());
  };
  let pos = 0, project, source;
  const directory = [];
  for (const [name, limit] of [['project.json',96*MiB],['source.glb',180*MiB]]) {
    const start = pos;
    const data = await chunk(pos,30 + name.length), h = new DataView(data.buffer);
    check(h.getUint32(0,true) === 0x04034b50 && h.getUint32(6,true) === 0 &&
      h.getUint16(26,true) === name.length && !h.getUint16(28,true) && decoder.decode(data.subarray(30)) === name);
    const size = h.getUint32(18,true);
    check(size > 0 && size <= limit && h.getUint32(22,true) === size);
    pos += data.length;
    let content, crc = -1;
    if (verifyOnly) {
      for (let off = 0; off < size; off += MiB)
        crc = crcStep(crc, await chunk(pos + off, Math.min(MiB, size - off)));
    } else {
      content = await chunk(pos, size);
      crc = crcStep(crc, content);
    }
    check((~crc >>> 0) === h.getUint32(14,true), 'Project checksum failed. The file may be incomplete or damaged.');
    if (content && name === 'project.json') {
      try { project = JSON.parse(decoder.decode(content)); }
      catch { throw Error('The project settings are damaged.'); }
      validateSettings(project);
    } else if (content) source = content.buffer;
    directory.push({ name, start, header: data.subarray(4,30) });
    pos += size;
  }
  const offset = pos;
  for (const { name, start, header } of directory) {
    const data = await chunk(pos,46+name.length), h = new DataView(data.buffer);
    check(h.getUint32(0,true) === 0x02014b50 && header.every((v,i) => data[6+i] === v) &&
      !h.getUint32(32,true) && !h.getUint16(36,true) && !h.getUint32(38,true) &&
      h.getUint32(42,true) === start && decoder.decode(data.subarray(46)) === name);
    pos += data.length;
  }
  const end = new DataView((await chunk(pos,22)).buffer);
  check(end.getUint32(0,true) === 0x06054b50 && !end.getUint32(4,true) &&
    end.getUint16(8,true) === 2 && end.getUint16(10,true) === 2 &&
    end.getUint32(12,true) === pos-offset && end.getUint32(16,true) === offset &&
    !end.getUint16(20,true) && pos+22 === file.size);
  return { source, project };
}

// Called on a fresh candidate rig. The current editor remains live until
// loading its replacement, validating all masks and posing it have succeeded.
export function restoreProject(r, project) {
  validateSettings(project);
  const { setup, clips, view } = project;
  check(r.id === setup.id && r.n === setup.vertices && clips.length === r.clips.length &&
    clips.every((c,i) => c.name === r.clips[i].name && c.duration === r.clips[i].duration),
    'The character and animation list do not match the saved project.');
  const [kind,num] = view.part.split(':');
  check(okIndex(+num, kind === 'mesh' ? r.parts.length : r.bones.length));
  r.projectIds = clips.map(c => c.id);
  const regions = new Regions(r);
  regions.load(setup);
  if (view.visibility) r.visibility.restore(view.visibility, regions.surfaceStats?.roles);
  else r.visibility.refresh(regions.surfaceStats?.roles);
  r.isolate(view.solo && kind === 'mesh' ? +num : -1);
  if(view.clothingView) {
    const i=view.clothingView.part,stats=regions.surfaceStats;
    check(stats?.matched[i] && stats.roles[i]!=='detail','The selected fabric is missing.');
  }
  r.changeMotion(setup.motion);
  r.poseAt(view.time);
  r.e.ch_reset();
  return regions;
}
