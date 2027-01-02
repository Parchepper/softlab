// The model canvas is composited directly by the browser. No per-frame pixel
// readback is needed. WASM still owns every vertex, including the paint mask.
export const vertexSource = `#version 300 es
precision highp float;
layout(location=0) in vec3 position;
layout(location=1) in vec3 normal;
layout(location=2) in vec4 color;
layout(location=3) in vec2 uv;
layout(location=4) in float weight;
layout(location=5) in vec4 otherRegion;
uniform vec3 center, rightAxis, upAxis, eyeAxis;
uniform vec2 scale;
out vec3 vNormal;
out vec4 vColor;
out float vWeight;
out vec4 vOther;
out vec2 vUV;
void main() {
  vec3 p=position-center;
  gl_Position=vec4(vec2(dot(p,rightAxis),dot(p,upAxis))*scale,-dot(p,eyeAxis)/64.0,1.0);
  vNormal=vec3(dot(normal,rightAxis),dot(normal,upAxis),dot(normal,eyeAxis));
  vColor=color;
  vUV=uv;
  vWeight=weight;
  vOther=vec4(otherRegion.rgb*otherRegion.a,otherRegion.a);
}`;

export const fragmentSource = `#version 300 es
precision highp float;
in vec3 vNormal;
in vec4 vColor;
in vec2 vUV;
in float vWeight;
in vec4 vOther;
uniform vec3 accent;
uniform sampler2D albedo;
uniform float cutoff;
uniform int mode;
out vec4 result;
void main() {
  vec4 base=vColor*texture(albedo,vUV);
  if(base.a<cutoff)discard;
  if(mode==3){result=vec4(0.655,0.851,0.89,0.56);return;}
  vec3 n=vNormal*inversesqrt(max(dot(vNormal,vNormal),1e-15));
  if(n.z<0.0)n=-n;
  float light=0.52+0.47*max(0.0,dot(n,normalize(vec3(-0.49,0.75,0.59))))+0.12*max(0.0,n.x);
  float rim=1.0-clamp(n.z,0.0,1.0);
  rim*=rim;
  float spec=pow(max(0.0,dot(n,normalize(vec3(-0.32,0.39,1.0)))),16.0);
  vec3 shade=base.rgb*light+(vec3(28,42,58)*rim+vec3(24,23,23)*spec)/255.0;
  if(mode==4) {
    shade=shade*(1.0-vOther.a)+vOther.rgb*(0.56+0.44*light);
  } else if(mode!=1){
    float gray=dot(shade,vec3(0.21,0.66,0.13));
    vec3 dull=shade*0.42+vec3(0.72,0.79,0.92)*(0.36*gray)+vec3(10,16,29)/255.0;
    dull=dull*(1.0-0.72*vOther.a)+vOther.rgb*light*0.72;
    vec3 tint=mix(vec3(22,127,191),accent,vWeight);
    shade=mix(dull,(tint*light+vec3(28,36,35)*rim)/255.0,clamp(vWeight*3.4,0.0,1.0));
  }
  result=vec4(shade,1.0);
}`;

function program(gl) {
  const p = gl.createProgram();
  try {
    for (const [type, code] of [
      [gl.VERTEX_SHADER, vertexSource],
      [gl.FRAGMENT_SHADER, fragmentSource],
    ]) {
      const shader = gl.createShader(type);
      gl.shaderSource(shader, code);
      gl.compileShader(shader);
      gl.attachShader(p, shader);
      gl.deleteShader(shader);
    }
    gl.linkProgram(p);
    if (!gl.getProgramParameter(p, gl.LINK_STATUS)) {
      const errors = gl
        .getAttachedShaders(p)
        .map((s) => gl.getShaderInfoLog(s))
        .join(' ');
      throw Error('WebGL shader link: ' + gl.getProgramInfoLog(p) + ' ' + errors);
    }
    return p;
  } catch (error) {
    gl.deleteProgram(p);
    throw error;
  }
}

