// node tests/first-pass.mjs [previous.wasm] [--dense]
// Fresh 120 Hz solver steps only. Exclude setup, animation input generation,
// rendering, playback cache and verification from the measured intervals.
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {scene, sheet, moduleAt} from './layer-scene.mjs';
import {contactReport, sweepReport} from '../web/surface.js';

const args=process.argv.slice(2),dense=args.includes('--dense');
const previous=args.find(arg=>arg!=='--dense');
const bodyWidth=dense?289:177, width=dense?46:24, ticks=8;
const repeats=Number(process.env.REPEATS || 3);
assert(Number.isInteger(repeats) && repeats>0);

// A curved moving torso patch above the fixture's static floor. Each loose
// sheet has different sampling, an anchored top edge and its own layer.
function patch(side,span,layer) {
  const p=sheet(.3+layer*.0028,side,span);
  for(let j=0;j<p.xyz.length;j+=3) {
    const x=p.xyz[j],y=p.xyz[j+1];
    p.xyz[j+2]+=.27*x-.58*x*x+.14*y*y;
  }
  return {...p,role:layer?'skirt':'body',layer};
}
const geometry=[patch(bodyWidth,.6,0),...[1,2,3,4].map(k=>patch(width,.47-.009*k,k))];
function instance(name,file) {
  const t=scene(moduleAt(file),geometry,{
    body:{mode:'correct',clearance:3,limit:3,swept:true,threshold:2},
    fabric:{passes:1,detail:'fast',friction:26,adaptive:true}
  });
  assert.equal(t.layers.surfaceStats.loose,4*width*width);
  if(name==='current')assert.equal(t.e.ch_acceleration(),2,'Expected four-way body search');
  return {...t,name,times:[]};
}
const variants=previous?[instance('baseline',previous)]:[];
variants.push(instance('current'));
const {r,parts}=variants[0];
const frames=Array.from({length:ticks},(_,step)=>{
  const pose=r.restPose.slice();
  for(let k=1;k<parts.length;k++) {
    const {begin,v}=parts[k], angle=.53*(step+1);
    for(let j=3*begin;j<3*(begin+v);j+=3) {
      pose[j]+=(k===1 ? .007 : .002)*Math.sin(angle+.3*k);
      pose[j+2]+=(k===1 ? .009 : .001)*Math.sin(angle+pose[j+1]*8);
    }
  }
  return pose;
});
console.log(parts[1].faces,'moving skin triangles,',width*width*4,'loose vertices in 4 layers,',ticks,'fresh ticks/run');

function run(t) {
  const {e,pose,world,report}=t;
  pose.set(r.restPose);
  e.ch_reset();
  const digest=createHash('sha256');
  let ms=0,skin=0,between=0,crossings=0;
  for(const frame of frames) {
    pose.set(frame);
    const start=performance.now();
    e.ch_advance(1);
    ms+=performance.now()-start;
    const body=contactReport(t.r),sweep=sweepReport(t.r),cloth=report();
    assert(world.every(Number.isFinite));
    skin+=body.moved;
    between+=cloth.between;
    crossings+=sweep.crossings;
    digest.update(world).update(JSON.stringify([body,sweep,cloth]));
  }
  assert(skin>0 && between>0 && crossings>0,'Expected body, inter-layer and swept contacts');
  return {ms:ms/ticks,skin,between,crossings,signature:digest.digest('hex')};
}
// One unmeasured pass per module warms up WASM. Every run resets the solver.
const expected=run(variants[0]);
if(previous)assert.equal(run(variants[1]).signature,expected.signature);
for(let i=0;i<repeats;i++)for(const t of i%2?[...variants].reverse():variants) {
  const {ms,signature}=run(t);
  assert.equal(signature,expected.signature,t.name+' differs in positions or contact reports');
  t.times.push(ms);
}
for(const t of variants) {
  const times=t.times.sort((a,b)=>a-b);
  t.median=(times[(repeats-1)>>1]+times[repeats>>1])/2;
  console.log(t.name,t.median.toFixed(3),'median ms/tick,',
    (t.e.memory.buffer.byteLength/1048576).toFixed(1),'MiB WASM memory');
}
if(previous)console.log('Change in time per tick',((variants[1].median/variants[0].median-1)*100).toFixed(1)+'%');
console.log('PASS  Exact poses and contact reports',expected.signature.slice(0,16));
console.log('Vertex counts summed over ticks · body corrections',expected.skin,
  '· between layers',expected.between,'· sweep flags',expected.crossings);
