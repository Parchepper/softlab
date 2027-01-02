// node tests/turn-bench.mjs [previous.wasm] [current.wasm]
// Wrap a fitted liner, dress and two skirts around a turning waist. Unlike
// sheet fixtures this has a closed seam, nonuniform coverage, thickness,
// moving creases, mixed contact modes and changing nearest body triangles.
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {scene,moduleAt} from './layer-scene.mjs';
import {contactReport,sweepReport} from '../web/surface.js';

const [baseline,current]=process.argv.slice(2);
const repeats=Number(process.env.REPEATS || 3);
assert(Number.isInteger(repeats) && repeats>0);
const ticks=8;
function wrap(role,layer,columns,rows,hem,top) {
  const xyz=[],tri=[];
  for(let row=0;row<=rows;row++) {
    const t=row/rows, y=hem+t*(top-hem);
    const hip=Math.exp(-120*(y+.09)**2),waist=Math.exp(-100*(y-.08)**2);
    for(let col=0;col<columns;col++) {
      const a=2*Math.PI*(col+.27*layer)/columns;
      const folds=layer<2?0:(1-t)**2*(.020+.010*Math.cos(11*a+.25*layer));
      const d=layer*.0031+folds;
      const rx=.157+.033*hip-.019*waist+d;
      const rz=.116+.024*hip-.012*waist+d;
      xyz.push(rx*Math.sin(a),y,.48+rz*Math.cos(a));
      if(row<rows) {
        const i=row*columns+col,j=row*columns+(col+1)%columns;
        tri.push(i,j,i+columns,i+columns,j,j+columns);
      }
    }
  }
  return {xyz,tri,role,layer};
}
const meshes=[
  wrap('body',0,240,160,-.35,.35),
  wrap('garment',1,82,24,-.18,.2),
  wrap('dress',2,72,21,-.29,.23),
  wrap('skirt',3,68,19,-.28,.08),
  wrap('skirt',4,64,17,-.23,.07)
];
function job(name,path) {
  const t=scene(moduleAt(path),meshes,{
    body:{mode:'correct',clearance:3,limit:5,swept:true,threshold:2},
    fabric:{passes:1,detail:'balanced',friction:28,adaptive:true}
  });
  assert.equal(t.layers.surfaceStats.fitted,meshes[1].xyz.length/3);
  assert.equal(t.layers.surfaceStats.loose,meshes.slice(2).reduce((sum,p)=>sum+p.xyz.length/3,0));
  return {...t,name,times:[]};
}
const jobs=baseline?[job('baseline',baseline)]:[];
jobs.push(job('current',current));
const {r,parts}=jobs[0];
const frames=Array.from({length:ticks},(_,tick)=>{
  const frame=r.restPose.slice();
  for(let k=1;k<parts.length;k++) {
    const {begin,v}=parts[k];
    for(let i=begin*3;i<(begin+v)*3;i+=3) {
      const x=frame[i],y=frame[i+1],z=frame[i+2]-.48;
      const lead=k===1 ? 1 : k===2 ? .86 : .62+Math.min(.38,Math.max(0,y+.25));
      const phase=(tick+1)*lead;
      const turn=(.042+.075*y)*phase;
      frame[i]=x*Math.cos(turn)+z*Math.sin(turn)+.017*Math.sin(.55*phase);
      frame[i+2]=.48+z*Math.cos(turn)-x*Math.sin(turn)+.008*(Math.sin(.42*phase+6*y)-Math.sin(6*y));
    }
  }
  return frame;
});
console.log(parts[1].faces,'skin triangles,',r.n-parts[2].begin,'fabric vertices,',ticks,'fresh ticks/run');
function run(t,reference) {
  const {e,world,pose}=t;
  pose.set(r.restPose);
  e.ch_reset();
  const signatures=[];
  let ms=0,body=0,layers=0,sweeps=0;
  for(const [i,frame] of frames.entries()) {
    pose.set(frame);
    const begin=performance.now();
    e.ch_advance(1);
    ms+=performance.now()-begin;
    assert(world.every(Number.isFinite));
    const skin=contactReport(t.r),swept=sweepReport(t.r),cloth=t.report();
    body+=skin.moved;
    layers+=cloth.between;
    sweeps+=swept.crossings;
    const hash=createHash('sha256').update(world).update(JSON.stringify([skin,swept,cloth])).digest('hex');
    if(reference)assert.equal(hash,reference[i],t.name+' positions or contacts differ at tick '+(i+1));
    signatures.push(hash);
  }
  if(!reference)console.log('Summed vertices · body corrections',body,'· between layers',layers,'· swept crossings',sweeps);
  assert(body>0 && layers>0 && sweeps>0);
  return {signatures,time:ms/ticks};
}
// Each timed replay starts from a reset. Pose generation, binding, warm-up,
// report reads and hashing are excluded. Reverse order on alternate trials.
const reference=run(jobs[0]).signatures;
if(baseline)run(jobs[1],reference);
for(let i=0;i<repeats;i++) {
  for(const t of i%2?[...jobs].reverse():jobs)t.times.push(run(t,reference).time);
}
for(const t of jobs) {
  const times=t.times.sort((a,b)=>a-b);
  const median=(times[(repeats-1)>>1]+times[repeats>>1])/2;
  console.log(t.name,median.toFixed(3),'median ms/tick,',(t.e.memory.buffer.byteLength/1048576).toFixed(1),'MiB WASM memory');
}
console.log('PASS  Exact world positions and contact reports at every tick');
