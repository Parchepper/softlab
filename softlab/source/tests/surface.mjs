import assert from 'node:assert/strict';
import { readFileSync as read } from 'node:fs';
import { Rig } from '../web/rig.js';
import { Regions } from '../web/regions.js';
import { bakeGLB, bakeGeometry } from '../web/bake.js';
import { inspectClips, makeJob, runBatch } from '../web/bake-queue.js';
import { bakeCombined } from '../web/combined.js';
import { PlaybackCache } from '../web/playback-cache.js';
import { prepareSurface, settingsFor, suggestRoles } from '../web/surface.js';
import { snapshotProject, restoreProject, packProject, unpackProject } from '../web/project.js';
import { fitted } from './fitted.mjs';

const bytes = path => Uint8Array.from(read(new URL('../' + path, import.meta.url))).buffer;
const wasm = new WebAssembly.Module(bytes('dist/character.wasm'));
const src = await fitted(bytes('web/Mica.glb'));
const load = (buf=src) => Rig.load(buf,'Vest.glb',wasm);
const r = await load(), l = new Regions(r);
r.partWeights('mesh:2','replace');
const roles = r.parts.map(p=>({Belly:'body','Training vest':'garment','Mint trim':'detail'})[p.name] || 'ignore');
const suggested=suggestRoles(r);
assert.deepEqual(suggested.slice(-2),roles.slice(-2));
const specs=settingsFor(r,roles), parts=r.parts.slice(-2);
const recipe=()=>inspectClips(r,true).clips[1].signature;
const readout=(rig,arr,p)=>arr.slice(p.begin*3,(p.begin+p.v)*3);
const close=(a,b,tol=1.e-6)=>{ assert.equal(a.length,b.length);for(let i=0;i<a.length;i++)assert(Math.abs(a[i]-b[i])<=tol,'coordinate '+i+' differs by '+Math.abs(a[i]-b[i])); };
const describe=()=>prepareSurface(r,specs);
const first=describe();
assert.equal(first.stats.total,221);
assert.equal(first.stats.panels,153);
assert.equal(first.stats.requested,221);
assert.throws(()=>prepareSurface(r,{...specs,gap:1}),/No garment/);
const before=l.save();
const base=recipe();
const options={motion:'clip-1',fps:60,loop:false,compression:'exact'};
const baseline=await bakeGLB(r,options);
r.changeMotion('clip-1');
const cache=new PlaybackCache(r);
cache.move(156);
const original=r.world.slice();
assert.deepEqual(first.data,describe().data);
l.setSurface(first);
const following=r.world.slice(),changed=recipe();
assert.notEqual(changed,base);
const belly=r.parts[2];
close(readout(r,following,belly),readout(r,original,belly),0);
for(const p of parts){
  const a=readout(r,original,p),b=readout(r,following,p);
  assert(a.some((x,i)=>Math.abs(x-b[i])>.001));
  assert.equal(r.strength.slice(p.begin,p.begin+p.v).filter(x=>x>0).length,0);
}
assert.equal(bakeGeometry(r).affected.size,3);
assert.equal(bakeGeometry(r).active,1008+221);
cache.move(35);cache.move(156);close(r.world,following,0);
l.tuneSurface(true,50);
close(r.world,original.map((v,i)=>(v+following[i])*.5));
l.tuneSurface(false,100);close(r.world,original,0);
assert.equal(recipe(),base);
const off=await bakeGLB(r,options);
assert(Buffer.from(await off.blob.arrayBuffer()).equals(Buffer.from(await baseline.blob.arrayBuffer())));
l.tuneSurface(true,100);
assert.equal(recipe(),changed);
const saved=l.save();
for(const bad of [{gap:-1},{gap:2500},{strength:1.3},{enabled:'y'},{version:2},
   {parts:specs.parts.concat(specs.parts)},{parts:[[999,0,'body'],specs.parts[1]]},{parts:[[1,0,'other']]},{gap:1}]){
  assert.throws(()=>l.load({...saved,surface:{...saved.surface,...bad}}));
  assert.deepEqual(l.save(),saved);
}
l.load(before);assert.equal(l.surface,null);
assert.equal(bakeGeometry(r).affected.size,1);
l.load(saved);assert.equal(l.surfaceStats.total,221);
const view={enabled:true,rate:'1',tool:'test',mode:1,time:1.3,tuning:true,quality:'full',part:'mesh:2',
  solo:false,bones:false,yaw:0,pitch:.1,zoom:1,grid:true,camera:[0,0,1],compare:false,split:50};
const project=snapshotProject(r,view,{single:null,batchTab:false,batch:{rows:[],fps:30,quality:'auto'}});
const opened=await unpackProject(await packProject(src,project));
const reloaded=await load(opened.source);
const restored=restoreProject(reloaded,opened.project);
assert.deepEqual(restored.save(),saved);
new PlaybackCache(reloaded).move(156);close(reloaded.world,following,0);
const exact=await bakeGLB(r,options);
const check=await load(await exact.blob.arrayBuffer());
check.changeMotion('clip-0');check.poseAt(1.3);
close(check.pose,following,4.e-6);
check.changeMotion('clip-2');check.poseAt(1.3);
for(const p of parts)close(readout(check,check.pose,p),readout(r,original,p));
console.log('PASS  Rest-pose binding, fitted fabric, detail, cache, live strength, setup, project and exact GLB');

r.changeMotion('clip-0');
l.override('on');l.enable(0,false);
const info=inspectClips(r,true);
const jobs=info.clips.map(c=>makeJob(r,info,c,30,'compressed',false));
const output=[];
const stats=await runBatch(r,jobs,{event:e=>{if(e.type==='failed')throw Error(e.message);
  if(e.type==='done')output[e.job.index]=e.result.blob;}});
assert.equal(stats.done,2);
const both=await bakeCombined(r,jobs,{cap:64});
const combined=await load(await both.blob.arrayBuffer());
for(let i=0;i<2;i++){
  const solo=await load(await output[i].arrayBuffer());
  solo.changeMotion('clip-0');combined.changeMotion('clip-'+i);
  for(let t of [0,.2,.6,1.3]){
    solo.poseAt(t);combined.poseAt(t);
    close(combined.pose,solo.pose,1.e-5);
    if(!i){
      r.poseAt(t);
      close(solo.pose,r.pose,2.e-6);
    }else if(t===1.3){
      for(const p of parts)close(readout(r,solo.pose,p),readout(r,following,p),.002);
    }
  }
  solo.dispose();
}
l.setSurface(null);assert.equal(l.surface,null);assert(!l.save().surface);
console.log('PASS  Clothing in batch and combined GLBs, muted animation, removal and old setup compatibility');
for(const rig of [r,check,reloaded,combined])rig.dispose();

