// View regressions run without a GPU. compare.mjs separately checks pane submissions.
import assert from 'node:assert/strict';
import { readFileSync as read } from 'node:fs';
import { Rig } from '../web/rig.js';
import { RigView } from '../web/rig-view.js';
import { RigGL } from '../web/rig-gl.js';
import { PlaybackCache } from '../web/playback-cache.js';
import { unpackProject, restoreProject } from '../web/project.js';
import { bindMeasurement } from '../web/measure.js';
import { panesFor } from '../web/compare.js';
const wasm=new WebAssembly.Module(read(new URL('../dist/character.wasm',import.meta.url)));
const {source,project}=await unpackProject(new Blob([read(new URL('../web/Mica-Cape.softlab',import.meta.url))]));
const r=await Rig.load(source,project.setup.file,wasm), layers=restoreProject(r,project);
const e=r.e;
// Overlap and disabled masks. The old full rebuild provides an oracle.
for(const part of [2,2,7,9]) {
  layers.add();
  r.partWeights('mesh:'+part,'replace');
}
layers.enable(layers.index,false);
const expected=layers.items.map((_,i)=>{
  layers.select(i);
  return {colors:r.overlay.slice(),accent:r.accent.slice(),mask:r.mask.slice()};
});
const cache=new PlaybackCache(r);
cache.move(21);
const old={world:r.world.slice(),shape:r.shapeVersion, strength:r.strength.slice(), bytes:cache.bytes};
r.e={...e, ch_regions_finish(){throw Error('Selection rebuilt physics');}};
for(let i=0;i<expected.length;i++) {
  layers.choose(i);
  assert.deepEqual(r.overlay,expected[i].colors);
  assert.deepEqual(r.mask,expected[i].mask);
  assert.deepEqual(r.accent,expected[i].accent);
  assert.deepEqual(r.world,old.world);
  assert.deepEqual(r.strength,old.strength);
  assert.equal(r.shapeVersion,old.shape);
  assert.equal(cache.refresh(),false);
  assert.equal(cache.bytes,old.bytes);
}
r.e=e;
cache.move(26);
const pose=r.world.slice();
cache.clear();cache.move(26);
assert.deepEqual(r.world,pose);
console.log('PASS  Tint-only selection matches full recomposition, preserves pose, momentum and playback checkpoints');

const dom = new Map();
function get(id) {
  if(!dom.has(id)) dom.set(id,{hidden:false,checked:false,value:'',classList:{toggle(){}},close(){},showModal(){}});
  return dom.get(id);
}
globalThis.document={getElementById:get,addEventListener(){},querySelector(){return null;}};
globalThis.window={devicePixelRatio:1};
get('enableRig').checked=get('contactMap').checked=true;
get('contactDisplay').value='pins';
get('fabricPart').value=String(layers.surfaceStats.roles.findIndex(v=>v==='garment'||v==='cape'));
get('pinPower').value='80';get('pinSize').value='25';get('pinFalloff').value='20';
const view=Object.create(RigView.prototype), v=()=>view.draw();
let maps=0, follows=0;
r.e={...e,
  ch_heatmap(...args){++maps;e.ch_heatmap(...args);},
  ch_pin_dab(){return 1;}, ch_follow(){++follows;e.ch_follow();},
};
Object.assign(view,{el:{clientWidth:500,clientHeight:500},rig:r, camera:[0,0,0],yaw:0,pitch:0,zoom:1,
  owner:{comparison:{panes:w=>panesFor(w,.5,false,false)}},g:{setTransform(){},clearRect(){}},
  updateFloor(){},gpu:{draw(){}},pointers:new Map(),quality:'full'});
v();view.zoom*=1.1;v();
assert.equal(maps,1);
view.drag={pinIndex:+get('fabricPart').value,kind:'pin'};
view.ensurePick=()=>{};
view.stroke(10,20);v();
assert.equal(maps,2);
view.drag=null;
get('fabricOnly').checked=true;v();assert.equal(maps,3);
get('contactDisplay').value='fabric';v();assert.equal(maps,4);
++r.visibility.version;v();assert.equal(maps,5);
++r.shapeVersion;v();assert.equal(maps,6);
get('enableRig').checked=false;v();view.yaw=.3;v();assert.equal(follows,1);
++r.shapeVersion;v();assert.equal(follows,2);
get('enableRig').checked=true;v();assert.equal(maps,7);
r.e=e;r.dispose();
console.log('PASS  Camera-only draws preserve heat and disabled pose. Live pins, part, map, visibility and pose invalidate.');

