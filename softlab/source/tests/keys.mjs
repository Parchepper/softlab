import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { Rig } from '../web/rig.js';
import { Regions } from '../web/regions.js';
import { blendSettings, driveBlend, pairFor } from '../web/preset-pairs.js';
import { associateTracks, motionSpec, trackFor, validateTracks, valueAt, withKey } from '../web/blend-keys.js';
import { bakeGLB, bakePlan } from '../web/bake.js';

const track = { id: 'clip:0:Hop', enabled: true, interpolation: 'linear', keys: [[10, 0], [110, 100]] };
assert.deepEqual([0, 10, 60, 110, 125].map(i => valueAt(track, i)), [0, 0, 50, 100, 100]);
assert.equal(valueAt({ ...track, interpolation: 'smooth' }, 35), 15.625);
assert.equal(valueAt({ ...track, interpolation: 'hold' }, 109), 0);
assert.equal(valueAt({ ...track, interpolation: 'hold' }, 110), 100);
const edited = withKey(withKey(track, 30, 55), 30, 78);
assert.deepEqual(edited.keys, [[10, 0], [30, 78], [110, 100]]);
assert.equal(track.keys.length, 2);
assert.deepEqual(validateTracks(), []);
assert.throws(() => validateTracks([track, track]));
for (const keys of [[], [[-1, 70]], [[0, 30], [0, 11]], [[15, 2], [10, 70]], [[1, 101]], [[.5, 77]]])
  assert.throws(() => validateTracks([{ ...track, keys }]));
const fake = { clips: ['Walk', 'Hop', 'Hop'].map(name => ({ name, duration: 2 })), regions: { blendTracks: [track] } };
fake.id = 'source';
assert.equal(associateTracks(fake, validateTracks([track]), null)[0].id, track.id);
fake.regions.blendTracks = associateTracks(fake, validateTracks([track]), () => '2');
assert.equal(trackFor(fake, 'clip-1').id, 'source:source:1');
assert.equal(motionSpec(fake, 'clip-2').id, 'source:source:2');
fake.clips[1].name = 'Renamed';
assert.equal(trackFor(fake, 'clip-1').id, 'source:source:1');
assert.equal(trackFor(fake, 'clip-2'), undefined);
console.log('PASS  Blend interpolation, holds, duplicate key update, validation and clip identity');

const read = path => Uint8Array.from(readFileSync(new URL('../' + path, import.meta.url))).buffer;
const wasm = new WebAssembly.Module(read('dist/character.wasm'));
const load = bytes => Rig.load(bytes, 'Mica.glb', wasm);
const original = read('web/Mica.glb');
const rig = await load(original), layers = new Regions(rig);
rig.partWeights('mesh:2', 'replace');
layers.setParameters(layers.current.parameters, 'abdomen');
const base = layers.save();
const opts = { motion: 'clip-1', fps: 30, loop: true };
const hop = { ...track, keys: [[0, 0], [100, 100], [198, 2]] };
const wave = { ...track, id: 'clip:0:Wave', keys: [[0, 73]] };
layers.load({ ...base, blendTracks: [hop, wave] });
hop.id = motionSpec(rig, 'clip-1').id;
wave.id = motionSpec(rig, 'clip-0').id;
const setup = { ...base, blendTracks: [hop, wave] };
const plan = bakePlan(rig, opts);
assert.equal(plan.ticks, 198);
assert(!plan.closed);
assert.deepEqual(plan.blendTrack, hop);
assert.throws(() => layers.load({ ...setup, blendTracks: [{ ...hop, interpolation: 'junk' }] }));
assert.deepEqual(layers.save(), setup);
assert.deepEqual(layers.linkedDocument(1, true).setup.blendTracks, setup.blendTracks);
const loop = withKey(hop, 198, 0);
layers.blendTracks = [loop];
assert(bakePlan(rig, opts).closed);
layers.blendTracks = [{ ...hop, enabled: false }];
assert.equal(bakePlan(rig, opts).blendTrack, null);
layers.load(setup);
rig.changeMotion('clip-0');
let writes = 0;
layers.onChange = () => ++writes;
driveBlend(layers, 73);
const cancel = new AbortController();
await assert.rejects(bakeGLB(rig, { ...opts, signal: cancel.signal, onProgress: () => cancel.abort() }),
  { name: 'AbortError' });
