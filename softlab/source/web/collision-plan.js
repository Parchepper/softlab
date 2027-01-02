// Number of solver threads includes the physics worker. Use garment work,
// never the size of decorative trim or the total character vertex count.
export function collisionPlan(cache, preference='auto', env=globalThis) {
  const one=reason=>({threads:1, reason});
  if(preference==='single')return one('Single selected');
  const {rig,layers}=cache;
  const stats=layers.surfaceStats, surface=layers.surface;
  const contact=surface?.contact;
  if(!stats || surface?.muted || !contact || contact.mode==='off')
    return one('Body contacts inactive');
  const {loose=0, panels=0, fitted=0, roles=[]}=stats;
  const rows=contact.swept ? panels : loose;
  if(rows<1024) return one('Small contact pass');
  let garments=0, faces=0;
  for(let i=0;i<roles.length;i++) {
    if(roles[i]==='body') faces+=rig.parts[i].faces;
    if(['skirt','dress','cape'].includes(roles[i])) ++garments;
  }
  const auto=preference!=='parallel';
  // Only count the triangles marked as body collision surfaces. A highly
  // detailed outfit may still touch a very simple underlying body. Splitting
  // those cheap queries adds barriers to otherwise serial pair constraints.
  const layered=garments>1 && loose>=3072 && faces>=12288;
  const dense=loose>=16384 || (loose>=4096 && faces>=20480);
  const sweep=contact.swept && panels>=8192 && faces>=20480;
  const useful=(layered || dense) && fitted*2<=loose || (sweep && !loose);
  if(auto && !useful)
    return one(faces<12288 ? 'Light body contact mesh' : 'Small or mixed garment pass');
  if(!rig.e.ch_acceleration())return one('Scalar solver');
  if(!env.crossOriginIsolated || typeof env.SharedArrayBuffer!=='function')
    return one(env.location?.protocol==='file:' ? 'Open via local launcher for parallel checks' : 'Site isolation unavailable');
  const cores=env.navigator?.hardwareConcurrency || 1;
  if(cores<(auto ? 4 : 2))return one('Limited CPU cores');
  if(auto && (env.navigator.deviceMemory || Infinity)<=2)return one('Limited device memory');
  const large=rows>=8192 || (rows>=4096 && (faces>=65536 || !auto));
  const threads=cores>=6 && large ? 4 : 2;
  return {threads,reason:loose>=1024 ? 'Loose clothing' : 'Swept contacts'};
}
