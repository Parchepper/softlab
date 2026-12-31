import assert from 'node:assert/strict';
import { readFileSync as read } from 'node:fs';
import { Matrix4 } from 'three';
import { Rig } from '../web/rig.js';
import { Regions } from '../web/regions.js';
import { bodyPresets, promoPresets, presetBody } from '../web/presets.js';
import { classify, targets, proposePaint } from '../web/bone-paint.js';

assert.deepEqual([...targets.keys()], bodyPresets.map(p => p.name));
for (const [name, role, side] of [
  ['mixamorig1:LeftUpLeg', 'thigh', 1], ['mixamorigRightLeg', 'calf', -1],
  ['DEF-upper_arm.L.001', 'arm', 1], ['thigh_twist_01_r', 'thigh', -1],
  ['J_Bip_L_LowerLeg', 'calf', 1], ['CC_Base_R_Breast', 'breast', -1],
  ['mixamorig:LeftShoulder', 'shoulder', 1], ['LeftArm', 'arm', 1],
  ['lShldrBend', 'arm', 1], ['Bip01 R UpperArm', 'arm', -1],
  ['rThighBend', 'thigh', -1], ['LeftBreast_02', 'breast', 1],
  ['Glute.R', 'glute', -1], ['DEF-spine.003', 'spine', 0],
  ['Waist', 'waist', 0], ['Ribs', 'spine', 0], ['Cheek.L', 'cheek', 1],
  ['Clavicle_R', 'shoulder', -1], ['Spine2', 'spine', 0],
  ['Pelvis', 'hip', 0], ['RightPectoral', 'pec', -1],
  ['Bip001 L Thigh', 'thigh', 1], ['mixamorig1:LeftForeArm', '', 1],
  ['Armature', '', 0], ['Lamp', '', 0], ['Leg', '', 0],
]) {
  const meta = classify(name);
  assert.equal(meta.role, role, name);
  assert.equal(meta.side, side, name);
}
console.log('PASS  Bone names, sides, deform segments, twists and unrelated names');

// Reordered local joint lists, nonzero palette offsets, fractional blends,
// a zero-weight helper, a second skin on a garment and a static piece.
const names = ['hip', 'Thigh.L', 'Thigh.R', 'breast.R', 'breast.L', 'mystery'];
const skin = { boneInverses: names.map(() => new Matrix4()) };
function piece(name, begin, v, slot, localBones) {
  return { name, label: name, begin, v, slot, localBones, skin, mesh: { bindMatrix: new Matrix4() } };
}
const tiny = {
  n: 5, soloIndex: -1, bones: names.map(name => ({ name })),
  parts: [piece('Body', 0, 2, 0, [1,2,0,3,4]), piece('Body 2', 2, 1, 5, [5,2,1,0]),
    piece('Pants', 3, 1, 9, [1]), { name: 'Static', begin: 4, v: 1, skin: null }],
  joints: [0,1,2,0, 2,4,3,0, 5,7,6,0, 9,0,0,0, 10,0,0,0],
  weights: [.25,.25,.5,0, .25,.375,.375,0, .5,.25,.25,0, 1,0,0,0, 1,0,0,0],
};
assert.deepEqual([...proposePaint(tiny,'thigh').values], [.5,0,.5,0,0]);
assert.deepEqual([...proposePaint(tiny,'chest').values], [0,.75,0,0,0]);
assert.deepEqual([...proposePaint(tiny,'bone:5').values], [0,0,.5,0,0]);
assert.deepEqual([...proposePaint(tiny,'thigh','all').values], [.5,0,.5,1,0]);
assert.deepEqual([...proposePaint(tiny,'thigh','mesh:2').values], [0,0,0,1,0]);
tiny.soloIndex = 2;
assert.deepEqual([...proposePaint(tiny,'thigh').values], [0,0,0,1,0]);
assert.equal(proposePaint(tiny,'chest'),null);
tiny.soloIndex = 3;
assert.equal(proposePaint(tiny,'thigh','all'),null);
tiny.soloIndex = -1;
assert.equal(proposePaint(tiny,'glute'),null);
assert.equal(proposePaint(tiny,'cheek'),null);
assert.equal(proposePaint({...tiny, parts: [tiny.parts.at(-1)]},'thigh'),null);
console.log('PASS  Fractional weights across skin palettes, mesh targeting, Solo and missing matches');

