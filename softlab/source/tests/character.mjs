// Exercises the real GLB loader, skeleton, typed arrays and compiled C++ in Node.
import assert from 'node:assert/strict';
import { readFileSync as read } from 'node:fs';
import { Rig, setupFormat } from '../web/rig.js';
const source = (path) => read(new URL('../' + path, import.meta.url));
const wasm = source('dist/character.wasm');
const sample = source('web/Mica.glb');
const mod = new WebAssembly.Module(wasm);
assert.deepEqual(WebAssembly.Module.imports(mod), []);
const load = (bytes) => Rig.load(Uint8Array.from(bytes).buffer, 'Mica.glb', mod);
const r = await load(sample),
  e = r.e;
assert.equal(r.n, 15368);
assert.equal(r.f, 27456);
assert.equal(r.bones.length, 16);
assert.equal(r.parts.length, 38);
assert.deepEqual(
  r.clips.map((c) => c.name),
  ['Wave', 'Hop'],
);
assert.equal(r.totalSelected, 0);
assert.deepEqual(r.world, r.pose);
console.log('PASS  Character geometry, skin and animation clips');

const paint = (erase = 0) => {
  e.ch_paint(300, 335, 22, 1, erase);
  r.updateWeights();
};
const render = (mode = 0) => e.ch_render(600, 600, 142, 0, 0.03, 0, 0, 0, mode);
for (const mode of [0, 1, 2]) {
  render(mode);
  assert.ok(e.ch_face(300, 335) >= 0);
  assert.equal(e.ch_face(12, 10), -1);
  assert.equal(e.ch_face(-1, 250), -1);
}
r.isolate(0);
render();
assert.equal(e.ch_face(300, 335), -1);
r.isolate(2);
render();
assert.ok(e.ch_face(300, 335) >= 0);
r.isolate(-1);
render();
paint();
const size = r.totalSelected;
assert.ok(size > 5 && size < 200);
const belly = r.parts[2];
for (let i = 0; i < r.n; i++)
  if (r.mask[i] > 0) {
    assert.ok(i >= belly.begin && i < belly.begin + belly.v);
    assert.ok(r.world[3 * i + 2] > 0, 'Brush reached back of model');
  }
assert.ok(r.mask.some((w) => w > 0 && w < 1));
paint(1);
assert.ok(r.totalSelected < size);

// Check the same visible patch with several brush profiles. The transition
// width changes while the footprint, peak weight and depth check stay put.
function dab(fade, erase = false, strength = 1) {
  r.mask.fill(Number(erase));
  e.ch_paint(300, 335, 26, strength, Number(erase), fade);
  return r.mask.slice();
}
const hard = dab(0), classic = dab(0.4), soft = dab(1);
assert.deepEqual(dab(undefined), classic);
assert(hard.every((v) => v === 0 || v === 1));
assert(soft.some((v) => v === 1));
assert(soft.some((v, i) => v > 0 && v < 0.5 && classic[i] === 1));
assert(classic.some((v, i) => v > 0 && v < hard[i]));
assert(soft.every((v, i) => v <= classic[i] && classic[i] <= hard[i]));
const xy = new Float32Array(e.memory.buffer, e.ch_ptr(19), r.n * 3);
for (const fade of [0, 0.01, 0.4, 0.8, 1]) {
  const weights = dab(fade), erased = dab(fade, true), light = dab(fade, false, 0.25);
  for (let i = 0; i < r.n; ++i) {
    assert.equal(erased[i], Math.fround(1 - weights[i]));
    assert.equal(light[i], weights[i] * 0.25);
    if (!hard[i] || soft[i] === 1) continue; // Skip the snapped centre vertex.
    const d = Math.hypot(xy[3 * i] - 300, xy[3 * i + 1] - 335) / 26;
    const t = fade ? Math.min(1, Math.max(0, (1 - d) / fade)) : 1;
    assert(Math.abs(weights[i] - t * t * (3 - 2 * t)) < 0.00002);
  }
}
console.log('PASS  Falloff profile, hard edge, full fade, legacy default, weight scaling and eraser');
r.partWeights('mesh:2', 'replace');
assert.equal(r.totalSelected, 1008);
r.partWeights('mesh:1', 'add');
assert.ok(r.totalSelected > 1008);
r.partWeights('mesh:1', 'subtract');
assert.equal(r.totalSelected, 1008);
console.log('PASS  Painting, depth, erase, mesh operations and solo display');

