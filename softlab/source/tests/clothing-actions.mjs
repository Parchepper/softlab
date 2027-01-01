import assert from 'node:assert/strict';
import { readFileSync as read } from 'node:fs';
import { outfit,rolesFor } from './loose.mjs';
import { Rig } from '../web/rig.js';
import { Regions } from '../web/regions.js';
import { prepareSurface,settingsFor,defaultContact } from '../web/surface.js';
import { pinField,commitPins,undoPins } from '../web/clothing-profiles.js';
import { PlaybackCache } from '../web/playback-cache.js';
import { inspectClips,makeJob,runBatch } from '../web/bake-queue.js';
import { bakeGLB } from '../web/bake.js';
import { bakeCombined } from '../web/combined.js';
import { restoreProject,unpackProject,snapshotProject,packProject } from '../web/project.js';
import { previewRefresh } from '../web/project-refresh.js';
import { GLBWriter } from '../web/glb-writer.js';

const file=n=>Uint8Array.from(read(new URL('../'+n,import.meta.url))).buffer;
const wasm=new WebAssembly.Module(file('dist/character.wasm'));
const src=await outfit(file('web/Mica.glb'),['cape']);
const load=(bytes=src)=>Rig.load(bytes.slice(0),'Cloak.glb',wasm);
const r=await load(), l=new Regions(r), roles=rolesFor(r),i=roles.indexOf('cape'),p=r.parts[i];
const wave='clip-0',hop='clip-1',cache=new PlaybackCache(r);
const pose=()=>Buffer.from(r.world.slice().buffer);
const jobs=()=>{
 const meta=inspectClips(r,true);
 assert(!meta.error,meta.error);
 return meta.clips.map(c=>makeJob(r,meta,c,30,'compressed',false));
};
const wind=w=>l.tuneFabric(i,{...l.surfaceStats.styles[i],wind:w});
const style=()=>l.surfaceStats.styles[i];
r.changeMotion(hop);
l.setSurface(prepareSurface(r,settingsFor(r,roles,20,100,true,defaultContact)));
cache.move(60);const oldPose=pose(),prior=jobs();
l.overrideClothing('on');
wind(-68);
l.tuneContact({...defaultContact,clearance:12.5});
l.tuneSurface(true,64);
cache.move(60);const custom=pose();
assert(!custom.equals(oldPose));assert(!l.profiles.active);
assert.equal(jobs()[0].recipe,prior[0].recipe);
assert.notEqual(jobs()[1].recipe,prior[1].recipe);
const sig=jobs()[1].recipe;
r.changeMotion(wave);
assert.equal(style().wind,0);assert.equal(l.surface.strength,100);
wind(56);
assert.equal(jobs()[1].recipe,sig);
l.overrideClothing('copy',hop);
assert.equal(style().wind,-68);
l.overrideClothing('reset');
assert.equal(style().wind,56);
r.changeMotion(hop);
l.overrideClothing('off');assert.equal(style().wind,56);
l.overrideClothing('on');cache.move(60);assert(custom.equals(pose()));
l.setSurface(prepareSurface(r,l.baseSurface));
cache.move(60);assert(custom.equals(pose()));
console.log('PASS  Clothing override, suspension, copy, rebind, reset and isolated recipe invalidation');
const f=pinField(r),mask=r.mask.slice();
const e=r.e;
e.ch_render(640,640,160,Math.PI,.06,0,0,0,1,0,0);
let hit=false;
for(let y=410;y>225&&!hit;y-=4) for(let x=280;x<365;x+=4) {
 const face=e.ch_face(x,y);
 if(face<p.first || face>=p.first+p.faces) continue;
 if(e.ch_pin_dab(x,y,25,1,0,.65,p.begin,p.begin+p.v)){hit=true;break;}
}
assert(hit && f.some(v=>v===1));
assert(!f.some((v,k)=>v && (k<p.begin || k>=p.begin+p.v)));
assert.deepEqual(r.mask,mask);
commitPins(l,i,new Float32Array(p.v));
const pins=f.slice();
undoPins(l,i);
assert(!l.pins);
undoPins(l,i,false,true);
assert.deepEqual(l.pins,pins);
cache.move(60);
assert(!pose().equals(custom));
for(let k=0;k<f.length;k++) if(f[k]===1) {
 for(let j=0;j<3;j++) assert.equal(r.world[3*k+j],r.pose[3*k+j]);
}
const saved=l.save();
assert.equal(saved.surface.parts.at(-2)[3].wind,56);
const original=pose();
for(const bad of [a=>a.clothingOverrides[0].fabrics[0][1].wind=320,a=>a.clothingOverrides[0].fabrics[0][0]='skirt',
 a=>a.clothingOverrides.push(a.clothingOverrides[0]),a=>a.clothingPins.data='bad',a=>a.clothingOverrides[0].contact.limit=0]) {
 const doc=structuredClone(saved);bad(doc);assert.throws(()=>l.load(doc));assert.deepEqual(l.save(),saved);
}
const view={mode:1,quality:'full',tool:'test',time:.5,tuning:true,grid:true,part:'mesh:'+i,solo:false,
 bones:false,yaw:.2,pitch:.06,zoom:1,camera:[0,0,0],compare:true,split:50,enabled:true,rate:'1'};
