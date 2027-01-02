import assert from 'node:assert/strict';
import { readFileSync as read } from 'node:fs';
import { Rig } from '../web/rig.js';
const file = p => read(new URL('../'+p, import.meta.url));
const wasm = new WebAssembly.Module(file('dist/character.wasm'));
const original = file('web/Mica.glb');
const offset = original.readUInt32LE(12)+20;
const doc = JSON.parse(original.subarray(20,offset));
const sampler = doc.animations.at(-1).samplers.at(-1);
function mutate(id, value) {
  const a = doc.accessors[id], v = doc.bufferViews[a.bufferView];
  const width = {SCALAR:1,VEC3:3,VEC4:4}[a.type];
  const end = offset+8+(v.byteOffset || 0)+(a.byteOffset||0)+(a.count-1)*(v.byteStride||4*width);
  const bytes = Buffer.from(original);
  bytes.writeFloatLE(value,end);
  return Rig.load(Uint8Array.from(bytes).buffer,'Mica.glb',wasm);
}
// A broken last sample must not replace the open project before the user
// even selects the damaged clip.
await assert.rejects(mutate(sampler.output, NaN), /Hop.*non-finite/);
await assert.rejects(mutate(sampler.input, 0), /Hop.*times/);
await assert.rejects(mutate(sampler.input, Infinity), /Hop.*times/);
console.log('PASS  Import rejects late invalid samples and reversed timestamps in inactive clips');
