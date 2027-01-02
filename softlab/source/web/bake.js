import { mergeExpressions } from './merge-expressions.js';
import { verifyShapeTracks } from './export-check.js';
import { driveBlend, pairFor } from './preset-pairs.js';
import { verifyBaked,captureClearance } from './bake-fit.js';
import { motionSpec, trackFor, valueAt } from './blend-keys.js';
import { residuals, includeFollowers, correcting, clothActive, sweepActive, contactReport, fabricActive, fabricCorrecting, fabricReport, skinActive } from './surface.js';
import { Matrix4, Quaternion, Vector3 } from 'three';
import { MotionBasis, axesPerBlock } from './pca.js';
import { directBytes, samplePlan, SampleChunks } from './bake-samples.js';
import { GLBWriter, shapeWriter } from './glb-writer.js';

const copy = (x) => JSON.parse(JSON.stringify(x));
const TAU = Math.PI * 2;
const frameSeconds = 1 / 120;
const check = (ok, msg) => {
  if (!ok) throw Error(msg);
};
const pause = () => new Promise((resolve) => setTimeout(resolve, 0));

export function isPeriodic(clip) {
  return !!clip?.duration && loopIssue(clip) === null;
}

export function loopIssue(clip) {
  for (const track of clip.tracks) {
    const cubic = track.createInterpolant?.isInterpolantFactoryMethodGLTFCubicSpline;
    const width = track.getValueSize() / (cubic ? 3 : 1),
      values = track.values;
    const first = cubic ? width : 0,
      last = values.length - width - first;
    const flip =
      track.name.endsWith('.quaternion') &&
      values[first] * values[last] +
        values[first + 1] * values[last + 1] +
        values[first + 2] * values[last + 2] +
        values[first + 3] * values[last + 3] <
        0
        ? -1
        : 1;
    for (let i = 0; i < width; i++)
      if (Math.abs(values[first + i] - flip * values[last + i]) > 0.0001) return track.name || 'pose';
  }
  return null;
}

// Resolve the export dialog's motion, which may differ from the preview.
export function bakeBlend(r, motion) {
  const track = trackFor(r, motion);
  const blendTrack = track?.enabled && r.regions.forMotion(motion).some(l => l.enabled && l.count && pairFor(l)) ? track : null;
  const matchedEnds = !blendTrack || valueAt(track, 0) === valueAt(track, motionSpec(r, motion).ticks);
  return { blendTrack, matchedEnds };
}

// Generate coverage from the requested animation, even when a different
// clip is visible. The solver writes offsets for active vertices only.
export function bakeGeometry(r, layers) {
  let coverage;
  if (layers) {
    coverage = new Uint8Array(r.n);
    for (const { values } of layers)
      for (let i = 0; i < r.n; ++i) if (values[i] > .001) coverage[i] = 1;
  }
  coverage = includeFollowers(r,coverage);
  const weights = coverage || r.strength;
  const affected = new Set();
  let active = 0;
  for (const p of r.parts) {
    for (let k = p.begin; k < p.begin + p.v; k++)
      if (weights[k] > 0.001) {
        affected.add(p.nodeIndex);
        active++;
      }
  }
  check(affected.size && !affected.has(undefined), 'Could not map a selected part to a GLB node.');
  let expanded = 0;
  const previous = new Map(), nodes = new Map();
  for (const part of r.parts)
    if (affected.has(part.nodeIndex)) {
      expanded += part.v;
      previous.set(part.nodeIndex, part.mesh.morphTargetInfluences?.length || 0);
      const id = part.nodeIndex;
      if (!nodes.has(id)) nodes.set(id, { id, name: part.name || 'Mesh ' + id, vertices: 0, old: previous.get(id) });
      nodes.get(id).vertices += part.v;
    }
  const old = [...previous.values()].reduce((a, b) => a + b, 0);
  return { affected, active, expanded, previous, nodes, old, coverage };
}

export function exportLayers(r, motion) {
  const layers = r.regions.forMotion(motion);
  const active = layers.filter(layer => layer.enabled && layer.count);
  // An intentionally muted animation can still be exported. Its targets
  // are neutral and clear the previous animation's shape weights.
  if (!active.length && motion?.startsWith('clip-') && r.regions.profiles.entries.size)
    return layers.filter(layer => layer.count);
  return active;
}

