// Frame numbers are clip-local. Use absolute positions on the 120 Hz
// simulation clock so repeated moves at 25 or 29.97 fps cannot drift.
const standard = [24,25,30,48,50,60,100,120,24000/1001,30000/1001,60000/1001];
const detected = new WeakMap();

function sampleRate(clip) {
  if (!clip) return 0;
  if (detected.has(clip)) return detected.get(clip);
  let best = 0, longest = 0;
  for (const { times } of clip.tracks) {
    if (times.length < 6 || times.length <= longest) continue;
    const last = times.length - 1;
    const rate = last / (times[last] - times[0]);
    const candidate = standard.reduce((a,b) => Math.abs(rate-a) <= Math.abs(rate-b) ? a : b);
    if (Math.abs(candidate - rate) > .004) continue;
    // Sparse keys are not reliable evidence for a clip's frame rate.
    if (times.some((t,i) => Math.abs(t - times[0] - i/candidate) > .0007)) continue;
    best = candidate;
    longest = times.length;
  }
  detected.set(clip,best);
  return best;
}
export function automaticRate(rig) {
  const scene = rig.blenderLink?.target?.fps;
  if (scene >= 1 && scene <= 120 && Number.isFinite(scene)) return { fps: scene, source: 'Blender scene' };
  const clip = /^clip-\d+$/.test(rig.motion) ? rig.clips[+rig.motion.slice(5)] : null;
  const fps = sampleRate(clip);
  return { fps: fps || 30, source: fps ? 'Uniform animation samples' : 'Default' };
}

export function frameClock(spec, fps) {
  const { duration, ticks } = spec;
  const samples = duration * fps;
  let intervals = Math.min(ticks, Math.max(1, Math.ceil(samples - Math.max(.0001, samples * 1e-7))));
  // If a partial final frame rounds to the same tick as the previous
  // frame, expose one endpoint instead of two indistinguishable frames.
  if (Math.round((intervals - 1) * 120 / fps) >= ticks) intervals--;
  const end = intervals + 1;
  function tickOf(frame) {
    const n = Math.max(1, Math.round(frame));
    if (n >= end) return ticks;
    return Math.min(ticks - 1, Math.round((n - 1) * 120 / fps));
  }
  function frameAt(tick) {
    if (tick >= ticks) return end;
    return Math.min(end-1, 1 + Math.round(tick * fps / 120));
  }
  function step(tick, direction) {
    const n = frameAt(tick);
    const relative = (tickOf(n) - tick) * direction;
    return tickOf(relative > 0 ? n : n + direction);
  }
  return { end, tickOf, frameAt, step };
}
