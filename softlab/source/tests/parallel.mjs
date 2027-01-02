import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { resolveObjectURL } from 'node:buffer';
import { Worker } from 'node:worker_threads';
import { build } from 'esbuild';
import { collisionPlan } from '../web/collision-plan.js';
import { startSolver } from '../web/collision-pool.js';
import { snapshot } from '../web/replica.js';
import { contactReport, fabricReport, sweepReport } from '../web/surface.js';
import { scene, sheet, moduleAt } from './layer-scene.mjs';

const device={crossOriginIsolated:true,SharedArrayBuffer,navigator:{hardwareConcurrency:8}};
const recipe={rig:{e:{ch_acceleration:()=>2},parts:[{faces:4000}]},layers:{
  surface:{contact:{mode:'correct',swept:true}},
  surfaceStats:{loose:7492,panels:7492,fitted:0,roles:['body','skirt','skirt','skirt','skirt']}
}};
const plan=(mode='auto',env=device)=>collisionPlan(recipe,mode,env).threads;
assert.equal(plan(),1);
assert.equal(plan('parallel'),4);
recipe.rig.parts[0].faces=16000;
assert.equal(plan(),2);
assert.equal(plan('parallel'),4);
assert.equal(plan('single'),1);
assert.equal(plan('parallel',{...device,crossOriginIsolated:false}),1);
assert.equal(plan('auto',{...device,navigator:{hardwareConcurrency:2}}),1);
recipe.layers.surface.muted=true;
assert.equal(plan(),1);
recipe.layers.surface.muted=false;
recipe.layers.surface.contact.mode='off';
assert.equal(plan('parallel'),1);
recipe.layers.surface.contact.mode='correct';
Object.assign(recipe.layers.surfaceStats,{loose:400,panels:400,total:90000});
assert.equal(plan('parallel'),1);
Object.assign(recipe.layers.surfaceStats,{loose:1000,panels:10000,fitted:9000});
assert.equal(plan(),1);
recipe.rig.parts[0].faces=76800;
Object.assign(recipe.layers.surfaceStats,{loose:0,panels:10000,fitted:10000});
assert.equal(plan(),4);
console.log('PASS  Contact selection by garment size, mixed roles, enabled checks, isolation and CPU budget');

const {outputFiles:[helper]}=await build({entryPoints:['web/collision-thread.js'],bundle:true,write:false,
  minify:true,legalComments:'none',format:'iife',target:'es2020'});
globalThis.SOFTLAB_CONTACT_HELPER=helper.text;
globalThis.SOFTLAB_PARALLEL_WASM=readFileSync('dist/character-parallel.wasm').toString('base64');
globalThis.crossOriginIsolated=true;
const bridge=new URL('data:text/javascript,'+encodeURIComponent(`
  import {parentPort,workerData} from 'node:worker_threads';
  globalThis.self=globalThis;
  self.postMessage=m=>parentPort.postMessage(m);
  await import('data:text/javascript;base64,'+Buffer.from(await workerData.arrayBuffer()).toString('base64'));
  parentPort.on('message',data=>self.onmessage({data}));
`));
globalThis.Worker=class {
  constructor(url) {
    this.thread=new Worker(bridge,{workerData:resolveObjectURL(url)});
    this.thread.on('message',data=>this.onmessage({data}));
    this.thread.on('error',e=>this.onerror({message:e.message,preventDefault(){}}));
  }
  postMessage(m){this.thread.postMessage(m);}
  terminate(){return this.thread.terminate();}
};

const t=scene(moduleAt(),[1,2,3,4].map(layer=>({...sheet(.002*layer,28),role:'skirt',layer})),
  {body:{mode:'correct',swept:true,clearance:2},fabric:{passes:1}});
const {r,layers}=t;
Object.assign(r,{rep:new Int32Array(t.e.memory.buffer,t.e.ch_ptr(13),r.n),
  nMatrices:1,input:r.restPose,joints:new Int32Array(4*r.n),weights:new Float32Array(4*r.n)});
layers.items=[];
function make(threads) {
  const data=snapshot({rig:r,layers,count:t.e.ch_cache_count()});
  return startSolver({...data,threads});
}
const expected=await make(1);
function tick({cache},frame) {
  const {rig:g}=cache, {pose,world,e}=g;
  pose.set(g.restPose);
  for(let k=2;k<pose.length;k+=3)pose[k]+=.004*Math.sin(.33*frame+pose[k-2]*10+pose[k-1]*8);
  if(!frame)e.ch_reset();
  else e.ch_advance(1);
  return {world:Float32Array.from(world),contact:contactReport(g),sweep:sweepReport(g),fabric:fabricReport(g)};
}
const frames=Array.from({length:12},(_,i)=>tick(expected,i));
for(const threads of [2,4]){
  const solver=await make(threads);
  try{
    assert.equal(solver.threads,threads);
    for(let i=0;i<frames.length;++i)assert.deepEqual(tick(solver,i),frames[i]);
    assert(solver.cache.rig.e.pool_dispatches()>0);
  }finally{
    await Promise.all(solver.helpers?.map(w=>w.terminate()) ?? []);
  }
}
globalThis.Worker=class {constructor(){throw Error('Blocked for test');}};
const warn=console.warn;
let fallback;
try{console.warn=()=>{};fallback=await make(2);}
finally{console.warn=warn;}
assert(fallback.fallback && fallback.threads===1);
for(let i=0;i<frames.length;++i)assert.deepEqual(tick(fallback,i),frames[i]);
console.log('PASS  Serial, two and four solver threads, blocked helper fallback, exact world and collision reports');