// The source buffer is immutable. Index its expression channels once, even
// when the batch dialog replans dozens of takes after changing the sample rate.
const expressionIndex = new WeakMap();
function expressionBudget(r, previous, idx, samples, linearReturn) {
  let index = expressionIndex.get(r.source);
  if (!index) {
    const { doc } = new GLBWriter(r.source);
    const largest = new Map();
    const clips = doc.animations.map(animation => {
      const nodes = new Map();
      for (const c of animation.channels) {
        if (c.target.path !== 'weights') continue;
        const id = c.target.node, sampler = animation.samplers[c.sampler];
        const keys = doc.accessors[sampler.input].count;
        const stride = sampler.interpolation === 'CUBICSPLINE' ? 3 : 1;
        largest.set(id, Math.max(largest.get(id) || 0, keys * stride));
        nodes.set(id, { sampler, keys, stride });
      }
      return nodes;
    });
    expressionIndex.set(r.source, index = { clips, largest });
  }
  // Every original animation also gains neutral weight columns. Limit each
  // output accessor to the same six million values that the editor can open.
  let cap = Infinity;
  const expressions = new Map();
  for (const [id, old] of previous) {
    if (!old) continue;
    let rows = index.largest.get(id) || 1;
    const entry = index.clips[idx]?.get(id);
    if (entry && !linearReturn) {
      const { sampler, keys, stride } = entry;
      expressions.set(id, sampler);
      rows = Math.max(rows, (samples + keys * (sampler.interpolation === 'STEP' ? 2 : 1)) * stride);
    }
    cap = Math.min(cap, Math.floor(6000000 / rows) - old);
  }
  check(cap > 0, 'The source expression tracks are too large to add physics. Trim or simplify the source animation and resend.');
  return { cap, expressions };
}

