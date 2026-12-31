import assert from 'node:assert/strict';
import { readFileSync as read } from 'node:fs';
import { Rig } from '../web/rig.js';
import { Regions, physicsSettings, physicsSliders } from '../web/regions.js';
import { presetDocument } from '../web/presets.js';
import { presetPairs, blendSettings, blendPercent, pairFor, pairedRegions } from '../web/preset-pairs.js';
import { applyExaggerated } from '../web/promo-regions.js';

for (const pair of presetPairs) {
  const a = pair.regular.settings, b = pair.exaggerated.settings;
  assert.deepEqual(blendSettings(pair, 0), a);
  assert.deepEqual(blendSettings(pair, 100), b);
  for (let p = 0; p <= 100; p++) {
    const values = blendSettings(pair, p);
    for (const key of physicsSliders)
      assert.ok(Math.abs(values[key] - (a[key] + (b[key] - a[key]) * p / 100)) < 1e-10);
    assert.equal(blendPercent(pair, values), p);
    assert.deepEqual(physicsSettings(values), values);
    assert.equal(pairFor({ name: 'Legacy', parameters: values }), pair);
    assert.deepEqual(presetDocument([{ name: 'My mix', settings: values }]).presets[0].settings, values);
  }
}
for (const p of [-1, 101, .5, null, NaN]) assert.throws(() => blendSettings(presetPairs[0], p));
console.log('PASS  101 blend positions per pair, exact endpoints, legacy links and portable preset precision');

const asset = name => read(new URL('../' + name, import.meta.url));
const wasm = new WebAssembly.Module(asset('dist/character.wasm'));
const load = () => Rig.load(Uint8Array.from(asset('web/Mica.glb')).buffer, 'Mica.glb', wasm);
const r = await load(), reference = await load();
const regions = new Regions(r), full = new Regions(reference);
applyExaggerated(regions);
regions.enable(4, false);
regions.select(1);
regions.record(r.mask.slice());
for (let i = 0; i < r.n; ++i) r.mask[i] *= .71;
r.updateWeights();
// Include an unlinked mask overlapping the linked regions.
regions.add();
r.partWeights('mesh:2', 'replace');
regions.setParameters({ ...regions.current.parameters, rigGravity: .5465 }, 'none');
regions.select(1);
const original = regions.save();
full.load(original);
const unlinked = regions.items.at(-1);
const { maskVersion, overlayVersion } = r;
const { undo, values } = regions.current;
for (const rig of [r, reference]) rig.changeMotion('clip-1');
let tick = 0;
for (const p of [0, 100, 50, 1, 99, 12, 76, 75, 74, 73, 12, 45, 37]) {
  const changes = pairedRegions(regions.items).linked.map(({ layer, pair }) =>
    ({ layer, settings: blendSettings(pair, p) }));
  const version = r.shapeVersion;
  regions.setPhysics(changes);
  assert.equal(r.shapeVersion, version + 1);
  assert.equal(r.maskVersion, maskVersion);
  assert.equal(r.overlayVersion, overlayVersion);
  assert.equal(regions.current.undo, undo);
  assert.equal(regions.current.values, values);
  assert.equal(pairedRegions(regions.items).percent, p);
  assert.deepEqual(regions.items.at(-1), unlinked);
  for (let i = 0; i < changes.length; ++i) Object.assign(full.items[i].parameters, changes[i].settings);
  full.compile();
  assert.deepEqual(r.world, reference.world);
  for (let step = 0; step < 3; step++) {
    tick++;
    for (const rig of [r, reference]) {
      rig.poseAt(tick / 60);
      rig.e.ch_advance(2);
    }
    assert.deepEqual(r.world, reference.world);
  }
}
const saved = JSON.parse(JSON.stringify(regions.save()));
for (const [i, layer] of saved.regions.entries()) assert.ok(layer.data === original.regions[i].data);
assert.deepEqual(saved.regions.at(-1), original.regions.at(-1));
regions.load(saved);
assert.equal(pairedRegions(regions.items).percent, 37);
regions.setParameters({ ...regions.current.parameters, rigDamping: 71 });
assert.equal(pairedRegions(regions.items).percent, null);
regions.loadLinked(regions.linkedDocument(3, true));
assert.equal(pairedRegions(regions.items).percent, null);
console.log('PASS  Live retuning matches a full rebuild during motion, with overlap, mute, history, edits and reload');
r.dispose();
reference.dispose();
