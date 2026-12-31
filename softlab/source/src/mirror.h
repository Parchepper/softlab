#pragma once

// Bind-space X symmetry. The tree and candidate lists live in existing scratch
// buffers. Only one integer per vertex is retained between brush strokes.
namespace {
int *mirror;
int mirrorBegin, mirrorEnd, mirrorHits;

int partner(int i) {
    const int j = mirror[i];
    return j >= mirrorBegin && j < mirrorEnd ? j : -1;
}

float coord(V v, int axis) { return axis == 0 ? v.x : axis == 1 ? v.y : v.z; }

// Median splits bound recursion depth even for long, thin or planar parts.
void splitTree(const V *bind, int lo, int hi, int axis) {
    if (hi - lo < 2)
        return;
    const int mid = (lo + hi) / 2, next = (axis + 1) % 3;
    std::nth_element(queue + lo, queue + mid, queue + hi, [=](int a, int b) {
        return coord(bind[a], axis) < coord(bind[b], axis);
    });
    splitTree(bind, lo, mid, next);
    splitTree(bind, mid + 1, hi, next);
}

void nearestMirror(const V *bind, V target, float plane, int lo, int hi, int axis, float &best, int &id) {
    if (lo >= hi || best == 0)
        return;
    const int mid = (lo + hi) / 2, next = (axis + 1) % 3, j = queue[mid];
    const V delta = bind[j] - target;
    const float d = coord(delta, axis), dist = dot(delta, delta);
    if (dist < best && (target.x - plane) * (bind[j].x - plane) > 0) {
        best = dist;
        id = j;
    }
    nearestMirror(bind, target, plane, d > 0 ? lo : mid + 1, d > 0 ? mid : hi, next, best, id);
    if (d * d < best)
        nearestMirror(bind, target, plane, d > 0 ? mid + 1 : lo, d > 0 ? hi : mid, next, best, id);
}

void candidates(const V *bind, const Part &from, const Part &to, float plane, float extent) {
    int n = 0;
    for (int i = to.begin; i < to.begin + to.count; ++i)
        if (rep[i] == i)
            queue[n++] = i;
    splitTree(bind, 0, n, 0);
    const float epsilon = extent * 1.e-6f;
    for (int i = from.begin; i < from.begin + from.count; ++i) {
        if (rep[i] != i)
            continue;
        const float x = bind[i].x - plane;
        temp[i] = -1;
        if (std::abs(x) <= epsilon) {
            if (&from == &to)
                temp[i] = i;
            continue;
        }
        // Keep the search local to this surface, including on dense fingers.
        float edges = 0;
        for (int j = start[i]; j < start[i + 1]; ++j)
            edges += norm(bind[i] - bind[link[j]]);
        const float spacing = edges / max(1, start[i + 1] - start[i]);
        const float tolerance = max(epsilon, min(.7f * spacing, .025f * extent));
        float best = square(min(tolerance, 2 * std::abs(x)));
        V target = bind[i];
        target.x = plane - x;
        nearestMirror(bind, target, plane, 0, n, 0, best, temp[i]);
        // Exporters introduce tiny offsets on vertices along the seam.
        if (temp[i] < 0 && &from == &to && std::abs(x) < .05f * spacing)
            temp[i] = i;
    }
}
} // namespace

extern "C" {
// The host stages undeformed bind coordinates in the normal buffer between
// draws. No animation, simulation or picking buffers need to be reset.
EMSCRIPTEN_KEEPALIVE int ch_mirror_map(int part, int other, float plane, float extent) {
    if (part < 0 || part >= np || other < 0 || other >= np || !(extent > 0))
        return 0;
    const Part &a = parts[part], &b = parts[other];
    candidates(normal, a, b, plane, extent);
    if (part != other)
        candidates(normal, b, a, plane, extent);
    // Only keep reciprocal nearest neighbours. This avoids many-to-one
    // assignments on asymmetric details and makes either direction identical.
    int paired = 0;
    for (int i = a.begin; i < a.begin + a.count; ++i) {
        if (rep[i] != i)
            continue;
        const int j = temp[i];
        if (j >= 0 && temp[j] == i) {
            mirror[i] = j;
            mirror[j] = i;
            paired += i != j;
        }
    }
    std::fill_n(temp + a.begin, a.count, 0);
    if (part != other)
        std::fill_n(temp + b.begin, b.count, 0);
    return paired;
}

EMSCRIPTEN_KEEPALIVE void ch_symmetry(int enabled, int solo) {
    mirrorBegin = 0;
    mirrorEnd = enabled ? nv : 0;
    if (enabled && solo >= 0 && solo < np) {
        mirrorBegin = parts[solo].begin;
        mirrorEnd = mirrorBegin + parts[solo].count;
    }
}

EMSCRIPTEN_KEEPALIVE int ch_mirror_hits() { return mirrorHits; }

// Carry the hit point's barycentric coordinates to the posed opposite face.
// The dashed guide is only a preview. The brush itself uses vertex pairs.
EMSCRIPTEN_KEEPALIVE int ch_mirror_cursor(int x, int y) {
    const int f = findFace(x, y);
    if (f < 0 || !mirrorEnd)
        return -1;
    V source[3], target[3];
    bool separate = false;
    for (int k = 0; k < 3; ++k) {
        const int a = rep[indexBuffer[3 * f + k]], b = partner(a);
        if (b < 0)
            return -1;
        separate |= b != a;
        source[k] = projected[a];
        target[k] = projected[b];
    }
    const float det = area(source[0], source[1], source[2]);
    if (!separate || std::abs(det) < 1.e-7f)
        return -1;
    const V hit{x + .5f, y + .5f, 0};
    const float a = area(source[1], source[2], hit) / det;
    const float b = area(source[2], source[0], hit) / det;
    const V p = target[0] * a + target[1] * b + target[2] * (1 - a - b);
    if (!(p.x >= 0 && p.y >= 0 && p.x < width && p.y < height))
        return -1;
    return int(p.x) | (int(p.y) << 16);
}
}