export function bakePlan(r, { motion, fps, loop, compression = 'auto', linearReturn = false }, geometry) {
  const layers = exportLayers(r, motion);
  const surface=r.regions.clothingFor(motion);
  const profile={surface,surfaceStats:r.regions.surfaceStats};
  check(layers.length || fabricCorrecting(profile) || correcting(profile) || clothActive(profile) || surface?.muted || r.regions.garments.size,
    'Paint a region, bind loose fabric or enable collision correction before baking.');
  check([5, 10, 15, 24, 30, 60].includes(fps), 'Choose an available sample rate.');
  const idx = /^clip-\d+$/.test(motion) ? Number(motion.slice(5)) : -1;
  const clip = r.clips[idx];
  const sway = motion === 'sway',
    kick = motion === 'nudge';
  check(clip || sway || kick || motion === 'rest', 'Choose a motion to bake.');
  if (kick)
    check(r.totalSelected && r.regions.forMotion(motion)[r.regions.index].enabled, 'Select a painted, enabled region for Nudge.');
  const duration = clip ? clip.duration : sway ? TAU / 4.2 : 2;
  check(Number.isFinite(duration) && duration >= frameSeconds, 'Choose a clip with a nonzero duration.');
  const { blendTrack, matchedEnds } = bakeBlend(r, motion);
  const closed = !!loop && matchedEnds && (sway || isPeriodic(clip));
  check(['auto', 'compressed', 'high', 'exact'].includes(compression), 'Choose a blend shape mode.');
  check(duration <= 3600, 'For clips over an hour, send a shorter Timeline range.');
  const ticks = Math.round(duration * 120);
  const { affected, active, expanded, previous, nodes, old, coverage } = geometry ||
    bakeGeometry(r, r.regions.profiles.entries.size ? layers : null);
  const cloth=fabricCorrecting(profile) || skinActive(profile) || clothActive(profile) || (correcting(profile) && sweepActive(profile));
  const fixedIntervals=Math.min(ticks,Math.max(1,Math.ceil(duration*fps-Math.max(.0001,duration*fps*1e-7))));
  const fullIntervals = cloth ? fixedIntervals : Math.min(ticks, Math.max(1, Math.round(duration * fps)));
  const full = fullIntervals + (closed ? 0 : 1);
  const budgetForMotion = old ? expressionBudget(r, previous, idx, fixedIntervals + 1, linearReturn) : null;
  const allowed =
    full <= (budgetForMotion?.cap ?? Infinity) &&
    full <= 360 &&
    expanded * full <= 18000000 &&
    affected.size * full * full <= 12000000 &&
    (old + full * affected.size) * (fullIntervals + 1) <= 12000000;
  const compressed = compression === 'auto' ? !allowed || full > 90 : compression !== 'exact';
  check(
    compressed || allowed,
    'This clip is too large for Exact. Choose Compressed to keep the sample rate.',
  );
  // Compressed tracks use the requested step and a final key at the exact
  // source endpoint. Avoid a duplicate key from Float32 duration rounding.
  const intervals = compressed ? fixedIntervals : fullIntervals;
  const samples = intervals + 1;
  const frames = samples - (closed ? 1 : 0);
  const high = compression === 'high';
  // Bound expanded import size by the number of modes, not the duration.
  // Reserve one compensation target per block, plus any original expressions.
  let modes = 0,
    sketch = 0;
  if (compressed) {
    const maxWidth = Math.floor(12000000 / samples);
    const maxPerMesh = Math.floor(6000000 / samples);
    const budget = Math.min(
      high ? 96 : 48,
      budgetForMotion?.cap ?? Infinity,
      Math.max(2, frames),
      Math.floor(18000000 / expanded),
      Math.floor((maxWidth - old) / affected.size),
      maxPerMesh - Math.max(...previous.values()),
    );
    modes = Math.floor((budget * axesPerBlock) / (axesPerBlock + 1));
    check(
      modes > 0,
      'The combined weight tracks are too large. Use fewer meshes or a shorter Timeline range.',
    );
    sketch = Math.min(
      2 * modes + 8,
      Math.floor((192 * 1024 ** 2) / (12 * active)),
      Math.floor(18000000 / (frames * affected.size)),
    );
    modes = Math.min(modes, sketch);
    check(modes > 0, 'Not enough space for compression. Use fewer meshes or shorten this clip.');
  }
  const cached = compressed && active * frames * 12 <= directBytes;
  const shapes = compressed ? modes + Math.ceil(modes / axesPerBlock) : frames;
  // A small local contact can disappear in a fit dominated by an entire
  // moving panel. Tighten the error target within the user's shape budget.
  const tolerance = correcting(profile) || cloth ? (high ? .0005 : .001) : (high ? .0025 : .01);
  const sourceName = clip ? clip.name || 'Animation_' + (idx + 1) : sway ? 'Sway' : kick ? 'Nudge' : 'Settle';
  return {
    idx,
    motion,
    sourceName,
    expressions: budgetForMotion?.expressions,
    outputName: unique(sourceName + '_Baked', new Set(r.clips.map(c => c.name))),
    meshStats: [...nodes.values()].map(node => ({ ...node, added: shapes })),
    coverage,
    maskKey: layers.filter(l => l.enabled).map(l => l.color).join('')+(surface?.muted?'|muted':''),
    garmentCount:surface && !surface.muted ? surface.parts.filter(p=>p[2]!=='body' && p[2]!=='detail').length : 0,
    garmentOverride:!!r.regions.garments.get(motionSpec(r,motion)?.id)?.enabled,
    garmentMuted:!!surface?.muted,
    regionCount: layers.filter(l => l.enabled).length,
    blendTrack,
    closed,
    kick,
    sway,
    duration,
    ticks,
    cloth,
    intervals,
    shapes,
    affected,
    active,
    expanded,
    samples,
    frames,
    compressed,
    modes,
    sketch,
    cached,
    tolerance,
    fps,
  };
}

export function unique(base, existing) {
  let name = base;
  for (let i = 2; existing.has(name); i++) name = base + '_' + i;
  existing.add(name);
  return name;
}
export function channel(animation, node, path, input, output) {
  const sampler = animation.samplers.push({ input, output, interpolation: 'LINEAR' }) - 1;
  animation.channels.push({ sampler, target: { node, path } });
}
function stripChannels(anim, discard) {
  const samplers = [],
    map = new Map();
  anim.channels = anim.channels.filter((c) => !discard(c));
  for (const c of anim.channels) {
    if (!map.has(c.sampler)) map.set(c.sampler, samplers.push(anim.samplers[c.sampler]) - 1);
    c.sampler = map.get(c.sampler);
  }
  anim.samplers = samplers;
}

