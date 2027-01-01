// Deterministic preview from tick zero. The solver runs forward at 120 Hz
// even when the user drags backwards or changes display speed.
import { sweepActive, fabricActive, skinActive } from './surface.js';
import { motionSpec, trackFor, valueAt } from './blend-keys.js';
import { pairFor, driveBlend } from './preset-pairs.js';
import { physicsSliders } from './regions.js';

export const clampTick = (tick, s) => Math.max(0, Math.min(Math.round(tick), s.ticks));
export const tickAt = (time, s) => {
  const local = time % s.duration;
  // A half-tick duration still has to round-trip through tickTime().
  return local >= s.duration * (1 - 2e-10) ? s.ticks : clampTick(local * 120, s);
};
// AnimationMixer wraps at duration. Use the pose just inside the endpoint.
export const tickTime = (tick, s) => tick === s.ticks ? s.duration * (1 - 1e-10) : tick / 120;

const width = 9; // displacement, velocity and moving attachment velocity
const MiB = 1024 ** 2;
const ids = new WeakMap();
let nextId = 0;
function identity(item) {
  if (!ids.has(item)) ids.set(item, ++nextId);
  return ids.get(item);
}

// Called only on a region edit. Strokes increment paintRevision even when
// the selected vertex count stays fixed. Changing brushes or active layer
// shouldn't throw away valid physics. Replaced layers get new identities.
function recipe(layers) {
  return JSON.stringify(layers.items.filter(l => l.enabled && l.count).map(l =>
    [identity(l), l.paintRevision, l.count, pairFor(l)?.id, ...physicsSliders.map(k => l.parameters[k])]));
}

export class PlaybackCache {
  constructor(rig, limitMiB = 64) {
    this.rig = rig;
    const e = rig.e;
    this.capacity = e.ch_cache_capacity();
    this.page = new Float32Array(e.memory.buffer, e.ch_cache_buffer(), width * this.capacity);
    this.grid = new Map();
    this.nearby = new Map();
    this.intermediate = new Set();
    this.setLimit(limitMiB);
    this.refresh();
  }
  setLimit(mib) {
    if (!Number.isFinite(mib) || mib < 0 || mib > 256) throw Error('Invalid physics cache limit.');
    this.limit = Math.floor(mib * MiB);
    this.clear();
  }
  get bytes() {
    return (this.grid.size + this.nearby.size) * this.frameBytes;
  }
  clear() {
    this.grid.clear();
    this.nearby.clear();
    this.intermediate.clear();
    this.cursor = -1;
    this.through = 0;
    this.count = this.rig.e.ch_cache_count();
    this.frameBytes = width * 4 * this.count;
    const ticks = this.spec?.ticks || 0;
    // Limit JS map overhead even for very sparse masks on long takes.
    const slots = this.frameBytes ? Math.min(8192, Math.floor(this.limit / this.frameBytes)) : 0;
    const fixed = slots >= ticks ? ticks : Math.max(1, Math.ceil(slots * .7));
    // Tick zero is free. When just one state fits, place it halfway
    // through the clip so it shortens seeks throughout the second half.
    this.stride = slots ? Math.ceil((ticks + 1) / (fixed + 1)) : Infinity;
    this.localSlots = slots ? Math.min(256, slots - Math.floor(ticks / this.stride)) : 0;
    this.lowMemory = false;
  }
  // Restoring from a bake or a manual impulse loses the live cursor, but
  // doesn't change the previously recorded states of the clean animation.
  detach() { this.cursor = -1; }

