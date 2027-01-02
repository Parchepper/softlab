import assert from 'node:assert/strict';
import {readFileSync as read} from 'node:fs';
import {settingsFor,prepareSurface,installSurface,sweepReport} from '../web/surface.js';

const wasm=new WebAssembly.Module(read(new URL('../dist/character.wasm',import.meta.url)));
const tri=(z,x=0,r=.08)=>[x-r,-r,z,x+r,-r,z,x,r,z];
// A torso, a separate arm and a cuff, all in metres. The cuff palette
// starts at another slot and has a different ordering from the body.
function rig(armZ=-.006,reflected=false) {
  const e=new WebAssembly.Instance(wasm,{}).exports;
  e._initialize?.();
  const end=e.ch_layout(9,3,3,5,0);
  if(end>e.memory.buffer.byteLength) e.memory.grow(Math.ceil((end-e.memory.buffer.byteLength)/65536));
  const view=(slot,n,T=Float32Array)=>new T(e.memory.buffer,e.ch_ptr(slot),n);
  const pose=view(10,27),world=view(11,27),indices=view(1,9,Int32Array);
  pose.set([...tri(.004),...tri(armZ),...tri(.006,0,.003)]);
  indices.set([0,1,2,3,reflected?5:4,reflected?4:5,6,7,8]);
  view(13,9,Int32Array).set([0,1,2,3,4,5,6,7,8]);
  assert(e.ch_setup());
  e.ch_regions_begin(0);e.ch_regions_finish();
  const parts=[0,1,2].map(i=>({first:i,faces:1,v:3,begin:3*i,nodeIndex:i,primitiveIndex:0,
    reflected:reflected && i===1,skin:true,slot:i===2?2:0,localBones:i===2?[9,5,3]:[3,9]}));
  const weights=new Float32Array(36),joints=new Int32Array(36);
  for(let i=0;i<9;++i) {weights[4*i]=1;joints[4*i]=Math.floor(i/3);}
  return {e,n:9,f:3,parts,pose,world,view,indices,restPose:pose.slice(),shapeVersion:0,
    weights,joints,solverModule:wasm,fit:{elements:[1]}};
}
const link=(r,binding,gap=20)=>prepareSurface(r,settingsFor(r,['body','body','garment'],gap,100,true,undefined,[],binding));
const face=x=>new Int32Array(x.data.buffer)[1];
{
  const r=rig();
  assert.equal(face(link(r,'distance')),0);
  const near=link(r,'prefer');
  assert.equal(face(near),1);
  assert.equal(near.stats.audit.changed,3);
  assert.equal(face(link(r,'strict')),1);
  assert.equal(face(link(r,'prefer',4)),0);
  assert.equal(link(r,'prefer',4).stats.audit.weak,3);
  assert.throws(()=>link(r,'strict',4),/share enough/);
  r.parts[2].unweighted=new Set([6]);
  assert.equal(link(r,'strict').stats.audit.rejected,1);
  r.parts[2].skin=false;
  assert.equal(link(r,'prefer').stats.audit.missing,3);
  assert.throws(()=>link(r,'strict'),/share enough/);
  r.parts[2].skin=true;r.parts[2].unweighted=null;
  r.parts[2].localBones[0]=7;
  assert.equal(link(r,'prefer').stats.audit.weak,3);
  // Both slots contribute to the same ID on the cuff.
  r.parts[2].localBones[0]=9;
  for(let k=24;k<36;k+=4) {
    r.joints[k+1]=2;r.weights[k]=.12;r.weights[k+1]=.88;
  }
  assert.equal(face(link(r,'strict')),1);
  assert.throws(()=>link(r,'bad'),/binding mode/);
  console.log('PASS  Bone identity across palettes, duplicate weights, distance cap, strict and rigid fallback');
}
function flight({enabled=true,mode='correct',reflected=true,limit=28,threshold=4,pin=0,z0=-.054,z1=.022,
                 x0=0,x1=0,extent=.08,role='garment',back=false}={}) {
  const r=rig(z0,reflected),{pose,world,e}=r,l={rig:r};
  if(back) r.indices.set([3,5,4],3);
  pose.set(tri(z0,x0,extent),9);r.restPose=pose.slice();
  const setup=settingsFor(r,['body','body',role],15,100,true,
    {mode,clearance:1,limit,swept:enabled,threshold},[,,role==='cape'?{pin:0,inertia:0,gravity:0}:{}]);
  if(pin) {l.pins=r.view(51,9);l.pins.fill(pin,6);}
  installSurface(l,prepareSurface(r,setup));
  e.ch_reset();
  assert.equal(sweepReport(r).crossings,0);
  pose.set(tri(z1,x1,extent),9);
  e.ch_advance(1);
  assert.deepEqual(world.slice(0,18),pose.slice(0,18));
  const out=world.slice(),s=sweepReport(r);
  e.ch_cache_show();
  assert.deepEqual(world,out);
  assert.deepEqual(sweepReport(r),s);
  return {r,s,z:out[20]};
}
const near=(x,y)=>assert(Math.abs(x-y)<1.e-6,x+' vs '+y);
{
  const c=flight({});
  assert.equal(c.s.crossings,3);assert.equal(c.s.moved,3);near(c.z,.023);
  near(c.r.view(44,27)[6*3+1],c.z-.004);
  near(flight({enabled:false}).z,.006);
  const diagnostic=flight({mode:'detect'});
  assert.equal(diagnostic.s.crossings,3);near(diagnostic.z,.006);
  const pinned=flight({pin:1});assert.equal(pinned.s.pinned,3);near(pinned.z,.006);
  near(flight({pin:.5}).z,.0145);
  const capped=flight({limit:4});assert.equal(capped.s.capped,3);near(capped.z,.010);
  // Both endpoint triangles miss the fabric in X, but the interval intersects it.
  const side={z0:-.010,z1:.022,x0:-.08,x1:.08,extent:.02};
  near(flight(side).z,.023);
  const loose=flight({...side,role:'cape'});
  assert.equal(loose.s.crossings,3);
  near(loose.r.view(44,27)[6*3+1],loose.z-.004);
  assert.equal(flight({...side,x1:-.08}).s.crossings,0);
  assert.equal(flight({reflected:false,back:true}).s.crossings,0);
  assert.equal(flight({z0:.001,z1:.009,threshold:10}).s.crossings,0);
  assert.throws(()=>flight({threshold:31}),/threshold/);
  const {e,world}=c.r;
  assert.equal(e.ch_cache_count(),3);
  const saved=world.slice();
  assert.equal(e.ch_cache_page(0,0),3);
  e.ch_advance(1);const expected=world.slice();
  e.ch_reset();assert.equal(sweepReport(c.r).crossings,0);
  assert.equal(e.ch_cache_page(0,1),3);
  assert.deepEqual(world,saved);
  e.ch_advance(1);assert.deepEqual(world,expected);
  console.log('PASS  Moving triangles, lateral tunnelling, reflected winding, loose, near misses, pins, push limit, detect-only, replay');
}