// Existing expression animations need zeros for the new targets, including
// both tangent rows in CUBICSPLINE. Do not modify a shared source sampler.
export async function extendExisting(r, writer, groups) {
  let zeroTime;
  const defaults = new Map();
  for (const animation of writer.doc.animations) {
    const padded = new Map(),
      animated = new Set();
    for (const c of animation.channels) {
      const group = groups.get(c.target.node);
      if (!group || c.target.path !== 'weights') continue;
      animated.add(c.target.node);
      const { old, width } = group;
      const key = c.sampler + '-' + old + '-' + width;
      if (!padded.has(key)) {
        const s = animation.samplers[c.sampler];
        const src = await r.sourceAccessor(s.output);
        check(old > 0 && src.itemSize === 1 && src.count % old === 0, 'Invalid source morph animation.');
        const count = (src.count / old) * width;
        check(
          count <= 6000000 && writer.size + count * 4 <= 384 * 1024 * 1024,
          'The source has a large morph animation. Lower the sample rate or use a shorter clip.',
        );
        const values = new Float32Array(count);
        for (let i = 0; i < src.count; i++) values[Math.floor(i / old) * width + (i % old)] = src.getX(i);
        padded.set(key, animation.samplers.push({ ...s, output: writer.floats(values) }) - 1);
      }
      c.sampler = padded.get(key);
    }
    if (padded.size) stripChannels(animation, () => false);
    // Godot retains a previously played shape's value if the next clip has
    // no track for it. Explicitly return the original clips to their defaults.
    for (const id of groups.keys())
      if (!animated.has(id)) {
        const node = writer.doc.nodes[id];
        zeroTime ??= writer.floats(new Float32Array([0]));
        if (!defaults.has(id))
          defaults.set(
            id,
            writer.floats(Float32Array.from(node.weights ?? writer.doc.meshes[node.mesh].weights)),
          );
        channel(animation, id, 'weights', zeroTime, defaults.get(id));
      }
  }
}

function prepareGroup(writer, r, id, plan) {
  const { doc } = writer,
    node = doc.nodes[id];
  const original = node.mesh;
  // Shared mesh instances can be painted differently. Reuse the original
  // accessors and duplicate only the JSON definition for this instance.
  if (doc.nodes.some((x, i) => i !== id && x.mesh === original)) {
    node.mesh = doc.meshes.push(copy(doc.meshes[original])) - 1;
  }
  const mesh = doc.meshes[node.mesh],
    parts = r.parts.filter((x) => x.nodeIndex === id);
  // A later take appends its own range to the same mesh. Only targets
  // present before the first bake are expressions on the source rig.
  const offset = mesh.primitives[0].targets?.length || 0;
  const old = plan.originalCounts?.get(id) ?? offset;
  check(offset >= old, 'The source blend shape counts do not match the character.');
  const writers = mesh.primitives.map((primitive, i) => {
    const p = parts.find((q) => q.primitiveIndex === i);
    check(
      p &&
        doc.accessors[primitive.attributes.POSITION].count === p.v &&
        (primitive.targets?.length || 0) === offset &&
        [4, 5, 6].includes(primitive.mode ?? 4),
      'A selected mesh contains unsupported primitives. Export it as triangles with matching targets.',
    );
    check(
      primitive.attributes.JOINTS_1 === undefined,
      'Export the selected mesh with at most four bone influences per vertex.',
    );
    return shapeWriter(writer, r, p, primitive, plan.compressed, plan.coverage);
  });
  const part = parts.find((p) => p.mesh.morphTargetInfluences?.length === old);
  const fit = plan.compressed ? new MotionBasis(r, parts, plan) : null;
  const saved = old && fit ? new Float32Array(old * plan.samples) : null;
  const write = (local) => {
    for (const emit of writers) emit(local);
  };
  const group = {
    old,
    saved,
    offset,
    fit,
    width: 0,
    values: null,
    allocate(shapes) {
      const width = (this.width = old + shapes);
      check(width * plan.samples <= 12000000, 'Too many existing shapes for this weight track.');
      mesh.extras ??= {};
      const names = Array.from({ length: offset }, (_, i) => mesh.extras.targetNames?.[i] ?? 'Shape_' + (i + 1));
      const used = new Set(names);
      for (let k = 0; k < shapes; k++)
        names.push(unique('SoftLab_' + String(offset - old + k + 1).padStart(3, '0'), used));
      mesh.extras.targetNames = names;
      const pad = (src) => Array.from({ length: offset + shapes }, (_, i) => (i < old ? (src?.[i] ?? 0) : 0));
      mesh.weights = pad(mesh.weights);
      if (node.weights) node.weights = pad(node.weights);
      this.values = new Float32Array(width * plan.samples);
    },
    append(sample, local) {
      const j = sample * (fit ? old : this.width);
      const dst = saved || this.values;
      for (let i = 0; i < old; i++)
        dst[j + i] = part?.mesh.morphTargetInfluences[i] ?? node.weights?.[i] ?? mesh.weights?.[i] ?? 0;
      const loopEnd = sample === plan.frames;
      if (fit) {
        if (!loopEnd) fit.record(sample, local);
      } else {
        if (!loopEnd) write(local);
        this.values[j + old + (loopEnd ? 0 : sample)] = 1;
      }
    },
    async compress(local, pulse) {
      await fit.solve(pulse);
      this.allocate(fit.shapes);
      if (saved) {
        for (let k = 0; k < plan.samples; ++k)
          for (let i = 0; i < old; ++i) this.values[k * this.width + i] = saved[k * old + i];
      }
      await fit.emit(local, write, this.values, this.width, old, pulse);
      if (plan.closed) this.values.copyWithin(plan.frames * this.width, 0, this.width);
    },
  };
  if (!fit) group.allocate(plan.shapes);
  return group;
}