const bytes = (view) => new Uint8Array(view.buffer, view.byteOffset, view.byteLength);
export class RigGL {
  constructor(gl) {
    this.gl = gl;
    this.program = program(gl);
    gl.useProgram(this.program);
    this.u = {};
    for (const key of [
      'center',
      'rightAxis',
      'upAxis',
      'eyeAxis',
      'scale',
      'mode',
      'cutoff',
      'albedo',
      'accent',
    ])
      this.u[key] = gl.getUniformLocation(this.program, key);
    gl.uniform1i(this.u.albedo, 0);
    gl.enable(gl.DEPTH_TEST);
    gl.depthFunc(gl.LEQUAL);
    gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);
    gl.clearColor(0, 0, 0, 0);
    this.buffers = [];
    this.maps = [];
  }
  release() {
    const gl = this.gl;
    this.freeReference();
    for (const geometry of this.main || []) if (geometry) gl.deleteVertexArray(geometry.vao);
    this.main = [];
    for (const b of this.buffers) gl.deleteBuffer(b);
    for (const t of this.maps) gl.deleteTexture(t);
    this.buffers = [];
    this.maps = [];
    this.shared = [];
    this.r = null;
  }
  buffer(target, source, dynamic = false) {
    const gl = this.gl,
      b = gl.createBuffer();
    this.buffers.push(b);
    gl.bindBuffer(target, b);
    gl.bufferData(target, dynamic ? source.byteLength : source, dynamic ? gl.DYNAMIC_DRAW : gl.STATIC_DRAW);
    return b;
  }
  bindAttribute(index, buffer, size, packed = false, stride = 0, offset = 0) {
    const gl = this.gl;
    gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
    gl.enableVertexAttribArray(index);
    gl.vertexAttribPointer(index, size, packed ? gl.UNSIGNED_BYTE : gl.FLOAT, packed, stride, offset);
  }
  // Each pane keeps its last geometry on the GPU. Static attributes and
  // the full-resolution mask stay shared, even when both panes are visible.
  geometry(compact) {
    const gl = this.gl, r = this.r, c = compact ? r.compact : null;
    const shared = this.shared[+compact];
    const state = { vao: gl.createVertexArray(), buffers: [] };
    const dynamic = src => {
      const b = this.buffer(gl.ARRAY_BUFFER, src, true);
      state.buffers.push(b);
      return b;
    };
    gl.bindVertexArray(state.vao);
    if (c) {
      state.stream = dynamic(c.stream);
      this.bindAttribute(0, state.stream, 3, false, 28);
      this.bindAttribute(1, state.stream, 3, false, 28, 12);
      this.bindAttribute(4, state.stream, 1, false, 28, 24);
    } else {
      state.position = dynamic(r.world);
      state.normal = dynamic(r.normals);
      this.bindAttribute(0, state.position, 3);
      this.bindAttribute(1, state.normal, 3);
      this.bindAttribute(4, this.mask, 1);
    }
    this.bindAttribute(2, shared.colors, 4, true);
    this.bindAttribute(3, shared.uvs, 2);
    state.overlays = dynamic(c ? this.previewOverlay : r.overlay);
    this.bindAttribute(5, state.overlays, 4, true);
    return state;
  }
  freeReference() {
    if (!this.reference) return;
    for (const state of this.reference) if (state) {
      this.gl.deleteVertexArray(state.vao);
      for (const b of state.buffers) {
        this.gl.deleteBuffer(b);
        this.buffers.splice(this.buffers.indexOf(b), 1);
      }
    }
    this.reference = null;
  }
  texture(w, h, data) {
    const gl = this.gl,
      t = gl.createTexture();
    this.maps.push(t);
    gl.bindTexture(gl.TEXTURE_2D, t);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, w, h, 0, gl.RGBA, gl.UNSIGNED_BYTE, data);
    return t;
  }
  attach(r) {
    this.release();
    this.r = r;
    const gl = this.gl;
    const shared = source => ({
      colors: this.buffer(gl.ARRAY_BUFFER, bytes(source.colors)),
      uvs: this.buffer(gl.ARRAY_BUFFER, source.uvs),
    });
    this.shared[0] = shared(r);
    this.mask = this.buffer(gl.ARRAY_BUFFER, r.mask, true);
    this.main[0] = this.geometry(false);
    this.indices = [this.buffer(gl.ELEMENT_ARRAY_BUFFER, r.indices)];
    this.previewOverlay = null;
    if (r.compact) {
      this.shared[1] = shared(r.compact);
      this.previewOverlay = new Uint32Array(r.compact.ids.length);
      this.main[1] = this.geometry(true);
    }
    if (r.previewFaces)
      this.indices.push(
        this.buffer(
          gl.ELEMENT_ARRAY_BUFFER,
          r.compact?.indices ?? r.previewIndices.subarray(0, r.previewFaces * 3),
        ),
      );
    this.lines = [];
    const white = this.texture(1, 1, new Uint8Array([255, 255, 255, 255])),
      maps = new Map();
    for (const { w, h, begin } of r.textures.values())
      maps.set(begin, this.texture(w, h, bytes(r.tex.subarray(begin, begin + w * h))));
    this.materials = r.parts.map((p, j) => (r.meta[10 * j + 3] ? maps.get(r.meta[j * 10 + 2]) : white));
    this.maskVersion = this.accentVersion = -1;
    if (gl.getError() !== gl.NO_ERROR) throw Error('Insufficient graphics resources');
  }
  upload(buffer, source) {
    const gl = this.gl;
    gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
    gl.bufferSubData(gl.ARRAY_BUFFER, 0, source);
  }
  wireIndex(preview) {
    if (this.lines[preview]) return this.lines[preview];
    const gl = this.gl,
      r = this.r;
    const idx = preview
      ? (r.compact?.indices ?? r.previewIndices.subarray(0, 3 * r.previewFaces))
      : r.indices;
    const edges = new Uint32Array(idx.length * 2);
    for (let k = 0, l = 0; k < idx.length; k += 3) {
      const a = idx[k],
        b = idx[k + 1],
        c = idx[k + 2];
      edges[l++] = a;
      edges[l++] = b;
      edges[l++] = b;
      edges[l++] = c;
      edges[l++] = c;
      edges[l++] = a;
    }
    return (this.lines[preview] = this.buffer(gl.ELEMENT_ARRAY_BUFFER, edges));
  }
  pass(mode, preview) {
    const gl = this.gl,
      u = this.u,
      r = this.r,
      wire = mode === 3;
    gl.uniform1i(u.mode, mode);
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, wire ? this.wireIndex(preview) : this.indices[preview]);
    let prev = null,
      cull = null;
    for (let j = 0; j < r.parts.length; j++) {
      const m = 10 * j;
      if (!r.meta[m + 6]) continue;
      const first = preview ? r.previewRanges[2 * j] : r.meta[m];
      const faces = preview ? r.previewRanges[2 * j + 1] : r.meta[m + 1];
      if (!faces) continue;
      const texture = this.materials[j];
      if (prev !== texture) {
        gl.bindTexture(gl.TEXTURE_2D, texture);
        prev = texture;
      }
      gl.uniform1f(u.cutoff, r.meta[m + 5] / 255);
      if (cull !== r.meta[m + 9]) {
        cull = r.meta[m + 9];
        if (cull) gl.disable(gl.CULL_FACE);
        else gl.enable(gl.CULL_FACE);
      }
      const stride = wire ? 6 : 3;
      gl.drawElements(wire ? gl.LINES : gl.TRIANGLES, faces * stride, gl.UNSIGNED_INT, first * stride * 4);
    }
  }
  draw(view, width, height, preview) {
    const gl = this.gl,
      canvas = gl.canvas,
      r = this.r,
      u = this.u;
    if (canvas.width !== width || canvas.height !== height) {
      canvas.width = width;
      canvas.height = height;
    }
    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    gl.uniform3fv(u.center, view.camera);
    gl.uniform3fv(u.rightAxis, view.right);
    gl.uniform3fv(u.upAxis, view.up);
    gl.uniform3fv(u.eyeAxis, view.eye);
    // Allocate the extra stream lazily. Holding Original temporarily
    // hides the simulated pane and keeps both versions available.
    if (view.panes.length > 1) this.reference ??= [];
    else if (!view.panes[0].original) this.freeReference();
    if (this.accentVersion !== r.overlayVersion) {
      gl.uniform3fv(u.accent, r.accent);
      this.accentVersion = r.overlayVersion;
    }
    for (const pane of view.panes) {
      const x = Math.round(pane.x * width / view.w);
      gl.viewport(x, 0, Math.round((pane.x + pane.width) * width / view.w) - x, height);
      gl.uniform2f(u.scale, 2 * view.scale / pane.width, 2 * view.scale / view.h);
      this.drawPane(view, preview, pane.original);
    }
  }
  drawPane(view, preview, original) {
    const gl = this.gl, r = this.r;
    const compact = !!(preview && r.compact);
    const side = original && this.reference || this.main;
    let state = side[+compact];
    if (!state) {
      state = side[+compact] = this.geometry(compact);
      if (gl.getError() !== gl.NO_ERROR) throw Error('Insufficient graphics resources for comparison');
    }
    gl.bindVertexArray(state.vao);
    const changed = state.original !== original || state.shape !== r.shapeVersion ||
      state.preview !== preview || state.visible !== r.visibility.version;
    // A compact stream also carries the mask. Refresh the normals on
    // mask changes too, since the other pane can overwrite WASM scratch.
    if (changed || (compact && state.mask !== r.maskVersion)) {
      r.e.ch_normals(preview, +original);
      if (compact) {
        r.e.ch_stream(+original);
        this.upload(state.stream, r.compact.stream);
        state.mask = r.maskVersion;
      } else {
        this.upload(state.position, original ? r.pose : r.world);
        this.upload(state.normal, r.normals);
      }
      state.original = original;
      state.shape = r.shapeVersion;
      state.preview = preview;
      state.visible = r.visibility.version;
    }
    if (!compact && this.maskVersion !== r.maskVersion) {
      this.upload(this.mask, r.mask);
      this.maskVersion = r.maskVersion;
    }
    const field = !original && view.fabricHeat;
    const mode = field ? 4 : view.mode;
    const version = field ? view.heatKey : r.overlayVersion;
    if (state.overlay !== version) {
      let colors = field || r.overlay;
      if (compact) {
        const ids = r.compact.ids;
        for (let i = 0; i < ids.length; i++) this.previewOverlay[i] = colors[ids[i]];
        colors = this.previewOverlay;
      }
      this.upload(state.overlays, bytes(colors));
      state.overlay = version;
    }
    if (mode === 2) {
      gl.enable(gl.POLYGON_OFFSET_FILL);
      gl.polygonOffset(1, 1);
    }
    this.pass(mode, preview);
    if (mode === 2) {
      gl.disable(gl.POLYGON_OFFSET_FILL);
      gl.enable(gl.BLEND);
      gl.depthMask(false);
      this.pass(3, preview);
      gl.depthMask(true);
      gl.disable(gl.BLEND);
    }
  }
}
