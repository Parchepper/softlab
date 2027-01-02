import assert from 'node:assert/strict';
import {readFileSync as read} from 'node:fs';
import {Rig} from '../web/rig.js';
import {GLBWriter} from '../web/glb-writer.js';
import {bindingDigest} from '../web/bake-history.js';
import {PlaybackCache} from '../web/playback-cache.js';
import {Regions} from '../web/regions.js';

const asset=path=>Uint8Array.from(read(new URL('../'+path,import.meta.url))).buffer;
const wasm=new WebAssembly.Module(asset('dist/character.wasm'));
const writer=new GLBWriter(asset('web/Mica.glb'));
const {doc}=writer, mesh=doc.meshes[2], part=mesh.primitives[0];
const count=doc.accessors[part.attributes.POSITION].count;
const dz=new Float32Array(count*3), normals=new Float32Array(count*3);
for(let i=2;i<dz.length;i+=3) { dz[i]=.015; normals[i]=1; }
part.attributes.NORMAL=writer.floats(normals,3);
part.targets=[{NORMAL:writer.floats(new Float32Array(count*3),3)}, {POSITION:writer.floats(dz,3)}];
mesh.weights=[0,0];
const clip=doc.animations[1],node=doc.nodes.findIndex(n=>n.mesh===2);
const sampler=clip.samplers.push({input:writer.floats(Float32Array.of(0,.25,.5,.75)),
  output:writer.floats(Float32Array.of(0,0, 1,0, 1,1, 0,0))})-1;
clip.channels.push({sampler,target:{node,path:'weights'}});
const rig=await Rig.load(await writer.finish().arrayBuffer(),'Mixed.glb',wasm);
try {
  const p=rig.parts[2], begin=3*p.begin;
  const local=()=>rig.input.slice(begin,begin+3*count);
  const neutral=local();
  const moved=neutral.map((x,i)=>x+dz[i]);
  new Regions(rig);
  rig.partWeights('mesh:2','replace');
  rig.changeMotion('clip-1');
  assert.match(bindingDigest(rig),/^[a-f0-9]{16}$/);
  const cache=new PlaybackCache(rig);
  for(const tick of [30,60,90,60,30,0]) {
    cache.move(tick);
    assert(local().every((x,i)=>x===(tick===60?moved:neutral)[i]),'Mixed target position at '+tick);
  }
  console.log('PASS  Normal-only targets preserve vertices and adjacent position targets through forward and reverse seeks');
} finally { rig.dispose(); }

// An attached piece can have independent keys with a different channel width.
// Give it two material sections so its own animation must reach both primitives.
const child=doc.nodes.findIndex(n=>n.mesh===3);
const childMesh=doc.meshes[3], section=childMesh.primitives[0];
const vertices=doc.accessors[section.attributes.POSITION].count;
section.targets=[{POSITION:writer.floats(new Float32Array(vertices*3).fill(.02),3)}];
childMesh.primitives.push(structuredClone(section));
childMesh.weights=[.25];
for (const n of doc.nodes) if (n.children) n.children=n.children.filter(i=>i!==child);
for (const s of doc.scenes) s.nodes=s.nodes.filter(i=>i!==child);
(doc.nodes[node].children??=[]).push(child);
const other=doc.animations[0];
other.channels.push({
  sampler:other.samplers.push({input:writer.floats(Float32Array.of(0,.5)),
    output:writer.floats(Float32Array.of(0,0,0, 0,1,0)),interpolation:'CUBICSPLINE'})-1,
  target:{node:child,path:'weights'}
});
const nested=await Rig.load(await writer.finish().arrayBuffer(),'Nested.glb',wasm);
try {
  const sections=nested.parts.filter(p=>p.nodeIndex===child);
  assert.equal(sections.length,2);
  for (const id of ['clip-1','clip-0','clip-1']) {
    nested.changeMotion(id);
    nested.poseAt(.25);
    for (const p of sections)
      assert.deepEqual(p.mesh.morphTargetInfluences,[id==='clip-1' ? .25 : .5]);
  }
  console.log('PASS  Nested mesh keys remain independent across clips and animate all material sections');
} finally { nested.dispose(); }

const load=async()=>Rig.load(await writer.finish().arrayBuffer(),'Damaged.glb',wasm);
const weights=doc.accessors[clip.samplers[sampler].output];
weights.count/=2;
await assert.rejects(load(), /shape key count mismatch/);
weights.count*=2;
dz[dz.length-1]=NaN;
await assert.rejects(load(), /Shape key 2.*non-finite/);
console.log('PASS  Import rejects truncated expression tracks and non-finite deltas on inactive targets');