const params = [0.28, 0.22, 0.45, 0.48, 0.16];
const different = (a, b, tol) => a.some((x, k) => Math.abs(x - b[k]) > tol);
assert.equal(e.ch_begin(300, 335, 58), 1);
e.ch_pull(30, -40);
e.ch_step(12, ...params);
assert.ok(different(r.world, r.pose, 0.02));
e.ch_end();
e.ch_reset();
assert.deepEqual(r.pose, r.world);
r.partWeights('bone:' + r.bones.findIndex((b) => b.name === 'Spine'), 'replace');
assert.equal(r.totalSelected, 3328);
assert.ok(r.mask.some((x) => x === 0) && r.mask.some((x) => x === 1) && r.mask.some((x) => x > 0 && x < 1));
e.ch_smooth();
r.updateWeights();
const before = r.mask.slice();
const saved = JSON.parse(JSON.stringify({ format: setupFormat, id: r.id, vertices: r.n, data: r.pack() }));
r.mask.fill(0);
r.updateWeights();
assert.throws(() => r.unpack({ ...saved, id: 'another-rig' }), /different GLB/);
assert.throws(() => r.unpack({ ...saved, vertices: r.n + 1 }), /vertex count/);
assert.equal(r.totalSelected, 0);
r.unpack(saved);
assert.deepEqual(r.mask, before);
const corrupt = Buffer.from(saved.data, 'base64');
corrupt.writeFloatLE(NaN, 12);
assert.throws(() => r.unpack({ ...saved, data: corrupt.toString('base64') }), /Invalid weight/);
assert.deepEqual(r.mask, before);
console.log('PASS  Grab, bone weights, smoothing and exact, model-specific JSON restore');

function checkPose(dist) {
  let max = 0;
  for (let i = 0; i < r.n; i++) {
    let d2 = 0;
    for (let k = 3 * i; k < 3 * i + 3; k++) {
      const delta = r.world[k] - r.pose[k];
      d2 += delta * delta;
      if (!r.mask[i]) assert.equal(r.world[k], r.pose[k]);
    }
    assert.ok(Number.isFinite(d2) && d2 <= (dist * r.mask[i] + 1e-5) ** 2, 'Travel bound exceeded');
    max = Math.max(max, d2);
  }
  return Math.sqrt(max);
}
const rest = r.pose.slice();
for (const mode of ['clip-0', 'clip-1', 'sway']) {
  r.changeMotion(mode);
  for (let i = 1; i <= 60; ++i) {
    r.poseAt(i / 60);
    e.ch_step(2, ...params);
    if (i === 35) {
      assert.ok(different(rest, r.pose, 0.05));
      assert.ok(checkPose(0.16) > 0.001);
    }
  }
  checkPose(0.16);
}
r.changeMotion('rest');
assert.ok(!different(rest, r.pose, 1e-5));
e.ch_kick(0, 4, 0);
e.ch_step(3, ...params);
assert.ok(checkPose(0.16) > 0.01);
for (let i = 0; i < 40; ++i) {
  e.ch_kick(2, 4, 0);
  e.ch_step(12, i % 2, 0, 2, 1, 0.035);
}
assert.ok(checkPose(0.035) > 0.002);
e.ch_reset();
assert.deepEqual(r.world, r.pose);
r.mask.fill(0);
r.updateWeights();
e.ch_kick(0, 4, 0);
e.ch_step(6, ...params);
assert.deepEqual(r.world, r.pose);
r.dispose();
console.log('PASS  Travel bounds, unpainted rig following, animation, nudge and reset');

const makeHeader = (doc) => {
  let json = Buffer.from(JSON.stringify(doc));
  const head = Buffer.alloc(20);
  [0x46546c67, 2, 20 + json.length, json.length, 0x4e4f534a].forEach((v, i) =>
    head.writeUInt32LE(v, 4 * i),
  );
  return Buffer.concat([head, json]);
};
await assert.rejects(load(new Uint8Array(32)), /valid glTF/);
await assert.rejects(load(makeHeader({ images: [{ uri: 'external.jpg' }] })), /External resources/);
await assert.rejects(load(makeHeader({ extensionsRequired: ['KHR_draco_mesh_compression'] })), /Draco/);
const html = source('SoftLab.html').toString('utf8');
assert.deepEqual(Buffer.from(html.match(/window\.rigWasm="([^"]+)"/)[1], 'base64'), wasm);
assert.deepEqual(Buffer.from(html.match(/window\.exampleGLB="([^"]+)"/)[1], 'base64'), sample);
assert.deepEqual(sample, source('dist/Mica.glb'));
console.log('PASS  Invalid GLBs and external resources rejected, identical offline WASM and demo');
