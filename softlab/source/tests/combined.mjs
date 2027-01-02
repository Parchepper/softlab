import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { Rig } from '../web/rig.js';
import { Regions } from '../web/regions.js';
import { mergeExpressions } from '../web/merge-expressions.js';
import { bakeGLB, bakePlan } from '../web/bake.js';
import { inspectClips, makeJob, runBatch } from '../web/bake-queue.js';
import { bakeCombined, combinedEstimate } from '../web/combined.js';
import { GLBWriter } from '../web/glb-writer.js';

const bytes = path => Uint8Array.from(readFileSync(new URL('../' + path, import.meta.url))).buffer;
const wasm = new WebAssembly.Module(bytes('dist/character.wasm'));
const source = bytes('web/Mica.glb');
const load = async blob => Rig.load(await blob.arrayBuffer(), 'clips.glb', wasm);
function paint(r) {
  const layers = new Regions(r);
  r.partWeights('mesh:2', 'replace');
  layers.setParameters(layers.current.parameters, 'abdomen');
  return layers;
}
function jobs(r, mode) {
  const info = inspectClips(r, true);
  return info.clips.map((c, i) => makeJob(r, info, c, 30, Array.isArray(mode) ? mode[i] : mode, true));
}
const r = await Rig.load(source, 'example/Míca.glb', wasm);
const layers = paint(r);
layers.blendTracks = [{ id: inspectClips(r, true).clips[1].id, enabled: true,
  interpolation: 'smooth', keys: [[0,20],[80,90],[198,20]] }];
r.changeMotion('clip-1');
r.poseAt(.42);
const mask = r.mask.slice(), pose = r.pose.slice();
const restored = () => {
  assert.equal(r.motion, 'clip-1');
  assert.equal(r.regions, layers);
  assert.deepEqual(r.mask, mask);
  assert.deepEqual(r.pose, pose);
  assert.equal(layers.bakeRecords.length, 0);
};
const opts = { cap: 64, returnTime: .42 };
const separateJobs = jobs(r, 'compressed');
const exact = jobs(r, 'exact');
assert.throws(() => combinedEstimate(r, []), /Select at least/);
assert.throws(() => combinedEstimate(r, [exact[0], exact[0]]), /distinct/);
assert.throws(() => combinedEstimate(r, exact, opts), /Exact clips/);
assert.throws(() => combinedEstimate(r, separateJobs, { cap: 513 }), /1–512/);
assert.throws(() => combinedEstimate(r, separateJobs, { error: 0 }), /RMS/);
const controller = new AbortController();
await assert.rejects(bakeCombined(r, separateJobs, { ...opts, signal: controller.signal,
  onProgress(value) { if (value > 0) controller.abort(); } }), { name: 'AbortError' });
restored();
await assert.rejects(bakeCombined(r, separateJobs, { ...opts, cap: 2, error: 1 }), /RMS/);
restored();

