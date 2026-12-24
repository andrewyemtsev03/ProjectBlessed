// coat.js: the skirt of the hero's coat. One sheet of cloth, wrapped from the left edge of the front split round his back to the right edge,
// hung from the waist. The sculpted coat, its lining and the ends of the belt cord all ride on it (hero.js, CLOTH in the vertex shader).
import * as THREE from 'three';

export class Skirt {
  constructor(h, { C, R, rest, split }, size) {
    this.h = h; this.C = C; this.R = R; this.rest = rest; this.size = size; const n = C * R * 3; this.p = new Float32Array(n); this.q = new Float32Array(n); this.g = new Float32Array(n); this.o = new Float32Array(n); this.fresh = true;
    this.data = new Float32Array(C * R * 3 * 4); this.tex = new THREE.DataTexture(this.data, C, R * 3, THREE.RGBAFormat, THREE.FloatType); this.tex.minFilter = this.tex.magFilter = THREE.NearestFilter;
    const inv = b => h.skel.boneInverses[h.bones.indexOf(b)]; this.waist = h.b('Spine'); this.hips = h.b('Hips'); this.wi = inv(this.waist); this.hi = inv(this.hips); this.M = new THREE.Matrix4(); this.N = new THREE.Matrix4(); this.I = new THREE.Matrix4(); this.v = new THREE.Vector3(); this.w = new THREE.Vector3();
    // threads: down, across, and a softer second reach of each that keeps folds round. Above the split the two edges are buttoned together
    const d = (a, b) => Math.hypot(rest[a] - rest[b], rest[a + 1] - rest[b + 1], rest[a + 2] - rest[b + 2]) * size; this.S = []; const tie = (a, b, k) => this.S.push([a, b, d(a, b), k]);
    for (let r = 1; r < R; r++) for (let c = 0; c < C; c++) { const o = (r * C + c) * 3; tie(o - C * 3, o, 1); if (c) tie(o - 3, o, 1); if (r > 1) tie(o - C * 6, o, .3); if (c > 1) tie(o - 6, o, .25); if (!c && r <= split) tie(o, o + (C - 1) * 3, 1); }
    // each boot and shin as points down the leg: bone it starts at, bone it runs to, how thick it is
    this.legs = ['Left', 'Right'].map(s => [['UpLeg', .10], ['Leg', .115], ['Foot', .115], ['ToeBase', .10], ['Toe_End', .09]].map(([b, t]) => [h.b(s + b), t, new THREE.Vector3()]));
  }
  update(dt, ground) {
    const { C, R, p, q, g, rest: S0, v, w, size } = this, n = p.length, t = this.h.t; dt = Math.min(dt, .033);
    this.M.multiplyMatrices(this.waist.matrixWorld, this.wi); this.N.multiplyMatrices(this.hips.matrixWorld, this.hi); const N = this.N.elements;
    // where it would hang if it were stiff
    for (let r = 0; r < R; r++) { const k = Math.min(1, r / 2.5); for (let c = 0; c < C; c++) { const o = (r * C + c) * 3; v.set(S0[o], S0[o + 1], S0[o + 2]); w.copy(v).applyMatrix4(this.N); v.applyMatrix4(this.M).lerp(w, k); g[o] = v.x; g[o + 1] = v.y; g[o + 2] = v.z; } }
    if (this.fresh || Math.hypot(p[0] - g[0], p[1] - g[1], p[2] - g[2]) > 1.6) { p.set(g); q.set(g); this.fresh = false; }
    // half of every step and turn is carried along with him, or a quick pivot would throw the whole skirt over his head
    else for (let i = 0; i < n; i++) { const m = (g[i] - this.o[i]) * .5; p[i] += m; q[i] += m; } this.o.set(g);
    if (dt <= 0) dt = 1e-4; const wind = Math.sin(t * 1.3) * .7 + 1, gr = -9 * dt * dt;
    for (let r = 1; r < R; r++) { const u = r / (R - 1), k = 1 - Math.exp(-dt * (30 * (1 - u) ** 2 + 7)); for (let c = 0; c < C; c++) { const o = (r * C + c) * 3, e = wind * dt * dt * (1 + Math.sin(t * 3.7 + c * .6 + r * .5) * .9) * u; for (let a = 0; a < 3; a++) { const x = p[o + a], d = x - q[o + a]; q[o + a] = x; p[o + a] = x + d * .955 + (a === 1 ? gr : a ? e * .4 : e); p[o + a] += (g[o + a] - p[o + a]) * k; } } }
    // legs as seen from the hips, so it still works when he is upside down in a roll
    this.I.copy(this.N).invert(); const I = this.I.elements; for (const L of this.legs) for (const s of L) s[2].setFromMatrixPosition(s[0].matrixWorld).applyMatrix4(this.I);
    const ax = .0, az = .045, push = () => { for (let r = 1; r < R; r++) for (let c = 0; c < C; c++) { const o = (r * C + c) * 3, X = p[o], Y = p[o + 1], Z = p[o + 2]; let x = I[0] * X + I[4] * Y + I[8] * Z + I[12] - ax, y = I[1] * X + I[5] * Y + I[9] * Z + I[13], z = I[2] * X + I[6] * Y + I[10] * Z + I[14] - az; const l = Math.hypot(x, z) || 1e-4, nx = x / l, nz = z / l; let need = .13 * Math.min(1, Math.max(0, (y - .55) / .3));
      for (const L of this.legs) for (let i = 0; i < 4; i++) { const A = L[i][2], B = L[i + 1][2]; for (let j = 0; j <= 3; j++) { const f = j / 3, bx = A.x + (B.x - A.x) * f - ax, by = A.y + (B.y - A.y) * f, bz = A.z + (B.z - A.z) * f - az, rad = L[i][1] + (L[i + 1][1] - L[i][1]) * f, out = bx * nx + bz * nz; if (out < 0) continue; const side = bx * nz - bz * nx, dy = (y - by) * .8, d = (side * side + dy * dy) / (rad * rad * 1.9); if (d < 1) need = Math.max(need, out + rad * Math.sqrt(1 - d)); } }
      if (l < need) { const m = need - l; x = nx * m; z = nz * m; const wx = N[0] * x + N[8] * z, wy = N[1] * x + N[9] * z, wz = N[2] * x + N[10] * z; p[o] += wx; p[o + 1] += wy; p[o + 2] += wz; q[o] += wx * .75; q[o + 1] += wy * .75; q[o + 2] += wz * .75; } if (p[o + 1] < ground + .03) { p[o + 1] = ground + .03; q[o] += (p[o] - q[o]) * .4; q[o + 2] += (p[o + 2] - q[o + 2]) * .4; } } };
    const T0 = C * 3; for (let it = 0; it < 6; it++) { for (let i = 0; i < T0; i++) p[i] = g[i]; for (const [a, b, l, s] of this.S) { const dx = p[b] - p[a], dy = p[b + 1] - p[a + 1], dz = p[b + 2] - p[a + 2], d = Math.hypot(dx, dy, dz) || 1e-4, k = (d - l) / d * s, wa = a < T0 ? 0 : .5, wb = 1 - wa; p[a] += dx * k * wa; p[a + 1] += dy * k * wa; p[a + 2] += dz * k * wa; p[b] -= dx * k * wb; p[b + 1] -= dy * k * wb; p[b + 2] -= dz * k * wb; } if (it % 2) push(); }
    // hand the sheet to the vertex shader: where each knot is, the way across, the way out
    const T = this.data, W = C * R * 4; for (let r = 0; r < R; r++) for (let c = 0; c < C; c++) { const i = r * C + c, o = i * 3, a = (r * C + Math.max(0, c - 1)) * 3, b = (r * C + Math.min(C - 1, c + 1)) * 3, e = (Math.max(0, r - 1) * C + c) * 3, f = (Math.min(R - 1, r + 1) * C + c) * 3; let tx = p[b] - p[a], ty = p[b + 1] - p[a + 1], tz = p[b + 2] - p[a + 2], l = Math.hypot(tx, ty, tz) || 1; tx /= l; ty /= l; tz /= l; const dx = p[f] - p[e], dy = p[f + 1] - p[e + 1], dz = p[f + 2] - p[e + 2]; let nx = dy * tz - dz * ty, ny = dz * tx - dx * tz, nz = dx * ty - dy * tx; l = Math.hypot(nx, ny, nz) || 1; T[i * 4] = p[o]; T[i * 4 + 1] = p[o + 1]; T[i * 4 + 2] = p[o + 2]; T[W + i * 4] = tx; T[W + i * 4 + 1] = ty; T[W + i * 4 + 2] = tz; T[W * 2 + i * 4] = nx / l; T[W * 2 + i * 4 + 1] = ny / l; T[W * 2 + i * 4 + 2] = nz / l; } this.tex.needsUpdate = true;
  }
}
