// kit.js: geometry kit. Every static thing in the world is cut from these few
// primitives and merged into one mesh, so the whole town is a couple of draw calls.
import * as THREE from 'three';

export const rng = seed => { let a = seed >>> 0; return () => { a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; };

// texture layers, in the order textures.js paints them
export const L = { plaster: 0, stone: 1, cobble: 2, wood: 3, slate: 4, brick: 5, cloth: 6, straw: 7, flag: 8, metal: 9, earth: 10, glass: 11, water: 12, carve: 13 };

// a style: colour, texture layer, and extras {e: glow 0..1, us: texture scale, sw: sway 0..1, wuv: world-space uv}
export const S = (hex, layer = L.cloth, x = {}) => ({ r: hex >> 16 & 255, g: hex >> 8 & 255, b: hex & 255, l: layer, e: 0, us: 1, sw: 0, wuv: false, v: .1, ...x });

const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const norm = a => { const l = Math.hypot(...a) || 1; return [a[0] / l, a[1] / l, a[2] / l]; };
const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
const newell = p => { let x = 0, y = 0, z = 0; for (let i = 0; i < p.length; i++) { const a = p[i], b = p[(i + 1) % p.length]; x += (a[1] - b[1]) * (a[2] + b[2]); y += (a[2] - b[2]) * (a[0] + b[0]); z += (a[0] - b[0]) * (a[1] + b[1]); } return norm([x, y, z]); };

export class Kit {
  constructor(seed = 1, warp = .07) {
    this.n = 0; this.cap = 1 << 15; this.R = rng(seed); this.warp = warp; this.occ = 0; this.sheer = [0, 0];
    this.P = new Float32Array(this.cap * 3); this.U = new Float32Array(this.cap * 2);
    this.N = new Int8Array(this.cap * 4); this.C = new Uint8Array(this.cap * 4); this.X = new Uint8Array(this.cap * 4);
    this.m = new THREE.Matrix4(); this.stack = []; this.part();
  }
  grow() { this.cap *= 2; const g = (T, o, k) => { const a = new T(this.cap * k); a.set(o); return a; }; this.P = g(Float32Array, this.P, 3); this.U = g(Float32Array, this.U, 2); this.N = g(Int8Array, this.N, 4); this.C = g(Uint8Array, this.C, 4); this.X = g(Uint8Array, this.X, 4); }
  part() { this.id = 1 + (this.R() * 254 | 0); this.jit = this.R() - .5; this.uo = [this.R() * 4, this.R() * 4]; }
  push(x = 0, y = 0, z = 0, ry = 0, rx = 0, rz = 0, s = 1) {
    this.stack.push(this.m.clone());
    this.m.multiply(new THREE.Matrix4().compose(new THREE.Vector3(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(rx, ry, rz, 'YXZ')), new THREE.Vector3(s, s, s)));
    return this;
  }
  // local frame at a whose +y axis points at b
  aim(a, b, roll = 0) {
    this.stack.push(this.m.clone()); const d = new THREE.Vector3(...sub(b, a)).normalize(), q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), d).multiply(new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), roll));
    this.m.multiply(new THREE.Matrix4().compose(new THREE.Vector3(...a), q, new THREE.Vector3(1, 1, 1))); return this;
  }
  pop() { this.m = this.stack.pop(); return this; }
  world(x, y, z) { const e = this.m.elements; return [e[0] * x + e[4] * y + e[8] * z + e[12], e[1] * x + e[5] * y + e[9] * z + e[13], e[2] * x + e[6] * y + e[10] * z + e[14]]; }
  get yaw() { const e = this.m.elements; return Math.atan2(e[8], e[0]); }

  // convex polygon, counter-clockwise seen from outside
  poly(p, s, nr) { // nr: optional per-corner normals in local space, for rounded surfaces
    const q = p.map(a => { const w = this.world(a[0], a[1], a[2]), k = this.warp; if (k) { const f = 1.3; w[0] += Math.sin(w[1] * f + w[2] * .8) * k * Math.min(1, Math.max(0, w[1]) * .4 + .3); w[2] += Math.sin(w[1] * f * .9 + w[0] * .9 + 2) * k * Math.min(1, Math.max(0, w[1]) * .4 + .3); w[1] += Math.sin(w[0] * 1.1 + w[2] * 1.4) * k * .6; } return w; });
    const n = newell(q), ln = newell(p);
    const ax = Math.abs(ln[0]), ay = Math.abs(ln[1]), az = Math.abs(ln[2]); const t = s.boxuv ? (ay > ax && ay > az ? [1, 0, 0] : ax > az ? [0, 0, -Math.sign(ln[0])] : [Math.sign(ln[2]), 0, 0]) : Math.abs(ln[1]) > .98 ? [1, 0, 0] : norm([ln[2], 0, -ln[0]]), b = s.boxuv ? (ay > ax && ay > az ? [0, 0, -1] : [0, 1, 0]) : cross(ln, t);
    const j = 1 + this.jit * 2 * s.v, uv = i => s.wuv ? [q[i][0] * .25 * s.us, q[i][2] * .25 * s.us] : [(p[i][0] * t[0] + p[i][1] * t[1] + p[i][2] * t[2]) * .25 * s.us + this.uo[0], (p[i][0] * b[0] + p[i][1] * b[1] + p[i][2] * b[2]) * .25 * s.us + (s.l === L.stone || s.l === L.brick ? 0 : this.uo[1])];
    const e = this.m.elements, wn = nr && nr.map(a => norm([e[0] * a[0] + e[4] * a[1] + e[8] * a[2], e[1] * a[0] + e[5] * a[1] + e[9] * a[2], e[2] * a[0] + e[6] * a[1] + e[10] * a[2]]));
    const put = (i, u) => {
      if (this.n >= this.cap) this.grow();
      const o = this.n++, o3 = o * 3, o4 = o * 4, o2 = o * 2;
      this.P[o3] = q[i][0]; this.P[o3 + 1] = q[i][1]; this.P[o3 + 2] = q[i][2];
      const m = wn ? wn[i] : n; this.N[o4] = m[0] * 127; this.N[o4 + 1] = m[1] * 127; this.N[o4 + 2] = m[2] * 127;
      this.C[o4] = Math.min(255, s.r * j); this.C[o4 + 1] = Math.min(255, s.g * j); this.C[o4 + 2] = Math.min(255, s.b * j); this.C[o4 + 3] = s.e * 255;
      this.U[o2] = u[0]; this.U[o2 + 1] = u[1];
      this.X[o4] = this.id; this.X[o4 + 1] = s.l; this.X[o4 + 2] = this.occ; this.X[o4 + 3] = (Array.isArray(s.sw) ? s.sw[i] : s.sw) * 255;
    };
    const us = p.map((_, i) => uv(i));
    for (let i = 1; i < p.length - 1; i++) { put(0, us[0]); put(i, us[i]); put(i + 1, us[i + 1]); }
  }
  // polygon seen from both sides
  sheet(p, s) { this.poly(p, s); this.poly([...p].reverse(), Array.isArray(s.sw) ? { ...s, sw: [...s.sw].reverse() } : s); }

  // box standing on y; o: {tx,tz: top scale, sx,sz: top shift, ry,rx,rz, nb: skip bottom}
  box(w, h, d, s, x = 0, y = 0, z = 0, o = {}) {
    this.part(); const t = o.ry || o.rx || o.rz; this.push(x, y, z, o.ry || 0, o.rx || 0, o.rz || 0);
    const a = w / 2, c = d / 2, A = a * (o.tx ?? 1), C = c * (o.tz ?? 1), X = o.sx || 0, Z = o.sz || 0;
    const v = [[-a, 0, c], [a, 0, c], [a, 0, -c], [-a, 0, -c], [-A + X, h, C + Z], [A + X, h, C + Z], [A + X, h, -C + Z], [-A + X, h, -C + Z]];
    const f = (i, j, k, l) => this.poly([v[i], v[j], v[k], v[l]], s);
    f(0, 1, 5, 4); f(1, 2, 6, 5); f(2, 3, 7, 6); f(3, 0, 4, 7); f(4, 5, 6, 7); if (!o.nb || t) f(3, 2, 1, 0);
    this.pop(); return this;
  }
  // rings: list of [y, radius, offX, offZ, twist]; closes with caps. pleat zig-zags the radius (stone drapery, cloth)
  rings(list, n, s, x = 0, y = 0, z = 0, o = {}) {
    this.part(); this.push(x, y, z, o.ry || 0, o.rx || 0, o.rz || 0);
    const R = list.map(([h, r, ox = 0, oz = 0, tw = 0], i) => Array.from({ length: n }, (_, k) => { const a = (k + (o.half ? .5 : 0)) / n * Math.PI * 2 + tw, rr = r * (1 + (o.pleat || 0) * (k % 2 ? 1 : -1) * (o.pf ? o.pf(i, k) : 1)); return [Math.sin(a) * rr * (o.ex || 1) + ox, h + (o.hem && i === 0 ? o.hem(k) : 0), Math.cos(a) * rr * (o.ez || 1) + oz]; }));
    const sm = o.sm ?? this.smooth ?? (n >= 9 && !o.pleat), Q = sm && R.map((r, i) => r.map((_, k) => { const a = R[Math.max(0, i - 1)][k], b = R[Math.min(R.length - 1, i + 1)][k]; return norm(cross(sub(r[(k + 1) % n], r[(k + n - 1) % n]), sub(b, a))); }));
    for (let i = 0; i < R.length - 1; i++) for (let k = 0; k < n; k++) { const l = (k + 1) % n, p = [R[i][k], R[i][l], R[i + 1][l], R[i + 1][k]]; if (list[i + 1][1] < 1e-4) this.poly([p[0], p[1], p[2]], s, Q && [Q[i][k], Q[i][l], Q[i][k]]); else if (list[i][1] < 1e-4) this.poly([p[0], p[2], p[3]], s, Q && [Q[i + 1][k], Q[i + 1][l], Q[i + 1][k]]); else if (Q && list[i][1] > .001) this.poly(p, s, [Q[i][k], Q[i][l], Q[i + 1][l], Q[i + 1][k]]); else if (o.tri) { this.poly([p[0], p[1], p[2]], s); this.poly([p[0], p[2], p[3]], s); } else this.poly(p, s); }
    if (!o.open) { if (list.at(-1)[1] > 1e-4) this.poly(R.at(-1), o.top || s); if (list[0][1] > 1e-4) this.poly([...R[0]].reverse(), s); }
    this.pop(); return this;
  }
  cyl(r0, r1, h, n, s, x, y, z, o) { return this.rings([[0, r0], [h, r1]], n, s, x, y, z, o); }
  // beam from a to b with a w*d section
  beam(a, b, w, d, s, up = [0, 1, 0]) {
    this.part(); const f = norm(sub(b, a)); let r = cross(f, up); if (Math.hypot(...r) < .01) r = cross(f, [1, 0, 0]); r = norm(r); const u = cross(r, f);
    const c = (p, i, j) => [p[0] + r[0] * i * w / 2 + u[0] * j * d / 2, p[1] + r[1] * i * w / 2 + u[1] * j * d / 2, p[2] + r[2] * i * w / 2 + u[2] * j * d / 2];
    const A = [c(a, -1, -1), c(a, 1, -1), c(a, 1, 1), c(a, -1, 1)], B = [c(b, -1, -1), c(b, 1, -1), c(b, 1, 1), c(b, -1, 1)];
    for (let i = 0; i < 4; i++) { const j = (i + 1) % 4; this.poly([A[j], A[i], B[i], B[j]], s); }
    this.poly(A, s); this.poly([...B].reverse(), s); return this;
  }
  tube(pts, r, n, s) {
    this.part(); let prev; const R = pts.map((p, i) => { const f = norm(sub(pts[Math.min(i + 1, pts.length - 1)], pts[Math.max(i - 1, 0)])); let u = prev || (Math.abs(f[1]) > .9 ? [1, 0, 0] : [0, 1, 0]); const a = norm(cross(f, u)); u = norm(cross(a, f)); prev = u; const rr = Array.isArray(r) ? r[i] : r; return Array.from({ length: n }, (_, k) => { const t = k / n * Math.PI * 2; return [0, 1, 2].map(q => p[q] + (a[q] * Math.cos(t) + u[q] * Math.sin(t)) * rr); }); });
    for (let i = 0; i < R.length - 1; i++) for (let k = 0; k < n; k++) { const l = (k + 1) % n; this.poly([R[i][k], R[i][l], R[i + 1][l], R[i + 1][k]].reverse(), s, [[i, k], [i, l], [i + 1, l], [i + 1, k]].reverse().map(([a, b]) => norm(sub(R[a][b], pts[a])))); }
    this.poly(R[0], s); this.poly([...R.at(-1)].reverse(), s); return this;
  }
  // ring lying in the XY plane, facing z
  torus(rad, r, n, m, s, x = 0, y = 0, z = 0, o = {}) {
    this.part(); this.push(x, y, z, o.ry || 0, o.rx || 0, o.rz || 0);
    const v = (i, j) => { const a = i / n * Math.PI * 2, b = j / m * Math.PI * 2, q = rad + Math.cos(b) * r; return [Math.cos(a) * q, Math.sin(a) * q, Math.sin(b) * r]; }, u = (i, j) => { const a = i / n * Math.PI * 2, b = j / m * Math.PI * 2; return [Math.cos(a) * Math.cos(b), Math.sin(a) * Math.cos(b), Math.sin(b)]; };
    for (let i = 0; i < n; i++) for (let j = 0; j < m; j++) this.poly([v(i, j), v(i + 1, j), v(i + 1, j + 1), v(i, j + 1)], s, [u(i, j), u(i + 1, j), u(i + 1, j + 1), u(i, j + 1)]);
    this.pop(); return this;
  }
  // 2D outline (counter-clockwise, XY) extruded along z from 0 to d
  slab(pts, d, s, x = 0, y = 0, z = 0, o = {}) {
    this.part(); this.push(x, y, z, o.ry || 0, o.rx || 0, o.rz || 0);
    const tri = THREE.ShapeUtils.triangulateShape(pts.map(p => new THREE.Vector2(p[0], p[1])), []);
    for (const [a, b, c] of tri) { this.poly([[...pts[a], d], [...pts[b], d], [...pts[c], d]], o.face || s); if (!o.nb) this.poly([[...pts[c], 0], [...pts[b], 0], [...pts[a], 0]], s); }
    for (let i = 0; i < pts.length; i++) { const p = pts[i], q = pts[(i + 1) % pts.length]; this.poly([[...p, 0], [...q, 0], [...q, d], [...p, d]], s); }
    this.pop(); return this;
  }
  // frame between two outlines of equal length (arches, portals)
  frame(outer, inner, d, s, x = 0, y = 0, z = 0, o = {}) {
    this.part(); this.push(x, y, z, o.ry || 0, o.rx || 0, o.rz || 0); const n = outer.length, e = o.closed ? n : n - 1;
    for (let i = 0; i < e; i++) { const j = (i + 1) % n, a = outer[i], b = outer[j], c = inner[j], f = inner[i]; this.poly([[...a, d], [...f, d], [...c, d], [...b, d]].reverse(), s); this.poly([[...a, 0], [...a, d], [...b, d], [...b, 0]].reverse(), s); this.poly([[...f, d], [...f, 0], [...c, 0], [...c, d]].reverse(), s); }
    this.pop(); return this;
  }
  // sculpted mesh from sculpt.py: {v: positions, n: normals, f: indices}; pick(x, y, z) may choose a style per triangle
  sculpt(m, s, pick) { this.part(); const { v, n, f } = m, V = i => [v[i * 3] / 5000, v[i * 3 + 1] / 5000, v[i * 3 + 2] / 5000], Q = i => [n[i * 3] / 127, n[i * 3 + 1] / 127, n[i * 3 + 2] / 127]; for (let i = 0; i < f.length; i += 3) { const a = V(f[i]); this.poly([a, V(f[i + 1]), V(f[i + 2])], pick ? pick(...a) : s, [Q(f[i]), Q(f[i + 1]), Q(f[i + 2])]); } return this; }
  geometry() {
    const g = new THREE.BufferGeometry(), n = this.n, A = (a, k, z) => new THREE.BufferAttribute(a.slice(0, n * k), k, z);
    g.setAttribute('position', A(this.P, 3)); g.setAttribute('normal', A(this.N, 4, true)); g.setAttribute('uv', A(this.U, 2)); g.setAttribute('aC', A(this.C, 4, true)); g.setAttribute('aX', A(this.X, 4, false));
    g.computeBoundingSphere(); return g;
  }
}

// pointed gothic arch outline, counter-clockwise from bottom right round to bottom left
export function arch(w, h, ah = w * .9, n = 5) {
  const a = w / 2, p = [[a, 0]];
  for (let i = 0; i <= n; i++) { const t = i / n; p.push([a * Math.cos(t * Math.PI / 2) ** .8, h - ah + ah * Math.sin(t * Math.PI / 2) ** 1.15]); }
  p[p.length - 1][0] = 0;
  for (let i = n - 1; i >= 0; i--) { const q = p[i + 1]; p.push([-q[0], q[1]]); }
  p.push([-a, 0]); return p;
}
export const circle = (r, n, r2 = r, off = 0) => Array.from({ length: n }, (_, i) => { const a = i / n * Math.PI * 2 + off, q = i % 2 ? r2 : r; return [Math.cos(a) * q, Math.sin(a) * q]; });
