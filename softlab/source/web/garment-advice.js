// Suggestion data only. No changes to the solver, shared binding or clip overrides.
import {looseRole, fabricDefaults, defaultContact, fabricReport, contactReport, sweepReport, fabricActive} from './surface.js';
import {isPanel,recommend} from './garment-presets.js';

const words=p=>[p.name,p.nodeName,p.material?.name].join(' ')
  .replace(/([a-z])([A-Z])/g,'$1 $2').toLowerCase().replace(/[^a-z]+/g,' ');
const outer=/\b(outer|shell|coat|jacket|overskirt|overcoat|parka|hoodie)\b/;
const inner=/\b(inner|under|lining|liner|slip|petticoat|underwear|bra|tights|bodysuit|leggings)\b/;
function order(role,name) {
  if(inner.test(name)) return 0;
  if(role==='cape'||/\b(train|veil)\b/.test(name)) return 3;
  return outer.test(name) ? 2 : 1;
}
function styleFor(role,name) {
  if(role==='garment') return inner.test(name)||/\b(stretch|swim|bikini|briefs)\b/.test(name)?0:outer.test(name)?2:1;
  if(role==='cape') return /\b(wind|flying|billow)\b/.test(name)?1:0;
  if(role==='skirt') return /\b(pleats?|pleated|kilt|heavy|denim)\b/.test(name)?0:1;
  return /\b(train|silk|flowing|gown)\b/.test(name)?1:0;
}
function bounds(r,p) {
  const lo=[Infinity,Infinity,Infinity],hi=[-Infinity,-Infinity,-Infinity];
  for(let i=p.begin;i<p.begin+p.v;i++) for(let a=0;a<3;a++) {
    const v=r.restPose[3*i+a];
    lo[a]=Math.min(lo[a],v);
    hi[a]=Math.max(hi[a],v);
  }
  return {lo,hi};
}

// Use overlapping rest bounds to decide which named garments can interact.
// Equal ranks share pushes. Ambiguous pairs do not depend on mesh list order.
export function suggestSetup(r,input,base,pristine=true) {
  const roles=input.slice(),choices=[],layers=[],reasons=[];
  const known=new Set(base?.parts.map(a=>a.slice(0,3).join('/')));
  const panels=[];
  for(const [i,p] of r.parts.entries()) {
    const name=words(p);
    if(pristine && !base && roles[i]==='ignore' && !/\b(seam|trim|hair|belt|buckle|bow|chain|button|collar|ribbon)\b/.test(name)) {
      if(/\b(frock|train|drape|sarong)\b/.test(name)) roles[i]='skirt';
      else if(/\b(overcoat|coat|trousers|tunic|parka|corset)\b/.test(name)) roles[i]='garment';
    }
    const role=roles[i];
    if(!isPanel(role)) continue;
    const prior=known.has([p.nodeIndex,p.primitiveIndex,role].join('/'));
    if(prior) {reasons[i]='Existing settings kept';continue;}
    if(r.e.ch_ptr(44)) choices[i]=styleFor(role,name);
    const rank=order(role,name);
    reasons[i]=['Inner layer','Shared push','Outer layer','Free outer panel'][rank];
    panels.push({i,rank,...bounds(r,p)});
  }
  // Avoid quadratic work on rigs with many separate primitives.
  const margin=.02*r.fit.elements[0];
  const ranks=[[],[],[],[]];
  for(const a of panels.sort((a,b)=>a.rank-b.rank)) {
    let layer=1;
    if(panels.length<=512) {
      for(let k=0;k<a.rank;k++) for(const b of ranks[k])
        if(a.lo.every((low,d)=>low<=b.hi[d]+margin && a.hi[d]+margin>=b.lo[d]))
          layer=Math.max(layer,layers[b.i]+1);
    } else layer=a.rank+1;
    ranks[a.rank].push(a);
    layers[a.i]=layer;
  }
  return {roles,choices,layers,reasons};
}