function swayTrack(r, doc, animation, writer, times, input) {
  const scene = doc.scenes[doc.scene ?? 0];
  const parent = doc.nodes.push({ name: 'SoftLab_Sway', children: scene.nodes }) - 1;
  scene.nodes = [parent];
  const position = new Float32Array(times.length * 3),
    rotation = new Float32Array(times.length * 4);
  const matrix = new Matrix4(),
    inverse = r.fit.clone().invert();
  const v = new Vector3(),
    s = new Vector3(),
    q = new Quaternion();
  for (let i = 0; i < times.length; i++) {
    const t = times[i];
    matrix.makeRotationZ(0.105 * Math.sin(4.2 * t));
    matrix.setPosition(0.13 * Math.sin(4.2 * t), 0.09 * Math.sin(8.4 * t), 0);
    matrix.premultiply(inverse).multiply(r.fit).decompose(v, q, s);
    v.toArray(position, i * 3);
    q.toArray(rotation, i * 4);
  }
  position.set(position.subarray(0, 3), position.length - 3);
  rotation.set(rotation.subarray(0, 4), rotation.length - 4);
  channel(animation, parent, 'translation', input, writer.floats(position, 3));
  channel(animation, parent, 'rotation', input, writer.floats(rotation, 4));
  // Leave the auxiliary sway transform at identity on the original clips.
  if (doc.animations.length) {
    const zero = writer.floats(new Float32Array([0]));
    const origin = writer.floats(new Float32Array([0, 0, 0]), 3);
    const identity = writer.floats(new Float32Array([0, 0, 0, 1]), 4);
    for (const original of doc.animations) {
      channel(original, parent, 'translation', zero, origin);
      channel(original, parent, 'rotation', zero, identity);
    }
  }
}

// Sampling stays local to each take, even when several clips share one
// compression basis. Keep the independent bake's exact clock and endpoint.
function prepareTake(writer, plan, row) {
  const { idx, duration, ticks, intervals, fps, affected } = plan;
  const doc = writer.doc;
  const animation = idx >= 0 ? copy(doc.animations[idx]) : { channels: [], samplers: [] };
  animation.name = unique(plan.sourceName + '_Baked', new Set(doc.animations.map((a) => a.name)));
  stripChannels(animation, (c) => c.target.path === 'weights' && affected.has(c.target.node));
  const times = new Float32Array(plan.samples);
  const keyTicks = new Int32Array(plan.samples);
  for (let k = 0; k <= intervals; ++k) {
    const key =
      k === intervals
        ? ticks
        : plan.compressed || plan.cloth
          ? Math.min(Math.round((k * 120) / fps), ticks - (intervals - k))
          : Math.round((k * ticks) / intervals);
    keyTicks[k] = key;
    times[k] = (plan.compressed || plan.cloth) && k !== intervals ? key / 120 : (key * duration) / ticks;
  }
  const input = writer.floats(times);
  return { plan, row, animation, input, times, keyTicks };
}

