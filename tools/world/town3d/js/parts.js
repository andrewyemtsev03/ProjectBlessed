// parts.js: the town's vocabulary: windows, houses, lamps, bells, saints, stalls, graves.
import { S, L, arch, circle, rng } from './kit.js';
import { PAL as P } from './style.js';

export const M = {
  stone: S(P.stone, L.stone), stoneD: S(P.stoneDark, L.stone), stoneC: S(P.stoneCold, L.stone), stoneP: S(P.sand, L.plaster, { v: .05 }), carve: S(0x8a806a, L.carve), carveD: S(0x5f5b4f, L.carve),
  timber: S(P.timber, L.wood), timberD: S(P.timberDark, L.wood), plank: S(P.plank, L.wood), brick: S(P.brick, L.brick, { us: 1.4 }), iron: S(P.iron, L.metal), gold: S(P.gold, L.metal), goldGlow: S(P.gold, L.metal, { e: .55 }), bronze: S(0x8a6c3c, L.metal),
  cream: S(P.cream, L.cloth), red: S(P.red, L.cloth), straw: S(P.straw, L.straw), sack: S(0xa98f63, L.cloth), bread: S(0xa8723a, L.carve, { us: 2 }), glow: S(P.glow, L.cloth, { e: 1, v: .04 }), glowHot: S(P.glowHot, L.cloth, { e: 1, v: .02 }), wax: S(0xe6d9b4, L.cloth), dark: S(0x14100f, L.cloth, { v: 0 }),
  saint: S(0xb39a70, L.carve, { v: .04 }), saintD: S(0x94805e, L.carve, { v: .05 }), grave: S(0x6d6f64, L.carve), bark: S(0x3c332c, L.wood), moss: S(P.moss, L.earth),
};

// Collects what the build scatters around: lights, glows, flames, smoke, colliders, breakables.
export class Town {
  constructor() { this.lights = []; this.fx = []; this.cols = []; this.breaks = []; this.dummies = []; this.perches = []; this.zones = []; this.R = rng(4242); }
  light(k, x, y, z, r = 8, i = 1) { const w = k.world(x, y, z); this.lights.push({ x: w[0], y: w[1], z: w[2], r, i }); }
  glow(k, x, y, z, s = 1.6, i = .55, halo = 0) { this.fx.push([...k.world(x, y, z), s, 0, this.R(), i, halo]); }
  flame(k, x, y, z, s = .5, st = 1.3) { this.fx.push([...k.world(x, y, z), s, 1, this.R(), st, 0]); }
  smoke(k, x, y, z, s = 1, n = 5) { const w = k.world(x, y, z), o = this.R(); for (let i = 0; i < n; i++) this.fx.push([...w, s, 2, (i / n + o * .13) % 1, 1, 0]); }
  // oriented box collider in kit space; tall ones also block lantern light and the camera
  box(k, x, z, w, d, h = 4, o = {}) { const p = k.world(x, 0, z), y = k.yaw + (o.ry || 0); this.cols.push({ x: p[0], z: p[2], hw: w / 2, hd: d / 2, c: Math.cos(y), s: Math.sin(y), y: p[1], h, tall: h > 2.6 && !o.soft, r: Math.hypot(w, d) / 2 }); }
  disc(k, x, z, r, h = 1) { const p = k.world(x, 0, z); this.cols.push({ x: p[0], z: p[2], r, h, y: p[1], disc: true, tall: false }); }
}

