import assert from 'node:assert/strict';
import { resolveObjectURL } from 'node:buffer';
import { readFileSync as read } from 'node:fs';
import { setTimeout as delay } from 'node:timers/promises';
import { fileURLToPath } from 'node:url';
import { Worker as NodeWorker } from 'node:worker_threads';
import { build } from 'esbuild';
import { Rig } from '../web/rig.js';
import { GLBWriter } from '../web/glb-writer.js';
import { Regions } from '../web/regions.js';
import { motionSpec } from '../web/blend-keys.js';
import { PlaybackCache, tickTime } from '../web/playback-cache.js';
import { unpackProject, restoreProject } from '../web/project.js';
import { loopPlan, LoopBuild } from '../web/loop-cache.js';
import { WorkerPreview } from '../web/worker-preview.js';
import { bindPlayback } from '../web/playback.js';

// Exercise the release worker bundle, including Blob startup, structured
// cloning of the compiled module and real ArrayBuffer ownership transfers.
// Adapt only the Web Worker shell. The solver runs on a separate Node thread.
const { outputFiles } = await build({
  entryPoints: [fileURLToPath(new URL('../web/physics-worker.js', import.meta.url))],
  bundle: true, write: false, minify: true, legalComments: 'none', format: 'iife', target: 'es2020'
});
globalThis.SOFTLAB_WORKER = outputFiles[0].text;
const bridge = new URL('data:text/javascript,' + encodeURIComponent(`
  import { parentPort, workerData } from 'node:worker_threads';
  globalThis.self = globalThis;
  self.postMessage = (data, transfers) => parentPort.postMessage(data, transfers);
  const js = Buffer.from(await workerData.arrayBuffer()).toString('base64');
  await import('data:text/javascript;base64,' + js);
  parentPort.on('message', data => self.onmessage({data}));
`));
let rejectLayout = false;
const packets = [];
globalThis.Worker = class {
  constructor(url) {
    this.thread = new NodeWorker(bridge, {workerData: resolveObjectURL(url)});
    this.thread.on('message', data => this.onmessage?.({data}));
    this.thread.on('error', error => this.onerror?.({message: error.message, preventDefault() {}}));
  }
  postMessage(message, transfers) {
    if (rejectLayout && message.type === 'init') message.data.count++;
    if (message.type === 'step' || message.type === 'anchor') {
      assert.equal(message.pose, undefined);
      packets.push({tick: message.tick, capture: message.capture, palette: message.palette.length,
        morphs: message.morphs.map(m => [m.offset,m.values.length]), recycled: !!message.recycle});
    }
    this.thread.postMessage(message, transfers);
    for (const buffer of transfers) assert.equal(buffer.byteLength, 0);
  }
  terminate() { this.thread.terminate(); }
};

// Exercise the transport's error path, including the disabled/enabled state
// of Build and Release. Simulate a browser that blocks worker startup.
async function blockedBuild() {
  const saved = globalThis.Worker, warn = console.warn;
  const rig = await fixture(false,false);
  const controls = new Map();
  let launches = 0, notice;
  function element(id) {
    if (!controls.has(id)) controls.set(id, {
      dataset:{}, classList:{toggle(){}}, style:{setProperty(){}}, setAttribute(){}
    });
    return controls.get(id);
  }
  globalThis.document = {getElementById:element,addEventListener(){}};
  try {
    globalThis.Worker = class {
      constructor() { ++launches; throw Error('Blocked worker startup'); }
    };
    console.warn = () => {};
    element('enableRig').checked = true;
    element('solverMode').value = 'worker';
    element('collisionMode').value = 'single';
    element('cacheLimit').value = '16';
    const editor = {
      rig, regions:rig.regions, time:0, view:{finish(){}}, presets:{finishBlend(){}},
      showPhysics(){}, timeline:{position(){}}, notify(message){ notice = message; },
      setPlaying(on) { this.playing = on; transport.playing(on); }
    };
    const transport = bindPlayback(editor);
    transport.attach();
    element('buildLoop').onclick();
    for (let n=0;n<4 && !notice;n++) transport.pump();
    assert.match(notice,/Cache build stopped/);
    assert.equal(element('buildLoop').textContent,'Build loop cache');
    assert.equal(element('buildLoop').disabled,true);
    assert.match(transport.solverStatus,/Main thread/);
    transport.seek(10);
    for (let n=0;n<12 && transport.target!=null;n++) transport.pump();
    assert.equal(editor.time,10/120);
    assert.equal(launches,1,'Failed worker was immediately launched again');
    console.log('PASS  Blocked loop build releases pinned cache and keeps ordinary scrubbing on the main thread');
  } finally {
    rig.dispose();
    globalThis.Worker = saved;
    console.warn = warn;
    delete globalThis.document;
  }
}

