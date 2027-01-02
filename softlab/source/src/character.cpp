// SoftLab's rig-relative surface solver and z-buffered weight editor.
// No GL context is required. The host grows linear memory once, before
// creating the views listed in the public layout below.
#include <emscripten/emscripten.h>
#include "vec3.h"
#if defined(__wasm_simd128__)
#include <wasm_simd128.h>
#endif
#include <cstdint>
#include <algorithm>
#include <cstring>
using namespace sb;
extern "C" unsigned char __heap_base;
#include "surface.h"
namespace {
using std::max;
using std::min;
using U = uint32_t;
constexpr int maxPixels = 1920 * 1200;
constexpr float dt = 1.f / 120;
struct UV {
    float u, v;
};
struct Part {
    int first, faces, texture, w, h, cutoff, visible, begin, count, sided;
};
static_assert(sizeof(Part) == 40);
int matrixFloats;
bool geometryOnly, preSkinned, previewSearch;
int nv, nf, np, count, width, height, affected;
int *drawIndex, *previewIndex, *previewRange, *painted;
V *weighted;
V *input, *pose, *lastPose, *velocity, *targetVel, *offset, *predicted, *world, *normal, *projected;
int *indexBuffer, *joints, *rep, *list, *start, *link, *temp, *queue, *faceIds;
U *color, *texture, *pixels;
float *influence, *pal, *mask, *depth, *grabWeight, *scratch;
Part *parts;
UV *uv;
struct StreamVertex {
    V p, normal;
    float w;
};
static_assert(sizeof(StreamVertex) == 7 * sizeof(float));
StreamVertex *stream;
int *compactIds, *seam;
int compactCount, compactCapacity;
// A region mask is staged in scratch at edit time. Only one material and
// one physical state per vertex are needed for the entire animated character.
struct Material {
    float spring, drag, gravity, coupling, reach;
};
Material *material;
float *strength, *sumWeights;
U *otherColor, activeColor;
bool regional;
uintptr_t buffers[80], top;
// Separate from the body paint layer. A full pin follows the original rig,
// including morphs. An inactive mask keeps the older bake path unchanged.
float *fabricPins;
bool pinned;
inline float mobility(int i) { return pinned ? 1.f-unit(fabricPins[i]) : 1.f; }
U *heat;
unsigned char *contactFlags;
surface::Link *surfaceLinks;
int panelLinks, totalLinks;
float followMix;
V right, up, eye, center, handle, lightDir, specDir;
float zoom;
bool dragging;
// Playback copies small pages of dynamic state to a bounded host cache.
// Only welded representatives participate. Restoring the skin at this
// tick supplies lastPose, and strength reconstructs weighted offsets.
struct PlaybackPoint {
    V displacement, speed, jointSpeed;
};
static_assert(sizeof(PlaybackPoint) == 9 * sizeof(float));
constexpr int pageSize = 8192;
PlaybackPoint playbackPage[pageSize];
template <class T> T *reserve(int slot, int size) {
    top = (top + 15) & ~uintptr_t(15);
    buffers[slot] = top;
    top += sizeof(T) * size;
    return reinterpret_cast<T *>(buffers[slot]);
}
[[maybe_unused]] inline V transform(const float *m, V p) {
    return {p.x * m[0] + p.y * m[4] + p.z * m[8] + m[12], p.x * m[1] + p.y * m[5] + p.z * m[9] + m[13],
            p.x * m[2] + p.y * m[6] + p.z * m[10] + m[14]};
}
// Followers do not feed back into the body integrator or its checkpoints.
// Reuse the normal scratch until the next display pass. Panel displacements
// are interpolated first, so trim receives the strength exactly once.
inline int faceOf(const surface::Link &l) { return l.face<0 ? ~l.face : l.face; }
inline V followDelta(int k) {
    const auto &link=surfaceLinks[k];
    const int *tri=indexBuffer+3*faceOf(link);
    const auto source=[k](int i){return k<panelLinks ? weighted[rep[i]] : normal[i];};
    return source(tri[0])*(1-link.b-link.c)+source(tri[1])*link.b+source(tri[2])*link.c;
}
inline V mixDelta(int i) {
    const V raw=normal[i];
    return followMix==1 ? raw : raw*followMix+weighted[rep[i]]*(1-followMix);
}
#include "contact.h"
#if defined(SOFTLAB_PARALLEL)
// Only the dedicated simulation worker starts jobs. The JS helpers are
// separate instances of the same module, with independent stacks. They
// wait on generation, call pool_chunk(lane), then add to done and notify.
// All refits and order-dependent constraints stay on the driver.
namespace pool {
enum Op { Collide=1, Sweep, Measure };
enum Flag { Display=1, Integrate=2, MeasureGap=4 };
constexpr int maxLanes=8, minimumRows=1024;
struct alignas(64) Job {
    int generation,done,next,op,n,flags,workers,dispatches;
    int reserved[8];
};
static_assert(sizeof(Job)==16*sizeof(int));
Job job;
struct alignas(64) Stats { ContactReport tally; int events,limited; } slots[maxLanes];
extern "C" EMSCRIPTEN_KEEPALIVE uintptr_t pool_control() { return reinterpret_cast<uintptr_t>(&job); }
extern "C" EMSCRIPTEN_KEEPALIVE int pool_dispatches() { return __atomic_load_n(&job.dispatches,__ATOMIC_RELAXED); }
extern "C" EMSCRIPTEN_KEEPALIVE void pool_chunk(int lane);
inline int helpers(int n) {
    if(n<minimumRows || !contactMode || !surface::used) return 0;
    const int workers=__atomic_load_n(&job.workers,__ATOMIC_ACQUIRE);
    return workers>0 && workers<maxLanes ? workers : 0;
}
// Zero means the caller must take the ordinary serial path.
int dispatch(Op op,int n,int flags=0) {
    const int workers=helpers(n);
    if(!workers) return 0;
    job.op=op; job.n=n; job.flags=flags;
    __atomic_store_n(&job.next,0,__ATOMIC_RELAXED);
    __atomic_store_n(&job.done,0,__ATOMIC_RELAXED);
    __atomic_add_fetch(&job.dispatches,1,__ATOMIC_RELAXED);
    __atomic_add_fetch(&job.generation,1,__ATOMIC_RELEASE);
    __builtin_wasm_memory_atomic_notify(&job.generation,workers);
    pool_chunk(0);
    for(int done; (done=__atomic_load_n(&job.done,__ATOMIC_ACQUIRE))<workers;) {
        // A lost helper invalidates this solver. Let the host discard it
        // rather than using a partially updated state or waiting forever.
        if(__builtin_wasm_memory_atomic_wait32(&job.done,done,5000000000LL)==2 &&
           __atomic_load_n(&job.done,__ATOMIC_ACQUIRE)<workers) __builtin_trap();
    }
    return workers;
}
}
#endif
#include "cloth.h"
#include "sweep.h"
#include "fabric.h"
#if defined(SOFTLAB_PARALLEL)
namespace pool {
extern "C" EMSCRIPTEN_KEEPALIVE void pool_chunk(int lane) {
    if(lane<0 || lane>=maxLanes) __builtin_trap();
    auto &s=slots[lane];
    s={};
    constexpr int block=64;
    for(;;) {
        const int a=__atomic_fetch_add(&job.next,block,__ATOMIC_RELAXED);
        if(a>=job.n) break;
        const int b=min(job.n,a+block);
        switch(job.op) {
            case Collide:
                cloth::eachOwnedRow(a,b,[&](int k) {
                    cloth::collideRow(k,job.flags&Display,job.flags&Integrate,job.flags&MeasureGap,s.tally);
                });
                break;
            case Sweep: sweep::advanceRows(a,b,true,s.events,s.limited); break;
            case Measure: cloth::eachOwnedRow(a,b,fabric::measureRow); break;
        }
    }
}
}
#endif
#include "panel.h"
#include "body-guard.h"
void poseWithOffsets() {
    // Contiguous copy for the unchanged skin, sparse corrections for the mask.
    if (affected < nv / 2) {
        std::memcpy(world, pose, nv * sizeof(V));
        for (int k = 0; k < affected; ++k) {
            const int i = painted[k];
            world[i] += weighted[rep[i]];
        }
    } else {
        for (int i = 0; i < nv; ++i)
            world[i] = pose[i] + weighted[rep[i]];
    }
}
void emitTrim() {
    for (int k=panelLinks+cloth::size;k<totalLinks;++k) {
        const auto &l=surfaceLinks[k];
        const int i=l.target;
        const int *tri=indexBuffer+3*l.face;
        if (cloth::size && cloth::tags[tri[0]]==4) {
            const auto d=[](int v){return world[v]-pose[v];};
            world[i]=pose[i]+d(tri[0])*(1-l.b-l.c)+d(tri[1])*l.b+d(tri[2])*l.c;
        } else if (pinned) {
            // On fitted trim, attenuate only the corresponding panel
            // contributions. A pin on another piece must not change this
            // detail's mix of direct paint and inherited motion.
            const float a=(1-l.b-l.c)*mobility(tri[0]),b=l.b*mobility(tri[1]),c=l.c*mobility(tri[2]);
            const V inherited=normal[tri[0]]*a+normal[tri[1]]*b+normal[tri[2]]*c;
            world[i]=pose[i]+inherited*(contactMode==2 ? 1.f : followMix)+weighted[rep[i]]*((a+b+c)*(1-followMix));
        } else if (contactMode==2 || followMix>0) {
            normal[i]=followDelta(k);
            world[i]=pose[i]+(contactMode==2 ? finalDelta(i) : mixDelta(i));
        }
        if(fabric::correcting() && !(cloth::size && cloth::tags[tri[0]]==4))
            world[i]+=fabric::delta(tri[0])*(1-l.b-l.c)+fabric::delta(tri[1])*l.b+fabric::delta(tri[2])*l.c;
    }
}
void output(bool tick=false,bool measure=true) {
    // When sweeps ran immediately before this pass, the loose contact
    // samples already describe this exact pose. Preserve them while
    // calculating fitted contacts and their independent diagnostics.
    const bool reuse=tick && sweep::active && cloth::size;
    const auto looseHits=hits;
    poseWithOffsets();
    if (contactMode && panelLinks) contacts(measure);
    else if (followMix>0 || pinned) for(int k=0;k<panelLinks;k++){
        const int i=surfaceLinks[k].target;
        normal[i]=followDelta(k);
        world[i]=pose[i]+mixDelta(i)*mobility(i);
    }
    if (!panelLinks) hits={};
    if(reuse) {
        for(int k=0;k<cloth::size;k++) world[cloth::row(k).target]=cloth::points[k].next;
        hits.inside+=looseHits.inside;hits.close+=looseHits.close;
        hits.moved+=looseHits.moved;hits.capped+=looseHits.capped;
        hits.depth=max(hits.depth,looseHits.depth);hits.peak=max(hits.peak,looseHits.peak);
        // Swept bounds conservatively contain this pose. Closest points
        // still use exact vertices. No second body refit is necessary.
    } else cloth::collide(true,tick && fabric::active(),measure);
    sweep::apply(measure);
    panel::resolve();
    panel::loose();
    fabric::apply(tick,measure);
    if(!measure) return;
    emitTrim();
    sweep::finishGaps();
}
void clear() {
    cloth::reset();
    sweep::reset();
    fabric::reset();
    dragging = false;
    for (int i = 0; i < nv; ++i) {
        lastPose[i] = world[i] = pose[i];
        velocity[i] = offset[i] = targetVel[i] = weighted[i] = predicted[i] = {};
        grabWeight[i] = 0;
    }
}
int findFace(int x, int y) {
    if (x < 0 || y < 0 || x >= width || y >= height)
        return -1;
    return faceIds[y * width + x];
}
float square(float x) { return x * x; }
float screenD2(int id, float x, float y) {
    V q = projected[id];
    return square(q.x - x) + square(q.y - y);
}
V rgb(U c) { return {float(c & 255), float((c >> 8) & 255), float((c >> 16) & 255)}; }
U pack(V c) {
    return 0xff000000u | U(clamp(c.x, 0, 255)) | (U(clamp(c.y, 0, 255)) << 8) |
           (U(clamp(c.z, 0, 255)) << 16);
}
V crossColor(V a, V b) { return {a.x * b.x / 255, a.y * b.y / 255, a.z * b.z / 255}; }
float area(V p, V q, V r) { return (q.x - p.x) * (r.y - p.y) - (q.y - p.y) * (r.x - p.x); }
void renderFace(int id, const Part &m, int mode) {
    int a = drawIndex[3 * id], b = drawIndex[3 * id + 1], c = drawIndex[3 * id + 2];
    V x = projected[a], y = projected[b], z = projected[c];
    float det = area(x, y, z);
    if (std::abs(det) < .00003f || (!m.sided && det > 0))
        return;
    int x0 = max(0, int(min({x.x, y.x, z.x}))), x1 = min(width - 1, int(max({x.x, y.x, z.x})));
    int y0 = max(0, int(min({x.y, y.y, z.y}))), y1 = min(height - 1, int(max({x.y, y.y, z.y})));
    if (x0 > x1 || y0 > y1)
        return;
    const float inv = 1 / det, da = (y.y - z.y) * inv, db = (z.y - x.y) * inv;
    V ca = rgb(color[a]), cb = rgb(color[b]), cc = rgb(color[c]);
    float heights[3] = {};
    if (mode == 2) {
        const auto altitude = [&](V p, V q) {
            return std::abs(det) / std::sqrt(square(p.x - q.x) + square(p.y - q.y) + 1e-10f);
        };
        heights[0] = altitude(y, z);
        heights[1] = altitude(z, x);
        heights[2] = altitude(x, y);
    }
    for (int j = y0; j <= y1; ++j) {
        V o = {x0 + .5f, j + .5f, 0};
        float fa = area(y, z, o) * inv, fb = area(z, x, o) * inv;
        int k = j * width + x0;
        for (int i = x0; i <= x1; ++i, ++k, fa += da, fb += db) {
            float fc = 1 - fa - fb;
            if (fa < -.00004f || fb < -.00004f || fc < -.00004f)
                continue;
            float d = x.z * fa + y.z * fb + z.z * fc;
            if (d <= depth[k])
                continue;
            if (mode < 0 && !m.cutoff) {
                faceIds[k] = id;
                depth[k] = d;
                continue;
            }
            V base = ca * fa + cb * fb + cc * fc;
            float alpha = (color[a] >> 24) * fa + (color[b] >> 24) * fb + (color[c] >> 24) * fc;
            if (m.w) {
                float u = uv[a].u * fa + uv[b].u * fb + uv[c].u * fc,
                      v = uv[a].v * fa + uv[b].v * fb + uv[c].v * fc;
                int u0 = min(m.w - 1, int((u - std::floor(u)) * m.w)),
                    v0 = min(m.h - 1, int((v - std::floor(v)) * m.h));
                U tex = texture[m.texture + max(0, v0) * m.w + max(0, u0)];
                base = crossColor(base, rgb(tex));
                alpha *= float(tex >> 24) / 255.f;
            }
            if (alpha < m.cutoff)
                continue;
            faceIds[k] = id;
            depth[k] = d;
            if (mode < 0)
                continue;
            V n = normalized(normal[a] * fa + normal[b] * fb + normal[c] * fc);
            if (dot(n, eye) < 0)
                n = n * (-1);
            float light = .52f + .47f * max(0.f, dot(n, lightDir)) + .12f * max(0.f, dot(n, right));
            float rim = square(1 - unit(dot(n, eye)));
            float spec = square(square(square(square(unit(dot(n, specDir))))));
            V shade = base * light + V{28, 42, 58} * rim + V{24, 23, 23} * spec;
            float w = unit(mask[a] * fa + mask[b] * fb + mask[c] * fc);
            if (mode==4 && heat) {
                const float alpha=((heat[a]>>24)*fa+(heat[b]>>24)*fb+(heat[c]>>24)*fc)/255.f;
                const V ramp=rgb(heat[a])*fa+rgb(heat[b])*fb+rgb(heat[c])*fc;
                shade=shade*(1-alpha)+ramp*(.56f+.44f*light);
            } else if (mode != 1) {
                float gray = dot(shade, {.21f, .66f, .13f});
                V dull = shade * .42f + V{.72f, .79f, .92f} * (.36f * gray) + V{10, 16, 29};
                if (regional) {
                    auto overlay = [](int i) {
                        U c = otherColor[i];
                        float alpha = float(c >> 24) / 255;
                        return rgb(c) * alpha;
                    };
                    V tint = overlay(a) * fa + overlay(b) * fb + overlay(c) * fc;
                    float mix = ((otherColor[a] >> 24) * fa + (otherColor[b] >> 24) * fb +
                                 (otherColor[c] >> 24) * fc) /
                                255.f;
                    dull = dull * (1 - .72f * mix) + tint * (.72f * light);
                }
                V selected = V{22, 127, 191} * (1 - w) + rgb(activeColor) * w;
                float mix = unit(w * 3.4f);
                shade = dull * (1 - mix) + selected * (mix * light) + V{28, 36, 35} * (rim * mix);
                if (mode == 2) {
                    float stroke = unit(.98f - min({fa * heights[0], fb * heights[1], fc * heights[2]}));
                    shade = shade * (1 - .66f * stroke) + V{167, 217, 227} * (.66f * stroke);
                }
            }
            pixels[k] = pack(shade);
        }
    }
}
} // namespace
#include "mirror.h"
extern "C" {
// This call only calculates addresses. Grow memory to the returned size
// before reading any pointers. Indices are validated by the GLB adapter.
EMSCRIPTEN_KEEPALIVE int ch_layout(int n, int f, int p, int matrices, int texels, int verify) {
    // 0 editor, 1 export verification, 2 pre-skinned preview, 3 preview
    // with its own skinning. Both preview modes retain accelerated search
    // without allocating any renderer buffers.
    geometryOnly = verify!=0;
    preSkinned = verify==2;
    previewSearch = !geometryOnly || preSkinned || verify==3;
    if (n < 1 || n > 1000000 || f < 1 || f > 2000000 || p < 1 || p > 4096 || matrices < 1 ||
        matrices > 300000 || texels < 0 || texels > 16777216)
        return 0;
    top = reinterpret_cast<uintptr_t>(&__heap_base);
    nv = n;
    nf = f;
    np = p;
    count = affected = width = height = 0;
    if (preSkinned) buffers[0]=buffers[2]=buffers[3]=0;
    input = preSkinned ? nullptr : reserve<V>(0, n);
    indexBuffer = reserve<int>(1, 3 * f);
    joints = preSkinned ? nullptr : reserve<int>(2, 4 * n);
    influence = preSkinned ? nullptr : reserve<float>(3, 4 * n);
    matrixFloats=16*matrices;
    pal = reserve<float>(4, matrixFloats);
    color = geometryOnly ? nullptr : reserve<U>(5, n);
    uv = geometryOnly ? nullptr : reserve<UV>(6, n);
    parts = reserve<Part>(7, p);
    texture = reserve<U>(8, texels);
    mask = reserve<float>(9, n);
    pose = reserve<V>(10, n);
    world = reserve<V>(11, n);
    pixels = geometryOnly ? nullptr : reserve<U>(12, maxPixels);
    rep = reserve<int>(13, n);
    lastPose = reserve<V>(14, n);
    targetVel = reserve<V>(15, n);
    velocity = reserve<V>(16, n);
    offset = reserve<V>(17, n);
    predicted = reserve<V>(18, n);
    projected = reserve<V>(19, n);
    normal = reserve<V>(20, n);
    list = reserve<int>(21, n);
    start = reserve<int>(22, n + 1);
    link = reserve<int>(23, 6 * f);
    temp = reserve<int>(24, n);
    queue = reserve<int>(25, n);
    depth = geometryOnly ? nullptr : reserve<float>(26, maxPixels);
    faceIds = geometryOnly ? nullptr : reserve<int>(27, maxPixels);
    grabWeight = reserve<float>(28, n);
    scratch = reserve<float>(29, n);
    previewIndex = geometryOnly ? nullptr : reserve<int>(30, 3 * f);
    previewRange = geometryOnly ? nullptr : reserve<int>(31, 2 * p);
    compactCount = 0;
    compactCapacity = geometryOnly ? 0 : min(160000, n / 2);
    compactIds = reserve<int>(32, compactCapacity);
    stream = reserve<StreamVertex>(33, compactCapacity);
    weighted = reserve<V>(34, n);
    painted = reserve<int>(35, n);
    seam = reserve<int>(36, n);
    strength = reserve<float>(37, n);
    sumWeights = reserve<float>(38, n);
    material = reserve<Material>(39, n);
    otherColor = reserve<U>(40, n);
    mirror = reserve<int>(41, n);
    surfaceLinks=nullptr;
    totalLinks=panelLinks=0;
    contactMode=reverseCount=0;
    hits={};
    followMix=0;
    buffers[42]=0;
    if (top+16+sizeof(surface::Link)*n <= 510u*1024*1024)
        surfaceLinks=reserve<surface::Link>(42,n);
    buffers[43]=0;
    contactFlags=nullptr;
    if (surfaceLinks && top+16+n<=510u*1024*1024)
        contactFlags=reserve<unsigned char>(43,n);
    gaps=nullptr; heat=nullptr;
    for(int k=44;k<52;++k) buffers[k]=0;
    pinned=false;
    fabricPins=nullptr;
    if (contactFlags && top+32+(sizeof(Gap)+sizeof(U))*n<=510u*1024*1024) {
        gaps=reserve<Gap>(44,n);
        heat=reserve<U>(50,n);
    }
    cloth::layout();
    if(heat && top+16+sizeof(float)*n<=510u*1024*1024)
        fabricPins=reserve<float>(51,n);
    sweep::layout();
    fabric::layout();
    fabric::proxy::layout();
    fabric::refine::layout();
    panel::layout();
    cloth::layoutCorners();
    panel::neighbours();
    cloth::layoutEdges();
    cloth::layoutProbes();
    mirrorBegin = mirrorEnd = mirrorHits = 0;
    activeColor = 0xb5f93d;
    regional = false;

    return int(top);
}
EMSCRIPTEN_KEEPALIVE int ch_ptr(int slot) {
    return slot >= 0 && (slot <= 33 || slot == 37 || (slot>=40 && slot<=44) || slot==46 || slot==50 || slot==51) ? int(buffers[slot]) : 0;
}
EMSCRIPTEN_KEEPALIVE void ch_pins(int active) { pinned=fabricPins && active; }
// A separate, display-only RGBA buffer is shared by the software renderer
// and WebGL. The user's mask and region colors never need to be restored.
EMSCRIPTEN_KEEPALIVE int ch_panel_map(int first,int end) {
    if(!heat) return -1;
    std::fill_n(heat,nv,0u);
    for(int k=0;k<panelLinks+cloth::size;k++) {
        const int i=surfaceLinks[k].target;
        if(i>=first && i<end) heat[i]=pack({53,104,147});
    }
    return panel::audit(first,end,pack({255,67,92}));
}
EMSCRIPTEN_KEEPALIVE void ch_heatmap(int kind,int first,int end) {
    if (!heat) return;
    std::fill_n(heat,nv,0u);
    const auto ramp=[](V a,V b,float t){return a+(b-a)*unit(t);};
    for (int k=0;k<panelLinks+cloth::size;++k) {
        const int i=surfaceLinks[k].target;
        if (i<first || i>=end) continue;
        if (kind==3) {
            const float manual=fabricPins ? 1.f-unit(fabricPins[i]) : 1.f;
            const int j=k-panelLinks;
            const float free=j<0 ? manual : manual*cloth::freedom(cloth::row(j).b,cloth::style(j).pin);
            heat[i]=pack(ramp({71,132,255},{63,239,173},free));
            continue;
        }
        if(kind==5) {
            const int code=fabric::mode ? fabric::points[rep[i]].flags : 0;
            heat[i]=pack(code&256 ? V{255,67,92} : code&8 ? V{255,100,46} : code&4 ? V{255,197,65} :
                         code&128 ? V{85,157,255} :
                         code&2 ? V{42,238,224} : code&1 ? V{184,124,255} : V{59,74,102});
            continue;
        }
        if (!contactMode) continue;
        if (kind==4) {
            const int code=sweep::active ? sweep::state[k].code : 0;
            heat[i]=pack(code==3 ? V{255,86,46} : code==4 ? V{255,197,65} :
                         code ? V{42,238,224} : V{59,74,102});
            continue;
        }
        const float d=kind==2 ? gaps[i].after : gaps[i].before;
        const float goal=goalGap(i);
        if (d>1.e15f) {
            if(k>=panelLinks) heat[i]=pack({39,147,203});
            continue;
        }
        V tint;
        if (d < -.001f*mm) tint=ramp({255,89,63},{188,12,76},-d/(mm*10));
        else if (d < goal-.001f*mm) tint=ramp({255,131,32},{255,220,83},d/max(mm*.001f,goal));
        else tint=ramp({68,228,157},{39,147,203},(d-goal)/(mm*15));
        heat[i]=pack(tint);
    }
}
EMSCRIPTEN_KEEPALIVE void ch_surface(int panels,int total,float amount,float scale) {
    if (!surfaceLinks || panels<0 || total<panels || total>nv) total=panels=0;
    panelLinks=panels; totalLinks=total;
    followMix=total && std::isfinite(amount) ? unit(amount) : 0;
    mm=scale;
    contactMode=reverseCount=0;
    hits={};
}
EMSCRIPTEN_KEEPALIVE void ch_contacts(int mode,int reverse,float scale,float clearance,float cap) {
    if (!totalLinks || reverse<0 || reverse>nv-totalLinks || mode<1 || mode>2 ||
        !(scale>0 && std::isfinite(scale) && clearance>=0 && clearance<=30 && cap>=1 && cap<=60)) return;
    contactMode=mode;
    reverseCount=reverse;
    mm=scale;
    contactGap=clearance*mm;
    contactCap=cap*mm;
}
EMSCRIPTEN_KEEPALIVE float ch_contact_info(int field) {
    switch (field) {
        case 0: return hits.inside;
        case 1: return hits.close;
        case 2: return hits.moved;
        case 3: return hits.capped;
        case 4: return hits.invalid;
        case 5: return contactMode ? hits.depth/mm : 0;
        case 6: return contactMode ? hits.peak/mm : 0;
        case 7: return hits.interior;
        default: return 0;
    }
}
#if defined(__wasm_simd128__)
// Each matrix column holds four contiguous floats. Transform X, Y and Z
// in parallel while retaining the scalar accumulation order. The final
// lane is homogeneous and must not overwrite the next packed vertex.
static inline v128_t skinVector(const float *m,V p) {
    const auto scale=[](const float *v,float x) {
        return wasm_f32x4_mul(wasm_v128_load(v),wasm_f32x4_splat(x));
    };
    const auto xy=wasm_f32x4_add(scale(m,p.x),scale(m+4,p.y));
    return wasm_f32x4_add(wasm_f32x4_add(xy,scale(m+8,p.z)),wasm_v128_load(m+12));
}
static inline void skinPoint(int i) {
    const int j=4*i;
    const V p=input[i];
    auto q=skinVector(pal+16*joints[j],p);
    if(influence[j]!=1.f){
        q=wasm_f32x4_mul(q,wasm_f32x4_splat(influence[j]));
        for(int s=j+1;s<j+4;++s) if(influence[s]>0) {
            const auto v=skinVector(pal+16*joints[s],p);
            q=wasm_f32x4_add(q,wasm_f32x4_mul(v,wasm_f32x4_splat(influence[s])));
        }
    }
    wasm_v128_store64_lane(&pose[i],q,0);
    wasm_v128_store32_lane(&pose[i].z,q,2);
}
#else
static inline void skinPoint(int i) {
    const int j = i * 4;
    const V p = input[i];
    V q = transform(pal + 16 * joints[j], p);
    if (influence[j] != 1.f) {
        q = q * influence[j];
        for (int s = j + 1; s < j + 4; ++s)
            if (influence[s] > 0)
                q += transform(pal + 16 * joints[s], p) * influence[s];
    }
    pose[i] = q;
}
#endif
EMSCRIPTEN_KEEPALIVE int ch_acceleration() {
#if defined(__wasm_simd128__)
    return cloth::wide::enabled && cloth::size>=2048 && contactMode ? 2 : 1;
#else
    return 0;
#endif
}
// Check every matrix before either skinning path.
EMSCRIPTEN_KEEPALIVE int ch_pose_ok() {
    for(int i=0;i<matrixFloats;i++) if(!std::isfinite(pal[i])) return 0;
    return 1;
}
EMSCRIPTEN_KEEPALIVE void ch_skin() {
    if(preSkinned) return;
    for (int i = 0; i < nv; ++i)
        skinPoint(i);
}
// While recording, only the moving attachments feed the integrator.
// Seam duplicates use the same representative as the full solver.
EMSCRIPTEN_KEEPALIVE void ch_bake_skin() {
    if(preSkinned) return;
    if(sweep::active || (fabric::active() && contactMode)) {
        for(int i=0;i<nv;++i) if(cloth::tags[i]) skinPoint(i);
    } else if(fabric::active()) {
        // With body tests off, fabric contacts depend only on linked
        // garment poses and painted offsets. Full output still skins all.
        for(int k=0;k<panelLinks+cloth::size;k++) skinPoint(surfaceLinks[k].target);
    } else if(cloth::size) {
        for (int i=0;i<nv;++i)
            if (cloth::tags[i]==4 || (contactMode==2 && (cloth::tags[i]&1))) skinPoint(i);
    }
    for (int k = 0; k < count; ++k)
        skinPoint(list[k]);
}
// Build a compressed adjacency list over welded vertices. UV splits share
// one dynamic state, while distinct primitives can be selected separately.
EMSCRIPTEN_KEEPALIVE int ch_setup() {
    std::fill_n(start, nv + 1, 0);
    std::fill_n(mask, nv, 0);
    std::fill_n(mirror, nv, -1);
    for (int i = 0; i < nv; ++i)
        if (rep[i] < 0 || rep[i] > i || rep[rep[i]] != rep[i])
            return 0;
    // Circular seam groups propagate a brush dab only to the affected splits.
    for (int i = 0; i < nv; ++i) {
        int root = rep[i];
        seam[i] = i;
        if (root != i) {
            seam[i] = seam[root];
            seam[root] = i;
        }
    }
    for (int k = 0; k < 3 * nf; ++k) {
        if (indexBuffer[k] < 0 || indexBuffer[k] >= nv)
            return 0;
        int id = rep[indexBuffer[k]];
        start[id + 1] += 2;
    }
    for (int i = 0; i < nv; ++i) {
        start[i + 1] += start[i];
        temp[i] = start[i];
    }
    for (int f = 0; f < nf; ++f)
        for (int k = 0; k < 3; ++k) {
            int a = rep[indexBuffer[3 * f + k]], b = rep[indexBuffer[3 * f + (k + 1) % 3]];
            link[temp[a]++] = b;
            link[temp[b]++] = a;
        }
    // A manifold interior edge occurs twice. Halve uniform duplicate lists
    // while retaining the original relative weights on boundaries and poles.
    std::fill_n(temp, nv, 0);
    int dest = 0;
    for (int i = 0; i < nv; ++i) {
        int first = start[i], end = start[i + 1], n = 0;
        start[i] = dest;
        for (int j = first; j < end; ++j) {
            int b = link[j];
            if (!temp[b]++)
                queue[n++] = b;
        }
        bool pairs = (n * 2 == end - first);
        for (int q = 0; q < n; ++q) {
            int b = queue[q];
            if (temp[b] != 2)
                pairs = false;
            temp[b] = 0;
        }
        if (pairs) {
            for (int q = 0; q < n; ++q)
                link[dest++] = queue[q];
        } else {
            for (int j = first; j < end; ++j)
                link[dest++] = link[j];
        }
    }
    start[nv] = dest;
    clear();
    return 1;
}
EMSCRIPTEN_KEEPALIVE void ch_reset() { clear(); if(contactMode || cloth::size || fabric::active()) output(); }
#include "display.h"
EMSCRIPTEN_KEEPALIVE int ch_cache_count() { return regional ? count+cloth::size+sweep::rows()+fabric::rows() : 0; }
EMSCRIPTEN_KEEPALIVE int ch_cache_buffer() { return int(playbackPage); }
EMSCRIPTEN_KEEPALIVE int ch_cache_capacity() { return pageSize; }
EMSCRIPTEN_KEEPALIVE int ch_cache_page(int first, int restore) {
    const int total=ch_cache_count();
    if (first < 0 || first >= total) return 0;
    const int n = min(pageSize,total-first);
    const int body = max(0,min(n,count-first));
    for(int k=body;k<n;++k) {
        const int j=first+k-count;
        if(j>=cloth::size+sweep::rows()) {
            auto &p=fabric::points[fabric::target(j-cloth::size-sweep::rows())];
            if(restore) {
                p.shift=playbackPage[k].displacement;
                p.flags=int(playbackPage[k].speed.x);
                p.skin=playbackPage[k].jointSpeed;
            } else playbackPage[k]={p.shift,{float(p.flags),0,0},p.skin};
            continue;
        }
        if(j>=cloth::size) {
            auto &s=sweep::state[j-cloth::size];
            if(restore) {
                const auto &p=playbackPage[k];
                s={p.displacement,int(p.speed.x),int(p.speed.y)};
                if(restore==2)sweep::previous[surfaceLinks[j-cloth::size].target]=p.jointSpeed;
            } else playbackPage[k]={s.shift,{float(s.code),float(s.life),0},
                sweep::previous[surfaceLinks[j-cloth::size].target]};
            continue;
        }
        auto &p=cloth::points[j];
        if(restore) {
            p.last=pose[cloth::row(j).target];
            p.d=playbackPage[k].displacement;
            p.velocity=playbackPage[k].speed;
            p.lift=playbackPage[k].jointSpeed;
        } else playbackPage[k]={p.d,p.velocity,p.lift};
    }
    if (restore) {
        dragging = false;
        for (int k = 0; k < body; ++k) {
            const int i = list[first + k];
            const auto &p = playbackPage[k];
            lastPose[i] = pose[i];
            offset[i] = p.displacement;
            velocity[i] = p.speed;
            targetVel[i] = p.jointSpeed;
            weighted[i] = offset[i] * strength[i];
        }
    } else {
        for (int k = 0; k < body; ++k) {
            const int i = list[first + k];
            playbackPage[k] = {offset[i], velocity[i], targetVel[i]};
        }
    }
    if(restore==1 && (sweep::active || fabric::active()) && first+n==total) {
        // Restore the previous tick at the cached pose before JS advances
        // the skin. Body positions therefore don't occupy cache pages.
        sweep::primed=false;
        if(fabric::active()) fabric::ready=fabric::seed=true;
        output();
    }
    return n;
}
EMSCRIPTEN_KEEPALIVE void ch_cache_show() { output(); }
EMSCRIPTEN_KEEPALIVE void ch_follow() { hits={}; std::memcpy(world, pose, nv * sizeof(V)); }
// The editor binds only the selected region to the brush and frame tools.
EMSCRIPTEN_KEEPALIVE int ch_weld() {
    int selected = 0;
    for (int i = 0; i < nv; ++i) {
        mask[i] = unit(mask[rep[i]]);
        selected += mask[i] > .001f;
    }
    return selected;
}
EMSCRIPTEN_KEEPALIVE int ch_apply() {
    regional = false;
    count = affected = 0;
    for (int i = 0; i < nv; ++i) {
        mask[i] = unit(mask[rep[i]]);
        if (mask[i] > .001f) {
            painted[affected++] = i;
            if (rep[i] == i)
                list[count++] = i;
        }
    }
    clear();
    return count;
}
// Rebuild the material cache only on region edits. The maximum weight
// controls falloff. Overlap interpolates the five raw settings, so identical
// overlapping layers remain equivalent to a single layer.
// Selection changes the paint display without retuning the simulation.
EMSCRIPTEN_KEEPALIVE void ch_tint_begin(U accent) {
    activeColor=accent;
    std::fill_n(otherColor,nv,0u);
}
static inline void tintPoint(int i, float weight,U tint) {
    const U alpha=U(weight*255+.5f);
    if(alpha>(otherColor[i]>>24)) otherColor[i]=(alpha<<24)|tint;
}
EMSCRIPTEN_KEEPALIVE void ch_tint_add(U tint) {
    if(tint) for(int i=0;i<nv;i++) {
        const float w=scratch[rep[i]];
        if(w>.001f)tintPoint(i,w,tint);
    }
}
EMSCRIPTEN_KEEPALIVE void ch_regions_begin(U accent) {
    activeColor = accent;
    std::fill_n(strength, nv, 0.f);
    std::fill_n(sumWeights, nv, 0.f);
    std::fill_n(otherColor, nv, 0u);
}
static inline void addMaterial(int i, float w, float stiffness, float damping, float gravity,
                               float cohesion, float travel) {
    Material &m = material[i];
    m.spring += stiffness * w;
    m.drag += damping * w;
    m.gravity += gravity * w;
    m.coupling += cohesion * w;
    m.reach += travel * w;
}
static inline void finishMaterial(int i) {
    const float inv = 1.f / sumWeights[i];
    Material &m = material[i];
    m.spring = 48 + unit(m.spring * inv) * 2000;
    m.drag = 1 / (1 + dt * (1.8f + unit(m.drag * inv) * 49));
    m.gravity = clamp(m.gravity * inv, 0, 2);
    m.coupling = unit(m.coupling * inv) * 3250;
    m.reach = clamp(m.reach * inv, .005f, .6f);
    offset[i] = limit(offset[i], m.reach);
    weighted[i] = offset[i] * strength[i];
}
EMSCRIPTEN_KEEPALIVE void ch_region_add(float stiffness, float damping, float gravity, float cohesion, float travel,
                          U tint) {
    for (int i = 0; i < nv; ++i) {
        const float w = scratch[rep[i]];
        if (w <= .001f)
            continue;
        strength[i] = max(strength[i], w);
        if (tint) tintPoint(i,w,tint);
        if (rep[i] != i)
            continue;
        if (!sumWeights[i])
            material[i] = {};
        sumWeights[i] += w;
        addMaterial(i, w, stiffness, damping, gravity, cohesion, travel);
    }
}
EMSCRIPTEN_KEEPALIVE int ch_regions_finish() {
    // Retain momentum on live edits. Newly pinned vertices must never
    // contribute stale neighbor offsets after either buffer is swapped.
    dragging = false;
    for (int k = 0; k < count; ++k) {
        int i = list[k];
        if (strength[i] > .001f)
            temp[i] = 1;
        else
            weighted[i] = predicted[i] = {};
    }
    count = affected = 0;
    for (int i = 0; i < nv; ++i) {
        if (strength[i] <= .001f)
            continue;
        painted[affected++] = i;
        if (rep[i] != i)
            continue;
        list[count++] = i;
        if (!temp[i]) {
            lastPose[i] = pose[i];
            velocity[i] = targetVel[i] = offset[i] = {};
        }
        temp[i] = 0;
        finishMaterial(i);
    }
    regional = true;
    output();
    return affected;
}
// Slider edits keep topology, weights, overlap totals and colors unchanged.
// The host stages one weight per active welded vertex in list order. No
// per-layer allocations, full mesh scans or simulation resets while dragging.
EMSCRIPTEN_KEEPALIVE int ch_retune_begin() {
    if (!regional)
        return 0;
    for (int k = 0; k < count; ++k)
        material[list[k]] = {};
    return count;
}
EMSCRIPTEN_KEEPALIVE void ch_retune_add(float stiffness, float damping, float gravity, float cohesion, float travel) {
    if (!regional)
        return;
    for (int k = 0; k < count; ++k) {
        const float w = scratch[k];
        if (w > .001f)
            addMaterial(list[k], w, stiffness, damping, gravity, cohesion, travel);
    }
}
EMSCRIPTEN_KEEPALIVE void ch_retune_end() {
    if (!regional)
        return;
    for (int k = 0; k < count; ++k)
        finishMaterial(list[k]);
    for (int k = 0; k < affected; ++k) {
        const int i = painted[k];
        world[i] = pose[i] + weighted[rep[i]];
    }
}
// One step of the same neighbour filter for a local dab or a whole region.
// Keep uniform patches bit-exact so smoothing them creates no undo entry.
static float smoothWeight(int i) {
    float sum = 0;
    bool varied = false;
    for (int j = start[i]; j < start[i + 1]; ++j) {
        const float v = mask[link[j]];
        sum += v;
        varied |= v != mask[i];
    }
    return varied ? unit(.46f * mask[i] + .54f * sum / (start[i + 1] - start[i])) : mask[i];
}
static bool symmetricRing(int i) {
    for (int k = start[i]; k < start[i + 1]; ++k) {
        const int a = link[k], b = partner(a);
        if (b < 0 || mask[a] != mask[b])
            return false;
    }
    return true;
}
static float brushSmoothWeight(int i) {
    const float local = smoothWeight(i);
    const int j = mirrorEnd ? partner(i) : -1;
    // The same quads may be triangulated along different diagonals on the
    // two sides. Keep a symmetric patch symmetric, but never copy an existing
    // one-sided mask into its unpainted counterpart by smoothing.
    if (j >= 0 && i != j && mask[i] == mask[j] && symmetricRing(i) && symmetricRing(j))
        return .5f * (local + smoothWeight(j));
    return local;
}
EMSCRIPTEN_KEEPALIVE void ch_smooth() {
    for (int i = 0; i < nv; ++i)
        if (rep[i] == i)
            scratch[i] = smoothWeight(i);
    for (int i = 0; i < nv; ++i)
        mask[i] = scratch[rep[i]];
    if (!regional)
        ch_apply();
}
EMSCRIPTEN_KEEPALIVE void ch_kick(float x, float y, float z) {
    V kick = limit({x, y, z}, 5);
    for (int k = 0; k < count; ++k)
        if (!regional || mask[list[k]] > .001f)
            velocity[list[k]] += kick;
}
EMSCRIPTEN_KEEPALIVE int ch_face(int x, int y) { return findFace(x, y); }
EMSCRIPTEN_KEEPALIVE int ch_begin(int x, int y, float radius) {
    int f = findFace(x, y);
    if (f < 0)
        return 0;
    V p = center + eye * depth[y * width + x] + right * ((x + .5f - width * .5f) / zoom) +
          up * ((height * .5f - y - .5f) / zoom);
    dragging = false;
    handle = {};
    float dist = max(radius / zoom, .035f);
    for (int k = 0; k < count; ++k) {
        int i = list[k];
        grabWeight[i] = (regional && mask[i] <= .001f) ? 0.f : square(unit(1 - norm(world[i] - p) / dist));
        if (grabWeight[i] > .001f)
            dragging = true;
    }
    return dragging ? 1 : 0;
}
EMSCRIPTEN_KEEPALIVE void ch_pull(float dx, float dy) { handle = limit((right * dx - up * dy) * (1.f / zoom), 1.2f); }
EMSCRIPTEN_KEEPALIVE void ch_end() { dragging = false; }
// Equilibrium is the skinned surface at this time, including morphs. Model
// each painted vertex as a damped mass relative to that moving equilibrium.
// Neighbor differences penalize shear of the offset field. Nodes with zero
// mask are exact kinematic constraints. Fixed 120 Hz integration.
static void integrate(int steps, float stiffness, float damping, float gravity, float cohesion, float travel,
                      bool draw) {
    if (steps < 1 || steps > 24)
        return;
    float spring = 48 + unit(stiffness) * 2000;
    float drag = 1 / (1 + dt * (1.8f + unit(damping) * 49));
    float coupling = unit(cohesion) * 3250;
    float reach = clamp(travel, .005f, .6f);
    const Material uniform = {spring, drag, gravity, coupling, reach};
    const float *falloff = regional ? strength : mask;
    for (int k = 0; k < count; ++k) {
        int i = list[k];
        V v = limit((pose[i] - lastPose[i]) * (1.f / (steps * dt)), 16);
        // An accelerating attachment imparts an opposite relative velocity.
        velocity[i] += limit(targetVel[i] - v, 5.5f) * .78f;
        targetVel[i] = v;
        lastPose[i] = pose[i];
    }
    for (int t = 0; t < steps; t++) {
        for (int k = 0; k < count; k++) {
            int i = list[k];
            const Material &m = regional ? material[i] : uniform;
            V d = offset[i], average = {};
            for (int j = start[i]; j < start[i + 1]; ++j)
                average += weighted[link[j]];
            int degree = start[i + 1] - start[i];
            V force = d * (-m.spring);
            if (degree)
                force += (average * (1.f / degree) - weighted[i]) * m.coupling;
            force.y -= 9.81f * m.gravity;
            if (dragging)
                force += (handle - d) * (4100 * grabWeight[i]);
            V v = limit((velocity[i] + force * dt) * m.drag, 10);
            V q = limit(d + v * dt, m.reach);
            velocity[i] = (q - d) * (1.f / dt);
            offset[i] = q;
            predicted[i] = q * falloff[i];
        }
        // Only the neighbor field needs a second buffer.
        std::swap(weighted, predicted);
    }
    cloth::step(steps,sweep::active || fabric::needsStep());
    if(sweep::active) sweep::simulate(draw);
    if(draw || fabric::needsStep()) output(true,draw);
}
EMSCRIPTEN_KEEPALIVE void ch_step(int steps, float stiffness, float damping, float gravity, float cohesion,
                                float travel) {
    integrate(steps, stiffness, damping, gravity, cohesion, travel, true);
}
EMSCRIPTEN_KEEPALIVE void ch_bake_step() {
    if (regional)
        integrate(1, 0, 0, 0, 0, 0, false);
}
EMSCRIPTEN_KEEPALIVE void ch_advance(int steps) {
    if (regional)
        ch_step(steps, 0, 0, 0, 0, 0);
}
// glTF adds position targets BEFORE skinning. The solver works AFTER
// skinning in normalized viewport coordinates. Undo only the 3x3 linear
// part of the weighted palette, never the translation. This includes fit,
// bone transforms, non-uniform scales and the optional preview motion.
// Uses the picking buffer while drawing is suspended for export.
static int localOffsets(bool measured) {
    if(preSkinned) return -1;
    // Intermediate integration ticks skin only painted representatives.
    // At recorded samples the full contact geometry must match the preview.
    const bool corrected=contactMode==2 || fabric::mode==2;
    if (!measured && (corrected || cloth::size || pinned)) { ch_skin(); output(); }
    const int rows=followMix>0 || corrected || cloth::size || pinned ? totalLinks : 0;
    for (int k = 0; k < affected+rows; ++k) {
        const int i = k<affected ? painted[k] : surfaceLinks[k-affected].target;
        if (k>=affected && !corrected && !cloth::size && !pinned) normal[i]=followDelta(k-affected);
        const V d = k<affected ? weighted[rep[i]] : (cloth::size || pinned || fabric::correcting() || (sweep::active && corrected)) ? world[i]-pose[i] : (corrected ? finalDelta(i) : mixDelta(i));
        if (k>=affected && !d.x && !d.y && !d.z) {
            projected[i]={};
            continue;
        }
        V a = {}, b = {}, c = {};
        for (int j = i * 4; j < i * 4 + 4; ++j) {
            const float w = influence[j];
            if (!w)
                continue;
            const float *m = pal + 16 * joints[j];
            a += V{m[0], m[1], m[2]} * w;
            b += V{m[4], m[5], m[6]} * w;
            c += V{m[8], m[9], m[10]} * w;
        }
        const V bc = cross(b, c);
        const float det = dot(a, bc);
        if (!std::isfinite(det) || std::abs(det) <= 1e-7f * norm(a) * norm(b) * norm(c))
            return -1 - i;
        projected[i] = V{dot(d, bc), dot(d, cross(c, a)), dot(d, cross(a, b))} * (1.f / det);
    }
    return affected;
}
EMSCRIPTEN_KEEPALIVE int ch_local_offsets() { return localOffsets(false); }
// Run a single solver tick on the complete skin and record its measured
// result. Do not evaluate body and fabric contacts a second time.
EMSCRIPTEN_KEEPALIVE int ch_record_step() {
    if (!regional) return -1;
    ch_advance(1);
    return localOffsets(true);
}
enum class Brush { Paint, Erase, Smooth };
static void setWeight(int a, float value) {
    mask[a] = value;
    for (int b = seam[a]; b != a; b = seam[b])
        mask[b] = value;
}
// Traverse only the connected patch under the brush. Depth rejection keeps
// the back side and occluded layers from receiving the front-side stroke.
static int brushDab(Brush tool, int x, int y, float radius, float strength, float falloff,
                    int first=0,int end=0) {
    mirrorHits = 0;
    int f = findFace(x, y);
    if (f < 0 || radius < 1 || !(strength > 0))
        return 0;
    const bool smooth = tool == Brush::Smooth;
    float r2 = radius * radius;
    // Fraction of the radius occupied by the smooth transition. A JS caller
    // using the previous five-argument API passes NaN for the missing float.
    const float fade = std::isfinite(falloff) ? unit(falloff) : .4f;
    const float scale = fade > 0 ? 1.f / fade : 0;
    const float peak = unit(strength);
    int n = 0, changed = 0;
    int nearest = -1;
    float best = 1.e15f;
    auto add = [&](int i) {
        if (!temp[i]) {
            queue[n++] = i;
            scratch[i] = 0;
            temp[i] = 1;
        }
    };
    for (int k = 0; k < 3; ++k) {
        int a = rep[indexBuffer[f * 3 + k]];
        float d = screenD2(a, x, y);
        if (d < best) {
            best = d;
            nearest = a;
        }
        add(a);
    }
    for (int k = 0; k < n; ++k) {
        int a = queue[k];
        V p = projected[a];
        float d2 = screenD2(a, x, y);
        // Paint and erase can snap to a coarse face. Smoothing stays strictly
        // inside the visible footprint even if no vertex is close enough.
        const bool snap = !smooth && a == nearest;
        if (d2 > r2 && !snap)
            continue;
        int px = int(p.x), py = int(p.y);
        const bool onscreen = p.x >= 0 && px < width && p.y >= 0 && py < height;
        if ((smooth && !onscreen) || (!snap && onscreen &&
            depth[py * width + px] > p.z + max(.012f, 3.5f / zoom)))
            continue;
        const float t = !fade || snap ? 1.f : unit((1 - std::sqrt(d2) / radius) * scale);
        scratch[a] = t * t * (3 - 2 * t) * peak;
        for (int j = start[a]; j < start[a + 1]; ++j)
            add(link[j]);
    }
    // Mirror the footprint, even where the painted side already has the
    // requested weight. Never feed the mirrored patch back into traversal.
    if (mirrorEnd && !end) {
        const int sources = n;
        for (int k = 0; k < sources; ++k) {
            const int a = queue[k], b = partner(a);
            if (b < 0 || scratch[a] == 0)
                continue;
            ++mirrorHits;
            if (b == a)
                continue;
            add(b);
            // Centre crossings and overlapping dabs apply only once.
            scratch[a] = scratch[b] = max(scratch[a], scratch[b]);
        }
    }
    // Stage all results before writing. Smooth samples each side's existing
    // neighbourhood and never sees another vertex's partially applied dab.
    for (int k = 0; k < n; ++k) {
        const int a = queue[k];
        const float w = scratch[a];
        if (w == 0 || (end && (a<first || a>=end)))
            continue;
        float next;
        if (smooth) {
            const float target = brushSmoothWeight(a);
            next = w == 1 ? target : mask[a] + w * (target - mask[a]);
        } else {
            next = tool == Brush::Erase ? min(mask[a], 1 - w) : max(mask[a], w);
        }
        if (next != mask[a]) {
            scratch[a] = next;
            temp[a] = 2;
            ++changed;
        }
    }
    for (int k = 0; k < n; ++k) {
        const int a = queue[k];
        if (temp[a] == 2)
            setWeight(a, scratch[a]);
        temp[a] = 0;
    }
    return changed;
}
EMSCRIPTEN_KEEPALIVE int ch_paint(int x, int y, float radius, float strength, int erase, float falloff) {
    return brushDab(erase ? Brush::Erase : Brush::Paint, x, y, radius, strength, falloff);
}
EMSCRIPTEN_KEEPALIVE int ch_pin_dab(int x,int y,float radius,float strength,int erase,float falloff,int first,int end) {
    if(!fabricPins || first<0 || end<=first || end>nv) return 0;
    // Reuse depth, brush falloff and seam groups without committing a body stroke.
    std::swap(mask,fabricPins);
    const int changed=brushDab(erase ? Brush::Erase : Brush::Paint,x,y,radius,strength,falloff,first,end);
    std::swap(mask,fabricPins);
    return changed;
}
EMSCRIPTEN_KEEPALIVE int ch_smooth_brush(int x, int y, float radius, float strength, float falloff) {
    return brushDab(Brush::Smooth, x, y, radius, strength, falloff);
}

// Paused editing and picking always use the original topology. A display-only
// index list can reference a subset of those exact vertices during playback.
EMSCRIPTEN_KEEPALIVE int ch_compact(int size) {
    compactCount = 0;
    if (size < 0 || size > compactCapacity)
        return 0;
    for (int k = 0; k < size; ++k)
        if (compactIds[k] < 0 || compactIds[k] >= nv)
            return 0;
    compactCount = size;
    return size;
}
// Comparison reads the animated pose from the very same tick as world.
// Never swap solver buffers or reset the simulation for a display pass.
EMSCRIPTEN_KEEPALIVE void ch_stream(int original) {
    const V *positions = original ? pose : world;
    for (int k = 0; k < compactCount; ++k) {
        int i = compactIds[k];
        stream[k] = {positions[i], normal[i], mask[i]};
    }
}
EMSCRIPTEN_KEEPALIVE void ch_normals(int preview, int original) {
    if (geometryOnly) return;
    const V *positions = original ? pose : world;
    drawIndex = preview ? previewIndex : indexBuffer;
    const bool compact = preview && compactCount;
    if (compact) {
        for (int k = 0; k < compactCount; ++k)
            normal[compactIds[k]] = {};
    } else
        std::fill_n(normal, nv, V{});
    for (int j = 0; j < np; ++j)
        if (parts[j].visible) {
            const Part &m = parts[j];
            const int first = preview ? previewRange[2 * j] : m.first;
            const int faces = preview ? previewRange[2 * j + 1] : m.faces;
            for (int f = first; f < first + faces; ++f) {
                int a = drawIndex[3 * f], b = drawIndex[3 * f + 1], c = drawIndex[3 * f + 2];
                V n = cross(positions[b] - positions[a], positions[c] - positions[a]);
                normal[a] += n;
                normal[b] += n;
                normal[c] += n;
            }
            if (!compact)
                for (int i = m.begin; i < m.begin + m.count; ++i)
                    normal[i] = normalized(normal[i]);
        }
    if (compact)
        for (int k = 0; k < compactCount; ++k) {
            int i = compactIds[k];
            normal[i] = normalized(normal[i]);
        }
}
EMSCRIPTEN_KEEPALIVE void ch_render(int w, int h, float scale, float yaw, float pitch, float cx, float cy, float cz,
                      int mode, int preview, int original) {
    if (geometryOnly || w <= 0 || h <= 0 || w > maxPixels / h)
        return;
    width = w;
    height = h;
    zoom = scale;
    center = {cx, cy, cz};
    float s = std::sin(yaw), c = std::cos(yaw), sp = std::sin(pitch), cp = std::cos(pitch);
    right = {c, 0, -s};
    up = {-s * sp, cp, -c * sp};
    eye = {s * cp, sp, c * cp};
    lightDir = normalized(eye * .59f + up * .75f - right * .49f);
    specDir = normalized(eye + up * .39f - right * .32f);
    // Negative mode is a visibility-only pass requested by the pointer.
    if (mode < 0) {
        preview = 0;
        original = 0;
        drawIndex = indexBuffer;
    } else {
        std::fill_n(pixels, w * h, 0u);
        ch_normals(preview, original);
    }
    std::fill_n(depth, w * h, -1.e15f);
    std::fill_n(faceIds, w * h, -1);
    const bool compact = preview && compactCount;
    const int n = compact ? compactCount : nv;
    const V *positions = original ? pose : world;
    for (int k = 0; k < n; ++k) {
        int i = compact ? compactIds[k] : k;
        V p = positions[i] - center;
        projected[i] = {width * .5f + dot(p, right) * zoom, height * .5f - dot(p, up) * zoom, dot(p, eye)};
    }
    for (int j = 0; j < np; ++j)
        if (parts[j].visible) {
            const Part &m = parts[j];
            int first = preview ? previewRange[2 * j] : m.first;
            int faces = preview ? previewRange[2 * j + 1] : m.faces;
            for (int f = first; f < first + faces; ++f)
                renderFace(f, m, mode);
        }
}
}