/* ---------- small things ---------- */
export function lantern(k, T, x, y, z, s = 1, o = {}) { // hangs from y
  k.push(x, y, z, 0, 0, 0, s);
  k.cyl(.03, .03, .16, 4, M.iron, 0, -.16, 0); k.rings([[0, .24], [.06, .2], [.2, .05]], 6, M.iron, 0, -.34, 0);
  k.rings([[0, .13], [.36, .18]], 6, M.glowHot, 0, -.7, 0); k.cyl(.15, .15, .06, 6, M.iron, 0, -.76, 0);
  for (let i = 0; i < 6; i++) { const a = i / 6 * 6.283; k.beam([Math.sin(a) * .14, -.72, Math.cos(a) * .14], [Math.sin(a) * .2, -.32, Math.cos(a) * .2], .035, .035, M.iron); }
  T.glow(k, 0, -.52, 0, 2.1, .5); if (!o.noLight) T.light(k, o.lx || 0, -.5, o.lz || 0, o.r || 9, o.i || 1); k.pop();
}
function scroll(k, x0, y0, len, s = 1) { // wrought iron bracket reaching +x
  k.beam([x0, y0, 0], [x0 + len, y0, 0], .07, .07, M.iron);
  const p = []; for (let i = 0; i <= 9; i++) { const t = i / 9; p.push([x0 + len * t * .82, y0 - .75 * s * (1 - t) ** 1.7, 0]); } k.tube(p, .035, 4, M.iron);
  const q = []; for (let i = 0; i <= 10; i++) { const a = i / 10 * 7.2, r = .19 * (1 - i / 13); q.push([x0 + len * .3 + Math.cos(a) * r, y0 - .2 + Math.sin(a) * r, 0]); } k.tube(q, .028, 4, M.iron);
}
export function streetLamp(k, T, x, y, z, ry = 0) {
  k.push(x, y, z, ry); k.box(.55, .5, .55, M.stoneD, 0, 0, 0, { tx: .8, tz: .8 }); k.cyl(.09, .06, 3.2, 6, M.iron, 0, .5, 0); k.cyl(.12, .12, .12, 6, M.iron, 0, 1.5, 0); k.cyl(.02, .07, .3, 4, M.iron, 0, 3.7, 0);
  scroll(k, 0, 3.55, .95); lantern(k, T, .85, 3.52, 0, 1.1); T.disc(k, 0, 0, .32, 4); k.pop();
}
export function bell(k, x, y, z, s = 1, st = M.bronze) { // hangs from y
  k.push(x, y, z, 0, 0, 0, s); k.rings([[-1.02, .5], [-.95, .5], [-.88, .43], [-.6, .34], [-.3, .28], [-.14, .2], [-.06, .06]], 9, st); k.torus(.09, .03, 6, 4, M.iron, 0, .02, 0); k.cyl(.08, .05, .16, 5, M.iron, 0, -1.16, 0); k.pop();
}
export function spikeHalo(k, r, x, y, z, st = M.gold, o = {}) { k.push(x, y, z, o.ry || 0, o.rx || 0); k.torus(r, r * .055, 20, 4, st); for (let i = 0; i < 12; i++) { const a = i / 12 * 6.283 + .26, l = i % 2 ? .22 : .4; k.beam([Math.cos(a) * r, Math.sin(a) * r, 0], [Math.cos(a) * r * (1 + l), Math.sin(a) * r * (1 + l), 0], r * .07, r * .05, st); } k.pop(); }
export function bellSign(k, T, x, y, z, ry = 0) { k.push(x, y, z, ry); scroll(k, 0, 0, 1.5); k.cyl(.02, .02, .3, 4, M.iron, 1.3, -.3, 0); spikeHalo(k, .46, 1.3, -.75, 0, M.gold); bell(k, 1.3, -.38, 0, .75); T.perches.push(k.world(.9, .06, 0)); k.pop(); }
export function board(k, x, y, z, ry, draw) { k.push(x, y, z, ry); scroll(k, 0, 0, 1.35); k.push(.85, -.2, 0); k.slab([[-.5, -.95], [-.2, -1.05], [.1, -.92], [.5, -1.02], [.5, 0], [-.5, 0]], .08, M.timber, 0, 0, -.04); draw(k); k.push(0, 0, 0, Math.PI); draw(k); k.pop(); k.pop(); k.pop(); }
export const ICON = {
  pretzel: k => { k.torus(.17, .05, 12, 4, M.goldGlow, -.15, -.5, .07); k.torus(.17, .05, 12, 4, M.goldGlow, .15, -.5, .07); },
  anvil: k => k.slab([[-.2, -.78], [.2, -.78], [.1, -.6], [.12, -.5], [.32, -.42], [.32, -.3], [-.2, -.3], [-.38, -.38], [-.12, -.5], [-.1, -.6]], .05, M.goldGlow, 0, 0, .04),
  flask: k => { k.slab([[-.24, -.78], [.24, -.78], [.07, -.42], [.07, -.22], [-.07, -.22], [-.07, -.42]], .05, M.goldGlow, 0, 0, .04); },
  mug: k => { k.slab([[-.2, -.75], [.14, -.75], [.17, -.28], [-.23, -.28]], .05, M.goldGlow, 0, 0, .04); k.torus(.12, .035, 8, 4, M.goldGlow, .24, -.5, .06); },
  star: k => k.slab(circle(.36, 16, .11), .05, M.goldGlow, 0, -.5, .04),
  candle: k => { k.box(.2, .4, .06, M.goldGlow, 0, -.8, .06); k.slab([[-.07, -.36], [.07, -.36], [0, -.14]], .05, M.goldGlow, 0, 0, .04); },
};
export function banner(k, x, y, z, w, h, c, ry = 0, emblem = true) { // hangs flat, facing +z
  k.push(x, y, z, ry); k.beam([-w * .62, 0, 0], [w * .62, 0, 0], .07, .07, M.iron); k.part(); const n = 5, st = S(c, L.cloth);
  for (let i = 0; i < n; i++) { const a = -h * i / n, b = -h * (i + 1) / n, s0 = i / n, s1 = (i + 1) / n, f = i % 2 ? .05 : -.03; if (i < n - 1) k.sheet([[-w / 2, b, f], [w / 2, b, f], [w / 2, a, -f], [-w / 2, a, -f]], { ...st, sw: [s1, s1, s0, s0] }); else { k.sheet([[-w / 2, b - .2, f], [-w * .2, b + .12, f], [0, a, -f], [-w / 2, a, -f]], { ...st, sw: [s1, s1, s0, s0] }); k.sheet([[-w * .2, b + .12, f], [w * .16, b - .25, f], [w / 2, a, -f], [0, a, -f]], { ...st, sw: [s1, s1, s0, s0] }); k.sheet([[w * .16, b - .25, f], [w / 2, b + .05, f], [w / 2, a, -f]], { ...st, sw: [s1, s1, s0] }); } }
  if (emblem) k.slab(circle(w * .34, 16, w * .1), .03, { ...M.gold, sw: .42 }, 0, -h * .42, .07); k.pop();
}
export function candles(k, T, x, y, z, n = 6, r = .5, lit = true) {
  k.push(x, y, z); for (let i = 0; i < n; i++) { const a = T.R() * 6.28, q = Math.sqrt(T.R()) * r, h = .14 + T.R() * .34, X = Math.sin(a) * q, Z = Math.cos(a) * q; k.rings([[0, .09], [.04, .06], [h, .05]], 6, M.wax, X, 0, Z); T.flame(k, X, h + .05, Z, .1, 1.5); } if (lit) { T.light(k, 0, .7, 0, 4.5, .55); T.glow(k, 0, .4, 0, 1.3, .3); } k.pop();
}
export function brazier(k, T, x, y, z, s = 1) {
  k.push(x, y, z, 0, 0, 0, s); for (let i = 0; i < 3; i++) { const a = i / 3 * 6.283; k.beam([Math.sin(a) * .42, 0, Math.cos(a) * .42], [Math.sin(a) * .16, 1.05, Math.cos(a) * .16], .07, .07, M.iron); }
  k.rings([[0, .16], [.12, .4], [.34, .52]], 8, M.iron, 0, .95, 0, { open: true }); k.rings([[0, .44], [.05, .3]], 8, M.glow, 0, 1.18, 0); for (let i = 0; i < 8; i++) { const a = i / 8 * 6.283; k.beam([Math.sin(a) * .5, 1.24, Math.cos(a) * .5], [Math.sin(a) * .6, 1.5, Math.cos(a) * .6], .05, .05, M.iron); }
  T.flame(k, 0, 1.2, 0, .55, 1.5); T.flame(k, .16, 1.2, .1, .36, 1.4); T.glow(k, 0, 1.7, 0, 3.4, .5); T.light(k, 0, 1.9, 0, 9.5, 1.05); T.disc(k, 0, 0, .55, 1.4); k.pop();
}
export function barrel(k, s = 1, st = M.plank) { k.push(0, 0, 0, 0, 0, 0, s); k.rings([[0, .33], [.22, .41], [.55, .43], [.86, .4], [1.05, .33]], 16, st, 0, 0, 0, { top: M.timber }); for (const [y, r] of [[.17, .4], [.82, .415]]) k.rings([[0, r], [.09, r + .015]], 16, M.iron, 0, y, 0, { open: true }); k.pop(); }
export function crate(k, s = 1) { k.push(0, 0, 0, 0, 0, 0, s); k.box(.78, .78, .78, M.plank); for (const x of [-1, 1]) for (const z of [-1, 1]) k.box(.11, .84, .11, M.timber, x * .37, -.02, z * .37); for (const y of [0, .72]) for (const q of [-1, 1]) { k.box(.8, .1, .08, M.timber, 0, y, q * .39); k.box(.08, .1, .8, M.timber, q * .39, y, 0); } k.beam([-.33, .1, .4], [.33, .7, .4], .09, .05, M.timber); k.beam([.4, .1, .33], [.4, .7, -.33], .05, .09, M.timber); k.pop(); }
export function pot(k, s = 1) { k.push(0, 0, 0, 0, 0, 0, s); k.rings([[0, .2], [.2, .34], [.42, .33], [.6, .17], [.68, .22], [.72, .2]], 9, S(P.clay, L.carve)); k.rings([[0, .345], [.05, .345]], 9, M.cream, 0, .27, 0, { open: true }); k.pop(); }
export function sack(k, x, y, z, s = 1, open = false) { k.push(x, y, z, x * 3, 0, 0, s); k.rings([[0, .36], [.18, .44], [.5, .4], [.74, .26], open ? [.86, .32] : [.8, .1]], 18, M.sack, 0, 0, 0, { pleat: .035, sm: true, top: open ? M.cream : M.sack }); if (!open) k.cyl(.1, .17, .16, 7, M.sack, 0, .8, 0); k.pop(); }
export function basket(k, T, x, y, z, s = 1, loaves = 5) { k.push(x, y, z, 0, 0, 0, s); k.rings([[0, .5], [.2, .58], [.46, .68], [.52, .7]], 12, S(0x8a6a3e, L.straw, { us: 2 }), 0, 0, 0, { top: M.dark }); k.rings([[0, .72], [.09, .72]], 12, M.straw, 0, .44, 0); for (let i = 0; i < loaves; i++) loaf(k, (T.R() - .5) * .7, .48 + (i > 2 ? .16 : 0), (T.R() - .5) * .7, .8, T.R() * 3); k.pop(); }
export function loaf(k, x, y, z, s = 1, ry = 0) { k.push(x, y, z, ry, 0, 0, s); k.rings([[0, .22], [.07, .265], [.14, .24], [.21, .15], [.24, .04]], 14, M.bread, 0, 0, 0, { ex: 1.35 }); for (const q of [-.12, .06]) k.beam([q, .235, -.12], [q + .1, .235, .12], .05, .03, M.cream); k.pop(); }
export function bottle(k, x, y, z, c, s = 1) { k.rings([[0, .09 * s], [.16 * s, .1 * s], [.22 * s, .035 * s], [.32 * s, .035 * s]], 7, S(c, L.cloth, { e: .5 }), x, y, z); }
export function grave(k, T, x, y, z, kind, ry = 0) {
  k.push(x, y, z, ry, (T.R() - .5) * .22, (T.R() - .5) * .22);
  if (kind === 0) { k.slab(arch(.8, 1.15, .4, 4), .2, M.grave, 0, 0, -.1); k.slab(circle(.16, 16, .05), .04, M.carveD, 0, .72, .1); }
  else if (kind === 1) { k.box(.2, 1.5, .18, M.grave); k.box(.85, .2, .17, M.grave, 0, .92, 0); k.torus(.3, .05, 12, 4, M.gold, 0, 1.02, 0); }
  else if (kind === 2) { k.box(.75, .3, .5, M.grave); k.box(.5, 1.3, .3, M.grave, 0, .3, 0, { tx: .55, tz: .55 }); }
  else { k.slab(arch(.7, .95, .3, 3), .22, M.grave, 0, -.12, -.1); }
  k.pop(); k.push(x, y, z, ry); k.box(1, .12, 1.9, S(0x54513f, L.earth), 0, 0, 1.15, { tx: .85, tz: .9 }); T.box(k, 0, 0, .9, .4, 1); k.pop();
}
export function deadTree(k, T, x, y, z, s = 1, seed = 1) {
  const R = rng(seed); k.push(x, y, z, R() * 6, 0, 0, s); k.warp = 0;
  const grow = (p, d, len, r, dep) => { const pts = [p], rr = [r]; let q = p, v = d; const n = dep ? 3 : 5; for (let i = 0; i < n; i++) { v = [v[0] + (R() - .5) * .75, v[1] + (R() - .42) * .4, v[2] + (R() - .5) * .75]; const l = Math.hypot(...v); v = v.map(a => a / l); q = [q[0] + v[0] * len / n, q[1] + v[1] * len / n, q[2] + v[2] * len / n]; pts.push(q); rr.push(r * (1 - (i + 1) / n * (dep > 1 ? .9 : .55))); if (dep < 3 && i >= (dep ? 0 : 1)) grow(q, [v[0] + (R() - .5) * 2.1, v[1] * .6 + R() * .5, v[2] + (R() - .5) * 2.1], len * (.5 + R() * .22), rr.at(-1) * .72, dep + 1 + (R() < .3 ? 1 : 0)); if (dep === 1 && i === 2) T.perches.push(k.world(...q)); } k.tube(pts, rr, dep > 1 ? 3 : 5, M.bark); };
  grow([0, -.1, 0], [0, 1, 0], 3.4, .3, 0); for (let i = 0; i < 5; i++) { const a = i / 5 * 6.28 + R(); k.tube([[Math.sin(a) * .15, .35, Math.cos(a) * .15], [Math.sin(a) * .5, .1, Math.cos(a) * .5], [Math.sin(a) * .95, -.08, Math.cos(a) * .95]], [.16, .11, .04], 4, M.bark); } T.disc(k, 0, 0, .42 * s, 3); k.pop(); k.warp = .07;
}
export function fence(k, T, a, b, y, h = 1.2) { const n = Math.max(2, Math.round(Math.hypot(b[0] - a[0], b[1] - a[1]) / .42)); for (let i = 0; i <= n; i++) { const t = i / n, x = a[0] + (b[0] - a[0]) * t, z = a[1] + (b[1] - a[1]) * t, main = i % 6 === 0; k.cyl(main ? .07 : .035, main ? .06 : .03, h * (main ? 1.12 : 1), 4, M.iron, x, y, z); k.cyl(main ? .1 : .065, 0, main ? .3 : .2, 4, M.iron, x, y + h * (main ? 1.12 : 1), z); } for (const q of [.2, .86]) k.beam([a[0], y + h * q, a[1]], [b[0], y + h * q, b[1]], .05, .06, M.iron); const L2 = Math.hypot(b[0] - a[0], b[1] - a[1]); T.box(k, (a[0] + b[0]) / 2, (a[1] + b[1]) / 2, L2, .3, h, { ry: Math.atan2(-(b[1] - a[1]), b[0] - a[0]) }); }

