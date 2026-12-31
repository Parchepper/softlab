// Build a display-only index buffer. Element indices still point into the
// original simulated vertex buffer. No skin or weight data is downsampled.
import { MeshoptSimplifier as simplify } from 'meshoptimizer/meshopt_simplifier.module.js';
export async function preparePreview(r) {
  r.previewFaces = 0;
  if (!r.previewIndices || r.f < 65000 || !simplify.supported) return;
  try {
    await simplify.ready;
    const ratio = Math.min(0.55, 62000 / r.f);
    let first = 0;
    for (let j = 0; j < r.parts.length; ++j) {
      const p = r.parts[j];
      const src = r.indices.subarray(3 * p.first, 3 * (p.first + p.faces));
      const target = Math.max(240, Math.round(p.faces * ratio));
      let output = src;
      if (target < p.faces * 0.82) {
        // Preserve primitive/UV boundaries. Put each part in its own index
        // space so preprocessing memory scales with the largest part.
        const local = Uint32Array.from(src, (x) => x - p.begin);
        const pos = r.pose.subarray(3 * p.begin, 3 * (p.begin + p.v));
        const [idx] = simplify.simplify(local, pos, 3, 3 * target, 0.009, ['LockBorder']);
        if (
          idx.length >= 3 &&
          idx.length % 3 === 0 &&
          idx.length < src.length &&
          idx.every((x) => x < p.v)
        ) {
          for (let k = 0; k < idx.length; k++) idx[k] += p.begin;
          output = idx;
        }
      }
      r.previewIndices.set(output, first * 3);
      r.previewRanges[j * 2] = first;
      r.previewRanges[j * 2 + 1] = output.length / 3;
      first += output.length / 3;
    }
    if (first < r.f * 0.95) {
      r.previewFaces = first;
      if (r.e.ch_compact) r.compact = remap(r);
    }
  } catch (error) {
    // A bad proxy should never prevent editing the original mesh.
    console.warn('Using full-resolution topology.', error);
  }
}

// Only positions, normals and mask values referenced by the reduced mesh
// cross the CPU/GPU boundary in fast playback. Keep the original indices
// for the CPU rasterizer. Low-reduction models use the regular buffers.
function remap(r) {
  const idx = r.previewIndices.subarray(0, r.previewFaces * 3);
  const active = new Uint8Array(r.n);
  for (let k = 0; k < idx.length; k++) active[idx[k]] = 1;
  let n = 0;
  for (let k = 0; k < active.length; k++) n += active[k];
  if (!n || n > Math.min(160000, Math.floor(r.n / 2))) return null;
  const ids = new Int32Array(r.e.memory.buffer, r.e.ch_ptr(32), n);
  const stream = new Float32Array(r.e.memory.buffer, r.e.ch_ptr(33), n * 7);
  const colors = new Uint32Array(n),
    uvs = new Float32Array(2 * n);
  const map = new Uint32Array(r.n);
  for (let i = 0, j = 0; i < r.n; ++i)
    if (active[i]) {
      ids[j] = i;
      map[i] = j;
      colors[j] = r.colors[i];
      uvs[2 * j] = r.uvs[2 * i];
      uvs[2 * j + 1] = r.uvs[2 * i + 1];
      ++j;
    }
  const indices = idx.map((i) => map[i]);
  if (r.e.ch_compact(n) !== n) return null;
  return { ids, indices, stream, colors, uvs };
}
