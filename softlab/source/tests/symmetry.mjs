// Run against the actual WASM and Mica's centred and separate left/right parts.
import assert from 'node:assert/strict';
import { readFileSync as read } from 'node:fs';
import { Rig } from '../web/rig.js';
import { Regions } from '../web/regions.js';

const asset = (name) => read(new URL('../' + name, import.meta.url));
const mod = new WebAssembly.Module(asset('dist/character.wasm'));
const load = () => Rig.load(Uint8Array.from(asset('web/Mica.glb')).buffer, 'Mica.glb', mod);
const r = await load(), { e, mask, rep } = r;
const layers = new Regions(r);
const map = new Int32Array(e.memory.buffer, e.ch_ptr(41), r.n);
const set = (brushSymmetry) => layers.setParameters({ ...layers.current.parameters, brushSymmetry });
const render = (yaw = 0, pitch = .03) => e.ch_render(600, 600, 142, yaw, pitch, 0, 0, 0, -1, 0);
const paint = (x = 275, y = 332, radius = 11) => e.ch_paint(x, y, radius, .83, 0, .9);
const symmetric = () => {
  for (let i = 0; i < r.n; ++i) {
    assert.equal(mask[i], mask[rep[i]], 'split corner');
    const j = map[rep[i]];
    if (j >= 0) assert.equal(mask[i], mask[j], 'different weights at ' + i + ', ' + j);
  }
};
const nonzero = () => mask.filter((w) => w !== 0).length;

assert.equal(r.symmetry, false);
assert.equal(r.mirrorPairs, undefined);
render();
const count = paint(), one = mask.slice();
assert(count > 5 && one.some((w) => w > 0 && w < .8));
assert.equal(e.ch_mirror_cursor(275, 332), -1);
const pose = r.world.slice();
set(true);
assert.deepEqual(mask, one, 'enabling symmetry must not alter past strokes');
assert.deepEqual(r.world, pose);
assert(r.mirrorPairs > 0);
assert.equal(paint(), count, 'also mirror a stroke over an already painted side');
const both = mask.slice();
const hit = e.ch_mirror_cursor(275, 332);
assert(Math.abs((hit & 65535) - 325) < 2 && Math.abs((hit >> 16) - 332) < 2);
assert.equal(e.ch_mirror_cursor(0, 0), -1);
assert.equal(nonzero(), 2 * one.filter(Boolean).length);
symmetric();
for (let i = 0; i < r.n; ++i) {
  const a = rep[i], b = map[a];
  if (b < 0) continue;
  assert.equal(map[b], a);
  assert.equal(mask[i], Math.max(one[a], one[b]));
  if (mask[i]) {
    assert(Math.abs(r.input[3*a] + r.input[3*b]) < 1e-5);
    assert(Math.abs(r.input[3*a+1] - r.input[3*b+1]) < 1e-5);
    assert(Math.abs(r.input[3*a+2] - r.input[3*b+2]) < 1e-5);
  }
}
mask.fill(0);
assert.equal(paint(), 2 * count);
assert.deepEqual(mask, both);
r.updateWeights();
layers.record(new Float32Array(r.n));
layers.history(false);
assert.equal(nonzero(), 0);
layers.history(true);
assert.deepEqual(mask, both);
assert(e.ch_smooth_brush(275, 332, 14, .7, .8) > 0);
symmetric();
assert.notDeepEqual(mask, both);
assert(e.ch_paint(325, 332, 20, 1, 1, 0) > 0);
assert.equal(nonzero(), 0, 'erase from the other side');
mask.set(one);
e.ch_smooth_brush(275, 332, 16, .7, .6);
for (let i = 0; i < r.n; ++i)
  if (r.input[3*i] > 0) assert.equal(mask[i], 0, 'smoothing does not clone older weights');
console.log('PASS  X paint, falloff, reverse erase, local smoothing, seam weights and one undo');

// A centre-line vertex in an overlapping brush should see just one pass.
mask.fill(0);
paint(300, 330, 23);
symmetric();
const start = mask.slice();
set(false);
e.ch_smooth_brush(300, 330, 25, .6, .5);
const single = mask.slice();
mask.set(start);
set(true);
e.ch_smooth_brush(300, 330, 25, .6, .5);
let mid = 0;
for (let i = 0; i < r.n; ++i) if (map[i] === i && single[i] !== start[i]) {
  assert.equal(mask[i], single[i]);
  ++mid;
}
assert(mid > 0);
symmetric();
mask.fill(0);
r.isolate(2);
render(.31, .14);
assert(paint(265, 333) > 0);
const angled = e.ch_mirror_cursor(265, 333);
assert(angled >= 0 && Math.abs((angled & 65535) - 335) > 10);
symmetric();
const belly = r.parts[2];
assert(mask.every((w, i) => !w || (i >= belly.begin && i < belly.begin + belly.v)));
console.log('PASS  Centre-line overlap, orbiting, posed cursor and isolation within a primitive');

mask.fill(0);
r.isolate(-1);
render();
const left = r.parts.findIndex((p) => p.name === 'Glove.L');
const right = r.parts.findIndex((p) => p.name === 'Glove.R');
const touched = (index) => {
  const p = r.parts[index];
  return mask.subarray(p.begin, p.begin + p.v).some(Boolean);
};
paint(190, 380);
assert(touched(left) && touched(right));
symmetric();
mask.fill(0);
r.isolate(right);
render();
paint(190, 380);
assert(!touched(left) && touched(right));
assert.equal(e.ch_mirror_hits(), 0);
assert.equal(e.ch_mirror_cursor(190,380), -1);
r.isolate(-1);
render();
paint(190,380);
assert(touched(left) && touched(right));
r.updateWeights();
const saved = mask.slice();
layers.add();
assert.equal(r.symmetry, false);
paint(190,380);
assert(!touched(left) && touched(right));
r.updateWeights();
layers.select(0);
assert.equal(r.symmetry, true);
assert.deepEqual(mask, saved);
const data = layers.save();
delete data.regions[1].parameters.brushSymmetry;
layers.load(data);
assert.equal(r.symmetry, true);
assert.equal(layers.items[1].parameters.brushSymmetry, false);
assert.deepEqual(mask, saved);
data.regions[0].parameters.brushSymmetry = 'false';
assert.throws(() => layers.load(data), /symmetry/);
assert.deepEqual(mask, saved);
console.log('PASS  Separate gloves, hidden partner, per-region settings, legacy data and validation');

// First enabling the brush in an animated frame gives the same map as at rest.
const posed = await load();
posed.changeMotion('clip-0');
posed.poseAt(.48);
posed.e.ch_reset();
assert.notDeepEqual(posed.world, pose);
const before = posed.world.slice();
posed.setSymmetry(true);
assert.deepEqual(new Int32Array(posed.e.memory.buffer, posed.e.ch_ptr(41), posed.n), map);
assert.deepEqual(posed.world, before);
posed.dispose();
r.dispose();
console.log('PASS  Pairing remains independent of animation and viewport transforms');
