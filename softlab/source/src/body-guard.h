#pragma once
// Body response is evaluated before fabric-to-fabric response. A lining
// can push a coat right through a different limb after the original
// check. Guard only the extra motion, using the current body as a static
// obstacle. The accepted displacement is what enters playback and baking.
namespace fabric {
void traceBody(int id,sweep::Query &q) {
    const auto &n=surface::nodes[id];
    if(!overlaps({q.lo,q.hi},n.lo,n.hi))return;
    if(!n.size) {
        traceBody(n.first,q);traceBody(n.first+1,q);
    } else for(int j=n.first;j<n.first+n.size;++j)
        sweep::crossing(surface::order[j],q,world,0);
}
inline V origin(int i) { return grip>0 ? projected[i] : points[i].base; }
inline bool displaced(int i) {
    const auto &p=points[rep[i]];
    return dot(p.shift,p.shift)+dot(p.skin,p.skin)>0;
}
void reduceShift(int i,float factor) {
    auto &p=points[i];
    p.flags|=4|bodyStop;
    p.shift=p.shift*factor;p.skin=p.skin*factor;
    int v=i;
    do {
        if(points[v].row>=0)world[v]=(origin(v)+p.skin)+p.shift;
        v=seam[v];
    }while(v!=i);
}
void guardBody() {
    if(!surface::used)return;
    bool moved=false;
    for(int k=0;k<rows();k++) {
        const int i=target(k);
        if(rep[i]!=i || !displaced(i))continue;
        const V a=origin(i),b=world[i],d=b-a;
        if(dot(d,d)<mm*mm*1.e-8f)continue;
        const float length=norm(d);
        if(k>=panelLinks && cloth::sameProbe(k-panelLinks,a)) {
            const float gap=std::abs(cloth::probes[k-panelLinks].gap);
            if(gap<1.e15f && gap>length+.001f*mm) {moved=true;continue;}
        }
        sweep::Query hit={a,b,d,low(a,b),high(a,b),length,2,-1,{},0};
        traceBody(0,hit);
        if(hit.face>=0) {
            const float approach=-dot(d,hit.normal);
            if(approach>0)reduceShift(i,unit(hit.time-max(.001f*mm,goalGap(i))/approach));
        }
        moved|=displaced(i);
    }
    if(!moved || !panel::count)return;
    // A narrow limb can also enter the middle of the triangle. Restrict
    // only new crossings, never unconditionally restore a clipped input.
    // Reduce shared corners together, then revisit affected neighbours.
    for(int pass=0;pass<2;++pass) {
        for(int k=0;k<rows();k++)scratch[rep[target(k)]]=1;
        bool limit=false;
        for(int j=0;j<panel::count;++j) {
            const int *t=indexBuffer+3*panel::faces[j];
            if(!displaced(t[0]) && !displaced(t[1]) && !displaced(t[2]))continue;
            if(pass && !((points[rep[t[0]]].flags|points[rep[t[1]]].flags|points[rep[t[2]]].flags)&bodyStop))continue;
            const panel::Tri now(t);
            const int row=points[t[0]].row-panelLinks;
            if(row>=0 && cloth::sameProbe(row,origin(t[0]))) {
                const float gap=std::abs(cloth::probes[row].gap);
                const V d=origin(t[0]);
                const float bound=gap-.001f*mm;
                if(gap<1.e15f && bound>0 && bound*bound>max(dot(now.a-d,now.a-d),
                    max(dot(now.b-d,now.b-d),dot(now.c-d,now.c-d)))) continue;
            }
            auto check=[&](const int *,const panel::Tri &skin) {
                panel::Tri old=now;
                old.a=origin(t[0]);old.b=origin(t[1]);old.c=origin(t[2]);
                const auto cuts=[&](const panel::Tri &q){
                    return panel::pierces(skin,q)||panel::pierces(q,skin);
                };
                if(cuts(old))return;
                float safe=0,hit=1;
                for(int n=0;n<6;n++) {
                    const float m=(safe+hit)*.5f;
                    panel::Tri q=old;
                    q.a+=(now.a-old.a)*m;q.b+=(now.b-old.b)*m;q.c+=(now.c-old.c)*m;
                    if(cuts(q))hit=m;else safe=m;
                }
                for(int v=0;v<3;v++) {
                    const int i=rep[t[v]];
                    scratch[i]=min(scratch[i],max(0.f,safe-.016f));
                }
                limit=true;
            };
            panel::visit(0,now,check);
        }
        if(!limit)break;
        for(int k=0;k<rows();k++) {
            const int i=target(k);
            if(i==rep[i] && scratch[i]<1 && displaced(i))reduceShift(i,scratch[i]);
        }
    }
}
}