assert.equal(layers.animated.percent, 73);
assert.equal(rig.motion, 'clip-0');
assert.equal(writes, 0);
console.log('PASS  Setup round-trip, stale keys rejected, loop eligibility and cancellation restore');

const reference = await load(original);
const manual = new Regions(reference);
manual.load(base);
const layer = manual.current, pair = pairFor(layer);
// Independent reference. Explicitly change the regular static sliders each
// tick on a second rig and compare every vertex at every output sample.
for (const compression of ['exact', 'compressed']) {
  const { blob, plan: p } = await bakeGLB(rig, { ...opts, compression });
  assert.equal(writes, 0);
  assert.equal(rig.motion, 'clip-0');
  assert.equal(layers.animated.percent, 73);
  assert.deepEqual(layers.save(), setup);
  const baked = await load(await blob.arrayBuffer());
  baked.changeMotion('clip-0');
  reference.changeMotion(opts.motion);
  let samples = 0, squared = 0, signal = 0, worst = 0;
  for (let tick = 0; tick <= p.ticks; ++tick) {
    const percent = tick <= 100 ? tick : 200 - tick;
    manual.setPhysics([{ layer, settings: blendSettings(pair, percent) }]);
    const time = tick === p.ticks ? p.duration * (1 - 1e-10) :
      p.compressed ? tick / 120 : tick * p.duration / p.ticks;
    if (tick) {
      reference.poseAt(time);
      reference.e.ch_advance(1);
    }
    const sampleTick = p.compressed ? Math.min(samples * 4, p.ticks) : Math.round(samples * p.ticks / p.intervals);
    if (tick !== sampleTick) continue;
    baked.poseAt(time);
    for (let i = 0; i < reference.world.length; i++) {
      const delta = Math.abs(baked.pose[i] - reference.world[i]);
      squared += delta * delta;
      signal += (reference.world[i] - reference.pose[i]) ** 2;
      worst = Math.max(delta, worst);
    }
    samples++;
  }
  assert.equal(samples, p.samples);
  assert(signal > .0001);
  const relative = Math.sqrt(squared / signal);
  assert(p.compressed ? relative < .025 : worst < .00001, 'Round-trip error ' + relative + ', max ' + worst);
  console.log('PASS ', compression, samples, 'keyed samples. Relative error', relative.toPrecision(3));
  baked.dispose();
}
layers.load(base);
assert.equal(layers.animated, null);
assert.equal(layers.save().blendTracks, undefined);
console.log('PASS  Static setups still restore without tracks');

// The slider tracks the solver while a worker seek is pending. Add key
// must use the highlighted timeline tick even when the simulation is behind.
const {bindTimeline}=await import('../web/blend-timeline.js');
const controls=new Map(), priorDocument=globalThis.document;
globalThis.document={getElementById(id) {
  if(!controls.has(id))controls.set(id,{});
  return controls.get(id);
}};
try {
  rig.changeMotion('clip-1');
  layers.load(setup);
  driveBlend(layers,10);
  const editor={rig,regions:layers,time:10/120,playback:{target:80},
    view:{finish(){}},showPhysics(){}};
  const timeline=bindTimeline(editor);
  controls.get('addKey').onclick();
  assert.deepEqual(trackFor(rig).keys[1],[80,80]);
  editor.playback.target=100;
  controls.get('addKey').onclick();
  assert.equal(valueAt(trackFor(rig),100),100);
  timeline.put(0);
  assert.equal(valueAt(trackFor(rig),100),0);
  console.log('PASS  Pending seeks use the selected blend key time and preserve explicit slider edits');
} finally {
  if(priorDocument===undefined)delete globalThis.document;
  else globalThis.document=priorDocument;
  rig.dispose();
  reference.dispose();
}
