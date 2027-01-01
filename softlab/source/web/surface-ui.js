import { prepareSurface, settingsFor, suggestRoles, defaultContact, contactReport } from './surface.js';
import { fabricUI } from './fabric-ui.js';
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
  const status=$('contactStatus'), note=$('contactNote');
  const fabric=fabricUI(editor,refresh);
  const tools=clothingTools(editor,refresh);
  let lastPaint=-Infinity;
  function reportContacts(now=Infinity) {
    const c=editor.regions?.surface?.contact;
    if (!c || c.mode==='off' || !editor.rig || editor.regions.surface.muted) return;
    if (editor.playing && now-lastPaint<100) return;
    lastPaint=Number.isFinite(now) ? now : -Infinity;
    fabric.report(c);
    if (!$('enableRig').checked) {
      status.textContent='Turn on All physics to check clothing.';
      note.textContent='';
      return;
    }
    const q=contactReport(editor.rig), auto=c.mode==='correct';
    status.textContent=count(q.inside)+' inside · '+count(q.near)+' below clearance';
    const notes=[];
    if (auto) notes.push(count(q.moved)+' vertices pushed · '+q.push.toFixed(1)+' mm peak');
    else notes.push(q.inside ? 'Deepest contact '+q.depth.toFixed(1)+' mm' : 'Checking only · Fabric unchanged');
    if (q.capped) notes.push(count(q.capped)+' at limit');
    if (q.invalid) notes.push(count(q.invalid)+' checks skipped');
    note.textContent=notes.join(' · ');
    note.classList.toggle('warning',!!(q.capped || q.invalid || (!auto && q.inside)));
  }
  let rig, roles, rows = [], proposal = null, running = false;
  function render() {
    const { surface: opts, surfaceStats: stats } = editor.regions;
    $('openSurface').textContent = opts ? 'Edit binding' : 'Bind clothing';
    $('surfaceControls').hidden = !opts;
    if (!opts) return tools.render(editor.regions);
    toggle.checked = opts.enabled;
    slider.disabled = !opts.enabled;
    slider.value = opts.strength;
    $('surfaceValue').value = opts.strength + '%';
    slider.style.setProperty('--fill', opts.strength + '%');
    const skipped = stats.requested-stats.total;
    $('surfaceCount').textContent = count(stats.total) + ' linked' +
      (skipped ? ' · ' + count(skipped) + ' unmatched' : '') + ' · Shared binding';
    const c=opts.contact || {...defaultContact,mode:'off'};
    mode.value=c.mode;
    fabric.render(stats,c);
    tools.render(editor.regions);
    $('contactPanel').hidden=c.mode==='off';
    $('contactLimitRow').hidden=c.mode!=='correct';
    for (const [field,value] of [[margin,c.clearance],[cap,c.limit]]) {
      field.value=value;
      field.style.setProperty('--fill',((value-Number(field.min))/(Number(field.max)-Number(field.min))*100)+'%');
      $(field.id+'Value').value=value+' mm';
    }
    reportContacts();
  }
  function refresh() {
    if (!$('enableRig').checked) editor.rig.e.ch_follow();
    editor.view.dirty = true;
    render();
  }
  toggle.onchange = slider.oninput = () => {
    if (!editor.regions.surface || editor.busy || editor.baking) return;
    editor.regions.tuneSurface(toggle.checked, Number(slider.value));
    refresh();
  };
  mode.onchange=margin.oninput=cap.oninput=()=>{
    if (!editor.regions?.surface || editor.busy || editor.baking) return;
    editor.regions.tuneContact({mode:mode.value,clearance:margin.valueAsNumber,limit:cap.valueAsNumber});
    refresh();
  };
  function filter() {
    const query = search.value.toLowerCase().trim();
    let shown = 0;
    for (const row of rows) {
      row.hidden = (only.checked && roles[row.index] === 'ignore') || !row.term.includes(query);
      if (!row.hidden) shown++;
    }
    list.classList.toggle('empty', !shown);
  }
  function reportCounts(stats) {
    for (const row of rows) {
      const i=row.index, role=roles[i], v=rig.parts[i].v;
      const assigned=stats && role!=='ignore' && role!=='body';
      row.stats.textContent = assigned ? count(stats.matched[i])+' / '+count(v)+' linked' : count(v)+' vertices';
      row.classList.toggle('missed', assigned && stats.matched[i]<v);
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
    report.textContent=!valid ? 'Choose a whole number from 1 to 250 mm.' :
      rig.parts.length<2 ? 'This model has one mesh part. Export the body and fabric as separate meshes or material primitives.' :
      button.disabled ? 'Assign Body and a separate fitted or loose fabric part.' :
      'Auto bind checks the rest pose across the whole character. Your current setup stays unchanged until you apply.';
    reportCounts(null);
  }
  function fill(next) {
    roles=next.slice();
    list.replaceChildren();
    search.value='';
    only.checked=false;
    const order={body:0, garment:1, skirt:1, dress:1, cape:1, detail:2, ignore:3};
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
      select.onchange=()=>{
        roles[i]=row.dataset.role=select.value;
        edit();
        filter();
      };
      row.append(title,select);
      row.index=i;
      row.stats=stats;
      row.term=p.label.toLowerCase();
      return row;
    }).sort((a,b)=>order[roles[a.index]]-order[roles[b.index]]);
    list.append(...rows);
    list.scrollTop=0;
    edit();
    filter();
  }
  function summary(stats,current) {
    const missing=stats.requested-stats.total;
    report.className=missing ? 'warn' : 'success';
    report.textContent=(current ? 'Current binding · ' : '') + count(stats.panels)+' fabric + '+
      count(stats.total-stats.panels)+' detail vertices linked. '+
      (stats.loose ? count(stats.loose)+' loose. Adjust the top pins after binding. ' : '')+
      (missing ? count(missing)+' unmatched. These keep their own motion. ' : '')+
      (current ? 'Change roles or distance to rebind.' : 'Applies to all clips. Only pins on linked fabric stay.');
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
    gap.value=l.surface?.gap ?? 20;
    remove.hidden=!l.surface;
    fill(l.surfaceStats?.roles || suggestRoles(rig));
    if (l.surface) summary(l.surfaceStats,true);
    dialog.showModal();
  };
  search.oninput=only.onchange=filter;
  gap.oninput=edit;
  $('surfaceSuggest').onclick=()=>fill(suggestRoles(rig));
  $('surfaceClear').onclick=()=>fill(rig.parts.map(()=>'ignore'));
  $('closeSurface').onclick=()=>dialog.close();
  dialog.oncancel=e=>{if (running) e.preventDefault();};
  dialog.onclose=()=>{
    if (dialog.open) return;
    proposal=null; rows=[]; roles=rig=null; list.replaceChildren();
  };
  button.onclick=async()=>{
    if (running || !rig || editor.rig!==rig) return;
    const prior=editor.regions.baseSurface;
    const opts=settingsFor(rig,roles,gap.valueAsNumber,prior?.strength ?? 100,prior?.enabled ?? true,
      prior ? prior.contact : defaultContact,roles.map((role,i)=>{
        const p=rig.parts[i];
        return prior?.parts.find(a=>a[0]===p.nodeIndex && a[1]===p.primitiveIndex && a[2]===role)?.[3];
      }));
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
  return { render, reportContacts,stop:tools.stop,snapshot:tools.snapshot,restore:tools.restore };
}

