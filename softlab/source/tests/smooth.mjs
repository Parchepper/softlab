// Compare the local filter with a full pass on a sharp edge crossing several
// visible and occluded meshes. Only the visible part under the dab can change.
import assert from 'node:assert/strict';
import { readFileSync as read } from 'node:fs';
import { Rig } from '../web/rig.js';
import { Regions } from '../web/regions.js';

const asset = (file) => read(new URL('../' + file, import.meta.url));
const rig = await Rig.load(
  Uint8Array.from(asset('web/Mica.glb')).buffer, 'Mica.glb',
  new WebAssembly.Module(asset('dist/character.wasm')),
);
const { e, mask, rep } = rig;
const regions = new Regions(rig);
const projected = new Float32Array(e.memory.buffer, e.ch_ptr(19), 3 * rig.n);
const render = () => e.ch_render(600, 600, 142, 0, 0.03, 0, 0, 0, -1, 0);
const distance = (i) => Math.hypot(projected[3 * i] - 300, projected[3 * i + 1] - 335);
const dab = (strength, fade) => e.ch_smooth_brush(300, 335, 23, strength, fade);
rig.partWeights('mesh:2', 'replace');
const other = mask.slice();
regions.add();
render();
mask.fill(0.37);
assert.equal(dab(1, 0), 0, 'a uniform patch must stay exactly unchanged');
mask.fill(0);
e.ch_paint(300, 335, 23, 1, 0, 0);
const footprint = mask.slice();
for (let i = 0; i < rig.n; i++) mask[i] = +(projected[3 * rep[i]] < 300);
rig.updateWeights();
const before = mask.slice();
e.ch_smooth();
const full = mask.slice();
mask.set(before);
assert.equal(dab(0, 0), 0);
assert.equal(e.ch_smooth_brush(0, 0, 23, 1, 0), 0);
assert.deepEqual(mask, before);
assert(dab(1, 0) > 0);
let outside = 0, behind = 0, lighter = 0, darker = 0;
for (let i = 0; i < rig.n; ++i) {
  assert.equal(mask[i], footprint[i] ? full[i] : before[i]);
  if (mask[i] !== before[i]) {
    assert(distance(i) <= 23 && projected[3 * i + 2] > 0);
    assert(mask[i] > 0 && mask[i] < 1);
    if (mask[i] < before[i]) lighter++;
    else darker++;
  } else if (full[i] !== before[i]) {
    if (distance(i) > 23) outside++;
    else if (projected[3 * i + 2] < 0) behind++;
  }
}
assert(outside && behind && lighter && darker);
console.log('PASS  Local smooth, front surface, radius, stable neighbours and whole-region command');

mask.set(before);
assert(dab(0.5, 0.8) > 0);
for (let i = 0; i < rig.n; ++i) {
  const t = Math.min(1, Math.max(0, (1 - distance(i) / 23) / 0.8));
  const mix = footprint[i] * 0.5 * t * t * (3 - 2 * t);
  assert(Math.abs(mask[i] - (before[i] + mix * (full[i] - before[i]))) < 1e-6);
}
const once = mask.slice();
assert(dab(0.5, 0.8) > 0);
assert.notDeepEqual(mask, once);
regions.record(before);
rig.updateWeights();
const after = mask.slice();
regions.history(false);
assert.deepEqual(mask, before);
regions.history(true);
assert.deepEqual(mask, after);
assert.deepEqual(regions.items[0].values, other);
regions.setParameters({ ...regions.current.parameters, smoothStrength: 23 });
const saved = regions.save();
delete saved.regions[0].parameters.smoothStrength;
regions.load(JSON.parse(JSON.stringify(saved)));
assert.equal(regions.items[0].parameters.smoothStrength, 50);
assert.equal(regions.current.parameters.smoothStrength, 23);
assert.deepEqual(mask, after);
assert.deepEqual(regions.items[0].values, other);
console.log('PASS  Smooth strength, falloff, repeated passes, isolated regions, undo/redo and setup restore');
rig.dispose();
