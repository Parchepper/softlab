#pragma once
#if defined(__wasm_simd128__)
#include <wasm_simd128.h>
// The three box coordinates occupy the first three lanes. The spare
// lane comes from the enclosing Node / Face and is deliberately ignored.
struct Padded {
    v128_t lo,hi;
    template<class T> static v128_t bound(const T &b,int offset) {
        static_assert(sizeof(T)>=sizeof(V)+sizeof(v128_t));
        return wasm_v128_load(reinterpret_cast<const unsigned char *>(&b)+offset);
    }
    template<class T> explicit Padded(const T &b,float pad) {
        const auto d=wasm_f32x4_splat(pad);
        lo=wasm_f32x4_sub(bound(b,0),d);
        hi=wasm_f32x4_add(bound(b,sizeof(V)),d);
    }
    template<class T> bool touches(const T &b) const {
        const auto inside=wasm_v128_and(wasm_f32x4_ge(hi,bound(b,0)),
                                        wasm_f32x4_le(lo,bound(b,sizeof(V))));
        return (wasm_i32x4_bitmask(inside)&7)==7;
    }
};
static_assert(offsetof(Face,bounds)==0 && offsetof(Box,hi)==sizeof(V) &&
              offsetof(surface::Node,lo)==0 && offsetof(surface::Node,hi)==sizeof(V));
#else
struct Padded {
    Box range;
    explicit Padded(const Face &f,float pad):Padded(f.bounds,pad) {}
    bool touches(const Face &f) const {return touches(f.bounds);}
    template<class T> explicit Padded(const T &b,float pad) {
        const V d={pad,pad,pad};
        range={b.lo-d,b.hi+d};
    }
    template<class T> bool touches(const T &b) const {return overlaps(range,b.lo,b.hi);}
};
#endif
// Descend overlapping subtrees together. An identical node pair expands
// into just three child pairs. No per-triangle restart from the root.
void collideNodes(int a,int b,bool same,bool moving,bool canPierce) {
    const auto &u=nodes[a],&v=nodes[b];
    const bool diagonal=a==b;
    if(!diagonal && !Padded(v,gap).touches(u)) return;
    if(!u.size || !v.size) {
        if(diagonal) {
            collideNodes(u.first,u.first,true,moving,canPierce);
            collideNodes(u.first,u.first+1,true,moving,canPierce);
            collideNodes(u.first+1,u.first+1,true,moving,canPierce);
        } else if(!u.size && (v.size || dot(u.hi-u.lo,u.hi-u.lo)>=dot(v.hi-v.lo,v.hi-v.lo))) {
            collideNodes(u.first,b,same,moving,canPierce);
            collideNodes(u.first+1,b,same,moving,canPierce);
        } else {
            collideNodes(a,v.first,same,moving,canPierce);
            collideNodes(a,v.first+1,same,moving,canPierce);
        }
        return;
    }
    for(int j=u.first;j<u.first+u.size;++j) {
        const int f=faces[j];
        const auto &q=geometry[f];
        const Padded range(q,gap);
        if(!diagonal && !range.touches(v))continue;
#if defined(__wasm_simd128__)
        if(leaves) {
            // Mask padded lanes and the diagonal before visiting low bits first.
            int mask=leaves[b].hits(q.bounds,gap)&((1<<v.size)-1);
            if(diagonal)mask&=~((1<<(j+1-v.first))-1);
            while(mask) {
                const int g=faces[v.first+__builtin_ctz(mask)];
                mask&=mask-1;
                const bool overlap=canPierce && Padded(q,0).touches(geometry[g]);
                pair(min(f,g),max(f,g),moving && overlap,same,overlap);
            }
            continue;
        }
#endif
        for(int k=diagonal?j+1:v.first;k<v.first+v.size;++k) {
            const int g=faces[k];
            const auto &w=geometry[g];
            if(!range.touches(w))continue;
            const bool overlap=canPierce && Padded(q,0).touches(w);
            pair(min(f,g),max(f,g),moving && overlap,same,overlap);
        }
    }
}
