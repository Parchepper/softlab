// Keep onboarding separate from project state, simulation settings and undo.
const byId=id=>document.getElementById(id);
function make(tag,cls,label) {
  const el=document.createElement(tag);
  if(cls)el.className=cls;
  if(label!=null)el.textContent=label;
  return el;
}
export function importAdvice(message,filename) {
  const name=String(filename||'').toLowerCase();
  if(name.endsWith('.blend'))return 'In Blender, select your rig and use Send Selected Character in the SoftLab sidebar, or export a GLB.';
  if(name.endsWith('.gltf'))return 'Export as glTF Binary (.glb) so textures, skin and animation travel together.';
  if(name.endsWith('.fbx') || name.endsWith('.obj'))return 'Import this file into Blender first. Select the rig and export it as glTF Binary (.glb).';
  if(name.endsWith('.json'))return 'Open the matching GLB first, then choose Load setup in the sidebar.';
  if(/memory|allocation|180 MB/i.test(message))return 'Try a smaller copy with lower-resolution textures or fewer unused meshes.';
  if(name.endsWith('.softlab'))return 'Keep the original file. Try an earlier project or check Open for local recovery copies.';
  if(/draco|meshopt|compressed|unsupported extension/i.test(message))return 'Export a new GLB with mesh compression turned off.';
  if(name.endsWith('.glb') && /json|header|chunk|truncated|unexpected|invalid glb/i.test(message))
    return 'Check that the download finished. Export a fresh binary GLB with embedded resources.';
  return '';
}
export function bindQuickStart(editor) {
  const dialog=byId('rigHelp'), panel=byId('rigPanel');
  const top=dialog.firstElementChild, title=byId('rigHelpTitle');
  const shell=make('div','guideShell');
  dialog.prepend(shell);
  shell.append(top);
  const header=make('div','guideSwitcher');
  const quick=make('button','', 'Quick start'), library=make('button','', 'Search guide');
  quick.id='guideQuick';library.id='guideReference';
  for(const b of [quick,library])b.type='button';
  header.append(quick,library);
  shell.append(header);
  const search=make('input','guideSearch');
  search.type='search';search.id='guideSearch';
  search.placeholder='Search topics, tools and shortcuts';
  search.setAttribute('aria-label','Search the character guide');
  shell.append(search);
  const actions=make('section','guideActions');
  actions.id='quickActions';
  shell.after(actions);
  const topics=make('section','topicList');
  actions.after(topics);
  const empty=make('p','emptyGuide','No matching topics. Try “paint”, “cache” or “bake”.');
  topics.append(empty);
  const entries=[];
  let section;
  for(const child of [...dialog.children]) {
    if(child.tagName==='H3'||child.classList.contains('keys')) {
      const keys=child.tagName!=='H3';
      section=make('details','guideTopic');
      section.append(make('summary','',keys?'Keyboard shortcuts':child.textContent));
      if(keys)section.append(child);else child.remove();
      topics.append(section);
      entries.push(section);
    } else if(section)section.append(child);
  }
  const texts=entries.map(el=>Array.from(el.children,x=>x.textContent).join(' ').toLowerCase());
  const count=make('span','topicCount');
  count.setAttribute('role','status');header.append(count);
  function filter(){
    const terms=search.value.trim().toLowerCase().split(/\s+/).filter(Boolean);
    const matches=entries.filter((el,i)=>{
      el.hidden=!terms.every(word=>texts[i].includes(word));
      el.open=false;
      return !el.hidden;
    });
    empty.hidden=!!matches.length;
    if(terms.length && matches.length===1)matches[0].open=true;
    count.textContent=matches.length+(matches.length===1?' topic':' topics');
    dialog.scrollTop=0;
  }
  function tab(reference){
    quick.setAttribute('aria-pressed',String(!reference));
    library.setAttribute('aria-pressed',String(reference));
    topics.hidden=search.hidden=count.hidden=!reference;
    actions.hidden=reference;
    dialog.scrollTop=0;
    if(reference){ filter(); search.focus(); }
    else render();
  }
  search.oninput=filter;
  quick.onclick=()=>tab(false);
  library.onclick=()=>tab(true);
  function reveal(el){
    if(!el)return;
    el.scrollIntoView({block:'center',inline:'nearest'});
    el.focus({preventScroll:true});
    el.classList.add('guideFocus');
    setTimeout(()=>el.classList.remove('guideFocus'),1800);
  }
  function render(){
    const r=editor.rig, l=editor.regions;
    if(!r || !l)return;
    const enabled=byId('enableRig').checked;
    const count=l.items.filter(x=>x.enabled && x.count).length;
    const binding=l.surfaceStats, muted=l.surface?.muted;
    const ready=enabled && !!(count || (binding && !muted && (binding.loose || l.surface.contact?.mode==='correct' || l.surface.contact?.fabric?.mode==='correct')));
    const motion=byId('rigMotion'), selected=motion.value!=='rest';
    const summary=make('div','guideStats');
    const plural=(n,s)=>n+' '+s+(n===1?'':'s');
    summary.append(make('strong','',r.fileName),
      make('span','',[r.parts.length+(r.parts.length===1?' mesh':' meshes'),plural(r.clips.length,'clip'),
        r.bones.length?plural(r.bones.length,'bone'):'No skin'].join(' · ')));
    actions.replaceChildren(summary);
    function row(id,name,note,label,action,flag=false) {
      const line=make('div','guideStep');
      const mark=make('span','guideIndex',String(actions.childElementCount).padStart(2,'0'));
      const body=make('div');body.append(make('strong','',name),make('span','',note));
      const button=make('button','secondary',label);button.id=id;button.type='button';
      button.onclick=()=>{dialog.close();action();};
      line.classList.toggle('attention',flag);
      line.append(mark,body,button);actions.append(line);
    }
    const configure=()=>{
      editor.setPlaying(false);
      if(!enabled)return reveal(byId('enableRig'));
      if(!r.bones.length){byId('editWeights').click();reveal(byId('rigPart'));return;}
      byId('editPhysics').click();reveal(byId('physicsPreset'));
    };
    row('quickRegion',enabled?'Body motion':'All physics is off',
      !enabled?'Enable simulation to preview and bake.':count?plural(count,'active region')+'. Tune a preset or adjust the painted area.':
      r.bones.length?'Start with a body preset or paint weights by hand.':'Choose a mesh or paint a region on this static model.',
      !enabled?'Find switch':r.bones.length?'Presets':'Selection', configure,!ready);
    const inspect=byId('inspectFit');
    const canInspect=binding && !muted && enabled && inspect && !inspect.disabled;
    row('quickCloth',binding?'Clothing fit':'Clothing · optional',
      muted?'Clothing is muted for this animation.':binding?binding.total.toLocaleString()+' linked vertices. Pause on a difficult pose to inspect the fit.':
      'Review suggested roles and fabric settings before binding.',
      muted?'Find mute':canInspect?'Check pose':binding?'Edit binding':'Bind clothing',()=>{
        editor.setPlaying(false);
        if(muted)return reveal(byId('clothingMute'));
        if(canInspect){
          if(byId('surfaceControls').hidden)byId('clothingToggle').click();
          inspect.click();
        }else byId('openSurface').click();
      });
    row('quickCompare','Compare motion',
      !ready?'Set up active physics first.':selected?'Preview “'+motion.selectedOptions[0].text+'” with and without physics.':
      r.clips.length?'Play the first animation side by side.':'No imported clips. Try Test sway on both sides.',
      ready?'Compare':'Set up',()=>{
        if(!ready)return configure();
        if(!selected){ motion.value=r.clips.length?'clip-0':'sway';motion.dispatchEvent(new Event('change')); }
        if(!editor.comparison.active)byId('compareView').click();
        editor.setPlaying(true);
      });
    row('quickCache','Review a loop',selected?'Set a range in Cache, then build it once to replay in either direction.':'Choose an animation or Test sway to unlock the timeline.',
      selected?'Cache':'Motion',()=>{
        editor.setPlaying(false);
        if(!selected)return reveal(motion);
        byId('cacheMenu').open=true;
        requestAnimationFrame(()=>reveal(byId('buildLoop')));
      });
    row('quickBake','Bake animation',r.blenderLink?.online?'Send a clip to Blender or download a GLB.':'Use Single clip for one action or One GLB for Godot.',
      'Bake options',()=>byId('bakeGlb').click());
    const footer=make('div','guideFooter');
    const backup=make('button','plain','Local recovery');
    backup.onclick=()=>{dialog.close();reveal(byId('autoRecover'));};
    const save=make('button','secondary','Save project');
    save.onclick=()=>{dialog.close();byId('saveProject').click();};
    footer.append(backup,save);actions.append(footer);
  }
  // Opening from an existing Guide button, keyboard shortcut or benchmark
  // uses the same dialog. Build the summary only when it is requested.
  new MutationObserver(()=>{
    if(!dialog.open)return;
    title.textContent='Character guide';
    search.value='';
    tab(false);
    if(byId('support').open)byId('support').scrollIntoView({block:'nearest'});
  }).observe(dialog,{attributes:true,attributeFilter:['open']});
  const label=make('label','offerGuide');
  const auto=make('input'); auto.type='checkbox';auto.id='showQuickStart';
  label.append(auto,document.createTextNode('Show quick start after opening'));
  byId('sampleChoices').after(label);
  byId('importBox').addEventListener('close',()=>{
    if(auto.checked && editor.rig && !document.querySelector('dialog[open]') && pending===editor.rig)dialog.showModal();
    pending=null;
    auto.checked=false;
  });
  let pending=null;
  return {loaded(r){pending=r;}};
}
