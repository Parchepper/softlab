// Keys are on the solver clock, independent of playback speed and export FPS.
// Keep tracks for actions omitted from a particular Blender export.
export function motionSpec(rig, motion = rig.motion) {
  let id, duration;
  if (motion === 'sway') {
    id = motion;
    duration = Math.PI * 2 / 4.2;
  } else {
    const index = /^clip-\d+$/.test(motion) ? Number(motion.slice(5)) : -1;
    const clip = rig.clips[index];
    if (!clip) return null;
    duration = clip.duration;
    let occurrence = 0;
    for (let i = 0; i < index; i++) if (rig.clips[i].name === clip.name) occurrence++;
    id = 'clip:' + occurrence + ':' + (clip.name || '');
  }
  if (!(duration >= 1 / 120 && duration <= 3600)) return null;
  return { id, duration, ticks: Math.round(duration * 120) };
}

export function trackFor(rig, motion = rig.motion) {
  const spec = motionSpec(rig, motion);
  return spec && rig.regions?.blendTracks?.find(t => t.id === spec.id);
}

export function validateTracks(tracks = []) {
  const ids = new Set();
  let count = 0;
  const check = condition => { if (!condition) throw Error('Invalid preset blend keyframes.'); };
  check(Array.isArray(tracks) && tracks.length <= 256);
  return tracks.map(track => {
    check(track && typeof track.id === 'string' && track.id.length && track.id.length <= 512 && !ids.has(track.id));
    const { id, enabled, interpolation, keys } = track;
    ids.add(id);
    check(typeof enabled === 'boolean' && ['linear', 'smooth', 'hold'].includes(interpolation));
    check(Array.isArray(keys) && keys.length && (count += keys.length) <= 16000);
    let last = -1;
    return { id, enabled, interpolation, keys: keys.map(key => {
      check(Array.isArray(key) && key.length === 2);
      const [tick, value] = key;
      check(Number.isInteger(tick) && tick > last && tick <= 432000);
      check(Number.isInteger(value) && value >= 0 && value <= 100);
      last = tick;
      return [tick, value];
    }) };
  });
}

// Index of the first key strictly after this tick, including on a held step.
export function after(keys, tick) {
  let lo = 0, hi = keys.length;
  while (lo < hi) {
    const mid = (lo + hi) >> 1;
    if (keys[mid][0] <= tick) lo = mid + 1;
    else hi = mid;
  }
  return lo;
}

export function withKey(track, tick, value) {
  const keys = track.keys.slice(), i = after(keys, tick);
  if (keys[i - 1]?.[0] === tick) keys[i - 1] = [tick, value];
  else keys.splice(i, 0, [tick, value]);
  return { ...track, enabled: true, keys };
}

export function valueAt({ keys, interpolation }, tick) {
  const i = after(keys, tick);
  if (!i) return keys[0][1];
  const [left, a] = keys[i - 1];
  if (i === keys.length || tick === left || interpolation === 'hold') return a;
  const [right, b] = keys[i];
  const t = (tick - left) / (right - left);
  return a + (b - a) * (interpolation === 'smooth' ? t * t * (3 - 2 * t) : t);
}
