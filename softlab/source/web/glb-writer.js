// Keep the original BIN payload (skins, textures, materials and animation
// data) byte-for-byte. Only new accessors and the JSON are generated.
function check(value, message) {
  if (!value) throw Error(message);
}
function range(array, width) {
  const min = Array(width).fill(Infinity),
    max = Array(width).fill(-Infinity);
  for (let j = 0; j < array.length; j++) {
    const x = array[j],
      k = j % width;
    if (!Number.isFinite(x)) throw Error('A non-finite value was found in the animation.');
    if (x < min[k]) min[k] = x;
    if (x > max[k]) max[k] = x;
  }
  return { min, max };
}
export class GLBWriter {
  constructor(bytes) {
    const header = new DataView(bytes),
      length = header.getUint32(12, true);
    this.doc = JSON.parse(new TextDecoder().decode(new Uint8Array(bytes, 20, length)));
    const doc = this.doc;
    check(
      doc.buffers?.length === 1 &&
        !doc.buffers[0].uri &&
        length + 28 <= bytes.byteLength &&
        header.getUint32(24 + length, true) === 0x004e4942,
      'Baking needs a self-contained GLB with one embedded binary buffer. Export it without compression.',
    );
    const bin = header.getUint32(20 + length, true);
    check(
      bin >= doc.buffers[0].byteLength && bin + length + 28 === bytes.byteLength && !(bin % 4),
      'The GLB has an invalid or unsupported binary chunk.',
    );
    this.chunks = [new Uint8Array(bytes, 28 + length, bin)];
    this.size = bin;
    doc.bufferViews ??= [];
    doc.animations ??= [];
    this.empty = new Map();
  }
  view(array) {
    const d = this.doc,
      view = { buffer: 0, byteOffset: this.size, byteLength: array.byteLength };
    this.chunks.push(array);
    this.size += array.byteLength;
    const padding = (4 - (this.size % 4)) % 4;
    if (padding) {
      this.chunks.push(new Uint8Array(padding));
      this.size += padding;
    }
    check(
      this.size <= 384 * 1024 * 1024,
      'This bake exceeds the export memory budget. Reduce the sample rate or region size.',
    );
    return d.bufferViews.push(view) - 1;
  }
  floats(array, width = 1) {
    const type = ['', 'SCALAR', 'VEC2', 'VEC3', 'VEC4'][width];
    const info = range(array, width);
    return (
      this.doc.accessors.push({
        bufferView: this.view(array),
        componentType: 5126,
        count: array.length / width,
        type,
        ...info,
      }) - 1
    );
  }
  // A missing bufferView means an initially zero-filled glTF accessor.
  // Share sparse index lists across all the frames of each primitive.
  vectorWriter(ids, count) {
    const sparse = ids.length < count;
    const indices =
      sparse && ids.length
        ? {
            bufferView: this.view(ids),
            componentType: ids.BYTES_PER_ELEMENT === 2 ? 5123 : 5125,
          }
        : null;
    return (array) => {
      if (!ids.length && this.empty.has(count)) return this.empty.get(count);
      const { min, max } = range(array, 3);
      const info = { componentType: 5126, count, type: 'VEC3', min, max };
      if (!sparse) info.bufferView = this.view(array);
      else {
        for (let j = 0; j < 3; j++) {
          min[j] = Math.min(min[j], 0);
          max[j] = Math.max(max[j], 0);
        }
        if (indices) info.sparse = { count: ids.length, indices, values: { bufferView: this.view(array) } };
      }
      const id = this.doc.accessors.push(info) - 1;
      if (!ids.length) this.empty.set(count, id);
      return id;
    };
  }
  finish() {
    this.doc.buffers[0].byteLength = this.size;
    const json = new TextEncoder().encode(JSON.stringify(this.doc));
    const padding = new Uint8Array((4 - (json.length % 4)) % 4).fill(32);
    const j = json.length + padding.length;
    const h = new Uint32Array([0x46546c67, 2, 28 + j + this.size, j, 0x4e4f534a]);
    const b = new Uint32Array([this.size, 0x004e4942]);
    return new Blob([h, json, padding, b, ...this.chunks], { type: 'model/gltf-binary' });
  }
}

