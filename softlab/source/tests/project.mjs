import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { Rig } from '../web/rig.js';
import { Regions } from '../web/regions.js';
import { GLBWriter } from '../web/glb-writer.js';
import { bakeGLB } from '../web/bake.js';
import { motionSpec, trackFor } from '../web/blend-keys.js';
import { snapshotProject, packProject, unpackProject, restoreProject, projectName, intactProject } from '../web/project.js';
import { zipStored } from '../web/bake-zip.js';
import { previewRefresh } from '../web/project-refresh.js';

const read = name => Uint8Array.from(readFileSync(new URL('../' + name, import.meta.url))).buffer;
const wasm = new WebAssembly.Module(read('dist/character.wasm'));
const load = (bytes, name = 'Mica.glb') => Rig.load(bytes, name, wasm);
const src = read('web/Mica.glb');
const r = await load(src), regions = new Regions(r);
r.partWeights('mesh:2', 'replace');
regions.setParameters({ ...regions.current.parameters, brushSymmetry: true, brushFalloff: 82 }, 'abdomen');
r.changeMotion('clip-1');
const key = 'action:012345abcdef012345abcdef:7';
r.blenderLink = { key: 'never include this key', target: { clips: [null, { id: key }] } };
const curve = { id: motionSpec(r).id, enabled: true, interpolation: 'smooth', keys: [[0,0],[70,75],[198,0]] };
assert.equal(curve.id, key);
regions.blendTracks = [curve];
regions.bakeRecords = [{ id: key, recipe: '1234567890abcdef', fps: 30, loop: true,
  quality: 'compressed', result: 'private-receipt' }];
const view = { enabled: true, rate: '.5', tool: 'smooth', mode: 2, time: .35, tuning: true, grid: true,
  quality: 'full', part: 'mesh:2', solo: false, bones: true, yaw: .6, pitch: .2, zoom: 1.3,
  camera: [.1,.4,.7], compare: true, split: 42 };
const bake = { batchTab: true, single: { motion: 'clip-1', loop: true, fps: 30, compression: 'compressed' },
  batch: { fps: 24, quality: 'high', rows: [
    { checked: false, loop: false, mode: 'exact' }, { checked: true, loop: true, mode: '' },
  ] } };
const settings = snapshotProject(r, view, bake);
const file = await packProject(src, settings);
assert(await intactProject(file));
const multi = await packProject(new Blob([src, src, src, src]), settings);
assert(await intactProject(multi));
assert(!await intactProject(new Blob([multi.slice(0, -350), 'x', multi.slice(-349)])));
const opened = await unpackProject(file);
assert.deepEqual(opened.project, settings);
assert.deepEqual(new Uint8Array(opened.source), new Uint8Array(src));
assert(file.size < src.byteLength * 1.1);
assert(!/private-receipt|never include|action:|blenderLink|clipBindings/.test(JSON.stringify(settings)));
assert.equal(projectName('C:\\characters\\Mica.glb'), 'Mica.softlab');
const next = await load(opened.source, opened.project.setup.file);
const restored = restoreProject(next, opened.project);
assert.deepEqual(restored.current.values, regions.current.values);
assert.deepEqual(restored.current.parameters, regions.current.parameters);
assert.deepEqual(trackFor(next).keys, curve.keys);
assert.deepEqual(snapshotProject(next, view, bake), settings);
assert.equal(next.blenderLink, undefined);
const first = await bakeGLB(r, bake.single), second = await bakeGLB(next, bake.single);
assert.equal(first.plan.samples, second.plan.samples);
assert.equal(first.plan.shapes, second.plan.shapes);
assert(Buffer.from(await first.blob.arrayBuffer()).equals(Buffer.from(await second.blob.arrayBuffer())));
console.log('PASS  Project archives preserve paint, keyframes and byte-identical 30 fps bake. Scene link and receipts excluded.');

const buf = Buffer.from(await file.arrayBuffer());
for (const index of [0, 41, 65, buf.length - 300, buf.length - 100, buf.length - 1]) {
  const damaged = Buffer.from(buf); damaged[index] ^= 1;
  assert(!await intactProject(new Blob([damaged])));
  await assert.rejects(unpackProject(new Blob([damaged])));
}
await assert.rejects(unpackProject(file.slice(0, -1)));
await assert.rejects(unpackProject(new Blob([file, 'x'])));
const fake = (project, name = 'project.json') => zipStored([
  [name, new Blob([JSON.stringify(project)])], ['source.glb', new Blob([src])],
]);
await assert.rejects(unpackProject(await fake({ ...settings, version: 9 })), /version/);
await assert.rejects(unpackProject(await fake(settings, '../evil.json')));
await assert.rejects(unpackProject(await fake({ ...settings, view: { ...settings.view, time: -2 } })));
const bad = structuredClone(settings);
bad.setup.regions[0].data = 'bad weights';
const candidate = await load(src);
assert.throws(() => restoreProject(candidate, bad));
assert.deepEqual(snapshotProject(r, view, bake), settings);
console.log('PASS  Invalid paths, truncation, checksums, trailing data, version and malformed masks rejected.');

assert(previewRefresh(r, next, settings).same);
async function edit(fn) {
  const writer = new GLBWriter(src.slice(0));
  fn(writer.doc, writer.chunks[0]);
  return load(await writer.finish().arrayBuffer(), 'Mica-updated.glb');
}
const more = await edit(doc => {
  doc.animations.reverse();
  doc.animations.push({ ...structuredClone(doc.animations[0]), name: 'Extra' });
});
const update = previewRefresh(r, more, settings);
assert.deepEqual(update.added, ['Extra']);
assert.deepEqual(update.changed, []);
assert.equal(update.project.bake.single.motion, 'clip-0');
assert.deepEqual(update.project.bake.batch.rows[0], bake.batch.rows[1]);
const applied = restoreProject(more, update.project);
assert.deepEqual(applied.current.values, regions.current.values);
assert.deepEqual(trackFor(more, 'clip-0').keys, curve.keys);
assert.equal(trackFor(more, 'clip-1'), undefined);
assert.equal(more.motion, 'clip-0');
const reordered = await edit((doc, bytes) => {
  const a = doc.accessors[doc.meshes[0].primitives[0].attributes.POSITION];
  const v = doc.bufferViews[a.bufferView], start = (v.byteOffset || 0) + (a.byteOffset || 0);
  const p = new Uint8Array(bytes.buffer, bytes.byteOffset + start, 12);
  const q = new Uint8Array(bytes.buffer, bytes.byteOffset + start + (v.byteStride || 12), 12);
  const first = p.slice(); p.set(q); q.set(first);
});
assert.equal(reordered.n, r.n);
assert.throws(() => previewRefresh(r, reordered, settings), /vertex order/);
const skeleton = await edit(doc => { doc.skins[0].joints.reverse(); });
assert.throws(() => previewRefresh(r, skeleton, settings), /rig/);
const missing = await edit(doc => doc.animations.pop());
assert.throws(() => previewRefresh(r, missing, settings), /missing/);
assert.deepEqual(snapshotProject(r, view, bake), settings);
console.log('PASS  Added action, reordered clips, preserved weights, rejected vertex reordering, changed skin and missing clip.');
