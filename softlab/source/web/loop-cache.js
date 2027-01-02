import {frameClock} from './frames.js';

// The first and last poses are exact, even for a range cut between frames.
// Use absolute frame numbers to avoid rounding drift at fractional rates.
export function loopPlan(spec, start, end, rate, slots) {
  if(!spec || !(end>start) || !slots)return null;
  const clock=frameClock(spec,rate);
  let first=clock.frameAt(start), last=clock.frameAt(end);
  if(clock.tickOf(first)<=start)++first;
  if(clock.tickOf(last)>=end)--last;
  const middle=Math.max(0,last-first+1), edges=1+(start>0);
  const full=middle+edges;
  if(slots<edges || (middle && slots===edges))return null;
  const every=middle ? Math.max(1,Math.ceil(middle/(slots-edges))) : 1;
  const ticks=[start];
  // Keep the sampling positions aligned with the requested frame grid.
  for(let i=first;i<=last;i+=every)ticks.push(clock.tickOf(i));
  ticks.push(end);
  const keys=new Set(ticks);
  keys.delete(0); // The reset pose is free.
  function floor(t) {
    let lo=0, hi=ticks.length;
    while(lo<hi) {
      const mid=(lo+hi)>>>1;
      if(ticks[mid]<=t)lo=mid+1;
      else hi=mid;
    }
    return lo-1;
  }
  return {start,end,rate,every,ticks,keys,full,ready:false,
    sample(t,dir=1) {
      const i=floor(t);
      if(i<0)return start;
      if(dir<0 && i+1<ticks.length && ticks[i]<t)return ticks[i+1];
      return ticks[i];
    }};
}

// Fill the editor's real cache without changing its visible pose, cursor,
// curve or dynamic solver state. A partially built loop remains seekable.
export class LoopBuild {
  constructor(cache,preview,plan) {
    this.cache=cache;
    this.preview=preview;
    this.plan=plan;
    plan.ready=false;
    this.generation=cache.generation;
    this.estimateAt=performance.now();
    preview.capture=plan.keys;
    this.resume();
  }
  resume() {
    const c=this.cache;
    const missing=[...this.plan.keys].filter(t=>!c.grid.has(t) || c.viewWords && !c.grid.get(t).complete);
    this.end=missing.at(-1) ?? 0;
    this.at=this.end ? c.anchor(missing[0]-1) : 0;
    this.origin=this.at;
    this.estimateAt=performance.now();
  }
  get progress() {
    return this.end ? (this.at-this.origin)/(this.end-this.origin) : 1;
  }
  get secondsLeft() {
    if(this.at-this.origin<6 || this.progress>=1)return null;
    return Math.ceil((performance.now()-this.estimateAt)*.001*(1/this.progress-1));
  }
  pump(time) {
    const c=this.cache, p=this.preview;
    if(this.generation!==c.generation || c.loop!==this.plan)throw Error('Settings changed.');
    if(p.failure)throw Error('Background worker unavailable. Ordinary playback is still available.');
    // A helper fault discards its entire instance. Use a retained pose as
    // the new anchor, never the last submitted tick.
    if(!p.worker && this.at!==this.origin)this.resume();
    while(p.results.length) {
      const frame=p.results.shift();
      p.head=this.at=frame.tick;
      p.passes=frame.passes;
      ++c.metrics.steps;
      ++c.metrics.timedTicks;
      c.metrics.tickTimeMs+=frame.ms+frame.prep;
      if(this.plan.keys.has(this.at)){
        c.remember(this.at,this.at,frame.state);
        p.checkpointPool.push(frame.state.buffer);
        frame.state=undefined;
        if(c.lowMemory)throw Error('Cache allocation failed. Try a shorter range.');
      }
      p.pool.push(frame);
    }
    if(this.at===this.end) {
      if(c.grid.size!==this.plan.keys.size)throw Error('Missing loop checkpoint.');
      this.plan.ready=true;
      return true;
    }
    // Treat synchronous startup or transfer failures like asynchronous
    // worker errors. Retry serially once if a parallel helper was in use.
    try { p.fill(this.at,this.end,time); }
    catch(error) { p.fail(error.message); }
    return false;
  }
}