const bytes = name => Uint8Array.from(read(new URL('../' + name, import.meta.url))).buffer;
const wasm = new WebAssembly.Module(bytes('dist/character.wasm'));
// Give one painted primitive a local-space morph. The hold also checks that
// an unchanged expression consumes no per-tick vertex traffic.
async function expressiveMica(src) {
  const out = new GLBWriter(src), {doc} = out;
  const node = doc.nodes.findIndex(n => n.mesh === 2);
  const prim = doc.meshes[2].primitives[0];
  const delta = new Float32Array(doc.accessors[prim.attributes.POSITION].count * 3);
  for (let i = 2; i < delta.length; i += 3) delta[i] = .014;
  prim.targets = [{POSITION: out.floats(delta,3)}];
  const clip = doc.animations[1];
  const sampler = clip.samplers.push({
    input: out.floats(Float32Array.of(0, .05, .10, .15, .20, .25)),
    output: out.floats(Float32Array.of(0, .65, .65, .25, 0, 1))
  }) - 1;
  clip.channels.push({sampler, target: {node,path:'weights'}});
  return out.finish().arrayBuffer();
}
async function fixture(cape, morph) {
  if (cape) {
    const {source, project} = await unpackProject(new Blob([bytes('web/Mica-Cape.softlab')]));
    const rig = await Rig.load(source, project.setup.file, wasm);
    restoreProject(rig, project);
    rig.changeMotion('clip-2');
    return rig;
  }
  const src = bytes('web/Mica.glb');
  const rig = await Rig.load(morph ? await expressiveMica(src) : src, 'Mica.glb', wasm);
  const layers = new Regions(rig);
  rig.partWeights('mesh:2', 'replace');
  rig.changeMotion('clip-1');
  layers.setParameters(layers.current.parameters, 'abdomen');
  layers.blendTracks = [{id: motionSpec(rig).id, enabled: true, interpolation: 'smooth',
    keys: [[0, 5], [12, 95], [24, 0]]}];
  return rig;
}

function capture(cache) {
  const r = cache.rig;
  const state = new Float32Array(cache.stateWords + r.e.ch_view_size());
  cache.transfer(state, false);
  if (state.length > cache.stateWords) cache.display(state, false);
  return {world: r.world.slice(), pose: r.pose.slice(), state,
    input: r.input.slice(), matrices: r.matrices.slice()};
}

