// One identity per source node/primitive, independent of the display label.
// Only the choices are serialized. Triangle addresses never come from a file.
const roleNames = ['ignore', 'body', 'garment', 'detail','skirt','dress','cape'];
export const clothDefaults = {
  skirt:{pin:12, stiffness:74, damping:35, gravity:65, inertia:70, travel:170, wind:0},
  dress:{pin:43, stiffness:62, damping:42, gravity:65, inertia:58, travel:190, wind:0},
  cape:{pin:9, stiffness:44, damping:24, gravity:54, inertia:87, travel:320, wind:0},
};
export const clothRanges = {
  pin:['Pinned from top',0,95], stiffness:['Stiffness',0,100], damping:['Damping',0,100],
  gravity:['Gravity',0,200], inertia:['Inertia',0,100], travel:['Travel',5,600], wind:['Side wind',-100,100]
};
export const looseRole=role=>Object.hasOwn(clothDefaults,role);
export const sweepActive=layers=>!!layers?.surface?.contact?.swept && layers.surface.contact.mode!=='off' && !layers.surface.muted;
export const fabricDefaults=Object.freeze({mode:'off',self:true,between:true,gap:4,passes:3,limit:20});
export function fabricActive(layers) {
  const f=layers?.surface?.contact?.fabric;
  return !!f && f.mode!=='off' && (f.self || f.between) && !layers.surface.muted;
}
export const skinActive=layers=>!!layers?.surface?.contact?.skinFriction && layers.surface.contact.mode==='correct' && !layers.surface.muted;
export const fabricCorrecting=layers=>fabricActive(layers) && layers.surface.contact.fabric.mode==='correct';
export function fabricReport(r) {
  const read=r.e.ch_fabric_info;
  return {self:read(0),between:read(1),blocked:read(2),capped:read(3),crossed:read(4),
    moved:read(5),peak:read(6),faces:read(7),dragged:read(9),gripped:read(10),original:read(11),
    refined:read(12),extra:read(13),danger:read(14),refineSkipped:!!read(15),edges:read(16),guarded:read(17)};
}
const percent=x=>x===undefined || (Number.isInteger(x) && x>=0 && x<=100);
const details=['full','balanced','fast'];
function fabricContacts(f) {
  check(f && typeof f==='object' && !Array.isArray(f) && ['off','detect','correct'].includes(f.mode) &&
    typeof f.self==='boolean' && typeof f.between==='boolean' && validGap(f.gap) && f.gap>=.5 && f.gap<=20 &&
    Number.isInteger(f.passes) && f.passes>=1 && f.passes<=5 &&
    Number.isInteger(f.limit) && f.limit>=1 && f.limit<=60,'Invalid fabric collision settings.');
  check(f.adaptive===undefined || typeof f.adaptive==='boolean','Invalid adaptive refinement setting.');
  check(percent(f.friction) && (f.detail===undefined || details.includes(f.detail)),'Check fabric friction and collision detail.');
  return {mode:f.mode,self:f.self,between:f.between,gap:f.gap,passes:f.passes,limit:f.limit,
    ...(f.adaptive===false && {adaptive:false}), ...(f.friction && {friction:f.friction}), ...(f.detail && f.detail!=='full' && {detail:f.detail})};
}
export const clothActive=layers=>!!layers?.surfaceStats?.loose && !layers.surface?.muted;
const validGap=x=>typeof x==='number' && Number.isInteger(x*2) && x>=0 && x<=30;
export function fabricSettings(role,raw) {
  const loose=looseRole(role);
  if (raw===undefined) return loose ? {...clothDefaults[role]} : undefined;
  check((loose || role==='garment') && raw && typeof raw==='object' && !Array.isArray(raw) &&
    Object.keys(raw).every(k=>k==='clearance'||k==='layer'||(loose && Object.hasOwn(clothRanges,k))),
    'Invalid fabric settings.');
  const style={};
  if (loose) for (const [k,[,min,max]] of Object.entries(clothRanges)) {
    const x=raw[k]===undefined ? clothDefaults[role][k] : raw[k];
    check(Number.isInteger(x) && x>=min && x<=max,'Invalid fabric setting for '+k+'.');
    style[k]=x;
  }
  if (raw.layer!==undefined) {
    check(Number.isInteger(raw.layer) && raw.layer>=0 && raw.layer<=4,'Choose a collision layer from 0 to 4.');
    style.layer=raw.layer;
  }
  if (raw.clearance!==undefined) {
    check(validGap(raw.clearance),'Surface clearance must be 0–30 mm in half millimetres.');
    style.clearance=raw.clearance;
  }
  return Object.keys(style).length ? style : undefined;
}
const key = (node, primitive) => node + '/' + primitive;
const check = (ok, msg = 'Invalid clothing setup.') => { if (!ok) throw Error(msg); };
export const activeSurface = layers => !layers?.surface?.muted && layers?.surface?.enabled && layers.surface.strength > 0 ? layers.surface : null;
export const correcting = layers => !layers?.surface?.muted && layers?.surface?.contact?.mode === 'correct';
export const defaultContact = Object.freeze({mode:'correct', clearance:2, limit:25});
export function contactSettings(options) {
  check(options && ['off','detect','correct'].includes(options.mode) &&
    validGap(options.clearance) && Number.isInteger(options.limit) &&
    options.limit>=1 && options.limit<=60, 'Invalid clothing collision settings.');
  check(options.swept===undefined || typeof options.swept==='boolean','Invalid swept collision mode.');
  check(options.threshold===undefined || (Number.isInteger(options.threshold) && options.threshold>=0 && options.threshold<=30),
    'Choose a sweep threshold from 0 to 30 mm per solver tick.');
  check(percent(options.skinFriction),'Choose skin friction from 0 to 100%.');
  return {mode:options.mode,clearance:options.clearance,limit:options.limit,
    ...(options.skinFriction && {skinFriction:options.skinFriction}),
    ...(options.swept && {swept:true,threshold:options.threshold ?? 4}),
    ...(options.fabric!==undefined && {fabric:fabricContacts(options.fabric)})};
}
export function sweepReport(r) {
  const read=r.e.ch_sweep_info;
  return {crossings:read(0),moved:read(1),capped:read(2),pinned:read(3),push:read(4)};
}
export function contactReport(r) {
  const read=r.e.ch_contact_info;
  return {inside:read(0),near:read(1),moved:read(2),capped:read(3),invalid:read(4),
    depth:read(5),push:read(6),interior:read(7)};
}
// The contact counters describe the incoming pose. Read the final
// distances separately so a successful correction does not raise a warning.
export function residuals(r) {
  let inside=0,near=0,locked=0,worst=0;
  const l=r.regions,c=l?.surface?.contact;
  if(c?.mode!=='correct' || !l.surfaceStats || !r.e.ch_ptr(44)) return {inside,near,locked,worst};
  const mm=r.fit.elements[0]*.001;
  const gaps=new Float32Array(r.e.memory.buffer,r.e.ch_ptr(44),3*r.n);
  const links=new Int32Array(r.e.memory.buffer,r.e.ch_ptr(42),4*l.surfaceStats.panels);
  for(let j=0;j<links.length;j+=4) {
    const i=links[j],v=gaps[i*3+1]/mm;
    const goal=gaps[i*3+2]<0 ? c.clearance : gaps[i*3+2]/mm;
    if(v<-.001) {++inside;worst=Math.max(worst,-v);}
    if(v<goal-.001) {++near;if(l.pins?.[i]>=.999) ++locked;}
  }
  return {inside,near,locked,worst};
}
// Detection is diagnostic. Turning correction off restores the original
// Alpha 1 recipe, even when the user retains custom clearance values.
export function surfaceRecipe(layers) {
  const opts=layers.surface;
  if(opts?.muted) return ['clothing-muted',opts.parts.map(p=>p.slice(0,3))];
  if(layers.pinKey) return ['pins-1',layers.pinKey,...surfaceRecipe({...layers,pinKey:''})];
  if(opts?.contact?.fabric || opts?.parts?.some(p=>p[3]?.layer!==undefined)) {
    const {fabric,...body}=opts.contact || {};
    const parts=opts.parts.map(p=>{
      if(p[3]?.layer===undefined) return p;
      const {layer,...style}=p[3];
      return Object.keys(style).length?[...p.slice(0,3),style]:p.slice(0,3);
    });
    const base=surfaceRecipe({...layers,surface:{...opts,parts,contact:opts.contact && body}});
    return fabricCorrecting(layers) ? [fabric.adaptive===false ? 'fabric-5':'fabric-6',fabric,opts.parts,opts.binding,opts.gap,...base] : base;
  }
  if(opts?.binding && (clothActive(layers) || correcting(layers) || activeSurface(layers))) {
    const {binding,...surface}=opts;
    return ['binding-1',binding,...surfaceRecipe({...layers,surface})];
  }
  // Previously baked animation can be kept, but correction semantics
  // changed for layered and swept high-friction clothing in Beta 3.
  const guarded=skinActive(layers) && opts?.contact?.swept;
  if (clothActive(layers)) return [correcting(layers) ? (guarded?'cloth-5':opts.contact.swept?'cloth-4':'cloth-3') : 'cloth-1',opts.enabled ? opts.strength : 0,opts.gap,opts.parts,
    correcting(layers) ? opts.contact : null];
  if (correcting(layers)) return [guarded?'contact-5':opts.contact.swept?'contact-4':'contact-3',opts.enabled ? opts.strength : 0,opts.gap,opts.parts,opts.contact];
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
    if (/\b(skirts?|miniskirt|overskirt|petticoat|kilt)\b/.test(clean)) return {i,role:'skirt',score};
    if (/\b(dress(es)?|gown|sundress|robe)\b/.test(clean)) return {i,role:'dress',score};
    if (/\b(capes?|cloaks?|mantle)\b/.test(clean)) return {i,role:'cape',score};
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

export function settingsFor(r, roles, gap = 20, strength = 100, enabled = true, contact, styles=[], binding='distance') {
  check(['distance','prefer','strict'].includes(binding),'Invalid garment binding mode.');
  const parts = [];
  for (const [j,p] of r.parts.entries()) if (roles[j] && roles[j] !== 'ignore') {
    const s=fabricSettings(roles[j],styles[j]);
    parts.push([p.nodeIndex,p.primitiveIndex,roles[j],...(s ? [s] : [])]);
  }
  return { version: 1, enabled, gap, strength, parts, ...(binding!=='distance' && {binding}),
    ...(contact!==undefined && {contact:contactSettings(contact)}) };
}

export function prepareSurface(r, source) {
  if (source === undefined) return null;
  check(source && source.version === 1 && typeof source.enabled === 'boolean' &&
    Number.isInteger(source.gap) && source.gap >= 1 && source.gap <= 250 &&
    Number.isInteger(source.strength) && source.strength >= 0 && source.strength <= 100 &&
    Array.isArray(source.parts) && source.parts.length <= r.parts.length);
  const parts = new Map(r.parts.map((p,i) => [key(p.nodeIndex,p.primitiveIndex), i]));
  const roles = r.parts.map(() => 'ignore'),styles=[];
  for (const row of source.parts) {
    check(Array.isArray(row) && (row.length === 3 || row.length===4));
    const [node,prim,role] = row;
    const i = parts.get(key(node,prim));
    check(Number.isSafeInteger(node) && node >= 0 && Number.isSafeInteger(prim) && prim >= 0 &&
      i !== undefined && roles[i] === 'ignore' && roleNames.indexOf(role) > 0,
      'A clothing part is missing or assigned twice. Check the mesh layout.');
    roles[i] = role;
    styles[i]=fabricSettings(role,row[3]);
  }
  check(roles.includes('body') && roles.some(x=>x==='garment'||looseRole(x)), 'Choose a Body and at least one fabric part.');
  const settings=settingsFor(r,roles,source.gap,source.strength,source.enabled,source.contact,styles,source.binding);
  check(source.muted===undefined || typeof source.muted==='boolean');
  if(source.muted) settings.muted=true;
  const loose=r.parts.reduce((n,p,i)=>n+(looseRole(roles[i]) ? p.v : 0),0);
  check(loose<=r.e.ch_cloth_capacity(),'This character can simulate up to '+r.e.ch_cloth_capacity().toLocaleString('en-US')+
    ' loose vertices. Reduce the fabric resolution or use Garment for fitted parts.');
  check(r.e.ch_ptr(44) || !styles.some(s=>s?.clearance!==undefined),'Reduce mesh size to use per-part clearance.');
  const dst = r.e.ch_ptr(42);
  check(dst, 'No space for clothing on this character. Reduce geometry or embedded textures.');
  const tmp = new WebAssembly.Instance(r.solverModule, {}).exports;
  tmp._initialize?.();
  let end = tmp.sl_bind_layout(r.n,r.f);
  if(end && settings.binding) end=tmp.sl_bind_weights(settings.binding==='strict' ? 2 : 1,r.fit.elements[0]*.001);
  check(!(fabricActive({surface:settings}) || skinActive({surface:settings})) || r.e.ch_fabric_available(),'Reduce mesh size to enable fabric collisions.');
  check(!settings.contact?.swept || r.e.ch_sweep_available(),'Reduce mesh size to enable swept collisions.');
  check(end > 0);
  const pages = Math.ceil((end - tmp.memory.buffer.byteLength) / 65536);
  if (pages > 0) tmp.memory.grow(pages);
  const mem = tmp.memory.buffer;
  new Float32Array(mem,tmp.sl_bind_ptr(0),r.n*3).set(r.restPose);
  new Int32Array(mem,tmp.sl_bind_ptr(1),r.f*3).set(r.indices);
  const flags = new Uint8Array(mem,tmp.sl_bind_ptr(2),r.n);
  // A palette slot is private to a mesh. Compare actual shared bone IDs,
  // even across differently ordered skins. Keep rigid fallbacks unweighted.
  const ids=settings.binding && new Int32Array(mem,tmp.sl_bind_ptr(6),4*r.n).fill(-1);
  if(ids) new Float32Array(mem,tmp.sl_bind_ptr(7),4*r.n).set(r.weights);
  let requested = 0;
  for (const [i,p] of r.parts.entries()) {
    const code = Math.min(4,roleNames.indexOf(roles[i]));
    flags.fill(code,p.begin,p.begin+p.v);
    if(ids && p.skin && code) for(let j=p.begin;j<p.begin+p.v;j++) {
      if(p.unweighted?.has(j)) continue;
      for(let k=4*j;k<4*j+4;k++) ids[k]=p.localBones[r.joints[k]-p.slot];
    }
    if (code >= 2) requested += p.v;
  }
  // The solver normalizes the character. Convert glTF metres before querying.
  const total = tmp.sl_bind(source.gap * .001 * r.fit.elements[0], +roles.includes('detail'));
  check(total !== -2,'No usable triangles on the selected body. Choose another mesh.');
  check(total >= 0,'Unable to read the rest pose. Check the source mesh.');
  const fitted=tmp.sl_bind_panels(),panels = fitted+loose;
  const audit={changed:0,weak:0,missing:0,rejected:0,parts:[]};
  if(ids) {
    const q=new Uint8Array(mem,tmp.sl_bind_ptr(8),r.n);
    for(const [j,p] of r.parts.entries()) if(['garment','detail'].includes(roles[j])) {
      const row=audit.parts[j]={changed:0,weak:0,missing:0,rejected:0};
      for(let i=p.begin;i<p.begin+p.v;++i) if(q[i]) {
        const field=q[i]&8?'rejected':q[i]&4?'missing':q[i]&2?'weak':'changed';
        row[field]++;audit[field]++;
      }
    }
  }
  check(panels || !audit.rejected,'No fitted points share enough bone weight. Try Prefer matching bones or check the rig.');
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
    const reversed=new Uint8Array(r.f), rows=new Int32Array(mem,start,fitted*4);
    for (const p of r.parts) if (p.reflected) reversed.fill(1,p.first,p.first+p.faces);
    for (let j=1;j<rows.length;j+=4) if (reversed[rows[j]]) rows[j]=~rows[j];
  }
  let tags;
  if (loose || r.e.ch_sweep_available() || r.e.ch_fabric_available()) {
    tags=new Uint8Array(r.n);
    const rows=new Float32Array(mem,start,count*4);
    let k=fitted;
    for (const [j,p] of r.parts.entries()) {
      if (roles[j]==='body') tags.fill(p.reflected ? 65 : 1,p.begin,p.begin+p.v);
      if (roles[j]==='garment') tags.fill(2,p.begin,p.begin+p.v);
      if (!looseRole(roles[j])) continue;
      tags.fill(4,p.begin,p.begin+p.v);
      let top=-Infinity,bottom=Infinity;
      for(let i=p.begin;i<p.begin+p.v;i++) {
        const y=r.restPose[3*i+1];
        top=Math.max(top,y); bottom=Math.min(bottom,y);
      }
      check(top-bottom>1e-6,'Loose clothing needs a top and bottom in the rest pose. Check '+p.name+'.');
      for(let i=p.begin;i<p.begin+p.v;i++,k++) {
        rows[k*4+2]=(top-r.restPose[3*i+1])/(top-bottom);
        rows[k*4+3]=j;
      }
    }
  }
  return { settings, stats: { panels, fitted, loose, total, audit, requested, matched, roles, styles, probes:count-total },
    data: new Uint8Array(mem,start,count*16).slice(),tags };
}

