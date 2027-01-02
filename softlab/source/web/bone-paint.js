// Generate ordinary editable weights once, entirely in the skin's bind space.
// No rig changes, animation sampling, viewport coordinates or per-frame work.
import { Vector3 } from 'three';

export const targets = new Map([
  ['Cheeks', 'cheek'], ['Shoulders', 'shoulder'], ['Upper arms', 'arm'],
  ['Pectorals', 'pec'], ['Chest · gentle', 'chest'], ['Chest · soft', 'chest'],
  ['Abdomen', 'abdomen'], ['Waist', 'waist'], ['Glutes', 'glute'],
  ['Thighs', 'thigh'], ['Calves', 'calf'],
]);
export const boneName = (b, i) => String(b.userData?.name || b.name || 'Bone ' + (i + 1));

// Match bone names, never arbitrary substring hits such as "ForeArm", "Armature"
// or "EyeLid". Separate side tokens before removing Blender segment numbers.
const roles = [
  ['cheek', /^(?:cheek(?:bone|puff|lower|upper|inner|outer)?|(?:lower|upper)cheek)s?$/],
  ['deltoid', /^deltoids?$/],
  ['arm', /^(?:(?:upper|up)?arm|shldr|humerus|biceps?|triceps?)$/],
  ['shoulder', /^(?:shoulder|clavicle|collar(?:bone)?|clav)$/],
  ['pec', /^(?:pectoral(?:is)?|pec)s?$/],
  ['breast', /^(?:breast|bust|boob|mune|oppai)s?$/],
  ['abdomen', /^(?:abdominals?|abs|belly|stomach|tummy|abdomen)$/],
  ['waist', /^(?:waist|flanks?|lovehandles?)$/],
  ['glute', /^(?:glut(?:e|eus|eusmaximus)|butt(?:ock)?|buttcheek|rearcheek)s?$/],
  ['thigh', /^(?:thigh|upleg|upperleg|femur|quadriceps?)$/],
  ['calf', /^(?:shin|calf|lowerleg|leg|knee|tibia)$/],
  ['hip', /^(?:hips?|pelvis)$/],
  ['spine', /^(?:spine|spn|ribs?|ribcage|torso|lowerback|upperbody|abdomenlower|abdomenupper)$/],
  ['thorax', /^(?:chest(?:lower|upper)?|upperchest|thorax)$/],
  ['neck', /^neck$/], ['head', /^head$/], ['eye', /^eye$/],
];

export function classify(name) {
  // Examples: mixamorig1:LeftUpLeg, DEF-upper_arm.L.001, CC_Base_R_Thigh,
  // upperarm_twist_01_l, J_Bip_L_LowerLeg, lThighBend.
  let id = name.toLowerCase().split(/[:|/]/).pop()
    .replace(/^(?:mixamorig\d*|bip(?:ed)?\d*|j[ _.-]*bip|cc[ _.-]*base|def|org|mch|valvebiped[_.-]*bip\d*|b|jnt|bone|j)[ _.-]+/, '')
    .replace(/^mixamorig\d*/, '').replace(/(?:[._ -](?:jnt|bone|def))$/,'')
    .replace(/[._ -]?\d+$/, '');
  let side = 0;
  const mark = id.match(/^(left|right|[lr](?=[._ -]))|(?:[._ -]([lr])|(left|right))$/);
  if (mark) {
    side = (mark[1] || mark[2] || mark[3])[0] === 'l' ? 1 : -1;
    id = id.replace(mark[0], '');
  }
  id = id.replace(/[._ -]/g, '').replace(/\d+/g, '');
  const base = id.replace(/(?:twist|roll|bend|deform|jiggle|soft|physics|spring|helper|joint)+$/, '');
  // Try a full word first so "ribs" stays central even though it begins with R.
  const candidates = [[base, side]];
  const sign = letter => letter === 'l' ? 1 : -1;
  if (!side && /^[lr]/.test(base)) candidates.push([base.slice(1), sign(base[0])]);
  if (!side && /[lr]$/.test(base)) candidates.push([base.slice(0,-1), sign(base.at(-1))]);
  for (const [key, direction] of candidates) {
    const hit = roles.find(([, regex]) => regex.test(key));
    if (!hit) continue;
    let role = hit[0];
    if (key === 'chest' && direction) role = 'breast';
    if (key === 'leg' && !direction) role = '';
    return { role, side: direction, helper: id !== base };
  }
  return { role: '', side };
}

