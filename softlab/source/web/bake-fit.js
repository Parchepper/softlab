import { LoopOnce } from 'three';
import { Rig } from './rig.js';
import { prepareSurface,installSurface,defaultContact,contactReport,fabricActive,fabricReport } from './surface.js';

// Store one minimum per fabric part and export key. No position or velocity
// cache is retained. Above the budget the GLB check still runs on its own.
export function captureClearance(r,take) {
  const stats=r.regions.surfaceStats,contact=r.regions.surface?.contact;
  if(!stats || r.regions.surface.muted || contact?.mode!=='correct' || !r.e.ch_ptr(44)) return;
  const parts=stats.matched.flatMap((n,i)=>n && stats.roles[i]!=='detail' ? [i] : []);
  const n=parts.length,total=n*take.times.length;
  if(!n || total>1000000) return;
  const gaps=new Float32Array(r.e.memory.buffer,r.e.ch_ptr(44),r.n*3);
  const links=new Int32Array(r.e.memory.buffer,r.e.ch_ptr(42),stats.panels*4);
  const partId=new Int32Array(r.n),mm=r.fit.elements[0]*.001;
  const minima=take.clearance=new Float32Array(total).fill(Infinity);
  for(const [j,i] of parts.entries()) {
    const p=r.parts[i];
    partId.fill(j,p.begin,p.begin+p.v);
  }
  return key=>{
    if(take.plan.closed && key===take.plan.frames) {
      minima.copyWithin(key*n,0,n);
      return;
    }
    for(let k=0;k<stats.panels;++k) {
      const i=links[4*k],d=gaps[i*3+1],offset=n*key+partId[i];
      if(d<1e15 && d/mm<minima[offset]) minima[offset]=d/mm;
    }
  };
}

