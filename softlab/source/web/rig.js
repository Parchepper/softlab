import { packMask, unpackMask } from './mask-bytes.js';
import { AttachedBindMode, AnimationMixer, LoadingManager, Matrix4, Color, SRGBColorSpace, Vector2 } from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { MeshVisibility, syncMirrorVisibility } from './mesh-visibility.js';
import { prepareSymmetry } from './symmetry.js';
import { preparePreview } from './preview.js';
import { MeshoptDecoder } from 'three/examples/jsm/libs/meshopt_decoder.module.js';

const clamp = (x, lo, hi) => Math.max(lo, Math.min(hi, x));
export const setupFormat = 'myolab-weights-f32le-v1';
const asByte = (x) => Math.round(clamp(x * 255, 0, 255));
function fail(message) {
  throw new Error(message);
}

// Inspect the GLB before GLTFLoader can issue requests. Never follow linked
// resources from a file chosen by the user. Embedded raster textures only.
function inspect(buffer) {
  if (buffer.byteLength < 24 || buffer.byteLength > 180 * 1024 * 1024)
    fail('Choose a self-contained GLB under 180 MB.');
  const d = new DataView(buffer),
    u = (i) => d.getUint32(i, true);
  if (
    u(0) !== 0x46546c67 ||
    u(4) !== 2 ||
    u(8) !== buffer.byteLength ||
    u(16) !== 0x4e4f534a ||
    u(12) > buffer.byteLength - 20
  )
    fail('This file is not a valid glTF 2.0 binary. Choose a .glb file.');
  const json = new TextDecoder().decode(new Uint8Array(buffer, 20, u(12)));
  const doc = JSON.parse(json);
  for (const a of [...(doc.buffers || []), ...(doc.images || [])]) {
    if (
      a.uri &&
      !/^data:(?:image\/(?:png|jpeg|webp|avif)|application\/(?:octet-stream|gltf-buffer));base64,/i.test(
        a.uri,
      )
    )
      fail('External resources are disabled. Export a GLB with embedded images and buffers.');
  }
  if (doc.extensionsRequired?.includes('KHR_draco_mesh_compression'))
    fail('This GLB uses Draco compression. Export again with Draco turned off.');
  if (doc.extensionsRequired?.includes('KHR_texture_basisu'))
    fail('Export with PNG or JPEG textures in place of KTX2.');
  if (!doc.meshes?.length) fail('The GLB has no meshes.');
  for (const a of doc.accessors || [])
    if (!Number.isInteger(a.count) || a.count < 0 || a.count > 6000000)
      fail('One of the mesh buffers exceeds the editor limit.');
  // Lightweight file identity for rejecting an unrelated weight preset.
  let key = 2166136261;
  const bytes = new Uint8Array(buffer);
  for (let i=0; i<bytes.length; ++i) key = Math.imul(key ^ bytes[i], 16777619);
  return buffer.byteLength + '-' + (key >>> 0).toString(16);
}
// Three r176 expands a weights channel by traversing the entire subtree.
// Keep all primitives of this glTF node, stopping at child glTF nodes.
// A garment parented to the body may have unrelated expression channels.
function localMorphTracks(parser) {
  const create = parser._createAnimationTracks.bind(parser);
  parser._createAnimationTracks = (node, input, output, sampler, target) => {
    if (target.path !== 'weights') return create(node, input, output, sampler, target);
    const scoped = Object.create(node);
    scoped.traverse = visit => {
      const walk = object => {
        visit(object);
        for (const child of object.children)
          if (parser.associations.get(child)?.nodes == null) walk(child);
      };
      walk(node);
    };
    return create(scoped, input, output, sampler, target);
  };
  return { name: 'SoftLabLocalMorphTracks' };
}