const asset = name => read(new URL('../' + name, import.meta.url));
const rig = await Rig.load(Uint8Array.from(asset('web/Mica.glb')).buffer, 'Mica.glb',
  new WebAssembly.Module(asset('dist/character.wasm')));
const regions = new Regions(rig);
rig.partWeights('mesh:2', 'replace');
const other = regions.save().regions[0], weights = rig.weights.slice(), joints = rig.joints.slice();
regions.add();
const original = rig.mask.slice();
const proposals = new Map();
for (const key of ['arm','thigh','calf','shoulder','chest','pec','glute','abdomen','waist']) {
  const result = proposePaint(rig, key);
  assert.ok(result && result.count > 0 && result.count < rig.n / 3, key);
  assert.ok(result.values.every(n => n >= 0 && n <= 1));
  assert.deepEqual(rig.mask, original);
  proposals.set(key,result.values);
}
// The sleeves on this character are its only upper-arm surfaces.
assert.equal(proposals.get('arm').filter(v => v > .001).length, 1280);
for (const key of ['chest','abdomen','glute']) {
  proposals.get(key).forEach((v,i) => {
    if (v) assert.ok(rig.input[3*i+2] * (key==='glute' ? -1 : 1) > 0);
  });
}
assert.notDeepEqual(proposals.get('abdomen'),proposals.get('waist'));
for (const variant of promoPresets) {
  const key = targets.get(presetBody(variant));
  assert(proposals.has(key), variant.name);
  assert.deepEqual(proposePaint(rig, key).values, proposals.get(key));
}
assert.equal(new Set(promoPresets.map(p => targets.get(presetBody(p)))).size, 7);
console.log('PASS  All promo variants resolve to the expected body weights');
// Rotate, scale and offset the bind space together. The inferred front
// surface must follow the skeleton, even when it no longer faces global +Z.
const move = new Matrix4().makeRotationY(1.85).multiply(new Matrix4().makeScale(3,3,3));
move.setPosition(8, 5, -7);
const shifted = { ...rig, parts: rig.parts.map(part => !part.skin ? part : {
  ...part, mesh: { bindMatrix: move.clone().multiply(part.mesh.bindMatrix) },
  skin: { boneInverses: part.skin.boneInverses.map(b => b.clone().multiply(move.clone().invert())) }
}) };
for (const key of ['chest', 'waist', 'glute']) {
  const rotated = proposePaint(shifted, key).values;
  assert.ok(rotated.every((v,i) => Math.abs(v - proposals.get(key)[i]) < .00001));
}
rig.changeMotion('clip-0');
rig.poseAt(.82);
for (const [key,mask] of proposals) assert.deepEqual(proposePaint(rig,key).values,mask);
regions.record(original);
rig.mask.set(proposals.get('thigh'));
rig.updateWeights();
const revision = regions.current.paintRevision;
const after = rig.mask.slice();
assert.ok(regions.simulated > 0);
regions.history(false);
assert.ok(regions.current.paintRevision > revision);
assert.deepEqual(rig.mask,original);
regions.history(true);
assert.deepEqual(rig.mask,after);
const saved = regions.save();
regions.load(saved);
assert.deepEqual(rig.mask,after);
assert.deepEqual(saved.regions[0],other);
assert.deepEqual(rig.weights,weights);
assert.deepEqual(rig.joints,joints);
rig.dispose();
console.log('PASS  Bind-space estimates, animation independence, editable masks and setup round-trip');