const combined = await bakeCombined(r, separateJobs, opts);
restored();
assert(!combined.shared);
assert.equal(combined.filename, 'SoftLab-Mica-Combined.glb');
assert.equal(combined.clips[1].meshes[0].offset, combined.clips[0].meshes[0].added);
const shared = await bakeCombined(r, separateJobs, { ...opts, cap: 4 });
restored();
assert(shared.shared && shared.worst.error < .02);
assert(shared.meshStats[0].added <= 4);
const main = await load(combined.blob), small = await load(shared.blob);
const names = ['Wave_Baked', 'Hop_Baked', 'Wave', 'Hop'];
const original = new GLBWriter(source).doc;
for (const result of [combined, shared]) {
  const doc = new GLBWriter(await result.blob.arrayBuffer()).doc;
  assert.deepEqual(doc.animations.map(a => a.name), names);
  for (const name of ['nodes','meshes','skins','materials','textures','images'])
    assert.equal(doc[name]?.length, original[name]?.length);
  for (const [i,c] of result.clips.entries()) {
    assert.equal(c.fps, 30);
    assert.equal(c.duration, r.clips[i].duration);
    assert(c.closed);
  }
}
let sum = 0;
for (const [i,job] of separateJobs.entries()) {
  const one = await bakeGLB(r, { ...job.options, returnTime: .42 });
  sum += one.blob.size;
  const ind = await load(one.blob);
  for (const [rig, idx] of [[r,i], [ind,0], [main,i], [small,i]]) rig.changeMotion('clip-' + idx);
  const bounds = combined.clips[i].meshes[0];
  let error = 0, energy = 0;
  for (let k = 0; k < job.samples - 1; ++k) {
    const t = k / 30;
    for (const rig of [ind, main, small, r]) rig.poseAt(t);
    assert.deepEqual(main.pose, ind.pose, 'Disjoint ranges reproduce the individual bake');
    main.parts[2].mesh.morphTargetInfluences.forEach((value, j) => {
      if (j < bounds.offset || j >= bounds.offset + bounds.added) assert.equal(value, 0);
    });
    const p = r.parts[2];
    for (let j = p.begin * 3; j < (p.begin + p.v) * 3; j++) {
      error += (small.pose[j] - ind.pose[j]) ** 2;
      energy += (ind.pose[j] - r.pose[j]) ** 2;
    }
  }
  assert(energy > 0 && Math.sqrt(error / energy) < .025, 'Shared fit versus individual bake ' + i + ': ' + Math.sqrt(error / energy));
  for (const rig of [main, small]) {
    rig.changeMotion('clip-' + (i + 2));
    rig.poseAt(.48);
    assert(rig.parts[2].mesh.morphTargetInfluences.every(x => x === 0));
  }
}
assert(combined.blob.size < sum && shared.blob.size < sum);
console.log('PASS  Shared and independent shapes, sample comparisons, switch reset, budget, RMS rejection and cancel');

// Insert a short expression peak between two physics keys. Exercise each
// glTF interpolation, a second painted mesh, colliding labels and an
// unselected source. The latter still needs neutral physics tracks.
const writer = new GLBWriter(source), doc = writer.doc;
const floats = (values, n) => writer.floats(Float32Array.from(values), n);
const id = r.parts[2].nodeIndex, mesh = doc.meshes[doc.nodes[id].mesh];
const primitive = mesh.primitives[0], count = doc.accessors[primitive.attributes.POSITION].count;
primitive.targets = [{ POSITION: floats(new Float32Array(count * 3).fill(.001), 3) }];
mesh.extras = { targetNames: ['Expression'] };
mesh.weights = [0];
doc.animations.push(structuredClone(doc.animations[0]), structuredClone(doc.animations[1]));
for (const [i,a] of doc.animations.entries()) {
  a.name = ['Test/a', 'Test:a', 'Test_a_Baked', 'RESET'][i];
  if (i === 3) continue;
  const interpolation = ['LINEAR', 'STEP', 'CUBICSPLINE'][i];
  const input = floats([0, .415, .89]);
  const output = floats(i === 2 ? [0,0,.2, 0,.85,-.1, -.3,0,0] : [0,.85,0]);
  const sampler = a.samplers.push({ input, output, interpolation }) - 1;
  a.channels.push({ sampler, target: { node: id, path: 'weights' } });
}
const multi = await load(writer.finish());
const paintLayers = paint(multi);
paintLayers.add();
multi.partWeights('mesh:7', 'replace');
const list = jobs(multi, ['compressed','auto','exact','auto']).slice(0,3);
const mixed = await bakeCombined(multi, list, { cap: 110 });
assert(mixed.shared);
assert.equal(mixed.meshStats.length, 2);
assert.deepEqual(mixed.clips.map(c => c.shared), [true,true,false]);
assert.equal(mixed.clips[2].meshes[0].added, list[2].shapes);
const checked = await load(mixed.blob);
assert.equal(checked.clips.length, 7);
const labels = new Set(checked.clips.map(c => c.name));
assert.equal(labels.size, 7);
assert(!labels.has('RESET'));
assert.deepEqual(checked.parts[2].mesh.morphTargetDictionary.Expression, 0);
for (let i = 0; i < 4; ++i) {
  multi.changeMotion('clip-' + i);
  for (const clip of i < 3 ? [i, i+3] : [6]) {
    checked.changeMotion('clip-' + clip);
    for (const t of [0,.173,.411,.415,.417,.521,.873,.89,.93]) {
      multi.poseAt(t);
      checked.poseAt(t);
      const src = multi.parts[2].mesh.morphTargetInfluences;
      const dst = checked.parts[2].mesh.morphTargetInfluences;
      assert(Math.abs(src[0] - dst[0]) < 1e-5, 'Expression ' + i + ' at ' + t);
      if (clip >= 3) {
        assert(dst.slice(1).every(w => w === 0));
        assert(checked.parts[7].mesh.morphTargetInfluences.every(w => w === 0));
      }
    }
  }
}
console.log('PASS  Expression curves, mixed compression, two meshes, name collisions and unselected source');