// Check every stored track once before the editor swaps the current rig.
// Late invalid samples may otherwise first appear minutes into a bake.
function checkAnimations(clips, parts) {
  const clocks = new Set(), samples = new Set(), shapes = new Map();
  for (const {mesh} of parts)
    if (mesh.morphTargetInfluences)
      shapes.set((mesh.name || mesh.uuid) + '.morphTargetInfluences', mesh.morphTargetInfluences.length);
  for (const [index, clip] of clips.entries()) {
    for (const track of clip.tracks) {
      const { times, values } = track;
      const issue = reason => fail('Animation “' + (clip.name || index + 1) + '” has ' +
        reason + ' in ' + track.name + '. Check the source keys and re-export the GLB.');
      if (!clocks.has(times)) {
        if (!times.length) issue('no samples');
        let last = -1;
        for (let i = 0; i < times.length; i++) {
          const t = times[i];
          if (!Number.isFinite(t) || t < 0 || t <= last) issue('invalid key times at sample ' + (i + 1));
          last = t;
        }
        clocks.add(times);
      }
      const cubic = track.createInterpolant?.isInterpolantFactoryMethodGLTFCubicSpline;
      const width = values.length / (times.length * (cubic ? 3 : 1));
      if (shapes.has(track.name) && width !== shapes.get(track.name))
        issue('a shape key count mismatch');
      if (!Number.isInteger(width) || width < 1 ||
          (track.name.endsWith('.quaternion') && width !== 4) ||
          (/\.(position|scale)$/.test(track.name) && width !== 3)) issue('an incomplete track');
      if (!samples.has(values)) {
        for (let i = 0; i < values.length; i++)
          if (!Number.isFinite(values[i])) issue('a non-finite value at sample ' +
            (Math.floor(i * times.length / values.length) + 1));
        samples.add(values);
      }
    }
  }
}

// All parts sharing a texture must finish copying before closing its bitmap.
// Both renderers and context restoration use the packed WASM texels.
function releaseImages(scenes) {
  const images = new Set();
  for (const scene of scenes) scene.traverse(o => {
    if (!o.material) return;
    for (const m of Array.isArray(o.material) ? o.material : [o.material])
      for (const value of Object.values(m)) if (value?.isTexture) images.add(value.image);
  });
  for (const image of images) image?.close?.();
}