/* ---------- cloth and carving ---------- */
export function awning(k, w, d, h0, h1, n = 7, c = [M.red, M.cream]) { // slopes from back (z=0,h0) to front (z=d,h1)
  k.part(); for (let i = 0; i < n; i++) { const a = -w / 2 + w * i / n, b = -w / 2 + w * (i + 1) / n, s = c[i % 2], m = (a + b) / 2, sg = .1 * Math.sin((i + .5) / n * Math.PI); k.sheet([[a, h1 - sg, d], [b, h1 - sg, d], [b, h0, 0], [a, h0, 0]], { ...s, sw: [.25, .25, 0, 0] }); k.sheet([[a, h1 - .3 - sg, d + .03], [m, h1 - .46 - sg, d + .03], [b, h1 - .3 - sg, d + .03], [b, h1 - sg, d], [a, h1 - sg, d]], { ...s, sw: [.5, .6, .5, .25, .25] }); }
}
export function stall(k, T, x, y, z, ry, kind = 0) {
  k.push(x, y, z, ry); const w = 3.4, d = 1.7; for (const sx of [-1, 1]) { k.beam([sx * w * .47, 0, -d * .5], [sx * w * .47, 2.9, -d * .5], .13, .13, M.timber); k.beam([sx * w * .47, 0, d * .5], [sx * w * .47, 2.35, d * .55], .12, .12, M.timber); }
  k.push(0, 0, -d * .55); awning(k, w * 1.12, d * 1.5, 3.05, 2.42, 7, kind === 1 ? [S(0x46605a, L.cloth), M.cream] : kind === 2 ? [S(0x8a6c3c, L.cloth), S(0x4a3a2c, L.cloth)] : undefined); k.pop();
  k.box(w * .94, .1, d * .8, M.plank, 0, .92, .1); k.box(w * .9, .9, .08, M.timber, 0, 0, d * .42); k.box(.1, .92, d * .7, M.timber, -w * .43, 0, .1); k.box(.1, .92, d * .7, M.timber, w * .43, 0, .1);
  if (kind === 0) for (let i = 0; i < 7; i++) loaf(k, -1.2 + i * .4, 1.02, (i % 2) * .4 - .1, .85, i); 
  if (kind === 1) { const c = [0x7fb09a, 0xd06a3a, 0xb8a050, 0x8a4a4a]; for (let i = 0; i < 11; i++) bottle(k, -1.3 + i * .26, 1.02, (i % 3) * .24 - .16, c[i % 4], 1.1 + T.R() * .5); }
  if (kind === 2) { for (let i = 0; i < 5; i++) { k.push(-1.2 + i * .6, 1.02, .05, i); skull(k, .8); k.pop(); } candles(k, T, 1.15, 1.02, 0, 4, .22, false); }
  lantern(k, T, 1.35, 2.42, d * .72, .75, { r: 6, i: .8 }); T.box(k, 0, 0, w, d, 1.6, { soft: 1 }); k.pop();
}
export function skull(k, s = 1) { k.push(0, 0, 0, 0, 0, 0, s); k.rings([[0, .1], [.09, .15], [.2, .19], [.32, .16], [.38, .05]], 7, M.wax, 0, 0, 0, { ez: 1.15 }); for (const x of [-.07, .07]) k.box(.07, .07, .04, M.dark, x, .14, .165); k.box(.03, .05, .03, M.dark, 0, .08, .17); k.pop(); }

