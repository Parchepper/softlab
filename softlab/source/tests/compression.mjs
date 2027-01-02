// Real motion that exceeds both the old GLB target limit and the old bridge
// time limit. Repeat the bundled clip in its original sample domain.
import assert from 'node:assert/strict';
import { readFileSync as read } from 'node:fs';
import { Rig } from '../web/rig.js';
import { Regions } from '../web/regions.js';
import { bakeGLB, bakePlan, writeTakes, isPeriodic } from '../web/bake.js';
import { GLBWriter } from '../web/glb-writer.js';
import { samplePlan, SampleChunks } from '../web/bake-samples.js';

const bytes = (name) => Uint8Array.from(read(new URL('../' + name, import.meta.url))).buffer;
const wasm = new WebAssembly.Module(bytes('dist/character.wasm'));
const load = (data) => Rig.load(data, 'Mica.glb', wasm);
const input = bytes('web/Mica.glb');
const base = await load(input);
const writer = new GLBWriter(input);
// Pass --long to exceed the desktop chunk budget and force a full replay.
const long = process.argv.includes('--long');
const repeats = long ? 200 : 50;
const duration = long ? 330 : 82.5;
const expected = duration * 30 + 1;
const modeExpected = long ? 'replay' : 'chunks';
const animation = writer.doc.animations[1];
for (const sampler of animation.samplers) {
  const times = (await base.sourceAccessor(sampler.input)).array;
  const attr = await base.sourceAccessor(sampler.output);
  const n = times.length - 1;
  const step = attr.itemSize;
  const x = new Float32Array(n * repeats + 1);
  const y = new Float32Array(x.length * step);
  for (let i = 0; i < repeats; i++) {
    for (let k = 0; k <= n; k++) x[i * n + k] = times[k] + times[n] * i;
    y.set(attr.array, i * n * step);
  }
  sampler.input = writer.floats(x);
  sampler.output = writer.floats(y, step);
}
animation.name = 'LongHop';
const original = await writer.finish().arrayBuffer();
const r = await load(original);
const layers = new Regions(r);
r.partWeights('mesh:2', 'replace');
layers.add();
r.partWeights('mesh:7', 'replace');
layers.setParameters({ ...layers.current.parameters, rigStiffness: 37, rigDamping: 48 });
const opts = { motion: 'clip-1', fps: 30, loop: true };
const preview = bakePlan(r, opts);
assert.equal(preview.samples, expected);
assert(preview.compressed && preview.closed && !preview.cached);
assert.equal(samplePlan(preview).mode,modeExpected);
assert.equal(samplePlan({...preview,frames:1000000}).mode,'replay');
assert.throws(() => bakePlan(r, { ...opts, compression: 'exact' }), /Compressed/);
const before = r.strength.slice();
const abort = new AbortController();
await assert.rejects(
  bakeGLB(r, {
    ...opts,
    signal: abort.signal,
    onProgress: (_, stage) => {
      if (stage === (long ? 'Replaying simulation to fit motion' : 'Finding reusable shapes')) abort.abort();
    },
  }),
  { name: 'AbortError' },
);
assert.deepEqual(r.strength, before);
const started = performance.now();
const { blob, plan, clipName } = await bakeGLB(r, opts);
assert.equal(plan.sampleMode,modeExpected);
assert.equal(plan.meshStats.reduce((s, mesh) => s + mesh.added, 0), plan.totalShapes);
for (const mesh of plan.meshStats) assert(mesh.added <= preview.shapes && Number.isFinite(mesh.error));
console.log('LongHop ·', plan.samples, 'samples,', plan.totalShapes, 'added shapes,', blob.size,
  'bytes,', Math.round(performance.now()-started), 'ms');
assert.equal(clipName, 'LongHop_Baked');
assert(plan.shapes <= 48 && plan.shapes > 0);
assert(plan.totalShapes <= 96);
assert(plan.error < 0.04, plan.error);
assert.deepEqual(r.strength, before);
const baked = await blob.arrayBuffer(),
  output = await load(baked);
