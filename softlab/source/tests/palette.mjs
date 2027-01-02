import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { Rig } from '../web/rig.js';
import { GLBWriter } from '../web/glb-writer.js';
import { bindingDigest } from '../web/bake-history.js';

const bytes = name => Uint8Array.from(readFileSync(new URL('../' + name, import.meta.url))).buffer;
const src = bytes('web/Mica.glb');
const wasm = new WebAssembly.Module(bytes('dist/character.wasm'));
const load = data => Rig.load(data, 'Mica.glb', wasm);
const r = await load(src);
assert.equal(r.nMatrices, 16);
assert.equal(r.paletteParts.length, 1);
assert.equal(bindingDigest(r), '51229726e6dfb319'); // Mica's pre-compaction binding
const slots = r.joints.slice();
assert.equal(bindingDigest(r), '51229726e6dfb319');
assert.deepEqual(r.joints, slots);

// Give each sibling an animation track in an extra clip. It must have a
// separate palette even while that clip is inactive. Compare the original
// motions with a completely independent set of matrix ranges.
const writer = new GLBWriter(src.slice(0));
const extra = structuredClone(writer.doc.animations[1]);
extra.name = 'Individually animated';
const movement = extra.channels.find(c => c.target.path === 'translation');
for (const p of r.parts)
  extra.channels.push({sampler:movement.sampler, target:{node:p.nodeIndex,path:'translation'}});
writer.doc.animations.push(extra);
const separate = await load(await writer.finish().arrayBuffer());
assert.equal(separate.nMatrices,608);
assert.equal(bindingDigest(r),bindingDigest(separate));
for (const motion of ['clip-1','clip-0','sway','rest']) {
  r.changeMotion(motion);
  separate.changeMotion(motion);
  for (const t of [0,.15,.9,1.125]) {
    r.poseAt(t);
    separate.poseAt(t);
    assert.deepEqual(r.pose,separate.pose);
  }
}
separate.dispose();

// Siblings with different static transforms also retain separate palettes.
const edited = new GLBWriter(src.slice(0));
edited.doc.nodes[r.parts[2].nodeIndex].translation = [.01,0,0];
const offset = await load(await edited.finish().arrayBuffer());
assert.equal(offset.nMatrices,32);
assert.notEqual(offset.parts[2].slot,offset.parts[1].slot);
assert.equal(offset.parts[3].slot,offset.parts[1].slot);
offset.dispose();
r.dispose();
console.log('PASS  Shared palettes, historical binding digest, animated siblings, distinct transforms and exact poses');
