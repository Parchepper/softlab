#pragma once
#include <cmath>

namespace sb {
struct V {
    float x, y, z;
    V operator+(V b) const { return {x + b.x, y + b.y, z + b.z}; }
    V operator-(V b) const { return {x - b.x, y - b.y, z - b.z}; }
    V operator*(float k) const { return {x * k, y * k, z * k}; }
    V &operator+=(V a) { return *this = *this + a; }
    V &operator-=(V a) { return *this = *this - a; }
};
static_assert(sizeof(V) == 3 * sizeof(float) && sizeof(int) == 4);
inline float dot(V a, V b) { return a.x * b.x + a.y * b.y + a.z * b.z; }
inline V cross(V a, V b) { return {a.y * b.z - a.z * b.y, a.z * b.x - a.x * b.z, a.x * b.y - a.y * b.x}; }
inline float norm(V v) { return std::sqrt(dot(v, v)); }
inline float clamp(float a, float lo, float hi) { return a < lo ? lo : (a > hi ? hi : a); }
inline V limit(V v, float r) {
    float q = dot(v, v);
    return q > r * r ? v * (r / std::sqrt(q)) : v;
}
inline float unit(float a) { return clamp(a, 0.f, 1.f); }
inline V normalized(V v) { return v * (1.f / std::sqrt(dot(v, v) + 1e-18f)); }
} // namespace sb
