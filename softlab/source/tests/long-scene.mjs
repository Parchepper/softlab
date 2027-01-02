// SPDX-License-Identifier: GPL-3.0-or-later
// Companion to long-scene.py. Run on the real scene exported by Blender.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { localClient } from '../web/blender.js';
import { Rig } from '../web/rig.js';
import { Regions } from '../web/regions.js';
import { bakeGLB } from '../web/bake.js';

const { origin, key, wasm, frames } = JSON.parse(readFileSync(0, 'utf8'));
const client = localClient(key, (path, opts) =>
  fetch(origin + path, { ...opts, headers: { ...opts.headers, Origin: origin } }));
const rig = await Rig.load(await client.source(), 'timeline.glb', new WebAssembly.Module(readFileSync(wasm)));
const regions = new Regions(rig);
rig.mask.fill(.7);
regions.commitMask();
const { blob, plan } = await bakeGLB(rig, {
  motion: 'clip-0', fps: 30, loop: false, compression: 'compressed',
});
assert.equal(plan.samples, frames + 1);
assert.ok(plan.compressed);
await client.send(blob, 30, plan.closed, 0);
