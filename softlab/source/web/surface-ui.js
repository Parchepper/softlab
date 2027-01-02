import {suggestSetup} from './garment-advice.js';
import {bindFitCheck} from './garment-check.js';
import { prepareSurface, settingsFor, suggestRoles, defaultContact, contactReport, sweepReport, residuals } from './surface.js';
import {garments,preset,isPanel,recommend,guidedContact} from './garment-presets.js';
import { contactKey, fabricUI } from './fabric-ui.js';
import { panelFolds } from './panel-folds.js';
import { clothingTools } from './clothing-tools.js';

const $ = id => document.getElementById(id);
const count = n => n.toLocaleString('en-US');
const labels = { ignore: 'Ignore', body: 'Body', garment: 'Garment', skirt:'Skirt', dress:'Dress', cape:'Cape', detail: 'Detail' };

export function bindClothing(editor) {
  const dialog = $('surfaceDialog'), list = $('surfaceList'), search = $('surfaceSearch');
  const gap = $('surfaceGap'), only = $('surfaceOnly'), report = $('surfaceReport');
  const button = $('bindSurface'), apply = $('applySurface'), remove = $('removeSurface');
  const slider = $('surfaceStrength'), toggle = $('surfaceEnabled');
  const mode=$('contactMode'), margin=$('contactGap'), cap=$('contactLimit');
  const binding=$('surfaceBinding'),sweep=$('sweepEnabled'),threshold=$('sweepThreshold');
  const grip=$('skinFriction');
  const status=$('contactStatus'), note=$('contactNote');
  const fabric=fabricUI(editor,refresh);
  const tools=clothingTools(editor,refresh);
  const folds=panelFolds(editor,tools);
  const fitCheck=bindFitCheck(editor,tools,refresh);
  let lastPaint=-Infinity, lastRig, lastContact;
  function reportContacts(now=Infinity) {
    const c=editor.regions?.surface?.contact;
    if (!c || !editor.rig || editor.regions.surface.muted) {
      lastRig = lastContact = null;
      return;
    }
    if (editor.playing && now-lastPaint<100) return;
    const key = contactKey(editor.rig);
    if (lastRig === editor.rig && lastContact === key) return;
    lastRig = editor.rig;
    lastContact = key;
    lastPaint=Number.isFinite(now) ? now : -Infinity;
    fabric.reportContacts(c);
    if(c.mode==='off') { folds.warnings(); return; }
    fabric.report(c);
    if (!$('enableRig').checked) {
      status.textContent='Turn on All physics to check clothing.';
      note.textContent='';
      folds.warnings();
      return;
    }
    const q=contactReport(editor.rig), auto=c.mode==='correct';
    const left=auto?residuals(editor.rig):q;
    status.textContent=count(left.inside)+' inside · '+count(left.near)+' below clearance'+(auto?' after correction':'');
    const notes=[];
    if (auto) notes.push(count(q.moved)+' vertices pushed · '+q.push.toFixed(1)+' mm peak');
    else notes.push(q.inside ? 'Deepest contact '+q.depth.toFixed(1)+' mm' : 'Checking body contacts only');
    if(auto && c.skinFriction) notes.push(count(editor.rig.e.ch_fabric_info(10))+' with skin friction');
    if (q.capped) notes.push(count(q.capped)+' at limit');
    if (q.invalid) notes.push(count(q.invalid)+' checks skipped');
    if(left.locked) notes.push(count(left.locked)+' locked below target. Soften pins where motion is needed.');
    if(left.inside) notes.push(!auto?'Use Auto correct.':q.capped?'Check pins or increase Max push.':'Inspect the clearance map and check binding or pins.');
    else if(left.near && auto) notes.push('Below target without detected penetration. Check the clearance map.');
    const fast=c.swept && sweepReport(editor.rig);
    if(fast) {
      notes.push(count(fast.crossings)+' swept in 50 ms');
      if(fast.capped) notes.push(count(fast.capped)+' sweep limited');
      if(fast.pinned) notes.push(count(fast.pinned)+' sweep pinned');
      if(fast.push) notes.push(fast.push.toFixed(1)+' mm sweep push');
    }
    note.textContent=notes.join(' · ');
    note.classList.toggle('warning',!!(fast?.capped || fast?.pinned || q.capped || q.invalid || left.inside));
    folds.warnings();
  }
  let rig, roles, rows = [], proposal = null, running = false;
  function render() {
    const { surface: opts, surfaceStats: stats } = editor.regions;
    fitCheck.refresh();
    editor.meshes.refreshRoles(stats?.roles);
    $('openSurface').textContent = opts ? 'Edit binding' : 'Bind clothing';
    if (!opts) {
      lastRig = lastContact = null;
      tools.render(editor.regions);
      folds.render(null);
      return;
    }
    toggle.checked = opts.enabled;
    slider.disabled = !opts.enabled;
    slider.value = opts.strength;
    $('surfaceValue').value = opts.strength + '%';
    slider.style.setProperty('--fill', opts.strength + '%');
    const c=opts.contact || {...defaultContact,mode:'off'};
    mode.value=c.mode;
    sweep.checked=!!c.swept;
    sweep.disabled=!editor.rig.e.ch_sweep_available();
    sweep.parentElement.title=sweep.disabled?'Reduce mesh resolution to use sweeps.':'Check fast motion between poses at 120 Hz. Adds playback and bake cost.';
    $('sweepThresholdRow').hidden=!c.swept;
    fabric.render(stats,c);
    tools.render(editor.regions);
    $('contactPanel').hidden=c.mode==='off';
    $('contactLimitRow').hidden=$('skinFrictionRow').hidden=c.mode!=='correct';
    grip.disabled=!editor.rig.e.ch_fabric_available();
    grip.title=grip.disabled?'Reduce mesh resolution to enable skin friction.':'Slide freely at 0%. Increase for more grip.';
    grip.value=c.skinFriction || 0;
    grip.style.setProperty('--fill',grip.value+'%');
    $('skinFrictionValue').value=grip.value+'%';
    for (const [field,value] of [[margin,c.clearance],[cap,c.limit],[threshold,c.threshold ?? 4]]) {
      field.value=value;
      field.style.setProperty('--fill',((value-Number(field.min))/(Number(field.max)-Number(field.min))*100)+'%');
      $(field.id+'Value').value=value+' mm';
    }
    folds.render(opts,stats);
    reportContacts();
  }
  function refresh() {
    editor.view.dirty = true;
    render();
  }
  toggle.onchange = slider.oninput = () => {
    if (!editor.regions.surface || editor.busy || editor.baking) return;
    editor.regions.tuneSurface(toggle.checked, Number(slider.value));
    refresh();
  };
  grip.oninput=sweep.onchange=threshold.oninput=mode.onchange=margin.oninput=cap.oninput=()=>{
    if (!editor.regions?.surface || editor.busy || editor.baking) return;
    editor.regions.tuneContact({...editor.regions.surface.contact,mode:mode.value,clearance:margin.valueAsNumber,limit:cap.valueAsNumber,
      skinFriction:grip.valueAsNumber,swept:sweep.checked,threshold:threshold.valueAsNumber});
    refresh();
  };
  let step=0,choices=[],layers=[],reasons=[],suggested=false,pristine=true;
  const suggest=document.createElement('button');
  suggest.type='button';
  suggest.id='recommendSetup';
  suggest.className='secondary';
  suggest.textContent='Suggest setup';
  suggest.title='Review recommended materials and collision layers. Keeps existing settings.';
  $('guidedStart').after(suggest);
  const replaceRow=document.createElement('label'),replace=document.createElement('input');
  replaceRow.className='replaceMaterials';
  replace.id='suggestReplacements';
  replace.type='checkbox';
  replaceRow.append(replace,' Suggest replacements for existing materials and layers');
  replaceRow.hidden=true;
  $('guidedDefaults').before(replaceRow);
  // Keep both drafts when comparing a recommendation with an existing fit.
  let alternate;
  replace.onchange=()=>{
    const current={choices,layers,reasons};
    const next=alternate || suggestSetup(rig,roles,null,false);
    choices=next.choices; layers=next.layers; reasons=next.reasons;
    alternate=current;
    go(3);
  };
  suggest.onclick=()=>{
    if(running || !rig) return;
    alternate=null; replace.checked=false;
    const plan=suggestSetup(rig,roles,editor.regions.baseSurface,pristine);
    roles=plan.roles;
    choices=plan.choices;
    layers=plan.layers;
    reasons=plan.reasons;
    suggested=true;
    go(!roles.includes('body') || roles.every(x=>x==='body') ? 1 : !roles.some(isPanel) ? 2 : 3);
  };
  const back=$('guidedBack'),next=$('guidedNext'),defaults=$('guidedPhysics');
  const baseStyles=()=>roles.map((role,i)=>{
    const p=rig.parts[i];
    const old=editor.regions.baseSurface?.parts.find(a=>a[0]===p.nodeIndex && a[1]===p.primitiveIndex && a[2]===role)?.[3];
    const value=step ? preset(role,choices[i],old) : old;
    return step && layers[i]!==undefined ? {...value,layer:layers[i]} : value;
  });
  function updateSteps() {
    const guided=step>0;
    dialog.dataset.step=String(step);
    $('guidedStart').hidden=guided;
    suggest.hidden=guided || !!proposal;
    $('guidedManual').hidden=$('guideTask').hidden=!guided;
    $('manualHelp').hidden=guided;
    $('guidedDefaults').hidden=step!==3 || !!proposal;
    replaceRow.hidden=!suggested || step!==3 || !!proposal || !editor.regions.baseSurface;
    back.hidden=step<2;
    next.hidden=!guided || step===3;
    $('surfaceSuggest').hidden=$('surfaceClear').hidden=guided;
    $('surfaceOnly').closest('label').hidden=guided && step<3;
    $('bindOptions').hidden=guided && step<3;
    remove.hidden=guided || !editor.regions.baseSurface;
    button.hidden=!!proposal || guided && step<3;
    if(!guided) { $('guideStage').textContent=''; return; }
    const skin=roles.includes('body'),hasCloth=roles.some(isPanel);
    $('guideStage').textContent=['','1 / 3   Body','2 / 3   Clothing','3 / 3   Review'][step];
    $('guideTask').textContent=[
      '',
      'Check the skin and limbs beneath the clothing. Leave the garments unchecked.',
      'Choose a role for each fabric part. Use Garment for fitted pieces and Detail for trim. Select a preset to set motion or clearance.',
      proposal ? 'Review the linked counts. Apply to share this binding across clips, or go back to edit.' :
        'Check roles, search distance and collision settings. Auto bind previews the links before you apply.'
    ][step];
    if(step===3 && suggested && !proposal) $('guideTask').textContent=
      'Review materials and layers. Higher layers yield to lower ones. Use Back to change roles and presets. Auto bind previews links before applying.';
    next.disabled=step===1 ? !skin || roles.every(x=>x==='body') : !skin || !hasCloth;
    next.textContent=step===1?'Choose clothing':'Review';
    if(step===1) report.textContent=rig.parts.length<2?'Export skin and clothing as separate meshes or materials.':
      next.disabled?'Choose at least one body part and leave a separate fabric part.':'The checked meshes will act as body colliders.';
    if(step===2) report.textContent=hasCloth?'Presets affect shared settings. Existing clip overrides keep their own values for unchanged roles.':'Choose at least one fabric part.';
    if(step===3) {
      const q=recommend(rig,roles,baseStyles());
      const contacts=rig.e.ch_fabric_available() && (q.loose || q.parts>1);
      $('guidedAdvice').textContent='Enable body correction'+(contacts?' and '+(q.loose?'folds':'')+
        (q.parts>1?(q.loose?' + layers':'layers'):'')+' · '+q.label:'')+' · '+q.explanation;
    }
    for (const row of rows) {
      const role=roles[row.index];
      row.skin.hidden=step!==1;
      row.menu.hidden=step!==2;
      row.readout.hidden=step!==3;
      row.menu.options[1].disabled=step===2;
      row.skin.checked=role==='body';
      row.readout.textContent=labels[role]+(garments[role]?.[choices[row.index]] ? ' · '+garments[role][choices[row.index]][0] : '');
      row.layer.hidden=step!==3 || !suggested || !isPanel(role);
      row.material.hidden=step!==2 || !isPanel(role) || !rig.e.ch_ptr(44);
    }
  }
  function go(n) {
    step=n;
    if(!n) { alternate=null; choices=[]; layers=[]; reasons=[]; suggested=false; }
    const values=roles.slice();
    fill(values);
    only.checked=n===3;
    filter();
    list.scrollTop=0;
  }
  $('guidedStart').onclick=()=>go(1);
  $('guidedManual').onclick=()=>go(0);
  back.onclick=()=>go(step-1);
  next.onclick=()=>go(step+1);
  defaults.onchange=edit;
  function filter() {
    const query = search.value.toLowerCase().trim();
    let shown = 0;
    for (const row of rows) {
      row.hidden = (step===2 && roles[row.index]==='body') || (only.checked && roles[row.index] === 'ignore') || !row.term.includes(query);
      if (!row.hidden) shown++;
    }
    list.classList.toggle('empty', !shown);
  }
  function reportCounts(stats) {
    for (const row of rows) {
      const i=row.index, role=roles[i], v=rig.parts[i].v;
      const assigned=stats && role!=='ignore' && role!=='body';
      row.stats.textContent = assigned ? count(stats.matched[i])+' / '+count(v)+' linked' : count(v)+' vertices';
      const a=assigned && stats.audit?.parts[i];
      if(!stats && step===3 && reasons[i]) row.stats.textContent+=' · '+reasons[i];
      if(a?.changed) row.stats.textContent+=' · '+count(a.changed)+' redirected';
      if(a?.weak || a?.missing) row.stats.textContent+=' · '+count(a.weak+a.missing)+' fallback';
      if(a?.rejected) row.stats.textContent+=' · '+count(a.rejected)+' rejected';
      row.classList.toggle('missed', assigned && (stats.matched[i]<v || a?.weak || a?.missing));
    }
  }
  function edit() {
    proposal=null;
    button.hidden=false;
    apply.hidden=true;
    const totals=['body','fabric','detail'].map(k=>roles.filter(x=>k==='fabric' ? !['body','detail','ignore'].includes(x) : x===k).length);
    $('surfaceSelection').textContent=totals.map((n,i)=>['Body','Fabric','Detail'][i]+' '+n).join('  ·  ');
    const valid=gap.valueAsNumber>=1 && gap.valueAsNumber<=250 && Number.isInteger(gap.valueAsNumber);
    button.disabled=!valid || !totals[0] || !totals[1];
    report.className='';
    report.textContent=!valid ? 'Open Binding options and set a whole number from 1 to 250 mm.' :
      rig.parts.length<2 ? 'This model has one mesh part. Export the body and fabric as separate meshes or material primitives.' :
      button.disabled ? 'Assign Body and a separate fitted or loose fabric part.' :
      binding.value==='strict' ? 'Require at least 25% shared weight. Points without a match stay on their original rig.' :
      binding.value==='prefer' ? 'Compare skin weights within the search distance. If no good match exists, use the nearest surface. Loose fabric keeps its own rig.' :
      'Use the nearest surface in the rest pose. The current binding stays unchanged until you apply.';
    reportCounts(null);
    updateSteps();
  }
  function fill(next) {
    roles=next.slice();
    list.replaceChildren();
    search.value='';
    only.checked=false;
    // Keep the original part index on each row. Review puts actionable
    // materials above the long list of body colliders.
    const order={body:step===3 ? 1 : 0, garment:1, skirt:1, dress:1, cape:1, detail:2, ignore:3};
    const priority=role=>step===3 && isPanel(role) ? 0 : order[role];
    rows=rig.parts.map((p,i)=>{
      const row=document.createElement('label'), title=document.createElement('span');
      const name=document.createElement('strong'), stats=document.createElement('small');
      const select=document.createElement('select');
      name.textContent=p.label;
      name.title=p.label;
      title.append(name,stats);
      select.setAttribute('aria-label','Role for '+p.label);
      select.dataset.index=i;
      for (const [id,text] of Object.entries(labels)) select.add(new Option(text,id));
      select.value=roles[i];
      row.dataset.role=roles[i];
      const skin=document.createElement('input'),material=document.createElement('select'),readout=document.createElement('small');
      skin.type='checkbox';
      skin.setAttribute('aria-label','Body · '+p.label);
      skin.onchange=()=>{
        roles[i]=row.dataset.role=skin.checked?'body':'ignore';
        pristine=false;
        choices[i]=layers[i]=reasons[i]=undefined;
        if(alternate) alternate.choices[i]=alternate.layers[i]=alternate.reasons[i]=undefined;
        select.value=roles[i];
        edit();filter();
      };
      readout.className='guideRole';
      material.setAttribute('aria-label','Preset for '+p.label);
      const listPresets=()=>{
        material.replaceChildren(new Option('Keep settings',''));
        for(const [k,[label]] of (garments[roles[i]]||[]).entries()) material.add(new Option(label,k));
        material.value=choices[i]??'';
      };
      listPresets();
      material.onchange=()=>{choices[i]=material.value;edit();};
      row.skin=skin;row.menu=select;row.material=material;row.readout=readout;
      skin.hidden=material.hidden=readout.hidden=true;
      select.onchange=()=>{
        roles[i]=row.dataset.role=select.value;
        pristine=false;
        choices[i]=layers[i]=reasons[i]=undefined;
        if(alternate) alternate.choices[i]=alternate.layers[i]=alternate.reasons[i]=undefined;listPresets();
        edit();
        filter();
      };
      const layer=document.createElement('select');
      layer.className='planLayer';
      layer.setAttribute('aria-label','Collision layer for '+p.label);
      layer.add(new Option('Exclude','0'));
      for(let level=1;level<=4;level++) layer.add(new Option('Layer '+level,level));
      const old=editor.regions.baseSurface?.parts.find(a=>a[0]===p.nodeIndex && a[1]===p.primitiveIndex && a[2]===roles[i]);
      layer.value=String(layers[i]??old?.[3]?.layer??1);
      layer.hidden=true;
      layer.onchange=()=>{layers[i]=+layer.value;reasons[i]='Layer selected';edit();};
      row.layer=layer;
      const review=document.createElement('span');
      review.className='planReview';
      review.append(readout,layer);
      review.hidden=step!==3;
      row.append(title,skin,select,material,review);
      row.index=i;
      row.stats=stats;
      row.term=p.label.toLowerCase();
      return row;
    }).sort((a,b)=>priority(roles[a.index])-priority(roles[b.index]) || a.index-b.index);
    list.append(...rows);
    list.scrollTop=0;
    edit();
    filter();
  }
  function summary(stats,current) {
    const missing=stats.requested-stats.total;
    const a=stats.audit;
    report.className=missing || a.weak || a.missing ? 'warn' : 'success';
    report.textContent=(current ? 'Current binding · ' : '') + count(stats.panels)+' fabric + '+
      count(stats.total-stats.panels)+' detail vertices linked. '+
      (stats.loose ? count(stats.loose)+' loose. Adjust the top pins after binding. ' : '')+
      (missing ? count(missing)+' unmatched. These keep their own motion. ' : '')+
      (a.changed ? count(a.changed)+' redirected by bone weights. ' : '')+
      (a.weak ? count(a.weak)+' weak matches. ' : '')+
      (a.missing ? count(a.missing)+' without weights used distance. ' : '')+
      (a.rejected ? count(a.rejected)+' rejected by weight check. ' : '')+
      (current ? 'Change roles, distance or binding to rebind.' : 'Applies to all clips. Only pins on linked fabric stay.');
    reportCounts(stats);
  }
  $('openSurface').onclick=()=>{
    if (!editor.rig || editor.busy || editor.baking) return;
    editor.presets.finishBlend();
    tools.stop();
    editor.view.finish();
    editor.setPlaying(false);
    rig=editor.rig;
    const l=editor.regions;
    step=0;choices=[];layers=[];reasons=[];suggested=false;pristine=true;defaults.checked=!l.surface;
    gap.value=l.surface?.gap ?? 20;
    binding.value=l.surface ? l.surface.binding || 'distance' : 'prefer';
    remove.hidden=!l.surface;
    fill(l.surfaceStats?.roles || suggestRoles(rig));
    if (l.surface) summary(l.surfaceStats,true);
    folds.bindingSummary();
    dialog.showModal();
  };
  search.oninput=only.onchange=filter;
  gap.oninput=binding.onchange=edit;
  $('surfaceSuggest').onclick=()=>{pristine=true;fill(suggestRoles(rig));};
  $('surfaceClear').onclick=()=>{pristine=false;fill(rig.parts.map(()=>'ignore'));};
  $('closeSurface').onclick=()=>dialog.close();
  dialog.oncancel=e=>{if (running) e.preventDefault();};
  dialog.onclose=()=>{
    if (dialog.open) return;
    alternate=null; proposal=null; rows=[]; roles=rig=null; list.replaceChildren();
  };
  button.onclick=async()=>{
    if (running || !rig || editor.rig!==rig) return;
    const prior=editor.regions.baseSurface;
    const styles=baseStyles();
    const contact=step===3 && defaults.checked ? guidedContact(rig,prior?.contact,recommend(rig,roles,styles)) :
      prior ? prior.contact : defaultContact;
    const opts=settingsFor(rig,roles,gap.valueAsNumber,prior?.strength ?? 100,prior?.enabled ?? true,
      contact,styles,binding.value);
    if(prior?.muted) opts.muted=true;
    running=true;
    dialog.setAttribute('aria-busy','true');
    report.className='';
    report.textContent='Finding nearby triangles in the rest pose…';
    dialog.querySelectorAll('button,select,input').forEach(el=>el.disabled=true);
    try {
      await new Promise(resolve=>setTimeout(resolve,24));
      if (!dialog.open || editor.rig!==rig) return;
      proposal=prepareSurface(rig,opts);
      summary(proposal.stats,false);
      only.checked=true;
      search.value='';
      filter();
      list.scrollTop=0;
      button.hidden=true;
      apply.hidden=false;
    } catch (e) {
      report.className='warn';
      report.textContent=e.message;
    } finally {
      running=false;
      dialog.removeAttribute('aria-busy');
      dialog.querySelectorAll('button,select,input').forEach(el=>el.disabled=false);
      updateSteps();
    }
  };
  function commit(next) {
    if (running || !rig || editor.rig!==rig) return;
    editor.regions.setSurface(next);
    editor.refreshCount();
    refresh();
    const driving=next && rig.parts.some((p,i)=>next.stats.roles[i]==='body' &&
      rig.strength.subarray(p.begin,p.begin+p.v).some(x=>x>.001));
    dialog.close();
    editor.notify(!next ? 'Clothing unbound. Body paint retained.' :
      next.stats.loose ? 'Bound loose fabric. Check Pins and free fabric in Clothing.' :
      !driving && next.settings.contact?.mode!=='correct' ? 'Bound. Paint a Body mesh or enable its region to see motion.' :
      'Follow Surface linked '+count(next.stats.total)+' vertices across all clips.');
  }
  apply.onclick=()=>{if (proposal) commit(proposal);};
  remove.onclick=()=>{
    if (window.confirm('Remove clothing links, pins and clothing overrides for this character? Body regions and paint will stay.')) commit(null);
  };
  return { render, connect:folds.connect, reportContacts,stop:tools.stop,snapshot:tools.snapshot,restore:tools.restore };
}

