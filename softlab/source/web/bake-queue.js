import { bakeBlend, bakeGeometry, bakeGLB, bakePlan, exportLayers, loopIssue } from './bake.js';
import { samplePlan } from './bake-samples.js';
import { ClipProfiles } from './overrides.js';
import { motionSpec, validateTracks } from './blend-keys.js';
import { bindingDigest, clipDigest, fingerprint, remember } from './bake-history.js';
import { pairFor } from './preset-pairs.js';
import { physicsSliders } from './regions.js';
import { surfaceRecipe, correcting, clothActive, fabricCorrecting } from './surface.js';

function safe(text) {
  return text.normalize('NFKD').replace(/[\u0300-\u036f]/g, '').replace(/[^A-Za-z0-9_-]+/g, '-')
    .slice(0, 65).replace(/^-+|-+$/g, '') || 'clip';
}

export function batchName(file, index, clip) {
  const head = 'SoftLab-' + safe(file.replace(/\.glb$/i, ''));
  return index == null ? head + '.zip' :
    head + '-' + String(index + 1).padStart(2, '0') + '-' + safe(clip) + '.glb';
}

// Compute the large shared inputs once per dialog, independent of zoom,
// preview frame, brush, active layer or the currently animated preset value.
export function inspectClips(r, enabled) {
  const binding = bindingDigest(r), signatures = new Map(), masks = new Map();
  // This identifies the bake algorithm, not the editor release. The
  // preview cache leaves 1.21 bakes valid if the recipe hasn't changed.
  let geometry, error;
  try {
    if (!enabled) throw Error('Turn on All physics in Regions before baking.');
    if (!fabricCorrecting(r.regions) && !correcting(r.regions) && !clothActive(r.regions) && !r.regions.garments.size && !r.regions.surface?.muted &&
        !r.regions.items.some(l => l.count && (l.enabled || r.regions.profiles.entries.size)))
      throw Error('Paint or enable at least one region before baking.');
    if (!r.regions.profiles.entries.size) geometry = bakeGeometry(r);
  } catch (e) { error = e.message; }
  const clips = r.clips.map((clip, i) => {
    const motion = 'clip-' + i, spec = motionSpec(r, motion);
    const dest = r.blenderLink?.target?.clips?.[i];
    const { matchedEnds, blendTrack } = bakeBlend(r, motion);
    const mismatch = !matchedEnds ? 'Blend keys differ' : loopIssue(clip);
    const label = clip.name || 'Animation ' + (i + 1);
    const id = spec?.id;
    const unassigned = r.regions.blendTracks.some(t => t.id.startsWith('clip:') &&
      t.id.replace(/^clip:[0-9]+:/, '') === clip.name);
    const unknown = (!!dest && !dest.id) || unassigned;
    const previous = r.regions.bakeRecords.find(entry => entry.id === id);
    const override = r.regions.profiles.forId(id);
    const layers = r.regions.forMotion(motion).filter(l => l.enabled && l.count);
    const params = layers.map(l => [physicsSliders.map(k => l.parameters[k]), pairFor(l)?.id || '']);
    const surface=r.regions.clothingFor(motion);
    const recipe=surfaceRecipe({surface,surfaceStats:r.regions.surfaceStats,pinKey:r.regions.pinKey});
    const scope = JSON.stringify([layers.map(l => l.color), params,recipe]);
    if (!signatures.has(scope)) signatures.set(scope, fingerprint(['softlab-1.21.0', binding,
      ...recipe,
      ...layers.flatMap((l, j) => [l.values, ...params[j]])]));
    const shared = signatures.get(scope);
    let layout = geometry;
    if (!layout && !error) {
      const painted = exportLayers(r, motion);
      const key = painted.map(l => l.color).join('');
      if (!masks.has(key)) {
        const result = bakeGeometry(r, painted);
        // Dialog estimates only need counts. Keep large buffers out of
        // per-clip metadata, even on a character with many distinct masks.
        delete result.coverage;
        masks.set(key, result);
      }
      layout = masks.get(key);
    }
    // An all-muted override still writes neutral tracks to its painted
    // meshes. Editing their membership changes which weights get reset.
    const resetNodes = !layers.length && layout && r.regions.profiles.entries.size
      ? [[...layout.affected]] : [];
    const signature = fingerprint([shared, id, clipDigest(clip), blendTrack || null, ...resetNodes]);
    return { index: i, motion, id, unknown, label, duration: clip.duration, mismatch, previous, signature,
      clothing:surface ? (surface.muted?'Clothing muted':r.regions.garments.get(id)?.enabled?'Clothing override':'Clothing') : '',
      overridden: !!override, activeRegions: layers.length, geometry: layout,
      keys: blendTrack?.keys.length || 0, filename: batchName(r.fileName, i, label), dest, unassigned };
  });
  return { geometry, error, clips };
}

// Only Apply to Original needs fixed-rate linear physics columns. A
// detached rig or ambiguous action can still be imported as a new copy,
// where the GLB is the only source of the original expression curves.
export function canApplyClip(link, index) {
  return !!link?.canApply && !link.detached && link.target?.clips?.[index]?.kind !== 'AMBIGUOUS';
}

