// Check affected nodes only. Imported animation channels on unrelated nodes
// can have extensions or encodings we don't need to interpret here.
export function verifyShapeTracks(doc, groups) {
  const sizes=new Map();
  const fail=(label,reason)=>{
    throw Error('GLB check failed for '+label+'. '+reason+' Re-export the source rig with consistent shape keys across its materials, then retry.');
  };
  for (const [id,{width,old}] of groups) {
    const node=doc.nodes[id], mesh=doc.meshes[node?.mesh];
    const label=node?.name || mesh?.name || 'mesh '+id;
    if(!Number.isInteger(width) || width<=old || !mesh?.primitives?.length ||
       mesh.weights?.length!==width || (node.weights && node.weights.length!==width) ||
       mesh.extras?.targetNames?.length!==width)fail(label,'The shape list and default weights disagree.');
    for(const part of mesh.primitives){
      const vertices=doc.accessors[part.attributes.POSITION]?.count;
      if(!vertices || part.targets?.length!==width)fail(label,'Material sections have different shape counts.');
      for(let k=old;k<width;k++){
        const target=part.targets[k];
        for(const attribute of ['POSITION','NORMAL']){
          if(attribute==='NORMAL' && target?.NORMAL==null)continue;
          const a=doc.accessors[target?.[attribute]];
          if(!a || a.type!=='VEC3' || a.count!==vertices || a.componentType!==5126)
            fail(label,'A generated shape does not match its mesh.');
        }
      }
    }
    sizes.set(id,width);
  }
  let tracks=0;
  for (const anim of doc.animations) {
    const seen=new Set(),label=anim.name || 'animation';
    for(const c of anim.channels) {
      const id=c.target.node;
      if(c.target.path!=='weights'|| !sizes.has(id))continue;
      if(seen.has(id))fail(label,'More than one weight track targets the same mesh.');
      const s=anim.samplers[c.sampler];
      const times=doc.accessors[s?.input],weights=doc.accessors[s?.output];
      const rows=s?.interpolation==='CUBICSPLINE'?3:1;
      if(!times?.count || times.type!=='SCALAR' || times.componentType!==5126 ||
          weights?.type!=='SCALAR' || weights.componentType!==5126 ||
          weights.count!==times.count*rows*sizes.get(id))
        fail(label,'Weight samples do not match the key times and shape count.');
      seen.add(id);
      tracks++;
    }
    if(seen.size!==sizes.size)fail(label,'A missing weight track could leave shapes active when switching clips.');
  }
  return {tracks,meshes:sizes.size,animations:doc.animations.length};
}
export function trackSummary({tracks,meshes,animations}) {
  return tracks+' weight '+(tracks===1?'track':'tracks')+' checked across '+animations+
    (animations===1?' animation':' animations')+' and '+meshes+(meshes===1?' mesh.':' meshes.');
}
