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