export function checkParts(r,stats,c,pins,gaps,links,crossingVertex) {
  const mm=r.fit.elements[0]*.001;
  const owner=new Int32Array(r.n).fill(-1);
  const rows=[];
  for(const [i,p] of r.parts.entries()) {
    if(!isPanel(stats.roles[i])) continue;
    owner.fill(rows.length,p.begin,p.begin+p.v);
    rows.push({i,label:p.label||p.name,layer:stats.styles[i]?.layer??1,matched:stats.matched[i],
      target:stats.styles[i]?.clearance??c.clearance,missing:p.v-stats.matched[i],inside:0,near:0,
      fixed:0,gap:Infinity,crossing:crossingVertex>=p.begin && crossingVertex<p.begin+p.v});
  }
  if(gaps && links) for(let k=0;k<stats.panels;k++) {
    const v=links[k*4],row=rows[owner[v]],d=gaps[v*3+1];
    if(!row || !Number.isFinite(d) || d>1e15) continue;
    const value=d/mm;
    row.gap=Math.min(row.gap,value);
    if(value<-.001) row.inside++;
    if(value<row.target-.001) {
      row.near++;
      if(pins?.[v]>=.999) row.fixed++;
    }
  }
  return rows.sort((a,b)=>b.crossing-a.crossing || b.inside-a.inside || b.fixed-a.fixed ||
    b.missing-a.missing || b.near-a.near || a.i-b.i);
}

export function checkPose(r) {
  const l=r.regions,stats=l.surfaceStats,c=l.surface.contact || {...defaultContact,mode:'off'};
  const body=c.mode!=='off',e=r.e,mem=e.memory.buffer;
  const data=body && e.ch_ptr(44);
  const pairs=body?e.ch_panel_crossings():-1;
  const rows=checkParts(r,stats,c,l.pins,data && new Float32Array(mem,data,3*r.n),
    data && new Int32Array(mem,e.ch_ptr(42),4*stats.panels),pairs>0?e.ch_panel_first():-1);
  const q=recommend(r,stats.roles,stats.styles,stats.matched);
  const fabric=fabricActive(l)?fabricReport(r):null;
  const contact=body?contactReport(r):null;
  const sweep=body && c.swept?sweepReport(r):null;
  return {rows,pairs,c,contact,fabric,sweep,q,body};
}

export function remedies({c,contact,fabric,sweep,pairs,rows,q},canFabric,canSweep) {
  const list=[];
  const add=(label,reason,patch)=>list.push({label,reason,value:{...c,...patch}});
  if(c.mode!=='correct') add('Auto correct body',c.mode==='off'?'Body checks are off.':'Detection records contacts without pushing fabric.',{mode:'correct'});
  else if(canSweep && !c.swept && (pairs>0 || rows.some(x=>x.inside)))
    add('Enable sweeps','For fast limbs, check the path between simulation steps. This costs more CPU time.',{swept:true,threshold:4});
  if(c.mode==='correct' && (sweep?.capped || contact?.capped) && c.limit<60 && !rows.some(x=>x.fixed)) {
    const limit=Math.min(60,c.limit+5);
    add('Set Max push to '+limit+' mm','Body correction hit its limit. Inspect the rest fit first. Extra push may distort cloth.',{limit});
  }
  if(!canFabric || !q.parts) return list;
  const f=c.fabric || fabricDefaults;
  const missing=f.mode==='off' || !f.self && !f.between;
  if(missing && (q.parts>1 || q.loose)) {
    const settings=c.fabric || {...fabricDefaults,passes:q.passes,detail:q.detail,friction:30};
    add('Check '+(q.parts>1?(q.loose?'folds and layers':'layers'):'folds'),
      'Start with detection to see contacts before applying correction.',
      {fabric:{...settings,mode:'detect',self:!!q.loose,between:q.parts>1}});
  } else if(!missing && f.mode==='detect') {
    add('Auto correct fabric','Detection is on. Enable separation for the selected fabric tests.',{fabric:{...f,mode:'correct'}});
  } else if(!missing && fabric?.danger) {
    if(f.adaptive===false) add('Enable refinement','Give tight areas extra checks.',{fabric:{...f,adaptive:true}});
    else if(f.passes<5) add('Use '+(f.passes+1)+' fabric passes','Tight layers remain. More passes cost additional solver time.',{fabric:{...f,passes:f.passes+1}});
  }
  if(!missing && !f.between && q.parts>1)
    add('Check between parts','Multiple included layers have no inter-garment tests.',{fabric:{...f,between:true}});
  return list;
}
