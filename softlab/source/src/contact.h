#pragma once
// Fitted clothing contacts, evaluated once per displayed pose or bake sample.
// Links and the inverse queries are immutable. Neither the cloth response
// nor the diagnostic counters are inputs to integration or cache replay.
int contactMode, reverseCount; // 0 off, 1 inspect, 2 correct
float mm, contactGap, contactCap;
// Distances are normalized internally. A negative target inherits the
// common clearance. The measured gaps never drive pose integration.
struct Gap { float before, after, target; };
Gap *gaps;
inline float goalGap(int i) {
    return gaps && gaps[i].target>=0 ? gaps[i].target : contactGap;
}
inline void measured(int i,float d,bool after=false) {
    if (!gaps) return;
    auto &value=after ? gaps[i].after : gaps[i].before;
    value=min(value,d);
}
struct ContactReport {
    int inside, close, moved, capped, invalid, interior;
    float depth, peak;
} hits;
inline void markContact(int i,float gap) {
    if (contactFlags) {
        const unsigned char level=gap < -mm*.0002f ? 2 : 1;
        contactFlags[i]=max(contactFlags[i],level);
    }
}

inline V finalDelta(int i) {
    return followMix==1 ? normal[i] : normal[i]+weighted[rep[i]]*(1-followMix);
}
inline float deficit(float gap,float target,ContactReport &tally=hits) {
    if (gap < -mm*.0002f) {
        ++tally.inside;
        tally.depth=max(tally.depth,-gap);
    }
    if (gap >= target-mm*.0002f) return 0;
    ++tally.close;
    return target-gap;
}

// At a fold the closest skin triangle can change after binding. Inspect
// the anchors reached by one edge of fabric, in the *current* pose.
// Only use a neighbouring plane inside its finite triangle. Keep the
// original constraint satisfied and take a bounded step for the second.
inline void foldContact(int row) {
    const auto &here=surfaceLinks[row];
    const int i=here.target, root=rep[i];
    if (queue[root]!=row) return;
    const V first=normal[i];
    V lift=first*scratch[root];
    int prev=here.face;
    bool changed=false;
    for (int h=start[root];h<start[root+1];++h) {
        const int q=queue[link[h]];
        if (q<0) continue;
        const auto &other=surfaceLinks[q];
        if (other.face==here.face || other.face==prev) continue;
        prev=other.face;
        const int *tri=indexBuffer+3*faceOf(other);
        const V a=world[tri[0]], ab=world[tri[1]]-a, ac=world[tri[2]]-a;
        const V n=cross(ab,ac), ap=world[i]-a;
        const float sq=dot(n,n);
        if (!(sq>1.e-24f)) continue;
        const V axis=n*((other.face<0 ? -1.f : 1.f)/std::sqrt(sq));
        const float cosine=dot(first,axis);
        if (cosine<0 || cosine>.998f) continue;
        const float distance=dot(axis,ap);
        if (distance+dot(axis,lift)>=goalGap(i)-mm*.0002f) continue;
        const float u=dot(cross(ap,ac),n), v=dot(cross(ab,ap),n);
        if (u<-.00001f*sq || v<-.00001f*sq || u+v>1.00001f*sq) continue;
        measured(i,distance);
        const float d=deficit(distance,goalGap(i))-dot(axis,lift);
        if (d>0) { lift+=axis*d; changed=true; markContact(i,distance); }
    }
    if (changed) {
        const float len=norm(lift);
        if (len>0) {
            scratch[root]=len;
            int j=i;
            do { normal[j]=lift*(1/len); j=seam[j]; } while (j!=i);
        }
    }
}

