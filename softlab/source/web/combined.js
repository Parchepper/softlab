import { verifyShapeTracks } from './export-check.js';
// Multiple actions from one immutable rig. The single-clip Blender return
// protocol is deliberately separate from this downloadable game asset.
import { bakeGeometry, bakePlan, channel, exportLayers, extendExisting, unique, writeTakes } from './bake.js';
import { GLBWriter } from './glb-writer.js';
import { axesPerBlock } from './pca.js';
import { freezeSettings } from './bake-queue.js';
import { mergeExpressions } from './merge-expressions.js';
import { verifyBaked } from './bake-fit.js';
import { directBytes, samplePlan } from './bake-samples.js';

const MiB = 1024 ** 2;
const documents = new WeakMap();
const check = (ok, message) => { if (!ok) throw Error(message); };
const abort = signal => { if (signal?.aborted) throw new DOMException('Combined bake cancelled.', 'AbortError'); };
export const combinedDefaults = { cap: 64, error: 2 };

export function combinedName(file) {
  const stem = file.split(/[\\/]/).pop().replace(/\.glb$/i, '').normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '').replace(/[^a-zA-Z0-9_-]+/g, '-').slice(0, 96).replace(/^-+|-+$/g, '');
  return 'SoftLab-' + (stem || 'Character') + '-Combined.glb';
}

function sourceDocument(r) {
  if (!documents.has(r)) documents.set(r, new GLBWriter(r.source).doc);
  return documents.get(r);
}

