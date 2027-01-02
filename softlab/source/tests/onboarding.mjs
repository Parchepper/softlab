import assert from 'node:assert/strict';
import {importAdvice} from '../web/getting-started.js';
for (const [file,message,match] of [
  ['rig.BLEND','',/Send Selected Character/],['walk.FBX','',/Blender first/],
  ['scene.gltf','',/glTF Binary/],['Rig.json','',/Load setup/],
  ['source.glb','Draco data',/compression/],['source.glb','Invalid header',/binary GLB/],
  ['full.glb','Out of memory',/smaller/],['draft.softlab','Checksum mismatch',/recovery/],
])assert.match(importAdvice(message,file),match);
assert.equal(importAdvice('Unrelated error','file.glb'),'');
console.log('PASS  Import guidance for projects, rigs, archives and unsupported file types');
