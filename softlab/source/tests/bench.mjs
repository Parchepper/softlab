// Node benchmark of the real WASM. Excludes browser compositing and GPU execution.
import { readFileSync as read } from 'node:fs';
import { Rig } from '../web/rig.js';
const path = process.argv[2] || 'web/Mica.glb';
const data = read(path);
const bin = read(process.argv[3] || 'dist/character.wasm');
const wasm = new WebAssembly.Module(bin);
const r = await Rig.load(Uint8Array.from(data).buffer, path, wasm);
const e = r.e;
const clock = () => performance.now();
const median = (a) => [...a].sort((x, y) => x - y)[Math.floor(a.length * 0.5)];
r.partWeights('mesh:2', 'replace');
console.log({ model: path, wasm: bin.length, n: r.n, faces: r.f, selected: r.totalSelected });
const N = +process.env.FRAMES || 45;
function bench(label, fn, steps = 2) {
  r.changeMotion('clip-0');
  const ms = [[], [], [], []];
  for (let i = 0; i < N + 10; i++) {
    const t = clock();
    r.poseAt((i * steps) / 120);
    const u = clock();
    e.ch_step(steps, 0.28, 0.22, 0.45, 0.48, 0.16);
    const v = clock();
    fn(i);
    const w = clock();
    if (i >= 10) [u - t, v - u, w - v, w - t].forEach((val, j) => ms[j].push(val));
  }
  console.log(
    label,
    '(medians in ms)',
    Object.fromEntries(
      ['skin', 'physics', 'drawPrepOrSoftware', 'total'].map((k, j) => [
        k,
        Number(median(ms[j]).toFixed(2)),
      ]),
    ),
  );
}
bench('Software 1040×750', () => e.ch_render(1040, 750, 170, 0, 0.062, 0, 0, 0, 1));
bench('Software 624×450', () => e.ch_render(624, 450, 102, 0, 0.062, 0, 0, 0, 1));
if (e.ch_normals) {
  console.log(
    'Reduced faces',
    r.previewFaces,
    'Dynamic GPU bytes per frame (full / fast)',
    r.world.byteLength * 2,
    r.compact?.stream.byteLength ?? r.world.byteLength * 2,
  );
  bench('Fast software 624×450', () => e.ch_render(624, 450, 102, 0, 0.062, 0, 0, 0, 1, +!!r.previewFaces));
  bench('WebGL CPU prep (full)', () => e.ch_normals(0));
  if (r.previewFaces)
    bench('WebGL CPU prep (fast)', () => {
      e.ch_normals(1);
      if (r.compact) e.ch_stream();
    });
}
r.partWeights('bone:1', 'replace');
console.log('Spine selection', r.totalSelected);
bench('Solver only, spine', () => {});
r.mask.fill(1);
r.updateWeights();
bench('Solver only, full', () => {});
