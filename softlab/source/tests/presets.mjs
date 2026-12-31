import assert from 'node:assert/strict';
import { readFileSync as read } from 'node:fs';
import { Rig } from '../web/rig.js';
import { Regions, physicsSettings } from '../web/regions.js';
import {
  PresetLibrary, bodyPresets, promoPresets, presetBody, builtins, presetDocument, presetName, mergePresets,
} from '../web/presets.js';

const asset = (name) => read(new URL('../' + name, import.meta.url));
const rig = await Rig.load(Uint8Array.from(asset('web/Mica.glb')).buffer, 'Mica.glb',
  new WebAssembly.Module(asset('dist/character.wasm')));
const regions = new Regions(rig);
rig.partWeights('mesh:7', 'replace');
const unchanged = regions.save().regions[0];
regions.add();
rig.partWeights('mesh:2', 'replace');
const brush = { brushSize: 44, brushSymmetry: true, brushFalloff: 88, smoothStrength: 22, brushWeight: 79 };
regions.setParameters({ ...regions.current.parameters, ...brush });
const paint = rig.mask.slice();
assert.equal(bodyPresets.length, 11);
assert.equal(promoPresets.length, 7);
assert.equal(builtins.length, 19); // Default + eleven originals + seven promo variants.
// Independent values from the v1 promo pack, in slider order.
const pack = [
  ['Thighs',       12, 14, 47, .30, 4],
  ['Upper arms',   14, 15, 51, .20, 3.5],
  ['Glutes',       14, 16, 54, .30, 3],
  ['Abdomen',      16, 17, 51, .25, 3],
  ['Chest · soft', 12, 13, 62, .25, 2.5],
  ['Calves',       22, 21, 55, .15, 2.5],
  ['Pectorals',    19, 17, 62, .20, 2.5],
].map(([body, rigStiffness, rigDamping, rigCohesion, rigGravity, rigTravel]) => {
  const name = 'Promo · ' + body;
  const builtIn = promoPresets.find(item => item.name === name);
  const settings = { rigStiffness, rigDamping, rigCohesion, rigGravity, rigTravel };
  assert.equal(presetBody(builtIn), body);
  assert.deepEqual(builtIn.settings, settings);
  return { name, settings };
});
const imported = mergePresets([], presetDocument(pack));
assert.deepEqual(imported.items, pack);
assert.equal(mergePresets(imported.items, presetDocument(pack)).added, 0);
assert(imported.items.every(item => !presetBody(item)));
const edited = structuredClone(pack);
edited[0].settings.rigDamping = 33;
const priorLibrary = new PresetLibrary({
  storage: { getItem: () => JSON.stringify({ ...presetDocument(edited), revision: 9 }) },
});
await priorLibrary.load();
assert.deepEqual(priorLibrary.items, edited);
assert.equal(priorLibrary.revision, 9);
console.log('PASS  Seven promo variants match the original pack and coexist with previously imported edits');
assert.equal(new Set(builtins.map((p) => p.name)).size, builtins.length);
assert.equal(new Set(builtins.map((p) => JSON.stringify(p.settings))).size, builtins.length);
const peaks = new Map();
for (const p of builtins) {
  const values = physicsSettings(p.settings);
  assert.deepEqual(values, p.settings);
  regions.setParameters({ ...regions.current.parameters, ...values });
  rig.e.ch_reset();
  rig.e.ch_kick(1.12, 3.38, .45);
  let peak = 0;
  for (let i = 0; i < 120; ++i) {
    rig.e.ch_advance(1);
    for (let j = rig.parts[2].begin; j < rig.parts[2].begin + rig.parts[2].v; ++j) {
      const k = j * 3;
      peak = Math.max(peak, Math.hypot(rig.world[k] - rig.pose[k], rig.world[k+1] - rig.pose[k+1],
        rig.world[k+2] - rig.pose[k+2]));
    }
  }
  assert(peak > 0 && peak < .032 * values.rigTravel + 1e-5, p.name);
  peaks.set(p.name, peak);
  assert.deepEqual(rig.mask, paint);
  assert.deepEqual(regions.save().regions[0], unchanged);
  for (const key of Object.keys(brush)) assert.equal(regions.current.parameters[key], brush[key]);
}
assert(peaks.get('Chest · soft') > peaks.get('Chest · gentle'));
assert(peaks.get('Abdomen') > peaks.get('Cheeks'));
rig.dispose();
console.log('PASS  All body presets respond to a real WASM impulse, respect travel and preserve other settings');

const values = physicsSettings(regions.current.parameters);
const entry = { name: 'Walk test', settings: values };
const file = presetDocument([entry]);
assert.deepEqual(Object.keys(file), ['format', 'presets']);
assert.deepEqual(Object.keys(file.presets[0].settings).sort(),
  ['rigCohesion','rigDamping','rigGravity','rigStiffness','rigTravel']);
assert.throws(() => presetName('   '));
assert.throws(() => presetName('tHiGhS'));
assert.throws(() => presetName('x'.repeat(49)));
assert.throws(() => mergePresets([], { format: 'myolab-regions-v2' }));
assert.throws(() => presetDocument([entry, { ...entry, name: 'WALK test' }]));
for (const [key, value] of Object.entries({ rigStiffness: '80', rigCohesion: 104, rigGravity: .1201,
    rigDamping: null, rigTravel: 0, brushSymmetry: true, data: 'vertex weights' })) {
  const invalid = { name: 'Bad', settings: { ...values, [key]: value } };
  assert.throws(() => mergePresets([], { ...file, presets: [entry, invalid] }));
}
assert.throws(() => presetDocument([{ ...entry, extra: 'no mesh data' }]));
const old = [{ ...entry, settings: { ...values, rigGravity: 2 } }];
const merged = mergePresets(old, file);
assert.deepEqual([merged.added, merged.renamed], [1, 1]);
assert.equal(merged.items[1].name, 'Walk test (2)');
assert.deepEqual(merged.items[0], old[0]);
assert.equal(mergePresets(merged.items, file).added, 0);
assert.equal(old.length, 1);
console.log('PASS  Portable files, field whitelist, numeric validation and collision-safe merging');

let state = null;
const storage = { getItem: () => state, setItem: (_, value) => { state = value; } };
const first = new PresetLibrary({ storage }), second = new PresetLibrary({ storage });
await first.load();
await second.load();
await first.commit([entry]);
await assert.rejects(second.commit([]), /another tab/);
await second.load();
assert.deepEqual(second.items, [entry]);
await second.commit(merged.items);
await first.load();
assert.deepEqual(first.items, merged.items);
state = 'damaged';
await assert.rejects(first.load());
await assert.rejects(first.commit([]));
assert.equal(state, 'damaged');
assert.deepEqual(first.items, merged.items);
const onlyTab = new PresetLibrary();
await onlyTab.commit([entry]);
await onlyTab.load();
assert(onlyTab.temporary);
assert.deepEqual(onlyTab.items, [entry]);
console.log('PASS  Browser persistence, revision checks, bad data protection and temporary storage');
