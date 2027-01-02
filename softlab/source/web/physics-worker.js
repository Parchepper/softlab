// One ordered stream of 120 Hz steps. Only independent contact queries fan out.
// The editor owns the only persistent cache. No DOM, textures or URLs.
import { startSolver } from './collision-pool.js';
import { driveBlend } from './preset-pairs.js';
import { valueAt } from './blend-keys.js';

let cache, cursor, solver, stopped=false;
let sequence=Promise.resolve();
// Helper initialization is asynchronous. Queue every anchor and pose in
// arrival order, including those sent before the first ready message.
self.onmessage=({data})=>{
  sequence=sequence.then(()=>processMessage(data)).catch(err=>{
    if(stopped)return;
    stopped=true;
    self.postMessage({type:'error',message:err.message});
  });
};
async function processMessage(m) {
    if(stopped)return;
    if (m.type==='init') {
      solver=await startSolver(m.data);
      cache=solver.cache;
      self.postMessage({type:'ready',threads:solver.threads,fallback:solver.fallback,count:cache.count,views:cache.viewWords,
        bytes:cache.rig.e.memory.buffer.byteLength});
      return;
    }
    const {rig,curve,layers}=cache, e=rig.e;
    const {tick,palette,morphs,epoch}=m;
    const start=performance.now();
    if(palette.length!==rig.matrices.length) throw Error('Incomplete skeletal palette.');
    rig.matrices.set(palette);
    for(const {offset,values} of morphs) rig.input.set(values,offset);
    if(!e.ch_pose_ok()) throw Error('The skeleton contains an invalid transform.');
    e.ch_skin();
    driveBlend(layers,curve?.enabled ? valueAt(curve,tick) : null);
    if(m.type==='anchor') {
      if(!tick) e.ch_reset();
      else {
        cache.transfer(m.state,m.full ? 2 : 1);
        if(m.full)cache.display(m.state,true);
      }
      cursor=tick;
      return;
    }
    if(m.type!=='step' || tick!==cursor+1) throw Error('Unexpected solver tick.');
    cursor=tick;
    if(m.capture) {
      // Preserve all 120 Hz integration steps. Between requested poses use
      // the bake path, with no display copy, packing or diagnostic readback.
      let state;
      const transfers=[palette.buffer,...morphs.map(change=>change.values.buffer)];
      if(m.capture==='save') {
        e.ch_advance(1);
        state=new Float32Array(m.recycle || new ArrayBuffer(4*(cache.stateWords+cache.viewWords)));
        cache.transfer(state,false);
        if(cache.viewWords)cache.display(state,false);
        transfers.push(state.buffer);
      } else e.ch_bake_step();
      self.postMessage({type:'frame',epoch,tick,state,palette,morphs,
        passes:e.pool_dispatches?.() || 0,ms:performance.now()-start,prep:m.prep},transfers);
      return;
    }
    e.ch_advance(1);
    // A single recycled output buffer carries both solver data and the
    // skinned pose. Adopting a completed frame never skins it a second time.
    const words=cache.stateWords+cache.viewWords;
    const output=m.recycle || new ArrayBuffer(4*(words+rig.pose.length));
    const state=new Float32Array(output,0,words), pose=new Float32Array(output,4*words);
    cache.transfer(state,false);
    if(cache.viewWords)cache.display(state,false);
    pose.set(rig.pose);
    self.postMessage({type:'frame',epoch,tick,state,pose,palette,morphs,passes:e.pool_dispatches?.() || 0,ms:performance.now()-start,prep:m.prep},
      [output,palette.buffer,...morphs.map(change=>change.values.buffer)]);
}