// Stone saints, sculpted offline (sculpt.py). o.point: the one who reaches for the fire; otherwise hands are joined.
export const SCULPT = {};
export async function loadSculpts() { await Promise.all(['saint_point', 'saint_pray'].map(async k => { const b = Uint8Array.from(atob((await (await fetch(`mesh/${k}.json`)).json()).data), c => c.charCodeAt(0)).buffer, [nv, nf] = new Uint32Array(b, 0, 2); let o = 8; const v = new Int16Array(b, o, nv * 3); o += nv * 6; o += (4 - o % 4) % 4; const n = new Int8Array(b, o, nv * 3); o += nv * 3; o += (4 - o % 4) % 4; SCULPT[k] = { v, n, f: new Uint16Array(b, o, nf * 3) }; })); }
export function saint(k, T, o = {}) {
  const w = k.warp, st = S(P.sand, L.carve, { v: 0, boxuv: true, us: .8 }); k.warp = 0;
  const hot = [0, 1, 2, 3].map(i => S([0xc4a272, 0xcf9f62, 0xdc9a4e, 0xe8983c][i], L.carve, { v: 0, boxuv: true, us: .8, e: i * .07 }));
  k.sculpt(SCULPT[o.point ? 'saint_point' : 'saint_pray'], st, o.point ? (x, y, z) => z < 2.7 ? st : hot[Math.min(3, (z - 2.7) / .32 | 0)] : null);
  const lean = o.lean || 0, z = lean * (3.75 / 3.6) ** 1.6 + .2, hr = o.halo || .86; k.push(0, 4.3, z, o.haloRy || 0); k.push(0, 0, o.haloRy ? -.62 : -.46);
  const face = S(0x7d5b26, L.metal, { v: .03, e: .22 }), line = S(P.gold, L.metal, { v: .05, e: .5 }); k.rings([[0, hr], [.05, hr]], 40, face, 0, 0, 0, { rx: Math.PI / 2 }); k.torus(hr, .035, 40, 5, line, 0, 0, .05); k.torus(hr * .87, .012, 40, 4, line, 0, 0, .055); k.torus(hr * .42, .010, 32, 4, line, 0, 0, .055);
  for (let i = 0; i < 24; i++) { const a = i / 24 * 6.283; k.beam([Math.cos(a) * hr * .43, Math.sin(a) * hr * .43, .055], [Math.cos(a) * hr * .86, Math.sin(a) * hr * .86, .055], .014, .012, line); }
  k.pop(); k.pop(); k.warp = w;
}
export function pinnacle(k, x, y, z, h, w, st = M.carve) { k.box(w, h * .42, w, st, x, y, z, { nb: 1 }); k.box(w * 1.3, h * .06, w * 1.3, st, x, y + h * .42, z); k.rings([[0, w * .72], [h * .5, 0]], 4, st, x, y + h * .48, z, { half: 1 }); for (let i = 1; i < 4; i++) for (let q = 0; q < 4; q++) { const r = w * .52 * (1 - i / 4.2), a = q * Math.PI / 2; k.box(.1 * w + .03, .1, .1 * w + .03, st, x + Math.sin(a + .78) * r * 1.15, y + h * (.48 + i * .115), z + Math.cos(a + .78) * r * 1.15, { ry: a + .78 }); } k.box(w * .28, w * .28, w * .28, st, x, y + h * .95, z, { ry: .78, tx: .3, tz: .3 }); }

