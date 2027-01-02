#pragma once
// Descend overlapping subtrees together. An identical node pair expands
// into just three child pairs. No per-triangle restart from the root.
void collideNodes(int a,int b,bool same,bool moving,bool canPierce) {
    const auto &u=nodes[a],&v=nodes[b];
    const bool diagonal=a==b;
    const V pad={gap,gap,gap};
    if(!diagonal && !overlaps({u.lo,u.hi},v.lo-pad,v.hi+pad)) return;
    if(!u.size || !v.size) {
        if(diagonal) {
            collideNodes(u.first,u.first,true,moving,canPierce);
            collideNodes(u.first,u.first+1,true,moving,canPierce);
            collideNodes(u.first+1,u.first+1,true,moving,canPierce);
        } else if(!u.size && (v.size || dot(u.hi-u.lo,u.hi-u.lo)>=dot(v.hi-v.lo,v.hi-v.lo))) {
            collideNodes(u.first,b,same,moving,canPierce);
            collideNodes(u.first+1,b,same,moving,canPierce);
        } else {
            collideNodes(a,v.first,same,moving,canPierce);
            collideNodes(a,v.first+1,same,moving,canPierce);
        }
        return;
    }
    for(int j=u.first;j<u.first+u.size;++j) {
        const int f=faces[j];
        const auto &q=geometry[f].bounds;
        const Box range={q.lo-pad,q.hi+pad};
        if(!diagonal && !overlaps(range,v.lo,v.hi))continue;
        for(int k=diagonal?j+1:v.first;k<v.first+v.size;++k) {
            const int g=faces[k];
            const auto &w=geometry[g].bounds;
            if(!overlaps(range,w.lo,w.hi))continue;
            const bool overlap=canPierce && overlaps(q,w.lo,w.hi);
            pair(min(f,g),max(f,g),moving && overlap,same,overlap);
        }
    }
}
