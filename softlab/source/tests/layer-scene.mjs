// Deterministic contact fixtures, using the same binding and WASM as the editor.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { prepareSurface, settingsFor, installSurface, fabricReport } from '../web/surface.js';
export const moduleAt = path => new WebAssembly.Module(readFileSync(path || new URL('../dist/character.wasm', import.meta.url)));

export function sheet(z, width=2, span=.32) {
  const xyz=[],tri=[];
  for(let y=0;y<width;y++) for(let x=0;x<width;x++) {
    const i=y*width+x;
    xyz.push((x/(width-1)-.5)*span,(y/(width-1)-.5)*span,z);
    if(x<width-1 && y<width-1) tri.push(i,i+1,i+width,i+width,i+1,i+width+1);
  }
  return {xyz,tri};
}
export function scene(wasm, panels, {fabric={},body={},angle=0}={}) {
  const list=[{xyz:[-2,-2,0,2,-2,0,0,2,0],tri:[0,1,2],role:'body'}, ...panels];
  const n=list.reduce((s,p)=>s+p.xyz.length/3,0), f=list.reduce((s,p)=>s+p.tri.length/3,0);
  const e=new WebAssembly.Instance(wasm,{}).exports;
  e._initialize?.();
  const end=e.ch_layout(n,f,list.length,5,0);
  if(end>e.memory.buffer.byteLength) e.memory.grow(Math.ceil((end-e.memory.buffer.byteLength)/65536));
  const view=(slot,size,T=Float32Array)=>new T(e.memory.buffer,e.ch_ptr(slot),size);
  const pose=view(10,n*3), world=view(11,n*3), indices=view(1,f*3,Int32Array);
  const rep=view(13,n,Int32Array),pins=view(51,n);
  for(let i=0;i<n;i++) rep[i]=i;
  const parts=[],sin=Math.sin(angle),cos=Math.cos(angle);
  let begin=0,first=0;
  for(const [nodeIndex,p] of list.entries()) {
    const v=p.xyz.length/3,faces=p.tri.length/3;
    parts.push({first,faces,v,begin,nodeIndex,primitiveIndex:0});
    indices.set(p.tri.map(i=>i+begin),first*3);
    for(let j=0;j<p.xyz.length;j+=3) {
      const x=p.xyz[j],y=p.xyz[j+1],z=p.xyz[j+2];
      pose[3*begin+j]=x*cos-z*sin; pose[3*begin+j+1]=y; pose[3*begin+j+2]=x*sin+z*cos;
    }
    if(p.pin)pins.fill(p.pin,begin,begin+v);
    begin+=v;first+=faces;
  }
  assert(e.ch_setup());
  e.ch_regions_begin(0);e.ch_regions_finish();
  const r={e,indices,pose,world,n,f,parts,restPose:pose.slice(),shapeVersion:0,solverModule:wasm,fit:{elements:[1]}};
  const layers={rig:r,pins};
  const config={mode:'correct',gap:4,passes:2,limit:24,between:true,self:false,...fabric};
  const opts=settingsFor(r,list.map(p=>p.role||'garment'),125,0,false,
    {mode:'off',limit:25,clearance:1,...body,fabric:config},list.map((p,i)=>p.role==='body'?undefined:{layer:p.layer??Math.min(i,4)}));
  installSurface(layers,prepareSurface(r,opts));
  e.ch_reset();
  const height=(layer,i=0)=>{const k=3*(parts[layer].begin+i);return 1000*(world[k+2]*cos-world[k]*sin)};
  return {e,r,pose,world,parts,layers,height,report:()=>fabricReport(r)};
}
export function strip(z,vertical=false) {
  const xyz=[-.055,-.002,z,.055,-.002,z,.055,.002,z,-.055,.002,z];
  if(vertical)for(let j=0;j<xyz.length;j+=3) [xyz[j],xyz[j+1]]=[-xyz[j+1],xyz[j]];
  return {xyz,tri:[0,1,2,0,2,3]};
}
