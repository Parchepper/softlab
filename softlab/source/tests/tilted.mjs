// Compare the packed contact search with the scalar tree across an
// oblique moving skin patch. Exercise mixed-depth leaves and creases.
import assert from 'node:assert/strict';
import {moduleAt,scene,sheet} from './layer-scene.mjs';
import {contactReport,sweepReport} from '../web/surface.js';

function folded(width,layer) {
  const p=sheet(.32+layer*.003,width,layer ? .37 : .5);
  for(let j=0;j<p.xyz.length;j+=3) {
    const x=p.xyz[j],y=p.xyz[j+1];
    p.xyz[j+2]+=.37*x-.31*y+.028*Math.abs(Math.sin(18*x+4*y));
  }
  return {...p,role:layer?'skirt':'body',layer};
}
const meshes=[folded(46,0),folded(33,1),folded(32,2)];
const [packed,scalar]=['character.wasm','character-scalar.wasm'].map(file=>
  scene(moduleAt(new URL('../dist/'+file,import.meta.url)),meshes,{
    angle:.61,
    body:{mode:'correct',clearance:3,limit:8,swept:true,threshold:2},
    fabric:{passes:1,detail:'fast',friction:26,adaptive:true}
  }));
assert.equal(packed.e.ch_acceleration(),2);
assert.equal(scalar.e.ch_acceleration(),0);
let moved=0,layers=0;
for(let step=0;step<5;step++) {
  const pose=packed.r.restPose.slice();
  const {begin,v}=packed.parts[1];
  for(let k=begin;k<begin+v;k++){
    const y=pose[3*k+1];
    pose[3*k]+=.012*Math.sin(12*y+step);
    pose[3*k+2]+=.009*Math.cos(6*y+step);
  }
  for(const t of [packed,scalar]){
    t.pose.set(pose);
    t.e.ch_advance(1);
  }
  assert(packed.world.every(Number.isFinite));
  assert.deepEqual(packed.world,scalar.world);
  assert.deepEqual(packed.report(),scalar.report());
  assert.equal(packed.e.ch_panel_crossings(),scalar.e.ch_panel_crossings());
  for(const report of [contactReport,sweepReport])assert.deepEqual(report(packed.r),report(scalar.r));
  moved+=contactReport(packed.r).moved;
  layers+=packed.report().between;
}
assert(moved>0 && layers>0);
console.log('PASS  Packed and scalar searches agree on tilted skin, layers and crossings');