const palettes = new WeakMap();
function palette(part, rig) {
  if (palettes.has(part)) return palettes.get(part);
  const used = new Set();
  for (let c = 4 * part.begin, end = c + 4 * part.v; c < end; c++)
    if (rig.weights[c] > 0) used.add(rig.joints[c] - part.slot);
  const result = part.localBones.map((index, j) => {
    const name = boneName(rig.bones[index], index);
    return { name, index, ...classify(name), used: used.has(j) };
  });
  palettes.set(part, result);
  return result;
}

const midpoint = (a, b) => a && b && a.clone().lerp(b, .5);
const smooth = (a, b, x) => {
  const t = Math.max(0, Math.min(1, (x - a) / (b - a)));
  return t * t * (3 - 2 * t);
};
const band = (a,b,c,d,x) => smooth(a,b,x) * smooth(d,c,x);

// A spine, hip or head usually controls several different surfaces. Only use
// these broad influences when paired landmarks define the character's own
// left, up and front directions. The joint palette is local to each skin.
function bodyFrame(skin, bones) {
  const point = (role, side = 0) => {
    const i = bones.findIndex(b => b.role === role && b.side === side && !b.helper);
    if (i < 0) return null;
    return new Vector3().setFromMatrixPosition(skin.boneInverses[i].clone().invert());
  };
  const legs = [point('thigh', 1), point('thigh', -1)];
  const arms = [point('arm', 1), point('arm', -1)];
  const origin = midpoint(...legs) || point('hip');
  if (!origin) return;
  const shoulders = midpoint(...arms);
  const head = point('head'), eyes = midpoint(point('eye', 1), point('eye', -1));
  const neck = point('neck') || shoulders?.clone().lerp(origin, -.1) || head?.clone().lerp(origin, .18);
  if (!neck) return;
  const up = neck.clone().sub(origin), height = up.length();
  if (!(height > 1e-8)) return;
  up.normalize();
  const [left, right] = shoulders ? arms : legs;
  if (!left || !right) return;
  const across = left.clone().sub(right);
  const front = new Vector3().crossVectors(across, up);
  if (front.length() < .07 * height) return;
  front.normalize();
  const lateral = new Vector3().crossVectors(up, front);
  const scale = 1 / height;
  const level = p => p.clone().sub(origin).dot(up) * scale;
  return { origin, up, front, lateral, scale, head, eyeY: eyes && level(eyes),
    armY: shoulders && level(shoulders), armX: shoulders && across.dot(lateral) * scale * .5 };
}

const shared = {
  chest: ['thorax', 'spine'], pec: ['thorax', 'spine'],
  waist: ['spine', 'hip', 'abdomen'], abdomen: ['waist', 'hip', 'spine', 'thorax'],
  glute: ['hip', 'thigh', 'spine', 'waist'], cheek: ['head'],
  shoulder: ['arm', 'thorax', 'spine'],
};
const specific = {
  chest: ['breast', 'pec'], pec: ['pec', 'breast'], shoulder: ['deltoid', 'shoulder'],
};
function restrict(target, f, p) {
  p.sub(f.origin).multiplyScalar(f.scale);
  const x = Math.abs(p.dot(f.lateral)), y = p.dot(f.up), z = p.dot(f.front);
  switch (target) {
    case 'chest':
    case 'pec': {
      const pec = target === 'pec';
      return band(pec ? .52 : .46, .62, .74, pec ? .94 : .87, y) *
        band(.004, .063, .21, .32, x) * smooth(.035, pec ? .145 : .185, z);
    }
    case 'abdomen':
      return band(.015, .19, .38, .59, y) * smooth(.255, .125, x) * smooth(.03, .18, z);
    case 'waist':
      return band(.07, .21, .35, .49, y) * smooth(.36, .235, x);
    case 'glute':
      return band(-.23, -.11, .035, .20, y) * band(.005, .075, .21, .36, x) * smooth(-.01, -.145, z);
    case 'shoulder':
      if (!f.armY || !f.armX) return 0;
      return smooth(.22, .075, Math.hypot(x - f.armX, y - f.armY, z));
    case 'cheek':
      if (!f.head || !f.eyeY) return 0;
      return band(.036, .069, .104, .145, x) * band(.012, .045, .075, .127, f.eyeY - y) *
        smooth(.045, .13, z);
    default: return 0;
  }
}

