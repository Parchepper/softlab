import {instantiateShared} from './shared-module.js';

// Only the primary physics worker mutates the solver configuration.
// Helpers own separate stacks and claim disjoint ranges from a shared job.
self.onmessage=({data:{module,memory,lane,address}})=>{
  const e=instantiateShared(module,memory);
  e.__stack_pointer.value=memory.buffer.byteLength-(lane-1)*262144;
  if(address!==e.pool_control()) throw Error('Helper memory layout mismatch.');
  const job=new Int32Array(memory.buffer,address,16);
  let epoch=Atomics.load(job,0);
  self.postMessage(lane);
  for(;;){
    Atomics.wait(job,0,epoch);
    const next=Atomics.load(job,0);
    if(next<0)return;
    if(next===epoch)continue;
    epoch=next;
    e.pool_chunk(lane);
    Atomics.add(job,1,1);
    Atomics.notify(job,1);
  }
};
