// One user-initiated playback run. All measurements come from presented
// editor draws. A hidden page, edit or layout change invalidates the run.
const $=id=>document.getElementById(id);
const fmt=v=>Number(v.toFixed(2));
export function summarize(intervals) {
  if(!intervals.length) return;
  const a=intervals.slice().sort((a,b)=>a-b),n=a.length;
  const elapsed=a.reduce((s,t)=>s+t,0);
  return {frames:n,fps:fmt(1000*n/elapsed),seconds:fmt(elapsed/1000),
    median:fmt((a[(n-1)>>1]+a[n>>1])*.5),p95:fmt(a[Math.ceil(n*.95)-1])};
}
export function bindMeasurement(editor,publish) {
  const start=$('runBenchmark'),fresh=$('benchmarkFresh'),message=$('benchmarkStatus');
  let run,last;
  const signature=()=>[editor.rig.motion,editor.regions.editRevision,editor.comparison.active,
    editor.view.quality,!!editor.view.gpu,editor.view.el.width,editor.view.el.height,
    $('rigRate').value,$('enableRig').checked,$('cacheLimit').value].join('|');
  function stop() {
    if(!run) return;
    run=null;
    message.textContent='Stopped. Keep the tab visible and settings unchanged during playback.';
    if(!editor.busy && !document.hidden) editor.notify('Playback measurement stopped.');
  }
  start.onclick=()=>{
    if(!editor.rig || editor.busy || editor.baking || run) return;
    const range=editor.playback.benchmark(fresh.checked);
    if(!range) {message.textContent='Choose an animation or Test sway first.';return;}
    $('rigHelp').close();
    message.textContent='';
    editor.setPlaying(true);
    run={rig:editor.rig,range,first:null,times:[],sim:0,draw:0,cold:fresh.checked,started:performance.now()};
    editor.notify('Measuring playback for 5 seconds. Pause to cancel.');
  };
  document.addEventListener('visibilitychange',()=>{if(document.hidden) stop();});
  function sample(now,sim,draw) {
    if(!run) return;
    if(!editor.playing || editor.busy || editor.baking || run.rig!==editor.rig || document.hidden) return stop();
    if(run.first===null) {
      // A nonzero range may require a lengthy seek before the first draw.
      if(editor.playback.target!==null && editor.time<run.range[0]) return;
      run.first=run.last=now;
      run.signature=signature();
      return;
    }
    if(run.signature!==signature() || now-run.started>30000) return stop();
    if(now<=run.last) return;
    run.times.push(now-run.last);
    run.last=now;
    run.sim+=sim;run.draw+=draw;
    if(now-run.first<5000) return;
    const q=summarize(run.times);
    last={rig:editor.rig,text:[
      '5 s playback · '+q.fps+' FPS · '+q.frames+' intervals over '+q.seconds+' s',
      q.median+' ms median · '+q.p95+' ms p95 · '+fmt(run.sim/q.frames)+' ms simulation · '+fmt(run.draw/q.frames)+' ms draw CPU',
      (editor.view.gpu?'WebGL 2':'Software')+' · '+editor.view.el.width+' × '+editor.view.el.height+' · '+
        (editor.comparison.active?'Compare':'Single')+' · '+editor.view.quality+' preview · '+$('rigRate').value+'× · physics '+($('enableRig').checked?'on':'off'),
      'Range '+run.range.join(' – ')+' s · '+$('cacheLimit').value+' MiB cache · '+(run.cold?'cleared at start':'current state')+
        ' · '+editor.playback.coverage+'% cached at end'
    ].join('\n')};
    run=null;
    editor.setPlaying(false);
    if(!document.querySelector('dialog[open]')) $('rigHelp').showModal();
    $('support').open=true;
    message.textContent='Finished. Compare this report with the same clip, range and settings on another device.';
    publish();
  }
  return {sample,stop,reset(){run=last=null;message.textContent='';},
    get result(){return last?.rig===editor.rig?last.text:'';}};
}

// A paired usability trial is deliberately independent of the project.
// Artists can time a pass here or type a duration measured in Blender.
export function bindCleanup() {
  const fields=[$('manualMinutes'),$('guidedMinutes')],buttons=[$('clockManual'),$('clockGuided')];
  const counts=[$('manualFrames'),$('guidedFrames')];
  let clock=null;
  function render() {
    const [a,b]=fields.map(f=>f.valueAsNumber),[x,y]=counts.map(f=>f.valueAsNumber);
    const time=fields.every(f=>f.value && f.validity.valid),frames=counts.every(f=>f.value && f.validity.valid);
    const line=[];
    if(time) line.push(a===b?'Same duration':fmt(Math.abs(a-b))+' min '+(a>b?'saved':'longer')+(a>0?' ('+fmt(Math.abs(a-b)*100/a)+'%)':''));
    if(frames) line.push(x===y?'Same clipping count':Math.abs(x-y)+(x>y?' fewer':' more')+' clipping frames');
    $('trialResult').textContent=line.join(' · ') || 'Use the same animation and frame range for both passes.';
  }
  function stop() {
    if(!clock) return;
    const i=clock.i;
    fields[i].value=fmt((performance.now()-clock.start)/60000);
    fields[i].disabled=false;
    buttons[i].textContent='Time pass';
    buttons[1-i].disabled=false;
    clearInterval(clock.id);clock=null;
    render();
  }
  buttons.forEach((b,i)=>b.onclick=()=>{
    if(clock) return stop();
    fields[i].disabled=true;
    buttons[1-i].disabled=true;
    b.textContent='Stop';
    clock={i,start:performance.now(),id:setInterval(()=>{
      fields[i].value=fmt((performance.now()-clock.start)/60000);
    },500)};
  });
  for(const f of [...fields,...counts]) f.oninput=render;
  $('trialClear').onclick=()=>{stop();for(const f of [...fields,...counts]) f.value='';render();};
  render();
}
