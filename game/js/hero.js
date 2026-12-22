// hero.js: the wanderer. A small bone rig posed in code, plus a simulated cloak.
import * as THREE from 'three';
import { Kit, S, L, circle } from './kit.js';
import { PAL as P, worldMaterial } from './style.js';
import { M } from './parts.js';

const JOINTS = ['hy', 'hx', 'hz', 'tx', 'ty', 'tz', 'nx', 'ny', 'ax', 'ay', 'az', 'fx', 'bx', 'by', 'bz', 'gx', 'lx', 'kx', 'rx', 'jx', 'sx', 'sz'];
// h hip, t torso, n head, a/f right arm+forearm, b/g left arm+forearm, l/k left leg+shin, r/j right leg+shin, s sword
const REST = { hy: 0, hx: 0, hz: 0, tx: .06, ty: -.12, tz: 0, nx: .05, ny: .1, ax: .16, ay: 0, az: -.24, fx: -.3, bx: .05, by: 0, bz: .26, gx: -.42, lx: -.12, kx: .16, rx: .1, jx: .14, sx: -2.05, sz: -.12 };
const pose = o => ({ ...REST, ...o });
// attack keyframes: [time 0..1, pose]
const OUT = { fx: -.12, sx: 3.02, sz: 0 };
export const MOVES = {
  slash1: { d: .44, hit: .36, key: [[0, null], [.22, pose({ ...OUT, ty: -1.05, tx: .1, ax: -1.3, ay: -.95, az: -.1, hy: -.08, lx: -.45, kx: .5, rx: .45, jx: .4, bx: -.7, gx: -.9 })], [.46, pose({ ...OUT, ty: .95, tx: .22, ax: -1.38, ay: .75, hy: -.14, lx: -.75, kx: .75, rx: .6, jx: .35, bx: .5, bz: .6 })], [.68, pose({ ...OUT, ty: 1.05, tx: .2, ax: -1.3, ay: .9, hy: -.12, lx: -.7, kx: .7, rx: .55, jx: .35, bx: .5, bz: .6 })], [1, null]] },
  slash2: { d: .42, hit: .34, key: [[0, null], [.18, pose({ ...OUT, ty: 1.15, tx: .16, ax: -1.2, ay: 1, hy: -.1, lx: -.6, kx: .6, rx: .5, jx: .4, bx: .4 })], [.44, pose({ ...OUT, ty: -1, tz: .16, tx: .14, ax: -1.75, ay: -.8, hy: -.06, rx: -.7, jx: .7, lx: .55, kx: .3, bx: -.9, bz: .5 })], [.68, pose({ ...OUT, ty: -1.1, tz: .16, ax: -1.8, ay: -.95, hy: -.06, rx: -.65, jx: .65, lx: .5, kx: .3, bx: -.9, bz: .5 })], [1, null]] },
  slash3: { d: .62, hit: .46, key: [[0, null], [.3, pose({ ...OUT, fx: -.5, tx: -.34, ty: -.15, ax: -2.9, hy: .1, bx: -2.7, gx: -.6, bz: -.1, lx: -.5, kx: .8, rx: .3, jx: .2 })], [.47, pose({ ...OUT, tx: .62, ax: -.95, hy: -.32, bx: -.9, gx: -.4, bz: -.3, lx: -1.1, kx: 1.25, rx: .55, jx: .8, nx: -.35 })], [.74, pose({ ...OUT, tx: .66, ax: -.85, hy: -.34, bx: -.8, gx: -.4, bz: -.3, lx: -1.1, kx: 1.3, rx: .55, jx: .8, nx: -.35 })], [1, null]] },
  toll: { d: .95, hit: .5, key: [[0, null], [.16, pose({ ...OUT, tx: .35, hy: -.36, ax: -.5, lx: -.9, kx: 1.4, rx: -.6, jx: 1.3 })], [.38, pose({ ...OUT, fx: -.4, tx: -.45, ax: -3, hy: 1.15, bx: -2.9, gx: -.5, bz: -.1, lx: -.9, kx: 1.5, rx: .2, jx: 1.4 })], [.5, pose({ ...OUT, tx: .85, ax: -.75, hy: -.42, bx: -.8, gx: -.3, bz: -.3, lx: -1.25, kx: 1.5, rx: .4, jx: 1.35, nx: -.45 })], [.8, pose({ ...OUT, tx: .85, ax: -.72, hy: -.42, bx: -.8, gx: -.3, bz: -.3, lx: -1.25, kx: 1.5, rx: .4, jx: 1.35, nx: -.45 })], [1, null]] },
};
const ease = t => t * t * (3 - 2 * t), SIZE = 1.13;

