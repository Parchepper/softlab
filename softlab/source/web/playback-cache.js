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
    this.metrics = {displayHits:0,restores:0,steps:0,misses:0,timedTicks:0,tickTimeMs:0};
    this.views = true;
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
    this.generation=(this.generation || 0)+1;
    this.loop=null;
    this.grid.clear();
    this.nearby.clear();
    this.intermediate.clear();
    this.cursor = -1;
    this.through = 0;
    this.count = this.rig.e.ch_cache_count();
    this.stateWords = width * this.count;
    const e=this.rig.e;
    this.viewWords = this.views && this.count ? e.ch_view_size() : 0;
    // A saved view and its dynamic state are one eviction unit. For small
    // limits and very large trims favor the original, denser state cache.
    if (this.viewWords>this.stateWords || (this.stateWords+this.viewWords)*8>this.limit)
      this.viewWords=0;
    this.frameBytes = 4 * (this.stateWords + this.viewWords);
    this.stepMs=0;
    const ticks = this.spec?.ticks || 0;
    // Limit JS map overhead even for very sparse masks on long takes.
    const slots = this.frameBytes ? Math.min(8192, Math.floor(this.limit / this.frameBytes)) : 0;
    this.slots=slots;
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
    if (!different && !rebound && this.revision === layers.editRevision &&
        this.link === r.blenderLink && this.projectIds === r.projectIds) return false;
    const spec = motionSpec(r);
    const key = recipe(layers)+(layers.surfaceStats?.panels ? JSON.stringify(layers.surface)+(layers.pinKey || '') : '');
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
  setViews(on) {
    if (this.views !== !!on) { this.views=!!on; this.clear(); }
  }
  display(state,restore) {
    const e=this.rig.e,rows=e.ch_view_count(),block=e.ch_view_rows();
    let offset=this.stateWords;
    for (let i=0;i<rows;i+=block) {
      if (restore) this.page.set(state.subarray(offset,offset+this.page.length));
      const n=e.ch_view_page(i,+restore);
      if (!n || offset+n>state.length) throw Error('Clothing changed during preview.');
      if (!restore) state.set(this.page.subarray(0,n),offset);
      offset+=n;
    }
    if(offset!==state.length) throw Error('Inconsistent clothing cache size.');
    state.complete=true;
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
  // Pinned loop poses and ordinary checkpoints share a single budget.
  // Retain matching states, then use any spare room for nearby seeks.
  setLoop(plan) {
    if(this.loop===plan)return;
    if(plan && plan.keys.size>this.slots)throw Error('Loop exceeds cache limit.');
    const fixed=plan ? plan.keys.size : Math.floor((this.spec?.ticks||0)/this.stride);
    this.localSlots=Math.min(256, this.slots-fixed);
    const previous=[...this.grid,...this.nearby];
    this.grid.clear();
    this.nearby.clear();
    this.intermediate.clear();
    this.loop=plan;
    for(const [tick,state] of previous) {
      if(plan ? plan.keys.has(tick) : tick%this.stride===0)this.grid.set(tick,state);
      else if(this.nearby.size<this.localSlots)this.nearby.set(tick,state);
    }
  }
  remember(tick, goal, packet) {
    this.through = Math.max(this.through, tick);
    if (!this.count || !Number.isFinite(this.stride)) return;
    // Keep fixed landmarks across the entire clip, plus recent ticks for
    // fine scrubbing close to the requested time. Recycle evicted arrays.
    const regular = this.loop ? this.loop.keys.has(tick) : tick % this.stride === 0;
    if (!regular && (goal - tick >= this.localSlots || !this.localSlots)) return;
    const bank = regular ? this.grid : this.nearby;
    if (bank.has(tick)) {
      const state=bank.get(tick);
      if(packet && this.viewWords && !state.complete) {
        state.set(packet.subarray(0,state.length));
        state.complete=true;
      }
      return;
    }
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
    try { state ??= new Float32Array(this.frameBytes / 4); }
    catch (err) {
      if (!(err instanceof RangeError)) throw err;
      this.grid.clear();
      this.nearby.clear();
      this.intermediate.clear();
      this.loop=null;
      this.stride = Infinity;
      this.lowMemory = true;
      return;
    }
    state.complete=false;
    if (packet) {
      // Retain a private copy. Transfer buffers go back to the worker.
      state.set(packet.subarray(0,state.length));
      state.complete=!!this.viewWords;
    } else this.transfer(state, false);
    bank.set(tick, state);
    if (!regular && tick !== goal) this.intermediate.add(tick);
  }
  anchor(goal) {
    let best = this.cursor <= goal ? this.cursor : -1;
    if (best === goal) return best;
    if (Number.isFinite(this.stride)) {
      if(this.grid.has(goal))return goal;
      const tick = this.loop ? this.loop.sample(goal) :
        Math.floor(Math.min(this.through, goal) / this.stride) * this.stride;
      if (tick<=goal && tick>best && this.grid.has(tick)) best=tick;
      else if(tick>best) {
        // A loop build can leave sparse holes after cancellation.
        for(const i of this.grid.keys())if(i>best && i<=goal)best=i;
      }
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
      const state = from ? this.grid.get(from) || this.nearby.get(from) : null;
      const fast = from===goal && state?.complete && this.viewWords;
      let rendered = false;
      if (this.cursor !== from || fast) {
        this.pose(from, from < goal);
        if (!from) {
          e.ch_reset();
          rendered=!!(this.viewWords && !goal);
        } else {
          ++this.metrics.restores;
          this.transfer(state,fast ? 2 : 1);
          if (fast) {
            this.display(state,true);
            ++this.metrics.displayHits;
            rendered=true;
          } else rendered = from === goal &&
            (sweepActive(this.layers) || fabricActive(this.layers) || skinActive(this.layers));
        }
        this.cursor = from;
      }
      if (goal>from) ++this.metrics.misses;
      while (this.cursor < goal) {
        const tick=this.cursor+1;
        const start=until===Infinity ? 0 : performance.now();
        // A costly intermediate tick is likely to finish this slice. Skin
        // it fully now to avoid a second pass just to display its contacts.
        rendered=tick===goal || !!(this.viewWords && until!==Infinity &&
            (this.stepMs>=.8*(until-start) || !this.stepMs && this.layers.surfaceStats.panels>=3000));
        this.pose(tick,!rendered);
        if (rendered) e.ch_advance(1);
        else e.ch_bake_step();
        ++this.metrics.steps;
        this.remember(tick,goal);
        this.cursor=tick;
        if (until!==Infinity) {
          const now=performance.now();
          // Frame intervals can mix a restore, fresh simulation and
          // drawing. Only measure newly simulated ticks here.
          ++this.metrics.timedTicks;
          this.metrics.tickTimeMs+=now-start;
          this.stepMs=this.stepMs ? .65*this.stepMs+.35*(now-start) : now-start;
          if (tick<goal && now>=until) {
            if (!rendered) e.ch_skin();
            break;
          }
        }
      }
      if (!rendered) e.ch_cache_show();
      if (this.viewWords && this.cursor && !fast) {
        const saved=this.grid.get(this.cursor) || this.nearby.get(this.cursor);
        if (saved && !saved.complete) this.display(saved,false);
      }
    }
    // Include partial seeks that ran out of their playback time slice.
    this.intermediate.delete(this.cursor);
    ++r.shapeVersion;
    return this.cursor;
  }
}
