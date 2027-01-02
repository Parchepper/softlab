// node tests/layer-bench.mjs [other.wasm] compares identical moving four-layer scenes.
// Warm up the WASM, alternate run order and report medians. No rendering or binding time.
import {scene, sheet, moduleAt, strip} from './layer-scene.mjs';
import assert from 'node:assert/strict';
const variants=process.argv[2]?[['baseline',moduleAt(process.argv[2])],['current',moduleAt()]]:[['current',moduleAt()]];
const loops=Number(process.env.REPEATS || 5);
const cases=[
  ['separated',38,.009,'full',false],
  ['contact',36,.003,'full',false],
  ['folds',32,.003,'full',true],
  ['separated',55,.009,'fast',false],
  ['contact',55,.003,'fast',false],
  ['contact',58,.003,'balanced',false],
];
for(const [name,wasm] of variants){
  const t=scene(wasm,[0,1,2,3].map(i=>sheet(.005+i*.001,6)));
  const h=[1,2,3,4].map(i=>t.height(i,14));
  const w=scene(wasm,[strip(.016),strip(.024,true)]);
  for(let i=w.parts[2].begin;i<w.r.n;i++)w.pose[3*i+2]-=.016;
  w.e.ch_advance(1);
  console.log(name,'stack mm',h.map(v=>v.toFixed(3)).join('/'),'swept strips',w.report().crossed,'vertices');
}
for(const [kind,n,gap,detail,self] of cases) {
  const count=4,size=n*n;
  const jobs=variants.map(([name,wasm])=>{
    const state=scene(wasm,Array.from({length:count},(_,i)=>sheet(.008+gap*i,n,.45-i*.012)),
      {angle:.72,fabric:{detail,self,passes:2,friction:25}});
    const {e,pose,parts,r}=state;
    const advance=(j)=>{
      for(let k=1;k<=count;k++){
        const shift=.002*Math.sin(.2*j+k);
        const end=3*(parts[k].begin+size);
        for(let i=3*parts[k].begin+1;i<end;i+=3)pose[i]=r.restPose[i]+shift;
      }
      e.ch_advance(1);
    };
    const sample=()=>{
      pose.set(r.restPose);e.ch_reset();advance(0);
      const at=performance.now();
      for(let k=1;k<=6;k++)advance(k);
      const ms=(performance.now()-at)/6;
      assert(r.world.every(Number.isFinite));
      return ms;
    };
    sample();return {name,sample,times:[]};
  });
  for(let j=0;j<loops;j++)for(const job of (j%2?[...jobs].reverse():jobs)) job.times.push(job.sample());
  const result=jobs.map(job=>job.times.sort((a,b)=>a-b)[loops>>1]);
  console.log(kind,detail,8*(n-1)**2,'faces',self?'self+between':'between',result.map(v=>v.toFixed(3)).join(' → '),'ms/tick',
    result.length>1?(100*(1-result[1]/result[0])).toFixed(1)+'% less time':'');
}
