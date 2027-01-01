#pragma once
namespace refine {
// Narrow-phase work is restricted to vertices inside another panel's
// expanded bounds. Votes use the same layer, pin and push rules as the
// primary solver. Do not apply tangential friction twice in one time step.
// A retry cannot introduce contact between a stationary point and a
// stationary face that were already separated. Mark changed branches
// bottom-up, including neighbouring triangles at every welded split.
// Each panel tree has at most one node per full-resolution triangle.
// Proxy broad-phase work is finished, so its spare flag is available.
void changedBranches() {
    for(int id=surface::used-1;id>=0;--id) {
        const auto &node=surface::nodes[id];
        if(!node.size) {
            geometry[id].revisit=geometry[node.first].revisit || geometry[node.first+1].revisit;
            continue;
        }
        bool touched=false;
        cloth::eachVertex(node,false,[&](int i){ touched|=(points[rep[i]].flags & 128)!=0; });
        geometry[id].revisit=touched;
    }
}
void run(bool moving) {
    const float radius=gap*.80f,alarm=gap*.40f;
    sliding=false;
    for(int pass=0;pass<=2;pass++) {
        const bool inspect=pass==2;
        const float distance=inspect ? alarm : radius;
        swapTree();
        cloth::refit(false);
        if(pass) changedBranches();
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
            for(int j=0;j<count;++j) {
                const auto &panel=panels[j];
                if(panel.part==p.part) continue;
                float d2=distance*distance;
                if(surface::boxDistance(surface::nodes[panel.root],x)>d2) continue;
                surface::Link h={i,-1,0,0};
                if(pass && !(p.flags & 128))
                    surface::nearest(panel.root,x,h,d2,[](int id){return geometry[id].revisit;});
                else surface::nearest(panel.root,x,h,d2);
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