function bounds(p) {
  const lo = [Infinity, Infinity, Infinity],
    hi = [-Infinity, -Infinity, -Infinity];
  for (let i = 0; i < p.length; i += 3)
    for (let j = 0; j < 3; j++) {
      const v = p[i + j];
      if (!Number.isFinite(v)) fail('The rig contains invalid coordinates.');
      if (v < lo[j]) lo[j] = v;
      if (v > hi[j]) hi[j] = v;
    }
  return { center: lo.map((x, k) => (hi[k] + x) * 0.5), size: lo.map((x, k) => hi[k] - x) };
}
function collect(scene, verification) {
  const parts = [],
    bones = [],
    ids = new Map(),
    rigged = new Set(),
    textures = new Map();
  let n = 0,
    f = 0,
    nMatrices = 0,
    texels = 0,
    skipped = 0;
  scene.updateMatrixWorld(true);
  scene.traverseVisible((mesh) => {
    if (!mesh.isMesh) return;
    if (mesh.isInstancedMesh) fail('Apply mesh instances to individual objects before exporting.');
    const g = mesh.geometry,
      attr = g.attributes,
      v = attr.position?.count || 0;
    const faces = (g.index?.count ?? v) / 3;
    if (!v || !faces) return;
    if (!Number.isInteger(faces)) fail('One of the primitives is not a triangle mesh.');
    const skin = mesh.isSkinnedMesh ? mesh.skeleton : null;
    if (skin && (!attr.skinIndex || !attr.skinWeight || !skin.bones.length))
      fail('Incomplete skin binding in ' + mesh.name);
    const localBones = [];
    if (skin) {
      rigged.add(skin);
      for (const bone of skin.bones) {
        if (!ids.has(bone)) {
          ids.set(bone, bones.length);
          bones.push(bone);
        }
        localBones.push(ids.get(bone));
      }
    }
    const material = mesh.material,
      map = material.map;
    if (!verification && map?.image && attr.uv && !textures.has(map)) {
      const img = map.image;
      const scale = Math.min(1, 2048 / Math.max(img.width, img.height));
      const w = Math.max(1, Math.round(img.width * scale)),
        h = Math.max(1, Math.round(img.height * scale));
      if (texels + w * h <= 16777216) {
        const element = document.createElement('canvas');
        element.width = w;
        element.height = h;
        const ctx = element.getContext('2d', { willReadFrequently: true });
        ctx.drawImage(img, 0, 0, w, h);
        const data = new Uint32Array(ctx.getImageData(0, 0, w, h).data.buffer);
        element.width = element.height = 0;
        textures.set(map, { data, w, h, begin: texels });
        texels += w * h;
        map.updateMatrix();
      } else skipped++;
    }
    const name = mesh.userData.name || mesh.name || g.name || 'Mesh ' + (parts.length + 1);
    let label = name + (material.name && material.name !== name ? ' · ' + material.name : '');
    if (parts.some((p) => p.label === label)) label += ' (' + (parts.length + 1) + ')';
    parts.push({
      mesh,
      material,
      name,
      label,
      skin,
      localBones,
      restMatrix: skin ? null : mesh.matrixWorld.clone(),
      slot: nMatrices,
      begin: n,
      first: f,
      v,
      faces,
      attr,
    });
    n += v;
    f += faces;
    nMatrices += skin ? localBones.length : 1;
  });
  if (!n) fail('No visible triangle meshes were found in the default scene.');
  return { parts, bones, rigged, textures, skipped, n, f, nMatrices, texels };
}
// Several clothing meshes may share one skeleton. A shared WASM slot is
// safe only for attached siblings whose complete transforms remain equal
// in every clip. A moving parent is fine. A moving sibling gets its own
// slot even if the rest pose happens to match. Keep the original slot
// numbering for the portable bake-history fingerprint.
function sharePalettes(model, gltf) {
  const animated = new Set(), tracked = new Set(), first = new Map();
  for (const clip of gltf.parser.json.animations || [])
    for (const { target } of clip.channels) if (target.path !== 'weights') animated.add(target.node);
  for (const clip of gltf.animations)
    for (const track of clip.tracks)
      if (!track.name.endsWith('.morphTargetInfluences')) tracked.add(track.name.slice(0, track.name.lastIndexOf('.')));
  let count = 0;
  for (const part of model.parts) {
    const { mesh, skin, nodeIndex } = part;
    part.originalSlot = part.slot;
    if (skin && mesh.bindMode === AttachedBindMode && nodeIndex != null && !animated.has(nodeIndex) &&
        !tracked.has(mesh.name) && !tracked.has(mesh.uuid)) {
      let siblings = first.get(skin);
      if (!siblings) first.set(skin, siblings = new Map());
      const source = siblings.get(mesh.parent), ref = source?.mesh;
      if (!source) siblings.set(mesh.parent, part);
      else if (mesh.bindMatrix.equals(ref.bindMatrix) &&
          mesh.position.equals(ref.position) && mesh.quaternion.equals(ref.quaternion) &&
          mesh.scale.equals(ref.scale) && mesh.matrix.equals(ref.matrix) &&
          mesh.matrixWorld.equals(ref.matrixWorld) && mesh.bindMatrixInverse.equals(ref.bindMatrixInverse)) {
        part.slot = source.slot;
        part.sharedPalette = source;
        continue;
      }
    }
    part.slot = count;
    count += skin ? skin.bones.length : 1;
  }
  model.nMatrices = count;
}

