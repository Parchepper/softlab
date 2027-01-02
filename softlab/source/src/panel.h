#pragma once
// Cross-check the actual triangles rather than inferring intersections
// from signed vertex gaps. The list contains only fully linked fabric.
// Topology and the body hierarchy are immutable between bindings.
namespace panel {
using sweep::low;
using sweep::high;
int *faces,*head,*next;
void neighbours(){
    head=nullptr;
    if(faces && top+32+(nv+3*nf)*sizeof(int)<=510u*1024*1024) {
        head=reserve<int>(71,nv);
        next=reserve<int>(72,3*nf);
    }
}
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
    if(head && fitted) {
        std::fill_n(head,nv,-1);
        for(int k=0;k<3*fitted;k++){
            const int i=rep[indexBuffer[3*faces[k/3]+k%3]];
            next[k]=head[i];head[i]=k;
        }
    }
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
template<class Visitor> inline void tryLeaf(const surface::Node &node,const Tri &t,Visitor &found,float margin) {
    for(int j=node.first;j<node.first+node.size;j++) {
        const int *w=indexBuffer+3*surface::order[j];
        const Tri skin(w);
        if(t.overlaps(skin.lo,skin.hi) && (pierces(skin,t) || pierces(t,skin) ||
            (margin>0 && close(t,skin,cloth::tags[w[0]]==65,margin)))) found(w,skin);
    }
}

#if defined(__wasm_simd128__)
template<class Visitor> void visitWide(const Tri &t,Visitor &found,float margin) {
    // Current-pose boxes stay tight after the continuous solver expands
    // its own bounds. Push children in reverse so the correction votes
    // accumulate in exactly the same order as the binary traversal.
    using namespace cloth::wide;
    int stack[48],count=0;
    int id=0;
    for(;;){
        if(id>=0){
            const auto &g=groups[id];
            const auto &q=g.a;
            const auto overlap=[](float a,float b,const float *lo,const float *hi){
                return wasm_v128_and(wasm_f32x4_le(wasm_v128_load(lo),wasm_f32x4_splat(b)),
                                     wasm_f32x4_ge(wasm_v128_load(hi),wasm_f32x4_splat(a)));
            };
            const auto x=overlap(t.lo.x,t.hi.x,q.lx,q.hx);
            const auto y=overlap(t.lo.y,t.hi.y,q.ly,q.hy);
            const auto z=overlap(t.lo.z,t.hi.z,q.lz,q.hz);
            int mask=wasm_i32x4_bitmask(wasm_v128_and(wasm_v128_and(x,y),z));
            while(mask){
                const int k=31-__builtin_clz(mask);
                mask^=1<<k;
                stack[count++]=g.child[k];
            }
        }else{
            tryLeaf(surface::nodes[~id],t,found,margin);
        }
        if(!count)break;
        id=stack[--count];
    }
}
#endif
template<class Visitor> void visit(int id,const Tri &t,Visitor &found,float margin=0) {
#if defined(__wasm_simd128__)
    if(!id && cloth::wide::ready && cloth::size && cloth::usePatches && !cloth::staleBounds){
        visitWide(t,found,margin);return;
    }
#endif
    const auto &node=surface::nodes[id];
    if(!t.overlaps(node.lo,node.hi)) return;
    if(!node.size) {
        visit(node.first,t,found,margin);visit(node.first+1,t,found,margin);
        return;
    }
    tryLeaf(node,t,found,margin);
}
inline V direction(int i) {
    const auto &l=surfaceLinks[queue[rep[i]]];
    const int *w=indexBuffer+3*faceOf(l);
    return normalized(cross(world[w[1]]-world[w[0]],world[w[2]]-world[w[0]]))*(l.face<0?-1.f:1.f);
}
// A crease can trap a fitted panel between two differently oriented
// skin surfaces. Averaging their normals can leave a corner against its
// travel limit. Try sliding along the fold, accepting a move only when
// it reduces actual crossings across the entire welded one-ring.
void settle() {
    if(!head) return;
    // Limit the cost per pose even on heavily interpenetrating meshes.
    int budget=5000;
    for(int iteration=0;iteration<2;iteration++) {
        bool changed=false;
        for(int j=0;j<panelLinks && budget>0;++j) {
            const int i=surfaceLinks[j].target;
            if(i!=rep[i] || scratch[i]==0 || queue[i]<0 || head[i]<0)continue;
            const float free=mobility(i),cap=contactCap*free;
            if(free<=0)continue;
            bool uniform=true;
            for(int v=seam[i];v!=i;v=seam[v]) {
                if(queue[v]!=-2 || mobility(v)!=free) {uniform=false;break;}
            }
            if(!uniform)continue;
            const V base=sweep::attachment(j,i),d=world[i]-base,dir=direction(i);
            const int *face=indexBuffer+3*faceOf(surfaceLinks[j]);
            const float safe=max(0.f,goalGap(i)-dot(base-world[face[0]],dir));
            const float floor=std::clamp(dot(d,dir),0.f,cap);
            const float retain=min(floor,safe);
            const float travel=cap*.6f;
            V best=d,force={};
            float cost=0;
            auto score=[&](V shift,int limitScore,bool collect){
                int pairs=0;
                for(int h=head[i];h>=0;h=next[h]) {
                    if(--budget<0) return limitScore+1;
                    const int *t=indexBuffer+3*faces[h/3];
                    const int v=t[h%3];
                    Tri garment(t);
                    const V delta=shift;
                    const V old=cross(garment.b-garment.a,garment.c-garment.a);
                    if(h%3==0)garment.a+=delta;
                    if(h%3==1)garment.b+=delta;
                    if(h%3==2)garment.c+=delta;
                    if(!collect && dot(old,cross(garment.b-garment.a,garment.c-garment.a))<=0) return limitScore+1;
                    garment.lo=low(garment.a,low(garment.b,garment.c));
                    garment.hi=high(garment.a,high(garment.b,garment.c));
                    auto add=[&](const int *w,const Tri &skin){
                        pairs++;
                        if(collect) {
                            const V n=normalized(cross(skin.b-skin.a,skin.c-skin.a))*(cloth::tags[w[0]]==65?-1.f:1.f);
                            force+=n*min(cap,max(mm*.5f,goalGap(i)-dot(world[v]-skin.a,n)));
                        }
                    };
                    visit(0,garment,add);
                    if(pairs>limitScore) break;
                }
                return pairs;
            };
            int hitsHere=score({},1000000,true);
            if(!hitsHere || budget<=0)continue;
            const int initial=hitsHere;
            auto tryShift=[&](V u){
                if(budget<=0)return;
                const float z=std::clamp(dot(u,dir),retain,cap);
                const V tang=u-dir*dot(u,dir);
                V a=dir*z+limit(tang,std::sqrt(max(0.f,cap*cap-z*z)));
                a=d+limit(a-d,travel);
                const float len=dot(a-d,a-d);
                if(len<mm*mm*.0001f || (!hitsHere && len>=cost))return;
                const int n=score(a-d,hitsHere,false);
                if(n<hitsHere || (n==hitsHere && len<cost)){hitsHere=n;cost=len;best=a;}
            };
            const V tangent=normalized(force-dir*dot(force,dir));
            const V crossAxis=cross(dir,tangent);
            tryShift(d+force*(1.f/initial));
            tryShift(d+tangent*(travel*.45f));
            tryShift(d+tangent*travel);
            tryShift(d+dir*travel);
            tryShift(dir*retain+tangent*travel);
            tryShift(d+(tangent+crossAxis)*(travel*.6f));
            tryShift(d+(tangent-crossAxis)*(travel*.6f));
            tryShift(d-tangent*(travel*.5f));
            tryShift(d-dir*travel);
            if(hitsHere==initial)continue;
            const V q=best-d;
            hits.peak=max(hits.peak,norm(best));
            int b=i;
            do {
                world[b]+=q;
                normal[b]+=q*(1.f/free);
                b=seam[b];
            }while(b!=i);
            sweep::remeasure=changed=true;
        }
        if(!changed)break;
    }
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
        if(!found) return;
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
    settle();
}

// A coarse loose triangle can cover a narrow limb without any of its
// corners touching it. This projection only affects the displayed or
// recorded pose. Integration ticks skipped by fast seeks do not render,
// so feeding it back into structural velocity would bias the next pose.
void loose() {
    if(count==fitted || !cloth::size || contactMode!=2 || !sweep::active ||
       !surface::used || !(contactCap>0)) return;
    for(int pass=0;pass<3;++pass) {
        for(int j=0;j<cloth::size;++j) {
            const int i=cloth::row(j).target;
            if(i==rep[i]) { projected[i]={}; temp[i]=0; }
        }
        bool any=false;
        for(int k=fitted;k<count;++k) {
            const int *t=indexBuffer+3*faces[k];
            if(pass && !scratch[rep[t[0]]] && !scratch[rep[t[1]]] && !scratch[rep[t[2]]]) continue;
            const Tri garment(t);
            // The nearest-surface distance is a bound over the entire
            // face once travel and the distance to both other corners
            // are accounted for. Unknown distances require a full query.
            const float gap=std::abs(gaps[t[0]].before);
            const float lower=gap-contactCap-mm*.01f;
            if(gap<1.e15f && lower>0) {
                const V ab=garment.b-garment.a,ac=garment.c-garment.a;
                if(lower*lower>max(dot(ab,ab),dot(ac,ac))) continue;
            }
            auto respond=[&](const int *w,const Tri &skin) {
                const V n=normalized(cross(skin.b-skin.a,skin.c-skin.a))*(cloth::tags[w[0]]==65?-1.f:1.f);
                for(int h=0;h<3;++h) {
                    const int v=t[h],i=rep[v];
                    if(mobility(i)<=0)continue;
                    const float need=goalGap(v)-dot(world[v]-skin.a,n);
                    if(need<=0) continue;
                    projected[i]+=n*min(need,contactCap);
                    ++temp[i];any=true;
                }
            };
            visit(0,garment,respond);
        }
        if(!any)break;
        bool changed=false;
        for(int j=0;j<cloth::size;++j) {
            const int i=cloth::row(j).target;
            if(i!=rep[i]) continue;
            scratch[i]=0;
            if(!temp[i])continue;
            const float free=mobility(i);
            const V origin=pose[i]+weighted[i]*free+cloth::points[j].d;
            const V prev=world[i]-origin;
            const V want=prev+projected[i]*(free/temp[i]);
            temp[i]=0;
            const V delta=limit(want,contactCap*free)-prev;
            if(dot(delta,delta)<mm*mm*1.e-9f)continue;
            V axis={};
            const float oldGap=cloth::sample(j,world[i],axis);
            const float after=cloth::sample(j,world[i]+delta,axis);
            if(after<min(oldGap,0.f)-.001f*mm)continue;
            const bool capped=norm(want)>contactCap*free+mm*.0002f;
            scratch[i]=1;changed=true;
            int v=i;
            do {
                if(mobility(v)>0 && cloth::tags[v]==4) {
                    if(!contactFlags[v])++hits.moved;
                    if(capped && contactFlags[v]!=3) ++hits.capped;
                    contactFlags[v]=max(contactFlags[v],(unsigned char)(capped?3:2));
                    world[v]+=delta*(mobility(v)/free);
                    gaps[v].after=after;
                }
                v=seam[v];
            }while(v!=i);
            hits.peak=max(hits.peak,norm(prev+delta));
        }
        if(!changed)break;
    }
}


int first;
int audit(int start=0,int end=0,U marker=0) {
    first=-1;
    if(!count || !totalLinks || !surface::used) return -1;
    if(!cloth::size || cloth::staleBounds) cloth::refit();
    int pairs=0;
    bool checked=false;
    for(int k=0;k<count;k++) {
        const int *t=indexBuffer+3*faces[k];
        if(marker && (t[0]<start || t[0]>=end)) continue;
        checked=true;
        auto add=[&](const int *,const Tri &){
            if(!pairs) first=t[0];
            ++pairs;
            if(marker) for(int i=0;i<3;i++) heat[t[i]]=marker;
        };
        visit(0,Tri(t),add);
    }
    return checked ? pairs : -1;
}
}
extern "C" {
EMSCRIPTEN_KEEPALIVE void ch_panel_bind() {panel::bind();}
EMSCRIPTEN_KEEPALIVE int ch_panel_crossings() {return panel::audit();}
EMSCRIPTEN_KEEPALIVE int ch_panel_first() {return panel::first;}
}
