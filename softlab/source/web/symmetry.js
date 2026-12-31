import { Matrix4, Vector3 } from 'three';

// Positions in a skinned GLB belong to the bind space shared by the joints.
// Animated node transforms, current morph weights and the viewport fit would
// all move a character's centre line, so work from the neutral geometry.
function hipPlane(skin) {
  if (!skin) return;
  const i = skin.bones.findIndex((b) => /(?:^|[_.: -])(?:hips?|pelvis)$/i.test(b.userData.name || b.name));
  if (i >= 0) return skin.boneInverses[i].clone().invert().elements[12];
}

function partKey(p) {
  // Some rigs split the two sleeves, gloves or legs into separate objects.
  const name = p.name.toLowerCase();
  const base = name.replace(/left|right|(^|[_. -])[lr](?=$|[_. -])/, '$1*');
  return base !== name ? base + '/' + p.primitiveIndex : p.material.uuid + '/' + p.v + '/' + p.faces;
}

export function prepareSymmetry(rig) {
  const { e, parts, normals: bind } = rig;
  const identity = new Matrix4(), pos = new Vector3(), planes = new Map();
  const bounds = [];
  let left = Infinity, right = -Infinity;
  for (const p of parts) {
    const start = 3 * p.begin, end = start + 3 * p.v;
    const matrix = p.skin ? p.mesh.bindMatrix : p.restMatrix;
    const transform = !matrix.equals(identity);
    bind.set(p.neutral || rig.input.subarray(start, end), start);
    let lo = Infinity, hi = -Infinity;
    for (let j = start; j < end; j += 3) {
      if (transform) pos.fromArray(bind, j).applyMatrix4(matrix).toArray(bind, j);
      lo = Math.min(lo, bind[j]);
      hi = Math.max(hi, bind[j]);
    }
    left = Math.min(left, lo);
    right = Math.max(right, hi);
    if (!planes.has(p.skin)) planes.set(p.skin, hipPlane(p.skin));
    bounds.push({ lo, hi });
  }
  const extent = right - left;
  if (!Number.isFinite(extent) || !extent) {
    e.ch_normals(0);
    return 0;
  }
  const middle = (left + right) * 0.5;
  const fallback = Math.abs(middle) < extent * 0.001 ? 0 : middle;
  const tol = extent * 0.00001;
  let pairs = 0;
  const sides = new Map();
  for (const [i, p] of parts.entries()) {
    const plane = planes.get(p.skin) ?? fallback;
    const { lo, hi } = bounds[i];
    if (lo < plane - tol && hi > plane + tol) {
      // Never search the clothing for a match to a vertex on the body.
      pairs += e.ch_mirror_map(i, i, plane, extent);
    } else {
      const key = partKey(p);
      if (!sides.has(key)) sides.set(key, []);
      sides.get(key).push({ i, plane, lo, hi });
    }
  }
  for (const group of sides.values()) {
    // Skip ambiguous matches to protect nearby layers.
    if (group.length !== 2) continue;
    const [a, b] = group;
    if (Math.abs(a.plane - b.plane) > tol) continue;
    if ((a.hi + a.lo - 2 * a.plane) * (b.hi + b.lo - 2 * b.plane) >= 0) continue;
    if (Math.max(Math.abs(a.lo + b.hi - 2 * a.plane), Math.abs(a.hi + b.lo - 2 * a.plane)) > extent * .02)
      continue;
    pairs += e.ch_mirror_map(a.i, b.i, a.plane, extent);
  }
  // Restore the scratch normals before a display or compact-stream upload.
  e.ch_normals(0);
  return pairs;
}
