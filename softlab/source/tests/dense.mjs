// Two independently skinned, finely subdivided sheets over a base triangle.
// Geometry deliberately exceeds a cache page and has a pinned upper edge.
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {prepareSurface,settingsFor,installSurface,fabricReport,surfaceRecipe,showSurface} from '../web/surface.js';

const wasm=new WebAssembly.Module(readFileSync(new URL('../dist/character.wasm',import.meta.url)));
const e=new WebAssembly.Instance(wasm,{}).exports;
e._initialize?.();
const width=66,vertices=width*width,faces=(width-1)**2*2;
const n=3+2*vertices,f=1+2*faces;
const end=e.ch_layout(n,f,3,5,0);
if(end>e.memory.buffer.byteLength) e.memory.grow(Math.ceil((end-e.memory.buffer.byteLength)/65536));
const view=(slot,size,T=Float32Array)=>new T(e.memory.buffer,e.ch_ptr(slot),size);
const pose=view(10,3*n),world=view(11,3*n),indices=view(1,f*3,Int32Array);
const rep=view(13,n,Int32Array);
for(let i=0;i<n;i++) rep[i]=i;
const parts=[{first:0,faces:1,v:3,begin:0,nodeIndex:0,primitiveIndex:0}];
pose.set([-1,-1,0,1,-1,0,0,1,0]);indices.set([0,1,2]);
for(let sheet=0;sheet<2;sheet++) {
  const begin=3+vertices*sheet,first=1+faces*sheet;
  parts.push({first,faces,v:vertices,begin,nodeIndex:sheet+1,primitiveIndex:0});
  let k=3*first;
  for(let y=0;y<width;y++) for(let x=0;x<width;x++) {
    const i=begin+y*width+x;
    const scale=sheet?.43:.53;
    pose.set([(x/(width-1)-.5)*scale,(y/(width-1)-.5)*scale,sheet?.006:.005],3*i);
    if(y<width-1 && x<width-1) {
      indices.set([i,i+1,i+width,i+width,i+1,i+width+1],k);
      k+=6;
    }
  }
}
assert(e.ch_setup());
e.ch_regions_begin(0);e.ch_regions_finish();
const r={e,n,f,parts,pose,world,indices,restPose:pose.slice(),shapeVersion:0,solverModule:wasm,fit:{elements:[1]}};
const original=indices.slice(),outer=parts[2].begin;
const layers={rig:r,pins:view(51,n)};
layers.pins.fill(1,outer,outer+width);
const saved=[];
function setup(detail,mode='correct',adaptive=true) {
  pose.set(r.restPose);
  const fabric={mode,adaptive,self:false,between:true,passes:1,gap:4,limit:10,detail,friction:45};
  const recipe=settingsFor(r,['body','garment','garment'],100,0,false,
    {mode:'off',limit:15,clearance:2,fabric},[,,{layer:2}]);
  installSurface(layers,prepareSurface(r,recipe));
  e.ch_reset();
  assert.deepEqual(indices,original);
  return fabricReport(r);
}
for(const detail of ['fast','balanced']) {
  const fixed=setup(detail,'correct',false);
  assert.equal(fixed.refined,0);assert.equal(fixed.extra,0);
  const q=setup(detail);
  assert(q.refined>0 && q.extra>0 && q.extra<=4 && q.danger && !q.refineSkipped);
  // Tight pins are reported. The denser pass may not move a locked row.
  assert.equal(q.original,faces*2);
  assert(q.faces>0 && q.faces<q.original/2,'Unexpected face count '+q.faces);
  assert(q.between && !q.self && q.moved>vertices*.75);
  assert.deepEqual(world.subarray(0,(outer+width)*3),pose.subarray(0,(outer+width)*3));
  for(let i=outer;i<n;i++) {
    assert(world[3*i+2]>=pose[3*i+2]-.000001);
    assert(world[3*i+2]<=pose[3*i+2]+.010001);
  }
  const center=outer+33*width+33;
  // A single Jacobi pass averages competing edge and triangle contacts.
  // The center of the flexible panel must close most of the 3 mm deficit.
  assert(Math.abs(world[center*3+2]-.009)<.001);
  const advance=()=>{for(let i=outer;i<n;i++)pose[i*3]+=.002;e.ch_advance(1)};
  advance();assert(fabricReport(r).dragged>0);
  const before=world.slice(),p=pose.slice();
  const pages=new Map();
  const transfer=restore=>{
    let i=0;
    while(i<e.ch_cache_count()) {
      const data=new Float32Array(e.memory.buffer,e.ch_cache_buffer(),Math.min(8192,e.ch_cache_count()-i)*9);
      if(restore) data.set(pages.get(i));
      const count=e.ch_cache_page(i,+restore);
      if(!restore) pages.set(i,data.slice());
      assert(count>0);i+=count;
    }
    assert.equal(i,2*vertices);
  };
  const stats=fabricReport(r);
  transfer(false);advance();const after=world.slice();
  pose.set(p);e.ch_reset();transfer(true);assert.deepEqual(world,before);assert.deepEqual(fabricReport(r),stats);
  advance();assert.deepEqual(world,after);
  // A diagonal pair of flat layers can overlap many AABBs while the
  // actual surfaces are separated. Move one layer back into contact,
  // then repeat with the same axes after rebuilding a different pose.
  const co=Math.cos(.73),si=Math.sin(.73);
  const rotated=separation=>{
    for(let j=0;j<n;j++) {
      const i=3*j,x=r.restPose[i],z=r.restPose[i+2]+(j>=outer?separation:0);
      pose[i]=co*x-si*z;
      pose[i+1]=r.restPose[i+1];
      pose[i+2]=si*x+co*z;
    }
    e.ch_reset();
    return fabricReport(r);
  };
  assert.equal(rotated(.016).between,0);
  const tilted=rotated(0),bent=world.slice();
  assert(tilted.between>0 && tilted.refined>0 && !tilted.refineSkipped);
  assert.deepEqual(bent.slice(0,(outer+width)*3),pose.slice(0,(outer+width)*3));
  assert.equal(rotated(.016).moved,0);
  rotated(0);assert.deepEqual(world,bent);
  assert.deepEqual(indices,original);
  saved.push(JSON.stringify(surfaceRecipe(layers)));
  console.log('PASS ',detail,q.faces,'of',q.original,'faces, full vertex transfer, pins, cache rewind and exact replay');
}
assert.notEqual(saved[0],saved[1]);
const d=setup('fast','detect');
assert(d.between>0 && d.faces<d.original && d.moved===0);
assert.deepEqual(world,pose);
layers.surface.contact.fabric.detail='full';
showSurface(layers);
assert.equal(fabricReport(r).faces,faces*2);
assert.deepEqual(indices,original);assert.deepEqual(world,pose);
console.log('PASS  Detection leaves dense panels untouched and switching to full restores every triangle');
