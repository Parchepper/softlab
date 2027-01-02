#pragma once
// A forest of real garment triangles for resolving close contacts after
// proxy interpolation. Leaves, order and pin identities never change in play.
namespace refine {
struct Panel {int part,root,length;};
int *order,used,count;
surface::Node *tree;
Panel *panels;
bool skipped;
void layout() {
    tree=nullptr;
    if(!proxy::owner) return;
    const int size=nf/2+np+2;
    const size_t cost=sizeof(surface::Node)*size+sizeof(int)*nf+sizeof(Panel)*np+48;
    if(top+cost>510u*1024*1024) return;
    order=reserve<int>(66,nf);
    tree=reserve<surface::Node>(67,size);
    panels=reserve<Panel>(68,np);
}
void swapTree() {
    std::swap(surface::nodes,tree);
    std::swap(surface::order,order);
    std::swap(surface::used,used);
}
void build() {
    count=used=0;
    skipped=false;
    if(!adaptive || !proxy::reduced || !between || mode!=2) return;
    if(!tree) {skipped=true;return;}
    surface::indices=indexBuffer;surface::points=world;
    swapTree();
    for(int start=0;start<original;) {
        const int part=points[indexBuffer[3*surface::order[start]]].part;
        int end=start+1;
        while(end<original && points[indexBuffer[3*surface::order[end]]].part==part) ++end;
        // Bound the per-vertex search on rigs made of many small panels.
        if(count==np || count==64) {skipped=true;count=0;break;}
        const int root=surface::used++;
        panels[count++]={part,root,end-start};
        surface::build(root,start,end);
        start=end;
    }
    swapTree();
}
void run(bool moving,bool moved);
}