export class Hero {
  constructor(scene) {
    this.mat = worldMaterial({ HERO: 1, FIXID: 1, PAINT: 1 }); this.root = new THREE.Group(); this.root.scale.setScalar(SIZE); scene.add(this.root); this.j = { ...REST }; this.from = { ...REST }; this.phase = 0; this.tumble = 0; this.move = null; this.mt = 0; this.run = 0; this.t = 0;
    const kit = (seed, fn) => { const k = new Kit(seed, 0); k.part = function () { this.jit = this.R() - .5; this.uo = [this.R() * 4, this.R() * 4]; }; k.id = 12 + seed * 16; k.smooth = true; fn(k); const m = new THREE.Mesh(k.geometry(), this.mat); m.layers.enable(1); return m; };
    const bone = (p, x, y, z, seed, fn) => { const g = new THREE.Group(); g.position.set(x, y, z); g.rotation.order = 'YXZ'; if (fn) g.add(kit(seed, fn)); p.add(g); return g; };
    const cloth = S(0x93402a, L.cloth, { us: 2 }), clothD = S(0x5e2c20, L.cloth, { us: 2 }), leather = S(0x6a5040, L.cloth, { us: 2 }), leatherD = S(0x43332a, L.cloth, { us: 2 }), steel = S(0x565c59, L.metal, { us: 2 }), edge = S(0xa9aea3, L.metal, { us: 2, e: .12 }), bone_ = S(0xe0d0a6, L.plaster, { us: 2, v: .02, e: .35 }), glow = S(0xd99a42, L.cloth, { e: .9, v: 0 });
    this.spin = new THREE.Group(); this.spin.position.y = .8; this.root.add(this.spin); this.body = new THREE.Group(); this.body.position.y = -.8; this.spin.add(this.body);
    this.hip = bone(this.body, 0, .96, 0, 1, k => {
      k.rings([[-.12, .17], [.06, .2], [.14, .19]], 8, leatherD, 0, 0, 0, { ex: 1.15, ez: .85 }); k.rings([[0, .215], [.09, .215]], 8, M.gold, 0, .02, 0, { ex: 1.15, ez: .87 });
      k.rings([[-.66, .4], [-.42, .345], [-.2, .28], [0, .215]], 20, clothD, 0, .04, 0, { pleat: .15, ex: 1.08, ez: .92, open: true, tri: true, hem: q => Math.sin(q * 2.7) * .1 - (q % 3 ? 0 : .09), sm: false });
      k.slab([[-.11, -.62], [-.03, -.72], [.05, -.6], [.12, -.68], [.1, 0], [-.1, 0]], .03, M.cream, 0, .02, .2, { rx: .12 }); k.slab(circle(.075, 16, .025), .02, M.gold, 0, -.24, .265, { rx: .12 });
      k.push(.27, -.08, .06); k.cyl(.075, .085, .15, 6, glow, 0, -.14, 0); k.rings([[0, .1], [.07, .03]], 6, M.iron, 0, .01, 0); k.cyl(.095, .095, .03, 6, M.iron, 0, -.17, 0); k.pop();
    });
    const leg = (x, s) => { const a = bone(this.hip, x, -.04, 0, 2, k => k.rings([[-.46, .085], [-.2, .115], [0, .13]], 6, leatherD, 0, 0, 0)); const b = bone(a, 0, -.45, 0, 3, k => { k.rings([[-.4, .075], [-.12, .1], [.05, .09]], 6, leather); k.box(.16, .1, .3, leatherD, 0, -.5, .05, { tz: .75 }); k.box(.13, .22, .06, steel, 0, -.28, .085, { tx: .8 }); k.box(.14, .1, .1, steel, 0, -.03, .07, { rx: .2 }); }); return [a, b]; };
    [this.lL, this.kL] = leg(.12); [this.lR, this.kR] = leg(-.12);
    this.tor = bone(this.hip, 0, .1, 0, 4, k => {
      k.rings([[0, .185], [.2, .2], [.42, .265], [.56, .23], [.63, .1]], 8, leather, 0, 0, 0, { ex: 1.22, ez: .8 }); k.beam([-.24, .52, .14], [.2, .06, .2], .09, .03, M.cream); k.box(.09, .09, .04, M.gold, 0, .28, .215, { rz: .8 });
      k.rings([[-.02, .33], [.12, .24], [.22, .13]], 9, cloth, 0, .46, -.01, { pleat: .12, ex: 1.12, ez: .92, tri: true, hem: q => (q % 2 ? -.12 : .03) });
    });
    this.headS = .84; this.head = bone(this.tor, 0, .66, .02, 5, k => {
      k.rings([[-.1, .19, 0, -.01], [.06, .235, 0, -.03], [.26, .235, 0, -.05], [.42, .15, 0, -.1], [.54, .02, 0, -.2]], 8, cloth, 0, 0, 0, { half: 1, ez: 1.08, tri: true }); k.slab([[-.135, -.02], [0, -.08], [.135, -.02], [.155, .2], [.08, .33], [-.08, .33], [-.155, .2]], .04, M.dark, 0, 0, .165);
      k.id = 220; k.slab([[-.09, .0], [0, -.09], [.09, .0], [.115, .2], [.06, .285], [-.06, .285], [-.115, .2]], .035, bone_, 0, 0, .205); k.slab([[-.02, 0], [.085, .02], [.02, .16], [-.02, .17]], .035, bone_, .0175, .01, .24, { ry: -Math.PI / 2 }); for (const q of [-1, 1]) { k.box(.06, .028, .02, M.dark, q * .052, .165, .235, { rz: q * .25 }); k.box(.03, .012, .02, glow, q * .052, .172, .242, { rz: q * .25 }); } k.box(.02, .2, .01, S(0x8a3a2b, L.cloth), .055, -.02, .243);
      k.id = 235; const pts = []; for (let i = 0; i <= 22; i++) { const a = .5 + i / 22 * 5.5; pts.push([Math.sin(a) * .33, .26 + Math.cos(a) * .33, -.27]); } k.tube(pts, .014, 5, glow); for (let i = 0; i < 7; i++) { const a = .85 + i / 7 * 5.5; k.beam([Math.sin(a) * .34, .26 + Math.cos(a) * .34, -.27], [Math.sin(a) * (i % 2 ? .39 : .45), .26 + Math.cos(a) * (i % 2 ? .39 : .45), -.27], .016, .014, glow); }
    });
    this.head.scale.setScalar(.84);
    const arm = (x, big) => { const a = bone(this.tor, x, .5, 0, 6 + big, k => { k.rings([[-.32, .07], [-.12, .1], [.03, .1]], 6, clothD); if (big) { k.rings([[-.15, .19], [-.02, .19], [.12, .13], [.17, .03]], 7, steel, .03, .03, 0, { rz: -.35 }); k.rings([[0, .2], [.035, .2]], 7, M.gold, .03, -.12, 0, { rz: -.35 }); k.cyl(.035, 0, .2, 4, steel, .11, .15, 0, { rz: -.55 }); } else k.rings([[-.09, .15], [.05, .13], [.11, .03]], 6, leather, -.02, .03, 0, { rz: .3 }); }); const b = bone(a, 0, -.31, 0, 8, k => { k.rings([[-.26, .062], [-.08, .085], [.03, .07]], 6, steel); k.box(.1, .12, .1, leatherD, 0, -.38, 0, { tx: .9 }); }); return [a, b]; };
    [this.aR, this.fR] = arm(-.31, 0); [this.aL, this.fL] = arm(.31, 1);
    this.sword = bone(this.fR, 0, -.33, 0, 11, k => {
      k.cyl(.03, .03, .38, 6, leatherD, 0, -.16, 0); k.rings([[0, .02], [.05, .055], [.1, .02]], 6, M.gold, 0, -.24, 0); k.slab([[-.24, .02], [-.3, .16], [-.14, .08], [0, .11], [.14, .08], [.3, .16], [.24, .02], [0, -.02]], .07, M.gold, 0, .2, -.035);
      k.slab([[-.1, 0], [.1, 0], [.125, .9], [.115, 1.36], [-.02, 1.55], [-.105, 1.3], [-.09, .8]], .03, steel, 0, .28, -.015); k.slab([[.075, .04], [.115, 0], [.15, .9], [.135, 1.37], [-.02, 1.58], [-.01, 1.5], [.085, 1.32]], .018, edge, 0, .28, -.009); k.box(.03, .95, .042, S(0x3e4745, L.metal), 0, .34, 0);
    });
    this.bones = { hx: [this.hip, 'x'], hz: [this.hip, 'z'], tx: [this.tor, 'x'], ty: [this.tor, 'y'], tz: [this.tor, 'z'], nx: [this.head, 'x'], ny: [this.head, 'y'], ax: [this.aR, 'x'], ay: [this.aR, 'y'], az: [this.aR, 'z'], fx: [this.fR, 'x'], bx: [this.aL, 'x'], by: [this.aL, 'y'], bz: [this.aL, 'z'], gx: [this.fL, 'x'], lx: [this.lL, 'x'], kx: [this.kL, 'x'], rx: [this.lR, 'x'], jx: [this.kR, 'x'], sx: [this.sword, 'x'], sz: [this.sword, 'z'] };
    this.cloak = new Cloak(this, scene);
  }
  play(name) { this.move = MOVES[name]; this.mt = 0; this.from = { ...this.j }; }
  stop() { this.move = null; }
  loco(speed) { // idle to run, blended by speed 0..1
    const p = this.phase, r = speed, i = 1 - r, b = Math.sin(this.t * 1.8) * .5 + .5, s = Math.sin(p), c = Math.cos(p);
    return { hy: -.04 * i + b * .012 * i + r * (-.07 + Math.abs(c) * .1), hx: .05 * r, hz: s * .04 * r, tx: REST.tx + b * .035 * i + .34 * r, ty: REST.ty * i + s * .22 * r, tz: 0, nx: REST.nx - .2 * r + b * .02, ny: REST.ny * i - s * .12 * r + Math.sin(this.t * .5) * .16 * i, ax: REST.ax + r * (.42 - s * .22), ay: 0, az: REST.az - .14 * r, fx: REST.fx, bx: REST.bx * i + (s * .85 - .1) * r, by: 0, bz: REST.bz, gx: REST.gx - .75 * r, lx: REST.lx * i - (s * .92 + .12) * r, kx: REST.kx * i + (.18 + Math.max(0, c) * 1.35) * r, rx: REST.rx * i + (s * .92 - .12) * r, jx: REST.jx * i + (.18 + Math.max(0, -c) * 1.35) * r, sx: REST.sx + .18 * r + b * .03 * i, sz: REST.sz };
  }
  update(dt, speed, ground) {
    this.t += dt; this.run += (speed - this.run) * Math.min(1, dt * 12); this.phase += dt * (6.5 + 5.2 * speed) * (speed > .02 ? 1 : 0);
    const base = this.loco(this.run); let to = base, k = Math.min(1, dt * 16);
    if (this.move) { this.mt += dt / this.move.d; const K = this.move.key; let i = 0; while (i < K.length - 2 && this.mt > K[i + 1][0]) i++; const A = K[i][1] || this.from, B = K[i + 1][1] || base, t = ease(Math.min(1, Math.max(0, (this.mt - K[i][0]) / (K[i + 1][0] - K[i][0])))); to = {}; for (const q of JOINTS) to[q] = A[q] + (B[q] - A[q]) * t; k = 1; if (this.mt >= 1) this.move = null; }
    if (this.tumble > 0) { const q = Math.sin(Math.min(1, this.tumble) * Math.PI); const tk = { hy: -.12, tx: .9, nx: .5, lx: -1.7, kx: 2, rx: -1.5, jx: 1.9, ax: -.7, fx: -1, bx: -.8, gx: -1.2 }; for (const n in tk) to[n] = to[n] + (tk[n] - to[n]) * q; k = 1; }
    for (const q of JOINTS) this.j[q] += (to[q] - this.j[q]) * k;
    for (const q in this.bones) this.bones[q][0].rotation[this.bones[q][1]] = this.j[q]; this.hip.position.y = .96 + this.j.hy; this.spin.rotation.x = this.tumble > 0 ? ease(this.tumble) * Math.PI * 2 : 0; this.spin.position.y = .8 - (this.tumble > 0 ? Math.sin(this.tumble * Math.PI) * .28 : 0);
    this.root.updateMatrixWorld(true); this.cloak.update(dt, ground);
  }
}

