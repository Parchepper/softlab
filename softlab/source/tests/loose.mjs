// Procedural test clothes for the bundled robot. Each garment uses the
// existing skeleton and a separate edge band to exercise Detail transfer.
import { GLBWriter } from '../web/glb-writer.js';
export async function outfit(bytes, pieces=['skirt','cape']) {
  const writer=new GLBWriter(bytes.slice(0)),d=writer.doc;
  const root=d.nodes.find(n=>n.name==='Mica');
  // Mica has an identity root. Promote its skinned meshes to scene roots for glTF export.
  d.scenes[d.scene ?? 0].nodes.push(...root.children.filter(i=>d.nodes[i].skin!=null));
  root.children=root.children.filter(i=>d.nodes[i].skin==null);
  const colors={skirt:[.03,.19,.27],dress:[.15,.085,.34],cape:[.56,.045,.074],trim:[1,.6,.07]};
  function panel(type, trim) {
    const cape=type==='cape', dress=type==='dress';
    const cols=cape?24:48, rows=trim?2:(dress?30:20);
    const P=[],J=[],W=[],I=[];
    for(let row=0;row<=rows;row++) for(let col=0;col<=(cape?cols:cols-1);col++){
      const t=row/rows*(trim?.038:1)+(trim?.925:0);
      const s=col/cols, theta=2*Math.PI*s;
      const y=cape?1.88-1.34*t+.095*t*(2*s-1)**2:dress?1.80-1.32*t:1.225-.66*t;
      const flare=dress?Math.max(0,(t-.43)/.57):t;
      const fold=.019*Math.cos(12*theta)*flare+(trim?.004:0);
      const rx=(dress?.466:.421)+.194*flare+fold;
      const rz=(dress?.515:.321)+.14*flare+fold;
      const x=cape?(2*s-1)*(.335+.31*t):Math.sin(theta)*rx;
      const z=cape?-.401-.188*(1-Math.exp(-5*t))-.105*t-.032*Math.cos(4*theta)*(.32+t*.68)-(trim?.005:0):Math.cos(theta)*rz-(dress?.032:0);
      P.push(x,y,z);
      const waist=dress?Math.min(1,Math.max(0,(y-1.15)/.52)):(cape?1:0);
      if(waist===0 || waist===1) { J.push(waist,0,0,0); W.push(1,0,0,0); }
      else {J.push(0,1,0,0);W.push(1-waist,waist,0,0);}
      if(row<rows && col<cols) {
        const n=cape?cols+1:cols;
        const a=row*n+col,b=row*n+((col+1)%n);
        if(cape) I.push(a,b,a+n,a+n,b,b+n);
        else I.push(a,a+n,b,a+n,b+n,b);
      }
    }
    const a=writer.floats(Float32Array.from(P),3);
    const name=type[0].toUpperCase()+type.slice(1)+(trim?' trim':'');
    const mat=d.materials.push({name:trim?'Gold edging':'Woven '+type,doubleSided:true,
      pbrMetallicRoughness:{baseColorFactor:[...colors[trim?'trim':type],1],metallicFactor:trim?.56:0,roughnessFactor:trim?.34:.82}})-1;
    const attributes={POSITION:a,
      JOINTS_0:d.accessors.push({componentType:5121,type:'VEC4',count:J.length/4,bufferView:writer.view(new Uint8Array(J))})-1,
      WEIGHTS_0:writer.floats(Float32Array.from(W),4)};
    const indices=d.accessors.push({componentType:5123,type:'SCALAR',count:I.length,bufferView:writer.view(new Uint16Array(I))})-1;
    const mesh=d.meshes.push({name,primitives:[{attributes,indices,material:mat}]})-1;
    d.scenes[d.scene ?? 0].nodes.push(d.nodes.push({name,mesh,skin:0})-1);
  }
  for(const type of pieces) { panel(type,false);panel(type,true); }
  return writer.finish().arrayBuffer();
}
export function rolesFor(r) {
  return r.parts.map(p=>/^(Hips|Suit|Belly|Pack|Upper leg\.|Knee\.|Shin guard\.|Boot\.|Chest module)/.test(p.name) ?
    'body' : / trim$/.test(p.name) ? 'detail' : /^(Skirt|Cape|Dress)$/.test(p.name) ? p.name.toLowerCase() : 'ignore');
}
