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
  // Reject camera or viewport edits. Auto detail can change while a slow
  // clip warms up, so report those render intervals separately.
  function signature() {
    const v=editor.view;
    return [editor.rig.motion, editor.rig.visibility.version, editor.regions.editRevision,
      editor.comparison.active, v.quality, !!v.gpu, v.el.width, v.el.height, v.splitX,
      v.yaw, v.pitch, v.zoom, ...v.camera, v.mode, v.bones, v.grid, $('fabricOnly').checked,
      $('contactDisplay').value, $('fabricPart').value, $('contactMap').checked,
      $('rigRate').value, $('enableRig').checked, $('cacheLimit').value,$('solverMode').value,$('collisionMode').value].join('|');
  }
  function renderPass() {
    const v=editor.view, canvas=v.gpu ? v.glCanvas : v.layer;
    return v.renderDetail+' · '+canvas.width+' × '+canvas.height+' · '+
      v.renderFaces.toLocaleString('en-US')+' triangles'+(editor.comparison.active?' per pane':'');
  }
  function segment(interval,ticks) {
    const pass=renderPass();
    let row=run.segments.at(-1);
    if(row?.pass!==pass) {
      row={pass,times:[],ticks:0};
      run.segments.push(row);
    }
    row.times.push(interval);
    row.ticks+=ticks;
  }
  function segmentSummary(row) {
    const q=summarize(row.times);
    return row.pass+' · '+q.frames+' intervals · '+q.fps+' FPS · '+pace(row.ticks,row.times.reduce((a,b)=>a+b,0));
  }
  function pace(ticks,ms) {
    return fmt(ticks*1000/(120*ms))+'× actual';
  }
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
    run={rig:editor.rig,range,first:null,times:[],sim:0,draw:0,ticks:0,segments:[],cold:fresh.checked,started:performance.now()};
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
      run.base={...editor.playback.metrics};
      return;
    }
    if(run.signature!==signature() || now-run.started>30000) return stop();
    if(now<=run.last) return;
    // lastDelta is timeline distance, including wraps. A solver step,
    // checkpoint restore and cached display hit can cover different spans.
    const ticks=Math.abs(editor.playback.lastDelta);
    run.ticks+=ticks;
    run.times.push(now-run.last);
    segment(now-run.last,ticks);
    run.last=now;
    run.sim+=sim;run.draw+=draw;
    if(now-run.first<5000) return;
    const q=summarize(run.times), totals=editor.playback.metrics;
    const delta=k=>totals[k]-run.base[k];
    const measured=delta('timedTicks');
    const path=['Scalar','SIMD','SIMD with four-way body search'][editor.rig.e.ch_acceleration()];
    const work=measured>0 ? fmt(delta('tickTimeMs')/measured)+' ms per fresh tick' : 'No timed fresh ticks';
    last={rig:editor.rig,text:[
      '5 s playback · '+q.fps+' FPS · '+q.frames+' intervals over '+q.seconds+' s',
      q.median+' ms median · '+q.p95+' ms p95 · '+fmt(run.sim/q.frames)+' ms main-thread simulation · '+fmt(run.draw/q.frames)+' ms draw CPU',
      'Animation · '+fmt(run.ticks/120)+' s in '+q.seconds+' s · '+pace(run.ticks,now-run.first)+
        ' · '+$('rigRate').value+'× requested',
      'Physics · '+delta('steps')+' fresh ticks · '+delta('displayHits')+' exact display hits · '+
        delta('restores')+' checkpoint restores · '+delta('misses')+' misses',
      'Preview · '+editor.playback.solverStatus+' · shared memory '+(globalThis.crossOriginIsolated && typeof SharedArrayBuffer==='function' ? 'available' : 'unavailable'),
      'Playback · '+editor.playback.loopStatus,
      'Contacts · '+editor.playback.collisionStatus+' · '+$('collisionMode').value+' requested',
      path+' · '+work+' · '+editor.rig.nMatrices.toLocaleString('en-US')+' bone and mesh matrices',
      (editor.view.gpu?'WebGL 2':'Software')+' · '+(editor.comparison.active?'Compare':'Single')+
        ' · '+editor.view.quality+' preview · physics '+($('enableRig').checked?'on':'off'),
      ...run.segments.map(segmentSummary),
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
