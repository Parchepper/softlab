// The binding, roles and painted anchors belong to the character.
// Profiles replace only the motion and collision controls for one action.
import { fabricSettings, contactSettings, looseRole, showSurface } from './surface.js';
import { clipId } from './overrides.js';
import { fingerprint } from './bake-history.js';

const check=ok=>{if(!ok) throw Error('Invalid clothing override or mismatched fabric parts.');};
export const fabricRole=x=>x==='garment' || looseRole(x);
const fabrics=surface=>surface.parts.filter(row=>fabricRole(row[2]));
const key=row=>row[0]+'/'+row[1]+'/'+row[2];
const stylesByKey=s=>new Map(fabrics(s).map(row=>[key(row),row[3]]));
const validId=/^(source:\d+-[a-f0-9]{1,8}:\d+|action:[a-f0-9]{24}:-?\d+|scene:timeline)$/;
const withStyle=(row,style)=>[...row.slice(0,3),...(style ? [{...style}] : [])];

export function restoreClothing(base,source,rows=[]) {
  check(Array.isArray(rows) && rows.length<=256 && (!rows.length || base));
  const map=new Map();
  for(const row of rows) {
    check(row && typeof row.id==='string' && row.id.length<=128 && validId.test(row.id) &&
      !map.has(row.id) && typeof row.enabled==='boolean' && typeof row.follow==='boolean' &&
      typeof row.muted==='boolean' && Number.isInteger(row.strength) && row.strength>=0 && row.strength<=100 &&
      Array.isArray(row.fabrics));
    const original=fabrics(source);
    check(row.fabrics.length===original.length);
    const byKey=new Map(original.map((part,i)=>{
      const pair=row.fabrics[i];
      check(Array.isArray(pair) && pair.length===2 && pair[0]===part[2]);
      return [key(part),fabricSettings(part[2],pair[1]===null ? undefined : pair[1])];
    }));
    const value={...base,enabled:row.follow,strength:row.strength,
      parts:base.parts.map(p=>withStyle(p,byKey.get(key(p))))};
    if (row.muted) value.muted=true;
    else delete value.muted;
    if(row.contact!==undefined) value.contact=contactSettings(row.contact);
    else delete value.contact;
    map.set(row.id,{enabled:row.enabled,value});
  }
  return map;
}
export function saveClothing(l) {
  return Array.from(l.garments,([id,{enabled,value:s}])=>({
    id,enabled,follow:s.enabled,strength:s.strength,muted:!!s.muted,
    ...(s.contact && {contact:{...s.contact}}),
    fabrics:fabrics(s).map(p=>[p[2],p[3] ? {...p[3]} : null])
  }));
}
export function clothingFor(l,motion=l.rig.motion) {
  if(!l.garments?.size) return l.baseSurface ?? l.surface;
  const row=l.garments.get(clipId(l.rig,motion));
  return row?.enabled ? row.value : l.baseSurface;
}
export function switchClothing(l,motion,force=false) {
  const next=clothingFor(l,motion);
  if(!l.surfaceStats || (!force && next===l.surface)) return false;
  const reattach=!!l.surface?.muted && !next.muted;
  l.surface=next;
  const byKey=stylesByKey(next);
  const stats=l.surfaceStats;
  stats.styles=l.rig.parts.map((p,i)=>byKey.get(key([p.nodeIndex,p.primitiveIndex,stats.roles[i]])));
  showSurface(l,reattach);
  return true;
}
export function editClothing(l,action,fromMotion) {
  const id=clipId(l.rig);
  if(!id || !l.baseSurface) throw Error('Bind clothing and choose a uniquely linked animation first.');
  const old=l.garments.get(id);
  if(action==='reset') l.garments.delete(id);
  else if(action==='off') { if(old) old.enabled=false; }
  else if(action==='on' && old) old.enabled=true;
  else {
    check(action==='on' || (action==='copy' && fromMotion && clipId(l.rig,fromMotion) && clipId(l.rig,fromMotion)!==id));
    if(!old && l.garments.size>=256) throw Error('Reset an unused clothing override first. The limit is 256.');
    const value=action==='copy' ? clothingFor(l,fromMotion) : l.baseSurface;
    l.garments.set(id,{enabled:true,value:structuredClone(value)});
  }
  switchClothing(l,l.rig.motion);
  l.notifyChange();
}
export function storeClothing(l) {
  const entry=l.garments.size && l.garments.get(clipId(l.rig));
  if(entry?.enabled) entry.value=l.surface;
  else l.baseSurface=l.surface;
  showSurface(l);
  l.notifyChange();
}
export function rebindClothing(l,next) {
  if(!next) { l.garments.clear(); return; }
  for(const entry of l.garments.values()) {
    const prior=stylesByKey(entry.value);
    if(next.binding) entry.value.binding=next.binding;
    else delete entry.value.binding;
    entry.value={...entry.value,gap:next.gap,parts:next.parts.map(p=>
      prior.has(key(p)) ? withStyle(p,prior.get(key(p))) : p.slice())};
  }
}
export function pinField(r) {
  const ptr=r.e.ch_ptr(51);
  return ptr ? new Float32Array(r.e.memory.buffer,ptr,r.n) : null;
}
export function linkedPins(r,stats,values,strict=false,pending=null) {
  if(!values) return null;
  if(!stats || !pinField(r)) throw Error('The clothing pins need a binding and enough free memory.');
  const links=pending ? new Int32Array(pending.buffer,pending.byteOffset,stats.panels*4)
    : new Int32Array(r.e.memory.buffer,r.e.ch_ptr(42),stats.panels*4);
  const checked=new Float32Array(r.n);
  let count=0;
  for(let k=0;k<stats.panels;k++) {
    const i=links[4*k],v=values[i];
    if(v>0) { checked[i]=v; ++count; }
  }
  if(strict && values.some((v,i)=>v!==checked[i])) throw Error('Some pins no longer match the saved garment. Check the original geometry.');
  return count ? checked : null;
}
export function updatePins(l,values) {
  l.pins=values;
  l.pinKey=values ? fingerprint([values]) : '';
  const dst=pinField(l.rig);
  if(dst) {
    if(values) dst.set(values);
    else dst.fill(0);
  }
  l.rig.e.ch_pins(+(!!values && !l.surface?.muted));
}
export function commitPins(l,index,before) {
  const values=linkedPins(l.rig,l.surfaceStats,pinField(l.rig));
  if(before) {
    l.pinRedo=l.pinRedo.filter(row=>row.index!==index);
    l.pinUndo.push({index,before});
    let bytes=0;
    for(let j=l.pinUndo.length-1;j>=0;--j) {
      bytes+=l.pinUndo[j].before.byteLength;
      if(l.pinUndo.length-j>24 || bytes>16*1024*1024) {l.pinUndo.splice(0,j+1);break;}
    }
    while(l.pinRedo.length && (l.pinRedo.length+l.pinUndo.length>24 || bytes+
      l.pinRedo.reduce((sum,row)=>sum+row.before.byteLength,0)>16*1024*1024)) l.pinRedo.shift();
  }
  updatePins(l,values);
  showSurface(l);
  l.notifyChange();
}
export function undoPins(l,index,clear=false,redo=false) {
  const p=l.rig.parts[index],buf=pinField(l.rig);
  if(!buf || !p) return;
  if(clear) {
    const before=buf.slice(p.begin,p.begin+p.v);
    buf.fill(0,p.begin,p.begin+p.v);
    commitPins(l,index,before);
  } else {
    const from=redo?l.pinRedo:l.pinUndo,to=redo?l.pinUndo:l.pinRedo;
    const k=from.map(x=>x.index).lastIndexOf(index);
    if(k<0) return;
    to.push({index,before:buf.slice(p.begin,p.begin+p.v)});
    buf.set(from.splice(k,1)[0].before,p.begin);
    commitPins(l,index);
  }
}