export function makeJob(r, info, clip, fps, compression, loop, linearReturn = false) {
  if (info.error) throw Error(info.error);
  const options = Object.freeze({ motion: clip.motion, fps, compression, loop: !!loop && !clip.mismatch });
  const plan = bakePlan(r, { ...options, linearReturn }, clip.geometry || info.geometry);
  if (!clip.id) throw Error('Check the duration of this source animation.');
  const recipe = fingerprint([clip.signature, fps, compression, plan.closed,
    ...(plan.expressions?.size ? ['preserve-expressions'] : [])]);
  return Object.freeze({ index: clip.index, label: clip.label, id: clip.id, options, recipe, filename: clip.filename,
    samples: plan.samples, shapes: plan.shapes, compressed: plan.compressed, recording: samplePlan(plan),
    expanded: plan.expanded * plan.shapes * 24, closed: plan.closed });
}

export function statusOf(clip, job, record, output, link) {
  if (!job || !job.id || clip.unknown || link?.detached) return 'Needs review';
  if (!record) return clip.dest?.replacing || link?.staged?.includes(job.index) ? 'Needs review' : 'New';
  if (record.id !== job.id) return 'Needs review';
  if (record.recipe !== job.recipe) return 'Needs rebake';
  // A saved filename alone is no proof that a GLB is still available.
  const local = output?.blob && !output.failed && output.job.recipe === job.recipe &&
    output.job.filename === record.result;
  const staged = link?.online && (link.receipts?.[job.index] || clip.dest?.applied) === record.result;
  return local || staged ? 'Current' : 'Needs review';
}

// One detached copy for the whole queue, with no per-job copies of masks,
// brush history or the source geometry. The modal locks edits while running.
export function freezeSettings(live) {
  const items = live.profiles.view(live.items, null).map(layer => ({
    ...layer, values: layer.count ? layer.values.slice() : null,
    parameters: Object.freeze({ ...layer.parameters }), undo: [], redo: [],
  }));
  const profiles = new ClipProfiles(items, live.profiles.save(live.items));
  const frozen = Object.assign(Object.create(Object.getPrototypeOf(live)), live, {
    profiles,
    baseSurface:structuredClone(live.baseSurface),garments:structuredClone(live.garments),
    surfaceStats:live.surfaceStats && {...live.surfaceStats,styles:structuredClone(live.surfaceStats.styles)},
    pins:live.pins?.slice(),pinUndo:[],pinRedo:[],
    items, blendTracks: validateTracks(live.blendTracks), animated: null, onChange: null, projectChanged: null, lastBatch: null,
  });
  profiles.activate(items, motionSpec(live.rig)?.id);
  frozen.surface=frozen.clothingFor(live.rig.motion);
  return frozen;
}

export async function runBatch(r, selection, {
  send = false, signal, returnTime = 0, event = () => {}, before = async () => {},
  bake = bakeGLB, verifyClothing=false,
} = {}) {
  const jobs = Array.from(selection), live = r.regions, motion = r.motion;
  const totals = { done: 0, failed: 0, stopped: 0 };
  const frozen = freezeSettings(live);
  const link = r.blenderLink;
  async function run(job, number) {
    const progress = (value, stage) => event({ job, number, type: 'progress', value, stage });
    progress(0, 'Preparing');
    if (signal?.aborted) return;
    const { blob, plan, clipName } = await bake(r, { ...job.options,
      linearReturn: send && canApplyClip(link, job.index), returnTime, signal, onProgress: progress, verifyClothing });
    if (signal?.aborted) return;
    const result = { job, size: blob.size, name: clipName, shapes: plan.totalShapes ??
      plan.meshStats.reduce((n,m) => n + m.added, 0), rms: plan.error, blob, fit:plan.fit, ...(plan.contact && {contact:plan.contact}), ...(plan.sweep && {sweep:plan.sweep}), ...(plan.fabric && {fabric:plan.fabric}) };
    let reference = job.filename;
    if (send) {
      progress(1, 'Sending to Blender');
      if (signal?.aborted) return;
      // Once Blender has accepted the file its receipt must be retained,
      // even if Stop was pressed while the request was in flight.
      try {
        const receipt = await link.send(blob, plan.fps, plan.closed, plan.idx);
        reference = receipt.id;
        link.staged = [...new Set([...(link.staged || []), plan.idx])];
        link.receipts = { ...link.receipts, [plan.idx]: receipt.id };
        result.receipt = reference;
        result.blob = null;
      } catch (e) {
        result.failed = true;
        event({ job, number, type: 'failed', result, message: e.message + ' Save the GLB or retry.' });
        totals.failed++;
        return;
      }
    }
    remember(live, { id: job.id, recipe: job.recipe, loop: job.closed, fps: job.options.fps,
      quality: job.options.compression, result: reference });
    totals.done++;
    event({ job, number, type: 'done', result });
  }
  try {
    if (send) await link.sync?.flush();
    r.regions = frozen;
    frozen.compile();
    for (const [number, job] of jobs.entries()) {
      if (signal?.aborted) break;
      await before(job, number);
      if (signal?.aborted) break;
      try {
        await run(job, number);
      } catch (e) {
        if (signal?.aborted) break;
        totals.failed++;
        event({ job, number, type: 'failed', message: e.message || 'Could not bake this clip.' });
      }
      // Let the event loop handle Stop, paint progress, and release the last writer.
      await new Promise(resolve => setTimeout(resolve, 0));
    }
    totals.stopped = jobs.length - totals.done - totals.failed;
    return totals;
  } finally {
    r.regions = live;
    if (r.motion !== motion) r.changeMotion(motion);
    r.poseAt(returnTime);
    live.compile();
    r.e.ch_reset();
    if (send) await link.sync?.flush();
  }
}
