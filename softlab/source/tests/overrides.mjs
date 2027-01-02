import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { Rig } from '../web/rig.js';
import { Regions } from '../web/regions.js';
import { bakeGLB } from '../web/bake.js';
import { inspectClips, makeJob, runBatch } from '../web/bake-queue.js';
import { bakeCombined } from '../web/combined.js';
import { PlaybackCache } from '../web/playback-cache.js';
import { snapshotProject, restoreProject, packProject, unpackProject } from '../web/project.js';
import { previewRefresh } from '../web/project-refresh.js';
import { GLBWriter } from '../web/glb-writer.js';

const bytes = path => Uint8Array.from(readFileSync(new URL('../' + path, import.meta.url))).buffer;
const wasm = new WebAssembly.Module(bytes('dist/character.wasm'));
const src = bytes('web/Mica.glb');
const load = (buf = src) => Rig.load(buf, 'Mica.glb', wasm);
const r = await load(), l = new Regions(r), cache = new PlaybackCache(r);
const wave = 'clip-0', hop = 'clip-1';
const jobs = (mode = 'compressed') => {
  const info = inspectClips(r, true);
  return info.clips.map(c => makeJob(r, info, c, 30, mode, false));
};
const recipes = () => jobs().map(j => j.recipe);
const set = (d, link) => l.setParameters({ ...l.current.parameters, rigDamping: d }, link);
const damping = () => l.current.parameters.rigDamping;
r.partWeights('mesh:2','replace');
const belly = l.current;
r.changeMotion(hop);
cache.move(156);
const pose = () => Buffer.from(r.world.slice().buffer);
const first = pose(), old = recipes();
l.override('on');
set(87,'arm');
cache.move(156);
const custom = pose();
assert(!custom.equals(first));
assert.equal(recipes()[0],old[0]);
assert.notEqual(recipes()[1],old[1]);
const edited = recipes()[1];
r.changeMotion(wave);
assert.equal(damping(),22);
assert.equal(l.current.switchAs,undefined);
set(13);
assert.equal(recipes()[1],edited);
l.override('copy',hop);
assert.equal(damping(),87);
set(29);
r.changeMotion(hop);
assert.equal(damping(),87);
cache.move(156);
assert(custom.equals(pose()));
l.override('off');
assert.equal(damping(),13);
set(15);
l.override('on');
assert.equal(damping(),87);
r.changeMotion(wave);
l.override('reset');
assert.equal(damping(),15);
l.rename('Midsection');
l.add();
r.partWeights('mesh:7','replace');
l.enable(0,false);
r.changeMotion(hop);
assert(l.items[0].enabled);
l.enable(1,false);
l.select(0);
r.mask[0]=.7;
r.mask[r.parts[2].begin]=.6;
r.updateWeights();
r.changeMotion(wave);
assert.equal(l.items[0],belly);
assert.equal(l.current.name,'Midsection');
assert.deepEqual(r.mask,belly.values);
assert(!l.current.enabled && l.items[1].enabled);
l.history(false);
r.changeMotion(hop);
assert(l.current.enabled && !l.items[1].enabled);
l.setFrameRate(25);
const saved=l.save();
assert.equal(saved.regions[0].parameters.rigDamping,15);
assert.equal(saved.overrides[0].regions[0].parameters.rigDamping,87);
assert(!JSON.stringify(saved.overrides).includes('"data"'));
for (const change of [s=>s.overrides.push(s.overrides[0]),s=>s.overrides[0].regions.pop(),
  s=>s.overrides[0].regions[0].parameters.rigTravel=90,s=>s.overrides[0].id='',
  s=>s.overrides[0].regions[0].color=s.regions[1].color,s=>s.frameRate=121]) {
  const bad=structuredClone(saved);change(bad);assert.throws(()=>l.load(bad));
  assert.deepEqual(l.save(),saved);
}
l.load(saved);
assert.equal(damping(),87);
const view={enabled:true,rate:'1',tool:'paint',mode:0,time:1.3,tuning:false,quality:'full',part:'mesh:2',
  solo:false,bones:false,yaw:0,pitch:.1,zoom:1,grid:true,camera:[0,0,1],compare:false,split:50};
