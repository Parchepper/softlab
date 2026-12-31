// Drive the same transport and solver as the local editor. Two overlapping
// clips share a mesh. A second mesh is initially affected only by Hop.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { localClient } from '../web/blender.js';
import { Rig } from '../web/rig.js';
import { Regions } from '../web/regions.js';
import { bakeGLB } from '../web/bake.js';
const { origin, key, wasm, replace } = JSON.parse(readFileSync(0, 'utf8'));
const client = localClient(key, (path, opts) =>
  fetch(origin + path, { ...opts, headers: { ...opts.headers, Origin: origin } }));
const data = await client.source();
const { target, canApply } = await client.info();
assert(canApply && target.rig);
const doc = JSON.parse(new TextDecoder().decode(new Uint8Array(data, 20, new DataView(data).getUint32(12, true))));
const rig = await Rig.load(data, 'test.glb', new WebAssembly.Module(readFileSync(wasm)));
const regions = new Regions(rig);
for (const name of replace ? ['Hop'] : ['Hop', 'Wave']) {
  const index = rig.clips.findIndex((c) => c.name === name);
  assert.ok(index >= 0);
  const dest = target.clips[index];
  assert.equal(dest.kind, 'ACTION');
  assert.equal(dest.label, name);
  assert(Number.isInteger(dest.slot));
  rig.mask.fill(0);
  for (const part of rig.parts) {
    const mesh = doc.nodes[part.nodeIndex].name;
    if (mesh === 'Belly' || (!replace && name === 'Hop' && mesh === 'Suit'))
      rig.mask.fill(replace ? 0.33 : 0.85, part.begin, part.begin + part.v);
  }
  regions.commitMask();
  const { blob, plan } = await bakeGLB(rig, {
    motion: 'clip-' + index, fps: 30, loop: false, compression: replace ? 'compressed' : 'exact',
  });
  assert.equal(plan.idx, index);
  const reply = await client.send(blob, 30, false, index);
  assert.equal(reply.clip, name + '_Baked');
  assert((await client.info()).staged.includes(index));
}
