#pragma once
// Two-sided fabric contacts. A garment is one bound mesh primitive. This
// hierarchy owns only fabric triangles, separate from the body contact BVH.
namespace fabric {
constexpr int edgeStop=1<<16,bodyStop=1<<17;
void guardBody();
using sweep::low;
using sweep::high;
struct Point {
    V base,shift,sum,skin;
    float votes,free;
    int part,layer,row,flags;
    uint32_t neighbours;
};
struct Report {
    int self,between,blocked,capped,crossed,moved,dragged,gripped,refined,danger,extra,edges,guarded;
    float peak;
};
struct Box {V lo,hi;};
struct Face {Box bounds; V normal; unsigned char features; bool revisit;};
Face *geometry;
struct Panel {
    int first,end,root,after,layer;
    Box bounds;
    float bottom,top;
    bool ready;
    uint64_t candidates;
};
Panel *panels;
int *groups,groupCount,layerMask;
bool cascade;
V drift;
Point *points;
V *last;
surface::Node *nodes;
int *faces;
int used,total,original,mode,passes;
#if defined(__wasm_simd128__)
// surface::build creates leaves of at most eight triangles. Transpose
// their swept bounds once per refit for two four-wide intersection tests.
// The candidate mask is consumed in the same order as the scalar loop.
struct Leaf {
    struct Four {
        alignas(16) float lx[4],ly[4],lz[4],hx[4],hy[4],hz[4];
        inline int hits(V lo,V hi) const {
            const auto test=[](float q,float t,const float *l,const float *h) {
                return wasm_v128_and(wasm_f32x4_ge(wasm_f32x4_splat(t),wasm_v128_load(l)),
                                     wasm_f32x4_le(wasm_f32x4_splat(q),wasm_v128_load(h)));
            };
            const auto x=test(lo.x,hi.x,lx,hx),y=test(lo.y,hi.y,ly,hy),z=test(lo.z,hi.z,lz,hz);
            return wasm_i32x4_bitmask(wasm_v128_and(x,wasm_v128_and(y,z)));
        }
    } a[2];
    inline void set(int slot,Box b) {
        auto &v=a[slot>>2];
        const int j=slot&3;
        v.lx[j]=b.lo.x;v.ly[j]=b.lo.y;v.lz[j]=b.lo.z;
        v.hx[j]=b.hi.x;v.hy[j]=b.hi.y;v.hz[j]=b.hi.z;
    }
    inline int hits(Box b,float gap) const {
        const V d={gap,gap,gap};
        const V lo=b.lo-d,hi=b.hi+d;
        return a[0].hits(lo,hi)|(a[1].hits(lo,hi)<<4);
    }
};
Leaf *leaves;
#endif
int *triangles,*firstEdge,*neighbour;
float gap,cap,minimum,friction,grip;
bool sliding,adaptive,critical;
bool self,between,ready,seed,hasPairs;
inline bool needsStep() { return grip>0 || (mode && hasPairs); }
Report report;
inline bool active() { return mode || grip>0; }
inline bool correcting() { return mode==2 || grip>0; }
inline int rows() { return active() ? panelLinks+cloth::size : 0; }
inline int target(int k) { return surfaceLinks[k].target; }
inline V delta(int i) { const auto &p=points[rep[i]];return p.shift+p.skin; }
#include "proxy.h"
#include "layers.h"
#include "refine.h"
inline int nodeCapacity() { return nf/2+np+2; }
void layout() {
    mode=0;grip=0;points=nullptr;
    const int n=nodeCapacity();
    const size_t cost=nv*(sizeof(Point)+sizeof(V))+sizeof(surface::Node)*n+
        nf*(sizeof(int)+sizeof(Face))+np*(sizeof(Panel)+sizeof(int))+112;
    if(!cloth::tags || !gaps || top+cost>510u*1024*1024) return;
    points=reserve<Point>(55,nv);
    last=reserve<V>(56,nv);
    faces=reserve<int>(57,nf);
    nodes=reserve<surface::Node>(58,n);
    geometry=reserve<Face>(59,nf);
    groups=reserve<int>(60,np);
    panels=reserve<Panel>(61,np);
}
void reset() {
    ready=seed=false;report={};
}
void build() {
    for(int i=0;i<nv;i++) {points[i].row=-1;points[i].skin=points[i].shift={};points[i].flags=0;}
    for(int k=0;k<rows();k++) {
        const int i=target(k);
        points[i].row=k;
    }
    hasPairs=false;
    used=original=total=0;
    proxy::reduced=false;
    refine::count=0;refine::skipped=false;
    if(!mode) return;
    for(int f=0;f<nf;f++) {
        const int *t=indexBuffer+3*f;
        const auto &a=points[t[0]],&b=points[t[1]],&c=points[t[2]];
        if(!a.layer || a.row<0 || b.row<0 || c.row<0 ||
            points[rep[t[0]]].row<0 || points[rep[t[1]]].row<0 || points[rep[t[2]]].row<0 ||
            a.part!=b.part || a.part!=c.part ||
            rep[t[0]]==rep[t[1]] || rep[t[1]]==rep[t[2]] || rep[t[2]]==rep[t[0]]) continue;
        faces[total++]=f;
    }
    original=total;
    hasPairs=self && total>1;
    if(!hasPairs && between && total>1) {
        const int part=points[indexBuffer[3*faces[0]]].part;
        for(int j=1;j<total;j++) if(points[indexBuffer[3*faces[j]]].part!=part) {hasPairs=true;break;}
    }
    if(!hasPairs) return;
    if(adaptive && between && mode==2 && proxy::quality && refine::tree)
        std::copy_n(faces,original,refine::order);
    proxy::reduced=proxy::make(original);
    refine::build();
    triangles=proxy::reduced ? proxy::triangles : indexBuffer;
    firstEdge=proxy::reduced ? proxy::offsets : start;
    neighbour=proxy::reduced ? proxy::edges : link;
    for(int k=0;k<rows();k++) {
        const int i=target(k);
        points[i].neighbours=0;
        for(int j=firstEdge[i];j<firstEdge[i+1];++j) points[i].neighbours|=1u<<(neighbour[j]&31);
    }
    // Give each welded vertex and undirected edge one owner. Use BVH
    // storage for the temporary edge table before building the tree.
    auto *seen=reinterpret_cast<unsigned char *>(nodes);
    std::fill_n(seen,firstEdge[nv],0);
    std::fill_n(temp,nv,0);
    for(int m=0;m<total;m++) {
        const int f=faces[m],*t=triangles+3*f;
        unsigned char mask=0;
        for(int h=0;h<3;h++) {
            int i=rep[t[h]],j=rep[t[(h+1)%3]];
            if(!temp[i]) {temp[i]=1;mask|=1<<h;}
            if(i>j) std::swap(i,j);
            for(int k=firstEdge[i];k<firstEdge[i+1];k++) if(neighbour[k]==j) {
                if(!seen[k]) {seen[k]=1;mask|=8<<h;}
                break;
            }
        }
        geometry[f].features=mask;
    }
    std::fill_n(temp,nv,0);
    if(!total) return;
    buildTrees();
#if defined(__wasm_simd128__)
    // Use only the spare tail of the aligned fabric node arena. If the
    // trees fill it, the original per-triangle broad phase stays active.
    static_assert(sizeof(surface::Node)%alignof(Leaf)==0);
    const int spare=nodeCapacity()-used;
    leaves=spare>=0 && sizeof(Leaf)*used<=sizeof(surface::Node)*spare
        ? reinterpret_cast<Leaf *>(nodes+used) : nullptr;
    if(leaves) std::fill_n(leaves,used,Leaf{}); // Including unused lanes.
#endif
}
inline Box box(int f,bool moving) {
    const int *t=triangles+3*f;
    V a=world[t[0]],b=world[t[1]],c=world[t[2]];
    V lo=low(a,low(b,c)),hi=high(a,high(b,c));
    if(moving) {
        lo=low(lo,low(last[t[0]],low(last[t[1]],last[t[2]]))+drift);
        hi=high(hi,high(last[t[0]],high(last[t[1]],last[t[2]]))+drift);
    }
    return {lo,hi};
}
inline bool overlaps(Box b,V lo,V hi) {
    return b.lo.x<=hi.x && b.lo.y<=hi.y && b.lo.z<=hi.z &&
           b.hi.x>=lo.x && b.hi.y>=lo.y && b.hi.z>=lo.z;
}
void refit(Panel &panel,bool moving) {
    if(panel.ready) return;
    panel.ready=true;
    for(int j=panel.first;j<panel.end;++j) {
        const int f=faces[j],*t=triangles+3*f;
        auto &g=geometry[f];
        g.bounds=box(f,moving);
        const V n=cross(world[t[1]]-world[t[0]],world[t[2]]-world[t[0]]);
        g.normal=dot(n,n)>1.e-24f ? n*(1.f/norm(n)) : V{};
    }
    for(int j=panel.after-1;j>=panel.root;--j) {
        auto &n=nodes[j];
        if(!n.size) {
            auto &a=nodes[n.first],&b=nodes[n.first+1];
            n.lo=low(a.lo,b.lo);n.hi=high(a.hi,b.hi);
        } else {
            Box q=geometry[faces[n.first]].bounds;
            for(int h=1;h<n.size;++h) {
                const auto a=geometry[faces[n.first+h]].bounds;
                q.lo=low(q.lo,a.lo);q.hi=high(q.hi,a.hi);
            }
            n.lo=q.lo;n.hi=q.hi;
#if defined(__wasm_simd128__)
            if(leaves) for(int k=0;k<n.size;k++) leaves[j].set(k,geometry[faces[n.first+k]].bounds);
#endif
        }
    }
}
// A contact acts on two material points. Its signed coefficients are
// barycentric coordinates on one side and their negatives on the other.
// Equal layers split the lift by inverse mass. A lower layer is a collider.
void constrain(const int *ids,const float *coeff,int n,V axis,float need,bool crossed=false) {
    if(!(need>mm*.0005f) || !std::isfinite(need)) return;
    minimum=min(minimum,max(0.f,gap-need));
    const auto &first=points[ids[0]],&other=points[ids[n-1]];
    const int level=max(first.layer,other.layer);
    const int flag=(first.part==other.part?1:2)|(crossed?16:0);
    // Lower layers are immovable for this pair, but may already have
    // been pushed by another layer this pass. Transfer the actual bounded
    // displacement of the contact point before the outer layer responds.
    if(cascade && first.layer!=other.layer) {
        for(int j=0;j<n;j++) {
            const auto &q=points[rep[ids[j]]];
            if(q.layer<level) need-=coeff[j]*dot(q.sum,axis);
        }
        if(need<=mm*.0005f) return;
    }
    float denom=0;
    for(int j=0;j<n;++j) {
        const auto &p=points[rep[ids[j]]];
        if(p.layer==level) denom+=coeff[j]*coeff[j]*p.free;
    }
    // Relative displacement of the same two material points, including
    // the previous solver correction. Shared motion cancels. Oppose only
    // tangential travel and spend at most mu times the normal correction.
    if(denom>=1.e-7f && (crossed || need>=gap*.93f)) critical=true;
    V direction=axis;
    bool resisted=false;
    if(sliding && denom>=1.e-7f) {
        V relative={};
        for(int j=0;j<n;j++) {
            const int i=ids[j];
            relative+=(world[i]-last[i])*coeff[j];
        }
        const V tangent=relative-axis*dot(axis,relative);
        if(dot(tangent,tangent)>mm*mm*1.e-8f) {
            direction-=limit(tangent,friction*need)*(1.f/need);
            resisted=true;
        }
    }
    for(int j=0;j<n;++j) {
        auto &p=points[rep[ids[j]]];
        if(std::abs(coeff[j])<1.e-5f) continue;
        p.flags|=flag;
        if(denom<1.e-7f) {p.flags|=4;continue;}
        if(mode!=2 || p.layer!=level || !p.free) continue;
        const float scale=coeff[j]*p.free*need/denom;
        // A nearly zero barycentric weight has little authority over
        // this endpoint. Weight its vote accordingly at triangle edges.
        // A deep contact carries more weight than grazing contacts on
        // neighbouring triangles. Bound its influence at one full gap.
        const float vote=std::abs(coeff[j])*min(need,gap);
        // A nearer lining may already require more travel than an inner
        // shirt. A weaker parallel vote must not dilute that correction.
        if(cascade && p.votes>0 && level-min(first.layer,other.layer)>1 &&
           dot(p.sum,axis)*(scale<0?-1.f:1.f)>=std::abs(scale)*p.votes) continue;
        p.sum+=direction*(clamp(scale,-cap,cap)*vote);
        if(resisted) p.flags|=32;
        p.votes+=vote;
        if(std::abs(scale)>cap && std::abs(coeff[j])>.25f) p.flags|=8;
    }
}
inline bool adjacent(int a,int b) {
    a=rep[a];b=rep[b];
    if(a==b) return true;
    if(!(points[a].neighbours & (1u<<(b&31)))) return false;
    for(int j=firstEdge[a];j<firstEdge[a+1];++j) if(neighbour[j]==b) return true;
    return false;
}
// Choose a consistent side for exactly coincident surfaces. Away from
// coincidence, direction comes from separation or from time of impact.
inline float side(int a,int b) {
    const auto &p=points[a],&q=points[b];
    if(p.layer!=q.layer) return p.layer>q.layer ? 1.f:-1.f;
    if(p.part!=q.part) return p.part>q.part ? 1.f:-1.f;
    return a>b ? 1.f:-1.f;
}
void pointFace(int i,int f,const int *t,V axis,bool moving,bool same) {
    const V at=world[i],priorPos=moving ? last[i]+drift : at,pad={gap,gap,gap};
    if(!overlaps(geometry[f].bounds,low(at,priorPos)-pad,high(at,priorPos)+pad)) return;
    if(same && (adjacent(i,t[0]) || adjacent(i,t[1]) || adjacent(i,t[2]))) return;
    const V p=world[i];
    const int ids[4]={i,t[0],t[1],t[2]};
    // A proximity query uses the gap, whereas a swept intersection
    // must also overlap the unexpanded trajectory of the face.
    const V eps={1.e-6f,1.e-6f,1.e-6f};
    if(moving && overlaps(geometry[f].bounds,low(at,priorPos)-eps,high(at,priorPos)+eps)) {
        const V va=last[t[0]],u=last[t[1]]-va,v=last[t[2]]-va;
        const float prior=dot(last[i]-va,cross(u,v)),now=dot(p-world[t[0]],axis);
        const V vel=p-last[i];
        // Rigid or almost rigid motion can reject a same-side pair here.
        const V du=(world[t[1]]-world[t[0]])-u,dv=(world[t[2]]-world[t[0]])-v;
        if(prior*now<=0 || dot(du,du)+dot(dv,dv)>1.e-18f) {
            sweep::Query q={last[i],p,vel,low(last[i],p),high(last[i],p),norm(vel),2,-1,{},0};
            float uv[2];
            sweep::crossing(f,q,last,0,uv,t);
            if(q.face>=0) {
                const float c[4]={1,uv[0]+uv[1]-1,-uv[0],-uv[1]};
                constrain(ids,c,4,q.normal,gap+q.depth,true);
                return;
            }
        }
    }
    float d2=gap*gap;
    surface::Link hit={i,-1,0,0};
    surface::candidate(f,p,hit,d2,t);
    if(hit.face<0) return;
    const float d=std::sqrt(d2),a=1-hit.b-hit.c;
    const V separation=p-world[t[0]]*a-world[t[1]]*hit.b-world[t[2]]*hit.c;
    V direction=d>mm*.0005f ? normalized(separation) : axis*side(i,t[0]);
    if(d<=mm*.0005f && moving) {
        const V old=last[i]-last[t[0]]*a-last[t[1]]*hit.b-last[t[2]]*hit.c;
        if(dot(old,old)>mm*mm*1.e-6f) direction=normalized(old);
    }
    const float c[4]={1,-a,-hit.b,-hit.c};
    constrain(ids,c,4,direction,gap-d);
}
#include "edge-sweep.h"
// Interior segment contacts cover narrow crossed strips whose corners are
// outside each other's faces. Endpoints are already handled by pointFace.
void edges(int a,int b,int c,int d,bool same,bool moving) {
    const V u=world[b]-world[a],v=world[d]-world[c],w=world[a]-world[c];
    if(moving) {
        if(same && (adjacent(a,c)||adjacent(a,d)||adjacent(b,c)||adjacent(b,d))) return;
        // Adjacent edges are excluded from both the swept and discrete
        // tests. Do this only once before evaluating the cubic.
        same=false;
        bool testSweep=true;
#if defined(__wasm_simd128__)
        // After removing the common drift, use the swept bounds of
        // the two edges to reject distant pairs before the cubic test.
        const auto xyz=[](const V &v) {
            return wasm_v128_load32_lane(&v.z,wasm_v128_load64_zero(&v),2);
        };
        const auto move=xyz(drift);
        const auto x=xyz(world[a]),y=xyz(world[b]),z=xyz(world[c]),r=xyz(world[d]);
        const auto lx=xyz(last[a]),ly=xyz(last[b]),lz=xyz(last[c]),lr=xyz(last[d]);
        const auto lo=wasm_f32x4_pmin(x,y),hi=wasm_f32x4_pmax(x,y);
        const auto l=wasm_f32x4_pmin(z,r),h=wasm_f32x4_pmax(z,r);
        const auto slack=wasm_f32x4_splat(2.e-5f);
        const auto minA=wasm_f32x4_pmin(lo,wasm_f32x4_add(move,wasm_f32x4_pmin(lx,ly)));
        const auto maxA=wasm_f32x4_pmax(hi,wasm_f32x4_add(move,wasm_f32x4_pmax(lx,ly)));
        const auto minB=wasm_f32x4_pmin(l,wasm_f32x4_add(move,wasm_f32x4_pmin(lz,lr)));
        const auto maxB=wasm_f32x4_pmax(h,wasm_f32x4_add(move,wasm_f32x4_pmax(lz,lr)));
        const auto apart=wasm_v128_or(wasm_f32x4_gt(minA,wasm_f32x4_add(maxB,slack)),
                                      wasm_f32x4_gt(minB,wasm_f32x4_add(maxA,slack)));
        testSweep=wasm_i32x4_bitmask(apart)==0;
        if(!testSweep) {
            // Disjoint trajectories can still be within the spacing at
            // the end of the step. Keep that discrete contact test.
            const auto pad=wasm_f32x4_splat(gap+2.e-5f);
            if(wasm_i32x4_bitmask(wasm_v128_or(wasm_f32x4_gt(lo,wasm_f32x4_add(h,pad)),
                                    wasm_f32x4_gt(l,wasm_f32x4_add(hi,pad))))) return;
        }
#endif
        if(testSweep && edgeSweep(a,b,c,d,u,v,w,false)) return;
    }
    const V n=cross(u,v);
    const float det=dot(n,n);
    const float signedDistance=dot(w,n);
    if(det<=1.e-22f || signedDistance*signedDistance>gap*gap*det*1.002f) return;
    const float s=dot(cross(v,w),n)/det,t=dot(cross(u,w),n)/det;
    if(!(s>0 && s<1 && t>0 && t<1)) return;
    const V diff=w+u*s-v*t;
    const float d2=dot(diff,diff);
    if(d2>=gap*gap) return;
    if(same && (adjacent(a,c)||adjacent(a,d)||adjacent(b,c)||adjacent(b,d))) return;
    const int ids[4]={a,b,c,d};
    const float q[4]={1-s,s,t-1,-t};
    V axis=normalized(n)*side(a,c);
    if(d2>mm*mm*2.5e-7f) axis=normalized(diff);
    else if(moving) {
        const V old=(last[a]-last[c])+(last[b]-last[a])*s-(last[d]-last[c])*t;
        if(dot(old,old)>mm*mm*1.e-6f) axis=normalized(old);
    }
    constrain(ids,q,4,axis,gap-std::sqrt(d2));
}

// A pre-existing edge through the interior of a large triangle may have
// neither close corners nor close edges. Bias towards its nearer exit.
void pierce(int a,int b,const int *t,V axis,bool same) {
    const V p=world[t[0]],u=world[t[1]]-p,v=world[t[2]]-p;
    const float x=dot(world[a]-p,axis),y=dot(world[b]-p,axis);
    if(!(x*y<0)) return;
    const float s=x/(x-y);
    const V w=(world[a]-p)+(world[b]-world[a])*s,n=cross(u,v);
    const float j=dot(cross(w,v),n)/dot(n,n),k=dot(cross(u,w),n)/dot(n,n);
    if(!(j>0 && k>0 && j+k<1)) return;
    if(same) for(int l=0;l<3;++l) if(adjacent(a,t[l])||adjacent(b,t[l])) return;
    const int ids[5]={a,b,t[0],t[1],t[2]};
    const float coeff[5]={1-s,s,j+k-1,-j,-k};
    constrain(ids,coeff,5,axis*(x+y<0 ? -1.f:1.f),gap+min(std::abs(x),std::abs(y)));
}
void pair(int f,int g,bool moving,bool same,bool overlap) {
    const int *a=triangles+3*f,*b=triangles+3*g;
    if(same) for(int h=0;h<3;h++) for(int j=0;j<3;j++)
        if(rep[a[h]]==rep[b[j]]) return;
    const V na=geometry[f].normal,nb=geometry[g].normal;
    if(!dot(na,na) || !dot(nb,nb)) return;
    // A separating plane can reject the entire pair before any edge
    // tests. For motion, require the start and end hulls to remain
    // separated too. Removing a common translation preserves crossings.
    const V origin=world[a[0]];
    float x=dot(world[b[0]]-origin,na);
    const float side=x<0 ? -1.f : 1.f;
    const V axis=na*side;
    const float pad=gap+1.e-6f;
    if(x*side>pad) {
        const float near=min(x*side,min(dot(world[b[1]]-origin,axis),dot(world[b[2]]-origin,axis)));
        if(near>pad) {
            if(!moving) return;
            const V prior=origin-drift;
            float upper=0,lower=near;
            for(int j=0;j<3;j++) {
                upper=max(upper,dot(last[a[j]]-prior,axis));
                lower=min(lower,dot(last[b[j]]-prior,axis));
            }
            if(lower>upper+1.e-6f) return;
        }
    }
    const int ma=geometry[f].features,mb=geometry[g].features;
    for(int h=0;h<3;h++) {
        if(ma&(1<<h)) pointFace(a[h],g,b,nb,moving,same);
        if(mb&(1<<h)) pointFace(b[h],f,a,na,moving,same);
        const int r=(h+1)%3;
        if(overlap && (mb&(8<<h))) pierce(b[h],b[r],a,na,same);
        if(!(ma&(8<<h))) continue;
        if(overlap) pierce(a[h],a[r],b,nb,same);
        for(int j=0;j<3;j++) if(mb&(8<<j))
            edges(a[h],a[r],b[j],b[(j+1)%3],same,moving);
    }
}
#include "pairs.h"
// Respect the skin-facing side of an existing body constraint. Fabric
// pushes have a separate budget and cannot spend the body's clearance.
V protect(int i,V d) {
    auto &p=points[i];
    if(contactMode!=2 || !dot(d,d)) return d;
    V n={};
    float before;
    if(p.row<panelLinks) {
        const auto &l=surfaceLinks[p.row];
        const int *t=indexBuffer+3*faceOf(l);
        const V a=world[t[0]],axis=cross(world[t[1]]-a,world[t[2]]-a);
        if(dot(axis,axis)<=1.e-24f) return d;
        n=axis*((l.face<0?-1.f:1.f)/norm(axis));
        before=dot(p.base-a,n);
    } else {
        // The base is fixed throughout the contact passes and local
        // retries. Reuse the structural workspace after integration.
        auto &cache=cloth::points[p.row-panelLinks];
        if(cache.protectedGap< -1.e19f) {
            cache.next={};
            cache.protectedGap=cloth::sample(p.row-panelLinks,p.base,cache.next);
        }
        before=cache.protectedGap;
        n=cache.next;
    }
    const float room=max(0.f,before-goalGap(i)),in=-dot(d,n);
    if(in>room) {
        d+=n*(in-room);
        p.flags|=4;
    }
    return d;
}
// A common translation of the start positions preserves all relative
// trajectories. Tighten swept boxes when the whole rig moves together.
// The exact hit test still uses unmodified full-resolution positions.
void prepareDrift(bool moving) {
    drift={};
    if(!moving)return;
    const int count=rows();
    for(int k=0;k<count;++k) {
        const int i=target(k);
        drift+=world[i]-last[i];
    }
    drift=drift*(1.f/count);
}
// Use the barycentric velocity of the actual body triangle. Fitted
// fabric has a fixed anchor. Loose clothing can slide to a different
// body part, so locate its contact at the uncorrected position.
V skinDrag(int k,int i) {
    const float free=points[i].free;
    if(!free || gaps[i].before>=goalGap(i)) return {};
    V axis={},startPos;
    surface::Link l;
    if(k<panelLinks) {
        l=surfaceLinks[k];
        const int *t=indexBuffer+3*faceOf(l);
        const V a=world[t[0]],n=cross(world[t[1]]-a,world[t[2]]-a);
        if(dot(n,n)<=1.e-24f) return {};
        axis=n*((l.face<0 ? -1.f:1.f)/norm(n));
        startPos=sweep::attachment(k,i);
    } else {
        startPos=pose[i]+weighted[rep[i]]*mobility(i)+cloth::points[cloth::root(k-panelLinks)].d;
        if(cloth::distance(startPos,axis,&l)>=goalGap(i)) return {};
    }
    const int *t=indexBuffer+3*faceOf(l);
    const auto motion=[](int j){return world[j]-last[j];};
    const V rel=motion(i)-motion(t[0])*(1-l.b-l.c)-motion(t[1])*l.b-motion(t[2])*l.c;
    const V tangent=axis*dot(axis,rel)-rel;
    const float pressure=dot(world[i]-startPos,axis);
    if(pressure<=.0001f*mm || dot(tangent,tangent)<mm*mm*1.e-8f) return {};
    // The normal lift has priority over grip within the body push limit.
    const float budget=contactCap*mobility(i);
    const V done=world[i]-startPos;
    const float room=budget*budget-dot(done,done);
    if(room<=0) return {};
    V drag=limit(tangent,grip*pressure*min(1.f,free/mobility(i)));
    const float d2=dot(drag,drag),along=dot(done,drag);
    if(d2+2*along>room && d2>0) drag=drag*((std::sqrt(along*along+d2*room)-along)/d2);
    return drag;
}
// Transfer displacement, never absolute positions. Relax across the
// original welded edges with fixed anchors, fully pinned vertices and
// disconnected layers acting as boundaries. Body checks remain dense.
void expand(bool moved) {
    for(int k=0;k<rows();k++) {
        const int i=target(k),a=proxy::owner[i];
        if(i!=rep[i] || a==i) continue;
        auto &p=points[i];
        const auto &q=points[a];
        p.flags|=q.flags&63;
        p.shift=limit(q.shift,cap*p.free);
    }
    if(mode!=2 || !moved) return;
    for(int pass=0;pass<2;pass++) {
        for(int k=0;k<rows();k++) {
            const int i=target(k);
            auto &p=points[i];
            if(i!=rep[i] || i==proxy::owner[i] || !p.free) continue;
            V sum=p.shift*2;
            float votes=2;
            for(int h=start[i];h<start[i+1];h++) {
                const auto &q=points[link[h]];
                if(q.row<0 || q.part!=p.part) continue;
                sum+=q.shift;++votes;
            }
            p.sum=limit(sum*(1.f/votes),cap*p.free);
        }
        for(int k=0;k<rows();k++) {
            const int i=target(k);
            auto &p=points[i];
            if(i!=rep[i] || i==proxy::owner[i] || !p.free) continue;
            p.shift=pass ? protect(i,p.sum) : p.sum;
        }
    }
    for(int k=0;k<rows();k++) {
        const int i=target(k);
        world[i]=points[i].base+points[rep[i]].shift;
    }
}
#include "refine-pass.h"
void solve(bool moving) {
    sliding=moving && friction>0 && mode==2;
    bool moved=false;
    minimum=gap;
    const int count=rows();
    for(int k=0;k<count;++k) {
        const int i=target(k);
        auto &p=points[i];
        p.flags=0;p.base=world[i];p.skin=p.shift={};
        if(grip>0 && sweep::active)projected[i]=world[i];
        if(k>=panelLinks) cloth::points[k-panelLinks].protectedGap=-1.e20f;
        p.free=k<panelLinks ? mobility(i) : cloth::points[cloth::root(k-panelLinks)].free;
    }
    if(moving && grip>0) {
        for(int k=0;k<count;k++) {
            const int i=target(k);
            auto &p=points[i];
            if(i!=rep[i]) continue;
            p.skin=skinDrag(k,i);
            if(dot(p.skin,p.skin)>0) p.flags|=64;
        }
        for(int k=0;k<count;k++) {
            const int i=target(k);
            world[i]+=points[rep[i]].skin;
            points[i].base=world[i];
        }
    }
    if(!mode || !hasPairs || !total) return;
    prepareDrift(moving);
    const bool layered=between && groupCount>1;
    const bool stack=layered && mode==2 && __builtin_popcount(unsigned(layerMask))>=3;
    const float epsilon=1.e-6f;
    int budget=passes;
    for(int pass=0;pass<budget;++pass) {
        critical=false;
        if(pass>=passes) points[target(0)].flags+=512;
        if(layered) bounds(moving);
        for(int j=0;j<groupCount;j++)panels[groups[j]].ready=false;
        for(int k=0;k<count;++k) {
            auto &p=points[target(k)];
            p.sum={};p.votes=0;
        }
        cascade=stack;
        bool changed=false;
        // Read the same positions for the entire pass. Same-tier garments
        // share the response. Only finalized lower-tier shifts propagate.
        for(int first=0;first<groupCount;) {
            const int level=panels[groups[first]].layer;
            int end=first+1;
            while(end<groupCount && (!stack || panels[groups[end]].layer==level))++end;
            for(int j=first;j<end;j++) {
                auto &a=panels[groups[j]];
                if(self && a.end-a.first>1) {
                    refit(a,moving);
                    collideNodes(a.root,a.root,true,moving,true);
                }
                if(!layered)continue;
                for(int k=j-1;k>=0;k--) {
                    auto &b=panels[groups[k]];
                    if(!near(a,b,gap+epsilon))continue;
                    refit(a,moving);refit(b,moving);
                    collideNodes(a.root,b.root,false,moving,near(a,b,epsilon));
                }
            }
            if(mode!=2)break;
            for(int k=0;k<count;++k) {
                const int i=target(k);
                auto &p=points[i];
                if((stack && p.layer!=level)||p.votes<=0) continue;
                const V candidate=p.shift+p.sum*(1.f/p.votes);
                const float maxPush=cap*p.free;
                if(dot(candidate,candidate)>maxPush*maxPush) p.flags|=8;
                const V d=protect(i,limit(candidate,maxPush));
                p.sum=d-p.shift;
                changed|=dot(p.sum,p.sum)>0;
                p.shift=d;
            }
            first=end;
        }
        cascade=false;
        if(!changed) break;
        moved=true;
        if(adaptive && critical && pass+1==budget && budget<passes+2) ++budget;
        for(int k=0;k<count;++k) {
            const int i=target(k);
            world[i]=points[i].base+points[rep[i]].shift;
        }
    }
    if(proxy::reduced) expand(moved);
    if(refine::count>1) refine::run(moving,moved);
}
#if defined(SOFTLAB_PARALLEL)
inline void measureRow(int k) {
    const int i=cloth::row(k).target;
    const auto &p=points[rep[i]];
    if(dot(p.shift,p.shift)>0 || dot(p.skin,p.skin)>0) {
        V n={};
        gaps[i].after=cloth::sample(k,world[i],n);
    }
}
#endif
void apply(bool tick,bool measure) {
    if(!active()) return;
    const bool run=tick || !ready;
    if(run) {
        solve(tick && ready);
        if(sweep::active && contactMode==2 && correcting())guardBody();
    }
    report={};
#if defined(SOFTLAB_PARALLEL)
    const bool defer=measure && cloth::independent && pool::helpers(cloth::size);
    int pending=0;
#endif
    if(rows()) report.extra=(points[target(0)].flags>>9)&127;
    for(int k=0;k<rows();++k) {
        const int i=target(k);
        auto &p=points[rep[i]];
        // Match the live addition order exactly, even when both friction
        // stages move a vertex. A rounded sum can change the next contact.
        if(!run) world[i]=(world[i]+p.skin)+p.shift;
        if(run || seed) last[i]=world[i];
        if(measure && contactMode && (dot(p.shift,p.shift)>0 || dot(p.skin,p.skin)>0)) {
            if(k<panelLinks) sweep::remeasure=true;
#if defined(SOFTLAB_PARALLEL)
            else if(defer) ++pending;
#endif
            else {
                V n={};
                gaps[i].after=cloth::sample(k-panelLinks,world[i],n);
            }
        }
        if(rep[i]!=i) continue;
        if(tick && correcting() && k>=panelLinks) cloth::points[k-panelLinks].lift+=delta(i);
        if(p.flags&edgeStop) ++report.edges;
        if(p.flags&bodyStop) ++report.guarded;
        if(p.flags&128) ++report.refined;
        if(p.flags&256) ++report.danger;
        if(p.flags&32) ++report.dragged;
        if(p.flags&64) ++report.gripped;
        if(p.flags&1) ++report.self;
        if(p.flags&2) ++report.between;
        if(p.flags&4) ++report.blocked;
        if(p.flags&8) ++report.capped;
        if(p.flags&16) ++report.crossed;
        if(dot(p.shift,p.shift)>0) {
            ++report.moved;
            report.peak=max(report.peak,norm(p.shift));
        }
    }
#if defined(SOFTLAB_PARALLEL)
    // Friction, feedback, and all world positions are final here. Only
    // remeasure the moved rows, keeping sparse reports on the driver.
    if(pending && (pending<pool::minimumRows || !pool::dispatch(pool::Measure,cloth::size)))
        for(int k=0;k<cloth::size;++k) measureRow(k);
#endif
    if(grip>0 && (run || seed))
        for(int i=0;i<nv;i++) if(cloth::tags[i]&1) last[i]=world[i];
    seed=false;ready=true;
}
}
extern "C" {
EMSCRIPTEN_KEEPALIVE int ch_fabric_available() {return fabric::points!=nullptr;}
EMSCRIPTEN_KEEPALIVE void ch_fabric_part(int first,int end,int part,int layer) {
    if(!fabric::points || first<0 || end>nv || part<0 || part>=np || layer<0 || layer>4) return;
    for(int i=first;i<end;++i) {
        auto &p=fabric::points[i];
        p.part=part;p.layer=layer;
    }
}
EMSCRIPTEN_KEEPALIVE int ch_proxy_available() {return fabric::proxy::owner!=nullptr;}
EMSCRIPTEN_KEEPALIVE void ch_fabric_set(int action,int folds,int layers,float spacing,int iterations,float maximum,int restart,
    int friction,int quality,int skin,int fixedPasses) {
    if(!fabric::points || !(folds || layers) || action<1 || action>2 || !totalLinks ||
       !(mm>0 && spacing>=.5f && spacing<=20 && iterations>=1 && iterations<=5 && maximum>=1 && maximum<=60)) action=0;
    const float drag=friction>0 && friction<=100 ? friction*.01f:0;
    const float grip=fabric::points && totalLinks && contactMode==2 && skin>0 && skin<=100 ? skin*.01f:0;
    if(quality<0 || quality>2) quality=0;
    if(!restart && (!fixedPasses)==fabric::adaptive && action==fabric::mode && bool(folds)==fabric::self && bool(layers)==fabric::between &&
       drag==fabric::friction && grip==fabric::grip && quality==fabric::proxy::quality &&
       spacing*mm==fabric::gap && maximum*mm==fabric::cap && iterations==fabric::passes) return;
    fabric::mode=action;fabric::adaptive=!fixedPasses;
    fabric::self=folds;fabric::between=layers;
    fabric::gap=spacing*mm;fabric::cap=maximum*mm;fabric::passes=iterations;
    fabric::friction=drag;fabric::grip=grip;fabric::proxy::quality=quality;
    fabric::reset();
    if(fabric::active()) fabric::build();
}
EMSCRIPTEN_KEEPALIVE void ch_fabric_inspect() {
    if(fabric::mode==1) fabric::reset();
}
EMSCRIPTEN_KEEPALIVE float ch_fabric_info(int field) {
    if(!fabric::active()) return 0;
    const auto &r=fabric::report;
    switch(field) {
        case 0:return r.self;
        case 1:return r.between;
        case 2:return r.blocked;
        case 3:return r.capped;
        case 4:return r.crossed;
        case 5:return r.moved;
        case 6:return r.peak/mm;
        case 7:return fabric::total;
        case 8:return fabric::minimum/mm;
        case 9:return r.dragged;
        case 10:return r.gripped;
        case 11:return fabric::original;
        case 12:return r.refined;
        case 13:return r.extra;
        case 14:return r.danger;
        case 15:return fabric::refine::skipped;
        case 16:return r.edges;
        case 17:return r.guarded;
        default:return 0;
    }
}
}
