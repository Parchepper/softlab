// glTF provides one weights sampler per node. Preserve keys between bake
// samples (for example a blink), while interpolating only physics there.
// Cubic curves are split at their value and derivative. Their physics
// tangents are the slopes of the adjacent linear segments.
export async function mergeExpressions(r, sampler, old, physicsTimes, physics, width) {
  const keys = await r.sourceAccessor(sampler.input);
  const original = await r.sourceAccessor(sampler.output);
  const step = sampler.interpolation === 'STEP';
  const cubic = sampler.interpolation === 'CUBICSPLINE';
  const stride = cubic ? 3 : 1;
  if (!old || keys.itemSize !== 1 || original.itemSize !== 1 ||
      !keys.count || original.count !== keys.count * old * stride)
    throw Error('Invalid expression sampler on a selected mesh.');
  const time = i => keys.getX(i);
  // Both clocks are sorted. Merge into bounded Float32 storage to avoid a
  // boxed Set and a second sort on long facial capture recordings.
  const union = new Float32Array(physicsTimes.length + keys.count * (step ? 2 : 1));
  let count = 0, next = 0;
  function append(t) {
    if (!count || union[count - 1] !== t) union[count++] = t;
  }
  function insert(t) {
    while (next < physicsTimes.length && physicsTimes[next] <= t) append(physicsTimes[next++]);
    append(t);
  }
  const bits = new Uint32Array(1), value = new Float32Array(bits.buffer);
  for (let i = 0; i < keys.count; ++i) {
    const t = time(i);
    if (!Number.isFinite(t) || t < 0 || (i && t <= time(i - 1)))
      throw Error('Expression keys must have increasing, nonnegative times.');
    // A shared STEP sampler would hold the physics still between samples.
    // Put the old value immediately before each step, then key the change.
    if (step && i) {
      let before = Math.fround(t - Math.min(.0001, (t - time(i - 1)) / 2));
      // After 2048 seconds 0.1 ms can round back to the same Float32 key.
      // Select the previous representable time to avoid a whole-frame ramp.
      if (before === t && t > 0) {
        value[0] = t;
        bits[0]--;
        before = value[0];
      }
      insert(before);
    }
    insert(t);
  }
  while (next < physicsTimes.length) append(physicsTimes[next++]);
  const times = union.subarray(0, count);
  const values = new Float32Array(times.length * stride * width);
  let a = 0, p = 0;
  for (let i = 0; i < times.length; ++i) {
    const t = times[i];
    while (a + 1 < keys.count && time(a + 1) <= t) a++;
    while (p + 1 < physicsTimes.length && physicsTimes[p + 1] <= t) p++;
    const dst = (i * stride + (cubic ? 1 : 0)) * width;
    const b = Math.min(a + 1, keys.count - 1);
    const dt = time(b) - time(a);
    const u = !dt || step ? 0 : Math.max(0, (t - time(a)) / dt);
    for (let k = 0; k < old; ++k) {
      const left = (a * stride + (cubic ? 1 : 0)) * old + k, right = left + stride * old;
      const x = original.getX(left);
      if (u === 0) {
        values[dst + k] = x;
        if (cubic && t === time(a)) {
          if (a) values[dst + k - width] = original.getX(left - old);
          if (b !== a) values[dst + k + width] = original.getX(left + old);
        }
        continue;
      }
      const diff = original.getX(right) - x;
      if (!cubic) values[dst + k] = x + diff * u;
      else {
        const m = dt * original.getX(left + old), n = dt * original.getX(right - old);
        const c2 = 3 * diff - 2 * m - n, c3 = m + n - 2 * diff;
        values[dst + k] = x + u * (m + u * (c2 + u * c3));
        const slope = (m + u * (2 * c2 + 3 * u * c3)) / dt;
        values[dst + k - width] = values[dst + k + width] = slope;
      }
    }
    const q = Math.min(p + 1, physicsTimes.length - 1);
    const fraction = q === p ? 0 : (t - physicsTimes[p]) / (physicsTimes[q] - physicsTimes[p]);
    for (let k = old; k < width; ++k) {
      const x = physics[p * width + k], y = physics[q * width + k];
      values[dst + k] = x + (y - x) * fraction;
      if (cubic && i) {
        const prev = dst + k - 3 * width;
        const slope = (values[dst + k] - values[prev]) / (t - times[i - 1]);
        values[dst + k - width] = values[prev + width] = slope;
      }
    }
  }
  return { times, values, interpolation: cubic ? 'CUBICSPLINE' : 'LINEAR' };
}
