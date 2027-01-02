#pragma once
// Pack two successive levels into four lanes. Each lane is an existing
// node, so surface::order, leaf contents and face IDs remain unchanged.
namespace wide {
#if defined(__wasm_simd128__)
constexpr bool available=true;
struct Boxes {
    alignas(16) float lx[4],ly[4],lz[4],hx[4],hy[4],hz[4];
    inline void set(int k,V lo,V hi) {
        lx[k]=lo.x;ly[k]=lo.y;
        lz[k]=lo.z;hx[k]=hi.x;
        hy[k]=hi.y;hz[k]=hi.z;
    }
    inline v128_t distance(V v) const {
        const auto minus=[](v128_t a,v128_t b){return wasm_f32x4_sub(a,b);};
        const auto gap=[&](float value,v128_t lo,v128_t hi){
            const auto p=wasm_f32x4_splat(value);
            const auto d=wasm_f32x4_pmax(wasm_f32x4_splat(0),wasm_f32x4_pmax(minus(lo,p),minus(p,hi)));
            return wasm_f32x4_mul(d,d);
        };
        return wasm_f32x4_add(wasm_f32x4_add(gap(v.x,wasm_v128_load(lx),wasm_v128_load(hx)),gap(v.y,wasm_v128_load(ly),wasm_v128_load(hy))),gap(v.z,wasm_v128_load(lz),wasm_v128_load(hz)));
    }
};
struct Group { Boxes a,b; int ids[4],child[4]; bool leaves; };
Group *groups;
int room,used;
// A small body under several layers can be tested hundreds of times per
// triangle in one pose. Cache its support intervals in four directions:
// the face normal and one outward in-plane normal per edge. Include all
// three corners even for thin slivers with imperfectly rounded normals.
struct FaceBounds {
    v128_t x,y,z,lo,hi;
    inline v128_t project(V p) const {
        const auto mul=[](v128_t axis,float f){return wasm_f32x4_mul(axis,wasm_f32x4_splat(f));};
        return wasm_f32x4_add(wasm_f32x4_add(mul(x,p.x),mul(y,p.y)),mul(z,p.z));
    }
    void set(V a,V b,V c) {
        const V n=normalized(cross(b-a,c-a));
        const V u=normalized(cross(b-a,n));
        const V v=normalized(cross(c-b,n));
        const V w=normalized(cross(a-c,n));
        // For any pair (face,edge), the largest squared stretch of
        // projection is bounded by the largest absolute Gram row sum.
        // A degenerate or ill-conditioned pair simply disables rejection.
        const float nn=dot(n,n);
        const auto safe=[&](V d){return max(nn,dot(d,d))+std::abs(dot(n,d))<=1.000004f;};
        if(!safe(u) || !safe(v) || !safe(w)) { *this={}; return; }
        x=wasm_f32x4_make(n.x,u.x,v.x,w.x);
        y=wasm_f32x4_make(n.y,u.y,v.y,w.y);
        z=wasm_f32x4_make(n.z,u.z,v.z,w.z);
        const auto p=project(a),q=project(b),r=project(c);
        // Cover projection and barycentric rounding even for a large
        // triangle crossing the origin. Query slack is added separately.
        const auto extent=[](V t){return std::abs(t.x)+std::abs(t.y)+std::abs(t.z);};
        const auto eps=wasm_f32x4_splat(4.e-6f*(1+max(extent(a),max(extent(b),extent(c)))));
        lo=wasm_f32x4_sub(wasm_f32x4_pmin(p,wasm_f32x4_pmin(q,r)),eps);
        hi=wasm_f32x4_add(wasm_f32x4_pmax(p,wasm_f32x4_pmax(q,r)),eps);
    }
    inline bool outside(V p,float d2) const {
        const auto v=project(p);
        const auto gap=wasm_f32x4_sub(v,wasm_f32x4_pmin(hi,wasm_f32x4_pmax(lo,v)));
        const auto square=wasm_f32x4_mul(gap,gap);
        const auto plane=wasm_i32x4_shuffle(square,square,0,0,0,0);
        // Every point on the triangle lies within each projected
        // rectangle. Only the three face-edge pairs are valid tests.
        const auto over=wasm_f32x4_gt(wasm_f32x4_add(plane,square),wasm_f32x4_splat(d2));
        return (wasm_i32x4_bitmask(over)&14)!=0;
    }
};
FaceBounds *faceBounds;
int bodyFaces,faceLimit;
bool buffered;
bool enabled,ready;
void layout() {
    ready=enabled=false;groups=nullptr;room=min(32768,nf/6+8);
    if(previewSearch && patches && capacity>=2048 && top+16+sizeof(Group)*room<510u*1024*1024)
        groups=reserve<Group>(77,room);
    // Optional, allocated last. Never displace solver state or the BVH.
    faceBounds=nullptr;buffered=false;
    faceLimit=min(nf,16384);
    if(groups && top+16+sizeof(FaceBounds)*faceLimit<510u*1024*1024)
        faceBounds=reserve<FaceBounds>(78,faceLimit);
}
int pack(int id){
    const auto &n=surface::nodes[id];
    if(n.size) { bodyFaces=max(bodyFaces,n.first+n.size); return ~id; }
    if(used==room)return 0; // build disables this path on overflow
    const int handle=used++;
    auto &g=groups[handle];
    for(int side=0;side<2;side++) {
        const int j=n.first+side;
        const auto &v=surface::nodes[j];
        const int k=2*side;
        g.ids[k]=v.size ? j : v.first;
        g.ids[k+1]=v.size ? -1 : v.first+1;
        g.child[k]=pack(g.ids[k]);
        g.child[k+1]=v.size ? 0 : pack(g.ids[k+1]);
    }
    g.leaves=true;
    for(int k=0;k<4;k++) if(g.ids[k]>=0 && g.child[k]>=0) g.leaves=false;
    return handle;
}
void build(){
    used=bodyFaces=0;buffered=ready=enabled=false;
    if(size<2048 || !groups || !surface::used || surface::nodes[0].size)return;
    pack(0);enabled=used<room;
    // On very dense bodies the extra refit costs more than the saved tests.
    buffered=enabled && faceBounds && bodyFaces<=faceLimit && bodyFaces<=size*2;
}
void update(){
    ready=true;
    if(buffered) for(int k=0;k<bodyFaces;++k) {
        const int *t=indexBuffer+3*surface::order[k];
        faceBounds[k].set(world[t[0]],world[t[1]],world[t[2]]);
    }
    for(int j=0;j<used;j++){
        auto &g=groups[j];
        for(int k=0;k<4;k++){
            const int id=g.ids[k];
            if(id<0){
                const V far{1.e20f,1.e20f,1.e20f};
                g.a.set(k,far,far);g.b.set(k,{},{});
            }else {
                const auto &q=surface::nodes[id];
                g.a.set(k,q.lo,q.hi);
                if(g.leaves) {
                    const auto &s=slabs[id];
                    g.b.set(k,s.axis,{s.bottom,s.top,0});
                } else {
                    const auto &t=patches[id];
                    g.b.set(k,t.lo,t.hi);
                }
            }
        }
    }
}
// For final groups the second set of six vectors holds the leaf plane
// normals and projection intervals. If p projects to y on a closed
// slab, every x inside obeys |p-x|² >= |p-y|² + |y-x|². The distance
// from y to the leaf box therefore adds another conservative lower bound.
// A shortened normal (small triangle) moves y only part of the way,
// which still satisfies this inequality. Allow for float rounding.
inline v128_t projected(const Group &g,V pos,float pad,float d2) {
    const auto x=wasm_v128_load(g.b.lx),y=wasm_v128_load(g.b.ly),z=wasm_v128_load(g.b.lz);
    const auto a=wasm_f32x4_splat(pos.x),b=wasm_f32x4_splat(pos.y),c=wasm_f32x4_splat(pos.z);
    const auto p=wasm_f32x4_add(wasm_f32x4_add(wasm_f32x4_mul(a,x),wasm_f32x4_mul(b,y)),wasm_f32x4_mul(c,z));
    const auto clamped=wasm_f32x4_pmin(wasm_v128_load(g.b.hy),wasm_f32x4_pmax(p,wasm_v128_load(g.b.hx)));
    const auto q=wasm_f32x4_sub(clamped,p);
    const auto delta=[&](v128_t t,v128_t n,const float *low,const float *high) {
        const auto s=wasm_f32x4_add(t,wasm_f32x4_mul(q,n));
        const auto v=wasm_f32x4_sub(wasm_f32x4_pmin(wasm_v128_load(high),wasm_f32x4_pmax(s,wasm_v128_load(low))),s);
        return wasm_f32x4_mul(v,v);
    };
    const auto u=delta(a,x,g.a.lx,g.a.hx),v=delta(b,y,g.a.ly,g.a.hy),w=delta(c,z,g.a.lz,g.a.hz);
    const auto r=wasm_f32x4_add(wasm_f32x4_add(u,v),wasm_f32x4_add(w,wasm_f32x4_mul(q,q)));
    return wasm_f32x4_sub(r,wasm_f32x4_splat(pad*(8*std::sqrt(d2)+4*pad)));
}
void find(V pos,surface::Link &best,float &d2,float pad,float extra) {
    const V diag=diagonal(pos);
    // The binary BVH halves its triangle count every level. With
    // at most two million faces and 8 per leaf we need at most nine
    // packed levels with three pending siblings each.
    int stack[48],count=0,node=0;
    float dist[48];
    for(;;) {
        if(node>=0){
            const auto &g=groups[node];
            v128_t d=g.a.distance(pos);
            int mask=wasm_i32x4_bitmask(wasm_f32x4_le(d,wasm_f32x4_splat(d2)));
            if(mask) {
                if(g.leaves){
                    d=wasm_f32x4_pmax(d,projected(g,pos,pad,d2));
                    mask&=wasm_i32x4_bitmask(wasm_f32x4_le(d,wasm_f32x4_splat(d2)));
                }else{
                    const auto other=g.b.distance(diag);
                    mask&=wasm_i32x4_bitmask(wasm_f32x4_le(other,wasm_f32x4_splat(9*d2+extra)));
                }
                if(mask) {
                    float lanes[4];wasm_v128_store(lanes,d);
                    int first=__builtin_ctz(mask);mask&=mask-1;
                    while(mask){
                        int k=__builtin_ctz(mask);mask&=mask-1;
                        if(lanes[k]<lanes[first])std::swap(first,k);
                        stack[count]=g.child[k];dist[count++]=lanes[k];
                    }
                    node=g.child[first];continue;
                }
            }
        } else {
            const int id=~node;
            const auto &s=slabs[id];
            const float x=dot(pos,s.axis);
            const float q=max(x-s.top,s.bottom-x)-pad;
            const auto &n=surface::nodes[id];
            if(q<=0 || q*q<=d2) {
                // Project onto the slab first. For a nearly flat garment
                // a query far from the skin can still have a tiny search
                // radius in the two remaining directions.
                const auto xyz=[](const V &p) {
                    return wasm_v128_load32_lane(&p.z,wasm_v128_load64_zero(&p),2);
                };
                const float h=max(0.f,q);
                const auto center=xyz(pos+s.axis*(x>s.top?-h:h));
                const float slack=pad*(8*std::sqrt(d2)+4*pad);
                const auto radius=wasm_f32x4_splat(std::sqrt(max(0.f,d2-h*h)+slack));
                const auto lo=wasm_f32x4_sub(center,radius),hi=wasm_f32x4_add(center,radius);
                const float bound=d2*1.00001f+slack;
                for(int k=n.first;k<n.first+n.size;++k) {
                    if(buffered && faceBounds[k].outside(pos,bound)) continue;
                    const int f=surface::order[k],*t=indexBuffer+3*f;
                    const auto a=xyz(world[t[0]]),b=xyz(world[t[1]]),c=xyz(world[t[2]]);
                    const auto l=wasm_f32x4_pmin(a,wasm_f32x4_pmin(b,c));
                    const auto r=wasm_f32x4_pmax(a,wasm_f32x4_pmax(b,c));
                    if(wasm_i32x4_bitmask(wasm_v128_or(wasm_f32x4_lt(hi,l),wasm_f32x4_lt(r,lo)))) continue;
                    surface::candidate(f,pos,best,d2,t);
                }
            }
        }
        while(count && dist[count-1]>d2)--count;
        if(!count)break;
        node=stack[--count];
    }
}
#else
constexpr bool available=false,enabled=false;
inline void layout() {}
inline void build() {}
inline void update() {}
inline void find(V,surface::Link&,float&,float,float) {}
#endif
}
