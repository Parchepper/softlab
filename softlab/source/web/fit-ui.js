const $=id=>document.getElementById(id);
const size=bytes=>bytes>1e6 ? (bytes/1e6).toFixed(2)+' MB' : (bytes/1e3).toFixed(1)+' kB';
const gap=d=>d===null?'out of range':d.toFixed(2)+' mm';
export function clearFit() {
  $('fitReport').hidden=true;
  $('fitResults').replaceChildren();
  $('fitResults').dataset.count='0';
  $('fitResults').dataset.warnings='0';
}
export function showFit(report) {
  if(!report) return;
  const results=$('fitResults');
  const add=(text,tag='p',warn=false)=>{
    const el=document.createElement(tag);
    el.textContent=text;
    el.classList.toggle('warning',warn);
    results.append(el);
  };
  let warnings=Number(results.dataset.warnings||0);
  if(report.warning) {add(report.warning,'strong',true);++warnings;}
  for(const c of report.clips) {
    add(c.name+(c.muted?' · Clothing muted, check skipped':' · '+c.keys+' keys + '+c.midpoints+' midpoints'),'strong');
    if(c.muted) continue;
    if(c.fabric) {
      const f=c.fabric,issue=!!(f.keys || f.midpoints);
      add('Fabric below '+f.gap+' mm at '+f.keys+' keys and '+f.midpoints+' midpoints · '+f.self+
        ' poses within a part · '+f.between+' between garments'+
        (f.minimum===null?'':' · Smallest gap '+gap(f.minimum)+' at '+f.at.toFixed(3)+' s'),'p',issue);
      if(issue) ++warnings;
    }
    if(c.invalid || c.inside) add(c.inside+' poses with detected intersections · '+c.invalid+' checks skipped','p',true);
    if(c.inside || c.invalid || c.parts.some(p=>p.below)) ++warnings;
    for(const p of c.parts) {
      add(p.name+' · Minimum gap at keys '+gap(p.keys)+' · Between '+gap(p.midpoints)+
        ' · Target '+gap(p.target)+(p.inside?' · '+p.inside+' poses inside':'')+
        (p.below?' · '+p.below+' poses below target, up to '+gap(p.loss)+' short at '+p.worstTime.toFixed(3)+' s':'')+
        (p.exportLoss!==null?' · Largest drop in minimum gap from simulation '+gap(p.exportLoss)+
          (p.exportLoss>=.005?' at '+p.exportTime.toFixed(3)+' s':''):'')+
        (p.pinned?' · Up to '+p.pinned+' locked below target':''),'p',!!p.below);
    }
  }
  add('GLB '+size(report.bytes)+' · New shape data by mesh','strong');
  for(const m of report.meshes) add(m.name+' · '+m.added+' shapes · '+size(m.bytes)+' stored · '+size(m.expanded)+' expanded');
  add('Local samples can miss fast crossings and folds. Inspect the motion before delivery.');
  const files=1+Number(results.dataset.count||0);
  results.dataset.count=String(files);
  results.dataset.warnings=String(warnings);
  $('fitSummary').textContent='Clothing checks · '+files+' GLB'+(files===1?'':'s')+(warnings?' · Review gaps or skipped checks':'');
  $('fitReport').hidden=false;
  $('fitReport').open=!!warnings;
}