{
  // A tilting plane intersects a moving point twice, despite the two
  // endpoint distances both being positive. Linear endpoint signs miss it.
  const r=rig(-.054),{e,pose,world}=r;
  const setup=settingsFor(r,['body','body','garment'],20,100,true,
    {mode:'detect',clearance:1,limit:25,swept:true,threshold:4});
  installSurface({rig:r},prepareSurface(r,setup));
  function tilt(direction) {
    const t=tri(.013);
    for(let k=0;k<9;k+=3) t[k+2]+=direction*t[k];
    pose.set(t,9);pose.set(tri(.006,-.02*direction,.003),18);
  }
  tilt(1);e.ch_reset();tilt(-1);e.ch_advance(1);
  assert.equal(sweepReport(r).crossings,3);
  assert.deepEqual(world,pose);
  // Absolute travel exceeds the threshold while relative travel is 2 mm.
  pose.set(tri(.005),9);pose.set(tri(.006,0,.003),18);e.ch_reset();
  pose.set(tri(.025),9);pose.set(tri(.024,0,.003),18);e.ch_advance(1);
  assert.equal(sweepReport(r).crossings,0);
  console.log('PASS  Same-side endpoints, rotating surface and relative motion filter');
}

import { quickStep,stepRoles } from './quick-step.mjs';
import { Rig } from '../web/rig.js';
import { Regions } from '../web/regions.js';
import { PlaybackCache } from '../web/playback-cache.js';
import { snapshotProject, packProject, unpackProject, restoreProject } from '../web/project.js';
import { bakeGLB } from '../web/bake.js';
import { inspectClips } from '../web/bake-queue.js';
{
  const src=await quickStep(Uint8Array.from(read(new URL('../web/Mica.glb',import.meta.url))).buffer);
  const load=bytes=>Rig.load(bytes.slice(0),'Step.glb',wasm);
  const r=await load(src),l=new Regions(r),roles=stepRoles(r),idx=roles.indexOf('skirt');
  l.setSurface(prepareSurface(r,settingsFor(r,roles,30,100,true,
    {mode:'correct',limit:60,clearance:3},[],'prefer')));
  assert(l.surfaceStats.audit.changed>0);
  l.tuneFabric(idx,{...l.surfaceStats.styles[idx],stiffness:68,inertia:57,travel:245,clearance:5});
  r.changeMotion('clip-2');
  const signatures=()=>inspectClips(r,true).clips.map(c=>c.signature),before=signatures();
  const cache=new PlaybackCache(r);
  cache.move(52);
  const plain=r.world.slice();
  l.overrideClothing('on');
  l.tuneContact({...l.surface.contact,swept:true,threshold:4});
  const now=signatures();
  assert.deepEqual(now.slice(0,2),before.slice(0,2));
  assert.notEqual(now[2],before[2]);
  cache.move(52);const swept=r.world.slice();
  assert(sweepReport(r).crossings>0);
  assert.notDeepEqual(swept,plain);
  cache.move(140);cache.move(51);cache.move(52);
  assert.deepEqual(r.world,swept);
  cache.clear();cache.move(52);assert.deepEqual(r.world,swept);
  const state=snapshotProject(r,{mode:1,quality:'full',tool:'test',time:52/120,tuning:true,grid:true,
    part:'mesh:'+idx,solo:false,bones:false,yaw:.2,pitch:.1,zoom:1,camera:[0,0,0],compare:true,split:50,
    enabled:true,rate:'.5',clothingView:{part:idx,map:true,only:false,display:'sweeps'}},
    {single:{motion:'clip-2',fps:30,compression:'exact',loop:false},batchTab:false,
      batch:{fps:30,quality:'auto',rows:[]}});
  const parsed=await unpackProject(await packProject(src,state)),other=await load(parsed.source);
  const withMap=structuredClone(state);
  withMap.view.clothingView.display='crossings';
  const checked=await unpackProject(await packProject(src,withMap));
  assert.equal(checked.project.view.clothingView.display,'crossings');
  const restored=restoreProject(other,checked.project);
  assert.deepEqual(restored.surface,l.surface);
  new PlaybackCache(other).move(52);assert.deepEqual(other.world,swept);other.dispose();
  const livePairs=r.e.ch_panel_map(0,r.n);
  assert.equal(livePairs,r.e.ch_panel_crossings());
  assert.deepEqual(r.world,swept);
  const data=l.save();data.clothingOverrides[0].contact.threshold=-1;
  assert.throws(()=>l.load(data),/threshold/);
  assert.equal(l.surface.contact.threshold,4);
  const baked=await bakeGLB(r,{motion:'clip-2',fps:30,compression:'exact',loop:false,verifyClothing:true});
  assert(baked.plan.sweep.crossings>0 && !baked.plan.fit.warning);
  const replay=await load(await baked.blob.arrayBuffer());
  replay.changeMotion('clip-0');replay.poseAt(52/120);
  const peak=replay.pose.reduce((m,x,k)=>Math.max(m,Math.abs(x-swept[k])),0)/r.fit.elements[0]*1000;
  assert(peak<.01,'Sampled position error in mm '+peak);
  l.overrideClothing('off');cache.move(52);assert.deepEqual(r.world,plain);
  l.setSurface(null);assert.equal(r.e.ch_cache_count(),0);
  replay.dispose();r.dispose();
  console.log('PASS  Skinned sleeves, knee sweep, isolated overrides, warm and cold scrub, project and exact bake. Peak component error in mm',peak);
}
