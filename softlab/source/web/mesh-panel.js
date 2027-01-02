import { icon } from './icons.js';

const $ = id => document.getElementById(id);
function pressed(node,value) { node.setAttribute('aria-pressed',String(value)); }
function label(node,text) {
  node.title = text;
  node.setAttribute('aria-label',text);
}
function itemButton(action,glyph) {
  const el = document.createElement('button');
  el.type = 'button';
  el.dataset.action = action;
  if (glyph) el.innerHTML = icon(glyph);
  return el;
}

export function bindMeshPanel(editor) {
  const drawer=$('meshDrawer'), open=$('meshToggle'), group=$('outfitToggle');
  const list=$('meshRows'), search=$('meshSearch'), filter=$('meshFilter');
  const select=$('rigPart'), solo=$('soloPart');
  let rig, rows=[], previousRoles;
  const state = () => rig.visibility;
  const active = () => select.value.startsWith('mesh:') ? Number(select.value.slice(5)) : -1;

  function renderRows() {
    if (!rig || drawer.hidden) return;
    const term=search.value.trim().toLowerCase();
    const chosen=active(), vis=state();
    let count=0;
    for (const [index,row] of rows.entries()) {
      const {node,eye,name,member,only,match}=row;
      const visible=rig.isVisible(index), belongs=vis.outfit[index];
      const matches=filter.value==='all' || (filter.value==='hidden' && !visible) ||
        (filter.value==='outfit' && belongs) || (filter.value==='other' && !belongs);
      node.hidden=!matches || !match.includes(term);
      if (node.hidden) continue;
      ++count;
      const caption=rig.parts[index].label;
      const focused=rig.soloIndex===index;
      node.classList.toggle('current',index===chosen);
      node.classList.toggle('concealed',!visible);
      pressed(name,index===chosen);
      pressed(eye,visible);
      const glyph=visible?'eye':'eyeOff';
      if (eye.dataset.glyph!==glyph) {
        eye.innerHTML=icon(glyph);
        eye.dataset.glyph=glyph;
      }
      label(eye,(visible?'Hide ':'Show ')+caption);
      pressed(member,belongs);
      label(member,(belongs?'Remove from outfit · ':'Add to outfit · ')+caption);
      pressed(only,focused);
      label(only,(focused?'Leave Solo · ':'Solo · ')+caption);
    }
    $('meshEmpty').hidden=!!count;
  }
  function expand(show) {
    open.setAttribute('aria-expanded',String(show));
    drawer.hidden=!show;
    if (show) renderRows();
  }
  function attach(r) {
    rig=r;
    previousRoles=editor.regions.surfaceStats?.roles;
    state().refresh(previousRoles);
    search.value='';
    filter.value='all';
    expand(false);
    list.replaceChildren();
    rows=[];
  }
  function populate() {
    if (rows.length || !rig) return;
    rows=rig.parts.map((p,i)=>{
      const node=document.createElement('div');
      node.className='meshItem';
      node.dataset.index=i;
      const eye=itemButton('eye'),name=itemButton('name');
      const member=itemButton('member','shirt'),only=itemButton('only','focus');
      name.textContent=p.label;
      name.title=p.label+' · '+p.v.toLocaleString()+' vertices';
      node.append(eye,name,member,only);
      return {node,eye,name,member,only,match:(p.label+' '+(p.nodeName || '')).toLowerCase()};
    });
    const fragment=document.createDocumentFragment();
    for (const row of rows) fragment.append(row.node);
    list.append(fragment);
  }
  function render() {
    if (!rig) return;
    const v=state(), count=rig.parts.length, hidden=count-rig.visibleCount;
    $('meshCount').textContent=rig.visibleCount+' / '+count;
    open.title=rig.visibleCount+' of '+count+' meshes visible. Select, hide or isolate parts.';
    $('meshGroupLabel').textContent=v.hideOutfit?'Show outfit':'Hide outfit';
    group.title=(v.hideOutfit?'Restore':'Hide')+' clothing and accessories together · '+v.count+' meshes';
    pressed(group,v.hideOutfit);
    $('meshRestore').hidden=!hidden && !v.hideOutfit && rig.soloIndex<0;
    $('meshGroupReset').disabled=!v.include.size && !v.exclude.size;
    $('meshGroupCount').textContent=v.count+' in outfit';
    const index=active();
    for (const id of ['replacePart','addPart','removePart']) {
      $(id).disabled=index>=0 && !rig.isVisible(index);
    }
    if (!drawer.hidden) { populate(); renderRows(); }
  }
  function refreshRoles(roles) {
    if (!rig || rig!==editor.rig || roles===previousRoles) return;
    previousRoles=roles;
    state().refresh(roles);
    editor.solo();
  }
  function apply(exitSolo=true) {
    editor.view.finish();
    if (exitSolo) solo.checked=false;
    editor.solo();
    if (editor.pinTool && !rig.isVisible(+$('fabricPart').value)) editor.clothing.stop();
    editor.projects.edited();
  }
  function pick(i,fromList=false) {
    select.value='mesh:'+i;
    apply(false);
    if (!fromList && !drawer.hidden) {
      if (rows[i].node.hidden) {
        search.value='';filter.value='all';renderRows();
      }
      rows[i].node.scrollIntoView({block:'nearest'});
    }
  }
  function hide(i) {
    if (i<0 || !rig.isVisible(i)) return editor.notify('Alt-click a visible mesh to select it first.');
    if (!state().visible(i)) return apply(); // Solo on a previously hidden mesh.
    if (!state().setVisible(i,false)) return editor.notify('Keep one mesh visible. Show another mesh first.');
    apply();
  }
  function showAll() {
    state().showAll();
    apply();
  }
  open.onclick=()=>{populate();expand(drawer.hidden);};
  group.onclick=()=>{
    const v=state();
    if (!v.setGroup(!v.hideOutfit)) {
      populate();expand(true);
      editor.notify(!v.count?'Use the shirt icons to mark clothing and accessories.':
        'Keep a body mesh visible. Show it or remove it from the outfit first.');
      return;
    }
    apply();
  };
  $('meshRestore').onclick=showAll;
  $('meshGroupReset').onclick=()=>{state().resetGrouping();apply(false);};
  filter.onchange=search.oninput=()=>{renderRows();list.scrollTop=0;};
  // Keep typing in search independent of viewport hotkeys.
  search.onkeydown=e=>{
    if (e.key==='Escape' && !search.value) {
      expand(false);
      open.focus();
    }
  };
  list.onclick=e=>{
    const btn=e.target.closest('button[data-action]');
    if (!btn) return;
    const i=Number(btn.parentElement.dataset.index);
    switch (btn.dataset.action) {
      case 'name': pick(i,true);break;
      case 'eye':
        if (rig.isVisible(i)) hide(i);
        else {state().setVisible(i,true);apply();}
        break;
      case 'member':
        state().setMember(i,!state().outfit[i]);
        apply(false);
        break;
      case 'only':
        select.value='mesh:'+i;
        solo.checked=rig.soloIndex!==i;
        apply(false);
        break;
    }
  };
  return {attach,render,refreshRoles,pick,hide,hideSelected:()=>hide(active()),showAll};
}
