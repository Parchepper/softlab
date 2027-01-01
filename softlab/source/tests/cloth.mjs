import assert from 'node:assert/strict';
import { readFileSync as read } from 'node:fs';
import { outfit, rolesFor } from './loose.mjs';
import { Rig } from '../web/rig.js';
import { Regions } from '../web/regions.js';
import { prepareSurface,settingsFor,contactReport,defaultContact,suggestRoles,installSurface } from '../web/surface.js';
import { PlaybackCache } from '../web/playback-cache.js';
import { inspectClips,makeJob } from '../web/bake-queue.js';
import { bakeGLB } from '../web/bake.js';
import { bakeCombined } from '../web/combined.js';
import { snapshotProject, restoreProject, packProject, unpackProject } from '../web/project.js';

const file=n=>Uint8Array.from(read(new URL('../'+n,import.meta.url))).buffer;
const wasm=new WebAssembly.Module(file('dist/character.wasm'));
// Two separate skin panels. The second one arrives from outside the bind
// radius, touches a loose piece and leaves. Its node is mirrored.
function movingContact() {
  const e=new WebAssembly.Instance(wasm,{}).exports;
  e._initialize?.();
  const end=e.ch_layout(12,4,4,1,0);
  if(end>e.memory.buffer.byteLength) e.memory.grow(Math.ceil((end-e.memory.buffer.byteLength)/65536));
  const view=(slot,n,T=Float32Array)=>new T(e.memory.buffer,e.ch_ptr(slot),n);
  const pose=view(10,36),world=view(11,36),indices=view(1,12,Int32Array);
  const triangle=(s,z)=>[-s,-s,z,s,-s,z,0,s,z];
  pose.set([...triangle(.2,0),...triangle(.2,-.3),...triangle(.05,.001),...triangle(.05,.16)]);
  indices.set([0,1,2,3,5,4,6,7,8,9,10,11]);
  view(13,12,Int32Array).set(Array.from({length:12},(_,i)=>i));
  assert(e.ch_setup());
  const rig={e,n:12,f:4,restPose:pose.slice(),indices,solverModule:wasm,shapeVersion:0,
    fit:{elements:[1]},parts:[0,1,2,3].map(i=>({first:i,faces:1,v:3,begin:3*i,
      reflected:i===1,nodeIndex:i,primitiveIndex:0}))};
  const layers={rig};
  const options=settingsFor(rig,['body','body','garment','cape'],20,100,true,defaultContact,
    [,,{clearance:6},{clearance:3.5}]);
  installSurface(layers,prepareSurface(rig,options));
  assert.equal(layers.surfaceStats.fitted,3);
  assert.equal(layers.surfaceStats.loose,3);
  for(const [z,expected] of [[-.3,.16],[.17,.1735],[-.3,.16]]) {
    pose.set(triangle(.2,z),9);
    e.ch_cache_show();
    assert.deepEqual(world.slice(0,18),pose.slice(0,18));
    for(let j=0;j<3;++j) {
      assert(Math.abs(world[20+3*j]-.006)<1e-6);
      assert(Math.abs(world[29+3*j]-expected)<1e-6);
    }
  }
  console.log('PASS  Moving body contact outside bind range, reflected skin and separate fitted clearance');
}
movingContact();
const src=await outfit(file('web/Mica.glb'));
const load=(s=src)=>Rig.load(s.slice(0),'Test.glb',wasm);
const r=await load(),l=new Regions(r);
r.changeMotion('clip-1');
const roles=rolesFor(r), i=roles.indexOf('skirt'), j=roles.indexOf('cape');
const skirt=r.parts[i],cape=r.parts[j],trim=r.parts[j+1];
const signature=()=>inspectClips(r,true).clips[1].signature;
const gapAt=(index,slot)=>new Float32Array(r.e.memory.buffer,r.e.ch_ptr(44),r.n*3)[3*index+slot]/(.001*r.fit.elements[0]);
const range=(arr,part)=>arr.slice(3*part.begin,3*(part.begin+part.v));
const diff=(a,b)=>a.reduce((m,v,k)=>Math.max(m,Math.abs(v-b[k])),0);
const measure=p=>diff(range(r.world,p),range(r.pose,p));
assert.deepEqual(suggestRoles(r).slice(-4),roles.slice(-4));
const prepared=prepareSurface(r,settingsFor(r,roles,20,100,true,defaultContact));
assert.equal(prepared.stats.loose,skirt.v+cape.v);
assert.equal(prepared.stats.total,prepared.stats.requested);
l.setSurface(prepared);
const cache=new PlaybackCache(r);
assert.equal(cache.count,prepared.stats.loose);
assert.equal(l.simulated,0);
assert(contactReport(r).moved>0);
assert(!contactReport(r).capped);
assert(!inspectClips(r,true).error);
const first=signature();
l.tuneFabric(i,{...l.surfaceStats.styles[i],clearance:14.5});
assert.notEqual(first,signature());
assert(Math.abs(gapAt(skirt.begin,2)-14.5)<.0001);
assert(gapAt(cape.begin,2)<0);
l.tuneContact({...defaultContact,limit:1});
assert(contactReport(r).capped>0);
assert(gapAt(skirt.begin,1)<0);
l.tuneContact({...defaultContact,limit:55});
assert(gapAt(skirt.begin,1)>14.4);
const state=l.save();
for(const bad of [{pin:104},{clearance:30.5},{travel:-1},{gravity:true},{wind:101},{unknown:1}]) {
  const copy=structuredClone(state);
  Object.assign(copy.surface.parts.find(row=>row[2]==='skirt')[3],bad);
  assert.throws(()=>l.load(copy));
  assert.deepEqual(l.save(),state);
}
const ctl=()=>new Uint32Array(r.e.memory.buffer,r.e.ch_ptr(50),r.n).slice();
const save=r.world.slice();
r.e.ch_heatmap(1,skirt.begin,skirt.begin+skirt.v);
const a=ctl();
assert(a[skirt.begin] && !a[cape.begin]);
r.e.ch_heatmap(2,skirt.begin,skirt.begin+skirt.v);
assert.notEqual(a[skirt.begin],ctl()[skirt.begin]);
r.e.ch_heatmap(3,0,r.n);
assert.notEqual(ctl()[skirt.begin],ctl()[skirt.begin+skirt.v-1]);
assert.deepEqual(r.world,save);
console.log('PASS  Independent clearance, contact limits, before/after fields, pin gradients and atomic validation');

