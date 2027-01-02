import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { Rig } from '../web/rig.js';
import { Regions } from '../web/regions.js';
import { bakeGLB } from '../web/bake.js';
import { GLBWriter } from '../web/glb-writer.js';
import { batchName, inspectClips, makeJob, runBatch, statusOf } from '../web/bake-queue.js';
import { zipBakes, canZip, ZIP_LIMIT } from '../web/bake-zip.js';

const bytes = path => Uint8Array.from(readFileSync(new URL('../' + path, import.meta.url))).buffer;
const wasm = new WebAssembly.Module(bytes('dist/character.wasm'));
const writer = new GLBWriter(bytes('web/Mica.glb'));
const copy = JSON.parse(JSON.stringify(writer.doc.animations[0]));
copy.name = writer.doc.animations[1].name;
writer.doc.animations.push(copy);
const rig = await Rig.load(await writer.finish().arrayBuffer(), 'C:/_bad\\Míca?.glb', wasm);
const layers = new Regions(rig);
rig.partWeights('mesh:2', 'replace');
layers.setParameters(layers.current.parameters, 'abdomen');
rig.changeMotion('clip-1');
rig.poseAt(0.75);
const pose = rig.pose.slice(), mask = rig.mask.slice(), active = layers.current;
const inspect = () => inspectClips(rig, true);
const plan = info => info.clips.map(c => makeJob(rig, info, c, 30, c.index === 1 ? 'compressed' : 'auto', true));
let info = inspect();
assert.throws(() => plan(inspectClips(rig, false)), /All physics/);
layers.blendTracks = [{ id: info.clips[1].id, enabled: true, interpolation: 'smooth', keys: [[0,10],[120,80]] }];
info = inspect();
const jobs = plan(info);
assert.equal(jobs[1].closed, false);
assert(jobs[1].compressed);
assert.equal(new Set(jobs.map(j => j.filename)).size, 3);
assert.equal(new Set(jobs.map(j => j.id)).size, 3);
assert(!batchName('../foo', 1, '../../CON').includes('/'));
const outputs = [], failures = [], order = [];
let running = 0;
const options = {
  returnTime: 0.75,
  event({ job, type, result, message }) {
    if (type === 'done') outputs[job.index] = result;
    if (type === 'failed') failures.push([job.index, message]);
  },
};
const stats = await runBatch(rig, jobs, { ...options, async bake(r, opts) {
  assert.equal(running++, 0);
  assert.notEqual(r.regions, layers);
  assert.notEqual(r.regions.current.values, mask);
  assert.notEqual(r.regions.current.values, layers.current.values);
  assert.notEqual(r.regions.blendTracks, layers.blendTracks);
  order.push(opts.motion);
  try {
    if (opts.motion === 'clip-1') throw Error('Forced job failure');
    return await bakeGLB(r, opts);
  } finally { running--; }
}});
assert.deepEqual(stats, { done: 2, failed: 1, stopped: 0 });
assert.deepEqual(failures, [[1,'Forced job failure']]);
assert.deepEqual(order, jobs.map(j => j.options.motion));
assert(outputs[0] && !outputs[1] && outputs[2]);
const kept = outputs[0];
assert.equal((await runBatch(rig, [jobs[1]], options)).done, 1);
assert.equal(kept, outputs[0]);
assert.equal(rig.regions, layers);
assert.equal(rig.motion, 'clip-1');
assert.deepEqual(rig.pose, pose);
assert.equal(layers.current, active);
assert.deepEqual(rig.mask, mask);
for (const result of outputs) {
  const { doc } = new GLBWriter(await result.blob.arrayBuffer());
  assert.equal(doc.animations.length, 4);
  assert.equal(doc.animations[0].name, result.name);
  assert(doc.animations[0].channels.some(c => c.target.path === 'weights'));
}
assert(canZip(outputs));
assert(!canZip([{ blob: { size: ZIP_LIMIT }, job: jobs[0] }]));
const zip = await zipBakes(outputs);
assert.equal(zip.type,'application/zip');
assert(zip.size > outputs.reduce((n, o) => n + o.size, 0));
const setup = layers.save();
assert.equal(setup.bakeRecords.length, 3);
layers.load(setup);
assert.deepEqual(layers.bakeRecords, setup.bakeRecords);
assert.throws(() => layers.load({ ...setup, bakeRecords: [{ ...setup.bakeRecords[0], result: '../unsafe' }] }));
const states = () => {
  const analysis = inspect();
  return plan(analysis).map((job,i) => statusOf(analysis.clips[i], job, analysis.clips[i].previous, outputs[i]));
};
assert.deepEqual(states(), ['Current','Current','Current']);
layers.blendTracks[0].keys[1][1]++;
assert.deepEqual(states(), ['Current','Needs rebake','Current']);
layers.blendTracks[0].keys[1][1]--;
layers.setParameters({ ...layers.current.parameters, brushSize: 29 }, 'abdomen');
assert.deepEqual(states(), ['Current','Current','Current']);
rig.mask.fill(.5); layers.commitMask();
assert(states().every(s => s === 'Needs rebake'));
layers.load(setup);
const controller = new AbortController();
const events = [];
const stopped = await runBatch(rig, jobs, { ...options, signal: controller.signal, event(e) {
  if (e.type === 'done') events.push(e.job.index);
  if (e.job.index === 1) controller.abort();
}});
assert.deepEqual(stopped, { done: 1, failed: 0, stopped: 2 });
assert.deepEqual(events,[0]);
assert.equal(rig.motion,'clip-1');
assert.deepEqual(rig.pose, pose);
assert.deepEqual(rig.mask, mask);
console.log('PASS  Three clips, duplicate names, forced middle failure, retry, ZIP, edit detection and cancellation');

// A late cancellation during verification or just before the upload must
// leave the previous receipt alone. An acknowledged upload still counts.
const late = { blob: new Blob(['test']), plan: { idx: 0, fps: 30, totalShapes: 1 }, clipName: 'Test' };
for (const stage of ['Preparing', 'Verification', 'Sending to Blender', 'Acknowledged']) {
  const abort = new AbortController(), history = layers.bakeRecords;
  let sent = 0, started = 0;
  rig.blenderLink = { canApply: true, async send() {
    sent++;
    if (stage === 'Acknowledged') abort.abort();
    return { id: 'receipt' };
  }};
  const summary = await runBatch(rig, jobs, { send: true, returnTime: .75, signal: abort.signal,
    event(e) { if (e.stage === stage) abort.abort(); },
    bake: async () => {
      started++;
      if (stage === 'Verification') abort.abort();
      return late;
    }
  });
  const done = Number(stage === 'Acknowledged');
  assert.equal(started, Number(stage !== 'Preparing'));
  assert.equal(sent, done);
  assert.deepEqual(summary, { done, failed: 0, stopped: jobs.length - done });
  if (!done) assert.equal(layers.bakeRecords, history);
  else assert.equal(layers.bakeRecords.at(-1).result, 'receipt');
  assert.equal(rig.regions, layers);
  assert.deepEqual(rig.pose, pose);
}
console.log('PASS  Stopping a batch preserves previous history and completed Blender receipts');
