// Run from tests/apply.py. Use the actual editor, WASM, encoder and helper.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { localClient } from '../web/blender.js';
import { Rig } from '../web/rig.js';
import { Regions } from '../web/regions.js';
import { bakeGLB } from '../web/bake.js';

const { origin, key, wasm, restore } = JSON.parse(readFileSync(0, 'utf8'));
const client = localClient(key, (path, opts) =>
  fetch(origin + path, { ...opts, headers: { ...opts.headers, Origin: origin } }));
const info = await client.info();
assert.equal(info.canApply, true);
assert.equal(info.regions, true);
const bytes = await client.source();
const doc = JSON.parse(new TextDecoder().decode(new Uint8Array(bytes, 20, new DataView(bytes).getUint32(12, true))));
const rig = await Rig.load(bytes, info.name, new WebAssembly.Module(readFileSync(wasm)));
const layers = new Regions(rig);
if (restore) {
  const linked = await client.regions();
  assert.equal(linked.warning, '');
  layers.loadLinked(linked);
  assert.equal(layers.items[0].name, 'Clothing');
  assert.equal(layers.items[0].parameters.rigStiffness, 72);
  assert.equal(layers.items[0].parameters.brushFalloff, 85);
  assert.equal(layers.items[1].parameters.brushFalloff, 0);
  assert.equal(layers.items[0].parameters.brushSymmetry, true);
  assert.equal(layers.items[1].parameters.brushSymmetry, false);
  assert.equal(layers.items[0].parameters.smoothStrength, 32);
  assert.equal(layers.items[1].parameters.smoothStrength, 50);
  assert.equal(layers.items[1].name, 'Muted');
  assert.equal(layers.items[1].enabled, false);
  assert.equal(layers.index, 1);
  for (const p of rig.parts) {
    const w = layers.items[0].values.subarray(p.begin, p.begin + p.v);
    const name = doc.nodes[p.nodeIndex].name;
    if (name === 'Suit') assert.ok(w.every((v) => v === Math.fround(p.primitiveIndex ? 0.19 : 0.66)));
    else if (name === 'Renamed') assert.ok(w.some((v) => v === Math.fround(0.83)));
    else assert.ok(w.every((v) => v === 0));
  }
  process.exit(0);
}
rig.mask.fill(0);
for (const p of rig.parts) {
  const name = doc.nodes[p.nodeIndex].name;
  if (name === 'Suit') rig.mask.fill(p.primitiveIndex ? 0.19 : 0.66, p.begin, p.begin + p.v);
  if (name === 'Belly') rig.mask.fill(0.83, p.begin, p.begin + Math.ceil(p.v / 2));
}
layers.commitMask();
layers.rename('Clothing');
layers.setParameters({ ...layers.current.parameters, rigStiffness: 72, brushFalloff: 85, smoothStrength: 32, brushSymmetry: true });
layers.add();
layers.setParameters({ ...layers.current.parameters, brushFalloff: 0 });
layers.rename('Muted');
layers.enable(1, false);
const first = layers.linkedDocument(1, true);
await client.saveRegions(first);
await assert.rejects(client.saveRegions(first), /Another tab/);
const { blob, plan } = await bakeGLB(rig, { motion: 'clip-0', fps: 30, loop: false, compression: 'exact' });
assert.equal(plan.affected.size, 2);
assert.equal(plan.samples, 16);
await client.send(blob, 30, false);
