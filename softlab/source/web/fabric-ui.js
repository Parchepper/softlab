import { clothDefaults, clothRanges, looseRole } from './surface.js';

const $=id=>document.getElementById(id);
const legends={
  sweeps:[['Crossed','#2aeee0'],['At limit','#ff562e'],['Pinned','#ffc541']],
  points:[['Close','#ffcc54'],['Inside','#ff524e'],['At limit','#cc85ff']],
  clearance:[['Inside','#ff593f'],['Close','#ffcb48'],['Clear','#44e49d'],['Far','#2793cb']],
  pins:[['Pinned','#4784ff'],['Free','#3fefad']]
};
const nameOf=role=>role[0].toUpperCase()+role.slice(1);
const fieldId=k=>'cloth'+nameOf(k);

export function fabricUI(editor,refresh) {
  const select=$('fabricPart'), override=$('partOverride'), gap=$('partGap');
  const display=$('contactDisplay'), map=$('contactMap'), only=$('fabricOnly');
  const readout=$('gapReadout');
  let previous=null;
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
  override.onchange=()=>{
    const s={...style()};
    if(override.checked) s.clearance=+$('contactGap').value;
    else delete s.clearance;
    commit(s);
  };
  gap.oninput=()=>commit({...style(),clearance:gap.valueAsNumber});
  $('clothReset').onclick=()=>{
    const role=editor.regions.surfaceStats.roles[+select.value];
    commit({...clothDefaults[role],clearance:style().clearance});
  };
  function visualization() {
    const stats=editor.regions.surfaceStats;
    if(!stats) return;
    const c=editor.regions.surface.contact,checking=!!c && c.mode!=='off';
    for(const option of display.options) {
      option.disabled=option.value==='pins' ? !editor.rig.e.ch_ptr(51) && !stats.loose : !checking ||
        (option.value==='sweeps' && !c.swept) || (option.value!=='points' && !editor.rig.e.ch_ptr(50));
    }
    if(display.selectedOptions[0]?.disabled) display.value=checking?'points':'pins';
    $('contactMapRow').hidden=(!stats.loose && !checking && !editor.pinTool && !editor.regions.pins) || !editor.rig.e.ch_ptr(43);
    $('mapSettings').hidden=$('contactLegend').hidden=!map.checked || $('contactMapRow').hidden;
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
    $('partClearance').hidden=c.mode==='off' || !editor.rig.e.ch_ptr(44);
    override.checked=s.clearance!==undefined;
    $('partGapRow').hidden=!override.checked;
    setSlider(gap,s.clearance ?? c.clearance,' mm');
    $('loosePanel').hidden=!loose;
    if(loose) {
      $('looseTitle').textContent=nameOf(role)+' motion';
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
  return {render,report};
}
