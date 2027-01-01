// One identity per source node/primitive, independent of the display label.
// Only the choices are serialized. Triangle addresses never come from a file.
const roleNames = ['ignore', 'body', 'garment', 'detail'];
const key = (node, primitive) => node + '/' + primitive;
const check = (ok, msg = 'Invalid clothing setup.') => { if (!ok) throw Error(msg); };
export const activeSurface = layers => layers?.surface?.enabled && layers.surface.strength > 0 ? layers.surface : null;
export const correcting = layers => layers?.surface?.contact?.mode === 'correct';
export const defaultContact = Object.freeze({mode:'correct', clearance:2, limit:25});
export function contactSettings(options) {
  check(options && ['off','detect','correct'].includes(options.mode) &&
    typeof options.clearance === 'number' && Number.isInteger(options.clearance*2) &&
    options.clearance>=0 && options.clearance<=10 && Number.isInteger(options.limit) &&
    options.limit>=1 && options.limit<=60, 'Invalid clothing collision settings.');
  return {mode:options.mode,clearance:options.clearance,limit:options.limit};
}
export function contactReport(r) {
  const read=r.e.ch_contact_info;
  return {inside:read(0),near:read(1),moved:read(2),capped:read(3),invalid:read(4),
    depth:read(5),push:read(6),interior:read(7)};
}
// Detection is diagnostic. Turning correction off restores the original
// Alpha 1 recipe, even when the user retains custom clearance values.
export function surfaceRecipe(layers) {
  const opts=layers.surface;
  if (correcting(layers)) return ['contact-1',opts.enabled ? opts.strength : 0,opts.gap,opts.parts,opts.contact];
  if (!activeSurface(layers)) return [];
  const {contact,...legacy}=opts;
  return ['follow-1',legacy];
}

export function suggestRoles(r) {
  const ranked = r.parts.map((p, i) => {
    const name = p.name + ' ' + (p.material.name || '');
    const clean = name.replace(/([a-z])([A-Z])/g, '$1 $2').toLowerCase().replace(/[_0-9.-]/g,' ');
    let painted = 0;
    for (let j = p.begin; j < p.begin + p.v; ++j) if (r.strength[j] > .001) ++painted;
    const score = p.v + painted * 20;
    if (/\b(hair|brows?|eyebrows?|eyes?|lash(es)?|teeth|tongue|nails?|bows?|knots?|ties|shoelaces|necklace|weapon|shoes?|boots?|cord|jewel\w*)\b/.test(clean))
      return { i, role: 'ignore', score: 0 };
    if (/\b(seams?|stitch(es|ing)?|topstitch\w*|piping|trim|rolled edges?|bound finish|embroid\w*|zippers?|edging)\b/.test(clean))
      return { i, role: 'detail', score };
    if (/\b(garments?|clothes|clothing|shirts?|t ?shirts?|tank|top|bikini|sleeves?|vest|swim\w*|sweater|blouse|shorts|briefs?|bra|underwear|bodysuit|halter|pants|leggings|tights|jeans|hoodie|jersey|jacket|uniform|waistband|socks?)\b/.test(clean))
      return { i, role: 'garment', score };
    if (/\b(body|skin|torso|figure|base|human|anatomy|genesis)\b/.test(clean))
      return { i, role: 'body', score };
    return { i, role: 'ignore', score };
  });
  if (!ranked.some(x => x.role === 'body')) {
    const best = ranked.filter(x => x.role === 'ignore' && x.score).sort((a,b) => b.score - a.score)[0];
    if (best) best.role = 'body';
  }
  return ranked.map(x => x.role);
}

export function settingsFor(r, roles, gap = 20, strength = 100, enabled = true, contact) {
  const parts = [];
  for (const [j,p] of r.parts.entries()) if (roles[j] && roles[j] !== 'ignore')
    parts.push([p.nodeIndex, p.primitiveIndex, roles[j]]);
  return { version: 1, enabled, gap, strength, parts,
    ...(contact!==undefined && {contact:contactSettings(contact)}) };
}

