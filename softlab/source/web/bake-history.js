// Session history stores fingerprints + output references only. Never embed
// a GLB, object URL, local pathname or a Blender connection in a setup.
export function validateRecords(records = []) {
  const ids = new Set();
  const check = ok => { if (!ok) throw Error('Invalid bake history in setup.'); };
  check(Array.isArray(records) && records.length <= 256);
  return records.map(item => {
    check(item && typeof item.id === 'string' && item.id.length && item.id.length <= 128 && !ids.has(item.id));
    const { id, recipe, fps, loop, quality, result } = item;
    ids.add(id);
    check(typeof recipe === 'string' && /^[a-f0-9]{16}$/.test(recipe) &&
      [5, 10, 15, 24, 30, 60].includes(fps) && typeof loop === 'boolean' &&
      ['auto', 'compressed', 'high', 'exact'].includes(quality) &&
      typeof result === 'string' && /^[a-zA-Z0-9_.-]{1,200}$/.test(result));
    return { id, recipe, fps, loop, quality, result };
  });
}

export function remember(regions, record) {
  const [clean] = validateRecords([record]);
  regions.bakeRecords = regions.bakeRecords.filter(r => r.id !== clean.id).slice(-255).concat(clean);
  regions.notifyChange();
}

// Two lightweight accumulators for edit detection. Transfers still use the
// full mesh/rig and action checks in Blender, never this UI fingerprint.
const encoder = new TextEncoder();
export function fingerprint(parts) {
  let h = 2166136261, g = 5381;
  for (const item of parts) {
    const bytes = ArrayBuffer.isView(item)
      ? new Uint8Array(item.buffer, item.byteOffset, item.byteLength)
      : encoder.encode(JSON.stringify(item));
    h ^= bytes.length;
    for (let i = 0; i < bytes.length; ++i) {
      h = Math.imul(h ^ bytes[i], 16777619);
      g = Math.imul(g, 33) ^ bytes[i];
    }
  }
  return [h, g].map(x => (x >>> 0).toString(16).padStart(8, '0')).join('');
}

export function clipDigest(clip) {
  return fingerprint([clip.duration, ...clip.tracks.flatMap(t =>
    [t.name, t.createInterpolant?.isInterpolantFactoryMethodGLTFCubicSpline ? 'cubic' : t.getInterpolation(),
      t.times, t.values])]);
}

export function bindingDigest(r) {
  // Keep pre-compaction bake history valid. The rig stores shared palette
  // slots, while the original digest used one slot range per primitive.
  let joints = r.joints;
  for (const p of r.parts) {
    const offset = (p.originalSlot ?? p.slot) - p.slot;
    if (!offset) continue;
    if (joints === r.joints) joints = joints.slice();
    const end = 4 * (p.begin + p.v);
    for (let i = 4 * p.begin; i < end; i += p.skin ? 1 : 4) joints[i] += offset;
  }
  const parts = [r.indices, joints, r.weights, r.parents, r.fit.elements];
  const attribute = a => a.isInterleavedBufferAttribute ? a.data.array : a.array;
  for (const p of r.parts) {
    const geom = p.mesh.geometry;
    parts.push([p.nodeIndex, p.primitiveIndex, p.v], attribute(geom.attributes.position));
    for (const m of p.morphs || []) parts.push(attribute(m));
    if (p.skin) parts.push(p.skin.bones.map(b => b.name), p.skin.boneInverses.map(m => m.elements));
    else parts.push(p.restMatrix.elements);
  }
  return fingerprint(parts);
}

