// Optional extension integration test. Exercise the same JS transport, WASM
// and GLB encoder as the editor, without opening an operating-system browser.
import assert from 'node:assert/strict';
import { readFileSync as read } from 'node:fs';
import { localClient } from '../web/blender.js';
import { Rig } from '../web/rig.js';
import { Regions } from '../web/regions.js';
import { PresetLibrary, bodyPresets } from '../web/presets.js';
import { bakeGLB } from '../web/bake.js';
import { snapshotProject, packProject, unpackProject } from '../web/project.js';

const { origin, key } = JSON.parse(read(0, 'utf8'));
const transport = (path, opts) =>
  fetch(origin + path, { ...opts, headers: { ...opts.headers, Origin: origin } });
const client = localClient(key, transport);
const launch = await (await fetch(origin + '/')).text();
assert.ok(launch.includes('id="blenderLaunch"') && !launch.includes('id="characterApp"'));
assert.equal((await fetch(origin + '/panel')).status, 403);
await assert.rejects(localClient('wrong-session', transport).panel(), /Open this editor/);
assert.equal(await client.panel(), read(new URL('../web/character.html', import.meta.url), 'utf8'));
console.log('PASS  Blender panel requires the current local session');
await assert.rejects(localClient('wrong-session', transport).source(), /Open this editor/);
const info = await client.info(),
  bytes = await client.source();
assert.equal(info.size, bytes.byteLength);
assert.equal(info.name, 'Mica.glb');
assert.equal(info.sample, 'mica');
assert.deepEqual(Buffer.from(bytes), read(new URL('../../app/Mica.glb', import.meta.url)));
assert.equal(info.layout, 'blender');
await assert.rejects(localClient('wrong-session', transport).saveView('classic'), /Open the editor/);
await assert.rejects(client.saveView('invalid'), /Unknown layout/);
for (const layout of ['classic', 'blender', 'classic']) {
  await client.saveView(layout);
  assert.equal((await client.info()).layout, layout);
}
assert.deepEqual(info.sidebar, {});
const panelState={clothing:false, clothingClip:true, followPanel:false, bodyFold:true, fabricFold:false,
  fitPanel:true, loosePanel:false, pinPanel:true, mapPanel:false, clipSettings:true, bindOptions:false};
await client.saveSidebar(panelState);
for(const invalid of [{clothing:1}, {unknown:true}, [], null, {pinPanel:'on'}, {clothing:'x'.repeat(520)}])
  await assert.rejects(client.saveSidebar(invalid), /Invalid panel preferences/);
await assert.rejects(localClient('wrong-session',transport).saveSidebar({}), /Open the editor/);
assert.deepEqual((await client.info()).sidebar,panelState);
assert.equal((await client.info()).layout,'classic');
assert.equal(info.presets, true);
const wrong = localClient('wrong-session', transport);
await assert.rejects(wrong.presets(), /Open this editor/);
await assert.rejects(wrong.savePresets({}), /Open the editor/);
const library = new PresetLibrary({ link: client });
await library.load();
assert.equal(library.items.length, 0);
const entry = { name: 'Waist – Walk', settings: { ...bodyPresets[6].settings, rigGravity: .2875, rigTravel: 3.115, rigStiffness: 29.23 } };
await library.commit([entry]);
const doc = await client.presets();
assert.deepEqual(doc.presets, [entry]);
assert.equal(doc.revision, 1);
await assert.rejects(client.savePresets(doc), /another tab/);
for (const extra of [{ rigTravel: -1 }, { rigGravity: .3301 }, { rigGravity: false }, { brushSize: 10 }]) {
  await assert.rejects(client.savePresets({ ...doc, revision: 2,
    presets: [{ ...entry, settings: { ...entry.settings, ...extra } }] }), /Invalid physics presets/);
}
assert.deepEqual(await client.presets(), doc);
console.log('PASS  Shared preset storage, rejected stale writes and invalid values');
const wasm = new WebAssembly.Module(read(new URL('../../app/character.wasm', import.meta.url)));
const rig = await Rig.load(bytes, info.name, wasm);
new Regions(rig);
rig.partWeights('mesh:2', 'replace');
const state = snapshotProject(rig, {
  enabled: true, rate: '1', tool: 'paint', mode: 0, time: 0, tuning: false, grid: true,
  quality: 'auto', part: 'mesh:2', solo: false, bones: false, yaw: 0, pitch: 0, zoom: 1,
  camera: [0,0,0], compare: false, split: 50,
}, { batchTab: false, single: null, batch: { fps: 30, quality: 'auto', rows: [] } });
const archive = await packProject(bytes, state);
await assert.rejects(wrong.recovery('info'), /Open this editor/);
await assert.rejects(wrong.recovery('save', '', new Blob()), /Open the editor/);
assert.equal(await client.recovery('info'), null);
const copy = await client.recovery('save', '', archive);
assert(copy.at && copy.stamp);
await assert.rejects(client.recovery('save', '', archive), /changed/);
await assert.rejects(client.recovery('discard', 'wrong'), /changed/);
await assert.rejects(client.recovery('save', copy.stamp, archive.slice(0, -50)));
assert.deepEqual(await client.recovery('info'), copy);
const restored = await unpackProject(await client.recovery('read', copy.stamp));
assert.deepEqual(restored.project, state);
assert.deepEqual(restored.source, bytes);
assert.equal(await client.recovery('discard', copy.stamp), null);
assert.equal(await client.recovery('info'), null);
console.log('PASS  Local recovery authorisation, stale writes, incomplete replacement, restore and discard.');
const baked = await bakeGLB(rig, { motion: 'clip-1', fps: 30, loop: true });
const reply = await client.send(baked.blob, 30, baked.plan.closed);
assert.equal(reply.clip, 'Hop_Baked');
await assert.rejects(client.send(new Blob([bytes]), 30, true), /self-contained/);
