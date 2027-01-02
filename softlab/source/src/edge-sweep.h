#pragma once
// Two thin hems can exchange sides without any vertex entering a face.
// Intersect the moving segments themselves. The four endpoints must first
// be coplanar. Over a linear tick this is a cubic in time, including when
// both edges rotate. Test the finite segments at each candidate time.
inline bool edgeSweep(int a,int b,int c,int d,V u,V v,V w,bool same) {
    const V u0=last[b]-last[a],v0=last[d]-last[c],w0=last[a]-last[c];
    const V du=u-u0,dv=v-v0,dw=w-w0;
    const V n0=cross(u0,v0);
    const double D=surface::dp(w0,n0);
    // Resting, initially coplanar edges are handled by the discrete pass.
    if(D==0) return false;
    const V n1=cross(du,v0)+cross(u0,dv),n2=cross(du,dv);
    const double A=surface::dp(dw,n2),B=surface::dp(w0,n2)+surface::dp(dw,n1);
    const double C=surface::dp(w0,n1)+surface::dp(dw,n0);
    // Bernstein form bounds the entire interval, even for a crossing
    // followed by a return to the original side in the same tick.
    if((3*D+C)*D>0 && (3*D+2*C+B)*D>0 && (A+B+C+D)*D>0) return false;
    if(same && (adjacent(a,c)||adjacent(a,d)||adjacent(b,c)||adjacent(b,d))) return false;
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
    double start=0,left=D;
    for(int k=0;k<count;++k) {
        double l=start,h=stops[k];
        const double right=poly(h),prior=left;
        left=right;start=h;
        if(prior*right>0 || prior==right) continue;
        if(!A && !B) h=std::clamp(-D/C,0.,1.);
        else for(int j=0;j<20;++j) {
            const double mid=(l+h)*.5;
            if((poly(mid)<0)==(prior<0))l=mid;else h=mid;
        }
        const float time=float(h);
        const V x=u0+du*time,y=v0+dv*time,r=w0+dw*time,n=cross(x,y);
        const float det=dot(n,n);
        if(det<=max(1.e-24f,1.e-12f*dot(x,x)*dot(y,y)))continue;
        const float s=dot(cross(y,r),n)/det,t=dot(cross(x,r),n)/det;
        if(!(s>1.e-5f && s<.99999f && t>1.e-5f && t<.99999f)) continue;
        const V axis=n*((prior<0?-1.f:1.f)/std::sqrt(det));
        const float approach=-dot(dw+du*s-dv*t,axis);
        if(!(approach>mm*.0001f))continue;
        const int ids[4]={a,b,c,d};
        const float weights[4]={1-s,s,t-1,-t};
        constrain(ids,weights,4,axis,gap+approach*(1-time),true);
        for(int j=0;j<4;++j)points[rep[ids[j]]].flags|=edgeStop;
        return true;
    }
    return false;
}
