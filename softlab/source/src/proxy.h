#pragma once
// Included inside fabric. Construct the contact mesh from the rest pose
// once, never from the animated pose or the renderer's level of detail.
namespace proxy {
int *owner,*triangles,*offsets,*edges;
int capacity,quality;
bool reduced;
void layout() {
    owner=nullptr;
    if(!points || nf<1024) return;
    // Keep full precision available on rigs near the WASM memory ceiling.
    const size_t room=(510u*1024*1024-top)/sizeof(int);
    if(room<=size_t(2*nv+20)) return;
    capacity=min(nf/2,int((room-2*nv-20)/9));
    if(capacity<512) return;
    owner=reserve<int>(62,nv);
    triangles=reserve<int>(63,3*capacity);
    offsets=reserve<int>(64,nv+1);
    edges=reserve<int>(65,6*capacity);
}
inline bool member(int i,int part) {
    const auto &p=points[i];
    return p.row>=0 && p.part==part && p.layer && p.votes>0;
}
// First find connected material patches. Thin linings often occupy the
// same spatial cells as the outer surface, so proximity alone is unsafe.
void cluster(int root) {
    int count=1;
    const int part=points[root].part;
    queue[0]=root;owner[root]=root;
    float area=0;
    for(int k=0;k<count;k++) {
        const int i=queue[k];
        area+=points[i].votes;
        for(int h=start[i];h<start[i+1];h++) {
            const int j=link[h];
            if(owner[j]<0 && member(j,part)) {
                queue[count++]=j;
                owner[j]=j;
            }
        }
    }
    if(count<(quality==2 ? 1024:3072) || !(area>0)) return;
    const float radius2=area/(quality==2 ? 360.f:1350.f);
    for(int k=0;k<count;k++) owner[queue[k]]=-1;
    for(int k=0;k<count;k++) {
        const int seed=queue[k];
        if(owner[seed]>=0) continue;
        const auto &s=points[seed];
        int size=1;
        temp[0]=seed;owner[seed]=seed;
        V center={};
        for(int m=0;m<size;m++) {
            const int i=temp[m];
            center+=world[i];
            for(int h=start[i];h<start[i+1];h++) {
                const int j=link[h];
                if(owner[j]>=0 || !member(j,part)) continue;
                const auto &p=points[j];
                const V d=world[j]-world[seed];
                // Preserve creases and both kinds of pinned boundary.
                if(dot(d,d)>radius2 || dot(p.sum,s.sum)<.58f ||
                   (p.free==0)!=(s.free==0) || std::abs(p.free-s.free)>.2f) continue;
                temp[size++]=j;
                owner[j]=seed;
            }
        }
        center=center*(1.f/size);
        // Use an actual rig vertex so morphs, weights and swept tests use
        // exactly the same trajectories during preview and offline baking.
        int best=seed;
        float distance=1.e30f;
        for(int m=0;m<size;m++) {
            const int i=temp[m];
            const V d=world[i]-center;
            if(dot(d,d)<distance) {distance=dot(d,d);best=i;}
        }
        for(int m=0;m<size;m++) owner[temp[m]]=best;
    }
}
bool make(int n) {
    if(!quality || !owner || n<1024) return false;
    std::fill_n(owner,nv,-1);
    for(int k=0;k<rows();k++) {
        const int i=target(k);
        auto &p=points[i];
        p.sum={};p.votes=0;
        p.free=k<panelLinks ? mobility(i) : cloth::points[cloth::root(k-panelLinks)].free;
    }
    for(int k=0;k<n;k++) {
        const int *t=indexBuffer+3*faces[k];
        const V normal=cross(world[t[1]]-world[t[0]],world[t[2]]-world[t[0]]);
        const float area=norm(normal)/6;
        for(int h=0;h<3;h++) {
            auto &p=points[rep[t[h]]];
            p.sum+=normal;p.votes+=area;
        }
    }
    for(int k=0;k<rows();k++) {
        auto &p=points[target(k)];
        p.sum=normalized(p.sum);
    }
    for(int k=0;k<rows();k++) {
        const int i=target(k);
        if(rep[i]==i && owner[i]<0 && points[i].votes>0) cluster(i);
    }
    for(int k=0;k<rows();k++) {
        const int i=target(k);
        if(owner[i]<0) owner[i]=rep[i];
    }
    // A narrow strip or pin boundary can collapse into a line. Keep
    // the original triangles locally around each unsupported anchor.
    std::fill_n(temp,nv,0);
    std::fill_n(queue,nv,0);
    for(int k=0;k<n;k++) {
        const int *t=indexBuffer+3*faces[k];
        const int a=owner[rep[t[0]]],b=owner[rep[t[1]]],c=owner[rep[t[2]]];
        if(a!=b && b!=c && c!=a) temp[a]=temp[b]=temp[c]=1;
    }
    for(int k=0;k<n;k++) {
        const int *t=indexBuffer+3*faces[k];
        const int a=owner[rep[t[0]]],b=owner[rep[t[1]]],c=owner[rep[t[2]]];
        if(!temp[a] || !temp[b] || !temp[c]) queue[a]=queue[b]=queue[c]=1;
    }
    for(int k=0;k<rows();k++) {
        const int i=target(k);
        if(queue[owner[i]]) owner[i]=rep[i];
    }
    int count=0;
    for(int k=0;k<n;k++) {
        const int *t=indexBuffer+3*faces[k];
        const int a=owner[rep[t[0]]],b=owner[rep[t[1]]],c=owner[rep[t[2]]];
        if(a==b || b==c || c==a) continue;
        if(count==capacity) return false;
        int *v=triangles+3*count++;
        v[0]=a;v[1]=b;v[2]=c;
    }
    if(!count || count>=n) return false;
    // Build adjacency on the reduced mesh. Testing against the original
    // one-ring would treat newly connected neighbours as self contacts.
    std::fill_n(offsets,nv+1,0);
    for(int h=0;h<3*count;h++) offsets[triangles[h]+1]+=2;
    for(int i=0;i<nv;i++) {
        offsets[i+1]+=offsets[i];temp[i]=offsets[i];
    }
    for(int k=0;k<count;k++) {
        const int *t=triangles+3*k;
        for(int h=0;h<3;h++) {
            int i=t[h],j=t[(h+1)%3];
            edges[temp[i]++]=j;edges[temp[j]++]=i;
        }
    }
    // Don't drop a disconnected patch or narrow strip if a collapse
    // happened to remove every triangle incident to an anchor.
    for(int k=0;k<rows();k++) {
        const int i=target(k),a=owner[i];
        if(points[i].votes>0 && offsets[a]==offsets[a+1]) return false;
    }
    total=count;
    for(int k=0;k<count;k++) faces[k]=k;
    return true;
}
}