const doc = new GLBWriter(baked).doc;
assert.equal(output.clips[0].duration, duration);
assert(isPeriodic(output.clips[0]));
assert.deepEqual(doc.skins, writer.doc.skins);
assert.deepEqual(doc.materials, writer.doc.materials);
const tracks = doc.animations[0].channels.filter((c) => c.target.path === 'weights');
assert.equal(tracks.length, 2);
for (const c of tracks) {
  const sampler = doc.animations[0].samplers[c.sampler];
  const times = (await output.sourceAccessor(sampler.input)).array;
  const values = (await output.sourceAccessor(sampler.output)).array;
  const width = doc.meshes[doc.nodes[c.target.node].mesh].weights.length;
  assert.equal(times.length, expected);
  assert.equal(values.length, times.length * width);
  assert(values.every((v) => Number.isFinite(v) && v >= 0 && v <= 1));
  assert.deepEqual(values.slice(0, width), values.slice(-width));
  for (let k = 0; k < times.length; k++) assert(times[k] === Math.fround(k / 30));
}
// Full skinned simulation, independent of the exporter's sparse recording path.
r.changeMotion('clip-1');
output.changeMotion('clip-0');
const warm = 480;
r.poseAt(plan.duration - warm / 120);
r.e.ch_reset();
let error = 0,
  signal = 0;
for (let k = -warm + 1; k < plan.ticks; k++) {
  const t = k < 0 ? plan.duration + k / 120 : k / 120;
  r.poseAt(t);
  r.e.ch_advance(1);
  if (k < 0 || k % 120 !== 0) continue;
  output.poseAt(t);
  for (let i = 0; i < r.n; i++)
    if (r.strength[i] > 0.001) {
      for (let j = 3 * i; j < 3 * i + 3; ++j) {
        signal += (r.pose[j] - r.world[j]) ** 2;
        error += (output.pose[j] - r.world[j]) ** 2;
      }
    }
}
assert(signal > 0);
assert(Math.sqrt(error / signal) < 0.04, Math.sqrt(error / signal));
console.log(
  'PASS  ' + duration + ' s at 30 fps, 2 meshes, ' + plan.sampleMode + ', loop, cancel and playback',
  plan.totalShapes,
  plan.error,
);
// A high-detail rebake must leave the earlier weights intact.
new Regions(output);
output.partWeights('mesh:2', 'replace');
const short = await bakeGLB(output, { motion: 'clip-1', fps: 30, compression: 'high' });
assert(short.plan.compressed && short.plan.cached);
const reloaded = await load(await short.blob.arrayBuffer());
output.changeMotion('clip-0');
reloaded.changeMotion('clip-1');
for (const t of [0, 1, 45.2, duration - 2.5]) {
  output.poseAt(t);
  reloaded.poseAt(t);
  assert.deepEqual(output.pose, reloaded.pose);
}
const zero = new Regions(base);
base.partWeights('mesh:2', 'replace');
zero.setParameters({ ...zero.current.parameters, rigGravity: 0 });
const rest = await bakeGLB(base, { motion: 'rest', fps: 30, compression: 'compressed' });
assert.equal(rest.plan.shapes, 1);
assert.equal(rest.plan.error, 0);
assert.equal((await load(await rest.blob.arrayBuffer())).clips[0].duration, 2);
console.log('PASS  Cached compression, old animated shape keys, stationary surface');

// Use a small actual multi-mesh take for deterministic comparisons. Force
// the chunk path and simulate a read error without huge allocations.
const mode={motion:'clip-0',loop:true,fps:30,compression:'compressed'};
async function record(kind) {
  const p=bakePlan(r,mode), writer=new GLBWriter(r.source), abort=new AbortController();
  if(kind!=='memory') p.cached=false;
  const project=SampleChunks.prototype.project;
  let chunks;
  try {
    SampleChunks.prototype.project=function(...args) {
      chunks=this;
      if(kind==='replay') this.pages[0]={arrayBuffer:async()=>{ throw Error('Read failure'); }};
      if(kind==='cancel') abort.abort();
      return project.apply(this,args);
    };
    const [take]=await writeTakes(r,writer,[p],p,{signal:abort.signal});
    assert.equal(p.sampleMode,kind);
    return {shapes:Buffer.from(await writer.finish().arrayBuffer()),tracks:[...take.tracks.values()].map(t=>t.values)};
  } finally {
    SampleChunks.prototype.project=project;
    if(kind!=='memory') {
      assert(chunks);
      assert.equal(chunks.pages.length,0);
      assert.equal(chunks.bases.length,0);
      assert.equal(chunks.page,null);
    }
  }
}
const memoized=await record('memory');
assert.deepEqual(await record('chunks'),memoized);
assert.deepEqual(await record('replay'),memoized);
await assert.rejects(record('cancel'),{name:'AbortError'});
console.log('PASS  Identical shapes and tracks from memory, temporary chunks and replay, cleanup on abort');