/* ---------- windows and houses ---------- */
export function windowAt(k, T, x, y, w, h, o = {}) { // sill at y, facing +z
  k.push(x, y, 0); const lit = o.lit, g = lit ? S(o.c || [0xff9a35, 0xffb04c, 0xf58a2c][T.R() * 3 | 0], L.glass, { e: 1, us: 1.6, v: .1 }) : S(0x33423f, L.glass, { us: 1.6 }), fr = o.frame || M.timberD;
  if (o.arch) { const A = arch(w, h, w * .85), B = arch(w + .24, h + .16, w * .95); k.slab(A, .02, g, 0, 0, .02, { nb: 1 }); k.frame(B, A, .13, fr, 0, 0, 0); k.beam([0, 0, .08], [0, h * .93, .08], .05, .05, fr); k.beam([-w / 2, h * .52, .08], [w / 2, h * .52, .08], .05, .05, fr); }
  else { k.part(); k.poly([[-w / 2, 0, .03], [w / 2, 0, .03], [w / 2, h, .03], [-w / 2, h, .03]], g); k.box(.1, h + .1, .14, fr, -w / 2 - .03, -.05, .05); k.box(.1, h + .1, .14, fr, w / 2 + .03, -.05, .05); k.box(w + .3, .12, .17, fr, 0, h, .06); k.beam([0, 0, .08], [0, h, .08], .05, .05, fr); k.beam([-w / 2, h * .55, .08], [w / 2, h * .55, .08], .05, .05, fr); }
  k.box(w + .36, .1, .26, o.sill || fr, 0, -.1, .1);
  if (o.shut) for (const q of [-1, 1]) { k.push(q * (w / 2 + .08), 0, .1, q * -.28 + (T.R() - .5) * .2); k.box(w * .5, h, .06, S(o.shut, L.wood), q * w * .27, 0, 0); k.box(w * .44, .07, .09, M.timberD, q * w * .27, h * .2, 0); k.box(w * .44, .07, .09, M.timberD, q * w * .27, h * .74, 0); k.pop(); }
  if (lit && !o.noLight) { T.light(k, 0, h * .4, 1, o.r || 4.6, o.i || .42); T.glow(k, 0, h * .5, .3, Math.max(w, h) * 1.25, .16); } k.pop();
}
export function door(k, T, x, w, h, c = P.plank, o = {}) { k.push(x, 0, 0); const A = arch(w, h, w * .6, 4), B = arch(w + .42, h + .26, w * .72, 4); k.slab(A, .05, S(c, L.wood), 0, 0, .02); k.frame(B, A, .24, o.frame || M.stoneD, 0, 0, 0); for (const y of [.3, h * .62]) { k.box(w * .8, .1, .05, M.iron, 0, y, .09); } k.torus(.09, .02, 8, 4, M.gold, w * .26, h * .45, .12); k.box(w + .7, .16, .6, M.stone, 0, 0, .3); k.pop(); }