// Inspect what another player receives, using a second rig with no simulated
// displacement, no following and no correction. The input rig stays untouched.
function meshSizes(doc,meshes) {
  return meshes.map(m=>{
    const views=new Set(),mesh=doc.meshes[doc.nodes[m.id].mesh];
    for(const p of mesh.primitives) for(const target of p.targets.slice(m.old)) {
      for(const a of Object.values(target)) {
        const x=doc.accessors[a];
        for(const v of [x.bufferView,x.sparse?.indices.bufferView,x.sparse?.values.bufferView])
          if(v!==undefined) views.add(v);
      }
    }
    let bytes=0;
    for(const i of views) bytes+=doc.bufferViews[i].byteLength;
    return {name:m.name,id:m.id,added:m.added,bytes,expanded:m.vertices*m.added*24};
  });
}
const checkAbort=signal=>{
  if(signal?.aborted) throw new DOMException('Check cancelled.','AbortError');
};
export async function verifyBaked(r,blob,doc,takes,meshes,options) {
  if(!options.verifyClothing || !r.regions?.surfaceStats) return;
  const {signal,onProgress=()=>{}}=options;
  const report={bytes:blob.size,clips:[],meshes:[]};
  let v;
  try {
    checkAbort(signal);
    report.meshes=meshSizes(doc,meshes);
    if(blob.size>180*1024**2 || report.meshes.reduce((a,m)=>a+m.expanded,0)>256*1024**2)
      throw Error('This export is too large for a second preview. Check individual clips instead.');
    onProgress(.99,'Reopening the exported GLB');
    checkAbort(signal);
    v=await Rig.load(await blob.arrayBuffer(),'Clothing-check.glb',r.solverModule,{verification:true});
    if(!v.e.ch_ptr(44) || v.n!==r.n || v.parts.some((p,i)=>p.begin!==r.parts[i]?.begin ||
      p.v!==r.parts[i]?.v || p.nodeIndex!==r.parts[i]?.nodeIndex || p.primitiveIndex!==r.parts[i]?.primitiveIndex))
      throw Error('Unable to match the exported mesh parts.');
    const mm=v.fit.elements[0]*.001;
    const total=takes.reduce((a,t)=>a+2*t.times.length-1,0);
    let count=0,last=performance.now(),binding,previousSettings;
    for(const [j,{plan,animation,times,clearance}] of takes.entries()) {
      checkAbort(signal);
      const s=r.regions.clothingFor(plan.motion),name=animation.name;
      const clip={name,keys:times.length,midpoints:times.length-1,parts:[],invalid:0,inside:0};
      report.clips.push(clip);
      if(s.muted) {clip.muted=true;count+=2*times.length-1;continue;}
      const contact={...(s.contact||defaultContact),mode:'detect',swept:false};
      if(fabricActive({surface:s})) {
        // Inspect the delivered geometry independently of any simulation proxy.
        contact.fabric={...contact.fabric,mode:'detect',detail:'full'};
        clip.fabric={keys:0,midpoints:0,self:0,between:0,gap:contact.fabric.gap,minimum:null,at:null,touching:0,
          mode:s.contact.fabric.mode,passes:s.contact.fabric.passes,adaptive:s.contact.fabric.adaptive!==false,
          reduced:!!plan.fabric && plan.fabric.faces<plan.fabric.original};
      }
      // Only reuse identical verification settings on the same reopened rig.
      // Reinstall the rest links for each clip to clear all moving state.
      const settings={...s,contact,enabled:false,strength:0};
      const key=JSON.stringify(settings);
      clip.reusedBinding=previousSettings===key;
      if(!clip.reusedBinding) {
        binding=prepareSurface(v,settings);
        previousSettings=key;
      }
      const stats=binding.stats;
      installSurface({rig:v},binding);
      v.changeMotion('clip-'+j);
      v.action.setLoop(LoopOnce,1);
      v.action.clampWhenFinished=true;
      const gaps=new Float32Array(v.e.memory.buffer,v.e.ch_ptr(44),v.n*3);
      const links=new Int32Array(v.e.memory.buffer,v.e.ch_ptr(42),stats.panels*4);
      const which=new Int32Array(v.n);
      for(const [i,p] of v.parts.entries()) {
        if(!stats.matched[i] || stats.roles[i]==='detail') continue;
        which.fill(clip.parts.length,p.begin,p.begin+p.v);
        clip.parts.push({name:p.label || p.name,id:p.nodeIndex,role:stats.roles[i],
          target:stats.styles[i]?.clearance ?? contact.clearance,linked:stats.matched[i],
          keys:null,midpoints:null,worstTime:null,loss:0,inside:0,below:0,pinned:0,exportLoss:null});
      }
      const crossings=clip.crossings={keys:0,midpoints:0,peak:0,at:null,first:null,part:null,checked:0};
      const n=clip.parts.length,minima=new Float64Array(n);
      const blocked=new Int32Array(n);
      for(let k=0;k<2*times.length-1;++k) {
        checkAbort(signal);
        const mid=k%2,ix=k>>1,time=mid ? .5*(times[ix]+times[ix+1]) : times[ix];
        v.poseAt(time);
        if(clip.fabric) v.e.ch_fabric_inspect();
        v.e.ch_cache_show();
        if(clip.fabric) {
          const q=fabricReport(v),f=clip.fabric;
          if(q.self || q.between) {
            ++f[mid?'midpoints':'keys'];
            const gap=v.e.ch_fabric_info(8);
            if(gap<=.001) ++f.touching;
            if(f.minimum===null || gap<f.minimum) {f.minimum=gap;f.at=time;}
          }
          if(q.self) ++f.self;
          if(q.between) ++f.between;
        }
        const pairs=v.e.ch_panel_crossings();
        if(pairs>=0) ++crossings.checked;
        if(pairs>0) {
          ++crossings[mid?'midpoints':'keys'];
          crossings.first ??= time;
          if(pairs>crossings.peak) {
            crossings.peak=pairs;
            crossings.at=time;
            crossings.part=clip.parts[which[v.e.ch_panel_first()]]?.name;
          }
        }
        const samples=contactReport(v);
        clip.invalid+=samples.invalid;
        if(samples.inside) ++clip.inside;
        minima.fill(Infinity);
        blocked.fill(0);
        for(let a=0;a<stats.panels;a++) {
          const i=links[4*a],h=which[i],d=gaps[i*3];
          if(!Number.isFinite(d) || d>1e15) continue;
          const value=d/mm;
          if(value<minima[h]) minima[h]=value;
          if(r.regions.pins?.[i]>=.999 && value<clip.parts[h].target-.001) ++blocked[h];
        }
        for(let h=0;h<n;h++) {
          const d=minima[h],p=clip.parts[h],field=mid?'midpoints':'keys';
          if(!Number.isFinite(d)) continue;
          p[field]=Math.min(p[field]??Infinity,d);
          if(!mid && Number.isFinite(clearance?.[ix*n+h])) {
            const diff=clearance[ix*n+h]-d;
            if(diff>(p.exportLoss??0)) p.exportTime=time;
            p.exportLoss=Math.max(p.exportLoss??0,diff);
          }
          if(d<-.001) ++p.inside;
          if(d<p.target-.001) ++p.below;
          if(p.target-d>p.loss) {p.loss=p.target-d;p.worstTime=time;}
          p.pinned=Math.max(p.pinned,blocked[h]);
        }
        ++count;
        if(performance.now()-last>16) {
          onProgress(.99+.009*count/total,'Checking '+name+' · '+(k+1)+' / '+(times.length*2-1));
          await new Promise(resolve=>setTimeout(resolve,0));
          last=performance.now();
        }
      }
    }
    checkAbort(signal);
  } catch(e) {
    if(e.name==='AbortError' || signal?.aborted) throw new DOMException('Check cancelled.','AbortError');
    report.warning='Check incomplete. '+e.message;
  } finally {v?.dispose();}
  return report;
}
