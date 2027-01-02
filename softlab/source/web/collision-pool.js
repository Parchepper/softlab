import {replica} from './replica.js';
import {instantiateShared} from './shared-module.js';

function startHelper(helper, data) {
  return new Promise((resolve,reject)=>{
    const timer=setTimeout(()=>reject(Error('Collision helper timed out.')),5000);
    const failed=()=>{ clearTimeout(timer);reject(Error('Collision helper failed.')); };
    helper.onmessageerror=failed;
    helper.onerror=e=>{ e.preventDefault(); failed(); };
    helper.onmessage=e=>{
      clearTimeout(timer);
      if(e.data===data.lane)resolve();
      else failed();
    };
    helper.postMessage(data);
  });
}

// No imports, memory allocation or helper startup for a single solver.
export async function startSolver(data) {
  const threads=data.threads;
  if(threads!==2 && threads!==4)return {cache:replica(data),threads:1};
  const helpers=[];
  let url;
  try {
    if(!globalThis.crossOriginIsolated || typeof SharedArrayBuffer!=='function')
      throw Error('Worker has no shared memory.');
    const raw=SOFTLAB_PARALLEL_WASM;
    const bytes=Uint8Array.fromBase64 ? Uint8Array.fromBase64(raw) : Uint8Array.from(atob(raw),x=>x.charCodeAt(0));
    const module=await WebAssembly.compile(bytes);
    const memory=new WebAssembly.Memory({initial:32,maximum:8192,shared:true});
    const e=instantiateShared(module,memory);
    // Allocate the entire rig and the helpers' private stacks before
    // cloning this memory. Do not grow or relocate views while jobs run.
    const cache=replica(data,e);
    const address=e.pool_control(), job=new Int32Array(memory.buffer,address,16);
    url=URL.createObjectURL(new Blob([SOFTLAB_CONTACT_HELPER],{type:'text/javascript'}));
    await Promise.all(Array.from({length:threads-1},async (_,index)=>{
      const lane=index+1;
      const w=new Worker(url,{name:'SoftLab collision '+lane});
      helpers.push(w);
      await startHelper(w,{module,memory,lane,address});
    }));
    // All helpers have taken the initial generation. Publish only now.
    Atomics.store(job,6,helpers.length);
    return {cache,threads,helpers};
  } catch(error) {
    for(const w of helpers)w.terminate();
    console.warn('SoftLab will use one collision thread.',error.message);
    return {cache:replica(data),threads:1,fallback:true};
  } finally {
    if(url)URL.revokeObjectURL(url);
  }
}
