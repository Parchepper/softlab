const clamp = (x, min, max) => Math.min(max, Math.max(min, x));
const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const canvas = () => document.createElement('canvas');
function line(g, a, b) {
  g.moveTo(...a);
  g.lineTo(...b);
}
function disk(g, x, y, r, fill) {
  g.beginPath();
  g.arc(x, y, r, 0, Math.PI * 2);
  g.fillStyle = fill;
  g.fill();
}

export class Viewer {
  constructor(element) {
    this.el = element;
    this.g = element.getContext('2d');
    this.layer = canvas();
    this.face = this.layer.getContext('2d');
    this.floor = canvas();
    this.fg = this.floor.getContext('2d');
    this.pointers = new Map();
    this.resize = new ResizeObserver(() => {
      this.dirty = true;
      this.floorKey = '';
    });
    this.resize.observe(element);
  }
  turn(dx, dy) {
    this.yaw += dx;
    const limit = this.blender ? Math.PI / 2 : 1.45;
    this.pitch = clamp(this.pitch + dy, -limit, limit);
    this.dirty = true;
  }
  project(x, y, z) {
    const v = [x - this.camera[0], y - this.camera[1], z - this.camera[2]];
    return [(this.paneWidth ?? this.w) / 2 + dot(v, this.right) * this.scale, this.h / 2 - dot(v, this.up) * this.scale];
  }
  eachPane(g, draw) {
    for (const { x, width } of this.panes) {
      g.save();
      g.translate(x, 0);
      g.beginPath();
      g.rect(0, 0, width, this.h);
      g.clip();
      this.paneWidth = width;
      draw();
      this.paneWidth = null;
      g.restore();
    }
  }
  updateFloor() {
    const g = this.fg,
      s = this.scale;
    this.floor.width = this.el.width;
    this.floor.height = this.el.height;
    g.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
    this.eachPane(g, () => {
      if (this.grid) this.gridPane(g, s);
      this.shadow(0, 0, 1.4, 0.94, 0.7, g);
    });
  }
  gridPane(g, s) {
    if (this.blender) {
      this.blenderFloor(g);
      return;
    }
    const step = 0.52;
    const fade = g.createLinearGradient(0, 0, 0, this.h);
    fade.addColorStop(0, 'rgba(133,163,194,.015)');
    fade.addColorStop(0.39, 'rgba(133,163,194,.11)');
    fade.addColorStop(0.72, 'rgba(133,163,194,.17)');
    fade.addColorStop(1, 'rgba(133,163,194,.025)');
    const r = Math.abs(Math.sin(this.pitch));
    const count = Math.min(140, Math.ceil(Math.max(this.w, this.h) / s / Math.max(0.1, r) / step) + 12);
    const limit = count * step;
    g.lineWidth = 0.8;
    g.strokeStyle = fade;
    g.globalAlpha = clamp(r * 4, 0, 1);
    g.beginPath();
    for (let i = -count; i <= count; ++i) {
      line(g, this.project(i * step, -1.72, -limit), this.project(i * step, -1.72, limit));
      line(g, this.project(-limit, -1.72, i * step), this.project(limit, -1.72, i * step));
    }
    g.stroke();
    g.globalAlpha = 1;
    const mask = g.createRadialGradient(
      this.paneWidth * 0.5,
      this.h * 0.56,
      0,
      this.paneWidth * 0.5,
      this.h * 0.56,
      Math.hypot(this.paneWidth, this.h) * 0.58,
    );
    mask.addColorStop(0, '#fff');
    mask.addColorStop(0.55, '#fffd');
    mask.addColorStop(1, '#fff0');
    g.globalCompositeOperation = 'destination-in';
    g.fillStyle = mask;
    g.fillRect(0, 0, this.paneWidth, this.h);
    g.globalCompositeOperation = 'source-over';
  }
  blenderFloor(g) {
    // A coarse grid remains useful at grazing angles. Suppress fine lines
    // as they get close together, and draw major axes in Blender colours.
    const tilt = Math.abs(Math.sin(this.pitch));
    const step = 0.4 * 2 ** Math.round(Math.log2(70 / this.scale));
    const elevation = tilt < 0.001 && Math.min(Math.abs(this.eye[0]), Math.abs(this.eye[2])) < 0.001;
    const side = Math.abs(this.eye[0]) > 0.99;
    const count = Math.min(180, Math.ceil(Math.hypot(this.w, this.h) /
      (this.scale * step * (elevation ? 1 : Math.max(0.08, tilt)))) + 8);
    const extent = count * step;
    const along = (at, x) => {
      const point = (v) => {
        if (!elevation) return this.project(x ? v : at, -1.62, x ? at : v);
        const u = x ? v : at;
        return this.project(side ? 0 : u, (x ? at : v) - 1.62, side ? u : 0);
      };
      line(g, point(-extent), point(extent));
    };
    g.save();
    g.lineWidth = 1;
    for (const major of [false, true]) {
      const color = major ? '#191919' : '#222222';
      if (!elevation && tilt < 0.18) {
        const y = this.project(0, -1.62, 0)[1];
        const fade = g.createLinearGradient(0, y, 0, y - extent * this.scale * tilt);
        fade.addColorStop(0, color);
        fade.addColorStop(1, color + '00');
        g.strokeStyle = fade;
      } else g.strokeStyle = color;
      g.globalAlpha = major ? 0.45 : elevation ? 0.35 : 0.45 * clamp((tilt * step * this.scale - 2) / 7, 0, 1);
      if (!g.globalAlpha) continue;
      g.beginPath();
      for (let i = -count; i <= count; ++i) {
        if (!i || (i % 5 === 0) !== major) continue;
        along(i * step, true);
        along(i * step, false);
      }
      g.stroke();
    }
    g.globalAlpha = 0.78;
    for (const x of [false, true]) {
      g.strokeStyle = elevation && !x ? '#557dbe' : x && !(elevation && side) ? '#a64751' : '#5e8c44';
      g.beginPath();
      along(0, x);
      g.stroke();
    }
    g.restore();
  }
  shadow(x, z, rx, rz, opacity, target = this.g) {
    if (this.pitch < 0.04) return;
    const g = target,
      s = this.scale;
    const p = this.project(x, -1.72, z);
    g.save();
    g.transform(
      this.right[0] * s * rx,
      -this.up[0] * s * rx,
      this.right[2] * s * rz,
      -this.up[2] * s * rz,
      ...p,
    );
    const grad = g.createRadialGradient(0, 0, 0, 0, 0, 1);
    grad.addColorStop(0, 'rgba(0,3,8,' + opacity + ')');
    grad.addColorStop(0.44, 'rgba(0,3,8,' + opacity * 0.72 + ')');
    grad.addColorStop(1, 'rgba(0,3,8,0)');
    g.fillStyle = grad;
    g.fillRect(-1, -1, 2, 2);
    g.restore();
  }
  axes() {
    if (this.blender) {
      // The buttons sit over the viewport. Project only on camera changes.
      const dirs = [[0, 1], [2, -1], [1, 1]];
      for (const [i, button] of this.axesButtons.entries()) {
        const [axis, sign] = dirs[i];
        const x = this.right[axis] * sign * 32, y = -this.up[axis] * sign * 32;
        const depth = this.eye[axis] * sign;
        button.style.transform = 'translate(' + x + 'px,' + y + 'px)';
        button.style.zIndex = String(10 + Math.round(depth * 8));
        button.classList.toggle('axial', Math.abs(depth) > 0.93);
        button.style.setProperty('--length', Math.hypot(x, y) + 'px');
        button.style.setProperty('--angle', Math.atan2(-y, -x) + 'rad');
      }
      return;
    }
    if (this.w < 600 || this.h < 360) return;
    const g = this.g;
    const x = 60,
      y = this.h - 53;
    g.save();
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    g.font = '600 11px Inter, sans-serif';
    for (const [i, color, label] of [
      [2, '#79a8ff', 'Z'],
      [0, '#ff887f', 'X'],
      [1, '#60e4b6', 'Y'],
    ]) {
      const u = this.right[i],
        v = -this.up[i];
      if (Math.hypot(u, v) < 0.18) continue;
      g.lineWidth = 1.4;
      g.strokeStyle = color;
      g.beginPath();
      line(g, [x, y], [x + u * 32, y + v * 32]);
      g.stroke();
      disk(g, x + u * 32, y + v * 32, 2, color);
      g.fillText(label, x + u * 47, y + v * 47);
    }
    disk(g, x, y, 3, '#c1ced7');
    g.restore();
  }
}