function bodyParts(rig, target, scope) {
  const parts = rig.parts.filter((p, i) => p.skin && (rig.isVisible ? rig.isVisible(i) : rig.soloIndex < 0 || rig.soloIndex === i));
  if (rig.soloIndex >= 0 || scope === 'all') return parts;
  if (scope.startsWith('mesh:')) return parts.filter(p => p === rig.parts[Number(scope.slice(5))]);
  // A material can be shared between a face and the eyes. Test the mesh
  // identifier separately before using material names as a positive hint.
  const likely = parts.filter(p => !/hair|lashes|eyebrow|brows|teeth|tongue|eyeball|(?:^|[_. -])eyes?(?:$|[_. 0-9-])|beard|wig\b|helmet|visor|weapon|sword|antenna/i.test(p.name));
  const body = likely.filter(p => /body|skin|figure|genesis|base.?mesh|facemesh/i.test(p.label) ||
    (target === 'cheek' && /face|head/i.test(p.name)));
  // Some characters have no separate skin under the sleeves or trousers.
  // Without a clear body mesh retain the visible weighted surfaces.
  return body.length ? body : likely;
}

// This is a pure proposal. A failed match or a cancelled dialog never touches
// the current mask. Bind positions also ignore any animated morph targets.
export function proposePaint(rig, target, scope = 'body') {
  const parts = bodyParts(rig, target, scope);
  const named = target.startsWith('bone:') ? Number(target.slice(5)) : null;
  const available = new Set();
  for (const p of parts)
    for (const b of palette(p, rig)) if (b.used) available.add(b.role);
  const exact = (specific[target] || [target]).find(key => available.has(key));
  const estimated = named === null && !exact;
  const roles = estimated ? shared[target] : [exact];
  if (!parts.length || (estimated && !roles)) return null;
  const values = new Float32Array(rig.n), matched = new Set(), meshes = new Set();
  const pos = new Vector3();
  let count = 0;
  for (const part of parts) {
    const bones = palette(part, rig);
    const flags = bones.map(b => b.used && (named !== null ? b.index === named : roles.includes(b.role)));
    if (!flags.some(Boolean)) continue;
    const frame = estimated && bodyFrame(part.skin, bones);
    if (estimated && !frame) continue;
    const xyz = estimated && (part.neutral || rig.input.subarray(3 * part.begin, 3 * (part.begin + part.v)));
    const bind = i => pos.fromArray(xyz, i * 3).applyMatrix4(part.mesh.bindMatrix);
    const weight = j => {
      let sum = 0;
      for (let c = j * 4; c < j * 4 + 4; c++)
        if (flags[rig.joints[c] - part.slot]) sum += rig.weights[c];
      return Math.min(1, sum);
    };
    if (estimated && target === 'cheek' && frame.head && !frame.eyeY) {
      // Rigs with a single head joint often omit eyes. Locate the eye line
      // relative to the crown of the weighted head, never the top of the hair.
      let crown = -Infinity;
      for (let i = 0; i < part.v; ++i) if (weight(i + part.begin) > .5)
        crown = Math.max(crown, bind(i).sub(frame.origin).dot(frame.up) * frame.scale);
      if (crown < 1.23 || crown > 1.95) continue;
      frame.eyeY = crown - .205;
    }
    for (let i = 0; i < part.v; i++) {
      const j = part.begin + i;
      let w = weight(j);
      if (!w) continue;
      if (estimated) w *= restrict(target, frame, bind(i));
      if (!(w > 0)) continue;
      values[j] = w;
      if (w <= .001) continue;
      count++;
      meshes.add(part.label);
      for (let c = j * 4; c < j * 4 + 4; c++) {
        const k = rig.joints[c] - part.slot;
        if (flags[k] && rig.weights[c] > 0) matched.add(bones[k].name);
      }
    }
  }
  return count ? { values, count, estimated, bones: [...matched], meshes: [...meshes] } : null;
}
