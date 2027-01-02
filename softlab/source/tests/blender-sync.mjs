// Run with Node after building WASM. Validate the actual browser handoff without a DOM.
import assert from 'node:assert/strict';
import {readFileSync as read} from 'node:fs';
import {Rig} from '../web/rig.js';
import {Regions} from '../web/regions.js';
import {bindRegionSync, regionPayload, regionLimit} from '../web/sync.js';
import {localClient} from '../web/blender.js';

const asset = name => read(new URL('../' + name, import.meta.url));
const rig = await Rig.load(Uint8Array.from(asset('web/Mica.glb')).buffer, 'Mica.glb',
    new WebAssembly.Module(asset('dist/character.wasm')));
const l = new Regions(rig);
rig.mask.fill(.45); l.commitMask();
l.add(); rig.mask.fill(.12); l.commitMask();
const first = l.linkedUpdate(1, true);
assert.deepEqual(first.doc, l.linkedDocument(1, true));
l.rename('Rename');
const second = l.linkedUpdate(2, true, first.state);
assert(second.doc.setup.regions.every(row=>row.reuse && !row.data));
assert(regionPayload(second.doc).length < regionPayload(first.doc).length / 20);
assert.deepEqual(l.save().regions.map(a=>a.data),first.doc.setup.regions.map(a=>a.data));
rig.mask.fill(.75); l.commitMask();
const third = l.linkedUpdate(3, true, second.state);
assert(third.doc.setup.regions[0].reuse && third.doc.setup.regions[1].data);
l.select(0); l.remove();
const fourth = l.linkedUpdate(4, true, third.state);
assert(fourth.doc.setup.regions[0].data); // Different order cannot reuse the previous mask.
l.pins = new Float32Array(rig.n).fill(.25);
const fifth = l.linkedUpdate(5, true, fourth.state);
assert(fifth.doc.setup.clothingPins.data);
assert(l.linkedUpdate(6, true, fifth.state).doc.setup.clothingPins.reuse);
l.pins = l.pins.slice(); l.pins[1] = .75;
assert(l.linkedUpdate(6, true, fifth.state).doc.setup.clothingPins.data);
l.pins = null;
assert(!l.linkedUpdate(6, true, fifth.state).doc.setup.clothingPins);
assert(17 * 4 * Math.ceil(4000000/3) < regionLimit);
assert.throws(()=>regionPayload({name:'ééé'},15), /96 MiB/);
assert.equal(regionPayload({name:'ééé'},17), '{"name":"ééé"}');

const controls = new Map();
globalThis.document = {addEventListener(){},removeEventListener(){},getElementById(id){
  if(!controls.has(id))controls.set(id,{checked:true,classList:{toggle(){}}});
  return controls.get(id);
}};
globalThis.window = document;
const payloads = [];
const link = localClient('abc', async (path,opts)=>{
  const doc=JSON.parse(opts.body);payloads.push(doc);
  assert.equal(path,'/regions');
  if(payloads.length===2) return Response.json({full:true});
  if(payloads.length===4) return Response.json({error:'Another tab synced changes.'},{status:409});
  return Response.json({revision:doc.revision,maskPatches:1});
});
bindRegionSync({regions:l},link,{revision:0},{});
l.rename('First');await link.sync.flush();
l.rename('Second');await link.sync.flush();
assert.deepEqual(payloads.map(x=>x.revision),[1,2,2]);
assert(payloads[1].setup.regions[0].reuse && payloads[2].setup.regions[0].data);
l.rename('Third');await link.sync.flush();
assert.equal(payloads.length,4);
assert.match(controls.get('syncStatus').textContent,/Another tab/);
assert.equal(await link.sync.settle(10),false);
link.sync.dispose();

// Replacing a dense rig while a previous upload is in flight must wait for
// both the new edit and Blender's acknowledgement of its revision.
let release;
const slow = new Promise(resolve => { release = resolve; });
const sent = [];
const helper = {
  async saveRegions(doc) {
    sent.push(doc.setup.regions[0].name);
    if (sent.length === 1) await slow;
    return {revision:doc.revision,maskPatches:1};
  },
};
bindRegionSync({regions:l},helper,{revision:0},{});
l.rename('Before');
const initial = helper.sync.flush();
l.rename('During upload');
const switching = helper.sync.settle(1200);
assert.equal(await helper.sync.settle(1), false);
release();
await initial;
assert.deepEqual(sent,['Before','During upload']);
assert(helper.sync.pending());
helper.sync.check({sync:{revision:1}});
assert(helper.sync.pending());
helper.sync.check({sync:{revision:2}});
assert(await switching);
assert(!helper.sync.pending());
helper.sync.check({sync:{revision:2,error:'Mesh changed'}});
assert.equal(await helper.sync.settle(5),false);
helper.sync.dispose();
console.log('PASS  Character changes wait for queued edits and Blender acknowledgements');
for (const initial of [true, false]) {
  let posts = 0;
  const offline = {async saveRegions() { ++posts; }};
  bindRegionSync({regions:l}, offline, {revision:0}, {detached:initial});
  if (!initial) offline.sync.check({sync:{revision:4}});
  assert(!offline.sync.pending());
  l.rename(initial ? 'Local only' : 'Stale tab');
  assert(offline.sync.pending());
  assert.equal(await offline.sync.settle(),false);
  assert.equal(posts,0);
  assert.match(controls.get('syncStatus').textContent,/Save project/);
  assert(controls.get('syncNow').hidden);
  offline.sync.dispose();
}
console.log('PASS  Detached and stale tabs protect local edits without sending them');
let attempts = 0;
const during = {async saveRegions(doc) {
  if (++attempts === 1) return {revision:doc.revision,maskPatches:1};
  assert.equal(doc.baseRevision,1);
  during.sync.check({detached:true});
  return {full:true};
}};
bindRegionSync({regions:l},during,{revision:0},{});
l.rename('Connected');
await during.sync.flush();
during.sync.check({sync:{revision:1}});
l.rename('Detached during patch');
await during.sync.flush();
assert.equal(attempts,2);
assert(!await during.sync.settle());
during.sync.dispose();
rig.dispose();
console.log('PASS  Blender mask deltas, pins, UTF-8 size preflight, stale writers and full retry');

