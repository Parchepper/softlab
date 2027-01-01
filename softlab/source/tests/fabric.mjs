import assert from 'node:assert/strict';
import {readFileSync as read} from 'node:fs';
import {settingsFor,prepareSurface,installSurface,fabricDefaults,fabricReport,surfaceRecipe,contactSettings,fabricSettings} from '../web/surface.js';

const wasm=new WebAssembly.Module(read(new URL('../dist/character.wasm',import.meta.url)));
const tri=(z,s=.04)=>[-s,-s,z,s,-s,z,0,s,z];
const base={...fabricDefaults,mode:'correct'};
const near=(x,n)=>assert(Math.abs(x-n)<2e-6, x+' ≠ '+n);
function trial({same=false,config={},body='off',skinFriction=0,layer=1,pin=0,loose=false,
    a=tri(.005),b=tri(.006),seam=false}={}) {
  const e=new WebAssembly.Instance(wasm,{}).exports;
  e._initialize?.();
  const end=e.ch_layout(9,3,same?2:3,5,0);
  if(end>e.memory.buffer.byteLength) e.memory.grow(Math.ceil((end-e.memory.buffer.byteLength)/65536));
  const view=(slot,n,T=Float32Array)=>new T(e.memory.buffer,e.ch_ptr(slot),n);
  const pose=view(10,27),world=view(11,27),indices=view(1,9,Int32Array);
  pose.set([...tri(0,.2),...a,...b]);
  indices.set([0,1,2,3,4,5,6,7,8]);
  view(13,9,Int32Array).set([0,1,2,3,4,5,seam?3:6,7,8]);
  assert(e.ch_setup());
  e.ch_regions_begin(0);e.ch_regions_finish();
  const parts=Array.from({length:same?2:3},(_,i)=>({first:i,faces:i&&same?2:1,v:i&&same?6:3,begin:3*i,nodeIndex:i,primitiveIndex:0}));
  const r={e,n:9,f:3,parts,pose,world,indices,restPose:pose.slice(),shapeVersion:0,solverModule:wasm,fit:{elements:[1]}};
  const contact={mode:body,skinFriction,limit:20,clearance:5,fabric:{...base,...config}};
  const setup=settingsFor(r,['body','garment',loose?'cape':'garment'],100,100,true,contact,[,,{layer}]);
  const layers={rig:r};
  if(pin) {layers.pins=view(51,9);layers.pins.fill(pin,6);}
  installSurface(layers,prepareSurface(r,setup));
  e.ch_reset();
  return {r,e,world,pose,layers,view,stats:()=>fabricReport(r)};
}
for(const same of [true,false]) {
  const key=same?'self':'between',other=same?'between':'self';
  const inspect=trial({same,config:{mode:'detect'}}),off=trial({same,config:{mode:'off'}});
  assert.equal(inspect.stats()[key],6);
  assert.equal(inspect.stats().moved,0);
  assert.deepEqual(inspect.world,inspect.pose);
  assert.deepEqual(surfaceRecipe(inspect.layers),surfaceRecipe(off.layers));
  assert.equal(off.e.ch_cache_count(),0);
  assert.deepEqual(trial({same,config:{[key]:false}}).world,off.world);
  const {world,stats,e,view,layers}=trial({same,config:{[other]:false}});
  assert.equal(stats()[key],6);assert.equal(stats()[other],0);
  assert.equal(stats().moved,6);near(stats().peak,1.5);
  near(world[11],.0035);near(world[20],.0075);
  assert.notDeepEqual(surfaceRecipe(layers),surfaceRecipe(off.layers));
  const copy=world.slice();
  e.ch_cache_show();e.ch_cache_show();assert.deepEqual(world,copy);
  e.ch_heatmap(5,6,9);
  const heat=view(50,9,Uint32Array);
  assert.equal(heat[3],0);assert(heat[6]);
}
assert.equal(trial({same:true,seam:true,b:[-.04,-.04,.005,.04,-.04,.006,0,.04,.006]}).stats().self,0);
assert.equal(trial({layer:0}).stats().between,0);
const outer=trial({layer:2});
near(outer.world[11],.005);near(outer.world[20],.009);
const pinned=trial({layer:2,pin:1});
assert.deepEqual(pinned.world,pinned.pose);assert(pinned.stats().blocked);
const half=trial({layer:2,pin:.5,config:{limit:2}});
near(half.world[20],.007);assert(half.stats().capped);
const protect=trial({body:'correct',layer:1});
near(protect.world[11],.005);assert(protect.stats().blocked);
const loose=trial({loose:true,layer:2});
assert(loose.world[20]>=.00899 && loose.world[20]<.0091);near(loose.world[26],.006);
assert(loose.stats().blocked);
const deep={layer:2,b:tri(.0051),config:{passes:1}};
assert(trial(deep).stats().extra>0);
assert.equal(trial({...deep,config:{passes:1,adaptive:false}}).stats().extra,0);
const strip=trial({a:[-.1,0,.005,.1,0,.005,.1,.002,.005],b:[0,-.1,.006,0,.1,.006,.002,.1,.006]});
assert(strip.stats().between>0 && strip.stats().moved);
const pierced=trial({b:[0,0,-.01,0,0,.02,.08,.08,.01]});
assert(pierced.stats().between>0 && pierced.stats().moved);
console.log('PASS  Two-sided folds, seam exclusion, edge and face contacts, independent toggles, layers, heat, cap, pins and body guard');
{
  const {e,pose,world,stats}=trial({layer:2,b:tri(.012,.02)});
  assert.equal(stats().between,0);
  pose.set(tri(-.003,.02),18);
  e.ch_advance(1);
  assert(stats().crossed>0);
  near(world[20],.009);
  const before=world.slice();
  assert.equal(e.ch_cache_count(),6);
  assert.equal(e.ch_cache_page(0,0),6);
  e.ch_advance(1);
  const expected=world.slice();
  e.ch_reset();
  assert.equal(e.ch_cache_page(0,1),6);
  assert.deepEqual(world,before);
  e.ch_advance(1);
  assert.deepEqual(world,expected);
}
for(const f of [{gap:0},{limit:61},{passes:1.5},{between:3},{self:null},{mode:'bad'}])
  assert.throws(()=>contactSettings({mode:'off',limit:20,clearance:2,fabric:{...base,...f}}));