view.clothingView={part:i,map:true,display:'pins',only:true};
const settings={single:null,batchTab:false,verifyClothing:true,batch:{fps:30,quality:'auto',rows:[]}};
const snapped=snapshotProject(r,view,settings);
const data=await unpackProject(await packProject(src,snapped));
assert.deepEqual(data.project.view.clothingView,view.clothingView);
assert.equal(data.project.bake.verifyClothing,true);
const clone=await load(data.source), restored=restoreProject(clone,data.project);
new PlaybackCache(clone).move(60);
assert.deepEqual(restored.save(),saved);assert.deepEqual(clone.world,r.world);
clone.dispose();
const file2=new GLBWriter(src.slice(0));file2.doc.animations.reverse();
const next=await load(await file2.finish().arrayBuffer());
const proposal=previewRefresh(r,next,snapped);
const moved=restoreProject(next,proposal.project);
assert.equal(proposal.project.bake.verifyClothing,true);
assert.equal(next.motion,wave);assert.equal(moved.surfaceStats.styles[i].wind,-68);
assert.deepEqual(moved.pins,pins);next.dispose();
console.log('PASS  Independent depth-tested pin brush, full locks, undo, invalid input rejection, project and clip reorder');
const individual=[];
for(const job of jobs()) individual.push((await bakeGLB(r,job.options)).blob);
const batch=[];
const totals=await runBatch(r,jobs(),{verifyClothing:true,event:evt=>{
 if(evt.type==='failed')throw Error(evt.message);
 if(evt.type==='done') {
   const fit=evt.result.fit;
   assert(!fit.warning,fit.warning);
   assert.equal(fit.clips[0].keys,evt.job.samples);
   assert.equal(fit.clips[0].midpoints,evt.job.samples-1);
   assert.equal(fit.clips[0].parts[0].target,evt.job.index ? 12.5 : 2);
   assert(Number.isFinite(fit.clips[0].parts[0].exportLoss));
   assert(fit.meshes.every(m=>m.expanded>0 && m.bytes>0));
   batch[evt.job.index]=evt.result.blob;
 }
}});
assert.equal(totals.done,2);
for(let j=0;j<2;j++)assert(Buffer.from(await individual[j].arrayBuffer()).equals(Buffer.from(await batch[j].arrayBuffer())));
assert.equal(style().wind,-68);assert.equal(r.motion,hop);
cache.detach();cache.move(60);assert(original.equals(pose()));
const combined=await bakeCombined(r,jobs(),{cap:96,verifyClothing:true});
assert(!combined.fit.warning,combined.fit.warning);
assert.equal(combined.fit.clips.length,2);
for (const clip of combined.fit.clips) {
  const x=clip.crossings;
  assert.equal(x.checked,clip.keys+clip.midpoints);
  assert(x.keys<=clip.keys && x.midpoints<=clip.midpoints);
  if(x.peak) assert(x.part && Number.isFinite(x.first) && x.first<=x.at);
}
assert(combined.fit.clips.every(c=>c.parts[0].midpoints!==null));
assert(combined.fit.clips.every(c=>Number.isFinite(c.parts[0].exportLoss)));
const playback=await load(await combined.blob.arrayBuffer());
for(const motion of [wave,hop]) {
 r.changeMotion(motion);cache.move(60);
 playback.changeMotion(motion);playback.poseAt(.5);
 let diff=0;
 for(let x=0;x<r.world.length;x++)diff=Math.max(diff,Math.abs(r.world[x]-playback.pose[x]));
 assert(diff/r.fit.elements[0]<.002,'pose mismatch '+diff);
}
playback.dispose();
l.muteClothing(true);
cache.move(60);assert.deepEqual(r.world,r.pose);
const restHop=r.pose.slice();
const zero=await bakeCombined(r,jobs(),{cap:96,verifyClothing:true});
assert(zero.fit.clips[1].muted);
const off=await load(await zero.blob.arrayBuffer());
off.changeMotion(hop);off.poseAt(.5);
for(let x=0;x<r.world.length;x++) assert(Math.abs(restHop[x]-off.pose[x])<.00001);
off.dispose();
l.muteClothing(false);cache.move(60);assert(original.equals(pose()));
const stop=new AbortController();
await assert.rejects(bakeGLB(r,{...jobs()[1].options,signal:stop.signal,verifyClothing:true,
  onProgress:(_,stage)=>{if(stage.startsWith('Reopening'))stop.abort();}}),{name:'AbortError'});
assert(stop.signal.aborted);
cache.detach();cache.move(60);assert(original.equals(pose()));
console.log('PASS  Independent, queued and combined GLB, unpainted muted take, original preview recovery');
r.dispose();