// Simulate at 120 Hz. All takes in one call use the same new target
// range. Separate calls with the same writer append disjoint ranges.
export async function writeTakes(r, writer, plans, plan, options = {}) {
  const { signal, onProgress = () => {}, returnTime = 0 } = options;
  const checkAbort = () => {
    if (signal?.aborted) throw new DOMException('Bake cancelled.', 'AbortError');
  };
  checkAbort();
  const takes = plans.map((p, i) => prepareTake(writer, p, plan.ranges?.[i].start || 0));
  const groups = new Map();
  for (const id of plan.affected) groups.set(id, prepareGroup(writer, r, id, plan));
  const chunks = samplePlan(plan).mode === 'chunks' ? new SampleChunks(plan, groups) : null;
  const oldMotion = r.motion;
  const previewPercent = r.regions.animated?.percent ?? null;
  const local = new Float32Array(r.e.memory.buffer, r.e.ch_ptr(19), r.n * 3);
  let last = performance.now(),
    stage = 'Preparing the bake',
    ratio = 0;
  async function pulse(force = false) {
    checkAbort();
    if (!force && performance.now() - last < 16) return;
    onProgress(ratio, stage);
    await pause();
    checkAbort();
    last = performance.now();
  }
  async function simulateOne(take, project, start, end) {
    const { plan: clipPlan, keyTicks, row } = take;
    const { motion, ticks, closed, duration, idx } = clipPlan;
    const warm = closed ? Math.min(480, Math.max(150, ticks * 2)) : 0;
    const normalized = (tick) => {
      if (tick === ticks) return idx >= 0 ? duration * (1 - 1e-10) : duration;
      const i = tick < 0 ? ((tick % ticks) + ticks) % ticks : tick;
      return clipPlan.compressed || clipPlan.cloth ? i / 120 : (i * duration) / ticks;
    };
    let key = 0;
    if (plan.ranges) {
      const reuse = options.recordings?.get(clipPlan);
      stage = (reuse ? 'Reusing samples for ' : 'Sampling ') + clipPlan.sourceName;
      ratio = start;
      await pulse(true);
      if (reuse) {
        // A shared fit uses the same union of vertices in the same order.
        // Feed the captured offsets to the new basis, once per unique key.
        // No new solver pass means the original contact report stays valid.
        take.clearance = reuse.clearance;
        const pairs = Array.from(groups, ([id, group]) => {
          const src = reuse.parts.get(id);
          if (group.saved && !project)
            group.saved.set(src.saved.subarray(0, group.old * clipPlan.frames), row * group.old);
          return { fit:group.fit, offsets:src.offsets, width:group.fit.scratch.length };
        });
        for (let k=0; k<clipPlan.frames; ++k) {
          for (const {fit, offsets, width} of pairs) {
            const x=offsets.subarray(k*width, (k+1)*width);
            if (project) fit.projectFrame(row+k, x);
            else {
              fit.recordFrame(row+k, x);
              if (chunks) fit.scratch.set(x);
            }
          }
          if (!project) chunks?.record(row+k);
          if (performance.now() - last >= 16) {
            ratio = start + (k+1)/clipPlan.frames*(end-start);
            await pulse();
          }
        }
        return;
      }
    }
    r.changeMotion(clipPlan.kick ? 'rest' : motion);
    const logSweeps=!project && sweepActive(r.regions);
    const logFabric=!project && fabricActive(r.regions);
    // A combined export can retry with a shared basis using the same plans.
    // Count only the delivered attempt. Projection replay collects no stats.
    if (!project) delete clipPlan.contact;
    if(logFabric) clipPlan.fabric={self:0,between:0,blocked:0,capped:0,peak:0,dragged:0,
      refined:0,extra:0,danger:0,edges:0,guarded:0,refineSkipped:false,detect:r.regions.surface.contact.fabric.mode==='detect',
      detail:r.regions.surface.contact.fabric.detail || 'full'};
    if(logSweeps) clipPlan.sweep={ticks:0,crossings:0,capped:0};
    const capture=!project && options.verifyClothing ? captureClearance(r,take) : null;
    if (plan.coverage) local.fill(0);
    r.poseAt(normalized(-warm));
    r.e.ch_reset();
    // Also clear a keyed preview when exporting an unkeyed motion.
    if (!clipPlan.blendTrack) driveBlend(r.regions, null);
    if (clipPlan.kick) r.e.ch_kick(1.12, 3.38, 0.45);
    for (let tick = -warm; tick <= ticks; tick++) {
      // Both the initial simulation and any compression replay run this loop.
      if (clipPlan.blendTrack) {
        const phase = tick < 0 ? ((tick % ticks) + ticks) % ticks : tick;
        driveBlend(r.regions, valueAt(clipPlan.blendTrack, phase));
      }
      const record = tick > -warm && tick === keyTicks[key] && clipPlan.cloth;
      let offsets;
      if (tick > -warm) {
        if (r.motion !== 'rest') r.poseAt(normalized(tick), !record);
        if (record) offsets = r.e.ch_record_step();
        else r.e.ch_bake_step();
        if(logSweeps && tick>=0) {
          const n=r.e.ch_sweep_info(5);
          if(n) ++clipPlan.sweep.ticks;
          clipPlan.sweep.crossings+=n;
          clipPlan.sweep.capped+=r.e.ch_sweep_info(6);
        }
      }
      if(logFabric && tick>=0) {
        const q=fabricReport(r),stats=clipPlan.fabric;
        for(const field of ['self','between','blocked','capped','dragged','refined','extra','danger','edges','guarded']) if(q[field]) ++stats[field];
        stats.refineSkipped ||= q.refineSkipped;
        if(q.guarded && stats.firstGuarded===undefined) stats.firstGuarded=tick/120;
        if(q.danger && stats.firstTight===undefined) stats.firstTight=tick/120;
        stats.peak=Math.max(stats.peak,q.peak);
        stats.faces=q.faces;stats.original=q.original;
      }
      if (tick === keyTicks[key]) {
        check(
          (record ? offsets : r.e.ch_local_offsets()) >= 0,
          'A selected bone has a collapsed transform. Remove zero scales and bake again.',
        );
        if (!project && correcting(r.regions)) {
          capture?.(key);
          const c=contactReport(r);
          const summary=clipPlan.contact ??= { active:0,limited:0,invalid:0,peak:0,inside:0,near:0,locked:0,worst:0 };
          const left=residuals(r);
          if(left.inside) ++summary.inside;
          if(left.near) ++summary.near;
          if(left.locked) ++summary.locked;
          if(left.worst>summary.worst) {summary.worst=left.worst;summary.at=normalized(tick);}
          if (c.moved) ++summary.active;
          if (r.e.ch_fabric_info(10)) summary.gripped=(summary.gripped || 0)+1;
          if (c.capped) ++summary.limited;
          if (c.invalid) ++summary.invalid;
          summary.peak=Math.max(summary.peak,c.push);
        }
        for (const group of groups.values()) {
          // Shared fits store only unique rows. Copy the first row at
          // each closed clip's endpoint when writing the final sampler.
          if (plan.ranges && key === clipPlan.frames) continue;
          if (!project) group.append(row + key, local);
          else if (key < clipPlan.frames) group.fit.project(row + key, local);
        }
        if (!project && key < clipPlan.frames) chunks?.record(row + key);
        key++;
      }
      if (performance.now() - last >= 16) {
        ratio = start + ((tick + warm) / (ticks + warm)) * (end - start);
        stage = tick < 0 ? 'Warming up the loop' : project ? 'Fitting motion' : 'Simulating motion';
        await pulse();
      }
    }
    check(key === clipPlan.samples, 'A simulation sample was missed.');
  }
  async function simulate(project, start, end) {
    for (const [i, take] of takes.entries()) {
      const step = (end - start) / takes.length;
      await simulateOne(take, project, start + i * step, start + (i + 1) * step);
    }
  }
  try {
    const split = plan.cached || chunks ? 0.65 : 0.43;
    await simulate(false, 0, plan.compressed ? split : 0.96);
    if (options.recordings && plan.cached && !plan.ranges) {
      // Retain references only within this combined export. Never hold a
      // rig, writer, GLB or mutable WASM view in the retry buffer.
      const clearance=takes[0].clearance;
      const parts=new Map();
      let size=clearance?.byteLength || 0;
      for (const [id,g] of groups) {
        const offsets=g.fit.cache;
        size+=offsets.byteLength+(g.saved?.byteLength || 0);
        parts.set(id,{offsets,saved:g.saved});
      }
      if (size<=options.recordings.remaining) {
        options.recordings.remaining-=size;
        options.recordings.set(plan,{parts,clearance});
      }
    }
    if (plan.compressed) {
      stage = 'Finding reusable shapes';
      ratio = split;
      await pulse(true);
      for (const g of groups.values()) await g.fit.orthogonalize(pulse);
      if (plan.cached) {
        stage = 'Fitting motion';
        plan.sampleMode = 'memory';
        for (let k = 0; k < plan.frames; ++k) {
          for (const g of groups.values()) g.fit.project(k);
          ratio = split + (0.22 * k) / plan.frames;
          if (performance.now() - last >= 16) await pulse();
        }
      } else {
        stage = 'Fitting temporary samples';
        const complete = chunks && await chunks.project(async frames => {
          ratio = split + (.87 - split) * frames / plan.frames;
          if (performance.now() - last >= 16) await pulse();
        }, checkAbort);
        chunks?.clear();
        plan.sampleMode = complete ? 'chunks' : 'replay';
        if (!complete) {
          // A missing or unreadable page falls back to a complete replay.
          // Every score, including any partial projection, is overwritten.
          checkAbort();
          stage = 'Replaying simulation to fit motion';
          await pulse(true);
          await simulate(true, ratio, 0.87);
        }
      }
      stage = 'Compressing blend shapes';
      ratio = 0.87;
      await pulse(true);
      plan.shapes = 0;
      plan.error = 0;
      plan.totalShapes = 0;
      for (const g of groups.values()) {
        await g.compress(local, pulse);
        plan.error = Math.max(plan.error, g.fit.error);
        plan.shapes = Math.max(plan.shapes, g.fit.shapes);
        plan.totalShapes += g.fit.shapes;
        ratio += 0.095 / groups.size;
      }
    }
    stage = 'Writing GLB';
    if (plan.sampleMode) for (const t of takes) t.plan.sampleMode = plan.sampleMode;
    ratio = 0.97;
    await pulse(true);
    // Keep the compact weights, not the simulation caches or primitive
    // writers. The final track width depends on all the remaining clips.
    for (const [i, take] of takes.entries()) {
      take.tracks = new Map();
      for (const mesh of take.plan.meshStats) {
        const g = groups.get(mesh.id);
        mesh.added = g.width - g.old;
        mesh.error = g.fit?.errors?.[i] ?? g.fit?.error;
        const { offset, old, width, values } = g;
        take.tracks.set(mesh.id, { offset, old, width, values });
      }
    }
    return takes;
  } finally {
    chunks?.clear();
    r.changeMotion(oldMotion);
    r.poseAt(returnTime);
    r.e.ch_reset();
    driveBlend(r.regions, previewPercent);
    ++r.shapeVersion;
  }
}

