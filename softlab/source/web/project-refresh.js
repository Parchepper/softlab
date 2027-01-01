import { GLBWriter } from './glb-writer.js';
import { validateSettings } from './project.js';

// Compare the entire non-animation document. Resolve binary references
// first so a different offset, accessor index or buffer order is harmless.
// Unknown encodings stay unsupported unless both GLBs are byte-identical.
function equal(a, b) {
  if (a === b) return true;
  if (!a || !b || typeof a !== 'object' || typeof b !== 'object' ||
      Array.isArray(a) !== Array.isArray(b)) return false;
  if (a instanceof Uint8Array || b instanceof Uint8Array) {
    if (!(a instanceof Uint8Array && b instanceof Uint8Array) || a.length !== b.length) return false;
    for (let i = 0; i < a.length; ++i) if (a[i] !== b[i]) return false;
    return true;
  }
  const keys = Object.keys(a);
  return keys.length === Object.keys(b).length && keys.every(key =>
    Object.prototype.hasOwnProperty.call(b, key) && equal(a[key], b[key]));
}

function model(bytes) {
  const file = new GLBWriter(bytes);
  const { animations, accessors, buffers, bufferViews, ...doc } = file.doc;
  const unsupported = () => { throw Error('Cannot verify this GLB layout. Use the original project or open the file separately.'); };
  if (doc.extensionsUsed?.some(ext => !/^KHR_(materials_|texture_transform$|mesh_quantization$|lights_punctual$)/.test(ext)))
    unsupported();
  function view(id) {
    const item = bufferViews[id];
    if (!item || item.buffer !== 0 || item.extensions) unsupported();
    const { byteOffset = 0, byteLength, ...desc } = item;
    if (![byteOffset, byteLength].every(Number.isSafeInteger) || byteOffset < 0 || byteLength <= 0 ||
        byteOffset + byteLength > file.chunks[0].length) unsupported();
    return [desc, file.chunks[0].subarray(byteOffset, byteOffset + byteLength)];
  }
  function accessor(id) {
    const item = accessors[id];
    if (!item || item.extensions) unsupported();
    const { bufferView, sparse, ...desc } = item;
    const resolve = x => ({ ...x, bufferView: view(x.bufferView) });
    return [desc, bufferView === undefined ? null : view(bufferView),
      sparse && [sparse.count, resolve(sparse.indices), resolve(sparse.values)]];
  }
  for (const mesh of doc.meshes) for (const p of mesh.primitives) {
    if (p.extensions) unsupported();
    if (p.indices !== undefined) p.indices = accessor(p.indices);
    for (const attrs of [p.attributes, ...(p.targets || [])])
      for (const k of Object.keys(attrs)) attrs[k] = accessor(attrs[k]);
  }
  for (const skin of doc.skins || [])
    if (skin.inverseBindMatrices !== undefined) skin.inverseBindMatrices = accessor(skin.inverseBindMatrices);
  for (const image of doc.images || [])
    if (image.bufferView !== undefined) image.bufferView = view(image.bufferView);
  for (const animation of animations) {
    for (const sample of animation.samplers) {
      sample.input = accessor(sample.input);
      sample.output = accessor(sample.output);
    }
  }
  return { doc, animations };
}

// Remap a copy only. The caller can cancel after inspecting the proposal.
export function previewRefresh(original, next, project) {
  const same = equal(new Uint8Array(original.source), new Uint8Array(next.source));
  if (same) return { same: true };
  const a = model(original.source), b = model(next.source);
  if (original.n !== next.n || !equal(a.doc, b.doc) ||
      !equal(original.parts.map(p => [p.nodeIndex, p.primitiveIndex, p.v]),
        next.parts.map(p => [p.nodeIndex, p.primitiveIndex, p.v])))
    throw Error('The mesh, vertex order, skin, rig or other model data changed. Only animation updates can reuse this paint.');
  if (a.animations.length !== original.clips.length || b.animations.length !== next.clips.length)
    throw Error('Cannot verify animation order.');
  const used = new Set(), ids = new Map([['sway', 'sway']]);
  const changed = [], added = [];
  const remap = a.animations.map((old, i) => {
    // A duplicate or missing name needs an unchanged clip in its exact slot.
    const matches = b.animations.flatMap((clip, j) => clip.name === old.name ? [j] : []);
    const unique = old.name && matches.length === 1 &&
      a.animations.filter(clip => clip.name === old.name).length === 1;
    const j = unique ? matches[0] : i;
    const identical = equal(old, b.animations[j]);
    if (used.has(j) || (!identical && !unique))
      throw Error('An existing clip is missing, renamed or ambiguous. Preserve all clip names or open this GLB separately.');
    if (!identical) changed.push(old.name);
    used.add(j);
    ids.set(project.clips[i].id, 'source:' + next.id + ':' + j);
    return j;
  });
  const clips = next.clips.map(({ name, duration }, index) => {
    if (!used.has(index)) added.push(name || 'Clip ' + (index + 1));
    return { name, duration, index, id: 'source:' + next.id + ':' + index };
  });
  const motion = m => m.startsWith('clip-') ? 'clip-' + remap[+m.slice(5)] : m;
  const setup = { ...project.setup, id: next.id, file: next.fileName, motion: motion(project.setup.motion) };
  for (const field of ['blendTracks', 'bakeRecords', 'overrides','clothingOverrides'])
    if (setup[field]) setup[field] = setup[field].map(t => ({ ...t, id: ids.get(t.id) }));
  const { single, batch } = project.bake;
  const rows = batch.rows.length ? clips.map(() => ({ checked: true, mode: '', loop: true })) : [];
  batch.rows.forEach((row, i) => { rows[remap[i]] = { ...row }; });
  const bake = {
    ...project.bake, batch: { ...batch, rows },
    single: single && { ...single, motion: motion(single.motion) },
  };
  return { same: false, changed, added, project: validateSettings({ ...project, clips, setup, bake }) };
}

export function confirmRefresh(proposal, linked) {
  const { changed, added, project } = proposal;
  const list = names => names.slice(0, 4).map(n => n.slice(0, 60)).join(', ') + (names.length > 4 ? ' …' : '');
  return window.confirm([
    'Update animations from ' + project.setup.file + '?',
    'Mesh, vertex order and rig match. Keep all ' + project.setup.regions.length + ' regions and their blend keys.',
    added.length && ('New clips (' + added.length + ') · ' + list(added)),
    changed.length && ('Revised clips (' + changed.length + ') · ' + list(changed)),
    changed.length && 'Keys stay at their saved times. Review the keys if clip lengths changed.',
    'This clears in-memory bakes. Save a new project to keep the update.',
    linked && 'The updated character will be separate from Blender. Bakes will download as GLBs.',
  ].filter(Boolean).join('\n\n'));
}
