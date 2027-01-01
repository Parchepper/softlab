import assert from 'node:assert/strict';
import { automaticRate, frameClock } from '../web/frames.js';

for (const fps of [1,12,23.976,24,25,29.97,30,48,50,59.94,60,100,119.99,120]) {
  for (const duration of [1/120, .115, 1.65, 3.56, 10.24, 82.5, 120.08]) {
    const ticks=Math.round(duration*120), c=frameClock({duration,ticks},fps);
    assert.equal(c.tickOf(1),0);
    assert.equal(c.tickOf(0),0);
    assert.equal(c.tickOf(1e9),ticks);
    assert.equal(c.tickOf(c.end),ticks);
    assert.equal(c.step(0,-1),0);
    assert.equal(c.step(ticks,1),ticks);
    for(let n=1;n<=c.end;n++) {
      const t=c.tickOf(n);
      assert.equal(c.frameAt(t),n,'Frame '+n+' at '+fps+' fps, '+duration+' s');
      assert.equal(c.step(t,1),c.tickOf(n+1));
      assert.equal(c.step(t,-1),c.tickOf(n-1));
      if(n!==c.end)assert(Math.abs(t/120-(n-1)/fps)<1/120+1e-9);
    }
    for(let tick=1;tick<ticks;tick++){
      assert(c.step(tick,1)>tick);
      assert(c.step(tick,-1)<tick);
    }
  }
}
const rig={motion:'clip-0',clips:[{ tracks:[{ times:Float32Array.from({length:40},(_,i)=>i/25) }] }]};
assert.equal(automaticRate(rig).fps,25);
rig.blenderLink={target:{fps:24000/1001}};
assert.equal(automaticRate(rig).fps,24000/1001);
rig.motion='sway';rig.blenderLink=null;
assert.equal(automaticRate(rig).fps,30);
const clock=frameClock({duration:1.65,ticks:198},30);
assert.equal(clock.tickOf(40),156);
assert.equal(clock.step(155,1),156);
assert.equal(clock.step(155,-1),152);
console.log('PASS  Frame entry, fractional and whole rates, reverse stepping, off-grid ticks and exact endpoints');
