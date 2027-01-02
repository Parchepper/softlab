import {readFileSync as read} from 'node:fs';
import assert from 'node:assert/strict';
import {Rig} from '../web/rig.js';
import {packProject,restoreProject,unpackProject} from '../web/project.js';
import {zipStored} from '../web/bake-zip.js';
import {PlaybackCache} from '../web/playback-cache.js';
import {fabricReport,contactReport,sweepReport,residuals} from '../web/surface.js';

const wasm=new WebAssembly.Module(read(new URL('../dist/character.wasm',import.meta.url)));
const {source,project}=await unpackProject(new Blob([read(new URL('../web/Mica-Cape.softlab',import.meta.url))]));
const rig=verification=>Rig.load(source.slice(0),project.setup.file,wasm,{verification});
const r=await rig(false), verifier=await rig(true);
assert.equal(verifier.id,r.id);
assert.equal(verifier.colors,null);
assert(verifier.e.memory.buffer.byteLength < r.e.memory.buffer.byteLength);
verifier.dispose();
const l=restoreProject(r,project), e=r.e;
const m=r.matrices, last=m.length-1, initial=m[last];
assert(e.ch_pose_ok());
for(const value of [NaN,Infinity,-Infinity]) {
  m[last]=value;
  assert.equal(e.ch_pose_ok(),0);
}
m[last]=initial;
const capture=()=>{
  const heat=[];
  for(let channel=1;channel<=5;channel++){
    e.ch_heatmap(channel,0,r.n);
    heat.push(new Uint32Array(e.memory.buffer,e.ch_ptr(50),r.n).slice());
  }
  return [r.world.slice(),r.pose.slice(),contactReport(r),sweepReport(r),fabricReport(r),residuals(r),e.ch_panel_crossings(),heat];
};
const c=new PlaybackCache(r,64);
assert(c.viewWords>0);
c.move(3);
c.move(17);
const expected=capture();
c.move(18);
const next=capture();
c.clear();
c.move(3);
c.move(17);
c.move(3);
c.move(17);
assert.equal(c.metrics.displayHits,2);
assert.deepEqual(capture(),expected);
const steps=c.metrics.steps;
c.move(18);
assert.equal(c.metrics.steps,steps+1);
assert.deepEqual(capture(),next);
assert(c.bytes<=c.limit);
c.setLimit(c.stateWords*4/1024**2);
assert.equal(c.viewWords,0);
c.move(17);
assert(c.bytes<=c.limit);
c.setLimit(64);
c.setViews(false);
c.move(17);
assert.equal(c.viewWords,0);
assert.deepEqual(r.world,expected[0]);
c.setViews(true);
c.move(17);
l.tuneContact({...l.surface.contact,clearance:l.surface.contact.clearance===2?3:2});
assert(c.refresh());
assert.equal(c.bytes,0);
r.dispose();

// Repeated saves may reuse the immutable model checksum. Imports still
// read and verify every archive, including archives with changed bytes.
const model=new Blob([source]), slice=model.slice.bind(model);
let reads=0;
model.slice=(...args)=>{++reads;return slice(...args);};
const a=await packProject(model,project), before=reads;
assert(before);
let progress;
const b=await packProject(model,project,f=>progress=f);
assert.equal(reads,before);
assert.equal(progress,1);
assert.deepEqual(await a.arrayBuffer(),await b.arrayBuffer());
const bad=new Uint8Array(await b.arrayBuffer());
const offset=bad.findIndex((v,i)=>v===103 && bad[i+1]===108 && bad[i+2]===84 && bad[i+3]===70);
assert(offset>0);
bad[offset+24]^=1;
await assert.rejects(unpackProject(new Blob([bad])));
const abort=new AbortController();abort.abort();
await assert.rejects(zipStored([['source.glb',model]],abort.signal),{name:'AbortError'});
console.log('PASS  Display replay, diagnostics, resume, limits, verification rig, pose validation and project checksum reuse');