// Include padded expression channels and the neutral tracks on original
// clips. Cap the *added* shapes. Never spend that cap on facial targets.
export function combinedEstimate(r, jobs, options = {}, geometry) {
  const { cap, error } = { ...combinedDefaults, ...options };
  check(Number.isInteger(cap) && cap >= 1 && cap <= 512, 'Choose 1–512 new shapes per mesh.');
  check([1,2,5].includes(error), 'Choose an available RMS error limit.');
  check(jobs.length > 0, 'Select at least one source animation.');
  // Every animation needs a complete weight vector for the union of
  // affected meshes, including zeros on meshes muted for that clip.
  if (r.regions.profiles.entries.size) {
    const union = new Map();
    for (const job of jobs)
      for (const layer of exportLayers(r, job.options.motion)) union.set(layer.color, layer);
    geometry = bakeGeometry(r, union.values());
  } else geometry ??= bakeGeometry(r);
  const doc = sourceDocument(r), indices = new Set(), fps = jobs[0].options.fps;
  const { expanded, nodes, affected, previous, old, active } = geometry;
  const plans = jobs.map(job => {
    const p = bakePlan(r, job.options, geometry);
    check(p.idx === job.index && p.idx >= 0 && !indices.has(p.idx) && doc.animations[p.idx] &&
      p.fps === fps, 'Choose distinct source animations at the same sample rate.');
    indices.add(p.idx);
    p.exact = job.options.compression === 'exact';
    p.originalCounts = previous;
    p.expressions = new Map();
    return p;
  });
  const samples = plans.reduce((n,p) => n + p.samples, 0);
  const exact = plans.reduce((n,p) => n + (p.exact ? p.shapes : 0), 0);
  const separate = plans.reduce((n,p) => n + p.shapes, 0);
  const minimum = plans.reduce((n,p) => n + shapeFloor(p), 0);
  let maxRows = Math.max(...plans.map(p => p.samples));
  let rows = samples * affected.size + doc.animations.length * affected.size;
  let existingValues = old * (samples + doc.animations.length);
  const selected = new Map(plans.map(p => [p.idx, p]));
  for (const [i, anim] of doc.animations.entries()) for (const c of anim.channels) {
    if (c.target.path !== 'weights' || !affected.has(c.target.node)) continue;
    const s = anim.samplers[c.sampler];
    const keys = doc.accessors[s.input].count;
    const stride = s.interpolation === 'CUBICSPLINE' ? 3 : 1;
    const count = keys * stride;
    rows += count - 1;
    existingValues += (count - 1) * previous.get(c.target.node);
    maxRows = Math.max(maxRows, count);
    const p = selected.get(i);
    if (p) {
      // Reserve space for the union of source expression and physics keys.
      const union = (p.samples + keys * (s.interpolation === 'STEP' ? 2 : 1)) * stride;
      rows += union - p.samples;
      existingValues += (union - p.samples) * previous.get(c.target.node);
      maxRows = Math.max(maxRows, union);
      p.expressions.set(c.target.node, s);
    }
  }
  // Independent limits for total expanded positions + normals, total
  // weight values, and the largest glTF accessor the editor can reopen.
  const limit = Math.min(cap, Math.floor(18000000 / expanded),
    Math.floor((12000000 - existingValues) / rows),
    Math.floor(6000000 / maxRows) - Math.max(...previous.values()));
  check(limit >= 1, 'The combined mesh or animation tracks exceed the memory budget. Select fewer clips or bake separate GLBs.');
  const flexible = plans.filter(p => !p.exact);
  check(exact <= limit && (!flexible.length || exact < limit),
    'Exact clips need ' + exact + ' new shapes per mesh. The available limit is ' + limit +
    '. Choose Auto or Compressed, raise the cap or use separate GLBs.');
  const fit = minimum > limit;
  check(!fit || limit - exact >= 2, 'Allow at least two new shapes for shared compression or choose separate GLBs.');
  const ceiling = Math.min(limit, separate);
  const estimate = { plans, flexible, geometry, active, fps, samples, cap, error, limit, exact, separate, fit, ceiling,
    meshStats: [...nodes.values()].map(node => ({ ...node, added: ceiling })),
    expanded: ceiling * expanded * 24, tracks: (old + ceiling * nodes.size) * (doc.animations.length + jobs.length),
    originalClips: doc.animations.length, old, maxValues: existingValues + rows * ceiling };
  // Show the sequential recording peak, rather than the sum of all clips.
  const passes = fit ? sharedPasses(estimate) : plans.map(p => [[p], p]);
  estimate.recording = passes.reduce((result,[clips,plan]) => {
    const q=samplePlan(plan);
    result.passes+=q.passes*clips.length;
    result.storage=Math.max(result.storage,q.storage);
    return result;
  }, {passes:0,storage:0});
  // Retain small, already cached takes only when a shared retry is possible.
  // This is an extra upper bound beyond the largest single sample buffer.
  estimate.retryBytes = !fit && separate>limit && (globalThis.navigator?.deviceMemory || 8)>2
    ? Math.min(24*MiB, plans.reduce((n,p) => n+(p.cached ? 12*active*p.frames + 4*old*p.samples +
        (r.regions.surfaceStats ? 4*Math.min(1000000,p.samples*r.parts.length) : 0) : 0),0))
    : 0;
  estimate.recording.storage+=estimate.retryBytes;
  return estimate;
}

// Uncompressed takes require the entire frame count. A compressed take
// always emits at least one target, including a neutral animation.
function shapeFloor(p) { return p.compressed ? 1 : p.shapes; }

function sharedPlan(estimate) {
  const { flexible, active, limit, exact, geometry } = estimate;
  let frames = 0;
  const ranges = flexible.map(p => {
    const start = frames;
    frames += p.frames;
    return { start, end: frames, tolerance: p.tolerance };
  });
  const budget = Math.min(192, limit - exact);
  let modes = Math.min(frames, Math.floor(budget * axesPerBlock / (axesPerBlock + 1)));
  const sketch = Math.min(modes * 2 + 8, Math.floor(192 * MiB / (12 * active)),
    Math.floor(18000000 / (frames * geometry.affected.size)));
  modes = Math.min(modes, sketch);
  check(modes > 0, 'Not enough memory for shared compression. Select fewer clips or use separate GLBs.');
  return { frames, active, samples: frames, modes, sketch, ranges, cached: active * frames * 12 <= directBytes,
    compressed: true, closed: false, affected: geometry.affected, originalCounts: geometry.previous,
    coverage: geometry.coverage };
}

