// Used by batch-scene.py with Blender's real local session.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { localClient } from '../web/blender.js';
import { Rig } from '../web/rig.js';
import { Regions } from '../web/regions.js';
import { trackFor } from '../web/blend-keys.js';
import { prepareSurface, settingsFor } from '../web/surface.js';
import { inspectClips, makeJob, runBatch, statusOf } from '../web/bake-queue.js';

const { origin, key, wasm, restore } = JSON.parse(readFileSync(0, 'utf8'));
const link = localClient(key, (path, opts) =>
  fetch(origin + path, { ...opts, headers: { ...opts.headers, Origin: origin } }));
const contact={mode:'correct',clearance:3.5,limit:18,
  fabric:{mode:'off',gap:4,passes:2,limit:14,detail:'balanced',self:true,between:true,adaptive:false}};
const file = await link.info();
const bytes = await link.source();
const rig = await Rig.load(bytes, file.name, new WebAssembly.Module(readFileSync(wasm)));
rig.blenderLink = Object.assign(link, { target: file.target, receipts: file.receipts });
const layers = new Regions(rig);
const list = () => inspectClips(rig, true);
const saved = await link.regions();
assert(!saved.warning, saved.warning);
if (restore) {
  layers.loadLinked(saved);
  assert.equal(layers.surface.strength,80);
  assert.deepEqual(layers.surface.contact,contact);
  assert(layers.surfaceStats.total>0);
  assert.equal(layers.surfaceStats.total,layers.surfaceStats.requested);
  assert(rig.parts[layers.surfaceStats.roles.indexOf('garment')].name.includes('Renamed'));
  assert.equal(layers.frameRate,25);
  const analysis = list();
  for (const [name, val] of [['Hop',23],['Wave',71]]) {
    const clip = analysis.clips.find(c => c.label === 'New ' + name);
    assert(clip?.id.startsWith('action:'), name);
    rig.changeMotion(clip.motion);
    assert.equal(layers.current.parameters.rigDamping,name==='Hop' ? 69 : 22);
    assert.equal(clip.overridden,name==='Hop');
    assert.equal(trackFor(rig, clip.motion).keys[0][1], val);
    const job = makeJob(rig, analysis, clip, 30, 'compressed', false);
    const status = statusOf(clip, job, clip.previous, null, link);
    console.log(restore, name, layers.surface.parts, status);
    assert.equal(status, restore === 'reordered' ? 'Needs rebake' : 'Current');
  }
  const duplicate = analysis.clips.find(c => c.label === 'Copy');
  assert(duplicate && !trackFor(rig, duplicate.motion) && !duplicate.previous && !duplicate.overridden);
  console.log('PASS  Stable keys and batch history after Blender rename, copy, save and reopen');
} else {
  const doc = JSON.parse(new TextDecoder().decode(new Uint8Array(bytes,20,new DataView(bytes).getUint32(12,true))));
  for (const part of rig.parts)
    if (doc.nodes[part.nodeIndex].name === 'Belly') rig.mask.fill(.8, part.begin, part.begin + part.v);
  layers.commitMask();
  const roles=rig.parts.map(p=>({Belly:'body','Test vest':'garment'})[doc.nodes[p.nodeIndex].name] || 'ignore');
  layers.setSurface(prepareSurface(rig,settingsFor(rig,roles,20,80,true,contact)));
  assert(rig.e.ch_contact_info(2)>0);
  layers.setParameters(layers.current.parameters, 'abdomen');
  const source = list().clips.filter(c => ['Hop','Wave'].includes(c.label));
  assert.equal(source.length, 2);
  rig.changeMotion(source.find(c=>c.label==='Hop').motion);
  layers.override('on');
  layers.setParameters({...layers.current.parameters,rigDamping:69});
  layers.setFrameRate(25);
  layers.blendTracks = source.map(c => ({ id:c.id, enabled:true, interpolation:'linear',
    keys:[[0,c.label === 'Hop' ? 23 : 71], [90,85]] }));
  const analysis = list();
  const jobs = source.map(c => makeJob(rig, analysis, analysis.clips[c.index], 30, 'compressed', false));
  const stats = await runBatch(rig, jobs, { send:true,
    event: e => { if (e.type === 'failed') console.error(e.message); } });
  assert.deepEqual(stats,{done:2,failed:0,stopped:0});
  await link.saveRegions(layers.linkedDocument(saved.revision + 1, true));
  const info = await link.info();
  assert(jobs.every(j => info.receipts[j.index] === link.receipts[j.index]));
  console.log('PASS  Both clips and settings delivered to Blender');
  console.log('PASS  Animation overrides and frame rate staged on the original rig');
}
