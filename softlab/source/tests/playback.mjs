// Reuse original GLB geometry to exercise the high-density rendering path
// without shipping a second large test asset. One copy is isolated for picks.
import assert from 'node:assert/strict';
import { readFileSync as read } from 'node:fs';
import { Rig } from '../web/rig.js';

const asset = read(new URL('../web/Mica.glb', import.meta.url));
const headerEnd = 20 + asset.readUInt32LE(12);
const doc = JSON.parse(asset.subarray(20, headerEnd));
const meshes = doc.nodes.filter((n) => n.mesh === 1);
for (let i = 0; i < 112; ++i) {
  for (const mesh of meshes) {
    doc.nodes[0].children.push(doc.nodes.length);
    doc.nodes.push({ ...mesh, name: mesh.name + ' copy ' + i });
  }
}
let header = Buffer.from(JSON.stringify(doc));
header = Buffer.concat([header, Buffer.alloc((4 - (header.length % 4)) % 4, 32)]);
const bytes = Buffer.concat([asset.subarray(0, 20), header, asset.subarray(headerEnd)]);
bytes.writeUInt32LE(bytes.length, 8);
bytes.writeUInt32LE(header.length, 12);
const wasm = new WebAssembly.Module(read(new URL('../dist/character.wasm', import.meta.url)));
const r = await Rig.load(Uint8Array.from(bytes).buffer, 'repeated.glb', wasm);
const e = r.e;
assert.ok(r.f > 200000 && r.previewFaces > 0 && r.previewFaces < r.f);
console.log(
  'Animated test surface',
  r.n,
  'vertices,',
  r.f,
  'triangles,',
  r.previewFaces,
  'preview triangles',
);
let first = 0;
for (let j = 0; j < r.parts.length; j++) {
  const p = r.parts[j],
    count = r.previewRanges[j * 2 + 1];
  assert.equal(first, r.previewRanges[j * 2]);
  assert.ok(count > 0 && count <= p.faces);
  for (let k = 3 * first; k < 3 * (first + count); ++k) {
    const i = r.previewIndices[k];
    assert.ok(i >= p.begin && i < p.begin + p.v);
  }
  first += count;
}
assert.equal(first, r.previewFaces);
r.partWeights('mesh:2', 'replace');
r.isolate(2);
r.changeMotion('clip-0');
r.poseAt(0.35);
e.ch_step(2, 0.28, 0.22, 0.45, 0.48, 0.16);
const state = r.world.slice(),
  mask = r.mask.slice();
const render = (mode, preview) => e.ch_render(600, 600, 142, 0, 0.03, 0, 0, 0, mode, preview);
render(0, 0);
const original = new Int32Array(e.memory.buffer, e.ch_ptr(27), 600 * 600).slice();
assert.ok(original.some((x) => x >= 0));
render(1, 1);
assert.deepEqual(r.mask, mask);
assert.deepEqual(r.world, state);
e.ch_normals(1);
assert.ok(r.compact, 'Expected dynamic stream compaction on this fixture');
const { ids, stream, indices } = r.compact;
e.ch_stream();
for (let k = 0; k < indices.length; k++) assert.equal(ids[indices[k]], r.previewIndices[k]);
for (let k = 0; k < ids.length; k++) {
  const i = ids[k];
  for (let j = 0; j < 3; ++j) {
    assert.equal(stream[7 * k + j], r.world[3 * i + j]);
    assert.equal(stream[7 * k + 3 + j], r.normals[3 * i + j]);
  }
  assert.equal(stream[7 * k + 6], r.mask[i]);
}
assert.ok(stream.byteLength < r.world.byteLength * 2);
e.ch_normals(1, 1);
e.ch_stream(1);
for (let k = 0; k < ids.length; k++)
  for (let j = 0; j < 3; j++) assert.equal(stream[7*k+j], r.pose[3*ids[k]+j]);
assert.deepEqual(r.world, state);
console.log('PASS  Preview indices, compact GPU attributes, mask and world preservation');
render(-1, 0);
// Both render paths use the same full-resolution pixel-to-triangle mapping.
assert.deepEqual(new Int32Array(e.memory.buffer, e.ch_ptr(27), 600 * 600), original);
r.changeMotion('rest');
render(-1, 0);
r.mask.fill(0);
r.updateWeights();
assert.ok(e.ch_paint(300, 335, 24, 1, 0) > 0);
r.updateWeights();
assert.ok(r.totalSelected > 0 && r.totalSelected < r.parts[2].v);
assert.ok(r.mask.every((w, i) => w === r.mask[r.rep[i]]));
e.ch_kick(1, 1, 1);
e.ch_step(3, 0.2, 0.2, 0.5, 0.5, 0.15);
e.ch_reset();
r.poseAt(1);
e.ch_follow();
assert.deepEqual(r.pose, r.world);
console.log('PASS  Full-detail picking after preview, paint and rigid follow');
r.dispose();
