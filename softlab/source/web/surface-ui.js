import { prepareSurface, settingsFor, suggestRoles } from './surface.js';

const $ = id => document.getElementById(id);
const count = n => n.toLocaleString('en-US');
const labels = { ignore: 'Ignore', body: 'Body', garment: 'Garment', detail: 'Detail' };

export function bindClothing(editor) {
  const dialog = $('surfaceDialog'), list = $('surfaceList'), search = $('surfaceSearch');
  const gap = $('surfaceGap'), only = $('surfaceOnly'), report = $('surfaceReport');
  const button = $('bindSurface'), apply = $('applySurface'), remove = $('removeSurface');
  const slider = $('surfaceStrength'), toggle = $('surfaceEnabled');
  let rig, roles, rows = [], proposal = null, running = false;
  function render() {
    const { surface: opts, surfaceStats: stats } = editor.regions;
    $('openSurface').textContent = opts ? 'Edit binding' : 'Bind clothing';
    $('surfaceControls').hidden = !opts;
    if (!opts) return;
    toggle.checked = opts.enabled;
    slider.disabled = !opts.enabled;
    slider.value = opts.strength;
    $('surfaceValue').value = opts.strength + '%';
    slider.style.setProperty('--fill', opts.strength + '%');
    const skipped = stats.requested-stats.total;
    $('surfaceCount').textContent = count(stats.total) + ' linked' +
      (skipped ? ' · ' + count(skipped) + ' unmatched' : '') + ' · All clips';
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
      const assigned=stats && (role==='garment' || role==='detail');
      row.stats.textContent = assigned ? count(stats.matched[i])+' / '+count(v)+' linked' : count(v)+' vertices';
      row.classList.toggle('missed', assigned && stats.matched[i]<v);
    }
  }
  function edit() {
    proposal=null;
    button.hidden=false;
    apply.hidden=true;
    const totals=['body','garment','detail'].map(k=>roles.filter(x=>x===k).length);
    $('surfaceSelection').textContent=totals.map((n,i)=>['Body','Garment','Detail'][i]+' '+n).join('  ·  ');
    const valid=gap.valueAsNumber>=1 && gap.valueAsNumber<=250 && Number.isInteger(gap.valueAsNumber);
    button.disabled=!valid || !totals[0] || !totals[1];
    report.className='';
    report.textContent=!valid ? 'Choose a whole number from 1 to 250 mm.' :
      rig.parts.length<2 ? 'This model has one mesh part. Export the body and fitted fabric as separate meshes or material primitives.' :
      button.disabled ? 'Assign at least one Body and one Garment. Each mesh part has one role.' :
      'Auto bind checks the rest pose across the whole character. Your current setup stays unchanged until you apply.';
    reportCounts(null);
  }
  function fill(next) {
    roles=next.slice();
    list.replaceChildren();
    search.value='';
    only.checked=false;
    const order={body:0, garment:1, detail:2, ignore:3};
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
      (missing ? count(missing)+' unmatched. These keep their own motion. ' : '')+
      (current ? 'Change roles or distance to rebind.' : 'Apply to all clips. Paint is preserved.');
    reportCounts(stats);
  }
  $('openSurface').onclick=()=>{
    if (!editor.rig || editor.busy || editor.baking) return;
    editor.presets.finishBlend();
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
    const opts=settingsFor(rig,roles,gap.valueAsNumber,editor.regions.surface?.strength ?? 100);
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
    refresh();
    const driving=next && rig.parts.some((p,i)=>next.stats.roles[i]==='body' &&
      rig.strength.subarray(p.begin,p.begin+p.v).some(x=>x>.001));
    dialog.close();
    editor.notify(!next ? 'Clothing unbound. All paint retained.' :
      !driving ? 'Bound. Paint a Body mesh or enable its region to see motion.' :
      'Follow Surface linked '+count(next.stats.total)+' vertices across all clips.');
  }
  apply.onclick=()=>{if (proposal) commit(proposal);};
  remove.onclick=()=>{
    if (window.confirm('Remove clothing links for this character? Your regions and paint will stay.')) commit(null);
  };
  return { render };
}

