// A fitted training vest with separate edging. Reuse Mica's existing GLB
// attributes so the fixture exercises skinning, mesh order and UV-free data.
import { GLBWriter } from '../web/glb-writer.js';

export async function fitted(source,inset=0) {
  const writer = new GLBWriter(source.slice(0)), d = writer.doc;
  const core = d.nodes.find(n=>n.name==='Belly');
  const base = d.meshes[core.mesh].primitives[0];
  const attr = (name, T, size) => {
    const a=d.accessors[base.attributes[name]], b=d.bufferViews[a.bufferView];
    return new T(writer.chunks[0].buffer,writer.chunks[0].byteOffset + b.byteOffset + (a.byteOffset || 0),a.count*size);
  };
  const pos=attr('POSITION',Float32Array,3), joints=attr('JOINTS_0',Uint8Array,4), weights=attr('WEIGHTS_0',Float32Array,4);
  const root=d.nodes.find(n=>n.name==='Mica');
  function patch(name, bands, color, distance) {
    const P=[],J=[],W=[],I=[];
    for(const [lo,hi] of bands) {
      const first=P.length/3, cols=17;
      for(let row=lo;row<=hi;row++) for(let col=1;col<=cols;col++){
        const i=row*36+col;
        const dent=inset*Math.max(0,1-((col-9)/6)**2-((row-9)/5)**2);
        P.push(pos[3*i],pos[3*i+1],pos[3*i+2]+distance-dent);
        J.push(...joints.subarray(i*4,i*4+4));
        W.push(...weights.subarray(i*4,i*4+4));
        if(col<cols && row<hi) {
          const k=first+(row-lo)*cols+col-1;
          I.push(k,k+cols,k+1,k+1,k+cols,k+cols+1);
        }
      }
    }
    const bytes=new Uint8Array(J), tris=new Uint16Array(I);
    const attributes={
      POSITION:writer.floats(Float32Array.from(P),3),
      JOINTS_0:d.accessors.push({componentType:5121,type:'VEC4',count:J.length/4,bufferView:writer.view(bytes)})-1,
      WEIGHTS_0:writer.floats(Float32Array.from(W),4)
    };
    const indices=d.accessors.push({componentType:5123,type:'SCALAR',count:I.length,bufferView:writer.view(tris)})-1;
    const mesh=d.meshes.push({name,primitives:[{attributes,indices,material:d.materials.findIndex(m=>m.name===color)}]})-1;
    root.children.push(d.nodes.push({name,mesh,skin:core.skin})-1);
  }
  patch('Training vest',[[5,13]],'Navy',.009);
  patch('Mint trim',[[6,7],[12,13]],'Mint',.012);
  return writer.finish().arrayBuffer();
}
