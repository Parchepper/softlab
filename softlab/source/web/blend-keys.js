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
    id = rig.blenderLink?.target?.clips?.[index]?.id || rig.projectIds?.[index] || 'source:' + rig.id + ':' + index;
  }
  if (!(duration >= 1 / 120 && duration <= 3600)) return null;
  return { id, duration, ticks: Math.round(duration * 120) };
}

// Older setups used a display name and an occurrence counter. Never assume
// that the order of two identically named actions survived a fresh export.
export function associateTracks(rig, tracks, choose = globalThis.prompt?.bind(globalThis)) {
  const used = new Set(tracks.map(t => t.id));
  for (const track of tracks) {
    const old = /^clip:(\d+):([\s\S]*)$/.exec(track.id);
    if (!old) continue;
    const matches = rig.clips.map((c, i) => ({ name: c.name || '', i, spec: motionSpec(rig, 'clip-' + i) }))
      .filter(v => v.name === old[2] && v.spec && rig.blenderLink?.target?.clips?.[v.i]?.kind !== 'AMBIGUOUS');
    let match;
    if (matches.length === 1 && old[1] === '0' &&
        !tracks.some(t => t.id !== track.id && t.id.replace(/^clip:\d+:/, '') === old[2])) {
      match = matches[0];
    } else if (matches.length && choose) {
      const options = matches.filter(v => !used.has(v.spec.id));
      if (options.length) {
        const selected = choose('Choose the source number for the saved blend keys of “' + old[2] +
          '” (old take ' + (Number(old[1]) + 1) + '). Cancel to keep the keys unassigned.\n' +
          options.map(v => (v.i+1) + ' · ' + v.name + ' · ' + v.spec.duration.toFixed(2) + ' s').join('\n'));
        match = options.find(v => String(v.i+1) === selected?.trim());
      }
    }
    if (!match || used.has(match.spec.id)) continue;
    track.id = match.spec.id;
    used.add(track.id);
  }
  return tracks;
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
