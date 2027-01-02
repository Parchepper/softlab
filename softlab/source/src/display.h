#pragma once
// A display supplement is useful only together with its exact solver
// checkpoint. It contains no pointers and shares the existing transfer page.
// The skin, welded body offsets and original comparison pane are rebuilt.
struct DisplaySummary {
    ContactReport body;
    sweep::Report swept;
    fabric::Report fabric;
    float minimum;
};
struct DisplayRow { V pos; float before,after; unsigned flags; };
static_assert(sizeof(DisplayRow)==24 && sizeof(DisplaySummary)%4==0);
constexpr int displayRows=(sizeof(playbackPage)-sizeof(DisplaySummary))/sizeof(DisplayRow);
inline int viewCount(){
    // Trim on loose-only outfits is a cheap interpolation of final positions.
    return panelLinks ? totalLinks : cloth::size;
}
EMSCRIPTEN_KEEPALIVE int ch_view_size(){
    if(!regional || !gaps || !totalLinks || !(contactMode || fabric::active()))return 0;
    return sizeof(DisplaySummary)/4+6*(panelLinks+cloth::size)+3*(viewCount()-panelLinks-cloth::size);
}
EMSCRIPTEN_KEEPALIVE int ch_view_rows(){return displayRows;}
EMSCRIPTEN_KEEPALIVE int ch_view_count(){return viewCount();}
EMSCRIPTEN_KEEPALIVE int ch_view_page(int first,int restore){
    const int n=viewCount(),panels=panelLinks+cloth::size;
    if(first<0 || first>=n || !ch_view_size())return 0;
    auto *const base=reinterpret_cast<unsigned char*>(playbackPage);
    auto *p=base;
    if(!first){
        DisplaySummary info;
        if(restore){
            std::memcpy(&info,p,sizeof(info));
            hits=info.body;sweep::report=info.swept;fabric::report=info.fabric;
            fabric::minimum=info.minimum;
            poseWithOffsets();
            if(sweep::active || fabric::grip>0){
                for(int i=0;i<nv;i++) if(cloth::tags[i]&1){
                    if(sweep::active)sweep::previous[i]=world[i];
                    if(fabric::grip>0)fabric::last[i]=world[i];
                }
            }
            sweep::primed=sweep::active;
            sweep::remeasure=false;
            fabric::ready=fabric::active();fabric::seed=false;
            cloth::staleBounds=true;
        }else{
            info={hits,sweep::report,fabric::report,fabric::minimum};
            std::memcpy(p,&info,sizeof(info));
        }
        p+=sizeof(info);
    }
    const int end=min(first+displayRows,n);
    for(int k=first;k<end;k++){
        const int i=surfaceLinks[k].target;
        if(k>=panels){
            if(restore)std::memcpy(&world[i],p,sizeof(V));
            else std::memcpy(p,&world[i],sizeof(V));
            p+=sizeof(V);
        }else{
            DisplayRow row;
            if(restore){
                std::memcpy(&row,p,sizeof(row));world[i]=row.pos;
                if(fabric::active()) fabric::last[i]=world[i];
                if(contactMode){
                    gaps[i].before=row.before;gaps[i].after=row.after;
                    contactFlags[i]=static_cast<unsigned char>(row.flags);
                }
            }else{
                row={world[i],contactMode?gaps[i].before:0.f,contactMode?gaps[i].after:0.f,
                     contactMode?unsigned(contactFlags[i]):0u};
                std::memcpy(p,&row,sizeof(row));
            }
            p+=sizeof(row);
        }
    }
    if(restore && end==n && !panelLinks) emitTrim();
    return int(p-base)/4;
}