function gable(k, w, d, h, o) { // ridge along x, length w; span d. Bell-cast eaves, sagging ridge.
  const st = o.st, ov = o.over ?? .45, n = o.n || 4, sag = o.sag ?? .2, th = .14, prof = [[0, h], [d / 2 * .55, h * .42], [d / 2 + .05, h * .04], [d / 2 + ov, -ov * .28]], W = w / 2 + ov * .8;
  const Y = (x, y) => y - sag * (1 - (x / W) ** 2) * (y / h > 0 ? y / h : 0);
  k.part(); for (const q of [1, -1]) for (let i = 0; i < 3; i++) for (let j = 0; j < n; j++) { const a = -W + 2 * W * j / n, b = -W + 2 * W * (j + 1) / n, [z0, y0] = prof[i], [z1, y1] = prof[i + 1]; const f = [[a, Y(a, y1), q * z1], [b, Y(b, y1), q * z1], [b, Y(b, y0), q * z0], [a, Y(a, y0), q * z0]]; k.poly(q > 0 ? f : f.reverse(), st); }
  k.part(); for (const q of [1, -1]) { const e = q * prof[3][0], y = prof[3][1]; const f = [[-W, y - th, e], [W, y - th, e], [W, y, e], [-W, y, e]]; k.poly(q > 0 ? f : f.reverse(), M.timberD); const g = [[-W, y - th, e], [-W, h * .02 - th, q * d / 2], [W, h * .02 - th, q * d / 2], [W, y - th, e]]; k.poly(q > 0 ? g : g.reverse(), M.dark); }
  for (const e of [1, -1]) { // barge boards and gable wall
    for (const q of [1, -1]) for (let i = 0; i < 3; i++) k.beam([e * W, prof[i][1] - .1, q * prof[i][0]], [e * W, prof[i + 1][1] - .1, q * prof[i + 1][0]], .24, .12, M.timberD, [1, 0, 0]);
    k.part(); const p = [[0, h - .1], [prof[1][0], prof[1][1] - .1], [d / 2, 0], [-d / 2, 0], [-prof[1][0], prof[1][1] - .1]].map(([z, y]) => [e * w / 2, y, z]); for (const g of [[p[0], p[1], p[4]], [p[1], p[2], p[3], p[4]]]) k.poly(e > 0 ? g : g.reverse(), o.wall);
    if (o.det) { k.push(e * w / 2, 0, 0, e * Math.PI / 2); k.beam([0, 0, .05], [0, h * .86, .05], .16, .1, M.timber); k.beam([-prof[1][0], prof[1][1] - .16, .05], [prof[1][0], prof[1][1] - .16, .05], .16, .1, M.timber); if (h > 2.6) windowAt(k, T0, 0, h * .1, .62, Math.min(1, h * .27), { lit: o.lit && T0.R() < .7, arch: true, noLight: true }); k.pop(); }
    k.rings([[0, .09], [.25, .05], [.3, .11], [.42, .08], [1, 0]], 5, M.iron, e * W * .97, h - .05, 0);
  }
  if (o.n > 1) for (const q of [1, -1]) for (let x = -W; x < W; x += .27) { if (k.R() < .09) continue; const l = .30 + k.R() * .22; k.box(.25 + k.R() * .03, .035, l, st, x + .13, Y(x, prof[3][1]) - .02 + k.R() * .03, q * (prof[3][0] - .06 + k.R() * .07), { rx: q * (.42 + k.R() * .16), rz: (k.R() - .5) * .1 }); }
  for (let j = 0; j < n * 2; j++) { const x = -W + 2 * W * (j + .5) / (n * 2); k.box(W / n * 1.04, .16, .3, st, x, Y(x, h) - .06, 0, { rz: (k.R() - .5) * .07 }); }
}
let T0; // the current town, for helpers nested inside roofs
const mute = c => { const r = c >> 16 & 255, g = c >> 8 & 255, b = c & 255, l = r * .3 + g * .55 + b * .15, f = v => Math.min(255, (v * .55 + l * .45) * .74) | 0; return f(r) << 16 | f(g) << 8 | f(b); };
const WALLS = [0xc0a473, 0xb08e5c, 0x8d9486, 0xa57a56, 0x857660, 0xb9a98a], ROOFS = [P.slate, P.slateBrown, P.oxblood, 0x3f463a, 0x40393a];
const TRIM = [P.timberDark, P.timber, 0x3f342c];