// Fitting a shared compression basis across different enable switches can
// reintroduce a small displacement into a muted region. Partition by mask.
function sharedPasses(estimate) {
  const sets = new Map();
  for (const p of estimate.flexible) {
    if (!sets.has(p.maskKey)) sets.set(p.maskKey, []);
    sets.get(p.maskKey).push(p);
  }
  const passes = estimate.plans.filter(p => p.exact).map(p => [[p], p]);
  let remaining = estimate.limit - estimate.exact, count = sets.size;
  for (const group of sets.values()) {
    const budget = Math.floor(remaining / count--);
    check(budget >= 2, 'Raise the shape cap to keep different animation masks independent.');
    passes.push([group, sharedPlan({ ...estimate, flexible: group, limit: budget, exact: 0 })]);
    remaining -= budget;
  }
  return passes;
}

function namedClips(doc, takes) {
  // Godot reserves RESET and some punctuation in animation names. Keep
  // ordinary labels; distinguish takes even after replacing separators.
  const used = new Set(['RESET']);
  for (const [i, a] of doc.animations.entries()) {
    const label = (a.name || '').replace(/[\\/:,[\]\x00-\x1f]/g, '_').trim();
    a.name = unique(label || 'Animation_' + (i + 1), used);
  }
  for (const take of takes)
    take.animation.name = unique(doc.animations[take.plan.idx].name + '_Baked', used);
}

