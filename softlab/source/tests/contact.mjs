// Tests use the real Emscripten solver. The plate checks analytic distances,
// while the rig exercises UI-independent preview, saving and export.
import assert from 'node:assert/strict';
import { readFileSync as read } from 'node:fs';
import { Rig } from '../web/rig.js';
import { Regions } from '../web/regions.js';
import { prepareSurface, settingsFor, installSurface, showSurface, contactReport } from '../web/surface.js';
import { inspectClips, makeJob, runBatch } from '../web/bake-queue.js';
import { bakeGLB } from '../web/bake.js';
import { bakeCombined } from '../web/combined.js';
import { PlaybackCache } from '../web/playback-cache.js';
import { fitted } from './fitted.mjs';
import { pinField,commitPins } from '../web/clothing-profiles.js';

const bytes = path => Uint8Array.from(read(new URL('../' + path, import.meta.url))).buffer;
const wasm = new WebAssembly.Module(bytes('dist/character.wasm'));
const auto={mode:'correct',clearance:2,limit:25};
const eps=(x,y,tol=.000002)=>assert(Math.abs(x-y)<=tol, x+' vs '+y);
const compare=(x,y,tol)=>{ assert.equal(x.length,y.length); x.forEach((v,i)=>eps(v,y[i],tol)); };
function plate(flip) {
  const e=new WebAssembly.Instance(wasm,{}).exports;
  e._initialize?.();
  const end=e.ch_layout(8,4,2,1,0);
  if (end>e.memory.buffer.byteLength) e.memory.grow(Math.ceil((end-e.memory.buffer.byteLength)/65536));
  const view=(slot,n,T=Float32Array)=>new T(e.memory.buffer,e.ch_ptr(slot),n);
  const pose=view(10,24),world=view(11,24),indices=view(1,12,Int32Array);
  const src=[-.1,-.1,0,.1,-.1,0,0,.1,0,0,0,0];
  pose.set([...src,-.1,-.1,.005,.1,-.1,.005,0,.1,.005,0,0,.1]);
  indices.set(flip?[0,3,1,1,3,2,2,3,0,4,5,6]:[0,1,3,1,2,3,2,0,3,4,5,6]);
  view(13,8,Int32Array).set([0,1,2,3,4,5,6,7]);
  assert(e.ch_setup());
  const rig={e,n:8,f:4,restPose:pose.slice(),indices,solverModule:wasm,shapeVersion:0,
    fit:{elements:[1]},parts:[{reflected:flip,first:0,faces:3,nodeIndex:0,primitiveIndex:0,begin:0,v:4},
      {first:3,faces:1,nodeIndex:1,primitiveIndex:0,begin:4,v:4}]};
  const layers={rig};
  installSurface(layers,prepareSurface(rig,settingsFor(rig,['body','garment'],20,0,false,auto)));
  const set=c=>{layers.surface={...layers.surface,contact:{...auto,...c}};showSurface(layers);};
  assert.equal(layers.surfaceStats.total,3);
  assert.equal(layers.surfaceStats.requested,4);
  assert.deepEqual(world,pose);
  // A contact in the interior even though every garment vertex is clear.
  pose[11]=.010;
  set({mode:'detect'});
  assert.deepEqual(world,pose);
  assert.equal(contactReport(rig).interior,1);
  set({});
  for (const i of [14,17,20]) assert(world[i]>.0119);
  assert.deepEqual(world.slice(0,12),pose.slice(0,12));
  assert.equal(world[23],pose[23]);
  // Plane penetration, cap, disabled response, malformed surface.
  pose[11]=0;
  for (const i of [14,17,20]) pose[i]=-.006;
  set({limit:1});
  assert.equal(contactReport(rig).capped,3);
  assert.deepEqual(Array.from(view(43,8,Uint8Array).slice(4,7)),[3,3,3]);
  for(const i of [14,17,20]) eps(world[i],-.005);
  set({});
  assert.deepEqual(Array.from(view(43,8,Uint8Array).slice(4,7)),[2,2,2]);
  for(const i of [14,17,20]) eps(world[i],.002);
  // A lock wins over correction. The remaining clearance deficit stays
  // visible to the inspector. Half-strength pins allow half the push.
  layers.pins=pinField(rig);
  layers.pins[4]=1; layers.pins[5]=.5;
  set({});
  eps(world[14],-.006);
  eps(world[17],-.002);
  eps(world[20],.002);
  assert(view(44,24)[4*3+1]<0);
  layers.pins.fill(0);layers.pins=null;set({});
  const expected=world.slice();
  e.ch_cache_show();assert.deepEqual(world,expected);
  e.ch_follow();assert.deepEqual(world,pose);
  e.ch_cache_show();assert.deepEqual(world,expected);
  set({mode:'off'});assert.deepEqual(world,pose);
  pose.fill(0,0,12);
  set({});
  assert(contactReport(rig).invalid>=3);
  assert(world.every(Number.isFinite));
}
plate(false);plate(true);
console.log('PASS  Body and panel interiors, cap, clearance, mirrored orientation, unlinked vertex, degenerate triangles');

