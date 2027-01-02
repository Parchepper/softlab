// Reuse the exact region, garment and state codecs in a second WASM instance.
// Only transferable copies leave the editor. In particular, cloning a view
// directly could copy the entire linear memory, including unrelated textures.
import { PlaybackCache } from './playback-cache.js';
import { Regions } from './regions.js';
import { installSurface } from './surface.js';

export function snapshot(cache) {
  const { rig:r, layers, spec, curve, count }=cache;
  const { e, n, f }=r;
  const items=layers.items.filter(x=>x.enabled && x.count).map(
    ({name,color,parameters,switchAs,promoTarget,count,values})=>({
      name,color,parameters:{...parameters},switchAs,promoTarget,count,enabled:true,values:values.slice()
    }));
  const stats=layers.surfaceStats;
  let binding=null;
  if(stats && !layers.surface?.muted) {
    const {panels,fitted,loose,total,probes,roles,styles}=stats;
    // Link records contain both integer indices and float weights.
    binding={
      settings:structuredClone(layers.surface),
      // On large models memory pressure can disable proxy or refinement
      // buffers in just one instance. Never mix two different solvers.
      fabric:[7,11,15].map(slot=>e.ch_fabric_info(slot)),
      stats:{panels,fitted,loose,total,probes,roles:roles.slice(),styles:structuredClone(styles)},
      data:new Uint8Array(e.memory.buffer,e.ch_ptr(42),16*(total+probes)).slice(),
      tags:e.ch_ptr(46) ? new Uint8Array(e.memory.buffer,e.ch_ptr(46),n).slice() : null
    };
  }
  return {
    module:r.solverModule,n,f,scale:r.fit.elements[0],parts:r.parts.map(({begin,v})=>({begin,v})),
    nMatrices:r.nMatrices,input:r.input.slice(),joints:r.joints.slice(),weights:r.weights.slice(),
    indices:r.indices.slice(),rep:r.rep.slice(),restPose:r.restPose.slice(),items,binding,
    pins:binding && layers.pins ? layers.pins.slice() : null,
    count,spec:spec && {...spec},curve:curve && structuredClone(curve),
    viewWords:e.ch_view_size(),acceleration:e.ch_acceleration()
  };
}

export function replica(data,providedExports) {
  const { n,f,nMatrices,parts,restPose,items,binding,pins }=data;
  const e=providedExports || new WebAssembly.Instance(data.module,{}).exports;
  if(!providedExports) e._initialize?.();
  const layout=e.ch_layout(n,f,parts.length,nMatrices,0,3);
  // A shared instance has three private helper stacks above solver memory.
  const end=layout+(providedExports ? 3*256*1024 : 0);
  if(!layout || end>510*1024**2) throw Error('Model exceeds worker memory budget.');
  const pages=Math.ceil((end-e.memory.buffer.byteLength)/65536);
  if(pages>0) e.memory.grow(pages);
  const view=(k,size,T=Float32Array)=>new T(e.memory.buffer,e.ch_ptr(k),size);
  view(1,3*f,Int32Array).set(data.indices);
  view(2,4*n,Int32Array).set(data.joints);
  view(3,4*n).set(data.weights);
  view(13,n,Int32Array).set(data.rep);
  const r={
    e,n,f,parts,restPose,fit:{elements:[data.scale]},motion:'rest',clips:[],
    input:view(0,3*n),matrices:view(4,16*nMatrices),
    mask:view(9,n),pose:view(10,3*n),world:view(11,3*n),activeIds:view(21,n,Int32Array),staging:view(29,n),
    overlayVersion:0,shapeVersion:0
  };
  r.input.set(data.input);
  r.pose.set(restPose);
  if(!e.ch_setup()) throw Error('Invalid worker geometry.');
  const layers=new Regions(r);
  if(items.length) {
    layers.items=items;
    layers.compile();
  }
  if(binding) {
    if(!e.ch_ptr(42) || (binding.tags && !e.ch_ptr(46)) ||
        (pins && !e.ch_ptr(51)) || binding.stats.loose>e.ch_cloth_capacity())
      throw Error('Clothing exceeds worker memory budget.');
    if(pins) {
      layers.pins=pins;
      view(51,n).set(pins);
    }
    installSurface(layers,binding);
    if([7,11,15].some((slot,i)=>e.ch_fabric_info(slot)!==binding.fabric[i]))
      throw Error('Worker clothing detail differs from editor.');
  }
  // Do not reset until the first animated pose arrives. The worker uses
  // the same paging codec but keeps no second history of past frames.
  const cache=new PlaybackCache(r,0);
  cache.spec=data.spec;
  cache.curve=data.curve;
  cache.viewWords=e.ch_view_size();
  cache.frameBytes=4*(cache.stateWords+cache.viewWords);
  if(cache.count!==data.count || cache.viewWords!==data.viewWords ||
      e.ch_acceleration()!==data.acceleration)
    throw Error('Worker physics layout differs from editor.');
  return cache;
}
