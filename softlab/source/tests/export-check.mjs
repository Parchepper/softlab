import assert from 'node:assert/strict';
import { verifyShapeTracks } from '../web/export-check.js';
const doc={nodes:[{mesh:0}], meshes:[{weights:[0,0],extras:{targetNames:['Mouth','Physics']},
  primitives:[{attributes:{POSITION:0},targets:[{}, {POSITION:0}]}]}],
  animations:[{samplers:[{input:1,output:2,interpolation:'CUBICSPLINE'}],
    channels:[{target:{path:'weights',node:0},sampler:0}]}],
  accessors:['VEC3','SCALAR','SCALAR'].map((type,i)=>({type,componentType:5126,count:[120,5,30][i]}))};
const test=d=>verifyShapeTracks(d,new Map([[0,{width:2,old:1}]]));
assert.equal(test(doc).tracks,1);
for(const mutate of [d=>d.meshes[0].weights.pop(),d=>d.accessors[2].count--,
  d=>d.animations[0].channels.pop(),d=>d.animations[0].channels.push(d.animations[0].channels[0]),
  d=>d.meshes[0].primitives[0].targets.pop(),d=>d.meshes[0].primitives[0].targets[1].POSITION=1]){
  const copy=structuredClone(doc); mutate(copy);assert.throws(()=>test(copy),/GLB check failed/);
}
console.log('PASS  Morph layout, cubic curves, track widths, duplicate and missing resets');
