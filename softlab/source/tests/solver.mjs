import assert from 'node:assert/strict';
import {readFileSync as read} from 'node:fs';
import {solverFile} from '../web/solver.js';
import {Rig} from '../web/rig.js';
import {restoreProject,unpackProject} from '../web/project.js';
import {PlaybackCache} from '../web/playback-cache.js';
import {fabricReport,contactReport,sweepReport} from '../web/surface.js';

const normal=solverFile(),fallback=solverFile({validate:()=>false});
assert.equal(normal,'character.wasm');
assert.equal(fallback,'character-scalar.wasm');
const mod=file=>new WebAssembly.Module(read(new URL('../dist/'+file,import.meta.url)));
const {source,project}=await unpackProject(new Blob([read(new URL('../web/Mica-Cape.softlab',import.meta.url))]));
const cases=[];
for(const file of [normal,fallback]){
  const r=await Rig.load(source.slice(0),project.setup.file,mod(file));
  restoreProject(r,structuredClone(project));
  assert.equal(r.e.ch_acceleration(),file===fallback?0:1);
  cases.push({r,c:new PlaybackCache(r,16)});
}
for(const tick of [3,14,28,46,3,46,47,62]){
  for(const {c} of cases)c.move(tick);
  const [a,b]=cases.map(o=>o.r);
  assert.deepEqual(a.pose,b.pose);
  assert.deepEqual(a.world,b.world);
  for(const report of [fabricReport,contactReport,sweepReport])assert.deepEqual(report(a),report(b));
}
for(const {r} of cases)r.dispose();
console.log('PASS  SIMD and scalar paths agree on skinning, sweeps, fabric, replay and new frames');
