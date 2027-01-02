#pragma once
namespace refine {
// After the proxy pass only the feature masks must survive. Keep
// original triangle boxes after the per-node projections when there
// is enough spare space. Dense rigs can fall back to the leaf search.
Face *boundaries;
// Narrow-phase work is restricted to vertices inside another panel's
// expanded bounds. Votes use the same layer, pin and push rules as the
// primary solver. Do not apply tangential friction twice in one time step.
// Flat patches of two parallel layers overlap many axis-aligned boxes,
// especially on a diagonal. Project each small subtree onto a shared
// face normal and bound *all* its vertices there. The normal only
// affects pruning. It need not match the contact or vertex normals.
// The last proxy pass has finished, so these temporary projections can
// reuse the bounds and normals in geometry without changing features.
void refit(int id,int length,V axis,bool retry) {
    auto &b=surface::nodes[id];
    auto &g=geometry[id];
    // Within one solve all children keep the first pass's axis. A leaf
    // with no displaced vertices can reuse both bounds on a retry.
    if(retry) axis=g.normal;
    else if(length<=64 && !dot(axis,axis)) {
        int leaf=id;
        while(!surface::nodes[leaf].size) leaf=surface::nodes[leaf].first;
        const int *t=indexBuffer+3*surface::order[surface::nodes[leaf].first];
        const V a=world[t[0]];
        axis=normalized(cross(world[t[1]]-a,world[t[2]]-a));
    }
    g.normal=axis;
    if(!b.size) {
        const int a=b.first,c=a+1;
        refit(a,length/2,axis,retry);
        refit(c,length-length/2,axis,retry);
        g.revisit=geometry[a].revisit||geometry[c].revisit;
        if(retry && !g.revisit) return;
        b.lo=low(surface::nodes[a].lo,surface::nodes[c].lo);
        b.hi=high(surface::nodes[a].hi,surface::nodes[c].hi);
        g.bounds.lo.x=min(geometry[a].bounds.lo.x,geometry[c].bounds.lo.x);
        g.bounds.hi.x=max(geometry[a].bounds.hi.x,geometry[c].bounds.hi.x);
    } else {
        g.revisit=false;
        if(retry) {
            for(int j=b.first;j<b.first+b.size;++j) {
                const int *t=indexBuffer+3*surface::order[j];
                if((points[rep[t[0]]].flags|points[rep[t[1]]].flags|points[rep[t[2]]].flags)&128) {
                    g.revisit=true;
                    break;
                }
            }
            if(!g.revisit) return;
        }
#if defined(__wasm_simd128__)
        // Fit the three world axes and the shared face projection together.
        // Keep dot() in its original order and store only the three actual
        // coordinates in each packed V. The fourth lane belongs to the slab.
        auto lo=wasm_f32x4_splat(1.e30f),hi=wasm_f32x4_splat(-1.e30f);
        const auto projected=[&](int i){
            const V v=world[i];
            return wasm_f32x4_make(v.x,v.y,v.z,dot(v,axis));
        };
        const auto save=[](V &v,v128_t x){
            wasm_v128_store64_lane(&v,x,0);
            wasm_v128_store32_lane(&v.z,x,2);
        };
        for(int j=b.first;j<b.first+b.size;++j) {
            const int *t=indexBuffer+3*surface::order[j];
            const auto a=projected(t[0]),b=projected(t[1]),c=projected(t[2]);
            const auto l=wasm_f32x4_pmin(a,wasm_f32x4_pmin(b,c));
            const auto h=wasm_f32x4_pmax(a,wasm_f32x4_pmax(b,c));
            lo=wasm_f32x4_pmin(lo,l);
            hi=wasm_f32x4_pmax(hi,h);
            if(boundaries) {
                const auto pad=wasm_f32x4_mul(wasm_f32x4_pmax(h,wasm_f32x4_neg(l)),wasm_f32x4_splat(2.e-6f));
                save(boundaries[j].bounds.lo,wasm_f32x4_sub(l,pad));
                save(boundaries[j].bounds.hi,wasm_f32x4_add(h,pad));
            }
        }
        save(b.lo,lo);save(b.hi,hi);
        g.bounds.lo.x=wasm_f32x4_extract_lane(lo,3);
        g.bounds.hi.x=wasm_f32x4_extract_lane(hi,3);
#else
        V lo={1.e30f,1.e30f,1.e30f},hi=lo*(-1);
        float bottom=1.e30f,top=-1.e30f;
        const auto include=[&](V v){
            lo=low(lo,v);hi=high(hi,v);
            const float h=dot(v,axis);
            bottom=min(bottom,h);top=max(top,h);
        };
        for(int j=b.first;j<b.first+b.size;++j) {
            const int *t=indexBuffer+3*surface::order[j];
            const V a=world[t[0]],b=world[t[1]],c=world[t[2]];
            include(a);include(b);include(c);
            if(boundaries) {
                // Allow for cancellation in the projected barycentric sum
                // even when the triangle itself spans the model origin.
                const V l=low(a,low(b,c)),h=high(a,high(b,c));
                const V pad=high(h,l*(-1.f))*2.e-6f;
                boundaries[j].bounds={l-pad,h+pad};
            }
        }
        b.lo=lo;b.hi=hi;
        g.bounds.lo.x=bottom;g.bounds.hi.x=top;
#endif
    }
}

// Candidate bits index at most 64 full-resolution panels. Proxy-reduced
// parts are bounded using *all* original vertices. A newly moved point
// can reach another part, so refresh on each retry, including inspection.
bool shortlist(float distance) {
    bool found=false;
    for(int j=0;j<count;++j) {
        auto &a=fabric::panels[panels[j].part];
        a.candidates=0;
        for(int k=0;k<j;++k) {
            auto &b=fabric::panels[panels[k].part];
            if(!near(a,b,distance+2.e-6f))continue;
            a.candidates|=uint64_t(1)<<k;
            b.candidates|=uint64_t(1)<<j;
            found=true;
        }
    }
    return found;
}
// The retry and inspection radii are small and fixed. Reject whole boxes
// against the same padded range as their faces, retaining spherical leaf
// tests and surface::candidate's deterministic closest-face tie break.
// The median split halves at most 2M triangles down to leaves of eight.
// A depth-first traversal needs only one pending sibling per level.
void nearest(int root,V x,surface::Link &h,float &d2,bool local,float pad,const Padded &range) {
    int pending[24],size=0;
    pending[size++]=root;
    while(size) {
        const int id=pending[--size];
        const auto &q=surface::nodes[id];
        if(!range.touches(q)) continue;
        const auto &g=geometry[id];
        if(local && !g.revisit) continue;
        if(dot(g.normal,g.normal)) {
            const float s=dot(x,g.normal);
            if(s<g.bounds.lo.x-pad || s>g.bounds.hi.x+pad) continue;
        }
        if(!q.size) {
            pending[size++]=q.first+1;
            pending[size++]=q.first;
            continue;
        }
        if(surface::boxDistance(q,x)>d2) continue;
        for(int k=q.first;k<q.first+q.size;++k) {
            if(!boundaries || range.touches(boundaries[k])) surface::candidate(surface::order[k],x,h,d2);
        }
    }
}
void run(bool moving,bool moved) {
    const float radius=gap*.80f,alarm=gap*.40f;
    sliding=false;
    for(int pass=0;pass<=2;pass++) {
        const bool inspect=pass==2;
        const float distance=inspect ? alarm : radius;
        if(moved || pass) bounds(false);
        if(!shortlist(distance))break;
        swapTree();
        boundaries=surface::used+original<=nf ? geometry+surface::used : nullptr;
        for(int j=0;j<count;++j) refit(panels[j].root,panels[j].length,{},pass!=0);
        bool found=false;
        for(int k=0;k<rows();++k) {
            auto &p=points[target(k)];
            p.sum={};p.votes=0;
        }
        for(int k=0;k<rows();++k) {
            const int i=target(k);
            auto &p=points[i];
            if(!p.layer || i!=rep[i]) continue;
            const V x=world[i];
            uint64_t active=fabric::panels[p.part].candidates;
            if(!active) continue;
            const float radiusPad=distance+2.e-6f*(1+std::abs(x.x)+std::abs(x.y)+std::abs(x.z));
            const Padded range(surface::Node{x,x,0,0},radiusPad);
            while(active) {
                const int j=__builtin_ctzll(active);
                active&=active-1;
                const auto &panel=panels[j];
                float d2=distance*distance;
                if(surface::boxDistance(surface::nodes[panel.root],x)>d2) continue;
                surface::Link h={i,-1,0,0};
                const bool local=pass && !(p.flags&128);
                nearest(panel.root,x,h,d2,local,radiusPad,range);
                if(h.face<0) continue;
                if(inspect) {p.flags|=256;break;}
                const int *t=indexBuffer+3*h.face;
                const V a=world[t[0]],b=world[t[1]],c=world[t[2]];
                const V normal=cross(b-a,c-a);
                if(dot(normal,normal)<1.e-24f) continue;
                const float w=1.f-h.b-h.c;
                const V sep=(x-a)-(b-a)*h.b-(c-a)*h.c;
                const float d=std::sqrt(d2);
                V axis=d>.0005f*mm ? normalized(sep) : normalized(normal)*side(i,t[0]);
                bool crossed=false;
                if(moving) {
                    const V u=last[t[0]],v=last[t[1]]-u,z=last[t[2]]-u;
                    const V prior=last[i]-u-v*h.b-z*h.c;
                    const V prevN=cross(v,z);
                    // Continue on the previous side for interior crossings.
                    // A closest point on an open hem may move around it.
                    const float prev=dot(prior,prevN);
                    if(prev*dot(sep,normal)<0 && w>0 && h.b>0 && h.c>0 && dot(prevN,normal)>0) {
                        axis=normalized(normal)*(prev>0 ? 1.f:-1.f);
                        crossed=true;
                    } else if(d<.0005f*mm && dot(prior,prior)>mm*mm*1.e-6f)
                        axis=normalized(prior);
                }
                const int ids[4]={i,t[0],t[1],t[2]};
                const float weights[4]={1,-w,-h.b,-h.c};
                constrain(ids,weights,4,axis,gap-dot(sep,axis),crossed);
                p.flags|=128;
                found=true;
            }
        }
        swapTree();
        if(!found || inspect) break;
        bool changed=false;
        for(int k=0;k<rows();++k) {
            const int i=target(k);
            auto &p=points[i];
            if(!p.votes) continue;
            const float budget=cap*p.free;
            const V candidate=p.shift+p.sum*(1.f/p.votes);
            if(dot(candidate,candidate)>budget*budget) p.flags|=8;
            const V d=protect(i,limit(candidate,budget));
            changed|=dot(d-p.shift,d-p.shift)>0;
            p.shift=d;p.flags|=128;
        }
        if(!changed) {pass=1;continue;}
        points[target(0)].flags+=512;
        for(int k=0;k<rows();++k) {
            const int i=target(k);
            world[i]=points[i].base+points[rep[i]].shift;
        }
    }
}
}
