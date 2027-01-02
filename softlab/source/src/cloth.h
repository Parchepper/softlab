#pragma once
// Loose parts share the welded connectivity of the rig. A free point owns
// three cache vectors. The exact skinned position at a checkpoint supplies
// the previous attachment, so no timeline-dependent information is hidden.
namespace cloth {
struct Style {
    float pin, bend, damping, gravity, inertia, travel, wind;
};
struct Point {
    V rest, last, d, velocity, lift, next;
    float free,protectedGap;
};
int size, capacity;
Point *points;
Style *styles;
unsigned char *tags;
inline surface::Link &row(int k) { return surfaceLinks[panelLinks+k]; }
inline Style &style(int k) { return styles[int(row(k).c)]; }
inline int root(int k) { return k+rep[row(k).target]-row(k).target; }
inline float freedom(float h,float pin) {
    const float u=unit((h-pin)/max(.035f,(1-pin)*.38f));
    return u*u*(3-2*u);
}
void layout() {
    capacity=size=0;
    tags=nullptr;
    // Include a compact tree of body faces for proximity queries. Leaves
    // contain at least four faces (except a single leaf).
    const int nodes=nf/2+2;
    const size_t cost=nv+sizeof(Style)*np+nf*sizeof(int)+nodes*sizeof(surface::Node)+100;
    const size_t ceiling=510u*1024*1024;
    if(!gaps || top+cost>=ceiling) return;
    capacity=min(50000,min(nv,int((ceiling-top-cost)/sizeof(Point))));
    if(!capacity) return;
    points=reserve<Point>(45,capacity);
    tags=reserve<unsigned char>(46,nv);
    styles=reserve<Style>(47,np);
    surface::order=reserve<int>(48,nf);
    surface::nodes=reserve<surface::Node>(49,nodes);
}
void reset() {
    for(int k=0;k<size;++k) {
        auto &p=points[k];
        p.last=pose[row(k).target];
        p.velocity=p.d=p.lift={};
    }
}
void tune() {
    for (int k=0;k<size;++k) {
        auto &p=points[k];
        p.free=freedom(row(k).b,style(k).pin)*mobility(row(k).target);
        if(!p.free) p.d=p.velocity=p.lift={};
        else p.d=limit(p.d,p.free*style(k).travel);
    }
}
// A leaf typically reuses most of its vertices. Gather them once at bind
// time. One negative sentinel terminates a short list. Large rigs can keep
// the old face traversal when there is no room for the optional table.
int *corners;
bool bodyReady;
void layoutCorners() {
    corners=nullptr;
    bodyReady=false;
    if(tags && top+16+3*nf*sizeof(int)<=510u*1024*1024)
        corners=reserve<int>(70,3*nf);
}
template<class Func> inline void eachVertex(const surface::Node &node,bool body,Func include) {
    if(body && corners) {
        const int end=3*(node.first+node.size);
        for(int j=3*node.first;j<end;++j) {
            const int i=corners[j];
            if(i<0) break;
            include(i);
        }
    } else for(int j=node.first;j<node.first+node.size;j++) {
        const int *t=indexBuffer+3*surface::order[j];
        include(t[0]);include(t[1]);include(t[2]);
    }
}
void tree() {
    // world contains the rest pose only during binding. Tree connectivity
    // stays fixed while its boxes follow the actual animated skin.
    if(bodyReady) return;
    bodyReady=true;
    surface::points=world;
    surface::indices=indexBuffer;
    surface::faces=nf;
    surface::roles=tags;
    surface::used=0;
    surface::prepare(1);
    if(!corners) return;
    std::fill_n(temp,nv,-1);
    for(int id=0;id<surface::used;id++) {
        const auto &node=surface::nodes[id];
        if(!node.size) continue;
        int next=3*node.first;
        eachVertex(node,false,[&](int i) {
            if(temp[i]!=id) {corners[next++]=i;temp[i]=id;}
        });
        if(next<3*(node.first+node.size)) corners[next]=-1;
    }
    std::fill_n(temp,nv,0);
}
// Preserve the welded edge order (including boundary multiplicity).
// A loose garment uses the same rest lengths four times per solver tick.
// The compact list is optional for very large or non-manifold meshes.
struct Edge { int row; float rest; };
Edge *edges;
int *offsets,edgeCapacity;
bool cached;
void layoutEdges() {
    cached=false;edges=nullptr;
    edgeCapacity=min(6*nf,8*capacity);
    if(!capacity || top+32+(capacity+1)*sizeof(int)+edgeCapacity*sizeof(Edge)>510u*1024*1024) return;
    offsets=reserve<int>(73,capacity+1);
    edges=reserve<Edge>(74,edgeCapacity);
}
bool buildEdges() {
    if(!edges || size<512) return false;
    int count=0;
    for(int k=0;k<size;++k){
        offsets[k]=count;
        if(root(k)!=k) continue;
        const int i=row(k).target;
        for(int h=start[i];h<start[i+1];h++){
            const int j=link[h],other=k+(j-i);
            if(other<0 || other>=size || row(other).target!=j) continue;
            if(count==edgeCapacity) return false;
            edges[count++]={other,norm(points[other].rest-points[k].rest)};
        }
    }
    offsets[size]=count;
    return true;
}
namespace wide { void build(); }
// The previous triangle supplies only a search radius. Reproject the
// old barycentric point onto the new skin. Every face inside the new
// bound remains eligible, including a limb that has just moved closer.
surface::Link *seeds;
#if defined(SOFTLAB_PARALLEL)
// The body tree reads world for tags 1/65. Require distinct loose
// destinations and complete welded groups before writing in parallel.
// This is checked once for each new binding, never in the hot loop.
bool independent;
bool validRows() {
    if(size<pool::minimumRows) return false;
    int prev=-1;
    for(int k=0;k<size;++k) {
        const int i=row(k).target;
        if(i<=prev || i>=nv || tags[i]!=4) return false;
        const int next=k+seam[i]-i, owner=root(k);
        if(next<0 || next>=size || row(next).target!=seam[i] ||
           owner<0 || owner>k || row(owner).target!=rep[i]) return false;
        prev=i;
    }
    return true;
}
// Process the representative first, then its UV splits on the same lane.
// sample() may read the owner's memoized probe. No other lane touches
// this seam group, even if its indices span several work blocks.
template<class Func> inline void eachOwnedRow(int begin,int end,Func run) {
    for(int k=begin;k<end;++k) {
        const int i=row(k).target;
        if(rep[i]!=i) continue;
        run(k);
        for(int v=seam[i];v!=i;v=seam[v]) run(k+v-i);
    }
}
#endif
void install(int n) {
    if(seeds) for(int i=0;i<n;i++)seeds[i].face=-1;
    bodyReady=false;
    size=n;
#if defined(SOFTLAB_PARALLEL)
    independent=validRows();
#endif
    cached=false;
    if(!size) return;
    tree();
    wide::build();
    for (int k=0;k<size;++k) points[k].rest=world[row(k).target];
    cached=buildEdges();
    reset();
}
// Tilted skin patches can fit a very large number of vertices inside
// their axis-aligned bounds. Project each leaf onto a shared normal once
// per pose. All its corners participate, even on bends and open hems.
struct Slab { V axis; float bottom,top; };
Slab *slabs;
bool useSlabs;
// A second, orthogonal set of enclosing boxes cuts away the empty
// corners on sloping or bent body patches. All three axes have length
// three. Only use this optional workspace when there are enough queries
// to pay for the additional refit. Swept queries keep their own bounds.
struct Patch { V lo,hi; };
Patch *patches;
bool usePatches;
inline V diagonal(V p) {
    const float t=2*(p.x+p.y+p.z);
    return {t-3*p.x,t-3*p.y,t-3*p.z};
}
#include "wide.h"
// Bottom-up refit. The current body includes secondary motion and morphs.
bool staleBounds;
void refit(bool body=true) {
    staleBounds=!body;
    useSlabs=body && slabs && size>=256;
    usePatches=useSlabs && patches && size>=2048;
    for(int id=surface::used-1;id>=0;--id) {
        auto &node=surface::nodes[id];
        V lo={1.e30f,1.e30f,1.e30f},hi=lo*(-1);
        Patch extra{lo,hi};
        const auto include=[&](V p) {
            lo={min(lo.x,p.x),min(lo.y,p.y),min(lo.z,p.z)};
            hi={max(hi.x,p.x),max(hi.y,p.y),max(hi.z,p.z)};
        };
        if(!node.size) {
            const auto &a=surface::nodes[node.first],&b=surface::nodes[node.first+1];
            lo={min(a.lo.x,b.lo.x),min(a.lo.y,b.lo.y),min(a.lo.z,b.lo.z)};
            hi={max(a.hi.x,b.hi.x),max(a.hi.y,b.hi.y),max(a.hi.z,b.hi.z)};
        } else {
            if(useSlabs) {
                const int *t=indexBuffer+3*surface::order[node.first];
                const V a=world[t[0]];
                const V axis=normalized(cross(world[t[1]]-a,world[t[2]]-a));
                float bottom=1.e30f,top=-1.e30f;
                eachVertex(node,body,[&](int i){
                    include(world[i]);
                    if(usePatches) {
                        const V x=diagonal(world[i]);
                        extra.lo={min(extra.lo.x,x.x),min(extra.lo.y,x.y),min(extra.lo.z,x.z)};
                        extra.hi={max(extra.hi.x,x.x),max(extra.hi.y,x.y),max(extra.hi.z,x.z)};
                    }
                    const float d=dot(world[i],axis);
                    bottom=min(bottom,d);top=max(top,d);
                });
                slabs[id]={axis,bottom,top};
            } else eachVertex(node,body,[&](int i){include(world[i]);});
        }
        if(usePatches) {
            if(!node.size) {
                const auto &a=patches[node.first],&b=patches[node.first+1];
                extra.lo={min(a.lo.x,b.lo.x),min(a.lo.y,b.lo.y),min(a.lo.z,b.lo.z)};
                extra.hi={max(a.hi.x,b.hi.x),max(a.hi.y,b.hi.y),max(a.hi.z,b.hi.z)};
            }
            patches[id]=extra;
        }
        node.lo=lo;node.hi=hi;
    }
    if(wide::enabled && usePatches) wide::update();
}
// Unlike fitted links, a loose point can come into contact with a different
// body part at each tick. Bound the search to a shell around the skin.
inline float distance(V pos,V &out,surface::Link *hit=nullptr, surface::Link *seed=nullptr) {
    const float radius=contactCap+mm*45;
    float d2=radius*radius;
    surface::Link best={0,-1,0,0};
    if(!surface::used || surface::boxDistance(surface::nodes[0],pos)>d2) return 1.e20f;
    const float full=d2;
    if(wide::enabled && seed && seed->face>=0) {
        const int *t=indexBuffer+3*seed->face;
        const V a=world[t[0]];
        const V diff=(pos-a)-(world[t[1]]-a)*seed->b-(world[t[2]]-a)*seed->c;
        const float bound=dot(diff,diff)+1.e-6f*(1.f+d2);
        if(bound<d2)d2=bound;
    }
    if(wide::enabled && usePatches) {
        const float pad=2.e-6f*(1+std::abs(pos.x)+std::abs(pos.y)+std::abs(pos.z));
        wide::find(pos,best,d2,pad,pad*(1+radius*36));
    }else if(useSlabs) {
        const float pad=2.e-6f*(1+std::abs(pos.x)+std::abs(pos.y)+std::abs(pos.z));
        const V query=diagonal(pos);
        surface::nearest(0,pos,best,d2,[&](int id){
            if(usePatches) {
                const auto &a=patches[id];
                const V d={clamp(query.x,a.lo.x,a.hi.x)-query.x,
                           clamp(query.y,a.lo.y,a.hi.y)-query.y,
                           clamp(query.z,a.lo.z,a.hi.z)-query.z};
                if(dot(d,d)>d2*9+pad*(1+radius*36))return false;
            }
            if(!surface::nodes[id].size) return true;
            const auto &s=slabs[id];
            const float x=dot(pos,s.axis);
            const float q=max(x-s.top,s.bottom-x)-pad;
            if(q<=0) return true;
            if(q*q>d2) return false;
            // As in the four-lane path, separate the normal component
            // from the remaining distance to the enclosing box.
            const V near=pos+s.axis*(x>s.top?-q:q);
            return q*q+surface::boxDistance(surface::nodes[id],near)<=d2+pad*(8*std::sqrt(d2)+4*pad);
        });
    } else surface::nearest(0,pos,best,d2);
    // Degenerate or invalidated hints can only trigger a full retry.
    if(best.face<0 && d2<full)return distance(pos,out,hit);
    if(seed && best.face>=0)*seed=best;
    if(best.face<0) return 1.e20f;
    if(hit) *hit=best;
    const int *tri=indexBuffer+3*best.face;
    const V a=world[tri[0]],ab=world[tri[1]]-a,ac=world[tri[2]]-a;
    const V n=cross(ab,ac);
    if(!(dot(n,n)>1.e-24f)) return 1.e20f;
    const V face=n*((tags[tri[0]]==65?-1.f:1.f)/norm(n));
    const V delta=(pos-a)-ab*best.b-ac*best.c;
    const float length=norm(delta),sign=dot(face,delta)<0 ? -1.f : 1.f;
    out=length>1.e-7f ? delta*(sign/length) : face;
    // Near the edge of an open panel, a tangential separation should
    // not turn into a large push along the plane.
    if(dot(out,face)<.08f) { out=face; return length; }
    return sign*length;
}
// A single tick can request the same nearest skin point during the
// discrete, swept, fabric and reporting passes. Reuse an exact query
// only for identical coordinates under the same animated body.
struct Probe { V pos,axis; float gap; };
Probe *probes;
void layoutProbes() {
    probes=nullptr;
    if(capacity && top+16+sizeof(Probe)*capacity<=510u*1024*1024)
        probes=reserve<Probe>(73,capacity);
    slabs=nullptr;useSlabs=false;
    if(capacity>=256 && top+16+sizeof(Slab)*(nf/2+2)<=510u*1024*1024)
        slabs=reserve<Slab>(74,nf/2+2);
    patches=nullptr;usePatches=false;
    if(capacity>=2048 && slabs && top+16+sizeof(Patch)*(nf/2+2)<=510u*1024*1024)
        patches=reserve<Patch>(75,nf/2+2);
    seeds=nullptr;
    if(capacity>=2048 && patches && previewSearch && wide::available && top+16+sizeof(surface::Link)*capacity<=510u*1024*1024)
        seeds=reserve<surface::Link>(76,capacity);
    wide::layout();
}
inline bool sameProbe(int k,V pos) {
    if(!probes || probes[k].gap< -1.e19f)return false;
    const V p=probes[k].pos;
    return p.x==pos.x && p.y==pos.y && p.z==pos.z;
}
inline float sample(int k,V pos,V &axis) {
    if(sameProbe(k,pos)) {
        axis=probes[k].axis;
        return probes[k].gap;
    }
    // A UV seam can generate multiple rows at exactly the same position.
    // Check coordinates too, as painted seams may diverge.
    const int owner=root(k);
    if(owner<k && sameProbe(owner,pos)) {
        probes[k]=probes[owner];axis=probes[k].axis;return probes[k].gap;
    }
    axis={};
    const float gap=distance(pos,axis,nullptr,seeds?seeds+k:nullptr);
    if(probes)probes[k]={pos,axis,gap};
    return gap;
}
inline void collideRow(int k,bool display,bool integrate,bool measure,ContactReport &tally) {
    const int i=row(k).target;
    auto &p=points[root(k)];
    const float free=mobility(i);
    const V pos=pose[i]+weighted[rep[i]]*free+p.d;
    V lift={};
    if (contactMode) {
        V n={};
        if(probes)probes[k].gap=-1.e20f;
        const float gap=sample(k,pos,n);
        const float amount=max(0.f,goalGap(i)-gap);
        if (contactMode==2) {
            lift=n*(min(contactCap,amount)*free);
            if(gap<0 && free==1.f && amount<contactCap) {
                // A second skin face may become closest at an elbow.
                // Accept a retry only when the signed gap improves.
                V out={};
                float d=sample(k,pos+lift,out);
                for(int pass=0;d<-.001f*mm && pass<2;pass++) {
                    const V candidate=limit(lift+out*((goalGap(i)-d)*free),contactCap*free);
                    V axis={};
                    const float next=sample(k,pos+candidate,axis);
                    if(next<=d || dot(candidate,n)+mm*.0002f<amount*free) break;
                    lift=candidate;d=next;out=axis;
                }
            }
        }
        if(display) {
            gaps[i].before=gap;
            gaps[i].after=measure && amount>0 && contactMode==2 ? sample(k,pos+lift,n) : gap;
            contactFlags[i]=0;
            if (deficit(gap,goalGap(i),tally)>0) {
                markContact(i,gap);
                if(contactMode==2 && free>0) {
                    ++tally.moved;
                    tally.peak=max(tally.peak,norm(lift));
                    if(amount>contactCap+mm*.0002f) {++tally.capped;contactFlags[i]=3;}
                }
            }
        }
    }
    // Display never mutates the state captured in playback checkpoints.
    if(display) world[i]=pos+lift;
    if ((!display || integrate) && root(k)==k) p.lift=lift;
}
void collide(bool display,bool integrate=false,bool measure=true) {
    if (!size) return;
    if (contactMode) refit();
#if defined(SOFTLAB_PARALLEL)
    if(independent) {
        const int flags=(display ? pool::Display : 0) | (integrate ? pool::Integrate : 0) |
                        (measure ? pool::MeasureGap : 0);
        if(const int helpers=pool::dispatch(pool::Collide,size,flags)) {
            for(int lane=0;lane<=helpers;++lane) {
                const auto &v=pool::slots[lane].tally;
                hits.inside+=v.inside; hits.close+=v.close;
                hits.moved+=v.moved; hits.capped+=v.capped;
                hits.depth=max(hits.depth,v.depth); hits.peak=max(hits.peak,v.peak);
            }
            return;
        }
    }
#endif
    for(int k=0;k<size;++k) collideRow(k,display,integrate,measure,hits);
}
void step(int steps,bool combine) {
    if(!size) return;
    const float time=steps*dt;
    for(int k=0;k<size;++k) {
        if (root(k)!=k) continue;
        const int i=row(k).target;
        Point &p=points[k];
        const Style &s=style(k);
        const V anchor=pose[i];
        const V travel=(anchor-p.last)*(s.inertia*p.free);
        // Carry collision displacement into the next solve without adding
        // a spurious launch impulse. The cloth can slip across the body.
        const V d=p.d+p.lift*p.free-travel;
        V force=d*(-(7.f+55.f*s.bend+95.f*(1-p.free)));
        force.y-=mm*9810*s.gravity*p.free;
        force.x+=mm*14000*s.wind*p.free;
        p.next=anchor+limit(d+(p.velocity+force*time)*(time/(1+time*(1.1f+s.damping*16))),
                            s.travel*p.free);
    }
    // Bilateral distance constraints on every unique structural and diagonal
    // edge. A weak shape constraint resists folding at triangulation hinges.
    for(int pass=0;pass<4;++pass) {
        for(int ii=0;ii<size;++ii) {
            const int k=pass%2 ? size-1-ii : ii;
            if(root(k)!=k) continue;
            const int i=row(k).target;
            auto &p=points[k];
            const Style &s=style(k);
            V bend={};
            int degree=0;
            const int end=cached ? offsets[k+1] : start[i+1];
            for(int h=cached ? offsets[k] : start[i];h<end;++h) {
                const int other=cached ? edges[h].row : k+(link[h]-i);
                if(!cached && (other<0 || other>=size || row(other).target!=link[h])) continue;
                const int j=row(other).target;
                auto &q=points[other];
                bend+=q.next-pose[j];++degree;
                if(j<i || p.free+q.free<1.e-7f) continue;
                const V diff=q.next-p.next;
                const float len=norm(diff);
                if(len<1.e-8f) continue;
                const float rest=cached ? edges[h].rest : norm(q.rest-p.rest);
                const V correction=diff*((.3f+.66f*s.bend)*(len-rest)/(len*(p.free+q.free)));
                p.next+=correction*p.free;
                q.next-=correction*q.free;
            }
            if(degree && p.free>0)
                p.next+=(bend*(1.f/degree)-(p.next-pose[i]))*(.08f*s.bend*p.free);
        }
        for(int k=0;k<size;++k) if(root(k)==k) {
            auto &p=points[k];
            V goal=pose[row(k).target];
            p.next=goal+limit(p.next-goal,p.free*style(k).travel);
        }
    }
    for(int k=0;k<size;++k) if(root(k)==k) {
        auto &p=points[k];
        const auto &s=style(k);
        const V anchor=pose[row(k).target],d=p.next-anchor;
        const V prior=p.d+p.lift*p.free-(anchor-p.last)*(s.inertia*p.free);
        p.velocity=limit((d-prior)*(1/time),mm*5000*p.free);
        p.d=d;
        p.last=anchor;
    }
    if(combine) return;
    if(contactMode==2) {
        for(int i=0;i<nv;++i) if(tags[i]&1) world[i]=pose[i]+weighted[rep[i]];
        collide(false);
    } else for(int k=0;k<size;++k) points[k].lift={};
}
}
extern "C" {
EMSCRIPTEN_KEEPALIVE int ch_cloth_capacity() { return cloth::capacity; }
EMSCRIPTEN_KEEPALIVE void ch_cloth_install(int n) {
    if(n<0 || n>cloth::capacity || panelLinks+n>totalLinks) return;
    cloth::install(n);
}
EMSCRIPTEN_KEEPALIVE void ch_style(int part,float pin,float bend,float damp,float gravity,
                                  float inertia,float travel,float wind) {
    if (part>=0 && part<np && cloth::capacity)
        cloth::styles[part]={unit(pin),unit(bend),unit(damp),clamp(gravity,0,2),unit(inertia),mm*travel,wind};
}
EMSCRIPTEN_KEEPALIVE void ch_clearance(int start,int end,float gap) {
    if (gaps && start>=0 && end<=nv) for(int i=start;i<end;++i)
        gaps[i].target=gap<0 ? -1 : gap*mm;
}
EMSCRIPTEN_KEEPALIVE void ch_cloth_tune(float unit) {
    if(unit>0) mm=unit;
    cloth::tune();
}
}
