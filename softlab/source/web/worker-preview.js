import { collisionPlan } from './collision-plan.js';
import { snapshot } from './replica.js';
import { clampTick, tickTime } from './playback-cache.js';
import { driveBlend } from './preset-pairs.js';
import { valueAt } from './blend-keys.js';

const MiB=1024*1024;
// Do not transfer the editor's live WASM memory or checkpoint buffers.
function transfers(data, buffers=new Set()) {
  if(ArrayBuffer.isView(data)) buffers.add(data.buffer);
  else if(data && typeof data==='object') for(const item of Object.values(data)) transfers(item,buffers);
  return buffers;
}
export function launch(cache, receive, fail, threads=1) {
  const url=URL.createObjectURL(new Blob([SOFTLAB_WORKER],{type:'text/javascript'}));
  let worker;
  try {
    worker=new Worker(url,{name:'SoftLab physics'});
    worker.onerror=e=>{e.preventDefault();fail(e.message || 'Worker could not start');};
    worker.onmessageerror=()=>fail('Unreadable response');
    worker.onmessage=({data})=>{
      if(data.type==='error')fail(data.message);
      else receive(data);
    };
    const data=snapshot(cache);
    data.threads=threads;
    worker.postMessage({type:'init',data},[...transfers(data)]);
    return worker;
  } catch(err) {
    worker?.terminate();
    throw err;
  } finally { URL.revokeObjectURL(url); }
}

