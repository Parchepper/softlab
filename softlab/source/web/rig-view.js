import { contactKey } from './fabric-ui.js';
import { RigGL } from './rig-gl.js';
import { pinField,commitPins } from './clothing-profiles.js';
import { Viewer } from './view.js';
import { Vector3 } from 'three';
const $ = (id) => document.getElementById(id);
const clamp = (v, min, max) => Math.min(max, Math.max(min, v));

export class RigView extends Viewer {
  constructor(editor) {
    super($('rigScene'));
    this.owner = editor;
    this.mode = 0;
    this.bones = false;
    this.grid = true;
    this.cursor = $('brushCursor');
    this.quality = 'auto';
    this.gpu = null;
    this.glCanvas = document.createElement('canvas');
    for (const canvas of [this.floor, this.layer, this.glCanvas]) {
      canvas.className = 'rigLayer';
      canvas.setAttribute('aria-hidden', 'true');
      this.el.before(canvas);
    }
    this.glCanvas.addEventListener('webglcontextlost', (event) => {
      event.preventDefault();
      this.gpu = null;
      this.useSoftware();
    });
    this.glCanvas.addEventListener('webglcontextrestored', () => {
      if (this.rig) this.initGraphics();
    });
    this.listen();
  }
  attach(rig) {
    this.rig = rig;
    this.heatKey = this.fabricHeat = null;
    this.markerVersion = -1;
    this.markerVisible = null;
    this.pointers.clear();
    this.drag = null;
    this.image = this.originalImage = null;
    this.pickKey = this.overlayKey = null;
    this.owner.comparison.reset();
    this.autoFast = rig.f > 500000;
    this.initGraphics();
    this.home();
  }
  home() {
    this.yaw = 0;
    this.pitch = 0.062;
    this.zoom = 1;
    this.camera = [0, 0, 0];
    this.dirty = true;
  }
  magnify(factor, x, y = this.h / 2) {
    const before = this.zoom;
    this.zoom = clamp(before * factor, 0.3, 22);
    if (this.scale && x !== undefined) {
      const center = x < this.splitX ? this.splitX / 2 : (this.w + this.splitX) / 2;
      this.pan((x - center) * (1 - before / this.zoom), (y - this.h / 2) * (1 - before / this.zoom));
    }
    this.dirty = true;
  }
  focus() {
    const r = this.rig;
    if (!r.totalSelected) return;
    const lo = [Infinity, Infinity, Infinity],
      hi = [-Infinity, -Infinity, -Infinity];
    for (const [j,part] of r.parts.entries()) {
      if (!r.isVisible(j)) continue;
      for (let i=part.begin, end=i+part.v; i<end; ++i) if (r.mask[i] > 0.001) {
        for (let j = 0; j < 3; j++) {
          const v = r.world[i * 3 + j];
          lo[j] = Math.min(lo[j], v);
          hi[j] = Math.max(hi[j], v);
        }
      }
    }
    if (!Number.isFinite(lo[0])) return this.owner.notify('Show a painted mesh to frame its weights.');
    this.camera = lo.map((x, i) => (x + hi[i]) * 0.5);
    const span = Math.max(0.1, ...hi.map((x, i) => x - lo[i]));
    this.zoom = clamp((Math.min(this.fitWidth, this.h) * 0.59) / (span * this.baseScale), 0.35, 16);
    this.dirty = true;
  }
  pan(dx, dy) {
    if (!this.scale) return;
    this.camera = this.camera.map((v, i) => v - (dx * this.right[i] - dy * this.up[i]) / this.scale);
    this.dirty = true;
  }
  useSoftware(reason) {
    if (this.gpu) {
      this.gpu.release();
      this.gpu.gl.deleteProgram(this.gpu.program);
      this.gpu = null;
    }
    if (reason) {
      this.owner.lastError = 'GRAPHICS';
      console.warn('Software viewport:', reason);
    }
    this.glCanvas.hidden = true;
    this.layer.hidden = false;
    this.pickKey = null;
    this.dirty = true;
  }
  initGraphics() {
    try {
      if (!this.gpu) {
        const gl = this.glCanvas.getContext('webgl2', {
          alpha: true,
          depth: true,
          antialias: false,
          powerPreference: 'high-performance',
          failIfMajorPerformanceCaveat: true,
        });
        if (!gl || gl.isContextLost()) {
          this.useSoftware();
          return;
        }
        this.gpu = new RigGL(gl);
      }
      this.gpu.attach(this.rig);
      this.glCanvas.hidden = false;
      this.layer.hidden = true;
      this.dirty = true;
    } catch (e) {
      this.useSoftware(e);
    }
  }
  draw() {
    const r = this.rig,
      g = this.g,
      w = this.el.clientWidth,
      h = this.el.clientHeight;
    if (!r || !w || !h) return;
    // Playback already copied the unmodified pose. Physical edits can
    // overwrite it while paused, so check before drawing or picking.
    if (!$('enableRig').checked && this.owner.followedRig !== r.shapeVersion) {
      r.e.ch_follow();
      this.owner.followedRig = r.shapeVersion;
    }
    this.w = w;
    this.h = h;
    this.panes = this.owner.comparison.panes(w);
    this.splitX = this.panes[this.panes.length - 1].x;
    this.fitWidth = Math.min(this.splitX || w, w - this.splitX);
    const dpr = (this.dpr = Math.min(2, window.devicePixelRatio || 1));
    if (this.el.width !== Math.round(w * dpr) || this.el.height !== Math.round(h * dpr)) {
      this.el.width = Math.round(w * dpr);
      this.el.height = Math.round(h * dpr);
    }
    const cy = Math.cos(this.yaw),
      sy = Math.sin(this.yaw),
      sp = Math.sin(this.pitch),
      cp = Math.cos(this.pitch);
    this.right = [cy, 0, -sy];
    this.up = [-sy * sp, cp, -cy * sp];
    this.eye = [sy * cp, sp, cy * cp];
    const clearance = this.blender ? Math.min(164, Math.max(138, h * 0.20))
      : (w <= 540 ? 154 : Math.min(222, h * 0.354));
    this.baseScale = Math.min(
      (this.fitWidth * 0.83) / Math.max(1.7, r.size[0]),
      Math.max(40, h - clearance - (this.splitX ? 36 : 0)) / Math.max(1.7, r.size[1]),
    );
    this.scale = this.baseScale * this.zoom;
    const key = [w, h, this.splitX, dpr, this.yaw, this.pitch, this.scale, ...this.camera].join(',');
    if (this.floorKey !== key) {
      this.floorKey = key;
      this.updateFloor();
    }
    const moving =
      this.owner.playing ||
      this.drag?.kind === 'orbit' ||
      this.drag?.kind === 'pan' ||
      this.pointers.size > 1 || this.owner.comparison.resizing;
    const auto = this.quality === 'auto';
    const fast = moving && (this.quality === 'fast' || (auto && (!this.gpu || this.autoFast)));
    const preview = +(fast && r.previewFaces > 0);
    const opts=r.regions?.surface, inspect=opts && !opts.muted && !$('contactMapRow').hidden && $('contactMap').checked && $('enableRig').checked;
    const checking=opts?.contact && opts.contact.mode!=='off';
    const channel=inspect && $('contactDisplay').value;
    const readout=$('crossingReadout');
    const hide = channel !== 'crossings' || !checking;
    if (readout.hidden !== hide) readout.hidden = hide;
    if (channel && channel!=='points' && (channel==='pins' ? r.e.ch_ptr(51) || r.regions.surfaceStats.loose : channel==='fabric' || checking) && r.e.ch_ptr(50)) {
      const heatKey = contactKey(r);
      if (this.heatKey !== heatKey) {
        const part=$('fabricOnly').checked && r.parts[+$('fabricPart').value];
        const begin=part?part.begin:0, end=part?part.begin+part.v:r.n;
        if (channel === 'crossings') {
          const count=r.e.ch_panel_map(begin,end);
          const message=count<0 ? 'No fully linked faces to check' :
            count.toLocaleString()+' intersecting triangle '+(count===1?'pair':'pairs');
          if(readout.textContent!==message) readout.textContent=message;
          readout.classList.toggle('warning',count>0);
        } else r.e.ch_heatmap(channel==='fabric'?5:channel==='sweeps'?4:channel==='pins'?3:channel==='after'?2:1,begin,end);
        this.fabricHeat=new Uint32Array(r.e.memory.buffer,r.e.ch_ptr(50),r.n);
        this.heatKey = heatKey;
      }
    } else this.heatKey = this.fabricHeat = null;
    const screenPixels = w * h;
    // Mouse input always uses a full-topology visibility pass. In GPU mode
    // keep this buffer lazy and independent of the display resolution.
    const cpuBudget = fast ? 280800 : moving ? 780000 : 1550000;
    this.ratio = Math.min(
      1920 / w,
      1200 / h,
      moving ? 1 : Math.max(1.25, dpr),
      Math.sqrt((this.gpu ? 1550000 : cpuBudget) / screenPixels),
    );
    this.rw = Math.max(1, Math.round((w - this.splitX) * this.ratio));
    this.rh = Math.max(1, Math.round(h * this.ratio));
    this.projectionKey = key + ',' + r.shapeVersion + ',' + this.ratio;
    if (this.gpu) {
      const ratio = Math.min(dpr, Math.sqrt((fast ? 920000 : 3200000) / screenPixels), 4096 / w, 4096 / h);
      try {
        this.gpu.draw(
          this,
          Math.max(1, Math.round(w * ratio)),
          Math.max(1, Math.round(h * ratio)),
          preview,
        );
      } catch (e) {
        this.useSoftware(e);
        this.draw();
        return;
      }
    } else {
      const left = this.splitX ? Math.max(1, Math.round(this.splitX * this.ratio)) : 0;
      const rw = this.rw, rh = this.rh;
      if (this.layer.width !== left + rw || this.layer.height !== rh) {
        this.layer.width = left + rw;
        this.layer.height = rh;
      }
      // Copy each completed pass before reusing the same WASM raster buffer.
      // The last pass leaves the simulated model's picking data intact.
      for (const pane of this.panes) {
        const width = pane.original && left ? left : rw;
        const name = pane.original ? 'originalImage' : 'image';
        if (this[name]?.width !== width || this[name].height !== rh)
          this[name] = new ImageData(
            new Uint8ClampedArray(r.e.memory.buffer, r.e.ch_ptr(12), width * rh * 4), width, rh);
        r.e.ch_render(width, rh, this.scale * this.ratio, this.yaw, this.pitch,
          ...this.camera, !pane.original && this.fabricHeat ? 4 : this.mode, preview, +pane.original);
        this.face.putImageData(this[name], pane.x ? left : 0, 0);
      }
      this.pickKey = preview || this.owner.comparison.holding ? null : this.projectionKey;
      this.pickRatio = this.ratio;
    }
    // Floor and annotations each occupy their own persistent layer. Only the
    // deformed surface needs to be refreshed on a normal playback frame.
    const markers=checking && channel==='points' && r.e.ch_ptr(43);
    if (markers || this.bones || this.overlayKey !== key) {
      this.overlayKey = this.bones || markers ? null : key;
      g.setTransform(dpr, 0, 0, dpr, 0, 0);
      g.clearRect(0, 0, w, h);
      if (markers) this.contactPoints(markers);
      if (this.bones) this.eachPane(g, () => this.skeleton());
      if (this.blender || w > 740) this.axes();
    }
    const faces = preview ? r.visiblePreview : r.visibleFaces;
    this.renderFaces = faces;
    this.renderDetail = preview ? 'Fast mesh' : fast ? 'Fast pixels, full mesh' : 'Full mesh';
    const info = (this.gpu ? faces : -faces) * (this.splitX ? 2 : 1);
    if (this.info !== info) {
      this.info = info;
      $('rigRenderer').textContent =
        (this.gpu ? 'WebGL 2' : 'Software') + ' · ' + (this.splitX ? '2 × ' : '') + faces.toLocaleString('en-US') + ' tris';
      $('rigRenderer').title = this.gpu
        ? 'WebGL 2 renders the character. The C++ solver runs in WebAssembly.'
        : 'WebGL 2 is unavailable. Enable hardware acceleration in your browser for faster playback.';
    }
    this.dirty = false;
  }
  // Project the garment points above either renderer, only on the physics
  // pane. A small screen grid keeps dense panels readable while orbiting.
  contactPoints(ptr) {
    const pane=this.panes.find(p=>!p.original);
    if (!pane) return;
    const r=this.rig, g=this.g, {panels}=r.regions.surfaceStats;
    const levels=new Uint8Array(r.e.memory.buffer,ptr,r.n);
    const links=new Int32Array(r.e.memory.buffer,r.e.ch_ptr(42),panels*4);
    const source=r.world;
    // Diagnostic dots are drawn over the canvas, outside the depth pass.
    const filtered = r.visibleCount !== r.parts.length;
    if (filtered && this.markerVersion !== r.visibility.version) {
      this.markerVersion = r.visibility.version;
      this.markerVisible = new Uint8Array(r.n);
      for (const [index,p] of r.parts.entries()) if (r.isVisible(index))
        this.markerVisible.fill(1,p.begin,p.begin+p.v);
    }
    const part=$('fabricOnly').checked && r.parts[+$('fabricPart').value];
    const size=4, cols=Math.ceil(pane.width/size), rows=Math.ceil(this.h/size);
    if (this.dots?.length!==cols*rows) this.dots=new Uint8Array(cols*rows);
    this.dots.fill(0);
    const [a,b,c]=this.camera, [rx,,rz]=this.right, [ux,uy,uz]=this.up;
    for(let k=0;k<panels;k++){
      const i=links[k*4], level=levels[i];
      if (!level || (filtered && !this.markerVisible[i]) ||
          (part && (i<part.begin || i>=part.begin+part.v))) continue;
      const x=source[i*3]-a,y=source[i*3+1]-b,z=source[i*3+2]-c;
      const u=Math.floor((pane.width*.5+this.scale*(x*rx+z*rz))/size);
      const v=Math.floor((this.h*.5-this.scale*(x*ux+y*uy+z*uz))/size);
      if(u>=0&&u<cols&&v>=0&&v<rows) this.dots[v*cols+u]=Math.max(this.dots[v*cols+u],level);
    }
    g.save();
    g.beginPath();g.rect(pane.x,0,pane.width,this.h);g.clip();
    const colors=['','#ffcc54','#ff524e','#cc85ff'];
    for(let i=0;i<this.dots.length;i++) if(this.dots[i]){
      g.fillStyle=colors[this.dots[i]];
      g.fillRect(pane.x+(i%cols)*size,Math.floor(i/cols)*size,3,3);
    }
    g.restore();
  }
  ensurePick() {
    if (this.pickKey === this.projectionKey) return;
    this.rig.e.ch_render(
      this.rw,
      this.rh,
      this.scale * this.ratio,
      this.yaw,
      this.pitch,
      ...this.camera,
      -1,
      0,
    );
    this.pickKey = this.projectionKey;
    this.pickRatio = this.ratio;
  }
  skeleton() {
    const g = this.g,
      r = this.rig,
      v = new Vector3();
    const pts = r.bones.map((b, i) => {
      r.boneAt(i, v);
      return this.project(v.x, v.y, v.z);
    });
    const selected = $('rigPart').value;
    g.save();
    g.lineCap = 'round';
    for (let i = 0; i < pts.length; i++) {
      const p = r.parents[i];
      if (p < 0) continue;
      g.beginPath();
      g.moveTo(...pts[p]);
      g.lineTo(...pts[i]);
      g.strokeStyle = '#0b141fc9';
      g.lineWidth = 5;
      g.stroke();
      g.strokeStyle = selected === 'bone:' + i ? '#ffbd71' : '#c0e5ff';
      g.lineWidth = 2;
      g.stroke();
    }
    for (let i = 0; i < pts.length; i++) {
      g.beginPath();
      g.arc(...pts[i], selected === 'bone:' + i ? 6 : 3.1, 0, 2 * Math.PI);
      g.fillStyle = selected === 'bone:' + i ? '#ffbd71' : '#86c8ef';
      g.fill();
      g.lineWidth = 1.5;
      g.strokeStyle = '#171e28';
      g.stroke();
    }
    g.restore();
  }
  hitFace(x, y) {
    if (this.owner.comparison.holding || x < this.splitX) return -1;
    this.ensurePick();
    return this.rig.e.ch_face(Math.floor((x - this.splitX) * this.ratio), Math.floor(y * this.ratio));
  }
  cursorAt(x, y) {
    this.cursorX = x;
    this.cursorY = y;
    const c = this.cursor;
    const radius = +$(this.owner.pinTool?'pinSize':'brushSize').value;
    c.hidden = false;
    if (this.splitX) c.style.setProperty('--cursor-cut', this.splitX - x + radius + 'px');
    c.style.width = c.style.height = 2 * radius + 'px';
    c.style.transform = 'translate(' + (x - radius) + 'px,' + (y - radius) + 'px)';
    let mirrored = false;
    if (!this.owner.pinTool && this.rig.symmetry && !this.owner.tuning && this.owner.tool !== 'test') {
      const hit = this.rig.e.ch_mirror_cursor(Math.floor((x - this.splitX) * this.ratio), Math.floor(y * this.ratio));
      if (hit >= 0) {
        const dx = ((hit & 65535) + .5) / this.ratio - (x - this.splitX);
        const dy = ((hit >>> 16) + .5) / this.ratio - y;
        mirrored = Math.hypot(dx, dy) > 2;
        c.style.setProperty('--mirrorX', dx + 'px');
        c.style.setProperty('--mirrorY', dy + 'px');
      }
    }
    c.classList.toggle('mirrored', mirrored);
  }
  stroke(x, y) {
    if (x < this.splitX || this.owner.comparison.holding) return;
    const { e } = this.rig;
    this.ensurePick();
    const px = Math.floor((x - this.splitX) * this.ratio),
      py = Math.floor(y * this.ratio),
      radius = +$('brushSize').value * this.ratio,
      falloff = +$('brushFalloff').value / 100,
      erase = this.drag.kind === 'erase';
    if (this.drag.pinIndex!==undefined) {
      const p=this.rig.parts[this.drag.pinIndex];
      if(e.ch_pin_dab(px,py,+$('pinSize').value*this.ratio,+$('pinPower').value/100,
          +(this.drag.kind==='unpin'),+$('pinFalloff').value/100,p.begin,p.begin+p.v)) {
        this.rig.pinRevision = (this.rig.pinRevision || 0) + 1;
        this.drag.changed=this.dirty=true;
      }
      return;
    }
    const count = this.drag.kind === 'smooth'
      ? e.ch_smooth_brush(px, py, radius, +$('smoothStrength').value / 100, falloff)
      : e.ch_paint(px, py, radius, erase ? 1 : +$('brushWeight').value / 100, +erase, falloff);
    if (this.rig.symmetry && e.ch_mirror_hits()) this.drag.matched = true;
    if (count) {
      ++this.rig.maskVersion;
      this.dirty = true;
      this.drag.changed = true;
    }
  }
  finish() {
    if (!this.drag) return;
    if (this.drag.changed && this.drag.pinIndex!==undefined) {
      commitPins(this.rig.regions,this.drag.pinIndex,this.drag.before);
      this.owner.clothing.render();
    } else if (this.drag.changed) {
      this.owner.commit(this.drag.before);
      this.rig.updateWeights();
      this.owner.refreshCount();
      if (this.rig.symmetry && !this.drag.matched) {
        this.owner.notify(this.rig.soloIndex < 0
          ? 'No opposite match here. Only the brushed side changed.'
          : 'No opposite match in this mesh. Turn off Solo mesh to include separate parts.');
      }
    }
    this.rig.e.ch_end();
    this.drag = null;
    this.cursor.hidden = true;
    this.dirty = true;
  }
  listen() {
    const el = this.el,
      pts = this.pointers;
    const local = (e) => {
      const b = el.getBoundingClientRect();
      return [e.clientX - b.left, e.clientY - b.top];
    };
    const two = () => {
      const [a, b] = pts.values();
      return [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, Math.max(1, Math.hypot(a[0] - b[0], a[1] - b[1]))];
    };
    el.addEventListener('contextmenu', (e) => e.preventDefault());
    el.addEventListener('pointerdown', (e) => {
      if (!this.rig || this.owner.comparison.resizing || this.owner.comparison.holding) return;
      const [x, y] = local(e);
      if (!pts.size && this.dirty) this.draw();
      if (e.altKey && e.button === 0) {
        const hit = this.hitFace(x, y);
        const index = this.rig.parts.findIndex((p) => hit >= p.first && hit < p.first + p.faces);
        if (index !== -1) {
          if (e.shiftKey) this.owner.meshes.hide(index);
          else {
            this.owner.meshes.pick(index);
            this.owner.notify(this.rig.parts[index].label + ' · H hides this mesh. Alt+H shows all.');
          }
        }
        return;
      }
      el.setPointerCapture(e.pointerId);
      pts.set(e.pointerId, [x, y]);
      if (pts.size > 1) {
        this.finish();
        this.pinch = two();
        return;
      }
      // Tuning never paints. Drag the selected patch to test it directly.
      let kind = this.owner.pinTool || $('rigStage').dataset.tool;
      if (e.shiftKey || e.button === 1) kind = 'pan';
      else if (e.button === 2 || this.hitFace(x, y) < 0) kind = 'orbit';
      const drag = (this.drag = { x, y, kind });
      if(kind==='pin' || kind==='unpin') {
        this.owner.setPlaying(false);
        drag.pinIndex=+$('fabricPart').value;
        const p=this.rig.parts[drag.pinIndex];
        drag.before=pinField(this.rig).slice(p.begin,p.begin+p.v);
        this.stroke(x,y);
        this.cursorAt(x,y);
      } else if (kind === 'paint' || kind === 'erase' || kind === 'smooth') {
        this.owner.setPlaying(false);
        drag.before = this.rig.mask.slice();
        if (kind === 'smooth') {
          drag.spacing = Math.max(2, +$('brushSize').value * 0.25);
          drag.untilDab = drag.spacing;
        }
        if (this.mode === 1) this.owner.display(0);
        this.stroke(x, y);
        this.cursorAt(x, y);
      } else if (kind === 'test') {
        if (!this.owner.canTest()) {
          this.drag = null;
          return;
        }
        const ratio = this.ratio;
        if (this.rig.e.ch_begin((x - this.splitX) * ratio, y * ratio, Math.max(42, +$('brushSize').value) * ratio)) {
          this.owner.playback.interact();
          this.owner.setPlaying(true);
          this.cursorAt(x, y);
        } else if (this.owner.tuning) {
          drag.kind = 'orbit';
        } else {
          this.owner.notify('Grab the selected region to pull it.');
          this.drag = null;
        }
      }
    });
    el.addEventListener('pointermove', (e) => {
      if (!this.rig) return;
      if (this.dirty && !pts.size && !this.owner.playing) this.draw();
      const [x, y] = local(e),
        old = pts.get(e.pointerId);
      el.classList.toggle('reference', x < this.splitX);
      if (!old) {
        if (
          e.pointerType === 'mouse' &&
          (this.owner.pinTool || (!this.owner.tuning && this.owner.tool !== 'test')) &&
          !this.owner.playing &&
          this.hitFace(x, y) >= 0 &&
          !e.shiftKey
        )
          this.cursorAt(x, y);
        else this.cursor.hidden = true;
        return;
      }
      pts.set(e.pointerId, [x, y]);
      if (pts.size > 1) {
        const p = two();
        this.pan(p[0] - this.pinch[0], p[1] - this.pinch[1]);
        this.magnify(p[2] / this.pinch[2], p[0], p[1]);
        this.pinch = p;
        return;
      }
      if (!this.drag) return;
      if (x < this.splitX && !['pan', 'orbit', 'test'].includes(this.drag.kind)) {
        this.cursor.hidden = true;
        return;
      }
      const dx = x - old[0],
        dy = y - old[1];
      switch (this.drag.kind) {
        case 'pan':
          this.pan(dx, dy);
          break;
        case 'orbit':
          this.turn(-dx * 0.007, dy * 0.007);
          break;
        case 'test':
          this.rig.e.ch_pull((x - this.drag.x) * this.pickRatio, (y - this.drag.y) * this.pickRatio);
          this.cursorAt(x, y);
          break;
        case 'smooth': {
          // Smoothing builds up. Space dabs by distance travelled, carrying
          // partial steps between events so stationary pointers do no work.
          const length = Math.hypot(dx, dy);
          let d = this.drag.untilDab;
          for (; d <= length; d += this.drag.spacing)
            this.stroke(old[0] + (dx * d) / length, old[1] + (dy * d) / length);
          this.drag.untilDab = d - length;
          this.cursorAt(x, y);
          break;
        }
        default: {
          const samples = Math.min(
            24,
            Math.max(1, Math.ceil(Math.hypot(dx, dy) / Math.max(3, +$(this.owner.pinTool?'pinSize':'brushSize').value * 0.38))),
          );
          for (let i = 1; i <= samples; i++)
            this.stroke(old[0] + (dx * i) / samples, old[1] + (dy * i) / samples);
          this.cursorAt(x, y);
        }
      }
    });
    const up = (e) => {
      pts.delete(e.pointerId);
      this.finish();
    };
    for (const ev of ['pointerup', 'lostpointercapture', 'pointercancel']) el.addEventListener(ev, up);
    el.addEventListener('pointerleave', () => (this.cursor.hidden = true));
    window.addEventListener('blur', () => {
      pts.clear();
      this.finish();
    });
    el.addEventListener(
      'wheel',
      (e) => {
        e.preventDefault();
        this.magnify(Math.exp(-clamp(e.deltaY, -180, 180) * 0.00165), ...local(e));
      },
      { passive: false },
    );
  }
}
