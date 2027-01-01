#pragma once
// Cross-check the actual triangles rather than inferring intersections
// from signed vertex gaps. The list contains only fully linked fabric.
// Topology and the body hierarchy are immutable between bindings.
namespace panel {
using sweep::low;
using sweep::high;
int *faces;
int count, fitted;
void layout() {
    faces=nullptr;count=fitted=0;
    if(cloth::tags && top+16+nf*sizeof(int)<=510u*1024*1024) faces=reserve<int>(69,nf);
}
void bind() {
    count=fitted=0;
    if(!faces || !(panelLinks+cloth::size)) return;
    if(!cloth::size) cloth::tree();
    if(!surface::used) return;
    std::fill_n(temp,nv,0);
    for(int j=0;j<panelLinks+cloth::size;j++) temp[surfaceLinks[j].target]=1;
    int loose=nf;
    for(int f=0;f<nf;f++){
        const int *a=indexBuffer+3*f;
        if(temp[a[0]] && temp[a[1]] && temp[a[2]]) {
            if(cloth::tags[a[0]]==2) faces[fitted++]=f;
            else if(cloth::tags[a[0]]==4) faces[--loose]=f;
        }
    }
    std::fill_n(temp,nv,0);
    count=fitted+nf-loose;
    if(loose<nf) std::memmove(faces+fitted,faces+loose,(nf-loose)*sizeof(int));
}
// A proper crossing has a segment piercing the interior of the other
// triangle. Coplanar contact, grazing edges and zero-area faces do not
// count as penetration. Test both edge directions in either winding.
struct Tri {
    V a,b,c,lo,hi;
    explicit Tri(const int *t):a(world[t[0]]),b(world[t[1]]),c(world[t[2]]),
        lo(low(a,low(b,c))),hi(high(a,high(b,c))) {}
    bool overlaps(V l,V h) const {
        return lo.x<=h.x && lo.y<=h.y && lo.z<=h.z && hi.x>=l.x && hi.y>=l.y && hi.z>=l.z;
    }
};
inline bool pierces(const Tri &face,const Tri &edge) {
    const V u=face.b-face.a,v=face.c-face.a,n=cross(u,v);
    const V a=edge.a-face.a,b=edge.b-face.a,c=edge.c-face.a;
    const float x=dot(a,n),y=dot(b,n),z=dot(c,n);
    if(min(x,min(y,z))>=0 || max(x,max(y,z))<=0) return false;
    const float area=dot(n,n);
    if(!(area>1.e-24f)) return false;
    auto hit=[&](V p,V q,float h,float k){
        if((h<0)==(k<0)) return false;
        const float t=h/(h-k);
        if(!(t>1.e-6f && t<.999999f)) return false;
        const V d=p+(q-p)*t;
        const float s=dot(cross(d,v),n),r=dot(cross(u,d),n);
        return s>area*1.e-6f && r>area*1.e-6f && s+r<area*.999999f;
    };
    return hit(a,b,x,y) || hit(b,c,y,z) || hit(c,a,z,x);
}
// A small inward shell keeps shallow contacts from switching on and
// off between keys. Only the correction pass uses this allowance.
// Verification always tests the original, unexpanded triangles.
inline bool close(const Tri &t,const Tri &skin,bool reversed,float margin) {
    const V normal=cross(skin.b-skin.a,skin.c-skin.a);
    const float sq=dot(normal,normal);
    if(!(sq>1.e-24f)) return false;
    const V n=normal*((reversed?-1.f:1.f)/std::sqrt(sq));
    const float d=min(dot(t.a-skin.a,n),min(dot(t.b-skin.a,n),dot(t.c-skin.a,n)));
    if(d<0 || d>=margin) return false;
    Tri other=t;
    const V pad=n*margin;
    other.a-=pad;other.b-=pad;other.c-=pad;
    return pierces(skin,other) || pierces(other,skin);
}
template<class Visitor> void visit(int id,const Tri &t,Visitor &found,float margin=0) {
    const auto &node=surface::nodes[id];
    if(!t.overlaps(node.lo,node.hi)) return;
    if(!node.size) {
        visit(node.first,t,found,margin);visit(node.first+1,t,found,margin);
        return;
    }
    for(int j=node.first;j<node.first+node.size;j++) {
        const int *w=indexBuffer+3*surface::order[j];
        const Tri skin(w);
        if(t.overlaps(skin.lo,skin.hi) && (pierces(skin,t) || pierces(t,skin) ||
            (margin>0 && close(t,skin,cloth::tags[w[0]]==65,margin)))) found(w,skin);
    }
}
inline V direction(int i) {
    const auto &l=surfaceLinks[queue[rep[i]]];
    const int *w=indexBuffer+3*faceOf(l);
    return normalized(cross(world[w[1]]-world[w[0]],world[w[2]]-world[w[0]]))*(l.face<0?-1.f:1.f);
}
// The linked probes can miss a second surface entering the middle of
// a panel (an elbow is a common example). Only swept correction opts
// into this pass. Keep the discrete lift, cap the total displacement
// and revisit just the triangles incident to a change in the last pass.
// temp and projected are per-vertex scratch until drawing resumes.
void resolve() {
    if(!fitted || !(contactCap>0) || contactMode!=2 || !surface::used || !sweep::active) return;
    if(!cloth::size) cloth::refit();
    // A partial weld can be unlinked at a material or binding boundary.
    // Never apply a correction to a representative outside this binding.
    for(int j=0;j<panelLinks;++j) {
        const int i=surfaceLinks[j].target;
        if(i==rep[i]) temp[i]=1;
        else queue[i]=-2; // linked seam copy, outside the representative map
    }
    for(int j=0;j<panelLinks;++j) {
        const int i=rep[surfaceLinks[j].target];
        if(!temp[i]) queue[i]=-1;
    }
    for(int pass=0;pass<7;pass++) {
        for(int j=0;j<panelLinks;j++) {
            const int i=surfaceLinks[j].target;
            temp[rep[i]]=0;
            projected[rep[i]]={};
        }
        bool found=false;
        for(int k=0;k<fitted;k++) {
            const int *t=indexBuffer+3*faces[k];
            if(pass && scratch[rep[t[0]]]<=0 && scratch[rep[t[1]]]<=0 && scratch[rep[t[2]]]<=0) continue;
            if(queue[rep[t[0]]]<0 || queue[rep[t[1]]]<0 || queue[rep[t[2]]]<0) continue;
            Tri garment(t);
            const float margin=min(mm*1.35f,.50f*min(goalGap(t[0]),min(goalGap(t[1]),goalGap(t[2]))));
            const V pad={margin,margin,margin};
            garment.lo-=pad;garment.hi+=pad;
            auto respond=[&](const int *w,const Tri &skin){
                found=true;
                const V axis=normalized(cross(skin.b-skin.a,skin.c-skin.a))*(cloth::tags[w[0]]==65?-1.f:1.f);
                for(int a=0;a<3;a++) {
                    const int i=rep[t[a]];
                    if(mobility(i)<=0) continue;
                    const V dir=direction(i);
                    V n=axis;
                    if(dot(n,dir)<0)n=normalized(n-dir*dot(n,dir));
                    const float dist=dot(world[i]-skin.a,axis);
                    const float target=goalGap(i);
                    const float amount=min(contactCap*.5f,max(.1f*target,target-dist));
                    projected[i]+=n*amount;
                    ++temp[i];
                }
            };
            visit(0,garment,respond,margin);
        }
        if(!found) break;
        for(int j=0;j<panelLinks;j++) {
            const int i=surfaceLinks[j].target;
            if(i!=rep[i]) continue;
            // Positive marks a point moved by a previous pass or the
            // discrete solver. Negative keeps the count without rechecking.
            const bool counted=scratch[i]!=0;
            scratch[i]=counted ? -1.f : 0.f;
            if(!temp[i]) continue;
            const V base=sweep::attachment(j,i);
            const V d=world[i]-base;
            const float free=mobility(i),cap=contactCap*free;
            V push=projected[i]*(free/temp[i]);
            temp[i]=0;
            const V dir=direction(i);
            const float slope=dot(dir,push);
            if(slope<0) push-=dir*slope;
            const float retain=std::clamp(dot(d,dir),0.f,cap);
            V next=limit(d+push,cap);
            if(dot(next,dir)<retain) {
                const V tangent=next-dir*dot(next,dir);
                next=dir*retain+limit(tangent,std::sqrt(max(0.f,cap*cap-retain*retain)));
            }
            const V q=next-d;
            if(dot(q,q)<=mm*mm*1.e-10f) continue;
            scratch[i]=1;
            const bool capped=norm(d+push)>cap+mm*.0002f;
            hits.peak=max(hits.peak,norm(next));
            int b=i;
            do {
                if((b!=i && queue[b]!=-2) || mobility(b)<=0) {
                    b=seam[b];
                    continue;
                }
                if(!counted) ++hits.moved;
                if(contactFlags) {
                    if(capped && contactFlags[b]!=3) ++hits.capped;
                    contactFlags[b]=max(contactFlags[b],(unsigned char)(capped ? 3 : 2));
                }
                world[b]+=q*(mobility(b)/free);
                normal[b]+=q*(1.f/free);
                b=seam[b];
            }while(b!=i);
            sweep::remeasure=true;
        }
    }
}

int first;
int audit() {
    first=-1;
    if(!count || !totalLinks || !surface::used) return -1;
    if(!cloth::size) cloth::refit();
    int pairs=0;
    for(int k=0;k<count;k++) {
        const int *t=indexBuffer+3*faces[k];
        auto add=[&](const int *,const Tri &){if(!pairs) first=t[0];++pairs;};
        visit(0,Tri(t),add);
    }
    return pairs;
}
}
extern "C" {
EMSCRIPTEN_KEEPALIVE void ch_panel_bind() {panel::bind();}
EMSCRIPTEN_KEEPALIVE int ch_panel_crossings() {return panel::audit();}
EMSCRIPTEN_KEEPALIVE int ch_panel_first() {return panel::first;}
}