const settings=snapshotProject(r,view,{single:null,batchTab:false,batch:{rows:[],fps:30,quality:'auto'}});
const opened=await unpackProject(await packProject(src,settings));
const loaded=await load(opened.source);
assert.deepEqual(restoreProject(loaded,opened.project).save(),saved);
const w=new GLBWriter(src.slice(0));
w.doc.animations.reverse();
const refreshed=await load(await w.finish().arrayBuffer());
const proposal=previewRefresh(r,refreshed,settings);
const restored=restoreProject(refreshed,proposal.project);
assert.equal(refreshed.motion,wave);
assert.equal(restored.current.parameters.rigDamping,87);
assert.equal(restored.frameRate,25);
refreshed.changeMotion(hop);
assert.equal(restored.current.parameters.rigDamping,15);
console.log('PASS  Shared masks, independent edits, mute, copy, suspend, reset, setup, cache, project and reordered clips');

const selection=jobs(), individual=[];
for (const j of selection) individual.push((await bakeGLB(r,j.options)).blob);
assert.deepEqual(l.save(),saved);
const batch=[];
const result=await runBatch(r,selection,{event:e=>{ if(e.type==='failed')throw Error(e.message);
  if(e.type==='done')batch[e.job.index]=e.result.blob; }});
assert.equal(result.done,2);
for(const i of [0,1])assert(Buffer.from(await batch[i].arrayBuffer()).equals(Buffer.from(await individual[i].arrayBuffer())));
assert.equal(damping(),87);
assert.equal(r.motion,hop);
const combined=await bakeCombined(r,selection,{cap:64});
const group=await load(await combined.blob.arrayBuffer());
for (const [i,job] of selection.entries()) {
  const one=await load(await individual[i].arrayBuffer());
  group.changeMotion(job.options.motion);
  one.changeMotion(wave);
  const off=r.parts[i ? 7 : 2];
  const on=r.parts[i ? 2 : 7];
  let moved=false;
  r.changeMotion(job.options.motion);
  for (const t of [.1,.3,.65,1,1.3]) {
    for (const rig of [r,one,group]) rig.poseAt(t);
    for (const rig of [one,group]) {
      for(let k=off.begin*3;k<(off.begin+off.v)*3;k++) assert.equal(rig.pose[k],r.pose[k]);
      for(let k=on.begin*3;k<(on.begin+on.v)*3;k++) if(Math.abs(rig.pose[k]-r.pose[k])>1e-5)moved=true;
    }
    assert.equal(group.pose.findIndex((v,k)=>v!==one.pose[k]),-1);
  }
  assert(moved);
}
r.changeMotion(hop);
l.enable(0,false);
assert.equal(l.simulated,0);
const silent=await load(await (await bakeGLB(r,jobs()[1].options)).blob.arrayBuffer());
silent.changeMotion(wave);silent.poseAt(.5);r.poseAt(.5);
assert.equal(silent.pose.findIndex((v,k)=>v!==r.pose[k]),-1);
const kept=l.save();
const abort=new AbortController();
await assert.rejects(bakeCombined(r,jobs(),{signal:abort.signal,onProgress(){abort.abort()}}),{name:'AbortError'});
assert.deepEqual(l.save(),kept);
console.log('PASS  Single, batch, combined, muted mesh isolation, neutral clip and cancellation');

// A neutral action still writes reset tracks for the painted mesh set.
// Repainting a different mesh changes the GLB even with every layer muted.
const neutral = recipes()[1];
const previous = inspectClips(r, true).clips[1].geometry.affected;
const next = r.parts.find(part => !previous.has(part.nodeIndex));
r.mask[next.begin] = .5;
l.commitMask();
assert.equal(l.simulated, 0);
assert(inspectClips(r, true).clips[1].geometry.affected.has(next.nodeIndex));
assert.notEqual(recipes()[1], neutral);
console.log('PASS  Muted clips need a new bake when their reset meshes change');
