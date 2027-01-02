import assert from 'node:assert/strict';
import { readFileSync as read } from 'node:fs';
import { Rig, setupFormat } from '../web/rig.js';
import { Regions, maxRegions, defaultSettings } from '../web/regions.js';

const source = (path) => read(new URL('../' + path, import.meta.url));
const r = await Rig.load(
  Uint8Array.from(source('web/Mica.glb')).buffer,
  'Mica.glb',
  new WebAssembly.Module(source('dist/character.wasm')),
);
const e = r.e,
  layers = new Regions(r);
const mesh = (id) => r.partWeights('mesh:' + id, 'replace');
const tune = (p) => layers.setParameters({ ...layers.current.parameters, ...p });
function moved(i) {
  const k = i * 3;
  return Math.hypot(r.world[k] - r.pose[k], r.world[k + 1] - r.pose[k + 1], r.world[k + 2] - r.pose[k + 2]);
}
const belly = r.parts[2].begin,
  helmet = r.parts[7].begin;
assert.equal(layers.simulated, 0);
mesh(2);
layers.rename('Torso');
tune({ rigGravity: 1, rigStiffness: 10, rigDamping: 35, rigCohesion: 0, rigTravel: 4 });
const legacy = {
  format: setupFormat,
  id: r.id,
  vertices: r.n,
  data: r.pack(),
  parameters: { ...layers.current.parameters },
};
delete legacy.parameters.brushFalloff;
delete legacy.parameters.smoothStrength;
tune({ brushFalloff: 0 });
const mask = r.mask.slice();
layers.add();
assert.equal(r.totalSelected, 0);
assert.equal(layers.simulated, 1008);
assert.deepEqual(layers.current.parameters, defaultSettings);
assert.throws(() => layers.rename(' torso '));
layers.rename('Head');
tune({ brushFalloff: 92 });
mesh(7);
tune({ rigGravity: 0, rigStiffness: 89, rigDamping: 80, rigCohesion: 85, rigTravel: 1 });
assert.equal(layers.simulated, r.parts[7].v + r.parts[2].v);
assert.equal(r.overlay[belly] >>> 24, 255);
assert.equal(r.overlay[helmet], 0);
e.ch_advance(22);
assert(moved(belly) > 0.015);
assert.equal(moved(helmet), 0);
const old = r.world.slice();
layers.select(0);
assert.deepEqual(r.world, old);
assert.deepEqual(r.mask, mask);
assert.equal(layers.current.parameters.rigStiffness, 10);
assert.equal(layers.current.parameters.brushFalloff, 0);
assert.equal(r.overlay[helmet] >>> 24, 255);
layers.enable(0, false);
assert.deepEqual(r.world, r.pose);
layers.enable(0, true);
tune({ rigGravity: 0 });
e.ch_kick(1, 3, 0);
e.ch_advance(3);
assert(moved(belly) > 0.01);
assert.equal(moved(helmet), 0);
layers.select(1);
e.ch_kick(2, 4, 1);
e.ch_advance(4);
assert(moved(helmet) > 0.001 && moved(helmet) <= 0.032001);
layers.enable(1, false);
assert.equal(moved(helmet), 0);
assert(moved(belly) > 0.001);
console.log('PASS  Simultaneous independent settings, active impulses, live switching and mute');

// Overlap retains both source masks. The result must match a single layer
// with a weighted average material and the greater of the two mask values.
layers.enable(1, true);
mesh(2);
r.mask.fill(0.25, belly, belly + r.parts[2].v);
r.updateWeights();
tune({ rigGravity: 1.25, rigStiffness: 90, rigDamping: 65, rigCohesion: 80, rigTravel: 9 });
assert.equal(layers.simulated, r.parts[2].v);
assert.equal(r.strength[belly], 1);
assert.equal(r.mask[belly], 0.25);
const sequence = () => {
  const states = [];
  r.changeMotion('clip-1');
  for (let k = 0; k < 35; k++) {
    r.poseAt(k / 60);
    e.ch_advance(2);
    if (k % 5 === 0) states.push(r.world.slice());
  }
  return states;
};
const mixed = sequence();
assert(moved(belly) > 0.001);
const save = JSON.parse(JSON.stringify(layers.save()));
assert.equal(save.regions[0].encoding, 'pairs');
layers.remove();
tune({ rigGravity: 0.25, rigStiffness: 26, rigDamping: 41, rigCohesion: 16, rigTravel: 5 });
const single = sequence();
for (let k = 0; k < mixed.length; k++)
  for (let i = 0; i < r.world.length; i++) assert(Math.abs(mixed[k][i] - single[k][i]) < 1e-5);