// A blink between two physics samples must survive a single or batch download too.
for (let i = 0; i < 3; i++) {
  const job = list[i];
  const single = await bakeGLB(multi, job.options);
  const rig = await load(single.blob);
  rig.changeMotion('clip-0');
  multi.changeMotion(job.options.motion);
  for (const t of [.173, .411, .415, .417, .521, .873, .89, .93]) {
    multi.poseAt(t);
    rig.poseAt(t);
    assert(Math.abs(multi.parts[2].mesh.morphTargetInfluences[0] - rig.parts[2].mesh.morphTargetInfluences[0]) < 1e-5,
      'Single-clip expression ' + i + ' at ' + t);
  }
  rig.dispose();
}
console.log('PASS  Single-clip downloads preserve linear, step and cubic expressions between physics keys');

// The direct Blender transfer reads linear columns from the sampled times.
const linked = await bakeGLB(multi, { ...list[2].options, linearReturn: true });
const directDoc = new GLBWriter(await linked.blob.arrayBuffer()).doc;
const direct = directDoc.animations[0];
const sampler = direct.samplers[direct.channels.find(c => c.target.path === 'weights' && c.target.node === id).sampler];
assert.equal(sampler.interpolation, 'LINEAR');
assert.equal(directDoc.accessors[sampler.input].count, linked.plan.samples);

// Import-only Blender jobs must keep the subframe facial curves just like
// a download, even when other actions in this session allow direct apply.
for (const detached of [false, true]) {
  let uploaded;
  multi.blenderLink = { canApply: true, detached,
    target: { clips: [null, null, { kind: detached ? 'ACTION' : 'AMBIGUOUS' }] },
    async send(blob) { uploaded = blob; return { id: 'copy' }; } };
  const stats = await runBatch(multi, [list[2]], { send: true });
  assert.equal(stats.done, 1);
  const copy = new GLBWriter(await uploaded.arrayBuffer()).doc.animations[0];
  const weight = copy.channels.find(c => c.target.path === 'weights' && c.target.node === id);
  assert.equal(copy.samplers[weight.sampler].interpolation, 'CUBICSPLINE');
}
multi.blenderLink = null;
console.log('PASS  Import-only Blender clips preserve authored expression curves');

// The previous key of a late STEP must be representably earlier than the jump.
const accessor = a => ({ itemSize: 1, count: a.length, getX: i => a[i] });
const step = await mergeExpressions({ sourceAccessor: i => accessor(i ? [0,1] : [0,3000]) },
  { input:0, output:1, interpolation:'STEP' }, 1, Float32Array.of(0,2999,3000), Float32Array.of(0,0,0,.5,1,1), 2);
assert(step.times.at(-2) > 2999.999 && step.times.at(-2) < 3000);
assert.equal(step.values.at(-4), 0);
assert.equal(step.values.at(-2), 1);

// A long expression channel on an unselected clip is also padded. Alter the
// header for planning only so the test never allocates a giant source track.
const large = new GLBWriter(multi.source);
const oldAnimation = large.doc.animations[0];
const oldSampler = oldAnimation.samplers[oldAnimation.channels.find(c => c.target.path === 'weights').sampler];
large.doc.accessors[oldSampler.input].count = 240000;
const probe = Object.create(multi);
probe.source = await large.finish().arrayBuffer();
const bounded = bakePlan(probe,list[1].options);
assert(bounded.shapes <= 24 && bounded.shapes > 0);
assert.throws(() => bakePlan(probe, { ...list[1].options, compression:'exact' }), /Exact/);
console.log('PASS  Blender linear return, late expression steps and long source weight budgets');
