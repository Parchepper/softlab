// Store GLBs without recompressing textures. Build from Blob slices, so an
// entire second copy of the batch never has to occupy the JavaScript heap.
export const ZIP_LIMIT = 128 * 1024 * 1024;
const table = Uint32Array.from({ length: 256 }, (_, i) => {
  for (let k = 0; k < 8; ++k) i = i & 1 ? (i >>> 1) ^ 0xedb88320 : i >>> 1;
  return i;
});

export function canZip(files) {
  return files.length > 0 && files.length < 65535 &&
    files.reduce((total, f) => total + f.blob.size + 76 + 2 * f.job.filename.length, 22) <= ZIP_LIMIT;
}

export async function zipBakes(files, signal, progress = () => {}) {
  if (!canZip(files)) throw Error('Use the individual Save GLB buttons for this batch.');
  const seen = new Set();
  for (const { job } of files) {
    if (!/^SoftLab-[a-zA-Z0-9_-]+\.glb$/.test(job.filename) || seen.has(job.filename))
      throw Error('These files need distinct GLB filenames.');
    seen.add(job.filename);
  }
  return zipStored(files.map(({ job, blob }) => [job.filename, blob]), signal, progress);
}

export function crcStep(crc, chunk) {
  for (let j = 0; j < chunk.length; ++j) crc = (crc >>> 8) ^ table[(crc ^ chunk[j]) & 255];
  return crc;
}

// A project keeps the same immutable source Blob across recovery saves.
// Only writes share the checksum. Opening a file always checks its bytes.
const modelCrc = new WeakMap();

// Both formats use uncompressed, fixed-size, single-disk ZIP entries.
export async function zipStored(files, signal, progress = () => {}) {
  const data = [], directory = [];
  let offset = 0, length = 0;
  for (const [i, [filename, blob]] of files.entries()) {
    const name = new TextEncoder().encode(filename);
    const reuse = filename === 'source.glb' && blob instanceof Blob;
    if (signal?.aborted) throw new DOMException('Cancelled', 'AbortError');
    let crc = reuse ? modelCrc.get(blob) : undefined;
    if (crc !== undefined) {
      progress((i + 1) / files.length);
    } else {
      crc = -1;
      for (let p = 0, step = 1024 * 1024; p < blob.size; p += step) {
        const chunk = new Uint8Array(await blob.slice(p, p + step).arrayBuffer());
        if (signal?.aborted) throw new DOMException('Cancelled', 'AbortError');
        crc = crcStep(crc, chunk);
        progress((i + Math.min(1, (p + step) / blob.size)) / files.length);
      }
      if (reuse) modelCrc.set(blob, crc);
    }
    if (signal?.aborted) throw new DOMException('Cancelled', 'AbortError');
    const header = new Uint8Array(30), h = new DataView(header.buffer);
    h.setUint32(0, 0x04034b50, true);
    h.setUint16(4, 20, true);
    h.setUint16(12, 33, true); // 1980-01-01, first valid DOS date
    h.setUint32(14, ~crc, true);
    h.setUint32(18, blob.size, true);
    h.setUint32(22, blob.size, true);
    h.setUint16(26, name.length, true);
    data.push(header, name, blob);
    const center = new Uint8Array(46), c = new DataView(center.buffer);
    c.setUint32(0, 0x02014b50, true);
    c.setUint16(4, 20, true);
    center.set(header.subarray(4), 6);
    c.setUint32(42, offset, true);
    directory.push(center, name);
    length += center.length + name.length;
    offset += header.length + name.length + blob.size;
  }
  const end = new Uint8Array(22), e = new DataView(end.buffer);
  e.setUint32(0, 0x06054b50, true);
  e.setUint16(8, files.length, true);
  e.setUint16(10, files.length, true);
  e.setUint32(12, length, true);
  e.setUint32(16, offset, true);
  return new Blob([...data, ...directory, end], { type: 'application/zip' });
}