export function installSurface(layers, result) {
  const { e } = layers.rig;
  if (result) new Uint8Array(e.memory.buffer,e.ch_ptr(42),result.data.length).set(result.data);
  layers.surface = result?.settings || null;
  layers.surfaceStats = result?.stats || null;
  if (result?.tags) {
    const r=layers.rig;
    new Uint8Array(e.memory.buffer,e.ch_ptr(46),r.n).set(result.tags);
    new Float32Array(e.memory.buffer,e.ch_ptr(11),3*r.n).set(r.restPose);
  }
  showSurface(layers,true);
}
export function showSurface(layers,bind=false) {
  const r=layers.rig, stats=layers.surfaceStats;
  const mm=r.fit.elements[0]*.001;
  r.e.ch_pins(+(!!layers.pins && !layers.surface?.muted));
  const swept=sweepActive(layers), action=layers.surface?.contact;
  const sweepKey=swept ? JSON.stringify([layers.surface,layers.pinKey]) : '';
  const restart=bind || sweepKey!==layers.sweepKey;
  layers.sweepKey=sweepKey;
  const useFabric=fabricActive(layers), useSkin=skinActive(layers),f=action?.fabric || fabricDefaults;
  const fabricKey=useFabric || useSkin ? JSON.stringify([layers.surface,layers.pinKey]) : '';
  const restartFabric=bind || fabricKey!==layers.fabricKey;
  if(restartFabric && (useFabric || useSkin || layers.fabricKey)) layers.clothRevision=(layers.clothRevision || 0)+1;
  layers.fabricKey=fabricKey;
  if(layers.surface?.muted) {
    r.e.ch_fabric_set(0,0,0,0,0,0,1,0,0,0);
    r.e.ch_sweep_set(0,0,1);
    r.e.ch_surface(0,0,0,mm);
    r.e.ch_cloth_install(0);
    r.e.ch_panel_bind();
    r.e.ch_cache_show();
    ++r.shapeVersion;
    return;
  }
  if((useFabric && restartFabric) || (bind && stats?.panels) || (swept && restart && !stats.loose)) new Float32Array(r.e.memory.buffer,r.e.ch_ptr(11),3*r.n).set(r.restPose);
  r.e.ch_surface(stats?.fitted || 0,stats?.total || 0,(activeSurface(layers)?.strength || 0) / 100,mm);
  if(bind) {
    r.e.ch_cloth_install(stats?.loose || 0);
    r.e.ch_panel_bind();
    // Even an identical rebind initializes a new solver state.
    if(stats?.loose) layers.clothRevision=(layers.clothRevision || 0)+1;
  }
  if(stats) for(const [i,p] of r.parts.entries()) {
    const s=stats.styles[i];
    if (stats.roles[i]==='garment' || looseRole(stats.roles[i])) {
      r.e.ch_clearance(p.begin,p.begin+p.v,s?.clearance ?? -1);
      if(useFabric && restartFabric) r.e.ch_fabric_part(p.begin,p.begin+p.v,i,s?.layer ?? 1);
    }
    if(looseRole(stats.roles[i])) r.e.ch_style(i,s.pin*.01,s.stiffness*.01,s.damping*.01,
      s.gravity*.01,s.inertia*.01,s.travel,s.wind*.01);
  }
  if(stats?.loose) r.e.ch_cloth_tune(mm);
  const c=layers.surface?.contact;
  if (c && c.mode!=='off')
    r.e.ch_contacts(c.mode==='detect' ? 1 : 2, stats.probes, r.fit.elements[0]*.001, c.clearance, c.limit);
  r.e.ch_sweep_set(+swept,action?.threshold ?? 4,+restart);
  r.e.ch_fabric_set(useFabric ? (f.mode==='correct'?2:1) : 0,+f.self,+f.between,f.gap,f.passes,f.limit,+restartFabric,
    f.friction || 0,details.indexOf(f.detail || 'full'),useSkin ? action.skinFriction : 0,+(f.adaptive===false));
  if(swept && restart) layers.clothRevision=(layers.clothRevision || 0)+1;
  r.e.ch_cache_show();
  ++r.shapeVersion;
}

// Bake masks need unpainted follower vertices, including secondary details.
// Use the same two stages as the solver, with no per-tick JS traversal.
export function includeFollowers(r, coverage) {
  const includeAll=fabricCorrecting(r.regions) || correcting(r.regions) || clothActive(r.regions) || !!r.regions.garments?.size || !!r.regions.pins || r.regions.surface?.muted;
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