// Cloth: a small grid of points and sticks, drawn with flat facets so it reads as cut paper.
class Cloak {
  constructor(h, scene) {
    this.h = h; const C = this.C = 11, R = this.R = 13; this.p = new Float32Array(C * R * 3); this.q = new Float32Array(C * R * 3); this.n = 0; this.hem = [2.1, .8, 1.7, .4, 1.3, 2.2, .6, 1.8, .5, 1.5, 2.4]; this.v = new THREE.Vector3(); this.a = new THREE.Vector3(); this.b = new THREE.Vector3();
    const F = (C - 1) * (R - 1) * 12, g = this.g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(F * 3), 3).setUsage(THREE.DynamicDrawUsage)); g.setAttribute('normal', new THREE.BufferAttribute(new Float32Array(F * 3), 3).setUsage(THREE.DynamicDrawUsage));
    const uv = new Float32Array(F * 2), c = new Uint8Array(F * 4), x = new Uint8Array(F * 4); let o = 0; for (let r = 0; r < R - 1; r++) for (let i = 0; i < C - 1; i++) for (let s = 0; s < 2; s++) for (let t = 0; t < 6; t++, o++) { const trim = r === R - 4; c.set(s ? [44, 28, 23, 0] : trim ? [170, 124, 58, 0] : [142, 56, 38, 0], o * 4); x.set([200 + s, L.cloth, 0, 0], o * 4); { const [u, w] = s ? [[1, 0], [0, 0], [0, 1], [1, 0], [0, 1], [1, 1]][t] : [[0, 0], [1, 0], [0, 1], [0, 1], [1, 0], [1, 1]][t]; uv.set([(i + u) * .045, (r + w) * .045], o * 2); } }
    g.setAttribute('uv', new THREE.BufferAttribute(uv, 2)); g.setAttribute('aC', new THREE.BufferAttribute(c, 4, true)); g.setAttribute('aX', new THREE.BufferAttribute(x, 4)); this.m = new THREE.Mesh(g, h.mat); this.m.frustumCulled = false; this.m.layers.enable(1); scene.add(this.m);
  }
  anchor(i, out) { const t = i / (this.C - 1) * 2 - 1; return out.set(t * .3, .56 - Math.abs(t) * .06, -.17 - (1 - t * t) * .08).applyMatrix4(this.h.tor.matrixWorld); }
  update(dt, ground) {
    const { C, R, p, q, v } = this, len = .102 * SIZE; dt = Math.min(dt, .033); this.anchor(5, v); if (!this.n || Math.hypot(p[15] - v.x, p[16] - v.y, p[17] - v.z) > 1.5) { for (let r = 0; r < R; r++) for (let i = 0; i < C; i++) { this.anchor(i, v); const o = (r * C + i) * 3; p[o] = q[o] = v.x; p[o + 1] = q[o + 1] = v.y - r * len; p[o + 2] = q[o + 2] = v.z; } this.n = 1; }
    if (dt <= 0) dt = 1e-4; const w = Math.sin(this.h.t * 1.3) * 1.2 + 1.4, g = -11 * dt * dt; for (let r = 1; r < R; r++) for (let i = 0; i < C; i++) { const o = (r * C + i) * 3, wx = w * dt * dt * (1 + Math.sin(this.h.t * 4 + i + r) * .8); for (let a = 0; a < 3; a++) { const c = p[o + a], vel = (c - q[o + a]) * .955; q[o + a] = c; p[o + a] = c + vel + (a === 1 ? g : a === 0 ? wx : wx * .3); } }
    const A = this.a.setFromMatrixPosition(this.h.hip.matrixWorld), B = this.b.set(0, .5, 0).applyMatrix4(this.h.tor.matrixWorld), ax = B.x - A.x, ay = B.y - A.y, az = B.z - A.z, al = ax * ax + ay * ay + az * az;
    const stick = (a, b, l) => { const dx = p[b] - p[a], dy = p[b + 1] - p[a + 1], dz = p[b + 2] - p[a + 2], d = Math.hypot(dx, dy, dz) || 1e-4, k = (d - l) / d, wa = a < C * 3 ? 0 : b < C * 3 ? 1 : .5, wb = b < C * 3 ? 0 : 1 - wa; p[a] += dx * k * wa; p[a + 1] += dy * k * wa; p[a + 2] += dz * k * wa; p[b] -= dx * k * wb; p[b + 1] -= dy * k * wb; p[b + 2] -= dz * k * wb; };
    for (let it = 0; it < 9; it++) { for (let i = 0; i < C; i++) { this.anchor(i, v); p[i * 3] = v.x; p[i * 3 + 1] = v.y; p[i * 3 + 2] = v.z; }
      for (let r = 0; r < R; r++) for (let i = 0; i < C; i++) { const o = (r * C + i) * 3; if (r) stick(o - C * 3, o, r === R - 1 ? len * this.hem[i] : len); if (i && r) stick(o - 3, o, .072 + r * .0092); }
      for (let o = C * 3; o < p.length; o += 3) { let t = ((p[o] - A.x) * ax + (p[o + 1] - A.y) * ay + (p[o + 2] - A.z) * az) / al; const low = t < 0; t = Math.max(-1.6, Math.min(1.1, t)); const cx = A.x + ax * Math.max(0, t), cy = low ? p[o + 1] : A.y + ay * t, cz = A.z + az * Math.max(0, t); const dx = p[o] - cx, dy = p[o + 1] - cy, dz = p[o + 2] - cz, d = Math.hypot(dx, dy, dz) || 1e-4, rad = low ? .34 : .305; if (d < rad) { const k = rad / d; p[o] = cx + dx * k; p[o + 1] = cy + dy * k; p[o + 2] = cz + dz * k; } if (p[o + 1] < ground + .04) { p[o + 1] = ground + .04; q[o] += (p[o] - q[o]) * .4; q[o + 2] += (p[o + 2] - q[o + 2]) * .4; } } }
    const P = this.g.attributes.position.array, N = this.g.attributes.normal.array, V = this.vn || (this.vn = new Float32Array(p.length)); V.fill(0); // smooth vertex normals
    for (let r = 0; r < R; r++) for (let i = 0; i < C; i++) { const a = (r * C + Math.max(0, i - 1)) * 3, b = (r * C + Math.min(C - 1, i + 1)) * 3, c = (Math.max(0, r - 1) * C + i) * 3, d = (Math.min(R - 1, r + 1) * C + i) * 3, ux = p[b] - p[a], uy = p[b + 1] - p[a + 1], uz = p[b + 2] - p[a + 2], wx = p[d] - p[c], wy = p[d + 1] - p[c + 1], wz = p[d + 2] - p[c + 2]; const x = uy * wz - uz * wy, y = uz * wx - ux * wz, z = ux * wy - uy * wx, l = Math.hypot(x, y, z) || 1, o = (r * C + i) * 3; V[o] = x / l; V[o + 1] = y / l; V[o + 2] = z / l; }
    let o = 0; const put = (a, b, c, s) => { for (const e of [a, b, c]) { P[o] = p[e]; P[o + 1] = p[e + 1]; P[o + 2] = p[e + 2]; N[o] = V[e] * s; N[o + 1] = V[e + 1] * s; N[o + 2] = V[e + 2] * s; o += 3; } };
    for (let r = 0; r < R - 1; r++) for (let i = 0; i < C - 1; i++) { const a = (r * C + i) * 3, b = a + 3, c = a + C * 3, d = c + 3; put(a, b, c, 1); put(c, b, d, 1); put(b, a, c, -1); put(b, c, d, -1); }
    this.g.attributes.position.needsUpdate = this.g.attributes.normal.needsUpdate = true;
  }
}