// A coarse garment can have three clear corners with a body vertex poking
// through the middle. Test the current projection, not the rest weights.
// Accumulate the largest required lift rather than summing overlapping
// contacts. UV splits share a single correction magnitude.
inline void interiorContact(const surface::Link &row, bool after=false, bool *retry=nullptr) {
    const int *tri=indexBuffer+3*row.face;
    const int i=tri[0], j=tri[1], k=tri[2];
    const V a=world[i], ab=world[j]-a, ac=world[k]-a, ap=world[row.target]-a;
    V n=cross(ab,ac);
    const float n2=dot(n,n);
    if (!(n2>1.e-24f)) { if(!after && !retry) ++hits.invalid; return; }
    // Only projections on this finite panel face can produce a constraint.
    const float v=dot(cross(ap,ac),n), w=dot(cross(ab,ap),n);
    if (v<-.00001f*n2 || w<-.00001f*n2 || v+w>1.00001f*n2) return;
    const V ref=normal[i]+normal[j]+normal[k];
    n=n*((dot(n,ref)<0 ? -1.f : 1.f)/std::sqrt(n2));
    const float x=dot(n,normal[i]),y=dot(n,normal[j]),z=dot(n,normal[k]);
    if (!(min(x,min(y,z))>.35f)) { if(!after && !retry) ++hits.invalid; return; }
    const float distance=-dot(n,ap);
    if(retry) {
        // Movement at neighbouring constraints can rotate the triangle
        // into the skin. Only revisit a finite, still penetrating face.
        if(distance>=-.001f*mm || mobility(i)<1.f || mobility(j)<1.f || mobility(k)<1.f) return;
        for(int t=0;t<3;t++) {
            const int v=tri[t],root=rep[v];
            const float before=scratch[root];
            if(before>=contactCap || !mobility(v)) continue;
            const float next=before+(goalGap(v)-distance)/dot(n,normal[v]);
            const float gain=min(next,contactCap)-before;
            scratch[root]=next;
            int u=v;
            do {world[u]+=normal[u]*(gain*mobility(u));u=seam[u];} while(u!=v);
            *retry=true;
        }
        return;
    }
    for(int t=0;t<3;++t) measured(tri[t],distance,after);
    if (after) return;
    const float need=deficit(distance,goalGap(i));
    if (!need) return;
    ++hits.interior;
    markContact(i,distance); markContact(j,distance); markContact(k,distance);
    scratch[rep[i]]=max(scratch[rep[i]],need/x);
    scratch[rep[j]]=max(scratch[rep[j]],need/y);
    scratch[rep[k]]=max(scratch[rep[k]],need/z);
}
void contacts(bool measure) {
    hits={};
    std::fill_n(queue,nv,-1);
    for (int k=0;k<panelLinks;++k) {
        const auto &row=surfaceLinks[k];
        const int i=row.target;
        const int *tri=indexBuffer+3*faceOf(row);
        const V a=world[tri[0]];
        V n=cross(world[tri[1]]-a,world[tri[2]]-a);
        // A reflected node reverses the triangle winding in world space.
        const float n2=dot(n,n);
        normal[i]=followDelta(k);
        world[i]=pose[i]+mixDelta(i)*mobility(i);
        scratch[rep[i]]=0;
        if (contactFlags) contactFlags[i]=0;
        if (gaps) gaps[i].before=gaps[i].after=1.e20f;
        if (!(n2>1.e-24f)) { normal[i]={}; ++hits.invalid; continue; }
        n=n*((row.face<0 ? -1.f : 1.f)/std::sqrt(n2));
        normal[i]=n;
        queue[rep[i]]=k;
        const float distance=dot(world[i]-a,n);
        measured(i,distance);
        scratch[rep[i]]=deficit(distance,goalGap(i));
        if (scratch[rep[i]]>0) markContact(i,distance);
    }
    for(int k=0;k<panelLinks;++k) foldContact(k);
    for(int k=0;k<reverseCount;++k) interiorContact(surfaceLinks[totalLinks+k]);

    // Recheck body probes on the lifted surface. This must run in
    // unmeasured integration ticks too, or caching and baking diverge.
    const bool review=contactMode==2 && reverseCount && (hits.interior || hits.inside);
    if(review) {
        for(int k=0;k<panelLinks;++k) {
            const int i=surfaceLinks[k].target;
            world[i]+=normal[i]*(min(scratch[rep[i]],contactCap)*mobility(i));
        }
        for(int pass=0;pass<2;pass++) {
            bool changed=false;
            for(int k=0;k<reverseCount;k++) interiorContact(surfaceLinks[totalLinks+k],false,&changed);
            if(!changed) break;
        }
    }
    // Measure the actual remaining gap before recycling the contact normals.
    if (measure && gaps && contactMode==2) {
        for(int k=0;k<panelLinks;++k) {
            const auto &row=surfaceLinks[k];
            const int i=row.target;
            if(!review) world[i]+=normal[i]*(min(scratch[rep[i]],contactCap)*mobility(i));
            const int *t=indexBuffer+faceOf(row)*3;
            const V a=world[t[0]],n=cross(world[t[1]]-a,world[t[2]]-a);
            if (dot(n,n)>1.e-24f)
                measured(i,dot(world[i]-a,normalized(n))*(row.face<0?-1.f:1.f),true);
        }
        for(int k=0;k<reverseCount;++k) interiorContact(surfaceLinks[totalLinks+k],true);
    }
    // Transfer the correction to trim at full strength even if the user
    // has dialled down (or disabled) the independent Follow Surface motion.
    // The normal buffer is scratch until the renderer recomputes normals.
    for (int k=0;k<panelLinks;++k) {
        const int i=surfaceLinks[k].target;
        const V base=followDelta(k);
        if (contactMode==1) {
            if(gaps) gaps[i].after=gaps[i].before;
            normal[i]=base;
            world[i]=pose[i]+mixDelta(i)*mobility(i);
            continue;
        }
        {
            const float amount=scratch[rep[i]];
            const float lift=min(amount,contactCap);
            if (amount>0 && mobility(i)>0) {
                ++hits.moved;
                hits.peak=max(hits.peak,lift*mobility(i));
                if (amount>contactCap+mm*.0002f) {
                    ++hits.capped;
                    if (contactFlags) contactFlags[i]=3;
                }
            }
            normal[i]=base*followMix+normal[i]*lift;
        }
        world[i]=pose[i]+finalDelta(i)*mobility(i);
    }
}

