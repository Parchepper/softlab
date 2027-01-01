import assert from 'node:assert/strict';
import { readFileSync as read } from 'node:fs';
import { Rig } from '../web/rig.js';
import { Regions } from '../web/regions.js';
import { PlaybackCache, tickTime, tickAt } from '../web/playback-cache.js';
import { trackFor, motionSpec, valueAt } from '../web/blend-keys.js';
import { driveBlend } from '../web/preset-pairs.js';
import { bakeGLB } from '../web/bake.js';
import { inspectClips, makeJob } from '../web/bake-queue.js';

const bytes = name => Uint8Array.from(read(new URL('../' + name, import.meta.url))).buffer;
const wasm = new WebAssembly.Module(bytes('dist/character.wasm'));
const src = bytes('web/Mica.glb');
async function fixture() {
  const rig = await Rig.load(src, 'Mica.glb', wasm);
  new Regions(rig);
  rig.partWeights('mesh:2', 'replace');
  rig.changeMotion('clip-1');
  return rig;
}
const r = await fixture(), ref = await fixture();
const half = { duration: 1.0625, ticks: 128 };
assert.equal(tickAt(tickTime(half.ticks, half), half), half.ticks);
assert.equal(tickAt(half.duration, half), 0);
const frames = [0,1,2,13,47,59,77,120,128,155,156,157,168,195,196,197,198];
function expected(rig, ticks) {
  const output = new Map(), s = motionSpec(rig), track = trackFor(rig);
  rig.changeMotion(rig.motion);
  for (let t = 0; t <= s.ticks; t++) {
    driveBlend(rig.regions, track?.enabled ? valueAt(track, t) : null);
    if (t) {
      rig.poseAt(tickTime(t, s));
      rig.e.ch_advance(1);
    }
    if (ticks.includes(t)) output.set(t, rig.world.slice());
  }
  return output;
}
function same(rig, wanted, tick) {
  // Failure reports one coordinate instead of dumping a whole character.
  const i = rig.world.findIndex((v,i) => v !== wanted[i]);
  assert.equal(i, -1, 'tick ' + tick + ', index ' + i + ': ' + rig.world[i] + ' vs ' + wanted[i]);
}
function check(cache, tick, output) {
  assert.equal(cache.move(tick), tick);
  same(cache.rig, output.get(tick), tick);
  assert(cache.bytes <= cache.limit);
  assert.equal(tickAt(tickTime(tick, cache.spec), cache.spec), tick);
}
const normal = expected(ref, frames);
const cache = new PlaybackCache(r);
// Original Mica recipes from 1.21.0. A preview-only change should
// neither mark them stale on upgrade nor alter them after seeking.
function checkRecipes() {
  const info = inspectClips(r, true);
  assert.deepEqual(info.clips.map(clip => makeJob(r, info, clip, 30, 'auto', true).recipe),
    ['58cbc85d6461578f', 'db6e956db6cdc361']);
}
checkRecipes();
for (const tick of [156,13,195,156,157,0,198,197,1,2,59,156]) check(cache,tick,normal);
checkRecipes();
const part = r.parts[2];
let moved = 0;
for (let i=part.begin; i<part.begin+part.v; ++i)
  if (Math.hypot(...[0,1,2].map(k => r.world[3*i+k]-r.pose[3*i+k])) > 1e-5) moved++;
assert.equal(moved,1008);
assert.equal(cache.through,198);
const originalPose = r.poseAt.bind(r);
let visits = 0;
r.poseAt = (...args) => { ++visits; originalPose(...args); };
check(cache, 47, normal);
assert.equal(visits,1);
r.poseAt = originalPose;
console.log('PASS  Hop 1.30 s: all', moved, 'belly vertices move. Warm seek takes one skin pose,', cache.bytes, 'bytes for the clip.');
for (const cap of [0, .04, .5, 64]) {
  cache.setLimit(cap);
  for (const k of [128,156,198,195,196,155,77,1,198,0,157]) check(cache,k,normal);
  if (cap === .04) assert(cache.grid.has(100) && cache.grid.size === 1);
}
// The pool holds the visible 30 fps frames, but cannot fit every 120 Hz
// solver tick. Intermediate states must not push out early display poses.
cache.setLimit(cache.frameBytes * 125 / 1024 ** 2);
cache.move(4);
const firstDisplayed=r.world.slice();
for(let k=8;k<=196;k+=4) cache.move(k);
assert(cache.bytes<=cache.limit && cache.through===196);
assert(cache.nearby.has(4) && !cache.intermediate.has(4));
assert([...cache.intermediate].every(k=>cache.nearby.has(k)));
visits=0;
r.poseAt=(...args)=>{++visits;originalPose(...args);};
cache.move(4);
r.poseAt=originalPose;
assert.equal(visits,1);
assert.deepEqual(r.world,firstDisplayed);
cache.setLimit(64);
assert.equal(cache.intermediate.size,0);
console.log('PASS  Eviction prioritizes viewed frames within a limited cache');
cache.clear();
assert.equal(cache.move(198, 0),1);
assert.equal(cache.move(198, 0),2);
check(cache, 1, normal);
check(cache, 77, normal);
assert(cache.through<198);
const used=cache.bytes;
r.regions.setParameters({...r.regions.current.parameters,brushSize:24});
assert(!cache.refresh() && cache.bytes===used);
r.e.ch_kick(1,2,1);
r.e.ch_advance(3);
cache.detach();
check(cache, 77, normal);
console.log('PASS  Sparse, sub-frame budget, cancelled/replaced seek, brush change and transient kick');
function editBoth(apply) {
  for (const rig of [r,ref]) apply(rig,rig.regions);
  assert(cache.refresh());
  assert.equal(cache.bytes,0);
  const result=expected(ref,frames);
  for (const k of [156,1,120,198,195,13,77,59,156]) if (k <= cache.spec.ticks) check(cache,k,result);
}
editBoth((rig,l)=>l.setParameters({...l.current.parameters,rigStiffness:39},'abdomen'));
editBoth((rig,l)=>{rig.mask[rig.parts[2].begin]=.33;rig.updateWeights()});
editBoth((rig,l)=>{l.add();rig.partWeights('mesh:7','replace')});
editBoth((rig,l)=>l.enable(1,false));
editBoth((rig,l)=>l.enable(1,true));
for (const interpolation of ['linear','hold','smooth']) {
  editBoth((rig,l)=>{
    l.blendTracks=[{id:motionSpec(rig).id, enabled:true, interpolation,
      keys:[[0,15],[30,100],[127,7],[160,96],[198,15]]}];
    l.notifyChange();
  });
}
const keyed=expected(ref,frames);
cache.setLimit(.6);
for(const k of [198,59,168,157,13,77,156,157,120,156])check(cache,k,keyed);
const before=r.regions.save();
const bake=async()=>new Uint8Array(await (await bakeGLB(r,{fps:30,motion:r.motion,compression:'compressed',returnTime:1.3})).blob.arrayBuffer());
const originalBake = await bake();
cache.detach();
check(cache, 156, keyed);
assert.deepEqual(r.regions.save(),before);
assert.deepEqual(await bake(),originalBake);
console.log('PASS  Paint, material, region, mute, blend and interpolation edits invalidate. Identical keyed bake before and after seeking.');
for (const name of ['clip-0','sway','clip-1']) editBoth(r=>r.changeMotion(name));
cache.setLimit(16);
editBoth((rig,l)=>{rig.mask.fill(.95);rig.updateWeights()});
assert(cache.count > cache.capacity);
console.log('PASS  Clip changes, test sway and multiple WASM transfer pages');
