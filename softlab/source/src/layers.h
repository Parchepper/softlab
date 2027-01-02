#pragma once
// One tree for each bound primitive. Face IDs are still those of the
// original mesh (or its proxy). Never split an object because it spans
// multiple spatial patches. The trees share the existing node arena.
void buildTrees() {
    auto part=[](int f){return points[triangles[3*f]].part;};
    auto byPart=[&](int a,int b){return part(a)<part(b);};
    if(!std::is_sorted(faces,faces+total,byPart))
        std::sort(faces,faces+total,[&](int a,int b){return part(a)==part(b)?a<b:byPart(a,b);});
    std::fill_n(panels,np,Panel{});
    groupCount=0;
    layerMask=0;
    surface::indices=triangles;surface::points=world;
    std::swap(surface::order,faces);std::swap(surface::nodes,nodes);
    used=0;std::swap(surface::used,used);
    for(int j=0;j<total;) {
        const int id=part(surface::order[j]);
        auto &p=panels[id];
        p.first=j;
        p.layer=points[triangles[3*surface::order[j]]].layer;
        layerMask|=1<<p.layer;
        while(j<total && part(surface::order[j])==id) ++j;
        p.end=j;
        p.root=surface::used++;
        surface::build(p.root,p.first,p.end);
        p.after=surface::used;
        groups[groupCount++]=id;
    }
    surface::indices=indexBuffer;
    std::swap(surface::used,used);
    std::swap(surface::nodes,nodes);std::swap(surface::order,faces);
    // Resolve inner layers before outer ones, with a stable part tie break.
    std::sort(groups,groups+groupCount,[](int a,int b){
        return panels[a].layer==panels[b].layer ? a<b : panels[a].layer<panels[b].layer;
    });
}

// The interval along an additional surface normal rejects parallel, tilted
// panels even when their axis-aligned boxes overlap. Both endpoints of
// every trajectory are included, along with vertices omitted by proxies.
inline bool near(const Panel &a,const Panel &b,float radius) {
    return a.bounds.lo.x<=b.bounds.hi.x+radius && a.bounds.hi.x+radius>=b.bounds.lo.x &&
           a.bounds.lo.y<=b.bounds.hi.y+radius && a.bounds.hi.y+radius>=b.bounds.lo.y &&
           a.bounds.lo.z<=b.bounds.hi.z+radius && a.bounds.hi.z+radius>=b.bounds.lo.z &&
           a.bottom<=b.top+radius && a.top+radius>=b.bottom;
}
void bounds(bool moving) {
    const V inf={1.e30f,1.e30f,1.e30f};
    const int *t=triangles+3*faces[0];
    const V origin=world[t[0]];
    const V axis=normalized(cross(world[t[1]]-origin,world[t[2]]-origin));
    for(int g=0;g<groupCount;g++) {
        auto &s=panels[groups[g]];
        s.bounds={inf,inf*(-1.f)};
        s.bottom=1.e30f;s.top=-1.e30f;
    }
    for(int k=0;k<rows();k++) {
        const int i=target(k);
        if(!points[i].layer)continue;
        auto &s=panels[points[i].part];
        const V a=world[i];
        const float h=dot(a-origin,axis);
        s.bounds.lo=low(s.bounds.lo,a);s.bounds.hi=high(s.bounds.hi,a);
        s.bottom=min(s.bottom,h);s.top=max(s.top,h);
        if(moving) {
            const V b=last[i]+drift;
            const float q=dot(b-origin,axis);
            s.bounds.lo=low(s.bounds.lo,b);s.bounds.hi=high(s.bounds.hi,b);
            s.bottom=min(s.bottom,q);s.top=max(s.top,q);
        }
    }
}