for(const layer of [-1,5,.5,true]) assert.throws(()=>fabricSettings('garment',{layer}));
console.log('PASS  Swept panel crossing, checkpoint reconstruction and settings validation');

// Displace the smaller panel parallel to a wide contact triangle. The
// gap needs 3 mm of lift, so 50% friction may resist at most 1.5 mm.
function slip({friction=50,skinFriction=0,move=.004,carry=false,layer=2,pin=0,
    body='off',mode='correct',z=.006,same=false}={}) {
  const t=trial({a:tri(.005,.085),b:tri(z,.018),layer,pin,body,skinFriction,same,config:{friction,mode,passes:1}});
  const initial=t.world.slice();
  for(let i=carry?0:18;i<27;i+=3) t.pose[i]+=move;
  t.e.ch_advance(1);
  t.travel=t.world[18]-initial[18];
  return t;
}
near(slip().travel,.0025);
near(slip({friction:0}).travel,.004);
near(slip({friction:100,move:.001}).travel,0);
near(slip({carry:true}).travel,.004);
near(slip({pin:1}).travel,.004);
near(slip({layer:0}).travel,.004);
near(slip({mode:'detect'}).travel,.004);
near(slip({z:.012}).travel,.004);
assert(slip().stats().dragged>0);
assert.equal(slip({friction:0}).stats().dragged,0);
assert(slip({same:true,layer:1}).stats().dragged>0);
const skin={body:'correct',mode:'off',skinFriction:50,z:.002};
near(slip(skin).travel,.0025);
near(slip({...skin,body:'detect'}).travel,.004);
near(slip({...skin,carry:true}).travel,.004);
near(slip({...skin,pin:1}).travel,.004);
near(slip({...skin,z:.01}).travel,.004);
for(const q of [slip(),slip(skin),slip({...skin,mode:'correct'})]) {
  const {e,pose,world}=q;
  const a=world.slice();
  e.ch_cache_show();e.ch_cache_show();assert.deepEqual(world,a);
  assert.equal(e.ch_cache_page(0,0),6);
  const prev=pose.slice();
  pose[18]+=.002;
  e.ch_bake_step();
  const b=world.slice();
  pose.set(prev);e.ch_reset();e.ch_cache_page(0,1);
  assert.deepEqual(world,a);
  pose[18]+=.002;
  e.ch_advance(1);assert.deepEqual(world,b);
}
for(const value of [-1,.5,101,true,'25',null]) {
  assert.throws(()=>trial({config:{friction:value}}));
  assert.throws(()=>trial({skinFriction:value}));
}
for(const detail of [0,'draft',null,false]) assert.throws(()=>trial({config:{detail}}));
console.log('PASS  Pressure-limited skin and fabric friction, sliding, sticking, pins, restarts, co-motion and validation');