  refresh() {
    const r = this.rig, layers = r.regions;
    // A quick round trip to another motion may restore the same recipe
    // but reset the live solver. Keep checkpoints and restore the cursor.
    const rebound = this.clothRevision !== layers.clothRevision;
    if (this.motionRevision !== r.motionRevision || rebound) {
      this.motionRevision = r.motionRevision;
      this.clothRevision = layers.clothRevision;
      this.detach();
    }
    const different = this.motion !== r.motion || this.layers !== layers;
    if (!different && this.revision === layers.editRevision &&
        this.link === r.blenderLink && this.projectIds === r.projectIds) return false;
    const spec = motionSpec(r);
    const key = recipe(layers)+(layers.surfaceStats?.loose || sweepActive(layers) || fabricActive(layers) || skinActive(layers) ? JSON.stringify(layers.surface)+(layers.pinKey || '') : '');
    // Key edits replace immutable track objects, including undo and clear.
    const curve = trackFor(r);
    const changed = different || key !== this.key || curve !== this.curve || spec?.id !== this.spec?.id;
    this.motion = r.motion;
    this.layers = layers;
    this.link = r.blenderLink;
    this.projectIds = r.projectIds;
    this.key = key;
    this.curve = curve;
    this.revision = layers.editRevision;
    this.spec = spec;
    if (changed) this.clear();
    // Re-applying identical links resets the live cloth. Restore the
    // paused frame from the existing checkpoints on the next UI frame.
    return changed || rebound;
  }
  transfer(state, restore) {
    const e = this.rig.e;
    for (let i = 0; i < this.count; i += this.capacity) {
      const n = Math.min(this.count - i, this.capacity);
      const start = i * width, length = n * width;
      if (restore) this.page.set(state.subarray(start, start + length));
      if (e.ch_cache_page(i, +restore) !== n) throw Error('The painted area changed during playback.');
      if (!restore) state.set(this.page.subarray(0, length), start);
    }
  }
  remember(tick, goal) {
    this.through = Math.max(this.through, tick);
    if (!this.count || !Number.isFinite(this.stride)) return;
    // Keep fixed landmarks across the entire clip, plus recent ticks for
    // fine scrubbing close to the requested time. Recycle evicted arrays.
    const regular = tick % this.stride === 0;
    if (!regular && (goal - tick >= this.localSlots || !this.localSlots)) return;
    const bank = regular ? this.grid : this.nearby;
    if (bank.has(tick)) return;
    let state;
    if (!regular && bank.size >= this.localSlots) {
      // Most solver ticks fall between visible poses. When memory fills
      // up, recycle these first, keeping about a quarter of the nearby
      // pool for fine scrubbing. No additional pose buffers are allocated.
      const discard = this.intermediate.size > this.localSlots * .25 ? this.intermediate : bank;
      const first = discard.keys().next().value;
      this.intermediate.delete(first);
      state = bank.get(first);
      bank.delete(first);
    }
    try { state ??= new Float32Array(this.count * width); }
    catch (err) {
      if (!(err instanceof RangeError)) throw err;
      this.grid.clear();
      this.nearby.clear();
      this.intermediate.clear();
      this.stride = Infinity;
      this.lowMemory = true;
      return;
    }
    this.transfer(state, false);
    bank.set(tick, state);
    if (!regular && tick !== goal) this.intermediate.add(tick);
  }
  anchor(goal) {
    let best = this.cursor <= goal ? this.cursor : -1;
    if (best === goal) return best;
    if (Number.isFinite(this.stride)) {
      const tick = Math.floor(Math.min(this.through, goal) / this.stride) * this.stride;
      if (tick > best && this.grid.has(tick)) best = tick;
      if (this.nearby.has(goal)) return goal;
      if (goal > best + 1)
        for (const i of this.nearby.keys()) if (i > best && i <= goal) best = i;
    }
    return Math.max(0, best);
  }
  pose(tick, partial) {
    const percent = this.curve?.enabled ? valueAt(this.curve, tick) : null;
    driveBlend(this.layers, percent);
    this.rig.poseAt(tickTime(tick, this.spec), partial);
  }
  // A finite time slice lets the editor replace the goal on the next
  // animation frame. Always leave a complete, drawable pose at cursor.
  move(target, milliseconds = Infinity) {
    this.refresh();
    if (!this.spec || !Number.isFinite(target)) throw Error('Choose a motion before scrubbing.');
    const goal = clampTick(target, this.spec), r = this.rig, e = r.e;
    const until = milliseconds === Infinity ? Infinity : performance.now() + milliseconds;
    if (!this.count) {
      this.pose(goal, false);
      if (fabricActive(this.layers) || this.layers.surface?.contact && this.layers.surface.contact.mode!=='off') e.ch_cache_show();
      else e.ch_follow();
      this.cursor = goal;
    } else {
      const from = this.anchor(goal);
      let rendered = this.cursor !== from && from === goal && from > 0 &&
        (sweepActive(this.layers) || fabricActive(this.layers) || skinActive(this.layers));
      if (this.cursor !== from) {
        this.pose(from, from < goal);
        if (!from) e.ch_reset();
        else this.transfer(this.grid.get(from) || this.nearby.get(from), true);
        this.cursor = from;
      }
      while (this.cursor < goal) {
        const tick = this.cursor + 1;
        this.pose(tick, tick < goal);
        // At the destination the full skin is already available. Ask
        // the integrator to measure and draw once, without replaying it.
        if (tick === goal) { e.ch_advance(1); rendered = true; }
        else e.ch_bake_step();
        this.remember(tick, goal);
        this.cursor = tick;
        if (tick < goal && until !== Infinity && performance.now() >= until) {
          e.ch_skin();
          break;
        }
      }
      if (!rendered) e.ch_cache_show();
    }
    // Include partial seeks that ran out of their playback time slice.
    this.intermediate.delete(this.cursor);
    ++r.shapeVersion;
    return this.cursor;
  }
}