await blockedBuild();
for (const name of ['Mica with animated blend', 'Mica Cape', 'Mica with morphs']) {
  const cape = name === 'Mica Cape', morph = name === 'Mica with morphs';
  const r = await fixture(cape, morph), c = new PlaybackCache(r);
  const expected = [];
  for (let i = 0; i <= 30; ++i) {
    c.move(i);
    expected.push(capture(c));
  }
  const check = () => {
    const actual = capture(c);
    for (const [field, wanted] of Object.entries(expected[c.cursor])) {
      const a = actual[field];
      assert.equal(a.length, wanted.length);
      const index = a.findIndex((v,i) => !Object.is(v,wanted[i]));
      assert.equal(index, -1, field + ' at tick ' + c.cursor + ', index ' + index);
    }
    assert(c.bytes <= c.limit);
  };
  const preview = mode => new WorkerPreview(c, mode, () => {});
  const time = () => tickTime(c.cursor, c.spec);
  let p;
  async function seek(goal, fallback = false) {
    const deadline = performance.now() + 15000;
    do {
      const shown = p.move(goal, goal, time());
      if (shown === undefined) c.move(goal);
      else if (shown === null) await delay(1);
      else assert.equal(shown, c.cursor);
      assert(fallback || !p.failure, p.status);
      assert(performance.now() < deadline, 'Seek stalled at ' + c.cursor + ' of ' + goal);
      check(); // Includes pending frames. Future input poses must stay invisible.
    } while (c.cursor !== goal);
  }
  try {
    c.clear();
    c.move(0);
    assert.equal(preview('auto').eligible, cape);
    assert.equal(preview('main').move(1, 1, time()), undefined);
    p = preview(cape ? 'auto' : 'worker');
    const start = c.metrics.steps, hits = c.metrics.displayHits;
    packets.length = 0;
    const host = r.e;
    let hostSkins = 0;
    r.e = {...host, ch_skin() { ++hostSkins; host.ch_skin(); }};
    try { await seek(23); } finally { r.e = host; }
    assert.equal(hostSkins, 0);
    assert(p.ready && p.bytes > 0);
    assert(packets.length >= 23 && packets.every(m => m.palette === r.matrices.length));
    assert(packets.some(m => m.recycled));
    if (morph) {
      const part = r.parts[2];
      assert.deepEqual(packets.find(m => m.tick === 3).morphs, [[3*part.begin, 3*part.v]]);
      assert.deepEqual(packets.find(m => m.tick === 9).morphs, []);
    } else assert(packets.every(m => !m.morphs.length));
    assert.equal(c.metrics.steps - start, 23);
    await seek(4);
    await seek(19);
    assert.equal(c.metrics.steps - start, 23);
    if (cape) assert.equal(c.metrics.displayHits - hits, 2);
    p.dispose();

    // Build off-screen. A pause after the first captured sample must not
    // disturb the displayed cursor, even when resuming from a sparse cache.
    for(const slots of [5,32]) {
      packets.length=0;
      c.setLimit((slots+.25)*c.frameBytes/1024**2);
      c.move(2);
      const plan=loopPlan(c.spec,5,30,30,c.slots);
      c.setLoop(plan);
      const deadline=performance.now()+12000;
      for(let attempt=0;attempt<2;++attempt) {
        p=preview('auto');
        const job=new LoopBuild(c,p,plan);
        while(!job.pump(time())) {
          assert.equal(c.cursor,2);
          check();
          if(!attempt && c.grid.size)break;
          assert(performance.now()<deadline,'Build timeout');
          await delay(1);
        }
        p.dispose();
      }
      assert(plan.ready);
      const skipped=packets.filter(m=>m.capture==='skip');
      assert(skipped.length && skipped.every(m=>!m.recycled));
      if(slots===32)assert(packets.some(m=>m.capture==='save' && m.recycled));
      assert.equal(c.grid.size,plan.keys.size);
      check();
      const before=c.metrics.steps;
      for(const tick of [...plan.ticks,...plan.ticks.slice().reverse()]) {
        c.move(tick);
        check();
      }
      assert.equal(c.metrics.steps,before);
      c.move(11);check();
      c.setLoop(null);
      assert(c.bytes<=c.limit);
      c.move(28);check();
    }
    console.log('PASS  Paused build, resume, pinned poses, reverse, manual seek and release, '+name);

    // Resume from a live, uncached pose. Reverse the seek with jobs in
    // flight, then go forward again without applying any discarded frames.
    c.setLimit(0);
    c.move(6);
    p = preview('worker');
    await seek(17);
    assert.equal(p.move(30, 30, time()), null);
    assert(p.inflight > 0);
    await seek(3);
    await seek(20);
    assert.equal(c.bytes, 0);
    p.dispose();

    // An old drag target or look-ahead can outlive the previous clip.
    // Match synchronous clamping and never reserve ticks beyond the end.
    c.setLimit(1.25*c.frameBytes/1024**2);
    const end=c.spec.ticks;
    c.move(end-1);
    p=preview('worker');
    const deadline=performance.now()+12000;
    do {
      const result=p.move(end+12,end+24,time());
      assert(p.sent<=end && c.cursor<=end && c.bytes<=c.limit);
      if(result===undefined)c.move(end+12);
      if(result===null)await delay(1);
      assert(!p.failure && performance.now()<deadline);
    } while(c.cursor!==end);
    p.dispose();
    c.setLimit(0);
    c.move(20);

    // Force an asynchronous protocol rejection and verify that the host
    // can immediately finish the same seek and continue synchronously.
    rejectLayout = true;
    p = preview('worker');
    const warn = console.warn;
    let reason;
    try {
      console.warn = (...args) => { reason = args.join(' '); };
      await seek(26, true);
    } finally {
      console.warn = warn;
      rejectLayout = false;
    }
    assert.match(reason, /layout differs/i);
    assert(p.failure && !p.worker && !p.eligible);
    await seek(28, true);
    console.log('PASS  Worker skinning, cache reuse, reversed seek and fallback, ' + name);
  } finally {
    p?.dispose();
    r.dispose();
  }
}
