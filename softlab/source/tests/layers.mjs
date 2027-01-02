import assert from 'node:assert/strict';
import {scene, sheet, moduleAt, strip} from './layer-scene.mjs';

const wasm=moduleAt();
const close=(a,b,t=.02)=>assert(Math.abs(a-b)<t, a+' expected '+b+' ± '+t);
for(const order of [[1,2,3,4],[4,2,1,3]]){
  const s=scene(wasm,order.map(layer=>({...sheet((4+layer)*.001,6),layer})));
  for(const [i,level] of order.entries())close(s.height(i+1,14),5+4*(level-1));
  const saved=s.world.slice();
  s.e.ch_reset();assert.deepEqual(s.world,saved);
}
{
  const s=scene(wasm,[sheet(.005),sheet(.006),sheet(.007),sheet(.008)],{fabric:{limit:2}});
  for(let i=1;i<=4;i++)assert(s.height(i)<=6.001+i);
  assert(s.report().capped>0);
}
console.log('PASS  Four layers propagate the inner correction in either mesh order within each fabric push limit');

function pass({a=strip(.016),b=strip(.024,true),fabric={},shift=.016,carry=false}={}) {
  const t=scene(wasm,[a,b],{fabric});
  const {e,pose,r,parts}=t;
  for(let i=parts[carry?1:2].begin;i<r.n;i++)pose[3*i+2]-=shift;
  e.ch_advance(1);
  return t;
}
for(const b of [strip(.024,true),{...strip(.024,true),tri:[0,2,1,0,3,2]}]){
  const q=pass({b}),{e,pose,world}=q;
  assert(q.report().edges>0 && q.report().crossed>0);
  for(let i=0;i<4;i++){
    close(q.height(1,i),16);close(q.height(2,i),20,.12);
  }
  const first=world.slice(),report=q.report();
  assert.equal(e.ch_cache_page(0,0),8);
  e.ch_cache_show();assert.deepEqual(world,first);
  e.ch_advance(1);const second=world.slice();
  e.ch_reset();assert.equal(e.ch_cache_page(0,1),8);
  assert.deepEqual(world,first);assert.deepEqual(q.report(),report);
  e.ch_bake_step();assert.deepEqual(world,second);
  assert(pose.every(Number.isFinite));
}
{
  const far=strip(.024,true);
  for(let i=0;i<far.xyz.length;i+=3)far.xyz[i]+=.075;
  const miss=pass({b:far});
  assert(!miss.report().crossed && !miss.report().moved);
  const shared=pass({carry:true});
  assert.deepEqual(shared.world,shared.pose);
  assert.equal(shared.report().crossed,0);
  const locked=pass({b:{...strip(.024,true),pin:1}});
  assert.deepEqual(locked.world,locked.pose);assert(locked.report().blocked);
  const cap=pass({fabric:{limit:3}});
  assert(cap.report().capped && cap.report().peak<=3.001);
  const detect=pass({fabric:{mode:'detect'}});
  assert(detect.report().edges>0);assert.deepEqual(detect.world,detect.pose);
  const excluded=pass({b:{...strip(.024,true),layer:0}});
  assert.deepEqual(excluded.world,excluded.pose);assert.equal(excluded.report().crossed,0);
}
console.log('PASS  Fast edge-only contacts, winding, common motion, near miss, detect-only, exclusions, pins, caps and bake replay');

// At rest both panels attach to the floor. Introduce a second body
// surface beside them. The inner layer would push the outer through it.
const wall={role:'body',xyz:[.2,-.06,-.02,.2,0,.08,.2,.06,-.02],tri:[0,1,2]};
const tip={role:'body',xyz:[.2,.0001,.013,.202,.0001,.013,.202,.0001,.017],tri:[0,1,2]};
const panel=(x,layer)=>({xyz:[x,-.01,.01,x,.01,.01,x,0,.02],tri:[0,1,2],layer});
function against(obstacle,swept) {
  const q=scene(wasm,[obstacle,panel(-.003,1),panel(-.002,2)],{body:{mode:'correct',swept,clearance:1}});
  for(let v=9;v<18;v+=3)q.pose[v]-=.2;
  q.e.ch_reset();
  return q;
}
for(const obstacle of [wall,tip]) {
  const original=against(obstacle,false),q=against(obstacle,true);
  assert.equal(original.report().guarded,0);
  if(obstacle===tip)assert.equal(original.e.ch_panel_crossings(),1);
  else assert(original.world[27]>0);
  assert.equal(q.report().guarded,3);
  assert.equal(q.e.ch_panel_crossings(),0);
  assert.deepEqual(q.world.slice(0,27),q.pose.slice(0,27));
  for(let i=27;i<36;i+=3) {
    assert(q.world[i]<0 && q.world[i]>=q.pose[i]);
    if(obstacle===wall)close(1000*q.world[i],-1);
  }
  const before=q.world.slice(),r=q.report();
  q.e.ch_cache_page(0,0);q.e.ch_advance(1);q.e.ch_reset();q.e.ch_cache_page(0,1);
  assert.deepEqual(q.world,before);assert.deepEqual(q.report(),r);
}
console.log('PASS  Fabric correction cannot cross the test limb at a corner or inside a panel. Guarded shifts survive cache restore.');

for(const detail of ['fast','balanced']){
  const n=56;
  const q=scene(wasm,Array.from({length:4},(_,i)=>sheet(.004+.009*i,n,.45-.01*i)),{angle:.72,fabric:{detail}});
  assert.equal(q.report().between,0);
  assert(q.report().original>q.report().faces);
  assert.deepEqual(q.pose,q.world);
  const start=q.parts[4].begin;
  for(let i=start;i<q.r.n;++i) {
    q.pose[3*i]+=Math.sin(.72)*.007;
    q.pose[3*i+2]-=Math.cos(.72)*.007;
  }
  q.e.ch_advance(1);
  assert(q.report().between && q.report().moved);
  assert.deepEqual(q.pose.slice(0,start*3),q.world.slice(0,start*3));
  const mid=(n>>1)*(n+1);
  assert(q.height(4,mid)-q.height(3,mid)>3.5);
  const replay=q.world.slice();q.e.ch_cache_show();assert.deepEqual(q.world,replay);
}
console.log('PASS  Rotated dense panels re-enter contact after pruning in Fast and Balanced')
