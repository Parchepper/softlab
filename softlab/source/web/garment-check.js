import {checkPose,remedies} from './garment-advice.js';
import {storeClothing} from './clothing-profiles.js';

const $=id=>document.getElementById(id);
const count=n=>n.toLocaleString('en-US');
function element(tag,text,kind='') {
  const el=document.createElement(tag);
  if(text) el.textContent=text;
  if(kind) el.className=kind;
  return el;
}
function button(text,fn,kind='secondary') {
  const btn=element('button',text,kind);
  btn.type='button';
  btn.onclick=fn;
  return btn;
}

// A deliberate snapshot rather than another contact query on every repaint.
// The triangle audit reads the full mesh, including hidden panels.
export function bindFitCheck(editor,tools,refresh) {
  const dialog=element('dialog');
  dialog.id='fitCheckDialog';
  dialog.setAttribute('aria-labelledby','fitCheckTitle');
  const header=element('div','','row');
  const title=element('h2','Clothing check');
  title.id='fitCheckTitle';
  const close=button('Close',()=>dialog.close(),'plain');
  header.append(title,close);
  const body=element('div');
  dialog.append(header,body);
  $('surfaceDialog').after(dialog);
  const open=button('Check this pose',inspect);
  open.id='inspectFit';
  open.setAttribute('aria-haspopup','dialog');
  open.setAttribute('aria-controls',dialog.id);
  const revert=button('Undo fix',undo,'plain');
  revert.id='undoFitFix';
  revert.hidden=true;
  const bar=element('div','','checkBar');
  bar.append(open,revert);
  $('bindingWarning').after(bar);
  const active=()=>editor.rig && !editor.busy && !editor.baking && !!editor.regions?.surface;
  let recent;
  function sync() {
    if(recent && (editor.regions?.surface!==recent.after || editor.rig?.motion!==recent.motion)) recent=null;
    revert.hidden=!recent;
  }
  function finish(message) {
    editor.playback.resume();
    editor.refreshCount();
    refresh();
    editor.notify(message);
  }
  function stop() {
    editor.presets.finishBlend();
    tools.stop();
    editor.view.finish();
    editor.setPlaying(false);
  }
  function undo() {
    if(!active()) return;
    sync();
    if(!recent) return;
    stop();
    // Restore the exact previous recipe, including older setups that never
    // stored a contact object. A later user edit invalidates this undo.
    const l=editor.regions;
    l.surface=recent.before;
    recent=null;
    storeClothing(l);
    finish('Previous collision settings restored.');
  }
  function inspect() {
    if(!active()) return;
    stop();
    if(editor.playback.target!=null) return editor.notify('Wait for the seek to finish, then check this pose.');
    const r=editor.rig,l=editor.regions,s=l.surface;
    const current=()=>active() && editor.regions===l && l.surface===s;
    body.replaceChildren();
    const add=(text,kind='')=>body.append(element('p',text,kind));
    const show=()=>{dialog.showModal();dialog.scrollTop=0;};
    add(($('rigMotion').selectedOptions[0]?.textContent || 'Motion')+' · '+editor.time.toFixed(3)+' s · '+$('clothingScope').textContent,'checkScope');
    if(s.muted || !$('enableRig').checked) {
      add(s.muted?'Clothing is muted. Unmute it to check this pose.':'Turn on All physics before checking this pose.');
      return show();
    }
    let report;
    try { report=checkPose(r); }
    catch(error) { editor.notify('Could not inspect this pose. '+error.message);return; }
    const {rows,pairs,body:checking,c,fabric:f,contact:q,sweep}=report;
    const sum=k=>rows.reduce((n,x)=>n+x[k],0);
    const first=rows.find(x=>x.crossing);
    const line=element('div','','checkHeadline');
    line.append(element('strong',checking?(pairs<0?'No full faces checked':count(pairs)+' body crossing '+(pairs===1?'pair':'pairs')):'Body checks off',
      pairs>0?'attention':''));
    if(checking && r.e.ch_ptr(44)) line.append(element('span',count(sum('inside'))+' inside · '+count(sum('near'))+' below target'));
    body.append(line);
    if(pairs>0) add('First crossing on '+(first?.label || 'a linked panel')+'. Inspect seams and the rest fit, especially around pinned edges.');
    if(q?.invalid) add(count(q.invalid)+' checks skipped. Inspect collapsed faces or sharp folds before rebinding.','attention');
    if(sum('fixed')) add(count(sum('fixed'))+' fully painted pins below target. Soften these pins locally before increasing push.','attention');
    if(sweep?.pinned || sweep?.capped) add('Sweeps found '+count(sweep.pinned)+' pinned and '+count(sweep.capped)+' limited contacts in the last 50 ms.');
    if(f) {
      if(!f.faces) add('No linked faces tested for fabric contact. Review excluded layers and links.','attention');
      else add('Fabric vertices · '+count(f.self)+' in folds · '+count(f.between)+' between pieces · '+count(f.danger)+' tight');
      if(f.blocked || f.capped || f.guarded)
        add(count(f.blocked)+' blocked · '+count(f.capped)+' at limit · '+count(f.guarded)+' limited by body clearance. Check pins and layer order.','attention');
      if(f.danger) add('Tight areas have less than 40% of the requested gap. Inspect the fabric map.','attention');
      if(f.refineSkipped) add('Refinement unavailable. Reduce panel count or geometry.','attention');
    }
    if(l.surfaceStats.requested>l.surfaceStats.total) {
      const a=l.surfaceStats.audit;
      add(count(l.surfaceStats.requested-l.surfaceStats.total)+' unmatched vertices including trim. '+
        (a?.rejected?'Check shared weights or try Prefer matching bones.':'Inspect search distance and body selection.'),'attention');
      body.append(button('Review binding',()=>{dialog.close();$('openSurface').click();}));
    }
    function map(label,channel,row) {
      if($('contactMapRow').hidden || !$('contactDisplay').querySelector('option[value="'+channel+'"]:enabled')) return null;
      const btn=button(label,()=>{
        if(!current()) return dialog.close();
        dialog.close();
        if(row) $('fabricPart').value=String(row.i);
        $('contactDisplay').value=channel;
        $('contactMap').checked=true;
        $('fabricOnly').checked=!!row;
        $('mapPanel').open=true;
        refresh();
        if(row && !r.isVisible(row.i)) editor.notify('This piece is hidden. Show it in Meshes to see the map.');
      });
      btn.dataset.map=channel;
      return btn;
    }
    const maps=element('div','','checkMaps');
    for(const [label,channel] of [['Body crossings','crossings'],['Fabric contacts','fabric'],['Sweeps','sweeps'],['Pins','pins']]){
      const btn=map(label,channel);
      if(btn) maps.append(btn);
    }
    body.append(maps);
    const options=remedies(report,r.e.ch_fabric_available(),r.e.ch_sweep_available());
    if(options.length) {
      body.append(element('h3','Suggested adjustments'));
      add($('clothingOverride').checked?'Changes apply to this clip only.':'Changes apply to character defaults. Enable a clothing override first to isolate this clip.');
      for(const option of options) {
        const entry=element('div','','checkFix');
        const action=button(option.label,()=>{
          if(!current()) return dialog.close();
          try {
            l.tuneContact(option.value);
            recent={before:s,after:l.surface,motion:r.motion};
            dialog.close();
            finish('Collision settings updated. Check the pose again or choose Undo fix.');
          } catch(error){ add(error.message,'attention'); }
        });
        entry.append(element('span',option.reason),action);
        body.append(entry);
      }
    }
    body.append(element('h3','Fabric parts · '+rows.length));
    add('This pose only. Crossings test fully linked triangles. A short gap alone does not prove clipping. Check baked clothing for keys and midpoints.');
    const list=element('div','','checkRows');
    for(const row of rows) {
      const entry=element('div','','checkPart');
      const info=element('div');
      info.append(element('strong',row.label));
      const facts=[row.layer?'Layer '+row.layer:'Excluded from fabric checks'];
      if(row.missing) facts.push(count(row.missing)+' unlinked');
      if(row.crossing) facts.push('First crossing');
      if(checking && row.matched) {
        facts.push(Number.isFinite(row.gap)?'Min '+row.gap.toFixed(2)+' mm / '+row.target+' mm target':'No gap sample');
        if(row.inside) facts.push(count(row.inside)+' inside');
        if(row.near) facts.push(count(row.near)+' below target');
        if(row.fixed) facts.push(count(row.fixed)+' fixed');
      }
      if(!r.isVisible(row.i)) facts.push('Hidden');
      info.append(element('span',facts.join(' · '),row.inside || row.crossing || row.missing?'attention':''));
      entry.append(info);
      if(row.matched) {
        const btn=row.crossing && map('Crossings','crossings',row) || row.fixed && map('Pins','pins',row) ||
          map('Clearance',c.mode==='correct'?'after':'before',row) || map('Fabric','fabric',row);
        if(btn) entry.append(btn);
      }
      list.append(entry);
    }
    body.append(list);
    show();
  }
  return {refresh:sync};
}
