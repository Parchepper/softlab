import { clothDefaults, clothRanges, looseRole, fabricDefaults, fabricActive, fabricReport, defaultContact } from './surface.js';

import {garments,preset,recommend} from './garment-presets.js';
const $=id=>document.getElementById(id);
const legends={
  fabric:[['Self','#b87cff'],['Between','#2aeee0'],['Blocked','#ffc541'],['At limit','#ff642e'],['Refined','#559dff'],['Tight','#ff435c']],
  crossings:[['Crossing','#ff435c'],['Other fabric','#356893']],
  sweeps:[['Crossed','#2aeee0'],['At limit','#ff562e'],['Pinned','#ffc541']],
  points:[['Close','#ffcc54'],['Inside','#ff524e'],['At limit','#cc85ff']],
  clearance:[['Inside','#ff593f'],['Close','#ffcb48'],['Clear','#44e49d'],['Far','#2793cb']],
  pins:[['Pinned','#4784ff'],['Free','#3fefad']]
};
const nameOf=role=>role[0].toUpperCase()+role.slice(1);
const fieldId=k=>'cloth'+nameOf(k);

// Camera and brush motion leave diagnostics intact. Tuning contact
// parameters, re-binding and committing pins bump shapeVersion. An
// uncommitted pin dab has its own revision to keep the live map accurate.
export function contactKey(rig) {
  return [rig.shapeVersion, rig.visibility.version, rig.pinRevision || 0,
    $('enableRig').checked, $('contactMap').checked, $('contactDisplay').value,
    $('fabricPart').value, $('fabricOnly').checked].join('/');
}

