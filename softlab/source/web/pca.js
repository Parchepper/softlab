// Low-rank approximation of local displacements around the unchanged skin.
// X has one column per output time. Build a small randomized range sketch
// and perform uncentered PCA in that subspace. No frame-by-frame Gram
// matrix or unbounded position cache is needed.
function dot(a, b) {
  let s = 0;
  for (let i = 0; i < a.length; ++i) s += a[i] * b[i];
  return s;
}
function addScaled(out, a, scale) {
  for (let i = 0; i < out.length; ++i) out[i] += scale * a[i];
}
function norm2(a) {
  const total = dot(a, a);
  if (!Number.isFinite(total)) throw Error('Non-finite displacements in the bake. Check the rig transforms.');
  return total;
}

// Cyclic Jacobi rotations on a small, real symmetric Gram matrix.
// Store eigenvectors by column. Float64 keeps small modes separated.
async function principalAxes(gram, pulse) {
  const n = gram.length;
  const axes = gram.map((_, i) => {
    const v = new Float64Array(n);
    v[i] = 1;
    return v;
  });
  const threshold = Math.max(...gram.map((row, i) => row[i])) * 1e-13;
  for (let sweep = 0; sweep < 32; sweep++) {
    let changed = false;
    for (let i = 0; i < n; ++i) {
      for (let j = i + 1; j < n; ++j) {
        const a = gram[i],
          b = gram[j],
          h = a[j];
        if (Math.abs(h) <= threshold) continue;
        changed = true;
        const tau = (b[j] - a[i]) / (2 * h);
        const t = (tau < 0 ? -1 : 1) / (Math.abs(tau) + Math.hypot(1, tau));
        const c = 1 / Math.sqrt(1 + t * t),
          s = t * c;
        a[i] -= t * h;
        b[j] += t * h;
        b[i] = a[j] = 0;
        for (let k = 0; k < n; k++) {
          if (k !== i && k !== j) {
            const x = a[k],
              y = b[k];
            gram[k][i] = a[k] = c * x - s * y;
            gram[k][j] = b[k] = s * x + c * y;
          }
          const x = axes[i][k],
            y = axes[j][k];
          axes[i][k] = c * x - s * y;
          axes[j][k] = s * x + c * y;
        }
      }
      if ((i & 7) === 7) await pulse();
    }
    if (!changed) break;
  }
  return axes.map((axis, i) => ({ axis, energy: gram[i][i] })).sort((a, b) => b.energy - a.energy);
}

// One compensating target per eight axes keeps ordinary glTF weights
// nonnegative without doubling the target count for signed displacements.
export const axesPerBlock = 8;

export class MotionBasis {
  constructor(rig, parts, plan) {
    const vertices = [];
    for (const p of parts)
      for (let i = p.begin; i < p.begin + p.v; ++i) if ((plan.coverage || rig.strength)[i] > 0.001) vertices.push(i * 3);
    this.ids = new Uint32Array(vertices);
    this.count = plan.frames;
    this.limit = plan.modes;
    this.tolerance = plan.tolerance;
    // If several takes share axes, keep a separate error budget for each.
    // A long, energetic clip must not hide the error on a quiet one.
    this.ranges = plan.ranges?.map(range => ({ ...range, energy: 0, retained: 0 }));
    this.rangeIndex = 0;
    this.energy = 0;
    const width = this.ids.length * 3;
    const size = Math.min(width, this.count, plan.sketch);
    this.basis = Array.from({ length: size }, () => new Float32Array(width));
    this.scratch = new Float32Array(width);
    this.cache = plan.cached ? new Float32Array(width * this.count) : null;
    this.seed = 123456789;
  }

  gather(local) {
    const x = this.scratch,
      ids = this.ids;
    for (let i = 0, k = 0; i < ids.length; ++i) {
      const j = ids[i];
      x[k++] = local[j];
      x[k++] = local[j + 1];
      x[k++] = local[j + 2];
    }
    return x;
  }

  record(sample, local) {
    this.recordFrame(sample, this.gather(local));
  }

  recordFrame(sample, x) {
    const q = this.basis,
      n = q.length;
    const energy = norm2(x);
    this.energy += energy;
    if (this.ranges) {
      while (sample >= this.ranges[this.rangeIndex].end) this.rangeIndex++;
      this.ranges[this.rangeIndex].energy += energy;
    }
    if (this.cache) this.cache.set(x, sample * x.length);
    if (this.count === n) {
      q[sample].set(x);
      return;
    }
    // Sparse signed sketch. Independent lanes mix every frame into
    // the range, so late changes in motion can contribute to the fit.
    const lanes = Math.min(4, n);
    for (let i = 0; i < lanes; i++) {
      let seed = this.seed;
      seed ^= seed << 13;
      seed ^= seed >>> 17;
      seed ^= seed << 5;
      this.seed = seed;
      const index = i + lanes * ((seed >>> 1) % Math.ceil((n - i) / lanes));
      addScaled(q[index], x, seed & 1 ? 1 : -1);
    }
  }

