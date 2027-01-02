// Viewport state only. Do not alter the source scene, simulation roles, masks
// or export geometry when hiding an item. IDs refer to GLB primitives.
const wearable = /\b(?:garments?|outfits?|clothes|clothing|cloth|accessor(?:y|ies)|apparel|wardrobe|costumes?|uniforms?|armor|armour|armored|armoured|suits?|bodysuits?|swim\w*|bikinis?|shirts?|tshirts?|tank|tops?|blouses?|sleeves?|cuffs?|vests?|tunics?|sweaters?|hoodies?|jackets?|coats?|robes?|dresses|dress|gowns?|skirts?|miniskirts?|overskirts?|petticoats?|kilts?|capes?|cloaks?|mantles?|tabards?|frocks?|trains?|drapes?|pants|shorts|trousers|jeans|leggings|tights|stockings?|socks?|briefs?|bras?|underwear|halter|lingerie|waistbands?|corsets?|seams?|stitching|topstitch\w*|piping|trim|embroider\w*|zippers?|lining|collars?|straps?|buckles?|calfskin|shoes?|boots?|sneakers?|sandals?|heels?|soles?|gloves?|gauntlets?|bracers?|greaves?|belts?|baldric|helmets?|hats?|caps?|hoods?|scarves?|scarf|masks?|visors?|glasses|goggles|shades|crowns?|diadem|ribbons?|bows?|ties|hair|hairline|hairstyles?|bangs|fringe|wisps?|braids?|ponytails?|wigs?|beards?|hairpins?|necklaces?|pendants?|chains?|chokers?|earrings?|bracelets?|jewell?ery|rings?|brooch\w*|bags?|backpacks?|pouches?|purses?|weapons?|swords?|shields?|holsters?|wings?)\b/i;

function clean(name) {
  return (name || '').replace(/([A-Z])([A-Z][a-z])/g,'$1 $2')
    .replace(/([a-z])([A-Z])/g,'$1 $2').replace(/[^a-zA-Z]+/g,' ').trim();
}

export function isOutfit(part, role) {
  if (['skirt','dress','cape','detail','garment'].includes(role)) return true;
  // Leggings can serve as collision bodies. Their visibility is independent.
  const name = clean(part.name + ' ' + (part.nodeName || '')).replace(/\bcupid (?:s )?bow\b/gi,'lips');
  const material = clean(part.material?.name);
  if (/\b(body|skin|figure|torso|face|eyes?|teeth|brows?|lashes|nails?)\b/i.test(material) && !wearable.test(material))
    return false;
  return wearable.test(name) || wearable.test(material);
}

export function validVisibility(state, count) {
  const list = a => Array.isArray(a) && a.length <= count && new Set(a).size === a.length &&
    a.every(i => Number.isInteger(i) && i >= 0 && i < count);
  return state && typeof state.hideOutfit === 'boolean' && list(state.hidden) &&
    list(state.revealed) && list(state.include) && list(state.exclude) &&
    (!state.revealed.length || state.hideOutfit) &&
    new Set([...state.include,...state.exclude]).size === state.include.length + state.exclude.length &&
    new Set([...state.hidden,...state.revealed]).size === state.hidden.length + state.revealed.length;
}

export class MeshVisibility {
  constructor(parts) {
    this.parts = parts;
    this.version = 0;
    this.named = parts.map(part => isOutfit(part));
    this.include = new Set();
    this.exclude = new Set();
    this.hidden = new Set();
    this.revealed = new Set();
    this.hideOutfit = false;
    this.refresh();
  }
  refresh(roles) {
    this.roles = roles;
    this.outfit = this.parts.map((part,i) => this.include.has(i) ||
      (!this.exclude.has(i) && (this.named[i] || !!roles && isOutfit(part,roles[i]))));
    this.count = this.outfit.filter(Boolean).length;
    for (const i of this.revealed) if (!this.outfit[i]) this.revealed.delete(i);
    if (!this.count || !this.anyVisible()) this.setGroup(false);
  }
  visible(i) {
    return !this.hidden.has(i) && (!this.hideOutfit || !this.outfit[i] || this.revealed.has(i));
  }
  anyVisible() {
    return this.parts.some((_,i) => this.visible(i));
  }
  setGroup(hide) {
    if (hide && (!this.count || !this.parts.some((_,i) => !this.outfit[i] && !this.hidden.has(i)))) return false;
    this.hideOutfit = hide;
    this.revealed.clear();
    return true;
  }
  setVisible(i, show) {
    if (show) {
      this.hidden.delete(i);
      if (this.hideOutfit && this.outfit[i]) this.revealed.add(i);
    } else {
      if (!this.parts.some((_,j) => j !== i && this.visible(j))) return false;
      if (!this.revealed.delete(i)) this.hidden.add(i);
    }
    return true;
  }
  setMember(i, member) {
    if (member) { this.include.add(i); this.exclude.delete(i); }
    else { this.exclude.add(i); this.include.delete(i); }
    this.refresh(this.roles);
  }
  resetGrouping() {
    this.include.clear();
    this.exclude.clear();
    this.refresh(this.roles);
  }
  showAll() {
    this.hidden.clear();
    this.setGroup(false);
  }
  snapshot() {
    return { hideOutfit:this.hideOutfit, hidden:[...this.hidden], revealed:[...this.revealed],
      include:[...this.include], exclude:[...this.exclude] };
  }
  restore(state,roles) {
    if (!validVisibility(state,this.parts.length)) throw Error('Invalid mesh visibility for this character.');
    for (const key of ['hidden','revealed','include','exclude']) this[key] = new Set(state[key]);
    this.hideOutfit = state.hideOutfit;
    this.refresh(roles);
    if (!this.anyVisible()) throw Error('The project hides every mesh.');
  }
}

// The WASM rasterizer uses the same visibility bit for rendering and picking.
// Exclude cross-mesh symmetry partners as well, including the mirrored cursor.
// Rebuild only on a visibility change. Never recompute pairs from a posed rig.
export function syncMirrorVisibility(r) {
  if (r.symmetry && (r.mirrorSource || (r.soloIndex < 0 && r.visibleCount < r.parts.length))) {
    const map = new Int32Array(r.e.memory.buffer,r.e.ch_ptr(41),r.n);
    if (r.mirrorSource) map.set(r.mirrorSource);
    if (r.soloIndex < 0 && r.visibleCount < r.parts.length) {
      const base = r.mirrorSource ??= map.slice();
      for (const [i,part] of r.parts.entries()) if (!r.isVisible(i)) {
        for (let j=part.begin,end=j+part.v;j<end;++j) {
          if (base[j] >= 0) map[base[j]] = -1;
          map[j] = -1;
        }
      }
    } else r.mirrorSource = null;
  }
  r.e.ch_symmetry(+r.symmetry,r.soloIndex);
}
