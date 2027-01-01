// A short weight transfer test using the bundled rig. The outer sleeve
// copies the original skin data near both elbow and torso. The pleats are
// deliberately loose so a raised knee can interact with a separate mesh.
import { GLBWriter } from '../web/glb-writer.js';
import { outfit, rolesFor } from './loose.mjs';

export async function quickStep(source) {
  const w=new GLBWriter(await outfit(source,['skirt'])),d=w.doc;
  const index=name=>d.nodes.findIndex(n=>n.name===name);
  const sleeve=d.nodes[index('Sleeve.L')],base=d.meshes[sleeve.mesh].primitives[0];
  const a=d.accessors[base.attributes.POSITION],view=d.bufferViews[a.bufferView];
  const pos=new Float32Array(w.chunks[0].buffer,w.chunks[0].byteOffset+view.byteOffset+(a.byteOffset||0),a.count*3).slice();
  for(let k=0;k<pos.length;k++) pos[k]+=(pos[k]-(a.min[k%3]+a.max[k%3])*.5)*.085;
  const attributes={...base.attributes,POSITION:w.floats(pos,3)};
  const material=d.materials.push({name:'Turquoise sleeve',pbrMetallicRoughness:{
    baseColorFactor:[.03,.53,.45,1],metallicFactor:.06,roughnessFactor:.67}})-1;
  const name='Outer sleeve',mesh=d.meshes.push({name,primitives:[{...base,attributes,material}]})-1;
  d.scenes[d.scene??0].nodes.push(d.nodes.push({name,mesh,skin:sleeve.skin})-1);
  const channel=[],samplers=[];
  const time=w.floats(Float32Array.from([0,.2,.31,.375,.425,.5,.63,.75,.95,1.06,1.125,1.175,1.25,1.38,1.5]));
  function rotate(bone,angles,scale,axis=0) {
    const data=angles.flatMap(x=>{
      const a=x*scale*Math.PI/360;
      const q=[0,0,0,Math.cos(a)];q[axis]=Math.sin(a);return q;
    });
    const sampler=samplers.push({input:time,output:w.floats(Float32Array.from(data),4),interpolation:'LINEAR'})-1;
    channel.push({sampler,target:{node:index(bone),path:'rotation'}});
  }
  for(const side of ['L','R']) {
    const stride=[0,-.12,.06,.7,1,.91,.2],rest=[0,0,0,0,0,0,0];
    const a=side==='L'?[...stride,...rest,0]:[...rest,...stride,0];
    rotate('Thigh.'+side,a,-52);
    rotate('Shin.'+side,a,62);
    rotate('Foot.'+side,a,-10);
    rotate('UpperArm.'+side,a,24);
    rotate('Forearm.'+side,a,-12);
  }
  d.animations.push({name:'Quick step',channels:channel,samplers});
  return w.finish().arrayBuffer();
}
export function stepRoles(r) {
  const roles=rolesFor(r);
  return r.parts.map((p,i)=>p.name==='Outer sleeve'?'garment':
    /^(Shoulder|Sleeve|Elbow|Cuff|Glove|Thumb)\.L$/.test(p.name)?'body':roles[i]);
}