// Sum triangle area normals in local mesh coordinates. Differences are
// evaluated against the undeformed surface so authored smoothing survives.
function sums(xyz, faces, out, invLength) {
  out.fill(0);
  for (let j = 0; j < faces.length; j += 3) {
    const a = faces[j],
      b = faces[j + 1],
      c = faces[j + 2];
    const x = xyz[b] - xyz[a],
      y = xyz[b + 1] - xyz[a + 1],
      z = xyz[b + 2] - xyz[a + 2];
    const u = xyz[c] - xyz[a],
      v = xyz[c + 1] - xyz[a + 1],
      w = xyz[c + 2] - xyz[a + 2];
    const nx = y * w - z * v,
      ny = z * u - x * w,
      nz = x * v - y * u;
    for (let i = j; i < j + 3; i++) {
      const q = faces[i];
      out[q] += nx;
      out[q + 1] += ny;
      out[q + 2] += nz;
    }
  }
  for (let j = 0; j < out.length; j += 3) {
    const l = Math.sqrt(out[j] * out[j] + out[j + 1] * out[j + 1] + out[j + 2] * out[j + 2]);
    if (invLength) invLength[j / 3] = l > 1e-18 ? 1 / l : 0;
    if (l > 0) {
      out[j] /= l;
      out[j + 1] /= l;
      out[j + 2] /= l;
    }
  }
}
// A compressed animation mixes many signed displacement fields at once.
// Differentiate the area-weighted surface normal at the original geometry,
// so the correction target cancels on normals as well as positions. Normal
// deltas computed independently at each extreme would introduce a bias.
function normalDerivative(base, faces, delta, out, rest, invLength) {
  out.fill(0);
  for (let j = 0; j < faces.length; j += 3) {
    const a = faces[j],
      b = faces[j + 1],
      c = faces[j + 2];
    const ux = base[b] - base[a],
      uy = base[b + 1] - base[a + 1],
      uz = base[b + 2] - base[a + 2];
    const vx = base[c] - base[a],
      vy = base[c + 1] - base[a + 1],
      vz = base[c + 2] - base[a + 2];
    const dx = delta[b] - delta[a],
      dy = delta[b + 1] - delta[a + 1],
      dz = delta[b + 2] - delta[a + 2];
    const ex = delta[c] - delta[a],
      ey = delta[c + 1] - delta[a + 1],
      ez = delta[c + 2] - delta[a + 2];
    const x = dy * vz - dz * vy + uy * ez - uz * ey;
    const y = dz * vx - dx * vz + uz * ex - ux * ez;
    const z = dx * vy - dy * vx + ux * ey - uy * ex;
    for (let k = j; k < j + 3; k++) {
      const i = faces[k];
      out[i] += x;
      out[i + 1] += y;
      out[i + 2] += z;
    }
  }
  for (let i = 0; i < out.length; i += 3) {
    const dot = out[i] * rest[i] + out[i + 1] * rest[i + 1] + out[i + 2] * rest[i + 2];
    for (let j = i; j < i + 3; j++) out[j] = (out[j] - rest[j] * dot) * invLength[i / 3];
  }
}

export function shapeWriter(writer, r, part, primitive, linear = false, coverage) {
  const { begin, v, first, faces, attr } = part;
  const Index = v > 65535 ? Uint32Array : Uint16Array;
  const active = [],
    ring = new Uint8Array(v);
  for (let i = 0; i < v; i++)
    if ((coverage || r.strength)[begin + i] > 0.001) {
      ring[i] = 1;
      active.push(i);
    }
  const writePos = writer.vectorWriter(new Index(active), v);
  const dst = (primitive.targets ??= []);
  let xyz, base, tri, rest, deltaNormals, normalIds, writeNormals, invLength;
  if (attr.normal && active.length) {
    tri = new Uint32Array(faces * 3);
    for (let j = 0; j < tri.length; j += 3) {
      const i = 3 * first + j;
      const a = r.indices[i] - begin,
        b = r.indices[i + 1] - begin,
        c = r.indices[i + 2] - begin;
      tri[j] = 3 * a;
      tri[j + 1] = 3 * b;
      tri[j + 2] = 3 * c;
      if (ring[a] === 1 || ring[b] === 1 || ring[c] === 1) {
        if (!ring[a]) ring[a] = 2;
        if (!ring[b]) ring[b] = 2;
        if (!ring[c]) ring[c] = 2;
      }
    }
    normalIds = [];
    for (let i = 0; i < v; i++) if (ring[i]) normalIds.push(i);
    writeNormals = writer.vectorWriter(new Index(normalIds), v);
    xyz = new Float32Array(3 * v);
    for (let i = 0; i < v; i++) {
      xyz[i * 3] = attr.position.getX(i);
      xyz[i * 3 + 1] = attr.position.getY(i);
      xyz[i * 3 + 2] = attr.position.getZ(i);
    }
    base = xyz.slice();
    rest = new Float32Array(3 * v);
    deltaNormals = new Float32Array(3 * v);
    if (linear) {
      invLength = new Float32Array(v);
      xyz.fill(0);
    }
    sums(base, tri, rest, invLength);
  }
  return (local) => {
    const deltas = new Float32Array(active.length * 3);
    for (let j = 0; j < active.length; j++) {
      const i = active[j] * 3,
        k = 3 * begin + i;
      for (let q = 0; q < 3; q++) {
        deltas[j * 3 + q] = local[k + q];
        if (xyz) xyz[i + q] = linear ? local[k + q] : base[i + q] + local[k + q];
      }
    }
    const target = { POSITION: writePos(deltas) };
    if (xyz) {
      if (linear) normalDerivative(base, tri, xyz, deltaNormals, rest, invLength);
      else sums(xyz, tri, deltaNormals);
      const n = new Float32Array(normalIds.length * 3);
      for (let j = 0; j < normalIds.length; j++) {
        const i = normalIds[j],
          k = 3 * i;
        if (linear) {
          n[j * 3] = deltaNormals[k];
          n[j * 3 + 1] = deltaNormals[k + 1];
          n[j * 3 + 2] = deltaNormals[k + 2];
          continue;
        }
        const a = attr.normal.getX(i),
          b = attr.normal.getY(i),
          c = attr.normal.getZ(i);
        const x = a + (deltaNormals[k] - rest[k]),
          y = b + (deltaNormals[k + 1] - rest[k + 1]),
          z = c + (deltaNormals[k + 2] - rest[k + 2]);
        const scale = 1 / (Math.sqrt(x * x + y * y + z * z) || 1);
        n[j * 3] = x * scale - a;
        n[j * 3 + 1] = y * scale - b;
        n[j * 3 + 2] = z * scale - c;
      }
      target.NORMAL = writeNormals(n);
    }
    dst.push(target);
  };
}
