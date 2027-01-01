import {bindMeasurement,bindCleanup} from './measure.js';
import pkg from '../package.json' with { type: 'json' };

// Allowlist every output, even error values. Never copy raw exceptions,
// model data, names, paths, URLs, connection credentials or browser metadata.
const number = x => Number.isFinite(x) && x >= 0 ? Math.round(x * 10) / 10 : 0;
// Draw-to-draw intervals include scheduling and display pacing. CPU work
// and renderer submission are measured separately by the editor.
export class FrameWindow {
  constructor() { this.samples=new Float64Array(300);this.reset(); }
  reset() { this.last=null;this.total=0; }
  draw(now,panes,width,height) {
    if(panes!==this.panes || width!==this.w || height!==this.h) {
      this.reset();
      this.panes=panes;this.w=width;this.h=height;
    }
    if(this.last!==null && now>this.last) this.samples[this.total++%this.samples.length]=now-this.last;
    this.last=now;
  }
  summary() {
    const n=Math.min(this.total,this.samples.length);
    if(!n) return null;
    const sorted=this.samples.slice(0,n).sort();
    return {median:(sorted[(n-1)>>1]+sorted[n>>1])/2,p95:sorted[Math.ceil(n*.95)-1],samples:n,width:this.w,height:this.h};
  }
}
export function report(editor) {
  const { rig, view, timing, lastError } = editor;
  return [
    'SoftLab ' + pkg.version,
    (view.gpu ? 'WebGL 2' : 'Software') + ' · ' + (editor.comparison.active ? 2 : 1) + ' viewport(s)',
    number(rig.n) + ' vertices · ' + number(rig.f) + ' triangles',
    number(editor.regions.items.length) + ' regions · ' + number(editor.regions.simulated) + ' active vertices',
    ...(editor.regions.surfaceStats ? ['Clothing · '+number(editor.regions.surfaceStats.fitted)+' fitted · '+
      number(editor.regions.surfaceStats.loose)+' loose · '+(editor.regions.surface.contact?.mode || 'off')+
      ' · '+(editor.regions.surface.binding || 'distance')+
      (editor.regions.surface.contact?.fabric ? ' · Fabric '+editor.regions.surface.contact.fabric.mode+
        ' · '+editor.regions.surface.contact.fabric.gap+' mm · '+editor.regions.surface.contact.fabric.passes+' passes'+
        ' · '+(editor.regions.surface.contact.fabric.friction || 0)+'% fabric friction · '+(editor.regions.surface.contact.fabric.detail || 'full')+
        (editor.regions.surface.contact.fabric.adaptive===false?' · fixed passes':' · adaptive') : '')+
      ' · '+(editor.regions.surface.contact?.skinFriction || 0)+'% skin friction'+
      (editor.regions.surface.contact?.swept ? ' · sweeps ≥ '+editor.regions.surface.contact.threshold+' mm/tick' : '')] : []),
    editor.measurement?.result || '',
    timing ? number(timing.fps) + ' fps · ' + number(timing.panes) + ' viewport(s) at last measurement' : 'Play for one second to measure timing',
    timing ? 'CPU per frame · ' + number(timing.sim) + ' ms simulation · ' + number(timing.draw) + ' ms drawing and submission' : '',
    timing?.window ? 'Frame intervals · '+number(timing.window.median)+' ms median · '+number(timing.window.p95)+
      ' ms p95 · '+number(timing.window.samples)+' samples · '+number(timing.window.width)+' × '+number(timing.window.height)+' canvas' : '',
    'Last error · ' + (['LOAD','PREVIEW','BAKE','SEND','SETUP','GRAPHICS'].includes(lastError) ? lastError : 'none'),
  ].filter(Boolean).join('\n');
}

export function bindReport(editor) {
  const $ = id => document.getElementById(id);
  const panel = $('support'), field = $('supportText'), status = $('copyResult');
  bindCleanup();
  editor.measurement=bindMeasurement(editor,()=>{field.value=report(editor);});
  panel.ontoggle = () => {
    status.textContent = '';
    if (panel.open && editor.rig) field.value = report(editor);
  };
  $('rigHelp').addEventListener('close', () => { panel.open = false; });
  $('copyReport').onclick = async () => {
    try {
      await navigator.clipboard.writeText(field.value);
      status.textContent = 'Copied';
    } catch {
      field.focus();
      field.select();
      status.textContent = 'Selected · Press Ctrl+C or ⌘C';
    }
  };
}