export async function bakeGLB(r, options = {}) {
  const { motion = r.motion, fps = 30, loop = false, signal } = options;
  if (signal?.aborted) throw new DOMException('Bake cancelled.', 'AbortError');
  const plan = bakePlan(r, { motion, fps, loop, compression: options.compression, linearReturn: options.linearReturn });
  const writer = new GLBWriter(r.source);
  const [take] = await writeTakes(r, writer, [plan], plan, options);
  const { animation, input, times, tracks } = take;
  await extendExisting(r, writer, tracks);
  if (signal?.aborted) throw new DOMException('Bake cancelled.', 'AbortError');
  if (plan.sway) swayTrack(r, writer.doc, animation, writer, times, input);
  // A single weights channel drives both expression and physics targets.
  // Preserve the source's sub-frame keys and interpolation on downloads.
  // Apply to Original consumes only the new linear physics columns.
  for (const [id, g] of tracks) {
    const expr = plan.expressions?.get(id);
    if (expr) {
      const merged = await mergeExpressions(r, expr, g.old, times, g.values, g.width);
      channel(animation, id, 'weights', writer.floats(merged.times), writer.floats(merged.values));
      animation.samplers.at(-1).interpolation = merged.interpolation;
    } else channel(animation, id, 'weights', input, writer.floats(g.values));
  }
  writer.doc.animations.unshift(animation);
  plan.trackCheck=verifyShapeTracks(writer.doc,tracks);
  const blob = writer.finish();
  plan.fit=await verifyBaked(r,blob,writer.doc,[take],plan.meshStats,options);
  options.onProgress?.(1, 'Ready');
  return { blob, clipName: animation.name, plan };
}