const src=await fitted(bytes('web/Mica.glb'),.019);
const load=(data=src)=>Rig.load(data,'Mica.glb',wasm);
const r=await load(), layers=new Regions(r);
const roles=r.parts.map(p=>({Belly:'body','Training vest':'garment','Mint trim':'detail'})[p.name]||'ignore');
r.changeMotion('clip-1');
const linked=prepareSurface(r,settingsFor(r,roles,20,35,true,auto));
layers.setSurface(linked);
const cache=new PlaybackCache(r);
cache.move(156);
const noPaint=r.world.slice();
assert(contactReport(r).moved>0 && !contactReport(r).capped);
assert(noPaint.some((x,i)=>Math.abs(x-r.pose[i])>.0001));
assert(!inspectClips(r,true).error);
const options={motion:'clip-1',fps:60,compression:'exact',loop:false};
const dry=await bakeGLB(r,options);
assert(dry.plan.contact.active>0);
const unpainted=await load(await dry.blob.arrayBuffer());
unpainted.changeMotion('clip-0');unpainted.poseAt(1.3);
compare(unpainted.pose,noPaint,5e-6);
r.partWeights('mesh:2','replace');
r.changeMotion('clip-1');
cache.move(156);
const body=r.parts[2], vest=r.parts.at(-2), trim=r.parts.at(-1);
const part=(a,p)=>a.slice(p.begin*3,(p.begin+p.v)*3);
const signature=()=>inspectClips(r,true).clips[1].signature;
const active=signature(), after=r.world.slice();
const state=layers.save();
for(const c of [{mode:'push'},{limit:0},{limit:61},{clearance:'5'},{clearance:.2},{clearance:31}]) {
  assert.throws(()=>layers.load({...state,surface:{...state.surface,contact:{...auto,...c}}}));
  assert.deepEqual(layers.save(),state);
}
layers.tuneContact({...auto,mode:'detect'});
const before=r.world.slice(), prev=signature();
assert.notEqual(active,prev);
assert.equal(contactReport(r).moved,0);
assert(contactReport(r).inside>0);
assert.deepEqual(part(after,body),part(before,body));
for(const p of [vest,trim])assert.notDeepEqual(part(after,p),part(before,p));
layers.tuneContact({...auto,mode:'off'});
assert.deepEqual(r.world,before);
assert.equal(signature(),prev);
layers.tuneContact(auto);
assert.equal(signature(),active);assert.deepEqual(r.world,after);
cache.move(17);cache.move(156);assert.deepEqual(r.world,after);
layers.load(state);assert.deepEqual(layers.save(),state);
const exact=await bakeGLB(r,options);
const replay=await load(await exact.blob.arrayBuffer());
replay.changeMotion('clip-0');replay.poseAt(1.3);
compare(replay.pose,after,6e-6);
console.log('PASS  No-paint correction, body preservation, independent trim, report, cache, settings, history and exact GLB');
const analysis=inspectClips(r,true),jobs=analysis.clips.map(c=>makeJob(r,analysis,c,30,'compressed',false));
const result=[];
const stats=await runBatch(r,jobs,{event:e=>{if(e.type==='done') result[e.job.index]=e.result.blob; if(e.type==='failed')throw Error(e.message);}});
assert.equal(stats.done,2);
const combined=await bakeCombined(r,jobs,{cap:64});
// The independent fit of Wave overflows this cap. The retry must report
// each key once and preserve every midpoint in the verification pass.
let retried=false,reused=false;
const retry=await bakeCombined(r,jobs,{cap:12,error:5,verifyClothing:true,
  onProgress:(_,label)=>{
    if (label.includes('one shape budget')) retried=true;
    if (label.includes('Reusing samples for Wave')) reused=true;
  }});
