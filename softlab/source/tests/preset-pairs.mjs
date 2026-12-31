import assert from 'node:assert/strict';
import { readFileSync as read } from 'node:fs';
import { Rig } from '../web/rig.js';
import { Regions, physicsSettings } from '../web/regions.js';
import { bodyPresets, promoPresets } from '../web/presets.js';
import { applyExaggerated } from '../web/promo-regions.js';
import { pairedRegions, presetPairs, pairFor } from '../web/preset-pairs.js';

const asset = name => read(new URL('../' + name, import.meta.url));
const rig = await Rig.load(Uint8Array.from(asset('web/Mica.glb')).buffer, 'Mica.glb',
  new WebAssembly.Module(asset('dist/character.wasm')));
const regions = new Regions(rig);
const group = () => pairedRegions(regions.items);
const switchTo = mode => regions.setPhysics(group().linked.map(({ layer, pair }) =>
  ({ layer, settings: pair[mode].settings })));
assert.deepEqual(presetPairs.map(p => p.id), ['arm','pec','chest','abdomen','glute','thigh','calf']);
for (const { regular, exaggerated } of presetPairs) {
  assert.equal(regular.name, exaggerated.body);
  assert.ok(bodyPresets.includes(regular) && promoPresets.includes(exaggerated));
  for (const p of [regular, exaggerated])
    assert.equal(pairFor({ name: 'Region 1', parameters: p.settings }).regular, regular);
}
assert.equal(group().linked.length, 0);
for (const p of bodyPresets.filter(item => !presetPairs.some(pair => pair.regular === item)))
  assert.equal(pairFor({ name: p.name, parameters: p.settings }), undefined);
applyExaggerated(regions);
assert.equal(group().mode, 'exaggerated');
regions.select(1);
regions.rename('Detailed paint');
regions.setParameters({ ...regions.current.parameters, brushWeight: 73, brushSize: 62, brushSymmetry: true,
  smoothStrength: 15, brushFalloff: 71, rigDamping: 38 });
regions.enable(4, false);
const active = regions.current, original = rig.mask.slice();
regions.record(original);
for (let i = 0; i < rig.n; i++) rig.mask[i] *= .625;
rig.updateWeights();
const paint = rig.mask.slice();
regions.record(paint);
rig.mask.fill(0);
rig.updateWeights();
regions.history(false);
assert.equal(group().mode, null);
const saved = regions.save();
const before = regions.items.map(layer => ({ layer, values: layer.values, undo: layer.undo, redo: layer.redo,
  revision: layer.paintRevision, data: layer.values.slice() }));
let writes = 0;
regions.onChange = () => writes++;
const { maskVersion, overlayVersion, shapeVersion } = rig;
switchTo('regular');
assert.equal(group().mode, 'regular');
assert.equal(rig.shapeVersion, shapeVersion + 1);
assert.equal(writes, 1);
switchTo('regular');
assert.equal(writes, 1);
assert.equal(applyExaggerated(regions).added.length, 0);
assert.equal(rig.shapeVersion, shapeVersion + 1);
for (const mode of ['regular', 'exaggerated', 'regular', 'exaggerated']) {
  switchTo(mode);
  assert.equal(group().mode, mode);
  assert.equal(regions.current, active);
  assert.equal(rig.maskVersion, maskVersion);
  assert.equal(rig.overlayVersion, overlayVersion);
  assert.deepEqual(rig.mask, paint);
  const actual = regions.save();
  const expected = structuredClone(saved);
  for (const [i, old] of before.entries()) {
    const layer = regions.items[i];
    assert.equal(old.layer, layer);
    assert.equal(layer.values, old.values);
    assert.equal(layer.undo, old.undo);
    assert.equal(layer.redo, old.redo);
    assert.equal(layer.paintRevision, old.revision);
    assert.deepEqual(layer.values, old.data);
    Object.assign(expected.regions[i].parameters, presetPairs[i][mode].settings);
  }
  assert.deepEqual(actual, expected);
}
regions.history(true);
assert.ok(rig.mask.every(w => w === 0));
regions.history(false);
assert.deepEqual(rig.mask, paint);
regions.history(false);
assert.deepEqual(rig.mask, original);
console.log('PASS  Switching both ways preserves all weights, history, brush, mute and selection with one compile');

regions.load(saved);
regions.add();
regions.rename('Custom sleeve');
rig.partWeights('mesh:15', 'replace');
regions.setParameters(regions.current.parameters, 'arm');
const custom = regions.current;
regions.add();
regions.setParameters(presetPairs[2].regular.settings, 'none');
const skip = regions.current;
assert.equal(group().skipped.length, 1);
switchTo('exaggerated');
assert.deepEqual(physicsSettings(custom.parameters), presetPairs[0].exaggerated.settings);
assert.deepEqual(physicsSettings(skip.parameters), presetPairs[2].regular.settings);
const doc = regions.save();
assert.throws(() => regions.setPhysics([
  { layer:custom, settings:presetPairs[0].regular.settings }, { layer:skip, settings:{} },
]));
assert.deepEqual(regions.save(), doc);
regions.load(doc);
assert.equal(group().mode, 'exaggerated');
assert.equal(group().linked.length, 8);
assert.equal(group().skipped.length, 1);
const invalid = structuredClone(doc);
invalid.regions[0].switchAs = 10;
assert.throws(() => regions.load(invalid));
assert.deepEqual(regions.save(), doc);
switchTo('regular');
assert.equal(group().mode, 'regular');
assert.deepEqual(regions.save().regions.at(-1), doc.regions.at(-1));
rig.dispose();
console.log('PASS  Manual links, opt-out, duplicate body parts, invalid switches and setup restoration');