function allocate(e, model, verification) {
  const { n, f, parts, nMatrices, texels } = model;
  const end = e.ch_layout(n, f, parts.length, nMatrices, texels, +verification);
  if (!end || end > 510 * 1024 * 1024)
    fail(
      'This model is too large. Try a lower-detail GLB under 1 million vertices and 2 million triangles.',
    );
  const pages = Math.ceil((end - e.memory.buffer.byteLength) / 65536);
  if (pages > 0) e.memory.grow(pages);
  const view = (T, k, size) => new T(e.memory.buffer, e.ch_ptr(k), size);
  const F = Float32Array,
    I = Int32Array,
    U = Uint32Array;
  return {
    input: view(F, 0, 3 * n),
    indices: view(I, 1, 3 * f),
    joints: view(I, 2, 4 * n),
    weights: view(F, 3, 4 * n),
    matrices: view(F, 4, nMatrices * 16),
    colors: verification ? null : view(U, 5, n),
    uvs: verification ? null : view(F, 6, n * 2),
    meta: view(I, 7, 10 * parts.length),
    tex: view(U, 8, texels),
    mask: view(F, 9, n),
    pose: view(F, 10, 3 * n),
    world: view(F, 11, 3 * n),
    rep: view(I, 13, n),
    normals: view(F, 20, 3 * n),
    activeIds: view(I, 21, n),
    staging: view(F, 29, n),
    strength: view(F, 37, n),
    overlay: view(U, 40, n),
    overlayVersion: 0,
    accent: [61, 249, 181],
    previewIndices: !verification && e.ch_normals ? view(U, 30, 3 * f) : null,
    previewRanges: !verification && e.ch_normals ? view(I, 31, 2 * parts.length) : null,
  };
}
function fill(model, s, doc) {
  const checkedMorphs = new Set();
  for (const { data, begin } of model.textures.values()) s.tex.set(data, begin);
  const color = new Color(),
    uv = new Vector2();
  for (let index = 0; index < model.parts.length; index++) {
    const p = model.parts[index],
      { mesh, begin, v, first, faces, material, localBones, slot, attr } = p;
    const g = mesh.geometry;
    const map = material.map,
      tex = model.textures.get(map);
    const cutoff = material.transparent ? Math.max(0.09, material.alphaTest || 0) : material.alphaTest || 0;
    s.meta.set(
      [
        first,
        faces,
        tex?.begin || 0,
        tex?.w || 0,
        tex?.h || 0,
        asByte(cutoff),
        1,
        begin,
        v,
        material.side === 2 || mesh.matrixWorld.determinant() < 0 ? 1 : 0,
      ],
      index * 10,
    );
    for (let j = 0; j < faces * 3; j++) {
      const src = g.index ? g.index.getX(j) : j;
      if (src < 0 || src >= v || !Number.isInteger(src)) fail('Out-of-range triangle index.');
      s.indices[first * 3 + j] = begin + src;
    }
    // Weld coincident UV-split corners in the same primitive, but keep
    // overlapping pieces of clothing and skin independently editable.
    const cache = new Map();
    for (let j = 0; j < v; j++) {
      const k = begin + j,
        a = attr.position;
      const x = a.getX(j),
        y = a.getY(j),
        z = a.getZ(j);
      s.input[3 * k] = x;
      s.input[3 * k + 1] = y;
      s.input[3 * k + 2] = z;
      let sum = 0;
      if (p.skin) {
        for (let c = 0; c < 4; c++) {
          const id = attr.skinIndex.getComponent(j, c),
            w = attr.skinWeight.getComponent(j, c);
          if (
            !Number.isFinite(w) ||
            w < 0 ||
            w > 1.001 ||
            !Number.isInteger(id) ||
            id < 0 ||
            (w > 0 && id >= localBones.length)
          )
            fail('Invalid bone index or skin weight in ' + p.name);
          s.joints[k * 4 + c] = slot + (w > 0 ? id : 0);
          s.weights[k * 4 + c] = w;
          sum += w;
        }
      }
      if (sum < 1e-7) {
        if (p.skin) (p.unweighted ??= new Set()).add(k);
        s.joints[4 * k] = slot;
        s.weights[4 * k] = 1;
      } else for (let c = 0; c < 4; c++) s.weights[k * 4 + c] /= sum;
      // Overlapping vertices can belong to different animated attachments.
      // Include the normalized nonzero influences in the seam key.
      let key = x + ',' + y + ',' + z;
      for (let c = 4 * k; c < 4 * k + 4; c++)
        if (s.weights[c] > 0) key += '|' + s.joints[c] + ',' + s.weights[c];
      const existing = cache.get(key);
      s.rep[k] = existing ?? k;
      if (existing === undefined) cache.set(key, k);
      if (!s.colors) continue;
      color.copy(material.color || new Color(1, 1, 1));
      let alpha = material.opacity ?? 1;
      if (attr.color) {
        color.r *= attr.color.getX(j);
        color.g *= attr.color.getY(j);
        color.b *= attr.color.getZ(j);
        if (attr.color.itemSize === 4) alpha *= attr.color.getW(j);
      }
      const rgb = color.getRGB({}, SRGBColorSpace);
      s.colors[k] = asByte(rgb.r) | (asByte(rgb.g) << 8) | (asByte(rgb.b) << 16) | (asByte(alpha) << 24);
      if (tex && attr.uv) {
        const coords = attr['uv' + map.channel] || attr.uv;
        uv.set(coords.getX(j), coords.getY(j));
        map.transformUv(uv);
        if (!Number.isFinite(uv.x + uv.y)) fail('Invalid texture coordinates.');
        s.uvs[k * 2] = uv.x;
        s.uvs[k * 2 + 1] = uv.y;
      }
    }
    if (g.morphAttributes.position?.length) {
      // GLTFLoader fills a missing POSITION target with the base attribute.
      // Applying that as a relative delta scales the mesh when a normal-only
      // expression is active. Preserve its channel index and record an empty
      // delta in the bake fingerprint without allocating a full vertex array.
      const meshId = doc.nodes[p.nodeIndex]?.mesh;
      const targets = doc.meshes[meshId]?.primitives[p.primitiveIndex]?.targets;
      p.morphs = g.morphAttributes.position.map((src, q) => {
        if (targets?.[q] && targets[q].POSITION == null) return { omitted: true, array: new Float32Array(0) };
        if (src.count !== v || src.itemSize !== 3) fail('A shape key does not match the vertex count in ' + p.name);
        // A zero-weight expression may not be activated until late in a
        // different clip. Reject broken deltas before they enter the solver.
        if (src.array instanceof Float32Array && !checkedMorphs.has(src)) {
          const stride = src.isInterleavedBufferAttribute ? src.data.stride : 3;
          const start = src.isInterleavedBufferAttribute ? src.offset : 0;
          for (let i = start, end = start + v * stride; i < end; i += stride)
            if (!Number.isFinite(src.array[i] + src.array[i+1] + src.array[i+2]))
              fail('Shape key ' + (q + 1) + ' has non-finite positions in ' + p.name + '.');
          checkedMorphs.add(src);
        }
        return src;
      });
    }
  }
}
export class Rig {
  static async load(buffer, fileName, wasm, {verification = false} = {}) {
    const id = inspect(buffer);
    const manager = new LoadingManager();
    manager.setURLModifier((url) => {
      if (!url.startsWith('blob:') && !url.startsWith('data:'))
        fail('This editor only opens embedded GLB assets.');
      return url;
    });
    let missingTexture = false;
    manager.onError = () => {
      missingTexture = true;
    };
    const loader = new GLTFLoader(manager).setMeshoptDecoder(MeshoptDecoder).register(localMorphTracks);
    // Verification needs skin, transforms, morphs and topology. Prevent
    // the loader from decoding images or allocating preview textures.
    if (verification) loader.register(parser => {
      parser.loadTexture = () => Promise.resolve(null);
      return {name:'SoftLabGeometryOnly', loadTexture:parser.loadTexture};
    });
    const gltf = await loader.parseAsync(buffer, '');
    let model;
    try {
      model = collect(gltf.scene, verification);
      checkAnimations(gltf.animations, model.parts);
    } finally {
      releaseImages(gltf.scenes);
    }
    // Recover the source node, even when the same mesh was instanced
    // several times and GLTFLoader cloned a group of primitives.
    const parser = gltf.parser,
      byObject = new Map();
    const findNodes = async (index) => {
      const src = parser.json.nodes[index];
      if (src.mesh !== undefined) byObject.set(await parser.getDependency('node', index), index);
      await Promise.all((src.children || []).map(findNodes));
    };
    await Promise.all((parser.json.scenes[parser.json.scene ?? 0]?.nodes || []).map(findNodes));
    for (const part of model.parts) {
      let o = part.mesh;
      while (o && !byObject.has(o)) o = o.parent;
      part.nodeIndex = byObject.get(o);
      part.nodeName = parser.json.nodes[part.nodeIndex]?.name;
      part.primitiveIndex = parser.associations.get(part.mesh)?.primitives ?? 0;
    }
    const e = new WebAssembly.Instance(wasm, {}).exports;
    e._initialize?.();
    sharePalettes(model, gltf);
    const arrays = allocate(e, model, verification);
    fill(model, arrays, parser.json);
    const self = new Rig();
    Object.assign(self, model, arrays, {
      e,
      solverModule: wasm,
      id,
      fileName,
      scene: gltf.scene,
      clips: gltf.animations,
      source: buffer,
      licensed: Object.entries(parser.json.asset.extras || {}).some(([key, text]) =>
        /license$/i.test(key) && typeof text === 'string' && /commercial license/i.test(text)),
      sourceAccessor: (index) => parser.getDependency('accessor', index),
      missingTexture,
    });
    self.mixer = new AnimationMixer(self.scene);
    // A GLB frequently reuses one skeleton across clothing, body and hair.
    // Reuse its palette only when both transforms match on this frame.
    const firstPalette = new Map();
    self.paletteParts = self.parts.filter(p => !p.sharedPalette);
    self.morphParts = self.parts.filter(p => p.morphs);
    for (const p of self.paletteParts)
      if (p.skin) {
        const first = firstPalette.get(p.skin);
        if (first) p.paletteSource = first;
        else {
          firstPalette.set(p.skin, p);
          p.paletteLeft = new Matrix4();
        }
      }
    self.motion = 'rest';
    self.fit = new Matrix4();
    self.base = new Matrix4();
    self.poseAt(0);
    const { center, size } = bounds(arrays.pose);
    const longest = Math.max(size[1], size[0] * 0.63, size[2] * 0.63);
    if (longest < 1e-8) fail('The imported model has zero size.');
    const scale = 3.2 / longest;
    self.size = size.map((x) => x * scale);
    self.fit
      .makeScale(scale, scale, scale)
      .setPosition(-center[0] * scale, -center[1] * scale, -center[2] * scale);
    self.poseAt(0);
    // Capture the skinned bind pose once. Binding must be independent of
    // the currently selected animation, expression weights and playhead.
    self.restPose = self.pose.slice();
    for (const p of self.parts) p.reflected = p.mesh.matrixWorld.determinant() < 0;
    if (!e.ch_setup()) fail('The mesh has invalid connectivity.');
    if (verification) self.previewFaces = 0;
    else await preparePreview(self);
    self.totalSelected = 0;
    self.soloIndex = -1;
    self.visibility = new MeshVisibility(self.parts);
    self.visibleCount = self.parts.length;
    self.visibleFaces = self.f;
    self.visiblePreview = self.previewFaces;
    self.symmetry = false;
    self.maskVersion = 0;
    self.shapeVersion = 0;
    const names = new Map();
    for (let i = 0; i < model.bones.length; i++) {
      const b = model.bones[i];
      names.set(b, i);
    }
    self.parents = model.bones.map((b) => names.get(b.parent) ?? -1);
    for (const t of self.textures.values()) delete t.data;
    return self;
  }
  // Speculative worker inputs update animated nodes and local morphs only.
  // Keep the visible skinned pose intact until a completed frame is adopted.
  paletteAt(t) {
    if (this.action) this.mixer.setTime(t);
    this.scene.updateMatrixWorld(true);
    for (const sk of this.rigged) sk.update();
    this.base.copy(this.fit);
    if (this.motion === 'sway') {
      const angle = 0.105 * Math.sin(t * 4.2);
      const sway = (this.sway ??= new Matrix4()).makeRotationZ(angle);
      sway.setPosition(0.13 * Math.sin(4.2 * t), 0.09 * Math.sin(t * 8.4), 0);
      this.base.premultiply(sway);
    }
    const left = (this.left ??= new Matrix4()),
      m = (this.matrix ??= new Matrix4());
    for (const p of this.paletteParts) {
      const { mesh, skin, slot } = p;
      left.multiplyMatrices(this.base, mesh.matrixWorld);
      if (skin) {
        left.multiply(mesh.bindMatrixInverse);
        const first = p.paletteSource;
        if (first && first.paletteLeft.equals(left) && mesh.bindMatrix.equals(first.mesh.bindMatrix)) {
          this.matrices.copyWithin(slot * 16, first.slot * 16, (first.slot + skin.bones.length) * 16);
        } else {
          p.paletteLeft?.copy(left);
          for (let i = 0; i < skin.bones.length; i++) {
            m.fromArray(skin.boneMatrices, i * 16)
              .multiply(mesh.bindMatrix)
              .premultiply(left);
            m.toArray(this.matrices, (slot + i) * 16);
          }
        }
      } else left.toArray(this.matrices, slot * 16);
    }
    // Morph weights are per primitive, including those sharing a palette.
    for (const p of this.morphParts) {
      const mesh = p.mesh;
      const weights = mesh.morphTargetInfluences;
      if (!p.lastWeights || weights.some((w, k) => w !== p.lastWeights[k])) {
        // Face rigs often have dozens of targets, with only a couple in use.
        // Start from a cached neutral position and skip entire zero tracks.
        const dst = (p.morphDest ??= this.input.subarray(p.begin * 3, (p.begin + p.v) * 3));
        const base = (p.neutral ??= dst.slice());
        dst.set(base);
        const relative = mesh.geometry.morphTargetsRelative;
        for (let q = 0; q < p.morphs.length; q++) {
          const w = weights[q];
          if (!w) continue;
          const src = p.morphs[q];
          if (src.omitted) continue;
          if (!src.isInterleavedBufferAttribute && !src.normalized && src.itemSize === 3 && relative) {
            const delta = src.array;
            for (let j = 0; j < dst.length; ++j) dst[j] += w * delta[j];
          } else {
            for (let j = 0; j < p.v; ++j)
              for (let k = 0; k < 3; k++) {
                const i = j * 3 + k;
                dst[i] += w * (src.getComponent(j, k) - (relative ? 0 : base[i]));
              }
          }
        }
        p.lastWeights = [...weights];
      }
    }
    if (!this.e.ch_pose_ok()) fail('The skeleton contains an invalid transform.');
  }
  poseAt(t, recording = false) {
    this.paletteAt(t);
    if (recording) this.e.ch_bake_skin();
    else this.e.ch_skin();
  }
  changeMotion(id) {
    this.motionRevision = (this.motionRevision || 0) + 1;
    this.mixer.stopAllAction();
    this.action = null;
    this.motion = id;
    this.regions?.activateMotion?.(id);
    if (id.startsWith('clip-')) {
      this.action = this.mixer
        .clipAction(this.clips[Number(id.slice(5))])
        .reset()
        .play();
    }
    this.poseAt(0);
    this.e.ch_reset();
    ++this.shapeVersion;
  }
  updateWeights() {
    if (this.regions) {
      this.regions.commitMask();
      ++this.maskVersion;
      return;
    }
    this.e.ch_apply();
    ++this.maskVersion;
    ++this.shapeVersion;
    this.totalSelected = this.mask.reduce((n, w) => n + (w > 0.001), 0);
  }
  partWeights(key, operation) {
    const [kind, index] = key.split(':');
    const bone = Number(index);
    if (kind === 'mesh' && !this.isVisible(bone)) return;
    if (kind === 'bone' && !this.parts.some((p,i) => this.isVisible(i) && p.localBones.includes(bone))) return;
    if (operation === 'replace') this.clearVisible();
    for (let i = 0; i < this.parts.length; i++) {
      const p = this.parts[i];
      if (!this.isVisible(i)) continue;
      if (kind === 'mesh' && i !== bone) continue;
      if (kind === 'bone' && !p.localBones.includes(bone)) continue;
      for (let j = p.begin; j < p.begin + p.v; j++) {
        let value = 1;
        if (kind === 'bone') {
          value = 0;
          for (let c = 4 * j; c < 4 * j + 4; c++)
            if (p.localBones[this.joints[c] - p.slot] === bone) value += this.weights[c];
        }
        if (operation === 'subtract') this.mask[j] = Math.max(0, this.mask[j] - value);
        else this.mask[j] = Math.max(this.mask[j], value);
      }
    }
    this.updateWeights();
  }
  setSymmetry(enabled) {
    if (this.symmetry === enabled) return;
    if (enabled) this.mirrorPairs ??= prepareSymmetry(this);
    this.symmetry = enabled;
    syncMirrorVisibility(this);
  }
  isVisible(index) { return this.meta[index * 10 + 6] === 1; }
  clearVisible() {
    for (const [i,p] of this.parts.entries())
      if (this.isVisible(i)) this.mask.fill(0,p.begin,p.begin+p.v);
  }
  keepHidden(target,previous) {
    if (this.visibleCount === this.parts.length) return;
    for (const [i,p] of this.parts.entries())
      if (!this.isVisible(i)) target.set(previous.subarray(p.begin,p.begin+p.v),p.begin);
  }
  isolate(index) {
    // Solo temporarily overrides the visibility layers. Leaving Solo restores them.
    this.soloIndex = index;
    ++this.visibility.version;
    this.visibleCount = this.visibleFaces = this.visiblePreview = 0;
    for (const [i,p] of this.parts.entries()) {
      const show = index < 0 ? this.visibility.visible(i) : index === i;
      this.meta[i * 10 + 6] = +show;
      if (!show) continue;
      ++this.visibleCount;
      this.visibleFaces += p.faces;
      this.visiblePreview += this.previewRanges?.[2*i+1] || 0;
    }
    syncMirrorVisibility(this);
    ++this.shapeVersion;
  }
  boneAt(index, vec) {
    return vec.setFromMatrixPosition(this.bones[index].matrixWorld).applyMatrix4(this.base);
  }
  pack(mask = this.mask) {
    // Preserve soft falloff values, including the sub-percent edge of a stroke.
    return packMask(mask, this.n);
  }
  decodeMask(setup) {
    if (setup?.format !== setupFormat || setup.id !== this.id || typeof setup.data !== 'string')
      fail('This setup belongs to a different GLB. Open the same file used when saving it.');
    if (setup.vertices !== this.n) fail('The saved vertex count does not match this model.');
    return unpackMask(setup.data, this.n);
  }
  unpack(setup) {
    this.mask.set(this.decodeMask(setup));
    this.updateWeights();
  }
  dispose() {
    this.mixer.stopAllAction();
    this.mixer.uncacheRoot(this.scene);
    for (const p of this.parts) {
      p.mesh.geometry.dispose();
      for (const x of Object.values(p.material))
        if (x?.isTexture) {
          x.dispose();
        }
      p.material.dispose();
    }
  }
}
