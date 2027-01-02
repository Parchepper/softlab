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
    if(c.crossings) {
      const x=c.crossings;
      if(x.checked!==c.keys+c.midpoints) {
        add('Triangle check incomplete. Check that whole garment faces are linked and the character fits in memory.','p',true);
        ++warnings;
      } else if(x.peak) {
        ++warnings;
        add('Body and fabric triangles crossed at '+x.keys+' keys and '+x.midpoints+
          ' midpoints. First at '+x.first.toFixed(3)+' s. Most at '+x.at.toFixed(3)+
          ' s ('+x.peak+' pairs'+(x.part?', including '+x.part:'')+').','p',true);
        add(x.keys?'Inspect this pose, the rest fit, pins and push limit. Check fast limbs with Swept collisions.':
          'Crossings appear between keys. Try increasing the bake rate.');
      } else add('No body crossings found on fully linked fabric triangles across '+x.checked+' checked poses.');
    }
    if(c.fabric) {
      const f=c.fabric,issue=!!(f.keys || f.midpoints);
      add('Fabric below '+f.gap+' mm at '+f.keys+' keys and '+f.midpoints+' midpoints · '+f.self+
        ' poses within a part · '+f.between+' between garments'+
        (f.minimum===null?'':' · Smallest gap '+gap(f.minimum)+' at '+f.at.toFixed(3)+' s'),'p',issue);
      if(issue) {
        ++warnings;
        const zero=f.touching>0;
        const next=f.mode==='detect'?'Switch Fabric collisions to Auto correct.':
          f.midpoints && !f.keys?'Try a higher sample rate.':
          f.reduced?'Try Full mesh for this clip.':!f.adaptive?'Turn on adaptive refinement.':
          f.passes<5?'Try another solver pass.':'Check Max fabric push and the rest fit.';
        add((zero?f.touching+' poses at effectively zero separation. Contact or crossing is possible. ':
          'A gap shortfall alone does not establish clipping. ')+
          (f.between?'Check shell and lining order. ':'')+(f.self?'Check the fold and local pins. ':'')+
          next,'p',zero);
      }
    }
    if(c.invalid) add('Inspect collapsed faces or sharp folds, then rebind and repeat the check.','p',true);
    if(c.invalid || c.inside) add(c.inside+' poses with negative clearance samples · '+c.invalid+' checks skipped','p',true);
    if(c.inside || c.invalid || c.parts.some(p=>p.below)) ++warnings;
    for(const p of c.parts) {
      add(p.name+' · Minimum gap at keys '+gap(p.keys)+' · Between '+gap(p.midpoints)+
        ' · Target '+gap(p.target)+(p.inside?' · '+p.inside+' poses inside':'')+
        (p.below?' · '+p.below+' poses below target, up to '+gap(p.loss)+' short at '+p.worstTime.toFixed(3)+' s':'')+
        (p.exportLoss!==null?' · Largest drop in minimum gap from simulation '+gap(p.exportLoss)+
          (p.exportLoss>=.005?' at '+p.exportTime.toFixed(3)+' s':''):'')+
        (p.pinned?' · Up to '+p.pinned+' locked below target':''),'p',!!p.below);
      if(p.below) add(p.pinned?'Soften local pins or adjust the rest fit.':
        p.exportLoss>.25?'Try High detail compression. Recheck the same time.':
        p.keys>=p.target && p.midpoints<p.target?'Try a higher bake rate to reduce interpolation loss.':
        p.inside?'Check binding and Max push. Use sweeps for fast limbs.':
        'Short of the requested gap. Inspect Clearance · After at the listed time.');
    }
  }
  add('GLB '+size(report.bytes)+' · New shape data by mesh','strong');
  for(const m of report.meshes) add(m.name+' · '+m.added+' shapes · '+size(m.bytes)+' stored · '+size(m.expanded)+' expanded');
  add('Unlinked faces, grazing edges and motion between samples can slip through these checks. Inspect the animation before delivery.');
  const files=1+Number(results.dataset.count||0);
  results.dataset.count=String(files);
  results.dataset.warnings=String(warnings);
  $('fitSummary').textContent='Clothing checks · '+files+' GLB'+(files===1?'':'s')+(warnings?' · Review contacts or skipped checks':'');
  $('fitReport').hidden=false;
  $('fitReport').open=!!warnings;
}

// Count poses and ticks separately. A push against a cap is a constraint
// event and does not by itself prove clipping in the delivered mesh.
export function advice({fabric:f,contact:c,sweep}) {
  const notes=[];
  if(c?.inside) notes.push('Body penetration at '+c.inside+' samples. Inspect '+c.at.toFixed(3)+' s ('+
    c.worst.toFixed(2)+' mm deep). '+(c.locked?'Soften nearby pins.':c.limited?'Check Max push and the rest fit.':'Check the binding and enable swept collisions for fast moves.'));
  else if(c?.near) notes.push(c.near+' samples below body clearance without detected penetration. '+
    (c.locked?'Check fixed pins.':'Review the clearance map.'));
  if(c?.invalid) notes.push('Some checks were skipped. Inspect sharp folds and collapsed triangles, then rebind.');
  if(f?.guarded) notes.push('Body clearance limited fabric motion at '+f.firstGuarded.toFixed(3)+' s. Inspect the gap between layers.');
  if(f?.refineSkipped) notes.push('Layer refinement unavailable. Reduce panel count or geometry.');
  if(f?.danger) notes.push('Tight layers at '+f.firstTight.toFixed(3)+' s. Check layer order, pins and Max fabric push.');
  else if(f?.detect && (f.self || f.between)) notes.push('Fabric detection only. Enable Auto correct to separate these contacts.');
  else if(f?.faces<f?.original) notes.push('For tight folds, try Full mesh and Check baked clothing.');
  else if(f?.blocked || f?.capped) notes.push('Inspect the fabric map for pinned or limited areas.');
  if(sweep?.capped) notes.push('Fast motion reached the push limit. Inspect the swept contact map.');
  return notes.join(' ');
}