// Fold a single connected skinned ribbon back over itself. No painted
// vertices, loose solver or body correction can move the test surface.
import {GLBWriter} from '../web/glb-writer.js';
import {Rig} from '../web/rig.js';
import {Regions} from '../web/regions.js';
import {PlaybackCache} from '../web/playback-cache.js';
import {bakeGLB} from '../web/bake.js';
import {inspectClips} from '../web/bake-queue.js';
{
  const w=new GLBWriter(Uint8Array.from(read(new URL('../web/Mica.glb',import.meta.url))).buffer);
  const d=w.doc,xyz=[],ids=[],weights=[],ix=[];
  for(const [i,x] of [-.06,-.02,.02,.06,.085,.06,.02,-.02,-.06].entries()) {
    for(const y of [1.42,1.48]) {
      xyz.push(x,y,i<4?.38:i===4?.395:.381);
      ids.push(1,0,0,0);weights.push(1,0,0,0);
    }
    if(i) { const n=i*2; ix.push(n-2,n,n-1,n,n+1,n-1); }
  }
  const attributes={POSITION:w.floats(new Float32Array(xyz),3),
    JOINTS_0:d.accessors.push({componentType:5121,type:'VEC4',count:ids.length/4,bufferView:w.view(new Uint8Array(ids))})-1,
    WEIGHTS_0:w.floats(new Float32Array(weights),4)};
  const indices=d.accessors.push({componentType:5123,type:'SCALAR',count:ix.length,bufferView:w.view(new Uint16Array(ix))})-1;
  const mesh=d.meshes.push({name:'Ribbon',primitives:[{attributes,indices,material:0}]})-1;
  d.scenes[d.scene??0].nodes.push(d.nodes.push({name:'Ribbon',mesh,skin:0})-1);
  const r=await Rig.load(await w.finish().arrayBuffer(),'Ribbon.glb',wasm);
  const l=new Regions(r),roles=r.parts.map(p=>p.name==='Belly'?'body':p.name==='Ribbon'?'garment':'ignore');
  const fabric={...base,between:false},body={mode:'off',limit:20,clearance:2};
  l.setSurface(prepareSurface(r,settingsFor(r,roles,90,0,false,{...body,fabric})));
  r.changeMotion('clip-0');
  const cache=new PlaybackCache(r);
  cache.move(12);
  const saved=r.world.slice();
  assert(!l.simulated && fabricReport(r).self>0 && fabricReport(r).moved>0);
  const start=r.parts.find(p=>p.name==='Ribbon').begin;
  assert(Math.abs(saved[3*start+2]-r.pose[3*start+2])>.0005*r.fit.elements[0]);
  cache.move(22);cache.move(11);cache.move(12);
  assert.deepEqual(r.world,saved);
  const signatures=()=>inspectClips(r,true).clips.map(c=>c.signature),prior=signatures();
  l.overrideClothing('on');
  l.tuneContact({...body,fabric:{...fabric,mode:'detect'}});
  cache.move(12);assert.deepEqual(r.world,r.pose);
  assert.notEqual(signatures()[0],prior[0]);
  assert.equal(signatures()[1],prior[1]);
  l.overrideClothing('reset');cache.move(12);assert.deepEqual(r.world,saved);
  const baked=await bakeGLB(r,{motion:'clip-0',fps:30,compression:'exact',loop:false,verifyClothing:true});
  assert(baked.plan.fabric.self>0 && !baked.plan.fit.warning && baked.plan.fit.clips[0].fabric);
  const playback=await Rig.load(await baked.blob.arrayBuffer(),'Ribbon-Baked.glb',wasm);
  playback.changeMotion('clip-0');playback.poseAt(12/120);
  const error=playback.pose.reduce((m,x,i)=>Math.max(m,Math.abs(x-saved[i])),0)*1000/r.fit.elements[0];
  assert(error<.01,'Peak component error in mm '+error);
  l.setSurface(null);
  assert.equal(r.e.ch_cache_count(),0);
  r.dispose();playback.dispose();
  console.log('PASS  Connected ribbon fold, cloth-only export, no body correction or paint, clip isolation. Peak component error in mm',error);
}
