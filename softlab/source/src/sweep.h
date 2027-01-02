#pragma once
// Continuous, one-sided point / moving triangle contacts. Both trajectories
// are linear over ONE solver tick. Fitted targets follow their animated
// attachments, loose points carry the previous edge solve and local lift.
namespace sweep {
struct Motion {
    V shift;
    int code, life; // 1 detected, 2 corrected, 3 capped, 4 pinned
};
Motion *state;
V *previous;
float *speed;
float threshold;
bool active, primed, remeasure;
struct Report { int hits,moved,capped,pinned,events,limited; float peak; } report;
inline int rows() { return active ? panelLinks+cloth::size : 0; }
void layout() {
    active=primed=false;
    state=nullptr;
    const int nodes=nf/2+2;
    if(!cloth::tags || top+nv*(sizeof(Motion)+sizeof(V))+nodes*sizeof(float)+48>510u*1024*1024) return;
    previous=reserve<V>(52,nv);
    state=reserve<Motion>(53,nv);
    speed=reserve<float>(54,nodes);
}
void reset() {
    primed=false;
    report={};
    if(active) std::fill_n(state,rows(),Motion{});
}
inline V low(V a,V b) {return {min(a.x,b.x),min(a.y,b.y),min(a.z,b.z)};}
inline V high(V a,V b) {return {max(a.x,b.x),max(a.y,b.y),max(a.z,b.z)};}
// Reuse the body hierarchy. Discrete proximity queries refit it to a
// single pose before use. Never reuse these wider boxes as exact distances.
void refit() {
    for(int id=surface::used-1;id>=0;--id) {
        auto &q=surface::nodes[id];
        if(!q.size) {
            const int a=q.first,b=a+1;
            q.lo=low(surface::nodes[a].lo,surface::nodes[b].lo);
            q.hi=high(surface::nodes[a].hi,surface::nodes[b].hi);
            speed[id]=max(speed[a],speed[b]);
            continue;
        }
        V lo={1.e30f,1.e30f,1.e30f}, hi=lo*(-1);
        float s=0;
        cloth::eachVertex(q,true,[&](int i) {
            lo=low(lo,low(previous[i],world[i]));
            hi=high(hi,high(previous[i],world[i]));
            const V v=world[i]-previous[i];
            s=max(s,dot(v,v));
        });
        q.lo=lo;q.hi=hi;speed[id]=std::sqrt(s);
    }
}
struct Query {
    V start, end, velocity, lo, hi;
    float length, time;
    int face;
    V normal;
    float depth;
};
// Signed volume is cubic when all four points move. Split it at both
// derivative roots so even an enter-and-exit within a tick can be found.
void crossing(int f,Query &q,const V *previous=sweep::previous,float threshold=sweep::threshold,float *bary=nullptr,const int *tri=nullptr) {
    if(!tri) tri=indexBuffer+3*f;
    const int a=tri[0],b=tri[1],c=tri[2];
    const V a0=previous[a],b0=previous[b],c0=previous[c];
    const V l=low(low(a0,world[a]),low(low(b0,world[b]),low(c0,world[c])));
    if(q.hi.x<l.x || q.hi.y<l.y || q.hi.z<l.z) return;
    const V h=high(high(a0,world[a]),high(high(b0,world[b]),high(c0,world[c])));
    if(q.lo.x>h.x || q.lo.y>h.y || q.lo.z>h.z) return;
    const V va=world[a]-a0,vb=world[b]-b0,vc=world[c]-c0;
    const V r=q.start-a0,dr=q.velocity-va,u=b0-a0,v=c0-a0,du=vb-va,dv=vc-va;
    const V db=q.velocity-vb,dc=q.velocity-vc;
    if(max(dot(dr,dr),max(dot(db,db),dot(dc,dc)))<threshold*threshold) return;
    const float sign=bary ? (dot(r,cross(u,v))<0 ? -1.f : 1.f) : (cloth::tags[a]==65 ? -1.f : 1.f);
    const V n0=cross(u,v)*sign, n1=(cross(du,v)+cross(u,dv))*sign, n2=cross(du,dv)*sign;
    const double A=surface::dp(dr,n2), B=surface::dp(r,n2)+surface::dp(dr,n1);
    const double C=surface::dp(r,n1)+surface::dp(dr,n0), D=surface::dp(r,n0);
    // Positive Bernstein control values bound the entire cubic above
    // the plane. Skip root isolation for obvious same-side fabric motion.
    if(bary && D>0 && 3*D+C>0 && 3*D+2*C+B>0 && A+B+C+D>0) return;
    const auto poly=[&](double t){return ((A*t+B)*t+C)*t+D;};
    double stops[3];
    int count=0;
    const auto add=[&](double x){if(x>0 && x<1) stops[count++]=x;};
    const double disc=B*B-3*A*C;
    if(disc>0) {
        const double z=-B-std::copysign(std::sqrt(disc),B);
        if(A!=0) add(z/(3*A));
        if(z!=0) add(C/z);
        if(count==2 && stops[1]<stops[0]) std::swap(stops[0],stops[1]);
    }
    stops[count++]=1;
    double start=0, left=D;
    for(int k=0;k<count;k++) {
        double l=start,h=stops[k];
        const double right=poly(h);
        const bool enters=left>=0 && right<=0 && right<left;
        start=h;left=right;
        if(!enters || l>q.time) continue;
        if(A==0 && B==0) h=std::clamp(-D/C,0.,1.);
        else for(int j=0;j<18;j++) {
            const double m=.5*(l+h);
            if(poly(m)>0) l=m; else h=m;
        }
        const float t=float(h);
        if(t>q.time || (t==q.time && f>=q.face)) continue;
        const V e=u+du*t,g=v+dv*t,n=cross(e,g),p=r+dr*t;
        const float n2at=dot(n,n);
        if(!(n2at>1.e-24f)) continue;
        const float y=dot(cross(p,g),n)/n2at,z=dot(cross(e,p),n)/n2at;
        if(y<-.00002f || z<-.00002f || y+z>1.00002f) continue;
        const V axis=n*(sign/std::sqrt(n2at)),relative=dr-du*y-dv*z;
        const float approach=-dot(relative,axis);
        if(approach<=mm*.0001f || dot(relative,relative)<threshold*threshold) continue;
        // Transport the hit point with its triangle. Only the component
        // normal to the surface blocks motion, leaving tangential slip free.
        if(bary) {bary[0]=y;bary[1]=z;}
        q.face=f;q.time=t;q.normal=axis;q.depth=approach*(1-t);
        return;
    }
}
void visit(int id, Query &q) {
    const auto &n=surface::nodes[id];
    if(q.length+speed[id]<threshold || q.lo.x>n.hi.x || q.lo.y>n.hi.y || q.lo.z>n.hi.z ||
       q.hi.x<n.lo.x || q.hi.y<n.lo.y || q.hi.z<n.lo.z) return;
    if(!n.size) { visit(n.first,q);visit(n.first+1,q); return; }
    for(int i=n.first;i<n.first+n.size;++i) crossing(surface::order[i],q);
}
float room(int k,int i) {
    const float free=mobility(i);
    if(k<panelLinks) return max(0.f,contactCap-scratch[rep[i]])*free;
    const float used=max(0.f,goalGap(i)-gaps[i].before);
    return max(0.f,contactCap-used)*free;
}
// Read the refitted tree and both poses. Only the row's own motion
// state changes, with impact counts accumulated separately per lane.
void advanceRows(int begin,int end,bool inspect,int &events,int &limited) {
    for(int k=begin;k<end;++k) {
        const int i=surfaceLinks[k].target;
        auto &s=state[k];
        if(s.life>0) --s.life;
        if(!s.life) s.code=0;
        // Release a fast impact over a few ticks, without injecting energy
        // into the rig or spending a second full discrete correction budget.
        const float budget=contactMode==2 ? (k<panelLinks ? contactCap*mobility(i) : room(k,i)) : 0;
        // A free panel inherits the impact through the edge solver.
        // Only the fraction that the solver could not carry needs a fade.
        const int j=k-panelLinks;
        const float release=j<0 ? 1.f : 1.f-cloth::points[cloth::root(j)].free;
        s.shift=limit(s.shift*(.80f*release),budget);
        if(dot(s.shift,s.shift)<mm*mm*.0001f) s.shift={};
        if(!inspect || !surface::used) continue;
        const V a=previous[i],b=world[i]+s.shift,d=b-a;
        Query q={a,b,d,low(a,b),high(a,b),norm(d),2,-1,{},0};
        visit(0,q);
        if(q.face<0) continue;
        ++events;
        s.life=6; s.code=1;
        if(contactMode!=2) continue;
        if(mobility(i)<=0) {s.code=4;continue;}
        const V want=s.shift+q.normal*((q.depth+goalGap(i))*mobility(i));
        s.shift=limit(want,budget);
        s.code=2;
        if(norm(want)>budget+.0002f*mm) { s.code=3; ++limited; }
    }
}
void advance() {
    bool inspect=false;
    const float half2=threshold*threshold*.25f;
    for(int i=0;i<nv;i++) if(cloth::tags[i]&1) {
        const V d=world[i]-previous[i];
        if(dot(d,d)>=half2) {inspect=true;break;}
    }
    if(!inspect) for(int k=0;k<rows();k++) {
        const int i=surfaceLinks[k].target;
        const V d=world[i]-previous[i];
        if(dot(d,d)>=half2) {inspect=true;break;}
    }
    if(inspect) refit();
#if defined(SOFTLAB_PARALLEL)
    if(inspect) {
        if(const int helpers=pool::dispatch(pool::Sweep,rows())) {
            for(int lane=0;lane<=helpers;++lane) {
                report.events+=pool::slots[lane].events;
                report.limited+=pool::slots[lane].limited;
            }
            return;
        }
    }
#endif
    advanceRows(0,rows(),inspect,report.events,report.limited);
}
inline V attachment(int k,int i) {
    const V delta=followDelta(k)*followMix+weighted[rep[i]]*(1-followMix);
    return pose[i]+delta*mobility(i);
}
// Fitted fold and reverse probes are stateless. Keep them at display and
// bake samples. Sweeps need the actual animation on every integration tick.
void simulate(bool measure) {
    report={};
    for(int i=0;i<nv;i++) if(cloth::tags[i]&1) world[i]=pose[i]+weighted[rep[i]];
    hits={};
    cloth::collide(true,true,measure);
    // The structural iteration is done. Reuse its workspace until the
    // next tick instead of looking up every loose contact twice.
    for(int k=0;k<cloth::size;k++) cloth::points[k].next=world[cloth::row(k).target];
    for(int k=0;k<panelLinks;++k) {
        const int i=surfaceLinks[k].target;
        world[i]=attachment(k,i);
    }
    if(primed) advance();
    std::memcpy(previous,world,nv*sizeof(V));
    for(int k=0;k<rows();++k) {
        const int j=k-panelLinks;
        previous[surfaceLinks[k].target]+=state[k].shift;
        if(j>=0 && cloth::root(j)==j) cloth::points[j].lift+=state[k].shift;
    }
    primed=true;
}
void apply(bool measure) {
    remeasure=false;
    if(!active) return;
    report.hits=report.moved=report.capped=report.pinned=0;
    report.peak=0;
    if(!primed) std::memcpy(previous,world,nv*sizeof(V));
    for(int k=0;k<rows();++k) {
        const int i=surfaceLinks[k].target;
        const auto &s=state[k];
        if(!primed) previous[i]=(k<panelLinks ? attachment(k,i) : world[i])+s.shift;
        if(s.code) {
            ++report.hits;
            if(s.code==3) ++report.capped;
            if(s.code==4) ++report.pinned;
        }
        const float len=norm(s.shift);
        if(contactMode!=2 || !(len>0) || mobility(i)<=0) continue;
        V push=s.shift;
        if(k<panelLinks) {
            // Credit any discrete lift in the same direction. Keep the
            // linked skin constraint and the shared per-point push cap.
            const V axis=push*(1.f/len);
            const float done=max(0.f,dot(axis,world[i]-attachment(k,i)));
            float amount=min(room(k,i),max(0.f,len-done));
            const auto &l=surfaceLinks[k];
            const int *t=indexBuffer+3*faceOf(l);
            const V a=world[t[0]],n=cross(world[t[1]]-a,world[t[2]]-a);
            if(dot(n,n)>1.e-24f) {
                const V outward=normalized(n)*(l.face<0 ? -1.f : 1.f);
                const float slope=dot(axis,outward),gap=dot(world[i]-a,outward);
                if(slope<0) amount=min(amount,max(0.f,gap-goalGap(i))/(-slope));
                if(amount>0) {
                    gaps[i].after=gap+slope*amount;
                    remeasure=true;
                }
            }
            push=axis*amount;
            normal[i]+=push*(1.f/mobility(i));
        }
        if(s.code && dot(push,push)>0) ++report.moved;
        world[i]+=push;
        if(measure && k>=panelLinks) {
            V direction={};
            gaps[i].after=cloth::sample(k-panelLinks,world[i],direction);
        }
        report.peak=max(report.peak,norm(push));
    }
    primed=true;
}
// Trim has consumed the panel displacements, so normal is scratch again.
// Re-evaluate the reverse probes against the final triangles. A changed
// corner can change the measured clearance of its two unmoved neighbours.
void finishGaps() {
    if(!remeasure) return;
    for(int k=0;k<panelLinks;++k) {
        const auto &l=surfaceLinks[k];
        const int i=l.target,*t=indexBuffer+3*faceOf(l);
        const V a=world[t[0]],n=cross(world[t[1]]-a,world[t[2]]-a);
        const float sq=dot(n,n);
        normal[i]=sq>1.e-24f ? n*((l.face<0?-1.f:1.f)/std::sqrt(sq)) : V{};
        gaps[i].after=sq>1.e-24f ? dot(world[i]-a,normal[i]) : 1.e20f;
    }
    for(int k=0;k<reverseCount;++k) interiorContact(surfaceLinks[totalLinks+k],true);
}
}
extern "C" {
EMSCRIPTEN_KEEPALIVE int ch_sweep_available() {return sweep::state!=nullptr;}
EMSCRIPTEN_KEEPALIVE void ch_sweep_set(int enable,float tolerance,int bind) {
    const bool next=enable && sweep::state && contactMode && totalLinks && tolerance>=0 && tolerance<=30;
    const bool rebuild=next && (!sweep::active || bind);
    const float threshold=tolerance*mm;
    if(bind || next!=sweep::active || sweep::threshold!=threshold) {
        sweep::active=next;
        sweep::threshold=threshold;
        sweep::reset();
    }
    if(rebuild && !cloth::size) cloth::tree();
}
EMSCRIPTEN_KEEPALIVE float ch_sweep_info(int field) {
    const auto &r=sweep::report;
    switch(field) {
        case 0:return r.hits;
        case 1:return r.moved;
        case 2:return r.capped;
        case 3:return r.pinned;
        case 4:return sweep::active ? r.peak/mm : 0;
        case 5:return r.events;
        case 6:return r.limited;
        default:return 0;
    }
}
}