console.log('PASS  Blended settings and maximum influence match a reference material during animation');

layers.load(save);
assert.equal(r.totalSelected, 1008);
assert.equal(layers.current.name, 'Head');
assert.equal(layers.current.parameters.rigStiffness, 90);
assert.equal(layers.current.parameters.brushFalloff, 92);
assert.deepEqual(layers.save(), save);
for (const change of [
  (d) => (d.regions[1].parameters.brushFalloff = 101),
  (d) => (d.regions[1].parameters.smoothStrength = 105),
  (d) => (d.regions[0].parameters.brushFalloff = -1),
  (d) => (d.regions[1].parameters.rigStiffness = 1234),
  (d) => (d.regions[1].data = 'ABC'),
  (d) => (d.regions[0].name = d.regions[1].name),
  (d) => (d.vertices += 1),
  (d) => (d.id = 'another file'),
  (d) => (d.active = -1),
  (d) => (d.regions[1].data = Buffer.alloc(8, 255).toString('base64')),
]) {
  const d = structuredClone(save);
  change(d);
  assert.throws(() => layers.load(d));
  assert.deepEqual(layers.save(), save);
}
const beforeFalloff = structuredClone(save);
for (const item of beforeFalloff.regions) delete item.parameters.brushFalloff;
layers.load(beforeFalloff);
assert(layers.items.every((r) => r.parameters.brushFalloff === 40));
assert.deepEqual(layers.save().regions.map((r) => r.data), save.regions.map((r) => r.data));
layers.load(legacy);
assert.equal(layers.current.parameters.brushFalloff, 40);
assert.equal(layers.current.parameters.smoothStrength, 50);
assert.equal(layers.items.length, 1);
assert.deepEqual(r.mask, mask);
assert.equal(layers.current.parameters.rigGravity, 1);
assert.throws(() => layers.remove());
layers.add();
layers.record(r.mask.slice());
r.mask.fill(0.574543);
r.updateWeights();
const all = layers.save();
assert.equal(all.regions[1].encoding, 'full');
layers.select(0);
assert.equal(layers.current.undo.length, 0);
layers.select(1);
layers.history(false);
assert.equal(r.totalSelected, 0);
assert.equal(layers.simulated, 1008);
layers.history(true);
assert.deepEqual(layers.save(), all);
layers.load(all);
assert.deepEqual(layers.save(), all);
console.log('PASS  Per-region undo, sparse and dense setup round-trip, atomic errors, v1 import');
layers.select(0);
layers.enable(1, false);
while (layers.items.length < maxRegions) layers.add();
assert.throws(() => layers.add());
assert.equal(layers.simulated, 1008);
r.changeMotion('rest');
e.ch_render(600, 600, 142, 0, 0.03, 0, 0, 0, 0, 0);
assert(e.ch_paint(300, 335, 20, 1, 0) > 0);
r.updateWeights();
assert(r.totalSelected > 0 && r.totalSelected < 1008);
assert.deepEqual(layers.items[0].values, mask);
e.ch_smooth();
r.updateWeights();
assert.deepEqual(layers.items[0].values, mask);
assert(r.mask.every((w, i) => w === r.mask[r.rep[i]]));
const final = layers.save();
layers.load(JSON.parse(JSON.stringify(final)));
assert.deepEqual(layers.save(), final);
assert.equal(layers.items[1].enabled, false);
layers.enable(0, false);
layers.enable(layers.index, false);
e.ch_advance(4);
assert.deepEqual(r.world, r.pose);
console.log('PASS  Independent brush and smoothing, region limit, disabled masks and exact rig following');
r.dispose();

// A dense mask can be a subview of a much larger WASM heap. Serialize
// only that range and check the exact v1 binary format at full size.
{
  const {packMask, unpackMask}=await import('../web/mask-bytes.js');
  const count=1000000;
  const input=new Float32Array(count+9).fill(-2).subarray(4,4+count);
  for (let i=0;i<count;i++) input[i]=(i%10001)/10000;
  const expected=Buffer.alloc(count*4);
  for (let i=0;i<count;i++) expected.writeFloatLE(input[i],i*4);
  const text=packMask(input,count);
  assert.equal(text,expected.toString('base64'));
  assert.deepEqual(unpackMask(text,count),input);
  expected.writeFloatLE(NaN,expected.length-4);
  assert.throws(()=>unpackMask(expected.toString('base64'),count),/Invalid weight/);
  console.log('PASS  Million-weight mask, WASM subview boundaries, binary compatibility and invalid final weight');
}