export class WorkerPreview {
  constructor(cache,mode,notify,collisionMode) {
    this.plan=collisionPlan(cache,collisionMode);
    this.cache=cache;
    this.generation=cache.generation;
    this.mode=mode;
    this.notify=notify;
    this.epoch=0;
    this.results=[];
    this.pool=[];
    this.checkpointPool=[];
    this.views=cache.rig.e.ch_view_size();
    this.words=cache.stateWords+this.views;
    // Budget for a worst-case tick in which every morph changes together.
    const r=cache.rig, morphBytes=r.morphParts.reduce((bytes,p)=>bytes+12*p.v,0);
    const packetBytes=4*this.words+r.pose.byteLength+r.matrices.byteLength+morphBytes;
    this.window=Math.min(6,Math.floor(16*MiB/packetBytes));
  }
  get eligible() {
    const c=this.cache;
    if(!c.count || !this.window || this.mode==='main' || this.failure) return false;
    if(this.capture || this.mode==='worker')return true;
    return !!(c.layers.surfaceStats?.panels && !c.layers.surface?.muted || c.count>=12000);
  }
  get status() {
    if(this.failure)return 'Main thread · '+this.failure;
    if(this.mode==='main')return 'Main thread';
    if(!this.window)return 'Main thread · transfer limit';
    if(!this.eligible)return 'Main thread · light or inactive rig';
    if(!this.worker)return 'Worker on next uncached step';
    return this.ready ? 'Worker active · skinning · '+Math.ceil(this.bytes/MiB)+' MiB solver' : 'Starting worker…';
  }
  get collisionStatus() {
    if(!this.eligible)return 'Main thread';
    if(this.serialRetry)return '1 thread · parallel checks unavailable';
    if(this.plan.threads===1)return '1 thread · '+this.plan.reason;
    if(!this.ready)return this.plan.threads+' threads requested · '+this.plan.reason;
    return this.threads+' threads · '+this.passes+' parallel passes';
  }
  dispose() {
    clearTimeout(this.timer);
    if(this.worker){
      this.worker.onmessage=this.worker.onmessageerror=this.worker.onerror=null;
      this.worker.terminate();
    }
    this.ready=false;
    this.passes=0;
    this.worker=null;
    this.results.length=this.pool.length=this.checkpointPool.length=0;
    this.inflight=0;
    this.head=this.sent=-1;
    ++this.epoch;
  }
  fail(reason) {
    this.dispose();
    // Recover from the last adopted checkpoint. A helper failure should
    // leave the ordinary skinning worker usable on the same animation.
    if(this.plan.threads>1 && !this.serialRetry) {
      this.serialRetry=true;
      console.warn('SoftLab is retrying with one collision thread.',reason);
      this.notify();
      return;
    }
    this.failure='worker unavailable';
    console.warn('SoftLab switched to the main thread.',reason);
    this.notify();
  }
  watch() {
    clearTimeout(this.timer);
    if(!this.ready || this.inflight) this.timer=setTimeout(()=>this.fail('No solver response'),30000);
  }
  start() {
    this.dispose();
    const c=this.cache;
    // The initial snapshot already includes these local-space positions.
    this.sentWeights=c.rig.morphParts.map(p=>p.lastWeights);
    this.worker=launch(c,m=>{
      if(m.type==='ready'){
        if(m.count!==c.count || m.views!==this.views)return this.fail('Layout mismatch');
        this.threads=m.threads;
        if(m.fallback)this.serialRetry=true;
        this.ready=true;
        this.bytes=m.bytes;
        this.notify();
      }else if(m.epoch===this.epoch){
        if(m.type!=='frame' || m.tick!==this.head+this.results.length+1 ||
           (this.capture ? (this.capture.has(m.tick) ? m.state?.length!==this.words : m.state!=null)
                         : m.state?.length!==this.words || m.pose?.length!==c.rig.pose.length) ||
           m.palette?.length!==c.rig.matrices.length || !Array.isArray(m.morphs))
          return this.fail('Invalid simulation packet');
        --this.inflight;
        this.results.push(m);
      }
      this.watch();
    },reason=>this.fail(reason),this.serialRetry ? 1 : this.plan.threads);
    this.watch();
    this.notify();
  }
  // Compare morphs with the previous *queued* input. The visible mixer can
  // be several ticks behind and is restored after each look-ahead batch.
  send(message,packet) {
    const c=this.cache, r=c.rig;
    r.paletteAt(tickTime(message.tick,c.spec));
    const palette=packet?.palette || new Float32Array(r.matrices.length);
    palette.set(r.matrices);
    const morphs=[], buffers=[palette.buffer];
    for(let i=0;i<r.morphParts.length;++i) {
      const {begin,lastWeights,morphDest}=r.morphParts[i], previous=this.sentWeights[i];
      if(lastWeights===previous || lastWeights.every((w,k)=>w===previous[k])) continue;
      this.sentWeights[i]=lastWeights;
      const pooled=packet?.morphs[morphs.length]?.values;
      const values=pooled?.length===morphDest.length ? pooled : new Float32Array(morphDest.length);
      values.set(morphDest);
      morphs.push({offset:3*begin,values});
      buffers.push(values.buffer);
    }
    if(message.state)buffers.push(message.state.buffer);
    // The previous output is scratch space only. No host vertex positions
    // need to be computed or written into it before the next solver tick.
    const capture=this.capture && message.type==='step' ? (this.capture.has(message.tick) ? 'save' : 'skip') : undefined;
    // Loop captures only write a checkpoint on sampled ticks. Reuse the
    // large buffers independently of the small input palette on every tick.
    const recycle=capture==='save' ? this.checkpointPool.pop() : capture ? undefined : packet?.state?.buffer;
    if(recycle)buffers.push(recycle);
    if(message.type==='step')message.prep=performance.now()-message.prep;
    this.worker.postMessage({...message,palette,morphs,recycle,capture},buffers);
  }
  // Restore the visible bone transforms and morphs before input, picking
  // or a render can observe the speculative mixer time. No host skin pass.
  fill(from,stop,time) {
    const c=this.cache, r=c.rig;
    if(!this.worker)this.start();
    let posed=false;
    const begin=performance.now();
    try {
      if(from!==this.head) {
        ++this.epoch;
        this.results.length=0;
        this.head=this.sent=from;
        this.inflight=0;
        const saved=c.grid.get(from)||c.nearby.get(from);
        let state,full=false;
        if(from) {
          if(saved){
            state=saved.slice();
            full=!!(saved.complete && this.views);
          } else {
            if(c.cursor!==from)throw Error('Missing starting checkpoint');
            state=new Float32Array(this.words);
            c.transfer(state,false);
            if(this.views){c.display(state,false);full=true;}
          }
        }
        posed=true;
        this.send({type:'anchor',tick:from,state,full});
        if(from)++c.metrics.restores;
      }
      while(this.sent<stop && this.sent-this.head<this.window) {
        posed=true;
        this.send({type:'step',tick:++this.sent,epoch:this.epoch,prep:performance.now()},this.pool.pop());
        if(!this.inflight++)this.watch();
        // Yield even on rigs with expensive morph animation.
        if(performance.now()-begin>=4)break;
      }
    } finally { if(posed)r.paletteAt(time); }
  }
  // Return undefined for the ordinary synchronous cache path and null
  // while waiting. A completed packet is adopted only at a UI frame boundary.
  move(goal,lookAhead,time) {
    const c=this.cache;
    if(!this.eligible || !c.spec || !Number.isFinite(goal))return;
    // Bound both drag targets and speculative requests to this clip. The
    // cache reserves a fixed number of landmarks based on its duration.
    goal=clampTick(goal,c.spec);
    if(goal===0)return;
    lookAhead=Number.isFinite(lookAhead) ? clampTick(lookAhead,c.spec) : goal;
    const from=c.anchor(goal);
    if(from===goal)return;
    // A drag can change the anchor on every frame. Drain the bounded
    // queue before rebasing, so stale jobs cannot grow without limit.
    if(from!==this.head && this.inflight)return null;
    let shown;
    if(from===this.head) {
      while(this.results.length && this.head<goal) {
        const p=this.results.shift();
        this.head=p.tick;
        this.passes=p.passes;
        ++c.metrics.steps;
        ++c.metrics.timedTicks;
        c.metrics.tickTimeMs+=p.ms+p.prep;
        c.remember(this.head,goal,p.state);
        if(shown)this.pool.push(shown);
        shown=p;
      }
    }
    if(shown) {
      ++c.metrics.misses;
      driveBlend(c.layers,c.curve?.enabled ? valueAt(c.curve,this.head) : null);
      c.rig.paletteAt(tickTime(this.head,c.spec));
      c.rig.pose.set(shown.pose);
      c.transfer(shown.state,this.views ? 2 : 1);
      if(this.views)c.display(shown.state,true);
      else c.rig.e.ch_cache_show();
      ++c.rig.shapeVersion;
      c.cursor=this.head;
      c.intermediate.delete(this.head);
      this.pool.push(shown);
    }
    try {
      this.fill(shown ? this.head : from,Math.max(goal,lookAhead),
        shown ? tickTime(this.head,c.spec) : time);
    }catch(e){ this.fail(e.message); }
    if(shown)return c.cursor;
    if(!this.failure)return null;
  }
}
