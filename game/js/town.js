// town.js: the rules of the ground. How high it stands, what blocks you, and which floor a lamp can reach. The land itself is data (art/land.json)
import * as THREE from 'three';

export const BOUNDS = { x0: -40, x1: 40, z0: -40, z1: 40 };
let land = null; export const setLand = h => { land = h; };
export const heightAt = (x, z) => land ? land(x, z) : 0;
export function bakeLight(T, N = 1024, x0 = -56, z0 = -66, size = 112) {
  const d = new Float32Array(N * N * 4), px = size / N, tall = T.cols.filter(c => c.tall);
  for (const l of T.lights) {
    const near = tall.filter(c => Math.hypot(c.x - l.x, c.z - l.z) < l.r + c.r && c.y + c.h > l.y - .3 && !inside(c, l.x, l.z, -.05)); const i0 = Math.max(0, (l.x - l.r - x0) / px | 0), i1 = Math.min(N - 1, (l.x + l.r - x0) / px | 0), j0 = Math.max(0, (l.z - l.r - z0) / px | 0), j1 = Math.min(N - 1, (l.z + l.r - z0) / px | 0);
    for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) {
      const x = x0 + (i + .5) * px, z = z0 + (j + .5) * px, dx = l.x - x, dz = l.z - z, q = Math.hypot(dx, dz) / l.r; if (q >= 1) continue;
      let ok = true; for (const c of near) if (blocks(c, l.x, l.z, x, z)) { ok = false; break; } if (!ok) continue;
      const w = l.i * (1 - q) ** 1.7 * (1 - q * q), o = (j * N + i) * 4; d[o] += w; d[o + 1] += w * dx; d[o + 2] += w * dz; d[o + 3] += w * l.y;
    }
  }
  const h = new Uint16Array(d.length); for (let i = 0; i < d.length; i++) h[i] = THREE.DataUtils.toHalfFloat(Math.max(-6e4, Math.min(6e4, d[i])));
  const t = new THREE.DataTexture(h, N, N, THREE.RGBAFormat, THREE.HalfFloatType); t.minFilter = t.magFilter = THREE.LinearFilter; t.needsUpdate = true;
  return { tex: t, o: [x0, z0, 1 / size, 1 / size] };
}
const inside = (c, x, z, p = 0) => { const dx = x - c.x, dz = z - c.z; if (c.disc) return dx * dx + dz * dz < (c.r + p) ** 2; return Math.abs(c.c * dx - c.s * dz) < c.hw + p && Math.abs(c.s * dx + c.c * dz) < c.hd + p; };
function blocks(c, ax, az, bx, bz) { // does the segment cross the box, ignoring the last half metre so walls catch light
  const l = Math.hypot(bx - ax, bz - az), k = Math.max(0, (l - .35) / (l || 1)); bx = ax + (bx - ax) * k; bz = az + (bz - az) * k;
  const f = (x, z) => [c.c * (x - c.x) - c.s * (z - c.z), c.s * (x - c.x) + c.c * (z - c.z)], a = f(ax, az), b = f(bx, bz); let t0 = 0, t1 = 1;
  for (const [o, e, h] of [[a[0], b[0], c.hw], [a[1], b[1], c.hd]]) { const d = e - o; if (Math.abs(d) < 1e-6) { if (Math.abs(o) > h) return false; continue; } let p = (-h - o) / d, q = (h - o) / d; if (p > q) [p, q] = [q, p]; t0 = Math.max(t0, p); t1 = Math.min(t1, q); if (t0 > t1) return false; }
  return true;
}
export { inside };