function facade(k, T, W, H, o) { // timbered storey: wall plane at z=0
  const n = Math.max(2, Math.round(W / 1.65)), bw = W / n, tb = o.tb;
  for (let i = 0; i <= n; i++) k.box(.2, H, .13, tb, -W / 2 + bw * i, 0, .03); k.box(W + .15, .22, .17, tb, 0, 0, .04); k.box(W + .15, .2, .17, tb, 0, H - .2, .04);
  if (o.plain) { for (let i = 0; i < n; i++) if (T.R() < .55) windowAt(k, T, -W / 2 + bw * (i + .5), H * .34, bw * .46, H * .4, { lit: T.R() < .5, noLight: true }); return; }
  for (let i = 0; i < n; i++) { const x = -W / 2 + bw * (i + .5), r = T.R();
    if (n < 3 || i % 2 === (o.off || 0) || r < .2) windowAt(k, T, x, H * .3, Math.min(.92, bw * .52), H * .44, { lit: T.R() < o.lit, arch: o.arch, shut: r < .5 ? o.shut : 0 });
    else if (r < .55) { k.beam([x - bw * .42, .16, .05], [x + bw * .42, H - .2, .05], .15, .1, tb); if (r < .4) k.beam([x + bw * .42, .16, .05], [x - bw * .42, H - .2, .05], .15, .09, tb); }
    else { k.beam([x - bw * .42, .16, .05], [x, H - .2, .05], .14, .1, tb); k.beam([x + bw * .42, .16, .05], [x, H - .2, .05], .14, .1, tb); } }
}
// House with its front on +z, centred on the origin, base at y=0.
export function house(k, T, o) {
  T0 = T; const R = T.R, w = o.w, d = o.d, f = o.f ?? 2, h0 = o.h0 ?? 2.9, fh = o.fh ?? 2.5, jet = o.jet ?? .3, wall = S(mute(o.wall ?? WALLS[R() * WALLS.length | 0]), L.plaster, { v: .04 }), tb = S(o.trim ?? TRIM[R() * 3 | 0], L.wood), rf = S(o.roofc ?? ROOFS[R() * ROOFS.length | 0], L.slate, { v: .05 }), lit = o.lit ?? .6, det = !o.low, shut = [0x39443e, 0x54302a, 0x44392b, 0x323b3f][R() * 4 | 0];
  const base = o.base || (R() < .3 ? M.brick : R() < .6 ? M.stone : M.stoneD); k.occ = 1;
  k.push(0, 0, 0, 0, (R() - .5) * .03, (R() - .5) * (o.low ? .05 : .035));
  k.box(w, h0, d, base, 0, 0, 0, { nb: 1 }); k.box(w + .22, .42, d + .22, M.stoneD, 0, 0, 0, { nb: 1, tx: .985, tz: .985 });
  const sides = [[0, d / 2, w, 0], [w / 2, 0, d, Math.PI / 2], [0, -d / 2, w, Math.PI], [-w / 2, 0, d, -Math.PI / 2]];
  if (det) for (let s = 0; s < 4; s++) { const [x, z, W, a] = sides[s]; k.push(x, 0, z, a); if (s === 0) { if (!o.noDoor) { const dx = o.doorX ?? (R() - .5) * w * .4; door(k, T, dx, 1.15, 2.15, o.doorC ?? [P.plank, 0x6b3a2c, 0x46564c][R() * 3 | 0]); for (const q of [-1, 1]) { const X = dx + q * (w * .3); if (Math.abs(X) < w / 2 - .7 && !o.noWin) windowAt(k, T, X, 1, .95, 1.15, { lit: R() < lit + .15, arch: R() < .5 }); } } } else for (let i = 0; i < Math.round(W / 3); i++) if (R() < .6 && !(o.blind && o.blind.includes(s))) windowAt(k, T, -W / 2 + W * (i + .5) / Math.round(W / 3), 1.05, .8, 1, { lit: R() < lit, arch: true }); for (const q of [-1, 1]) for (let i = 0; i < 5; i++) k.box(i % 2 ? .5 : .32, h0 / 5 - .03, .1, M.stone, q * (W / 2 - (i % 2 ? .2 : .11)), i * h0 / 5, .01); k.pop(); }
  let y = h0, W = w, D = d; k.sideJet = [];
  for (let i = 0; i < f; i++) { const j = i ? jet * .7 : jet; W += j * 2; D += j * 2;
    if (det) { for (let q = 0; q < Math.round(W / 1.1); q++) k.box(.18, .22, D + .16, tb, -W / 2 + .3 + q * (W - .6) / (Math.round(W / 1.1) - 1), y - .2, 0); }
    k.box(W, fh, D, wall, 0, y, 0, { nb: 1 }); const sd = [[0, D / 2, W, 0], [W / 2, 0, D, Math.PI / 2], [0, -D / 2, W, Math.PI], [-W / 2, 0, D, -Math.PI / 2]];
    for (let s = 0; s < 4; s++) { if (o.low && s > 1) continue; const [x, z, q, a] = sd[s]; k.push(x, y, z, a); facade(k, T, q, fh, { tb, lit, off: (i + s) % 2, arch: R() < .3, shut, plain: o.low }); k.pop(); } y += fh; }
  const rh = o.rh ?? (3.2 + R() * 1.6), ax = o.axis ?? (R() < .5 ? 'x' : 'z'); k.push(0, y, 0, ax === 'x' ? 0 : Math.PI / 2); const RL = ax === 'x' ? W : D, RS = ax === 'x' ? D : W;
  gable(k, RL, RS, rh, { st: rf, wall, det, lit: true, over: .55, n: det ? 4 : 2, sag: .12 + R() * .28 });
  if (det && R() < .75) for (const q of [1, -1]) { if (R() < .35) continue; k.push((R() - .5) * RL * .4, rh * .2, q * RS * .3, q > 0 ? 0 : Math.PI); k.box(1.2, 1.25, 1.6, wall, 0, 0, -.2, { nb: 1 }); k.push(0, 0, .6); windowAt(k, T, 0, .25, .66, .78, { lit: R() < .75, noLight: true }); k.pop(); k.push(0, 1.2, -.2, Math.PI / 2); gable(k, 1.8, 1.2, 1, { st: rf, wall, over: .22, n: 1, sag: 0 }); k.pop(); k.pop(); }
  const cx = (R() < .5 ? 1 : -1) * RL * .3, cz = RS * .16 * (R() < .5 ? 1 : -1); k.box(.8, rh * .95 + 1.1, .8, M.brick, cx, .3, cz, { tx: .82, tz: .82 }); k.box(.92, .2, .92, M.stoneD, cx, rh * .95 + 1.35, cz); for (const q of [-.17, .17]) k.cyl(.13, .1, .42, 6, S(P.clay, L.carve), cx + q, rh * .95 + 1.5, cz); if (o.smoke ?? R() < .45) T.smoke(k, cx, rh * .95 + 2, cz, 1.1, 5); T.perches.push(k.world(cx + .3, rh * .95 + 1.6, cz));
  k.pop(); k.pop(); k.occ = 0; T.box(k, 0, 0, w + .2, d + .2, y + rh * .75); return { y, W, D };
}
// round corner turret with a witch-hat roof
export function turret(k, T, x, y, z, r, h, rh, c) { k.occ = 1; k.rings([[-1.4, .1], [-.7, r * .7], [0, r], [h, r], [h + .12, r * 1.12]], 10, S(0x6d6350, L.plaster), x, y, z); for (let i = 0; i < 10; i++) { const a = i / 10 * 6.283; if (i % 2 === 0) { k.push(x + Math.sin(a) * r * .955, y + h * .3, z + Math.cos(a) * r * .955, a); windowAt(k, T, 0, 0, r * .42, h * .48, { lit: T.R() < .8, arch: true, noLight: true }); k.pop(); } } k.rings([[0, r * 1.42], [rh * .16, r * 1.02], [rh * .5, r * .48], [rh, 0]], 10, S(c ?? P.slate, L.slate), x, y + h + .1, z); k.rings([[0, .08], [.2, .13], [.35, .05], [1, 0]], 5, M.gold, x, y + h + rh * .97, z); k.occ = 0; }
export { gable };