export function prepareSurface(r, source) {
  if (source === undefined) return null;
  check(source && source.version === 1 && typeof source.enabled === 'boolean' &&
    Number.isInteger(source.gap) && source.gap >= 1 && source.gap <= 250 &&
    Number.isInteger(source.strength) && source.strength >= 0 && source.strength <= 100 &&
    Array.isArray(source.parts) && source.parts.length <= r.parts.length);
  const parts = new Map(r.parts.map((p,i) => [key(p.nodeIndex,p.primitiveIndex), i]));
  const roles = r.parts.map(() => 'ignore');
  for (const row of source.parts) {
    check(Array.isArray(row) && row.length === 3);
    const [node,prim,role] = row;
    const i = parts.get(key(node,prim));
    check(Number.isSafeInteger(node) && node >= 0 && Number.isSafeInteger(prim) && prim >= 0 &&
      i !== undefined && roles[i] === 'ignore' && roleNames.indexOf(role) > 0,
      'A clothing part is missing or assigned twice. Check the mesh layout.');
    roles[i] = role;
  }
  check(roles.includes('body') && roles.includes('garment'), 'Choose at least one Body and one Garment on separate mesh parts.');
  const settings=settingsFor(r,roles,source.gap,source.strength,source.enabled,source.contact);
  const dst = r.e.ch_ptr(42);
  check(dst, 'No space for clothing on this character. Reduce geometry or embedded textures.');
  const tmp = new WebAssembly.Instance(r.solverModule, {}).exports;
  tmp._initialize?.();
  const end = tmp.sl_bind_layout(r.n,r.f);
  check(end > 0);
  const pages = Math.ceil((end - tmp.memory.buffer.byteLength) / 65536);
  if (pages > 0) tmp.memory.grow(pages);
  const mem = tmp.memory.buffer;
  new Float32Array(mem,tmp.sl_bind_ptr(0),r.n*3).set(r.restPose);
  new Int32Array(mem,tmp.sl_bind_ptr(1),r.f*3).set(r.indices);
  const flags = new Uint8Array(mem,tmp.sl_bind_ptr(2),r.n);
  let requested = 0;
  for (const [i,p] of r.parts.entries()) {
    const code = roleNames.indexOf(roles[i]);
    flags.fill(code,p.begin,p.begin+p.v);
    if (code >= 2) requested += p.v;
  }
  // The solver normalizes the character. Convert glTF metres before querying.
  const total = tmp.sl_bind(source.gap * .001 * r.fit.elements[0], +roles.includes('detail'));
  check(total !== -2,'No usable triangles on the selected body. Choose another mesh.');
  check(total >= 0,'Unable to read the rest pose. Check the source mesh.');
  const panels = tmp.sl_bind_panels();
  check(panels > 0, 'No garment points within ' + source.gap + ' mm. Check the body selection, fit or search distance.');
  const matched = r.parts.map((p,i) => {
    if (roles[i] === 'ignore' || roles[i] === 'body') return 0;
    let n = 0;
    for (let j=p.begin; j<p.begin+p.v; j++) if (flags[j] & 128) n++;
    return n;
  });
  // Drop the temporary BVH with this function. The caller can review an
  // incomplete result and cancel without modifying the current binding.
  const start = tmp.sl_bind_ptr(3), count = tmp.sl_bind_count();
  check(count>=total && count<=r.n);
  if (r.parts.some(p=>p.reflected)) {
    const reversed=new Uint8Array(r.f), rows=new Int32Array(mem,start,panels*4);
    for (const p of r.parts) if (p.reflected) reversed.fill(1,p.first,p.first+p.faces);
    for (let j=1;j<rows.length;j+=4) if (reversed[rows[j]]) rows[j]=~rows[j];
  }
  return { settings, stats: { panels, total, requested, matched, roles, probes:count-total },
    data: new Uint8Array(mem,start,count*16).slice() };
}

export function installSurface(layers, result) {
  const { e } = layers.rig;
  if (result) new Uint8Array(e.memory.buffer,e.ch_ptr(42),result.data.length).set(result.data);
  layers.surface = result?.settings || null;
  layers.surfaceStats = result?.stats || null;
  showSurface(layers);
}
export function showSurface(layers) {
  const r=layers.rig, stats=layers.surfaceStats;
  r.e.ch_surface(stats?.panels || 0,stats?.total || 0,(activeSurface(layers)?.strength || 0) / 100);
  const c=layers.surface?.contact;
  if (c && c.mode!=='off')
    r.e.ch_contacts(c.mode==='detect' ? 1 : 2, stats.probes, r.fit.elements[0]*.001, c.clearance, c.limit);
  r.e.ch_cache_show();
  ++r.shapeVersion;
}

// Bake masks need unpainted follower vertices, including secondary details.
// Use the same two stages as the solver, with no per-tick JS traversal.
export function includeFollowers(r, coverage) {
  const includeAll=correcting(r.regions);
  if (!includeAll && !activeSurface(r.regions)) return coverage;
  const { total, panels }=r.regions.surfaceStats;
  const mask=coverage || Uint8Array.from(r.strength, x=>+(x>.001));
  const rows = new Int32Array(r.e.memory.buffer,r.e.ch_ptr(42),total*4);
  const raw = new Uint8Array(r.n);
  for (let k=0; k<total; ++k) {
    const i=rows[4*k], face=rows[4*k+1], start=(face<0?~face:face)*3;
    if (includeAll) { mask[i]=1; continue; }
    for (let j=start; j<start+3; ++j) {
      const v=r.indices[j];
      if (k<panels ? mask[r.rep[v]] : raw[v]) { raw[i]=mask[i]=1; break; }
    }
  }
  return mask;
}