// Test compact streams explicitly. Each pane must use the correct normals
// even when a mask edit forces a stream rebuild without a new pose.
const compact={ids:new Uint32Array([0,2]),stream:new Float32Array(14),uvs:new Float32Array(4),
  colors:new Uint32Array(2),indices:new Uint32Array([0,1,0])};
let side, sends=0;
const model={compact,previewFaces:1,parts:[], textures:new Map(),indices:new Uint32Array(3),
  world:new Float32Array(9),pose:new Float32Array(9),normals:new Float32Array(9),mask:new Float32Array(3),
  overlay:new Uint32Array(3),colors:new Uint32Array(3),uvs:new Float32Array(6),maskVersion:0,overlayVersion:0,
  shapeVersion:0,visibility:{version:0},e:{ch_normals(_,original){side=original;},
    ch_stream(original){assert.equal(side,original);}}};
const gpu=Object.create(RigGL.prototype);
const gl=new Proxy({canvas:{},NO_ERROR:0,getError(){return 0;},createBuffer(){return {};},
  createVertexArray(){return {};},bufferSubData(){++sends;}},{get:(o,k)=>o[k] ?? (()=>{})});
Object.assign(gpu,{u:{},buffers:[],maps:[],gl});
gpu.attach(model);
const split={w:400,h:400,mode:0,scale:100,panes:panesFor(400,.5,true,false),
  fabricHeat:new Uint32Array(3),heatKey:'pins:0'};
const draw=()=>gpu.draw(split,400,400,1);
draw();assert.equal(sends,4);
draw();assert.equal(sends,4);
++model.maskVersion;draw();assert.equal(sends,6);
split.heatKey='pins:1';draw();assert.equal(sends,7);
split.fabricHeat=null;draw();assert.equal(sends,8);
++model.overlayVersion;draw();assert.equal(sends,10);
++model.visibility.version;draw();assert.equal(sends,12);
gpu.release();assert.equal(gpu.buffers.length,0);
console.log('PASS  Compact split masks, normals, diagnostic and region colors stay independent across changes');

get('rigRate').value='1';get('cacheLimit').value='64';
const editor={view,rig:r,regions:layers,comparison:{active:false},time:0,
  notify(){},setPlaying(v){this.playing=v;},
  playback:{benchmark:()=>[0,2],target:null,metrics:{timedTicks:2,tickTimeMs:10,steps:10,restores:9,displayHits:8,misses:7},lastDelta:0,coverage:80}};
view.glCanvas={width:1200,height:840};
view.renderDetail='Full mesh';view.renderFaces=10000;view.quality='auto';
const m=bindMeasurement(editor,()=>{});
let now=performance.now();
get('runBenchmark').onclick();m.sample(now,0,0);
for(let i=1;i<=50;i++){
  if(i===21){view.renderDetail='Fast mesh';view.renderFaces=3000;view.glCanvas={width:800,height:560};}
  editor.playback.lastDelta=3;
  if(i%2) {++editor.playback.metrics.misses;editor.playback.metrics.steps+=3;editor.playback.metrics.timedTicks+=3;editor.playback.metrics.tickTimeMs+=12;}
  else {++editor.playback.metrics.restores;++editor.playback.metrics.displayHits;}
  m.sample(now+i*100,20,3);
}
assert.match(m.result,/10 FPS/);
assert.match(m.result,/SIMD · 4 ms per fresh tick · 16 bone and mesh matrices/);
assert.match(m.result,/1.25 s in 5 s · 0.25× actual/);
assert.match(m.result,/75 fresh ticks · 25 exact display hits · 25 checkpoint restores · 25 misses/);
assert.match(m.result,/Full mesh · 1200 × 840 · 10,000 triangles · 20 intervals/);
assert.match(m.result,/Fast mesh · 800 × 560 · 3,000 triangles · 30 intervals/);
assert(!m.result.includes(project.setup.file));
m.reset();assert.equal(m.result,'');
console.log('PASS  Benchmark separates actual pace, solver work, exact hits, render resolution and Auto changes');
