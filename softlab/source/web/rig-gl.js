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
    if (this.vao) gl.deleteVertexArray(this.vao);
    if (this.compactVAO) gl.deleteVertexArray(this.compactVAO);
    this.compactVAO = null;
    for (const b of this.buffers) gl.deleteBuffer(b);
    for (const t of this.maps) gl.deleteTexture(t);
    this.buffers = [];
    this.maps = [];
    this.vao = null;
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
  attribute(index, source, size, dynamic = false, packed = false) {
    const gl = this.gl;
    const buf = this.buffer(gl.ARRAY_BUFFER, source, dynamic);
    gl.enableVertexAttribArray(index);
    gl.vertexAttribPointer(index, size, packed ? gl.UNSIGNED_BYTE : gl.FLOAT, packed, 0, 0);
    return buf;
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
    this.vao = gl.createVertexArray();
    gl.bindVertexArray(this.vao);
    this.position = this.attribute(0, r.world, 3, true);
    this.normal = this.attribute(1, r.normals, 3, true);
    this.attribute(2, bytes(r.colors), 4, false, true);
    this.attribute(3, r.uvs, 2);
    this.mask = this.attribute(4, r.mask, 1, true);
    this.overlays = this.attribute(5, bytes(r.overlay), 4, true, true);
    this.overlayVersion = -1;
    this.previewOverlay = null;
    this.indices = [this.buffer(gl.ELEMENT_ARRAY_BUFFER, r.indices)];
    if (r.compact) {
      const c = r.compact;
      this.compactVAO = gl.createVertexArray();
      gl.bindVertexArray(this.compactVAO);
      this.stream = this.buffer(gl.ARRAY_BUFFER, c.stream, true);
      for (const [location, size, offset] of [
        [0, 3, 0],
        [1, 3, 12],
        [4, 1, 24],
      ]) {
        gl.enableVertexAttribArray(location);
        gl.vertexAttribPointer(location, size, gl.FLOAT, false, 28, offset);
      }
      this.attribute(2, bytes(c.colors), 4, false, true);
      this.attribute(3, c.uvs, 2);
      this.previewOverlay = new Uint32Array(c.ids.length);
      this.previewOverlayBuffer = this.attribute(5, bytes(this.previewOverlay), 4, true, true);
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
    this.maskVersion = this.shapeVersion = -1;
    this.preview = -1;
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
    // Two non-overlapping viewports share one context, texture set and index
    // buffers. Only the position and normal stream depends on the side.
    for (const pane of view.panes) {
      const x = Math.round(pane.x * width / view.w);
      gl.viewport(x, 0, Math.round((pane.x + pane.width) * width / view.w) - x, height);
      gl.uniform2f(u.scale, 2 * view.scale / pane.width, 2 * view.scale / view.h);
      this.drawPane(view, preview, pane.original);
    }
  }
  drawPane(view, preview, original) {
    const gl = this.gl, r = this.r, u = this.u;
    const compact = preview && r.compact;
    gl.bindVertexArray(compact ? this.compactVAO : this.vao);
    const geometryChanged = this.original !== original || this.shapeVersion !== r.shapeVersion || this.preview !== preview;
    if (geometryChanged) r.e.ch_normals(preview, +original);
    if (compact) {
      if (geometryChanged || this.previewMask !== r.maskVersion) {
        r.e.ch_stream(+original);
        this.upload(this.stream, compact.stream);
        this.previewMask = r.maskVersion;
      }
    } else {
      if (geometryChanged) {
        this.upload(this.position, original ? r.pose : r.world);
        this.upload(this.normal, r.normals);
      }
      if (this.maskVersion !== r.maskVersion) {
        this.upload(this.mask, r.mask);
        this.maskVersion = r.maskVersion;
      }
    }
    const field = !original && view.fabricHeat;
    const mode = field ? 4 : view.mode;
    if (field || this.overlayVersion !== r.overlayVersion) {
      const colors=field || r.overlay;
      this.upload(this.overlays, bytes(colors));
      if (this.previewOverlay) {
        const ids = r.compact.ids;
        for (let i = 0; i < ids.length; i++) this.previewOverlay[i] = colors[ids[i]];
        this.upload(this.previewOverlayBuffer, bytes(this.previewOverlay));
      }
      gl.uniform3fv(u.accent, r.accent);
      this.overlayVersion = field ? -1 : r.overlayVersion;
    }
    this.preview = preview;
    this.shapeVersion = r.shapeVersion;
    this.original = original;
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