assert(!combined.shared && retried && reused && retry.shared);
assert.deepEqual(retry.clips.map(c=>[c.samples,c.contact.active]),[[79,79],[51,51]]);
assert.deepEqual(retry.clips.map(c=>c.contact),combined.clips.map(c=>c.contact));
assert(!retry.fit.warning,retry.fit.warning);
assert.deepEqual(retry.fit.clips.map(c=>c.reusedBinding),[false,true]);
for (const clip of retry.fit.clips) assert.equal(clip.crossings.checked,2*clip.keys-1);
// Low-memory environments can retry without stored recordings. Exercise
// both fresh counters and the same output with an actual second simulation.
const device=Object.getOwnPropertyDescriptor(globalThis,'navigator');
try {
  Object.defineProperty(globalThis,'navigator',{value:{deviceMemory:2},configurable:true});
  const fresh=await bakeCombined(r,jobs,{cap:12,error:5});
  assert.deepEqual(fresh.clips.map(c=>c.contact),combined.clips.map(c=>c.contact));
  assert(Buffer.from(await fresh.blob.arrayBuffer()).equals(Buffer.from(await retry.blob.arrayBuffer())));
} finally {
  if(device) Object.defineProperty(globalThis,'navigator',device);
  else delete globalThis.navigator;
}
console.log('PASS  Shared shape retry counts each sample once and reuses unchanged clothing bindings');
const multi=await load(await combined.blob.arrayBuffer());
for(let i=0;i<2;++i){
  const single=await load(await result[i].arrayBuffer());
  single.changeMotion('clip-0');multi.changeMotion('clip-'+i);
  for(const t of [0,.2,.5,1.3]){
    single.poseAt(t);multi.poseAt(t);
    compare(single.pose,multi.pose,.0006);
    if(i===1&&t===1.3)compare(part(single.pose,vest),part(after,vest),.0006);
  }
  single.dispose();
}
// Lock the entire fitted panel to the original animated rig, including
// its unpainted trim, and re-open the actual output with a fresh solver.
pinField(r).fill(1,vest.begin,vest.begin+vest.v);
commitPins(layers,r.parts.length-2);
const locked=await bakeGLB(r,{...options,verifyClothing:true});
assert(!locked.plan.fit.warning,locked.plan.fit.warning);
assert(locked.plan.fit.clips[0].parts[0].pinned>0);
const replayPinned=await load(await locked.blob.arrayBuffer());
replayPinned.changeMotion('clip-0');
for(const t of [0,.2,.6,1.3]) {
  replayPinned.poseAt(t);r.poseAt(t);
  for(const p of [vest,trim]) compare(part(replayPinned.pose,p),part(r.pose,p),5e-6);
}
console.log('PASS  Fitted pins override contact push, carry trim and report blocked vertices in the finished file');
for(const rig of [multi,r,replay,unpainted,replayPinned])rig.dispose();
console.log('PASS  Compressed batch and combined bakes with body, garment and trim');

