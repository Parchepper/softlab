import { clipId } from './overrides.js';
import { pinField, undoPins } from './clothing-profiles.js';
const $=id=>document.getElementById(id);

export function clothingTools(editor,refresh) {
  const scope=$('clothingScope'),active=$('clothingOverride'),source=$('clothingSource');
  const copy=$('copyClothing'),reset=$('resetClothing'),mute=$('clothingMute');
  const part=$('fabricPart'),map=$('contactMap'),display=$('contactDisplay'),only=$('fabricOnly');
  const label=()=>$('rigMotion').selectedOptions[0]?.textContent || 'Animation';
  const busy=()=>!editor.rig || editor.busy || editor.baking;
  let prev=null,prevMotion,revision,visual;
  function buttons(tool) {
    for(const [name,kind] of [['pinBrush','pin'],['pinErase','unpin'],['pinDone','']])
      $(name).setAttribute('aria-pressed',String(tool===kind));
  }
  function stop() {
    if(!editor.pinTool) return;
    editor.view.finish();
    editor.pinTool='';
    buttons('');
    editor.view.cursor.hidden=true;
    if(visual) {
      map.checked=visual.map;
      display.value=visual.display;
      only.checked=visual.only;
      visual=null;
    }
    if(editor.rig && editor.regions?.surface) {
      editor.updateHint();
      map.onchange();
    }
    editor.view.dirty=true;
  }
  function choose(tool) {
    if(busy() || !editor.regions.surface || editor.regions.surface.muted) return;
    if(!$('enableRig').checked) return editor.notify('Turn on All physics to paint clothing pins.');
    if(!editor.rig.isVisible(+part.value)) return editor.notify('Show this fabric in Meshes before painting its pins.');
    editor.view.finish();
    editor.setPlaying(false);
    if(!editor.pinTool) visual=snapshot();
    editor.pinTool=tool;
    editor.view.cursor.hidden=true;
    buttons(tool);
    only.checked=map.checked=true;
    display.value='pins';
    editor.updateHint();
    map.onchange();
  }
  $('pinBrush').onclick=()=>choose('pin');
  $('pinErase').onclick=()=>choose('unpin');
  $('pinDone').onclick=stop;
  $('pinPanel').ontoggle=()=>{if(!$('pinPanel').open) stop();};
  for(const id of ['pinSize','pinPower','pinFalloff']) {
    const el=$(id);
    el.oninput=()=>{
      $(id+'Value').value=el.value+(id==='pinSize'?' px':'%');
      el.style.setProperty('--fill',(el.value-el.min)/(el.max-el.min)*100+'%');
    };
    el.oninput();
  }
  function modify(fn,keepTool=false) {
    if(busy() || !editor.regions.surface) return;
    if(!keepTool) stop();
    editor.view.finish();
    editor.setPlaying(false);
    try {
      fn(editor.regions);
      editor.playback.resume();
      editor.refreshCount();
    } catch(e) {editor.notify(e.message);}
    refresh();
  }
  $('undoPins').onclick=()=>modify(l=>undoPins(l,+part.value),true);
  $('redoPins').onclick=()=>modify(l=>undoPins(l,+part.value,false,true),true);
  $('clearPins').onclick=()=>modify(l=>undoPins(l,+part.value,true),true);
  source.onchange=()=>{copy.disabled=!source.value;};
  active.onchange=()=>modify(l=>l.overrideClothing(active.checked?'on':'off'));
  reset.onclick=()=>{
    if(window.confirm('Remove the clothing override for '+label()+'? Shared pins and body settings will stay.'))
      modify(l=>l.overrideClothing('reset'));
  };
  copy.onclick=()=>{
    if(!source.value || (!reset.disabled && !window.confirm('Replace the clothing settings for '+label()+'?'))) return;
    modify(l=>l.overrideClothing('copy',source.value));
  };
  mute.onchange=()=>modify(l=>l.muteClothing(mute.checked));
  function render(l) {
    const r=editor.rig;
    if(prev!==l || prevMotion!==r.motion || !l.surface || l.surface.muted) stop();
    if(!l.surface) {prev=null;return;}
    const id=clipId(r),entry=l.garments.get(id);
    active.checked=!!entry?.enabled;
    $('clothingOptions').hidden=!id;
    const text=active.checked ? 'Override · '+label() : entry?'Override paused':'Character defaults';
    scope.textContent=scope.title=text;
    scope.classList.toggle('custom',active.checked);
    mute.checked=$('garmentMotion').hidden=!!l.surface.muted;
    if(id && (prev!==l || prevMotion!==r.motion || revision!==l.garments.size)) {
      source.replaceChildren(new Option('Copy clothing from…',''));
      for(const option of $('rigMotion').options) {
        const key=clipId(r,option.value);
        if(key && key!==id) source.add(new Option(option.textContent,option.value));
      }
      source.onchange();
      source.hidden=copy.hidden=source.options.length===1;
    }
    reset.disabled=!entry;
    $('copyClothingRow').hidden=source.hidden && !entry;
    prev=l;prevMotion=r.motion;revision=l.garments.size;
    const i=+part.value,p=r.parts[i];
    $('pinPanel').hidden=!pinField(r);
    let count=0;
    if(l.pins && p) for(let k=p.begin;k<p.begin+p.v;k++) if(l.pins[k]>0) ++count;
    $('pinCount').textContent=count.toLocaleString('en-US')+' painted';
    $('undoPins').disabled=!l.pinUndo.some(row=>row.index===i);
    $('redoPins').disabled=!l.pinRedo.some(row=>row.index===i);
    $('clearPins').disabled=!count;
    $('pinWarning').textContent='';
  }
  function snapshot() {
    return {part:+part.value,...(visual ? {map:visual.map,display:visual.display,only:visual.only} :
      {map:map.checked,display:display.value,only:only.checked})};
  }
  function restore(v) {
    stop();
    if(!editor.regions?.surface) return;
    if(v) part.value=String(v.part);
    map.checked=!!v?.map;
    only.checked=!!v?.only;
    display.value=v?.display || 'points';
    refresh();
  }
  return {render,stop,snapshot,restore};
}
