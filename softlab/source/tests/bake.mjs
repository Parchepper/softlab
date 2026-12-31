import assert from 'node:assert/strict';
import { readFileSync as read } from 'node:fs';
import { Rig } from '../web/rig.js';
import { Regions } from '../web/regions.js';
import { bakeGLB, bakePlan, isPeriodic } from '../web/bake.js';
import { GLBWriter } from '../web/glb-writer.js';

const source = (path) => read(new URL('../' + path, import.meta.url));
const wasm = new WebAssembly.Module(source('dist/character.wasm'));
const load = (buffer) => Rig.load(buffer, 'Mica.glb', wasm);
const original = Uint8Array.from(source('web/Mica.glb')).buffer;
const r = await load(original);
const layers = new Regions(r);
const opts = { motion: 'clip-1', fps: 30, loop: true };
assert.throws(() => bakePlan(r, opts), /Paint a region/);
r.partWeights('mesh:2', 'replace');
layers.add();
r.partWeights('mesh:7', 'replace');
layers.setParameters({ ...layers.current.parameters, rigStiffness: 18, rigDamping: 50, rigGravity: 1.3 });
assert.throws(() => bakePlan(r, { ...opts, fps: 48 }), /sample rate/);
assert.equal(isPeriodic(r.clips[1]), true);
r.changeMotion('clip-0');
r.poseAt(0.2);
const saved = r.pose.slice(),
  selected = r.strength.slice();
const cancel = new AbortController();
await assert.rejects(
  bakeGLB(r, { ...opts, signal: cancel.signal, returnTime: 0.2, onProgress: () => cancel.abort() }),
  { name: 'AbortError' },
);
assert.equal(r.motion, 'clip-0');
assert.deepEqual(r.pose, saved);
assert.deepEqual(r.strength, selected);
const { blob, plan, clipName } = await bakeGLB(r, { ...opts, returnTime: 0.2 });
assert.equal(clipName, 'Hop_Baked');
assert.equal(plan.affected.size, 2);
assert.deepEqual(r.pose, saved);
assert.deepEqual(r.strength, selected);
const bytes = await blob.arrayBuffer();
const writer = new GLBWriter(bytes),
  initial = new GLBWriter(original);
assert.deepEqual(writer.chunks[0].subarray(0, initial.size), initial.chunks[0]);
assert.deepEqual(writer.doc.skins, initial.doc.skins);
assert.deepEqual(writer.doc.materials, initial.doc.materials);
const x = await load(bytes);
assert.equal(x.bones.length, r.bones.length);
assert.deepEqual(
  x.clips.map((c) => c.name),
  ['Hop_Baked', 'Wave', 'Hop'],
);
assert.ok(isPeriodic(x.clips[0]));
for (const a of writer.doc.animations) {
  const tracks = a.channels.filter((c) => c.target.path === 'weights');
  assert.equal(tracks.length, 2);
  for (const c of tracks) {
    const s = a.samplers[c.sampler],
      values = await x.sourceAccessor(s.output);
    if (a.name === clipName) {
      assert.equal(values.count, plan.shapes * (plan.intervals + 1));
      assert.equal(values.getX(0), 1);
      assert.equal(values.getX(plan.intervals * plan.shapes), 1);
    } else {
      assert.equal(values.count, plan.shapes);
      assert.ok(
        values.array.every((v) => v === 0),
        'other clips restore neutral shapes',
      );
    }
  }
}

// Independently step the live solver, including loop warmup. Compare all
// positions after loading and skinning the GLB at each stored sample.
async function compare(baked, plan, motion) {
  baked.changeMotion('clip-0');
  r.changeMotion(motion);
  const warm = plan.closed ? Math.min(480, Math.max(plan.ticks * 2, 150)) : 0;
  const at = (i) => ((((i % plan.ticks) + plan.ticks) % plan.ticks) * plan.duration) / plan.ticks;
  r.poseAt(at(-warm));
  r.e.ch_reset();
  if (plan.kick) r.e.ch_kick(1.12, 3.38, 0.45);
  let samples = 0,
    peak = 0,
    error = 0;
  for (let i = -warm; i < plan.ticks; i++) {
    if (i > -warm) {
      r.poseAt(at(i));
      r.e.ch_advance(1);
    }
    if (i !== Math.round((samples * plan.ticks) / plan.intervals)) continue;
    baked.poseAt(at(i));
    for (let j = 0; j < r.world.length; j++) {
      const delta = Math.abs(baked.pose[j] - r.world[j]);
      error = Math.max(error, delta);
      peak = Math.max(peak, Math.abs(baked.pose[j] - r.pose[j]));
    }
    samples++;
  }
  assert.equal(samples, plan.intervals);
  assert.ok(error < 0.00001, motion + ' round-trip error ' + error);
  assert.ok(peak > 0.0001, motion + ' should deform the selected vertices');
}
await compare(x, plan, opts.motion);
r.poseAt(0.51);
x.changeMotion('clip-2');
x.poseAt(0.51);
assert.deepEqual(x.pose, r.pose, 'source animation is unchanged');
layers.enable(1, false);
assert.throws(() => bakePlan(r, { ...opts, motion: 'nudge' }), /enabled region/);
layers.select(0);
for (const motion of ['nudge', 'sway', 'rest']) {
  const result = await bakeGLB(r, { motion, fps: 10, loop: true });
  assert.equal(result.plan.affected.size, 1, 'disabled mesh is skipped');
  assert.equal(result.plan.closed, motion === 'sway');
  const rig = await load(await result.blob.arrayBuffer());
  assert.equal(rig.parts[7].morphs?.length ?? 0, 0);
  await compare(rig, result.plan, motion === 'nudge' ? 'rest' : motion);
}

// An input with existing, animated morphs must retain its original curves
// after adding more targets. Reuse the previous result as a fixture.
new Regions(x);
x.partWeights('mesh:2', 'replace');
const again = await bakeGLB(x, { motion: 'clip-2', fps: 5, loop: true });
assert.equal(again.clipName, 'Hop_Baked_2');
const y = await load(await again.blob.arrayBuffer());
x.changeMotion('clip-0');
y.changeMotion('clip-1');
for (const t of [0, 0.07, 0.45, 1.41]) {
  x.poseAt(t);
  y.poseAt(t);
  assert.deepEqual(y.pose, x.pose, 'existing morph animation is unchanged');
}
assert.deepEqual(new Uint8Array(original), Uint8Array.from(source('web/Mica.glb')));
console.log(
  'Baked GLB passed. Multi-region skinning, loop, reset, muted areas, built-in motions, cancellation and existing morphs.',
);
