import { readFileSync as read } from 'node:fs';
import assert from 'node:assert/strict';
import { prepareSurface, installSurface, settingsFor, showSurface } from '../web/surface.js';

const wasm = new WebAssembly.Module(read(new URL('../dist/character.wasm', import.meta.url)));
// A linked patch sits above a torso. An unrelated limb pierces the patch
// between the linked vertices. No linked point passes its own anchor.
const arm = x => [x,-.04,-.04, x,.04,-.04, x,0,.06];
function scene({mode='correct', limit=15, swept=true, pin=0, flipped=false}={}) {
  const e = new WebAssembly.Instance(wasm,{}).exports;
  e._initialize?.();
  const end = e.ch_layout(9,3,3,1,0);
  if (end>e.memory.buffer.byteLength) e.memory.grow(Math.ceil((end-e.memory.buffer.byteLength)/65536));
  const view=(slot,n,T=Float32Array)=>new T(e.memory.buffer,e.ch_ptr(slot),n);
  const pose=view(10,27), world=view(11,27);
  pose.set([-.1,-.1,0, .1,-.1,0, 0,.1,0, ...arm(.14), -.004,-.005,.004, .004,-.005,.004, .001,.005,.004]);
  view(1,9,Int32Array).set([0,1,2,3,flipped?5:4,flipped?4:5,6,7,8]);
  view(13,9,Int32Array).set([0,1,2,3,4,5,6,7,8]);
  assert(e.ch_setup());
  e.ch_regions_begin(0);e.ch_regions_finish();
  const parts=[0,1,2].map(i=>({first:i,faces:1,v:3,begin:i*3,nodeIndex:i,primitiveIndex:0,reflected:flipped && i===1}));
  const rig={e,indices:view(1,9,Int32Array),pose,world,n:9,f:3,parts,restPose:pose.slice(),shapeVersion:0,solverModule:wasm,fit:{elements:[1]}};
  const layers={rig};
  if(pin) { layers.pins=view(51,9);layers.pins.fill(pin,6); }
  const settings=settingsFor(rig,['body','body','garment'],15,100,true,{mode,limit,clearance:1,swept,threshold:4});
  installSurface(layers,prepareSurface(rig,settings));
  assert.equal(e.ch_panel_crossings(),0);
  pose.set(arm(0),9);e.ch_reset();
  assert.deepEqual(world.slice(0,18),pose.slice(0,18));
  return {e,world,pose,layers};
}
for(const flags of [{mode:'detect'},{swept:false},{pin:1}]) {
  const {e,pose,world}=scene(flags);
  assert.deepEqual(world,pose);
  assert.equal(e.ch_panel_crossings(),1);
  assert.equal(e.ch_panel_first(),6);
}
for (const flipped of [false,true]) {
  const {e,pose,world,layers}=scene({flipped});
  assert.equal(e.ch_panel_crossings(),0);
  for(const i of [18,21,24]) assert(world[i] > 0 && world[i]-pose[i] <= .015001);
  const fixed=world.slice();
  e.ch_cache_show();assert.deepEqual(world,fixed);
  layers.surface.muted=true;showSurface(layers);
  assert.equal(e.ch_panel_crossings(),-1);
  delete layers.surface.muted;
  showSurface(layers,true);e.ch_reset();assert.deepEqual(world,fixed);
  pose.fill(0,9,18);e.ch_reset();
  assert.equal(e.ch_panel_crossings(),0);
  assert(world.every(Number.isFinite));
}
for (const pin of [0,.5]) {
  const {e,pose,world}=scene({limit:2,pin});
  assert.equal(e.ch_panel_crossings(),1);
  assert(world[18]>pose[18]);
  for(const i of [18,21,24]) assert(Math.abs(world[i]-pose[i]) <= .002*(1-pin)+1e-7);
}
console.log('PASS  Intersecting panels, reflected winding, pins, capped pushes, diagnostic mode, mute and degenerate limbs');