  async orthogonalize(pulse) {
    const q = [];
    let largest = 0;
    for (const v of this.basis) {
      largest = Math.max(largest, norm2(v));
      // Reorthogonalization matters for nearly repeated animation cycles.
      for (let pass = 0; pass < 2; ++pass)
        for (const direction of q) {
          addScaled(v, direction, -dot(v, direction));
          if (v.length > 120000) await pulse();
        }
      const length2 = norm2(v);
      if (length2 > largest * 1e-12) {
        const scale = 1 / Math.sqrt(length2);
        for (let j = 0; j < v.length; ++j) v[j] *= scale;
        q.push(v);
      }
      await pulse();
    }
    this.basis = q;
    this.scores = q.map(() => new Float32Array(this.count));
  }

  project(sample, local) {
    const width = this.scratch.length;
    const x = this.cache ? this.cache.subarray(sample * width, (sample + 1) * width) : this.gather(local);
    this.projectFrame(sample, x);
  }

  projectFrame(sample, x) {
    for (let i = 0; i < this.basis.length; ++i) this.scores[i][sample] = dot(x, this.basis[i]);
  }

  async solve(pulse) {
    this.cache = null;
    const scores = this.scores;
    const gram = scores.map(() => new Float64Array(scores.length));
    for (let i = 0; i < scores.length; ++i) {
      for (let j = 0; j <= i; ++j) gram[i][j] = gram[j][i] = dot(scores[i], scores[j]);
      await pulse();
    }
    const pcs = await principalAxes(gram, pulse);
    const modes = [];
    let retained = 0;
    for (const { axis, energy } of pcs) {
      if (modes.length >= this.limit || energy <= this.energy * 1e-14) break;
      const values = new Float64Array(this.count);
      for (let i = 0; i < axis.length; ++i) addScaled(values, scores[i], axis[i]);
      let hi = 0,
        lo = 0;
      for (const x of values) {
        hi = Math.max(hi, x);
        lo = Math.min(lo, x);
      }
      // Flip the arbitrary axis sign to keep the correction small.
      if (-lo > hi) {
        for (let i = 0; i < axis.length; ++i) axis[i] *= -1;
        for (let i = 0; i < values.length; ++i) values[i] *= -1;
        [hi, lo] = [-lo, -hi];
      }
      if (hi > 0) modes.push({ axis, values, hi, lo });
      retained += energy;
      if (this.ranges) {
        for (const r of this.ranges)
          r.retained += norm2(values.subarray(r.start, r.end));
        if (this.ranges.every(r => r.retained >= r.energy * (1 - r.tolerance ** 2))) break;
      } else if (retained >= this.energy * (1 - this.tolerance ** 2)) break;
      await pulse();
    }
    this.scores = null;
    this.blocks = [];
    this.shapes = Math.max(1, modes.length);
    for (let k = 0; k < modes.length; k += axesPerBlock) {
      const group = modes.slice(k, k + axesPerBlock);
      const shift = group.some((m) => m.lo < 0);
      if (shift) this.shapes++;
      this.blocks.push({ group, shift });
    }
    // Projected energy excludes both sketch loss and discarded components.
    this.error = this.energy > 0 ? Math.sqrt(Math.max(0, 1 - retained / this.energy)) : 0;
    this.errors = this.ranges?.map(r =>
      r.energy > 0 ? Math.sqrt(Math.max(0, 1 - r.retained / r.energy)) : 0);
  }

  async emit(local, write, weights, width, old, pulse) {
    let index = old;
    const ids = this.ids;
    const correction = new Float32Array(this.scratch.length);
    function put(v, scale) {
      for (let i = 0, j = 0; i < ids.length; ++i) {
        const p = ids[i];
        local[p] = v[j++] * scale;
        local[p + 1] = v[j++] * scale;
        local[p + 2] = v[j++] * scale;
      }
      write(local);
    }
    for (const { group, shift } of this.blocks) {
      // For signed coefficients x_i, let b = max(0, max_i x_i / lo_i).
      // Send (hi_i - lo_i) * axis_i with weight (x_i - lo_i*b)/(hi_i-lo_i),
      // plus sum(lo_i * axis_i) with weight b. This reconstructs x exactly
      // in the retained subspace, with all weights zero at the rest pose.
      const bias = new Float64Array(this.count);
      for (const { values, lo } of group)
        if (lo < 0) {
          for (let j = 0; j < this.count; ++j) bias[j] = Math.max(bias[j], values[j] / lo);
        }
      correction.fill(0);
      for (const { axis, values, hi, lo } of group) {
        const direction = this.scratch;
        direction.fill(0);
        for (let i = 0; i < axis.length; i++) {
          addScaled(direction, this.basis[i], axis[i]);
          if (direction.length > 120000) await pulse();
        }
        if (lo < 0) addScaled(correction, direction, lo);
        put(direction, hi - lo);
        for (let i = 0; i < this.count; ++i)
          weights[i * width + index] = Math.min(1, Math.max(0, (values[i] - lo * bias[i]) / (hi - lo)));
        ++index;
        await pulse();
      }
      if (shift) {
        put(correction, 1);
        for (let i = 0; i < this.count; ++i) weights[i * width + index] = bias[i];
        ++index;
        await pulse();
      }
    }
    if (!this.blocks.length) put(correction, 0);
    this.basis = this.blocks = this.scratch = null;
  }
}
