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
struct Group { Boxes a,b; int ids[4],child[4]; };
Group *groups;
int room,used;
bool enabled;
void layout() {
    enabled=false;groups=nullptr;room=min(32768,nf/6+8);
    if(!geometryOnly && patches && capacity>=2048 && top+16+sizeof(Group)*room<510u*1024*1024)
        groups=reserve<Group>(77,room);
}
int pack(int id){
    const auto &n=surface::nodes[id];
    if(n.size)return ~id;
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
    return handle;
}
void build(){
    used=0;enabled=false;
    if(size<2048 || !groups || !surface::used || surface::nodes[0].size)return;
    pack(0);enabled=used<room;
}
void update(){
    for(int j=0;j<used;j++){
        auto &g=groups[j];
        for(int k=0;k<4;k++){
            const int id=g.ids[k];
            if(id<0){
                const V far{1.e20f,1.e20f,1.e20f};
                g.a.set(k,far,far);g.b.set(k,far,far);
            }else {
                const auto &q=surface::nodes[id];
                g.a.set(k,q.lo,q.hi);
                const auto &t=patches[id];
                g.b.set(k,t.lo,t.hi);
            }
        }
    }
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
                const auto other=g.b.distance(diag);
                mask&=wasm_i32x4_bitmask(wasm_f32x4_le(other,wasm_f32x4_splat(9*d2+extra)));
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
            if(q<=0 || q*q<=d2) {
                const auto &n=surface::nodes[id];
                for(int k=n.first;k<n.first+n.size;++k)
                    surface::candidate(surface::order[k],pos,best,d2);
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