async function assemble(r, estimate, shared, options) {
  const { signal, onProgress = () => {}, returnTime = 0 } = options;
  const { plans, flexible, geometry, limit } = estimate;
  const writer = new GLBWriter(r.source), doc = writer.doc;
  const passes = shared
    ? sharedPasses(estimate)
    : plans.map(p => [[p], p]);
  const all = new Map();
  const widths = new Map(geometry.previous);
  let complete = 0, outstanding = plans.reduce((n,p) => n + shapeFloor(p), 0);
  for (const [clips, plan] of passes) {
    abort(signal);
    const label = plan.ranges ? 'Shared shapes' : clips[0].sourceName;
    const progress = (value, stage) =>
      onProgress(.92 * (complete + value * clips.length) / plans.length, label + ' · ' + stage);
    progress(0, 'Preparing');
    const takes = await writeTakes(r, writer, clips, plan, { signal, onProgress: progress, returnTime,
      verifyClothing:options.verifyClothing, recordings:options.recordings });
    if (!shared) outstanding -= shapeFloor(plan);
    for (const take of takes) all.set(take.plan.idx, take);
    for (const [id, track] of takes[0].tracks) {
      const added = track.width - track.old;
      check(widths.get(id) === track.offset, 'Unexpected mesh target order. Use separate GLBs.');
      // Once even the smallest remaining target ranges cannot fit, avoid
      // simulating those actions twice. Keep separate fits whenever possible.
      if (track.offset - track.old + added + (shared ? 0 : outstanding) > limit) {
        if (!shared) return null;
        throw Error('The shared shapes exceed the available target budget.');
      }
      widths.set(id, track.offset + added);
    }
    complete += takes.length;
  }
  const takes = plans.map(p => all.get(p.idx));
  namedClips(doc, takes);
  let worst = null;
  for (const take of takes) for (const mesh of take.plan.meshStats) {
    const error = mesh.error ?? 0;
    check(Number.isFinite(error), 'Unable to measure the compression error on ' + mesh.name + '.');
    if (!worst || error > worst.error)
      worst = { name: take.animation.name, mesh: mesh.name, error };
  }
  check(worst.error <= estimate.error / 100,
    worst.name + ' · ' + worst.mesh + ' reached ' + (worst.error * 100).toFixed(2) +
    '% RMS, over the ' + estimate.error + '% limit. Raise the shape cap, use High detail or export separate GLBs.');
  const meshStats = [...geometry.nodes.values()].map(m => ({ ...m, added: widths.get(m.id) - m.old }));
  const final = new Map(meshStats.map(m => [m.id, { old: m.old, width: widths.get(m.id) }]));
  onProgress(.93, 'Preserving the source animations');
  await extendExisting(r, writer, final);
  abort(signal);
  // A glTF weights channel targets the whole mesh. Emit a complete vector
  // on every key, even for unplayed ranges. Source motion samplers, skin,
  // textures and meshes stay in the same document and binary payload.
  for (const [number, take] of takes.entries()) {
    const { plan, input, animation, tracks, row } = take;
    for (const [id, track] of tracks) {
      const { old, width, offset, values } = track, full = widths.get(id);
      const out = new Float32Array(full * plan.samples);
      for (let k = 0; k < plan.samples; ++k) {
        const src = (row + (plan.closed && k === plan.frames ? 0 : k)) * width;
        if (old) out.set(values.subarray(src, src + old), k * full);
        out.set(values.subarray(src + old, src + width), k * full + offset);
      }
      const expr = plan.expressions.get(id);
      if (expr) {
        const merged = await mergeExpressions(r, expr, old, take.times, out, full);
        channel(animation, id, 'weights', writer.floats(merged.times), writer.floats(merged.values));
        animation.samplers.at(-1).interpolation = merged.interpolation;
      } else channel(animation, id, 'weights', input, writer.floats(out));
    }
    onProgress(.94 + .05 * (number + 1) / takes.length, 'Writing ' + animation.name);
    await new Promise(resolve => setTimeout(resolve, 0));
    abort(signal);
  }
  doc.animations = [...takes.map(t => t.animation), ...doc.animations];
  const trackCheck=verifyShapeTracks(doc,final);
  const blob = writer.finish();
  check(blob.size <= 384 * MiB, 'The combined file exceeds 384 MiB. Export separate GLBs.');
  const clips = takes.map(({plan, animation, tracks}) => ({
    ...(plan.contact && {contact:plan.contact}),
    ...(plan.sweep && {sweep:plan.sweep}),
    ...(plan.fabric && {fabric:plan.fabric}),
    index: plan.idx, name: animation.name, samples: plan.samples, closed: plan.closed, fps: plan.fps,
    duration: plan.duration, shared: shared && !plan.exact,
    meshes: plan.meshStats.map(m => ({ ...m, offset: tracks.get(m.id).offset })),
  }));
  const expanded = meshStats.reduce((n,m) => n + m.vertices * m.added * 24, 0);
  const count = meshStats.reduce((n,m) => n + m.added, 0);
  const fit=await verifyBaked(r,blob,doc,takes,meshStats,options);
  return { blob, trackCheck, filename: combinedName(r.fileName), clips, meshStats, worst, shared, expanded, fit,
    originalClips: estimate.originalClips, tracks: (estimate.old + count) * doc.animations.length };
}

export async function bakeCombined(r, jobs, options = {}) {
  abort(options.signal);
  const live = r.regions, motion = r.motion, time = options.returnTime ?? 0;
  const frozen = freezeSettings(live);
  let recordings;
  try {
    r.regions = frozen;
    frozen.compile();
    const estimate = combinedEstimate(r, jobs, options);
    let result = null;
    if (estimate.retryBytes) {
      recordings=new Map();
      recordings.remaining=estimate.retryBytes;
    }
    const run = {...options, recordings};
    if (!estimate.fit) result = await assemble(r, estimate, false, run);
    if (!result) {
      abort(options.signal);
      options.onProgress?.(0, 'Fitting the selected clips into one shape budget');
      result = await assemble(r, estimate, true, run);
    }
    abort(options.signal);
    options.onProgress?.(1, 'Ready');
    return result;
  } finally {
    recordings?.clear();
    r.regions = live;
    if (r.motion !== motion) r.changeMotion(motion);
    r.poseAt(time);
    live.compile();
    r.e.ch_reset();
    ++r.shapeVersion;
  }
}
