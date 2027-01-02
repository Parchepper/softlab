#pragma once
// One-shot rest-pose binding. The host creates a temporary instance of this
// same module for the BVH, so binding never grows or invalidates live views.
// Only validated rows are copied to the character. No mesh data leaves WASM
// for per-frame evaluation.
namespace surface {
using namespace sb;
struct Link {
    int target, face;
    float b, c;
};
static_assert(sizeof(Link) == 16);
struct Node {
    V lo, hi;
    int first, size; // leaf range, or two adjacent child nodes when size = 0
};
V *points;
int *indices, *order;
unsigned char *roles;
Link *links;
Node *nodes;
int verts, faces, used, size, panels;
uintptr_t base, slots[9];
int mode, *bones;
float bias, *weights;
unsigned char *quality;
template<typename T> T* allocate(int slot, int n) {
    base = (base + 15) & ~uintptr_t(15);
    slots[slot] = base;
    base += sizeof(T) * n;
    return reinterpret_cast<T*>(slots[slot]);
}
inline float axis(V p, int k) { return k == 0 ? p.x : k == 1 ? p.y : p.z; }
inline V vertex(int f, int j) { return points[indices[3*f+j]]; }
inline float key(int f, int ax) {
    return axis(vertex(f,0),ax)+axis(vertex(f,1),ax)+axis(vertex(f,2),ax);
}
void build(int id, int start, int end) {
    Node &node = nodes[id];
    V lo = vertex(order[start],0), hi = lo;
    for (int i=start;i<end;i++) for (int j=0;j<3;j++) {
        const V p=vertex(order[i],j);
        lo={std::min(lo.x,p.x),std::min(lo.y,p.y),std::min(lo.z,p.z)};
        hi={std::max(hi.x,p.x),std::max(hi.y,p.y),std::max(hi.z,p.z)};
    }
    node = {lo,hi,start,end-start};
    if (end-start<=8) return;
    const V ext=hi-lo;
    const int ax=ext.x>=ext.y && ext.x>=ext.z ? 0 : ext.y>=ext.z ? 1 : 2;
    const int mid=(start+end)/2;
    std::nth_element(order+start, order+mid, order+end, [ax](int a,int b){
        const float x=key(a,ax),y=key(b,ax);
        return x==y ? a<b : x<y;
    });
    node.first=used;
    used+=2;
    node.size=0;
    build(node.first,start,mid);
    build(node.first+1,mid,end);
}
inline float boxDistance(const Node &node,V p) {
    const V d={clamp(p.x,node.lo.x,node.hi.x)-p.x, clamp(p.y,node.lo.y,node.hi.y)-p.y,
               clamp(p.z,node.lo.z,node.hi.z)-p.z};
    return dot(d,d);
}
// Closest point on all seven Voronoi regions of a triangle. Work in
// doubles for narrow folds and nearly coincident seam vertices.
inline double dp(V a,V b) {return double(a.x)*b.x+double(a.y)*b.y+double(a.z)*b.z;}
void candidate(int f, V p, Link &best, float &limit,const int *tri=nullptr) {
    if(!tri) tri=indices+3*f;
    const V a=points[tri[0]], b=points[tri[1]], c=points[tri[2]];
    const V ab=b-a,ac=c-a;
    const double s=dp(ab,p-a),t=dp(ac,p-a);
    // Reject vertex regions before computing the remaining projections.
    // Preserve the same double-precision tie breaks for adjacent faces.
    const bool atA=s<=0 && t<=0;
    const double u=atA?0:dp(ab,p-b),v=atA?0:dp(ac,p-b);
    const bool atB=u>=0 && v<=u;
    const double m=atB?0:dp(ab,p-c),n=atB?0:dp(ac,p-c);
    double j=0,k=0;
    if (atA) { /* a */ }
    else if (atB) j=1;
    else if (n>=0 && m<=n) k=1;
    else {
        const double z=s*v-u*t,y=m*t-s*n,x=u*n-m*v;
        if (z<=0 && s>=0 && u<=0 && s>u) j=s/(s-u);
        else if (y<=0 && t>=0 && n<=0 && t>n) k=t/(t-n);
        else if (x<=0 && v>=u && m>=n && (v-u)+(m-n)>0) {
            k=(v-u)/((v-u)+(m-n));j=1-k;
        } else {
            const double sum=x+y+z;
            if (!(sum>0)) return;
            j=y/sum;k=z/sum;
        }
    }
    const float w=unit(float(j)), h=clamp(float(k),0,1-w);
    const V diff=(p-a)-ab*w-ac*h;
    const float d=dot(diff,diff);
    if (d<limit || (d==limit && (best.face<0 || f<best.face))) {
        limit=d; best.face=f;best.b=w;best.c=h;
    }
}
template<class Filter> void nearest(int node,V p,Link &best,float &limit,Filter include) {
    if(!include(node)) return;
    const auto &q=nodes[node];
    if (q.size) {
        for (int i=q.first;i<q.first+q.size;i++) candidate(order[i],p,best,limit);
        return;
    }
    const int a=q.first,b=a+1;
    const float da=boxDistance(nodes[a],p), db=boxDistance(nodes[b],p);
    if (da<=db) {
        if (da<=limit) nearest(a,p,best,limit,include);
        if (db<=limit) nearest(b,p,best,limit,include);
    } else {
        if (db<=limit) nearest(b,p,best,limit,include);
        if (da<=limit) nearest(a,p,best,limit,include);
    }
}
inline void nearest(int node,V p,Link &best,float &limit) {
    nearest(node,p,best,limit,[](int) { return true; });
}
bool prepare(int from,bool withLoose=false) {
    int total=0;
    for(int f=0;f<faces;++f){
        const int *index=indices+3*f;
        const int r=roles[index[0]];
        if ((r!=from && !(withLoose && r==132) && !(from==1 && r==65)) ||
            roles[index[1]]!=r || roles[index[2]]!=r) continue;
        const V a=vertex(f,0);
        const V normal=cross(vertex(f,1)-a,vertex(f,2)-a);
        if (dot(normal,normal)>1.e-25f) order[total++]=f;
    }
    if (!total) return false;
    used=1;build(0,0,total);
    return true;
}
// Compare normalized distributions in one skeleton identity space. The
// source distribution belongs to the closest point, not the whole triangle.
float overlap(int i,const Link &l) {
    if (bones[4*i]<0) return -1;
    const int *t=indices+3*l.face;
    const float area[3]={1-l.b-l.c,l.b,l.c};
    for(int j=0;j<3;++j) if(area[j]>1.e-5f && bones[4*t[j]]<0) return -1;
    float sum=0;
    for(int k=4*i;k<4*i+4;++k) {
        if(weights[k]<=0) continue;
        const int id=bones[k];
        bool duplicate=false;
        for(int j=4*i;j<k;++j) if(bones[j]==id && weights[j]>0) duplicate=true;
        if(duplicate) continue;
        float target=weights[k],src=0;
        for(int j=k+1;j<4*i+4;++j) if(bones[j]==id) target+=weights[j];
        for(int j=0;j<3;++j) for(int s=4*t[j];s<4*t[j]+4;++s)
            if(bones[s]==id) src+=area[j]*weights[s];
        sum+=std::min(src,target);
    }
    return unit(sum);
}
void ranked(int node,V p,float radius2,float cost,Link &best,float &score,float &affinity) {
    const auto &q=nodes[node];
    if(boxDistance(q,p)>std::min(radius2,score)) return;
    if(!q.size) {
        ranked(q.first,p,radius2,cost,best,score,affinity);
        ranked(q.first+1,p,radius2,cost,best,score,affinity);
        return;
    }
    for(int j=q.first;j<q.first+q.size;++j) {
        Link l={best.target,-1,0,0};
        float d=std::min(radius2,score);
        candidate(order[j],p,l,d);
        if(l.face<0) continue;
        const float w=overlap(best.target,l);
        if(w<.25f) continue;
        const float value=d+cost*(1-w)*(1-w);
        if(value<score || (value==score && l.face<best.face)) {
            best=l;score=value;affinity=w;
        }
    }
}
void pass(int to,float gap) {
    for (int i=0;i<verts;++i) if (roles[i]==to) {
        const V p=points[i];
        float best=gap*gap;
        if (boxDistance(nodes[0],p)>best) continue;
        Link l={i,-1,0,0};
        nearest(0,p,l,best);
        if (l.face<0) continue;
        if(mode) {
            const int nearestFace=l.face;
            float w=overlap(i,l);
            const float cost=std::min(bias*bias,gap*gap);
            // Keep a spatial fallback unless the artist required evidence
            // of shared motion. Never expand the user's search radius.
            if (bones[4*i]>=0 && w<.99999f) {
                const float loss=1-std::max(0.f,w);
                float score=mode==2 && w<.25f ? gap*gap+2*cost : best+cost*loss*loss;
                ranked(0,p,gap*gap,cost,l,score,w);
            }
            if(nearestFace!=l.face) quality[i]|=1;
            if(w<.25f) {
                quality[i]|=w<0 ? 4 : 2;
                // A reverse probe on an unrelated limb would immediately
                // undo the binding choice. Sweeps still see all body faces.
                if(mode==2 || (to==1 && w>=0)) {quality[i]|=8;continue;}
            }
        }
        if(to==1) {
            // Skin tangentially beyond an open hem is not under the panel.
            // Attaching it to a remote corner creates a false plane when
            // the joint bends. Dynamic crossings still test all body faces.
            const V a=vertex(l.face,0),u=vertex(l.face,1)-a,v=vertex(l.face,2)-a;
            const V delta=(p-a)-u*l.b-v*l.c;
            const V axis=normalized(cross(u,v));
            const float z=dot(delta,axis);
            if(dot(delta,delta)>3.f*z*z+1.e-12f) continue;
        }
        links[size++]=l;
        roles[i]|=128;
    }
}
extern "C" {
EMSCRIPTEN_KEEPALIVE int sl_bind_layout(int n,int f) {
    if(n<1 || n>1000000 || f<1 || f>2000000) return 0;
    base=reinterpret_cast<uintptr_t>(&__heap_base);
    verts=n;faces=f;mode=0;
    points=allocate<V>(0,n);indices=allocate<int>(1,3*f);roles=allocate<unsigned char>(2,n);
    links=allocate<Link>(3,n);order=allocate<int>(4,f);nodes=allocate<Node>(5,f);
    return int(base);
}
EMSCRIPTEN_KEEPALIVE int sl_bind_weights(int strategy,float scale) {
    if(!points || strategy<1 || strategy>2 || !(scale>0 && std::isfinite(scale))) return 0;
    mode=strategy;bias=20.f*scale;
    bones=allocate<int>(6,4*verts);
    weights=allocate<float>(7,4*verts);
    quality=allocate<unsigned char>(8,verts);
    return int(base);
}
EMSCRIPTEN_KEEPALIVE int sl_bind_ptr(int slot) {return slot>=0 && slot<9 ? int(slots[slot]) : 0;}
EMSCRIPTEN_KEEPALIVE int sl_bind_panels() {return panels;}
EMSCRIPTEN_KEEPALIVE int sl_bind_count() {return size;}
EMSCRIPTEN_KEEPALIVE int sl_bind(float gap,int details) {
    if (!points || !(gap>0 && std::isfinite(gap))) return -1;
    for(int i=0;i<verts;i++)
        if (!std::isfinite(dot(points[i],points[i])) || roles[i]>4) return -1;
    for(int i=0;i<faces*3;i++) if (indices[i]<0 || indices[i]>=verts) return -1;
    size=panels=0;
    if(mode) std::fill_n(quality,verts,0);
    if (!prepare(1)) return -2;
    pass(2,gap);
    panels=size;
    // Only fully matched panel faces may drive details. A panel can never
    // read from a detail, and the second pass cannot be its own source.
    // One row per vertex at most. Store body-to-panel queries after the
    // followers so they never enter a mask or drive a body displacement.
    // Loose points are driven by the animated mesh and structural edges.
    // Their hems need no nearby skin in the bind pose.
    for(int i=0;i<verts;++i) if(roles[i]==4) {
        roles[i]|=128;
        links[size++]={i,0,0,0};
    }
    const bool loose=size>panels;
    if (size && prepare(2|128,loose)) {
        if (details) pass(3,gap);
        const int followers=size;
        if (!loose || (panels && prepare(2|128))) pass(1,gap);
        return followers;
    }
    return size;
}
}
}

