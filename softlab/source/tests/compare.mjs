import { FrameWindow } from '../web/diagnostics.js';
import assert from 'node:assert/strict';
import { readFileSync as read } from 'node:fs';
import { Rig } from '../web/rig.js';
import { RigGL } from '../web/rig-gl.js';
import { Regions } from '../web/regions.js';
import { bakeGLB, bakePlan, loopIssue } from '../web/bake.js';
import { panesFor } from '../web/compare.js';
import { report } from '../web/diagnostics.js';
import { outputFile, targetText } from '../web/bake-dialog.js';
const wasm = new WebAssembly.Module(read(new URL('../dist/character.wasm', import.meta.url)));
const bytes = read(new URL('../web/Mica.glb', import.meta.url));
async function makeRig() {
  const r = await Rig.load(Uint8Array.from(bytes).buffer, 'Private.glb', wasm);
  new Regions(r);
  r.partWeights('mesh:2', 'replace');
  r.changeMotion('clip-1');
  r.e.ch_kick(1.12, 3.38, .45);
  r.poseAt(.1);
  r.e.ch_advance(12);
  return r;
}
const r = await makeRig(), control = await makeRig();
const { e } = r;
const pixels = original => {
  e.ch_render(300, 400, 100, 0, .062, 0, 0, 0, 1, 0, original);
  return new Uint32Array(e.memory.buffer, e.ch_ptr(12), 120000).slice();
};
const mask = r.mask.slice(), world = r.world.slice(), pose = r.pose.slice();
const left = pixels(1), right = pixels(0);
assert(left.some((p,i) => p !== right[i]), 'No visible deformation');
assert.deepEqual(left, pixels(1));
assert.deepEqual(right, pixels(0));
assert.deepEqual(mask, r.mask);
assert.deepEqual(world, r.world);
assert.deepEqual(pose, r.pose);
const ref = await makeRig();
ref.e.ch_follow();
ref.e.ch_render(300, 400, 100, 0, .062, 0, 0, 0, 1, 0);
assert.deepEqual(left, new Uint32Array(ref.e.memory.buffer, ref.e.ch_ptr(12), 120000));
ref.dispose();
// Exercise the renderer's real control flow with recorded WebGL submissions.
const rects = [], uploads = [];
let normCalls = 0, submissions = 0;
const gpu = Object.create(RigGL.prototype);
const original = r.e;
r.e = { ...original, ch_normals(...params) { ++normCalls; original.ch_normals(...params); } };
Object.assign(gpu, {u:{}, buffers:[], maps:[],
  upload(key, src) { ++submissions; if (src === r.world || src === r.pose) uploads.push(src.slice()); },
  gl:new Proxy({canvas:{}, NO_ERROR:0, getError(){return 0;}, createBuffer(){return {};},
    createVertexArray(){return {};}, viewport(...rect){ rects.push(rect); }}, { get:(o, name) => o[name] ?? (()=>{}) })});
gpu.attach(r);
const baseCount = gpu.buffers.length;
const view = { w:801, h:480, mode:1, scale:120, panes:panesFor(801, .37, true, false) };
gpu.draw(view, 1202, 720, 0);
assert.deepEqual(rects, [[0,0,444,720],[444,0,758,720]]);
assert.deepEqual(uploads,[pose,world]);
const submitted = submissions;
for(let i=0;i<3;i++) {
  view.scale+=3;
  gpu.draw(view, 1202, 720, 0);
}
assert.equal(normCalls,2);
assert.equal(submissions,submitted);
assert(gpu.buffers.length>baseCount);
view.panes = panesFor(view.w, .37, true, true);
gpu.draw(view, 1202, 720, 0);
view.panes = panesFor(view.w, .37, false, false);
gpu.draw(view, 1202, 720, 0);
assert.deepEqual(uploads,[pose,world]);
assert.equal(gpu.buffers.length,baseCount);
assert.deepEqual(rects.at(-1), [0,0,1202,720]);
view.panes = panesFor(view.w,.37,true,false);
gpu.draw(view, 1202, 720, 0);
assert.equal(normCalls,3); // Only the released pane needs to be rebuilt.
++r.shapeVersion;
gpu.draw(view, 1202, 720, 0);
assert.equal(normCalls,5);
assert.deepEqual(uploads.slice(-2),[pose,world]);
gpu.release();
assert.equal(gpu.buffers.length,0);
r.e=original;
for (const rig of [r,control]) {
  rig.poseAt(.2);
  rig.e.ch_advance(12);
}
assert.deepEqual(r.world, control.world);
const opts = { motion:'clip-1', loop:true, fps:30, compression:'compressed' };
const estimate = bakePlan(r, opts);
const result = await bakeGLB(r, opts);
const baseline = await bakeGLB(control, opts);
const baked = Buffer.from(await result.blob.arrayBuffer());
assert(baked.equals(Buffer.from(await baseline.blob.arrayBuffer())));
assert.equal(result.clipName, estimate.outputName);
assert.equal(estimate.meshStats.length, 1);
assert(estimate.meshStats[0].added >= result.plan.meshStats[0].added);
assert.equal(result.plan.meshStats[0].added, result.plan.totalShapes);
assert.equal(result.plan.meshStats[0].error, result.plan.error);
assert.equal(outputFile(r, result.clipName), 'Private-Hop_Baked.glb');
assert.match(targetText(r, false, estimate), /Private-Hop_Baked.glb/);
r.blenderLink = {canApply:false};
assert.match(targetText(r, true, estimate), /Import as New Copy/);
r.blenderLink = {canApply:true, target:{rig:'Confidential',clips:[{}, {kind:'ACTION', label:'Hop', slot:7, replacing:true}]}, staged:[1]};
assert.match(targetText(r, true, estimate), /Confidential.*Hop.*Slot 7.*replaces.*pending/);
r.blenderLink.detached = true;
assert.match(targetText(r, true, estimate), /Import as New Copy/);
assert.equal(loopIssue(r.clips[1]), null);
assert.equal(loopIssue({tracks:[{name:'Joint.scale',getValueSize:()=>1,values:[1,2]}]}),'Joint.scale');
const windowStats=new FrameWindow();
for(let i=0;i<=310;i++) windowStats.draw(i<=290 ? i*16 : 290*16+(i-290)*47,2,1920,1080);
assert.deepEqual(windowStats.summary(),{median:16,p95:47,samples:300,width:1920,height:1080});
const support = report({rig:r,view:{gpu:true},comparison:{active:true},regions:r.regions,
  lastError:'file:///secret',timing:{fps:60,sim:1,draw:2,panes:2,window:windowStats.summary()}});
assert.match(support,/16 ms median.*47 ms p95.*1920 × 1080/);
windowStats.draw(9999,1,1920,1080);assert(!windowStats.summary());
assert.match(support, /WebGL 2.*2 viewport/);
assert.doesNotMatch(support,/secret|file:|Private|Confidential|Hop/);
console.log('PASS  Same-tick reference, two WebGL submissions, masks, solver state and identical compressed GLB',
  baked.length, 'bytes. Bake counts, destinations and diagnostic privacy checked.');