export function fabricUI(editor,refresh) {
  const select=$('fabricPart'), override=$('partOverride'), gap=$('partGap');
  const display=$('contactDisplay'), map=$('contactMap'), only=$('fabricOnly');
  const mode=$('fabricMode'),self=$('fabricSelf'),between=$('fabricBetween'),layer=$('fabricLayer');
  const spacing=$('fabricGap'),passes=$('fabricPasses'),limit=$('fabricLimit');
  const readout=$('gapReadout'),friction=$('fabricFriction'),detail=$('fabricDetail');
  const adaptive=$('fabricAdaptive'), material=$('garmentPreset');
  let previous=null,advice;
  $('applyGarment').onclick=()=>{
    const role=editor.regions.surfaceStats.roles[+select.value];
    const item=garments[role]?.[material.value];
    if(!item || editor.busy || editor.baking) return;
    commit(preset(role,material.value,style()));
    editor.notify(item[0]+' applied. '+(editor.regions.surface.contact?.mode==='correct'?'Check the fit in motion.':'Enable body correction to apply clearance.'));
  };
  $('useQuality').onclick=()=>{
    if(!advice || editor.busy || editor.baking) return;
    detail.value=advice.detail;
    passes.value=advice.passes;
    detail.onchange();
  };
  function setSlider(field,value,unit) {
    field.value=value;
    field.style.setProperty('--fill',100*(value-Number(field.min))/(Number(field.max)-Number(field.min))+'%');
    $(field.id+'Value').value=value+unit;
  }
  function style() { return editor.regions.surfaceStats.styles[+select.value] || {}; }
  function commit(s) {
    if(editor.busy || editor.baking || !editor.regions.surface) return;
    editor.regions.tuneFabric(+select.value,s);
    refresh();
  }
  for (const [key,[name,min,max]] of Object.entries(clothRanges)) {
    const label=document.createElement('label'),id=fieldId(key);
    label.className='slider';
    label.innerHTML='<span class="row"><span>'+name+'</span><output for="'+id+'" id="'+id+'Value"></output></span>'+
      '<input type="range" id="'+id+'" min="'+min+'" max="'+max+'" step="1" aria-label="'+name+'">';
    $('clothSliders').append(label);
    $(id).oninput=()=>commit({...style(),[key]:$(id).valueAsNumber});
  }
  layer.onchange=()=>commit({...style(),layer:Number(layer.value)});
  adaptive.onchange=detail.onchange=friction.oninput=mode.onchange=self.onchange=between.onchange=spacing.oninput=passes.oninput=limit.oninput=()=>{
    if(editor.busy || editor.baking || !editor.regions.surface) return;
    const prior=editor.regions.surface.contact || {...defaultContact,mode:'off'};
    editor.regions.tuneContact({...prior,fabric:{mode:mode.value,adaptive:adaptive.checked,self:self.checked,between:between.checked,
      friction:friction.valueAsNumber,detail:detail.value,gap:spacing.valueAsNumber,passes:passes.valueAsNumber,limit:limit.valueAsNumber}});
    refresh();
  };
  function reportContacts(c) {
    const f=c.fabric;
    if(!f || f.mode==='off') return;
    const q=fabricReport(editor.rig),notes=[];
    const active=fabricActive(editor.regions);
    const parts=editor.regions.surfaceStats;
    const included=parts.roles.filter((role,i)=>(role==='garment'||looseRole(role)) &&
      parts.matched[i] && parts.styles[i]?.layer!==0).length;
    $('fabricStatus').textContent=!$('enableRig').checked?'Turn on All physics to check fabric.':
      !active?'Enable one or both collision checks.':!q.faces?'No complete fabric triangles on the selected layers.':
      'Vertices · '+q.self+' self · '+q.between+' between';
    if(active && $('enableRig').checked && q.faces) {
      const faces=q.faces.toLocaleString('en-US');
      if(q.faces<q.original) notes.push(faces+' of '+q.original.toLocaleString('en-US')+' triangles · Approximate');
      else notes.push(faces+' triangles · '+(f.detail?'Full mesh retained':'Full mesh'));
      if(f.mode==='correct' && f.friction) notes.push(q.dragged+' with friction');
      if(f.between && included<2) notes.push('Include a second part for garment contact');
      if(f.mode==='correct') notes.push(q.moved+' moved',q.peak.toFixed(1)+' mm peak');
      else notes.push('Checking only');
      if(q.crossed) notes.push(q.crossed+' vertices in swept contact'+(q.edges?' · '+q.edges+' at moving edges':''));
      if(q.guarded) notes.push('Body clearance limited the fabric push at '+q.guarded+' vertices');
      if(q.blocked) notes.push(q.blocked+' blocked');
      if(q.capped) notes.push(q.capped+' at limit');
      if(q.extra) notes.push('+'+q.extra+' passes');
      if(q.refined) notes.push(q.refined+' refined');
      if(q.refineSkipped) notes.push('Layer refinement unavailable. Use fewer panels or reduce geometry.');
      if(q.danger) notes.push(q.danger+' vertices under 40% of the gap. Check layer order, pins and push limit.');
      else if(q.guarded) notes.push('Inspect Body crossings and the fabric gap.');
      else if(q.blocked) notes.push('Check pins or body clearance.');
      else if(q.capped) notes.push('Inspect tight areas before raising Max fabric push.');
    }
    $('fabricNote').textContent=notes.join(' · ');
    $('fabricNote').classList.toggle('warning',!!(q.blocked||q.capped||q.danger||q.refineSkipped));
  }
  override.onchange=()=>{
    const s={...style()};
    if(override.checked) s.clearance=+$('contactGap').value;
    else delete s.clearance;
    commit(s);
  };
  gap.oninput=()=>commit({...style(),clearance:gap.valueAsNumber});
  $('clothReset').onclick=()=>{
    const role=editor.regions.surfaceStats.roles[+select.value];
    commit({...clothDefaults[role],clearance:style().clearance,layer:style().layer});
  };
  function visualization() {
    const stats=editor.regions.surfaceStats;
    if(!stats) return;
    const c=editor.regions.surface.contact,checking=!!c && c.mode!=='off';
    const enabled=fabricActive(editor.regions);
    for(const option of display.options) {
      if(option.value==='fabric') {option.disabled=!enabled;continue;}
      option.disabled=option.value==='pins' ? !editor.rig.e.ch_ptr(51) && !stats.loose : !checking ||
        (option.value==='sweeps' && !c.swept) || (option.value!=='points' && !editor.rig.e.ch_ptr(50));
    }
    if(display.selectedOptions[0]?.disabled) display.value=enabled?'fabric':checking?'points':'pins';
    $('contactMapRow').hidden=(!stats.loose && !enabled && !checking && !editor.pinTool && !editor.regions.pins) || !editor.rig.e.ch_ptr(43);
    $('mapSettings').hidden=$('contactLegend').hidden=!map.checked || $('contactMapRow').hidden;
    $('crossingReadout').hidden=$('mapSettings').hidden || display.value!=='crossings';
    $('mapPanel').hidden=$('contactMapRow').hidden;
    $('mapSummary').textContent=map.checked ? display.selectedOptions[0]?.textContent : 'Off';
    $('fabricOnlyRow').hidden=select.options.length<2;
    const colors=legends[display.value] || legends.clearance;
    $('contactLegend').replaceChildren(...colors.map(([label,color])=>{
      const item=document.createElement('span');
      item.textContent=label;
      item.style.setProperty('--key',color);
      return item;
    }));
    editor.view.dirty=true;
  }
  map.onchange=only.onchange=display.onchange=visualization;
  select.onchange=refresh;
  function render(stats,c) {
    if(previous!==stats) {
      previous=stats;
      only.checked=false;
      select.replaceChildren(...stats.roles.flatMap((role,i)=>{
        if(!stats.matched[i] || role==='detail') return [];
        const p=editor.rig.parts[i];
        return [new Option((p.label || p.name)+' · '+nameOf(role),String(i))];
      }));
    }
    $('surfaceEnabled').closest('label').hidden=$('surfaceStrength').closest('label').hidden=!stats.fitted;
    const role=stats.roles[+select.value],s=style(),loose=looseRole(role);
    const f=c.fabric || fabricDefaults;
    mode.value=f.mode;
    adaptive.checked=f.adaptive!==false;
    $('adaptiveRow').hidden=f.mode!=='correct';
    if(material.dataset.part!==role+select.value) {
      material.dataset.part=role+select.value;
      material.replaceChildren(...(garments[role]||[]).map(([label],i)=>new Option(label,i)));
    }
    $('garmentPresets').hidden=$('presetHint').hidden=!editor.rig.e.ch_ptr(44);
    $('presetHint').textContent=(loose?'Sets motion, top pins and clearance.':'Sets clearance for this part.')+
      (c.mode!=='correct'?' Enable body correction to use clearance.':'');
    advice=recommend(editor.rig,stats.roles,stats.styles,stats.matched);
    $('qualityAdvice').hidden=!editor.rig.e.ch_fabric_available() || !advice.parts || (f.mode==='off' && stats.panels<1024);
    $('qualityText').textContent=advice.explanation+' · Suggested for preview · '+advice.label;
    $('useQuality').disabled=advice.detail===(f.detail||'full') && advice.passes===f.passes;
    $('useQuality').textContent=$('useQuality').disabled?'Using recommended settings':'Use recommendation';
    detail.value=f.detail || 'full';
    detail.disabled=!editor.rig.e.ch_proxy_available();
    $('fabricDetailRow').hidden=stats.panels<1024 && f.mode==='off' && !f.detail;
    setSlider(friction,f.friction || 0,'%');
    mode.disabled=!editor.rig.e.ch_fabric_available();
    mode.parentElement.title=mode.disabled?'Reduce mesh resolution to enable fabric collisions.':'Check folds and separate clothing parts.';
    self.checked=f.self;between.checked=f.between;
    // On dense clothing let the artist filter parts and choose one
    // pass before the first expensive collision query starts.
    const setup=f.mode==='off' && stats.panels>=10000 && !mode.disabled;
    $('fabricContactPanel').hidden=$('fabricLayerRow').hidden=f.mode==='off' && !setup;
    $('fabricFrictionRow').hidden=$('fabricPassesRow').hidden=$('fabricLimitRow').hidden=f.mode!=='correct' && !setup;
    if(setup) {
      $('fabricStatus').textContent=stats.panels.toLocaleString('en-US')+' fabric vertices · Checks off';
      $('fabricNote').textContent=(detail.value==='full' && !detail.disabled ? 'Try Fast or Balanced for dense cloth. ' : '')+'Start with one pass and exclude unneeded parts.';
      $('fabricNote').classList.add('warning');
    }
    layer.value=String(s.layer ?? 1);
    setSlider(spacing,f.gap,' mm');
    setSlider(passes,f.passes,'');
    setSlider(limit,f.limit,' mm');
    $('partClearance').hidden=c.mode==='off' || !editor.rig.e.ch_ptr(44);
    override.checked=s.clearance!==undefined;
    $('partGapRow').hidden=!override.checked;
    setSlider(gap,s.clearance ?? c.clearance,' mm');
    $('loosePanel').hidden=!loose;
    if(loose) {
      $('looseTitle').textContent=nameOf(role)+' motion';
      $('looseSummary').textContent=s.pin+'% pinned at top';
      for (const k of Object.keys(clothRanges)) setSlider($(fieldId(k)),s[k],k==='travel'?' mm':'%');
    }
    visualization();
  }
  function report(c) {
    const r=editor.rig,stats=editor.regions.surfaceStats;
    if(!r || !stats || !r.e.ch_ptr(44)) return;
    const part=r.parts[+select.value],mm=r.fit.elements[0]*.001;
    if (!part || !$('enableRig').checked) { readout.textContent=$('pinWarning').textContent='';return; }
    const data=new Float32Array(r.e.memory.buffer,r.e.ch_ptr(44),r.n*3);
    const links=new Int32Array(r.e.memory.buffer,r.e.ch_ptr(42),stats.panels*4);
    let before=Infinity,after=Infinity,inside=0,near=0,blocked=0;
    const target=(style().clearance ?? c.clearance)*mm;
    for(let k=0;k<stats.panels;k++) {
      const i=links[4*k];
      if(i<part.begin || i>=part.begin+part.v) continue;
      const left=data[i*3+1];
      before=Math.min(before,data[i*3]);
      after=Math.min(after,left);
      if(left<-.001*mm) ++inside;
      if(left<target-.001*mm) {
        ++near;
        if(editor.regions.pins?.[i]>=.999) ++blocked;
      }
    }
    const fmt=x=>x>1e15?'far':(Math.abs(x/mm)<.05?'0.0':(x/mm).toFixed(1))+' mm';
    readout.textContent=(before>1e15 && !looseRole(stats.roles[+select.value]))?'No reliable gap samples.':
      'Min gap '+fmt(before)+(c.mode==='correct'?' → '+fmt(after):'')+
      ' · '+inside+' inside · '+near+' below target';
    readout.classList.toggle('warning',!!inside);
    $('pinWarning').textContent=blocked ? blocked+' fully pinned below target. Check the fit or soften these pins.' : '';
  }
  // Dragging a range should not rebuild a dense contact hierarchy for
  // each pointer event. Keyboard edits and final release commit directly.
  for(const slider of $('surfacePanel').querySelectorAll('input[type=range]')) {
    slider.addEventListener('pointerdown',()=>{
      if(!(editor.regions?.surfaceStats?.panels>=3000) || !slider.oninput) return;
      const original=slider.oninput,owner=editor.regions,key=editor.rig.motion;
      let changed=false;
      slider.oninput=()=>{
        changed=true;
        const output=slider.id==='surfaceStrength'?$('surfaceValue'):$(slider.id+'Value');
        if(output) output.value=slider.value+output.value.replace(/^[-\d.]+/,'');
        slider.style.setProperty('--fill',100*(+slider.value-slider.min)/(slider.max-slider.min)+'%');
      };
      function finish() {
        for(const event of ['pointerup','pointercancel','blur']) window.removeEventListener(event,finish,true);
        slider.oninput=original;
        if(changed && owner===editor.regions && key===editor.rig.motion) original();
      }
      for(const event of ['pointerup','pointercancel','blur']) window.addEventListener(event,finish,true);
    });
  }
  return {render,report,reportContacts};
}
