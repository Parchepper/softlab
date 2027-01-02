// Keep ordinary bakes in the dense per-mesh cache. For larger recordings,
// use immutable Blob chunks with one small staging page. No file handles,
// object URLs or persistent site storage. A browser may keep blobs in RAM,
// so cap the entire recording as well as the size of each read.
const MiB = 1024 ** 2;
export const directBytes = 48 * MiB;
const pageBytes = 4 * MiB;
function chunkLimit() {
  if (typeof Blob !== 'function' || typeof Blob.prototype.arrayBuffer !== 'function') return 0;
  const device = globalThis.navigator?.deviceMemory || 8;
  return (device <= 2 ? 0 : device <= 4 ? 80 : 192) * MiB;
}

export function samplePlan(plan) {
  const bytes = plan.compressed ? 12 * plan.active * plan.frames : 0;
  const mode = !bytes ? 'direct' : plan.cached ? 'memory' : bytes <= chunkLimit() ? 'chunks' : 'replay';
  const page = mode === 'chunks' ? Math.min(bytes, Math.max(pageBytes, 12 * plan.active)) : 0;
  // Sample storage only. Excludes PCA basis, weights, source rig and output.
  return { mode, bytes, passes: mode === 'replay' ? 2 : 1, storage: mode === 'replay' ? 0 : bytes + page };
}

export function sampleText({mode, bytes, passes, storage}) {
  const size = n => (n / MiB).toFixed(1) + ' MiB';
  if (mode === 'direct') return '1 simulation pass';
  if (mode === 'replay') return '2 simulation passes · replay avoids storing ' + size(bytes) + ' of samples';
  return passes + ' simulation pass · ' + size(storage) + (mode === 'memory' ? ' sample cache' : ' temporary chunks, replay if unavailable');
}

// Frame layout follows the same mesh order as the compression groups.
// Capture the gathered Float32 displacements before orthogonalization.
// Never retain the WebAssembly view, which changes on the very next tick.
export class SampleChunks {
  constructor(plan, groups) {
    this.frames = plan.frames;
    this.bases = Array.from(groups.values(), group => group.fit);
    this.width = this.bases.reduce((n, fit) => n + fit.scratch.length, 0);
    this.count = this.offset = 0;
    this.pages = [];
    const stride = 4 * this.width;
    if (!stride || stride * this.frames > chunkLimit()) return;
    const step = Math.max(1, Math.floor(pageBytes / stride));
    try { this.page = new Float32Array(Math.min(step, this.frames) * this.width); }
    catch { this.clear(); }
  }

  record(sample) {
    if (!this.page) return;
    if (sample !== this.count || sample >= this.frames) return this.clear();
    for (const fit of this.bases) {
      this.page.set(fit.scratch, this.offset);
      this.offset += fit.scratch.length;
    }
    ++this.count;
    if (this.offset === this.page.length || this.count === this.frames) {
      try {
        this.pages.push(new Blob([this.page.subarray(0, this.offset)]));
        this.offset = 0;
        if (this.count === this.frames) this.page = null;
      } catch { this.clear(); }
    }
  }

  get ready() { return this.count === this.frames && this.pages.length > 0; }

  async project(pulse, checkAbort) {
    if (!this.ready) return false;
    let sample = 0;
    for (let j = 0; j < this.pages.length; ++j) {
      checkAbort();
      let data;
      try { data = new Float32Array(await this.pages[j].arrayBuffer()); }
      catch { return false; }
      checkAbort();
      if (data.byteLength !== this.pages[j].size || data.length % this.width) return false;
      this.pages[j] = null;
      for (let offset = 0; offset < data.length; ++sample) {
        for (const fit of this.bases) {
          const end = offset + fit.scratch.length;
          fit.projectFrame(sample, data.subarray(offset, end));
          offset = end;
        }
        await pulse(sample + 1);
      }
    }
    return sample === this.frames;
  }

  clear() {
    this.page = null;
    this.pages.length = 0;
    this.bases.length = 0;
  }
}
