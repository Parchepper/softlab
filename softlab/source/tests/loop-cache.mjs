import assert from 'node:assert/strict';
import {loopPlan} from '../web/loop-cache.js';
import {frameClock} from '../web/frames.js';
for(const fps of [1,23.976,24,25,29.97,30,59.94,60,100,120]) {
  for(const ticks of [1,6,119,173,719,1103]) {
    const spec={duration:ticks/120,ticks};
    const clock=frameClock(spec,fps);
    for(const start of new Set([0,Math.floor(ticks*.32),ticks-1])){
      const desired=new Set([start,ticks]);
      for(let j=1;j<=clock.end;++j)if(clock.tickOf(j)>start)desired.add(clock.tickOf(j));
      for(const slots of [0,1,2,7,40,127,2048]) {
        const plan=loopPlan(spec,start,ticks,fps,slots);
        if(!plan) {assert(slots<3);continue;}
        assert(plan.keys.size<=slots);
        assert(!plan.keys.has(0));
        assert.equal(plan.ticks[0],start);
        assert.equal(plan.ticks.at(-1),ticks);
        if(slots>=desired.size)assert.deepEqual(new Set(plan.ticks),desired);
        for(let i=1;i<plan.ticks.length;i++)assert(plan.ticks[i]>plan.ticks[i-1]);
        for(let tick=start;tick<=ticks;tick++) {
          const before=plan.sample(tick),after=plan.sample(tick,-1);
          assert(before<=tick && after>=tick);
          assert(desired.has(before) && desired.has(after));
          if(plan.keys.has(tick))assert(before===tick && after===tick);
        }
      }
    }
  }
}
console.log('PASS  Loop budgets, nonzero starts, inclusive ends, fractional rates and reverse playback');