l.tuneContact({...defaultContact,mode:'off'});
cache.move(60);
assert(measure(cape)>.025 && measure(skirt)>.01 && measure(trim)>.025);
for(const p of [cape,skirt]) assert.deepEqual(range(r.pose,p).slice(0,51),range(r.world,p).slice(0,51));
const dry=r.world.slice();
l.tuneContact({...defaultContact,mode:'detect'});cache.move(60);
assert.deepEqual(r.world,dry);
assert(contactReport(r).inside && !contactReport(r).moved);
assert(!inspectClips(r,true).error);
const left=range(r.world,skirt);
l.tuneFabric(j,{...l.surfaceStats.styles[j],pin:67,wind:53,damping:54});
cache.move(60);
assert.deepEqual(range(r.world,skirt),left);
assert(diff(range(dry,cape),range(r.world,cape))>.003);
const firstRun=r.world.slice();
cache.move(120);cache.move(13);cache.move(60);
assert.deepEqual(r.world,firstRun);
cache.clear();cache.move(60);
assert.deepEqual(r.world,firstRun);
console.log('PASS  Unpainted cloth, moving hems, pinned top, independent pieces, trim, detection, cold and warm seeks');

l.load(state);
r.changeMotion('clip-1');
cache.move(60);
const original=r.world.slice();
l.setSurface(prepareSurface(r,l.surface));
assert(cache.refresh(),'Restore the paused frame on rebind');
cache.move(60);
assert.deepEqual(r.world,original);
cache.move(1);cache.move(59);cache.move(60);
assert.deepEqual(r.world,original);
const snap=snapshotProject(r,{mode:1,quality:'full',tool:'test',time:.5,tuning:true,grid:true,part:'mesh:'+i,solo:false,
  bones:false,yaw:.2,pitch:.06,zoom:1,camera:[0,0,0],compare:true,split:50,enabled:true,rate:'1'},
  {single:{motion:'clip-1',fps:30,compression:'compressed',loop:false},batchTab:false,batch:{fps:30,quality:'auto',rows:[]}});
const packed=await unpackProject(await packProject(src,snap));
const next=await load(packed.source),saved=restoreProject(next,packed.project);
new PlaybackCache(next).move(60);
assert.deepEqual(saved.surface,l.surface);
assert.deepEqual(next.world,original);
next.dispose();
const opts={motion:'clip-1',fps:30,compression:'exact',loop:false};
const motion=await bakeGLB(r,opts);
const out=await load(await motion.blob.arrayBuffer());
out.changeMotion('clip-0');out.poseAt(.5);
assert(diff(out.pose,original)<.00002,'Exact mismatch '+diff(out.pose,original));
out.dispose();
const jobList=inspectClips(r,true);
const jobs=jobList.clips.map(c=>makeJob(r,jobList,c,30,'compressed',false));
const combined=await bakeCombined(r,jobs,{cap:96});
const replay=await load(await combined.blob.arrayBuffer());
replay.changeMotion('clip-1');replay.poseAt(.5);
const error=diff(replay.pose,original)/r.fit.elements[0]*1000;
assert(error<1,'Combined export mismatch in mm '+error);
console.log('PASS  Project restore, exact bake and compressed combined GLB at 30 fps, peak sampled error',error,'mm');
l.setSurface(null);
assert.equal(r.e.ch_cache_count(),0);
assert.deepEqual(r.world,r.pose);
replay.dispose();r.dispose();

const dress=await load(await outfit(file('web/Mica.glb'),['dress']));
const dl=new Regions(dress),dr=rolesFor(dress);
assert.deepEqual(suggestRoles(dress).slice(-2),dr.slice(-2));
dl.setSurface(prepareSurface(dress,settingsFor(dress,dr,20,0,false,{...defaultContact,mode:'off'})));
dress.changeMotion('clip-1');
new PlaybackCache(dress).move(60);
const part=dress.parts[dr.indexOf('dress')];
assert.deepEqual(range(dress.pose,part).slice(0,1200),range(dress.world,part).slice(0,1200));
assert(diff(range(dress.pose,part),range(dress.world,part))>.02);
assert(!inspectClips(dress,true).error);
console.log('PASS  Dress bodice stays on skin and hem swings without Follow Surface or correction');
dress.dispose();
