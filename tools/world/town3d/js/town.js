// town.js: where everything stands. +x is east, -z is north (the cathedral). Units are metres.
import * as THREE from 'three';
import { Kit, S, L, arch, circle, rng } from './kit.js';
import { PAL as P } from './style.js';
import { M, Town, ICON, lantern, streetLamp, bell, bellSign, spikeHalo, board, banner, candles, brazier, barrel, crate, pot, sack, basket, loaf, grave, deadTree, fence, awning, stall, skull, saint, pinnacle, windowAt, door, house, turret, gable } from './parts.js';

export const TERRACE = 3, BOUNDS = { x0: -44, x1: 44, z0: -52, z1: 36 };
const RAMP = { x0: 24.5, x1: 28.5, z0: -25, z1: -16 };
// walkable height at a point
export function heightAt(x, z) {
  if (x > -6.2 && x < 6.2 && z > -17 && z < -9) return TERRACE * (-9 - z) / 8;
  if (x > RAMP.x0 && x < RAMP.x1 && z > RAMP.z0 && z < RAMP.z1) return TERRACE * (RAMP.z1 - z) / (RAMP.z1 - RAMP.z0);
  if (z <= -17 && x > -14.2 && x < 30.2) return TERRACE;
  if (x > -3.6 && x < 3.6 && z > 16.4 && z < 25.6) return 1.15 * Math.sin((z - 16.4) / 9.2 * Math.PI);
  return 0;
}

export function buildTown() {
  const T = new Town(), R = T.R, k = new Kit(7), g = new Kit(8, 0);
  const cob = S(0x65665d, L.cobble, { wuv: true, v: 0 }), flag = S(0x958c75, L.flag, { wuv: true, v: 0 }), mud = S(0x6e5f45, L.earth, { wuv: true, v: 0 }), turf = S(0x56593f, L.earth, { wuv: true, v: 0 });
  const floor = (x0, x1, z0, z1, y, s) => { g.part(); g.poly([[x0, y, z1], [x1, y, z1], [x1, y, z0], [x0, y, z0]], s); };

  /* ---- ground ---- */
  floor(-44.4, 44.4, -17, 17.6, 0, cob); floor(-44.4, 44.4, 24.4, 36.4, 0, cob); floor(-44.4, -14, -57.8, -17, 0, cob); floor(30, 44.4, -57.8, -17, 0, cob);
  for (const [x0, x1, z0, z1] of [[-14, RAMP.x0, -57.8, -17], [RAMP.x1, 30, -57.8, -17], [RAMP.x0, RAMP.x1, -57.8, RAMP.z0]]) floor(x0, x1, z0, z1, TERRACE, flag);
  floor(17.2, 32, -16.4, -1.6, .02, mud); floor(12.6, RAMP.x0, -50, -19, TERRACE + .02, turf); floor(RAMP.x1, 30, -50, -19, TERRACE + .02, turf); floor(RAMP.x0, RAMP.x1, -50, RAMP.z0 - .6, TERRACE + .02, turf);
  floor(-44.4, 44.4, 17.6, 24.4, -1.25, S(0x2a3b39, L.water, { wuv: true, v: 0, us: .8 }));
  // the square: rings of flagstone round the bell, with a brass sun let into the floor
  const C = [0, 3]; const ringFloor = (r0, r1, n, y, s) => { g.part(); for (let i = 0; i < n; i++) { const a = i / n * 6.2832, b = (i + 1) / n * 6.2832, q = (r, t) => [C[0] + Math.sin(t) * r, y, C[1] + Math.cos(t) * r]; if (i % 1 === 0) g.part(); const j = .022; g.poly([q(r0 + j, a + j / r0), q(r1 - j, a + j / r1), q(r1 - j, b - j / r1), q(r0 + j, b - j / r0)], s); } };
  let rr = 3.4; [[1.1, 18], [1.5, 26], [.35, 48], [1.6, 34], [1.7, 42]].forEach(([w, n], i) => { ringFloor(rr, rr + w, n, .02, i === 2 ? S(0xa07a3a, L.metal, { v: .06 }) : S(i % 2 ? 0x77705f : 0x66614f, L.carve, { v: .2, us: .8 })); rr += w; });
  for (let i = 0; i < 16; i++) { const a = i / 16 * 6.2832, l = i % 2 ? 1.3 : 2.3, r0 = 6.45, q = (r, t) => [C[0] + Math.sin(t) * r, .035, C[1] + Math.cos(t) * r]; g.part(); g.poly([q(r0, a - .075), q(r0 + l, a), q(r0, a + .075)], S(0xa9813c, L.metal)); }
  const curb = (x0, z0, x1, z1) => { const n = Math.ceil(Math.hypot(x1 - x0, z1 - z0) / 1.1); for (let i = 0; i < n; i++) { const t = (i + .5) / n; k.box(x0 === x1 ? .36 : 1.04, .14 + R() * .05, x0 === x1 ? 1.04 : .36, M.stoneD, x0 + (x1 - x0) * t, 0, z0 + (z1 - z0) * t, { ry: (R() - .5) * .06 }); } };
  curb(-43, -.9, -16, -.9); curb(-43, 7.9, -16, 7.9); curb(32.4, -.9, 43, -.9); curb(16, 7.9, 43, 7.9); curb(-4, 26, -4, 35); curb(4, 26, 4, 35);

  /* ---- terrace, grand stair ---- */
  const wallF = (x0, x1) => { const w = x1 - x0; k.box(w, TERRACE + .02, .5, M.stoneC, (x0 + x1) / 2, 0, -17, { nb: 1 }); k.box(w + .2, .28, .85, M.stone, (x0 + x1) / 2, TERRACE - .04, -17); T.box(k, (x0 + x1) / 2, -17, w, .9, TERRACE + 1, { soft: 1 }); for (let x = x0 + .8; x < x1; x += 2.6) { k.box(.6, TERRACE - .2, .5, M.stoneD, x, 0, -16.65, { tz: .5 }); k.box(.42, .95, .42, M.carve, x, TERRACE + .2, -17); k.rings([[0, .3], [.4, 0]], 4, M.carve, x, TERRACE + 1.15, -17, { half: 1 }); } k.box(w, .16, .34, M.carve, (x0 + x1) / 2, TERRACE + .78, -17); };
  wallF(-14, -6.2); wallF(6.2, RAMP.x0); wallF(RAMP.x1, 30.4);
  for (let i = 0; i < 15; i++) { const y = i * .2; k.box(12.6, .2 + (i ? .02 : 0), .58, i % 2 ? M.stone : M.stoneP, 0, y, -9.27 - i * .533, { ry: (R() - .5) * .006 }); k.box(12.6, y || .02, .5, M.stoneD, 0, 0, -9.3 - i * .533); }
  for (const q of [-1, 1]) {
    for (let i = 0; i < 5; i++) { const z = -9.6 - i * 1.72, y = (i + .7) * .62; k.box(.95, y + .7, 1.74, M.stoneC, q * 6.55, 0, z); k.box(1.12, .18, 1.82, M.stone, q * 6.55, y + .7, z); if (i % 2 === 0) candles(k, T, q * 6.55, y + .88, z, 5, .34, i === 2); }
    T.box(k, q * 6.55, -13.1, 1, 8.4, 3, { soft: 1 }); k.push(q * 6.55, 0, -8.4); k.box(1.5, 1.7, 1.5, M.stone); k.box(1.75, .22, 1.75, M.carve, 0, 1.7, 0); k.push(0, 1.9, 0, 0, 0, 0, .62); saint(k, T, {}); k.pop(); T.box(k, 0, 0, 1.6, 1.6, 4, { soft: 1 }); candles(k, T, -q * .1, 0, 1.05, 7, .5); k.pop();
  }
  // yard ramp
  for (let i = 0; i < 15; i++) k.box(4, .2 + i * .2, .62, i % 2 ? M.stoneD : M.stoneC, 26.5, 0, -16.3 - i * .6); for (const x of [RAMP.x0 - .25, RAMP.x1 + .25]) { k.box(.5, TERRACE + .9, 9.4, M.stoneC, x, 0, -20.7); k.box(.7, .2, 9.5, M.stone, x, TERRACE + .9, -20.7); T.box(k, x, -20.7, .6, 9.2, 3, { soft: 1 }); }

  /* ---- the blessed bell: heart of the square ---- */
  k.push(C[0], 0, C[1]); k.rings([[0, 3.4], [.22, 3.4]], 8, M.stone, 0, 0, 0, { half: 1 }); k.rings([[0, 2.75], [.24, 2.75]], 8, M.stoneP, 0, .22, 0, { half: 1 }); k.rings([[0, 2.1], [.26, 2.1]], 8, M.stone, 0, .46, 0, { half: 1 });
  for (let i = 0; i < 4; i++) { const a = i / 4 * 6.2832 + .785, x = Math.sin(a) * 1.75, z = Math.cos(a) * 1.75; k.box(.62, .8, .62, M.stoneD, x, .7, z, { ry: a }); k.rings([[0, .27], [3, .2]], 6, M.carve, x, 1.5, z); k.tube([0, .25, .5, .75, 1].map(t => [x * (1 - t * t), 4.45 + Math.sin(t * 1.57) * 1.75, z * (1 - t * t)]), [.2, .19, .18, .17, .17], 4, M.carve); pinnacle(k, x, 4.4, z, 2, .5); }
  k.rings([[0, .4], [.3, .45], [.5, .2], [1.7, 0]], 8, M.carve, 0, 6, 0); spikeHalo(k, 1.65, 0, 4.15, 0, S(P.gold, L.metal, { e: .75 }), { rx: Math.PI / 2 }); k.cyl(.05, .05, .5, 5, M.iron, 0, 5.6, 0); bell(k, 0, 5.62, 0, 2.15); k.box(1.1, .5, 1.1, M.stoneD, 0, .7, 0, { tx: .8, tz: .8 }); candles(k, T, 0, 1.2, 0, 12, .42); for (const [x, z] of [[1.9, .3], [-1.7, .6], [.2, 2], [-.5, -1.9]]) candles(k, T, x, .7, z, 4, .25, false); T.glow(k, 0, 4.1, 0, 4.6, .3, 1); T.light(k, 0, 3.6, 0, 8, .5); T.disc(k, 0, 0, 3.05, 6); k.pop();
  for (const [x, z] of [[-6.6, -3.6], [-6.6, 9.6], [6.6, 9.6]]) brazier(k, T, x, 0, z, 1.1);

  /* ---- bakery and the pointing saint ---- */
  k.push(10.9, 0, -13.1); house(k, T, { w: 7.6, d: 6.8, f: 2, h0: 3.3, fh: 2.5, wall: 0xb08e5c, roofc: P.slateBrown, base: M.stone, axis: 'x', rh: 4.2, noDoor: true, noWin: true, lit: .85, smoke: false }); k.pop();
  k.push(8.9, 0, -8.6); // niche
  k.box(3.5, 1.15, 2.5, M.stone, 0, 0, 0); k.box(3.75, .22, 2.75, M.carve, 0, 1.15, 0); k.box(3.2, 5.6, .5, M.stoneD, 0, 1.3, -1.05); for (const q of [-1, 1]) { k.box(.46, 5.5, .46, M.carve, q * 1.62, 1.35, -.75); if (q < 0) { k.box(.42, 5.5, .42, M.carve, q * 1.62, 1.35, .85); k.box(.62, .3, .62, M.carve, q * 1.62, 1.35, .85); pinnacle(k, q * 1.62, 6.8, .85, 2.4, .5); } pinnacle(k, q * 1.62, 6.8, -.75, 2.6, .52); }
  { const A = arch(3.6, 3.1, 2.3, 6).map(([x, y]) => [x, y + 5]), B = arch(2.9, 2.5, 1.9, 6).map(([x, y]) => [x, y + 5]); k.frame(A, B, .4, M.carve, 0, 0, -1); k.slab(arch(3, 2.5, 2, 6), .1, M.stoneD, 0, 5, -1.1); pinnacle(k, 0, 7.6, -.8, 1.7, .4); }
  k.push(-.55, 1.36, .15, Math.PI / 2 - .16); saint(k, T, { lean: .95, point: true, halo: 1.12, haloRy: -1.2 }); k.pop(); T.box(k, 0, 0, 3.6, 2.6, 3, { soft: 1 }); T.light(k, 0, 3.9, 1.3, 5, .5); T.glow(k, .55, 5.6, .1, 3, .2, 1); k.pop();
  k.push(14, 0, -8.55); // oven under its awning
  k.box(3.9, 1.25, 2.6, M.stoneD, 0, 0, -.2); k.box(4.1, .16, 2.8, M.stone, 0, 1.25, -.2); k.rings([[0, 1.72], [.6, 1.7], [1.25, 1.42], [1.7, .85], [1.92, .3]], 14, M.brick, 0, 1.4, -.45, { ez: .85 });
  { const A = arch(2.3, 1.62, 1.1, 6), B = arch(1.62, 1.26, .8, 6); k.frame(A, B, .75, M.brick, 0, 1.41, .42); k.slab(B, .03, S(0xff8a2a, L.plaster, { e: 1 }), 0, 1.41, .5, { nb: 1 }); k.slab(arch(1.2, .85, .55, 5), .03, M.glowHot, 0, 1.41, .54, { nb: 1 }); }
  for (const [x, s, h] of [[-.55, .42, 1], [-.3, .62, 1.05], [.02, .8, 1], [.3, .58, 1.1], [.55, .4, 1]]) T.flame(k, x, 1.4, .98 + s * .1, s, h); T.glow(k, 0, 2, 1.3, 3.6, .55); T.light(k, -.2, 2.1, 1.9, 10, 1.6); k.box(.95, 3.2, .95, M.brick, .9, 3, -.9, { tx: .85, tz: .85 }); T.smoke(k, .9, 6.6, -.9, 1.5, 7);
  k.push(0, 0, -.9); awning(k, 5.4, 2.55, 4.95, 4.1, 9); for (const q of [-1, 1]) { k.beam([q * 2.6, 0, 2.4], [q * 2.6, 4.2, 2.4], .17, .17, M.timber); k.beam([q * 2.6, 3.3, 2.4], [q * 2.6, 4.25, 1.4], .12, .12, M.timber); T.disc(k, q * 2.6, 2.4, .18, 3); } k.beam([-2.8, 4.06, 2.4], [2.8, 4.06, 2.4], .14, .16, M.timber); k.pop();
  T.box(k, 0, -.2, 4, 2.8, 3, { soft: 1 }); k.push(.6, 0, 2.05); k.box(2.5, .1, .85, M.plank, 0, .88, 0); for (const x of [-1.1, 1.1]) for (const z of [-.32, .32]) k.box(.12, .9, .12, M.timber, x, 0, z); for (let i = 0; i < 4; i++) loaf(k, -.8 + i * .52, .98, (i % 2) * .2 - .1, .95, i * .8); k.beam([-1.5, 1.02, .2], [-2.7, .96, .75], .07, .07, M.timber); T.box(k, 0, 0, 2.6, .9, 1); k.pop();
  sack(k, -1.9, 0, 1.75, 1.05, true); sack(k, -2.45, 0, 2.3, .9); basket(k, T, 2.55, 0, 1.6, 1, 6); basket(k, T, 2.5, 0, 2.75, .8, 5); T.disc(k, -2.1, 2, .6); T.disc(k, 2.5, 2.1, .75); k.pop();
  k.push(7.2, 4.6, -9.6, -Math.PI / 2 + .5); board(k, 0, 0, 0, 0, ICON.pretzel); k.pop();

  /* ---- the candlemaker, west of the stair ---- */
  k.push(-10.9, 0, -12.9); house(k, T, { w: 7, d: 7, f: 3, h0: 3, fh: 2.35, wall: 0x8d9486, roofc: P.slate, base: M.stoneD, axis: 'z', rh: 5, lit: .7, doorX: -.6 }); turret(k, T, 3.7, 5.2, 3.7, 1.25, 3.4, 4.4, P.slate); board(k, -2.6, 4, 3.6, -Math.PI / 2, ICON.candle); k.pop(); candles(k, T, -9.2, 0, -8.3, 8, .6); candles(k, T, -13.5, 0, -8.5, 6, .5, false);

  /* ---- west street ---- */
  const row = [[-20, 7.4, 'x', 2, 0xc0a473, P.slateBrown], [-27.8, 6.6, 'z', 3, 0xa57a56, P.slate], [-35.2, 7, 'z', 2, 0x857660, P.oxblood]];
  row.forEach(([x, w, axis, f, wall, roofc], i) => { k.push(x, 0, -5.4 - i * .25, (i - 1) * .025); house(k, T, { w, d: 7.6, axis, f, wall, roofc, lit: .65 }); if (i === 0) { board(k, 2.4, 3.9, 3.9, -Math.PI / 2, ICON.mug); bellSign(k, T, 3.8, 5.2, 4.3, -Math.PI / 2 + .3); } if (i === 1) banner(k, -1.9, 5.4, 4.5, 1, 2.5, P.red); if (i === 2) board(k, -2.4, 4, 3.9, -Math.PI / 2, ICON.star); k.pop(); });
  for (const [x, w, axis, f, c] of [[-20.2, 7.4, 'z', 1, 0xb08e5c], [-28.2, 7, 'x', 2, 0x8d9486], [-36.2, 7.4, 'z', 1, 0xc0a473]]) { k.push(x, 0, 12.2, Math.PI + (R() - .5) * .06); house(k, T, { w, d: 6.6, axis, f, wall: c, rh: 3.4, h0: 2.8 }); k.pop(); }
  /* ---- east street ---- */
  k.push(37.6, 0, -5.6, -.03); house(k, T, { w: 8.4, d: 7.6, axis: 'x', f: 2, wall: 0xb9a98a, roofc: P.oxblood, rh: 4.6 }); turret(k, T, -4.4, 4.6, 4, 1.2, 3, 4.6, P.oxblood); board(k, 1.6, 4, 4, -Math.PI / 2, ICON.flask); k.pop();
  for (const [x, w, axis, f, c] of [[20.4, 7, 'x', 1, 0xa57a56], [28.4, 7.4, 'z', 2, 0xc0a473], [36.8, 7.4, 'x', 1, 0x857660]]) { k.push(x, 0, 12.2, Math.PI + (R() - .5) * .06); house(k, T, { w, d: 6.6, axis, f, wall: c, rh: 3.4, h0: 2.8 }); k.pop(); }
  for (const [x, z, a] of [[-24, 7.2, 1.57], [-32, -.4, -1.57], [-40.4, 7.2, 1.57], [-16.4, 7.4, .8], [24, 7.2, 1.57], [33, -.4, -1.57], [40.6, 7.2, 1.57], [16.4, 7.4, 2.3], [-4.6, 27, 0], [4.6, 32.4, 3.14]]) streetLamp(k, T, x, 0, z, a);

  /* ---- smithy and training yard ---- */
  k.push(20.6, 0, -13); for (const [x, z] of [[-2.9, -2.4], [2.9, -2.4], [-2.9, 2.6], [2.9, 2.6]]) { k.box(.32, 3.3, .32, M.timber, x, 0, z); T.disc(k, x, z, .25, 3); } k.occ = 1; k.push(0, 3.3, .1); gable(k, 6, 5.4, 2.8, { st: S(P.slateBrown, L.slate), wall: M.plank, det: false, over: .6, n: 4, sag: .3 }); k.pop(); k.occ = 0;
  k.box(2.4, 1.1, 1.8, M.brick, -1.3, 0, -1.6); k.box(2.6, .15, 2, M.stoneD, -1.3, 1.1, -1.6); k.box(1.6, 4.6, 1, M.brick, -1.3, 1.2, -2.3, { tx: .55, tz: .7 }); k.box(1.4, .3, .9, M.glow, -1.3, 1.22, -1.3); T.flame(k, -1.5, 1.45, -1.2, .4, 1.1); T.flame(k, -1, 1.45, -1.3, .32, 1); T.light(k, -1.3, 1.9, -.4, 9, 1.35); T.glow(k, -1.3, 1.7, -1, 2.8, .5); T.smoke(k, -1.3, 6, -2.3, 1.4, 6); T.box(k, -1.3, -1.7, 2.5, 1.9, 2);
  k.box(.75, .62, .75, M.timber, .9, 0, .2); k.slab([[-.3, 0], [.3, 0], [.2, .16], [.24, .26], [.62, .34], [.62, .48], [-.4, .48], [-.7, .38], [-.24, .26], [-.2, .16]], .34, M.iron, .9, .62, .03); T.disc(k, .9, .2, .55); for (let i = 0; i < 5; i++) { k.push(1.2 + i * .32, 0, -2.2, 0, -.12); k.box(.07, 1.7 + (i % 2) * .3, .03, S(0x9aa39c, L.metal), 0, .25, 0, { tx: .5 }); k.box(.34, .07, .08, M.gold, 0, .55, 0); k.pop(); } k.box(1.9, .12, .12, M.timber, 1.9, 1.15, -2.3); k.box(1.9, .25, .4, M.timber, 1.9, 0, -2.2); T.box(k, 1.9, -2.2, 1.9, .5, 1.5); board(k, 2.9, 3.1, 2.75, -Math.PI / 2, ICON.anvil); barrel(k, 0); k.pop();
  k.push(24.2, 0, -1.5); const rail = (a, b) => { for (let x = a; x <= b + .01; x += (b - a) / Math.round((b - a) / 1.6)) k.box(.16, 1.15, .16, M.timber, x, 0, 0); for (const y of [.45, .95]) k.beam([a, y, .06], [b, y + .04, .06], .08, .15, M.plank); T.box(k, (a + b) / 2, 0, b - a, .3, 1.1); }; rail(-7, -2.2); rail(2.2, 7.6); k.pop();
  for (const x of [22, 26.4]) { k.cyl(.12, .1, 3.4, 6, M.timber, x, 0, -1.5); banner(k, x, 3.3, -1.38, .8, 1.7, P.red, 0); lantern(k, T, x, 3.95, -1.5, .9, { r: 8 }); T.disc(k, x, -1.5, .2, 3); } k.box(4.9, .2, .2, M.timber, 24.2, 3.5, -1.5);
  T.dummies.push([22.4, -6.4], [25.4, -8.6], [28.6, -6.2], [29.6, -10.6], [25.2, -12.4]); brazier(k, T, 31, 0, -3.4, .95); brazier(k, T, 23.9, 0, -15.2, .85);
  for (let i = 0; i < 9; i++) k.box(.13, 2.2 + R() * .3, .5, M.plank, 32.1, 0, -15.6 + i * 1.65 - .4, { rx: (R() - .5) * .05 }); for (let i = 0; i < 27; i++) k.box(.11, 2 + R() * .4, .46, M.plank, 32.15, 0, -15.9 + i * .54, { rz: (R() - .5) * .06 }); T.box(k, 32.2, -8.8, .4, 14.6, 2);
  T.box(k, 17, -9.5, 1, 14.5, 3, { soft: 1 }); for (let i = 0; i < 24; i++) k.box(.11, 2.2 + R() * .4, .5, M.plank, 17.1, 0, -15.8 + i * .56, { rz: (R() - .5) * .06 });
  k.push(30.2, 0, -14.6); for (let i = 0; i < 3; i++) for (let j = 0; j < 3 - i; j++) k.box(1.3, .62, .8, M.straw, (j - (2 - i) / 2) * 1.32, i * .62, 0, { ry: (R() - .5) * .12 }); T.box(k, 0, 0, 3.6, 1, 1.6); k.pop();

  /* ---- market and quay ---- */
  stall(k, T, -11.6, 0, 11.6, .5, 1); stall(k, T, 11.6, 0, 11.8, -.45, 0); stall(k, T, -12.6, 0, 1.4, Math.PI / 2, 2); deadTree(k, T, 13.2, 0, 4.4, 1.15, 5); deadTree(k, T, -13, 0, -4.6, 1.2, 12); for (const [x, z] of [[13.2, 4.4], [-13, -4.6]]) k.rings([[0, 1.05], [.4, 1.05]], 8, M.stoneD, x, 0, z, { top: turf });
  k.push(12.6, 0, 1); k.push(0, 0, 0, .7); cart(k, T); k.pop(); k.pop();
  const canal = z => { for (let x = -46; x < 46; x += 2.3) { k.box(2.32, 1.5, .6, x % 2 > 0 ? M.stoneC : M.stoneD, x + 1.15, -1.45, z, {}); } }; canal(17.4); canal(24.6);
  const parapet = (x0, x1, z) => { k.box(x1 - x0, .62, .42, M.stoneD, (x0 + x1) / 2, 0, z); k.box(x1 - x0 + .1, .14, .62, M.stone, (x0 + x1) / 2, .62, z); for (let x = x0 + .4; x <= x1; x += 3.4) { k.box(.6, .98, .6, M.stone, x, 0, z); k.rings([[0, .42], [.26, .18], [.4, 0]], 4, M.carve, x, .98, z, { half: 1 }); } T.box(k, (x0 + x1) / 2, z, x1 - x0, .7, 1, { soft: 1 }); };
  parapet(-16, -4.1, 17.1); parapet(4.1, 16, 17.1); parapet(-44, -4.1, 24.9); parapet(4.1, 44, 24.9);
  // bridge
  { const n = 12, y = z => 1.15 * Math.sin((z - 16.4) / 9.2 * Math.PI); for (let i = 0; i < n; i++) { const a = 16.4 + 9.2 * i / n, b = 16.4 + 9.2 * (i + 1) / n; k.part(); k.poly([[-3.7, y(b), b], [3.7, y(b), b], [3.7, y(a), a], [-3.7, y(a), a]], i % 2 ? M.stone : M.stoneP); for (const q of [-1, 1]) { k.box(.42, .95, (b - a) * 1.02, M.stoneC, q * 3.85, (y(a) + y(b)) / 2 - .1, (a + b) / 2); k.box(.6, .14, (b - a) * 1.04, M.stone, q * 3.85, (y(a) + y(b)) / 2 + .85, (a + b) / 2); if (i > 1 && i < 10) { const u = Math.sin((i - .5) / 9 * Math.PI) * 1.5 - 1.3; k.poly((p => q > 0 ? p : p.reverse())([[q * 3.9, u, b], [q * 3.9, u, a], [q * 3.9, y(a), a], [q * 3.9, y(b), b]]), M.stoneC); } } } for (const q of [-1, 1]) { T.box(k, q * 3.95, 21, .5, 9.4, 1.5, { soft: 1 }); for (const z of [16.6, 25.4]) { k.box(.95, 1.6, .95, M.stone, q * 3.95, 0, z); k.box(1.1, .2, 1.1, M.carve, q * 3.95, 1.6, z); k.cyl(.05, .05, .9, 5, M.iron, q * 3.95, 1.8, z); lantern(k, T, q * 3.95, 3.45, z, 1, { r: 9 }); k.torus(.38, .035, 14, 4, M.gold, q * 3.95, 2.95, z); } } }
  for (const [x0, x1] of [[-60, -3.9], [3.9, 60]]) T.box(k, (x0 + x1) / 2, 21, x1 - x0, 7, 1, { soft: 1 });
  k.push(9.4, -1.3, 20.4, 1.35, 0, .04); k.slab([[-2, .1], [-1.5, 0], [1.4, 0], [2.3, .45], [2, .62], [-1.9, .55]], 1.15, M.plank, 0, 0, -.57); k.box(3, .08, .9, M.timberD, 0, .5, 0); k.beam([-.6, .6, 0], [-.6, 2, 0], .07, .07, M.timber); lantern(k, T, -.6, 2.05, 0, .8, { r: 7, i: .8 }); k.pop();

  /* ---- south bank ---- */
  for (const [x, w, axis, f] of [[-9.2, 7.4, 'x', 1], [-17.4, 7, 'z', 2], [-25.6, 7.4, 'x', 1], [-34, 7.4, 'z', 2], [9.2, 7.4, 'z', 1], [17.6, 7.2, 'x', 2], [26, 7.2, 'z', 1], [34.4, 7.6, 'x', 2]]) { k.push(x, 0, 30.6, Math.PI + (R() - .5) * .08); house(k, T, { w, d: 6.8, axis, f, rh: 3.6, h0: 2.8 }); k.pop(); }
  T.box(k, -24.5, 26.3, 41, 1.4, 1, { soft: 1 }); T.box(k, 24.5, 26.3, 41, 1.4, 1, { soft: 1 });

  /* ---- gates and walls ---- */
  const wall = (x0, z0, x1, z1) => { const w = Math.hypot(x1 - x0, z1 - z0); k.push((x0 + x1) / 2, 0, (z0 + z1) / 2, Math.atan2(-(z1 - z0), x1 - x0)); k.occ = 1; k.box(w, 5.4, 1.5, M.stoneC, 0, 0, 0, { nb: 1 }); k.box(w, .3, 1.9, M.stoneD, 0, 5.2, 0); for (let x = -w / 2 + .5; x < w / 2; x += 1.7) k.box(.95, .85, .45, M.stoneC, x, 5.5, .62); k.occ = 0; T.box(k, 0, 0, w, 1.6, 6); k.pop(); };
  const gate = (x, z, ry, c) => { k.push(x, 0, z, ry); k.occ = 1; for (const q of [-1, 1]) { k.rings([[0, 2.2], [.5, 2], [7.6, 1.8], [7.8, 2.15], [8.6, 2.15]], 10, M.stoneC, q * 4.3, 0, 0); k.rings([[0, 2.6], [.7, 1.8], [2.4, .8], [5, 0]], 10, S(P.slate, L.slate), q * 4.3, 8.6, 0); k.rings([[0, .08], [.3, .14], [1.2, 0]], 5, M.gold, q * 4.3, 13.4, 0); for (const a of [-.5, .5]) { k.push(q * 4.3 + Math.sin(a) * 1.86, 4.6, Math.cos(a) * 1.86, a); windowAt(k, T, 0, 0, .5, 1.3, { lit: true, arch: true, noLight: true, frame: M.stoneD }); k.pop(); } }
    k.box(5.6, 3, 2.6, M.stoneC, 0, 4.4, 0); for (const q of [1, -1]) { k.push(0, 0, q * 1.2, q > 0 ? 0 : Math.PI); k.frame(arch(6.2, 5.6, 3.2, 6), arch(4.6, 4.6, 2.6, 6), .35, M.carve); k.pop(); } for (let i = 0; i < 4; i++) k.box(.8, .8, .5, M.stoneC, -2.1 + i * 1.4, 7.4, 1); k.occ = 0;
    for (let i = 0; i < 8; i++) k.box(.13, .9, .13, M.iron, -2.1 + i * .6, 3.75, .3); for (let i = 0; i < 7; i++) k.box(4.6, .08, .1, M.iron, 0, 3.8 + i * .13, .36); for (let i = 0; i < 8; i++) k.rings([[-.3, 0], [0, .1]], 4, M.iron, -2.1 + i * .6, 3.77, .3); // the gates stand open: only the teeth of the portcullis show
    k.beam([-2.6, 5.2, .75], [2.6, 5.2, .75], .34, .26, M.timber); k.push(0, 5.2, .92); spikeHalo(k, .45, 0, 0, 0, M.goldGlow); k.pop(); banner(k, -4.3, 4.3, 2.05, 1.1, 2.6, c); banner(k, 4.3, 4.3, 2.05, 1.1, 2.6, c);
    for (const q of [-1, 1]) brazier(k, T, q * 2.7, 0, 2.5, .95); T.box(k, -4.3, 0, 4, 4, 8); T.box(k, 4.3, 0, 4, 4, 8); T.box(k, 0, 0, 5, 1.6, 7); k.pop(); };
  gate(-43.6, 3.5, Math.PI / 2, P.red); gate(43.6, 3.5, -Math.PI / 2, P.red); gate(0, 35.4, Math.PI, P.red);
  wall(-43.6, 9.6, -43.6, 17.4); wall(-43.6, 25, -43.6, 36); wall(-43.6, -10, -43.6, -2.6); wall(43.6, 9.6, 43.6, 17.4); wall(43.6, 25, 43.6, 36); wall(43.6, -10, 43.6, -2.6); wall(-43.6, 35.4, -6.2, 35.4); wall(6.2, 35.4, 43.6, 35.4);

  const kc = new Kit(55), f0 = T.fx.length; cathedral(kc, T); const holy = T.fx.splice(f0); graveyard(k, T);

  /* ---- roofs beyond: the rest of the city, not walkable ---- */
  for (let x = -40; x < -16; x += 7.8) for (let z = -16.5; z > -56; z -= 8.4) { k.push(x + (R() - .5) * 1.6, 0, z + (R() - .5) * 1.6, (R() * 4 | 0) * Math.PI / 2 + (R() - .5) * .3); house(k, T, { w: 5.6 + R() * 1.6, d: 5.6 + R() * 1.4, f: 1 + (R() * 3 | 0), low: true, rh: 3.4 + R() * 2 }); k.pop(); }
  for (const x of [34.6, 41.6]) for (let z = -15.5; z > -56; z -= 8.2) { k.push(x + (R() - .5), 0, z + (R() - .5), (R() * 4 | 0) * Math.PI / 2 + (R() - .5) * .24); house(k, T, { w: 5.4 + R() * 1.2, d: 5.6 + R(), f: 1 + (R() * 3 | 0), low: true, rh: 3.2 + R() * 2 }); k.pop(); }
  for (let i = 0; i < 26; i++) { const a = R() * 1; const x = R() < .5 ? -50 - R() * 18 : 50 + R() * 18, z = -10 + R() * 56; if (x > -48 && x < 48) continue; R(); } for (let i = 0; i < 16; i++) { R(); R(); R(); }
  T.box(k, -30.5, -36, 32.4, 52.6, 12); T.box(k, 38.4, -36, 15.6, 52.6, 12);

  /* ---- breakables ---- */
  const put = (t, ...a) => a.forEach(([x, z, y = 0, s = 1]) => T.breaks.push({ t, x, z, y, s, ry: R() * 6 }));
  put('barrel', [15.6, -6.1], [16.4, -6.9], [-15.4, -7.4], [-16.2, -.2], [-24.6, -.5], [-23.6, -.7], [-39.4, -.6], [18.4, 7.3], [31.4, 7.2], [38.6, -.5], [5.4, 27.4], [-5.4, 33.6], [20.4, -9.2], [18.2, -8.4], [-8.6, 15.8], [15, 14.8]);
  put('crate', [-14.4, 8.7], [-14.9, 9.7, 0, .85], [-31, 7.2], [-30, 7.3, 0, .9], [30.4, 7.3, 0, .9], [14.6, 15.7], [13.6, 15.9, 0, .8], [-38.4, 7.2], [36, 7.3], [5.3, 28.4, 0, .9], [18.3, -4.4], [-7.6, 16.1, 0, .9]);
  put('pot', [-7.9, -7.6], [-7.2, -7.1, 0, .8], [-9.6, 13.4], [9.8, 13.6], [16.1, -5.3, 0, .8], [-33.8, -.7], [-5.3, 26.8], [40, -.6], [-3.2, -26.2, 3], [3.2, -26.2, 3], [3.9, -26.7, 3, .8], [-9.6, -18.6, 3], [11, -18.4, 3]);

  /* ---- places ---- */
  T.zones = [
    { n: 'Bell Square', d: 'Every soul wakes here. Every soul comes back.', t: (x, z) => Math.abs(x) < 15 && z > -8.6 && z < 16.5 },
    { n: 'The Saint’s Oven', d: 'His finger lights the fire. The bread costs nothing. Everything else does.', t: (x, z) => x > 8 && x < 17 && z > -7.5 && z < -4.2 },
    { n: 'Straw Yard', d: 'They never hit back. Practise while that is true.', t: (x, z) => x > 17.4 && x < 32 && z > -16 && z < -1.6 },
    { n: 'Lantern Row', d: 'Doors shut early on this side of town.', t: (x, z) => x < -17 && x > -37 && z > -1 && z < 8 },
    { n: 'Physic Street', d: 'Tinctures, tonics, last requests.', t: (x, z) => x > 17 && x < 37 && z > -1.4 && z < 8 },
    { n: 'Cathedral Steps', d: 'The halo has hung there since before the spire did.', t: (x, z) => z < -17.4 && z > -27 && x > -13 && x < 11.5 },
    { n: 'The Last Door', d: 'Sealed. It wants keys from the edges of the world.', t: (x, z) => z < -24.6 && Math.abs(x) < 3 },
    { n: 'Saint’s Acre', d: 'Room for one more. There always is.', t: (x, z) => x > 12.6 && x < 30 && z < -18 },
    { n: 'Black Canal', d: 'Nothing that falls in is ever asked for.', t: (x, z) => Math.abs(x) < 4 && z > 17.5 && z < 24.5 },
    { n: 'West Gate', d: 'Barred. The wilds are not ready for you yet.', t: (x, z) => x < -38 }, { n: 'East Gate', d: 'Barred. The wilds are not ready for you yet.', t: (x, z) => x > 38 }, { n: 'South Gate', d: 'Barred. The wilds are not ready for you yet.', t: (x, z) => z > 29 },
  ];
  // the wall closes round the whole town, with a postern behind the cathedral. Kept last, so the dice above fall as they did when the town was painted
  wall(-43.6, -57, -43.6, -10); wall(43.6, -57, 43.6, -10); wall(-43.6, -57, 16.4, -57); wall(27.6, -57, 43.6, -57); k.push(0, 3, 0); gate(22, -57, Math.PI, P.red); k.pop(); for (const [x, z] of [[-43.6, -57], [43.6, -57], [-43.6, 35.4], [43.6, 35.4]]) { k.occ = 1; k.rings([[0, 2.9], [.6, 2.6], [8.4, 2.4], [8.7, 2.8], [9.6, 2.8]], 12, M.stoneC, x, 0, z); k.rings([[0, 3.3], [1, 2.3], [3.4, 1], [6.4, 0]], 12, S(P.slate, L.slate), x, 9.6, z); k.occ = 0; T.disc(k, x, z, 2.6, 9); }
  return { T, solid: k.geometry(), ground: g.geometry(), church: kc.geometry(), holy, stage: titleStage() };
}

function cart(k, T) { k.box(2.6, .14, 1.4, M.plank, 0, .85, 0, { rz: -.05 }); for (const z of [-.68, .68]) k.box(2.6, .4, .08, M.plank, 0, .95, z, { rz: -.05 }); for (const z of [-.8, .8]) { k.torus(.66, .07, 14, 4, M.timber, -.2, .66, z); for (let i = 0; i < 4; i++) { const a = i * .785; k.beam([-.2 - Math.cos(a) * .62, .66 - Math.sin(a) * .62, z], [-.2 + Math.cos(a) * .62, .66 + Math.sin(a) * .62, z], .06, .06, M.timber); } k.cyl(.12, .12, .16, 6, M.iron, -.2, .66, z - .08, { rx: Math.PI / 2 }); } for (const z of [-.5, .5]) k.beam([1.2, .85, z], [2.8, .2, z * .8], .09, .09, M.timber); for (let i = 0; i < 4; i++) sack(k, -.9 + i * .55, 1, (i % 2) * .4 - .2, .8); T.box(k, 0, 0, 3, 1.6, 1.2); }

function cathedral(k, T) {
  const st = M.stoneC, cv = M.carve, sl = S(0x3f4f4c, L.slate), gl = [0xff9a35, 0xffb650, 0xe8642a], R = T.R; k.push(0, TERRACE, -29); k.occ = 1;
  k.box(20.4, .7, 23, M.stoneD, 0, 0, -11.2, { tx: .99, tz: .99 });
  k.box(11, 15, 21, st, 0, 0, -11.5); k.push(0, 15, -11.5, Math.PI / 2); gable(k, 21, 11, 8, { st: sl, wall: st, det: false, over: .5, n: 3, sag: 0 }); k.pop();
  for (const q of [-1, 1]) { k.box(4, 7, 19, st, q * 7.4, 0, -12); k.part(); const a = q * 9.8, b = q * 5.4; const f = [[a, 6.9, -2.2], [a, 6.9, -21.8], [b, 10.2, -21.8], [b, 10.2, -2.2]]; k.poly(q > 0 ? f : f.reverse(), sl); for (const [z, r] of [[-2.2, 0], [-21.8, 1]]) { const t = [[q * 9.4, 6.9, z], [b, 10.1, z], [b, 6.9, z]]; k.poly((q > 0) !== !!r ? t : t.reverse(), st); }
    for (let i = 0; i < 5; i++) { const z = -4.2 - i * 4.2; k.box(1.7, 8.6, 1.1, st, q * 10, 0, z, { tx: .72 }); k.box(1.9, .24, 1.3, cv, q * 10, 4.4, z); pinnacle(k, q * 9.8, 8.5, z, 3.6, .85, cv); k.tube([0, .2, .4, .6, .8, 1].map(t => [q * (9.6 - 4.1 * t), 9.2 + 4.4 * Math.sin(t * 1.5), z]), .24, 4, cv); if (i < 4) { k.push(q * 9.42, 2, z - 2.1, q * Math.PI / 2); windowAt(k, T, 0, 0, 1.25, 3.6, { lit: true, arch: true, c: gl[i % 3], frame: cv, r: 6.5, i: .8 }); k.pop(); k.push(q * 5.52, 11, z - 2.1, q * Math.PI / 2); windowAt(k, T, 0, 0, 1.1, 2.8, { lit: true, arch: true, c: gl[(i + 1) % 3], frame: cv, noLight: true }); k.pop(); } } }
  // west-work: two towers, portal, rose
  for (const q of [-1, 1]) { const x = q * 7.3; k.box(5, 18, 5, st, x, 0, -1, { tx: .95, tz: .95 }); k.box(4, 6, 4, st, x, 18, -1); for (let i = 0; i < 4; i++) { k.push(x, 18.6, -1, i * Math.PI / 2); k.push(0, 0, 2.03); windowAt(k, T, 0, 0, 1.3, 4.4, { lit: true, arch: true, c: gl[1], frame: cv, noLight: true }); k.pop(); k.pop(); } for (const a of [-1, 1]) for (const b of [-1, 1]) pinnacle(k, x + a * 1.9, 23.6, -1 + b * 1.9, 4.6, .7, cv); for (const y of [5.4, 11, 17.6]) k.box(5.4, .36, 5.4, cv, x, y, -1); for (const a of [-1, 1]) for (const b of [-1, 1]) { k.box(.9, 17.5, .9, st, x + a * 2.35, 0, -1 + b * 2.35, { tx: .8, tz: .8 }); pinnacle(k, x + a * 2.2, 17.8, -1 + b * 2.2, 3.4, .75, cv); }
    for (const [y, h, w] of [[1.4, 3, 1.3], [6.6, 3.4, 1.2], [12.2, 4, 1.5]]) { k.push(x, y, 1.53); windowAt(k, T, 0, 0, w, h, { lit: true, arch: true, c: gl[(y | 0) % 3], frame: cv, r: 7, i: y < 3 ? .8 : .01 }); k.pop(); k.push(x + q * 2.53, y, -1, q * Math.PI / 2); windowAt(k, T, 0, 0, w, h, { lit: true, arch: true, c: gl[(y | 0) % 3], frame: cv, noLight: true }); k.pop(); }
    k.rings([[0, 2.6], [1, 2], [14, .15], [14.8, 0]], 8, sl, x, 24, -1, { half: 1, sm: false }); k.beam([x, 38, -1], [x, 40.4, -1], .1, .1, M.gold); }
  k.box(9.6, 15.5, 1.4, st, 0, 0, .2); for (const [y, h] of [[6.5, .32], [13.6, .3]]) k.box(9.8, h, 1.9, cv, 0, y, .2);
  for (let i = 0; i < 4; i++) { const s = 1 - i * .16, A = arch(6.6 * s, 7.4 * s ** .6, 4.4 * s, 7), s2 = s - .13, B = arch(6.6 * s2, 7.4 * s2 ** .6, 4.4 * s2, 7); k.frame(A, B, .5, i % 2 ? M.carveD : cv, 0, 0, 1.75 - i * .34 - .5); }
  k.slab(arch(3.2, 4.6, 2.2, 7), .1, S(0x5b3a2a, L.wood), 0, 0, .95); k.box(.1, 4.4, .08, M.iron, 0, 0, 1.06); for (const y of [.7, 2, 3.2]) k.box(2.9, .16, .07, M.iron, 0, y, 1.06);
  k.push(0, 2.25, 1.16); spikeHalo(k, .95, 0, 0, 0, S(P.gold, L.metal, { e: .9 })); k.slab(circle(.52, 16, .2), .08, S(P.gold, L.metal, { e: .9 })); k.torus(.62, .04, 20, 4, S(P.gold, L.metal, { e: .9 }), 0, 0, .03); T.glow(k, 0, 0, .3, 3.2, .45, 1); T.light(k, 0, 0, 1.6, 8, 1); k.pop();
  k.part(); k.poly([[-4.3, 6.8, 1.35], [4.3, 6.8, 1.35], [0, 11.4, 1.35]], st); k.beam([-4.5, 6.8, 1.4], [0, 11.7, 1.4], .4, .5, cv); k.beam([4.5, 6.8, 1.4], [0, 11.7, 1.4], .4, .5, cv); pinnacle(k, 0, 11.4, 1.4, 1.8, .5, cv);
  k.push(0, 11, .95); { const r = 2.35; k.slab(circle(r, 32), .06, S(0xff9a35, L.glass, { e: 1, us: 1.2 })); k.torus(r, .24, 28, 5, cv, 0, 0, .1); for (let i = 0; i < 12; i++) { const a = i / 12 * 6.283; k.beam([Math.cos(a) * .55, Math.sin(a) * .55, .12], [Math.cos(a) * r, Math.sin(a) * r, .12], .13, .12, cv); k.torus(.36, .06, 10, 4, cv, Math.cos(a + .26) * 1.78, Math.sin(a + .26) * 1.78, .12); } k.torus(.55, .1, 16, 4, cv, 0, 0, .12); T.glow(k, 0, 0, .5, 4.4, .3); } k.pop();
  k.push(0, 13.8, .2); k.part(); k.poly([[-4.9, 0, .7], [4.9, 0, .7], [0, 7.4, .7]], st); k.beam([-5, 0, .7], [0, 7.7, .7], .5, .5, cv); k.beam([5, 0, .7], [0, 7.7, .7], .5, .5, cv); pinnacle(k, 0, 7.2, .6, 2.6, .6, cv); k.pop();
 
  // crossing tower: a needle of stone with the great bell in its throat and the halo round it
  const tier = (y, w, h, ph, pw) => { k.box(w, h, w, st, 0, y, 0, { tx: .93, tz: .93 }); k.box(w * 1.06, .35, w * 1.06, cv, 0, y + h, 0); for (const a of [-1, 1]) for (const b of [-1, 1]) { k.box(w * .2, h * 1.02, w * .2, st, a * w * .48, y, b * w * .48, { tx: .8, tz: .8 }); pinnacle(k, a * w * .47, y + h, b * w * .47, ph, pw, cv); pinnacle(k, a * w * .47, y + h, 0, ph * .6, pw * .7, cv); pinnacle(k, 0, y + h, b * w * .47, ph * .6, pw * .7, cv); } for (let i = 0; i < 4; i++) { k.push(0, y + h * .14, 0, i * Math.PI / 2); for (const q of [-1, 1]) { k.push(q * w * .2, 0, w * .478); windowAt(k, T, 0, 0, w * .15, h * .66, { lit: true, arch: true, c: gl[i % 3], frame: cv, noLight: true }); k.pop(); } k.pop(); } };
  k.push(0, 13, -8); tier(0, 7.6, 9.5, 6, 1.1); tier(9.6, 6, 7.5, 5, .9);
  k.push(0, 17.2, 0); for (const a of [-1, 1]) for (const b of [-1, 1]) { k.box(1, 7.6, 1, st, a * 2.05, 0, b * 2.05); pinnacle(k, a * 2.3, 7.4, b * 2.3, 6.5, .85, cv); } k.box(5.2, .4, 5.2, cv, 0, 7.4, 0); for (let i = 0; i < 4; i++) { k.push(0, 0, 0, i * Math.PI / 2); k.frame(arch(3.4, 7.2, 2.8, 6), arch(2.6, 6.4, 2.4, 6), .6, cv, 0, 0, 2); k.pop(); }
  bell(k, 0, 6.8, 0, 2.7); k.box(3, .1, 3, M.glow, 0, 0, 0); T.glow(k, 0, 3.6, 0, 6.5, .75); k.rings([[0, 3], [1.4, 2.35], [6, 1.45], [13, .7], [21, .12], [22, 0]], 8, sl, 0, 7.7, 0, { half: 1, sm: false }); for (let i = 1; i < 11; i++) for (let j = 0; j < 4; j++) { const a = j * Math.PI / 2 + .785, r = 2.5 * (1 - i / 11.4) + .12; k.box(.3, .55, .3, cv, Math.sin(a) * r, 8.8 + i * 1.75, Math.cos(a) * r, { ry: a, tx: .2, tz: .2 }); }
  k.beam([0, 29, 0], [0, 32.4, 0], .13, .13, M.gold); k.box(1.1, .13, .13, M.gold, 0, 31.2, 0);
  const hg = S(0xe8ac4c, L.cloth, { e: 1, v: 0 }); k.push(0, 21.5, 0, 0, .42, .05); k.torus(9.4, .085, 72, 5, hg, 0, 0, 0, { rx: Math.PI / 2 }); k.torus(9.05, .03, 72, 4, hg, 0, 0, 0, { rx: Math.PI / 2 }); for (let i = 0; i < 20; i++) { const a = i / 20 * 6.283; T.glow(k, Math.cos(a) * 9.4, 0, Math.sin(a) * 9.4, 2.4, .13, 1); } k.pop(); k.pop(); k.pop();
  k.occ = 0; T.box(k, 0, -11, 21.5, 22.5, 26); T.box(k, -7.3, -1, 5.6, 5.6, 18); T.box(k, 7.3, -1, 5.6, 5.6, 18); T.box(k, 0, .4, 9.6, 1.8, 15);
  for (const q of [-1, 1]) { brazier(k, T, q * 4.6, 0, 4.2, 1.15); banner(k, q * 4.05, 6.2, 1.5, 1.1, 3.6, P.red); } k.pop();
  for (const [x, z, a] of [[-10.6, -19.4, .4], [10.4, -19.6, 2.6]]) streetLamp(k, T, x, TERRACE, z, a);
  T.box(k, -14.2, -30, .8, 27, 4, { soft: 1 }); for (let z = -17.6; z > -42; z -= 1.5) k.box(.4, 1, 1.35, M.stoneD, -14, TERRACE, z);
}

function graveyard(k, T) {
  const y = TERRACE, R = T.R; fence(k, T, [12.4, -18.2], [12.4, -24.4], y); fence(k, T, [12.4, -27.6], [12.4, -33], y); fence(k, T, [12.4, -18], [24, -18], y); fence(k, T, [29.8, -18], [29.8, -50], y); fence(k, T, [12, -50], [29.8, -50], y);
  for (const z of [-24.6, -27.4]) { k.box(.75, 2.7, .75, M.stoneD, 12.4, y, z); pinnacle(k, 12.4, y + 2.6, z, 1.6, .6); T.disc(k, 12.4, z, .5, 2); } lantern(k, T, 12.95, y + 2.55, -24.6, .85, { r: 7, i: .8 });
  let i = 0; for (let z = -20.6; z > -47; z -= 3.7) for (let x = 14.6; x < 29; x += 2.9) { if ((x > 23.2 && z > -27.5) || (z < -26 && z > -28.4) || (x > 18 && x < 26.5 && z < -38) || R() < .16) continue; grave(k, T, x + (R() - .5) * .7, y, z + (R() - .5) * .6, (R() * 4) | 0, (R() - .5) * .3); if (i++ % 5 === 0) candles(k, T, x + .6, y, z + .7, 4, .25); }
  // mausoleum
  k.push(22.3, y, -43.4); k.occ = 1; k.box(7, .4, 7, M.stoneD, 0, 0, 0); k.box(5.6, 4.6, 5.6, M.stone, 0, .4, 0); k.box(6.1, .35, 6.1, M.carve, 0, 5, 0); for (const a of [-1, 1]) for (const b of [-1, 1]) { k.box(.8, 5, .8, M.carve, a * 2.7, .4, b * 2.7); pinnacle(k, a * 2.7, 5.3, b * 2.7, 2.6, .7); } k.rings([[0, 3.9], [2, 1.9], [4.4, .3]], 4, S(P.slate, L.slate), 0, 5.35, 0, { half: 1 }); spikeHalo(k, .6, 0, 10.4, 0, M.goldGlow); k.beam([0, 9.6, 0], [0, 10, 0], .1, .1, M.gold); k.occ = 0;
  k.push(0, .4, 2.82); k.frame(arch(2.6, 3.7, 1.8, 6), arch(1.7, 3, 1.4, 6), .4, M.carve); k.slab(arch(1.75, 3.05, 1.4, 6), .05, M.dark, 0, 0, .03); for (let j = 0; j < 6; j++) k.box(.06, 2.7, .06, M.iron, -.7 + j * .28, 0, .16); k.pop(); for (const q of [-1, 1]) { k.push(q * 2.1, 0, 4.3, q * -.2, 0, 0, .5); k.box(1.9, 1.5, 1.9, M.stoneD); k.push(0, 1.5, 0); saint(k, T, {}); k.pop(); k.pop(); T.disc(k, q * 2.1, 4.3, .55); } candles(k, T, 0, .4, 3.7, 9, .8); T.box(k, 0, 0, 7, 7, 8); k.pop();
  deadTree(k, T, 28, y, -33, 1.5, 21); deadTree(k, T, 14.4, y, -36, 1.35, 23); deadTree(k, T, 16.2, y, -47.6, 1.6, 25);
}

// Everything the light and the player bump into, baked from the colliders.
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

// What only the title view sees: a near corner with its bell and lamp, and the hill city climbing to the spire.
function titleStage() {
  const k = new Kit(91), T = new Town(); T.R = rng(77); const R = T.R;
  k.push(2.5, 0, -5.6, .1); k.box(1.5, 11, 1.6, M.stoneD, -.5, 0, 0, { tx: .94 }); for (let i = 0; i < 9; i++) k.box(.5 + (i % 2) * .3, .62, .5, M.stone, .1 - (i % 2) * .12, i * 1.12, .62, { ry: (R() - .5) * .05 }); k.beam([.2, 0, .95], [.35, 9, .8], .22, .2, M.timberD); k.beam([.3, 6.1, .8], [1.6, 7.2, .8], .16, .16, M.timberD);
  bellSign(k, T, .25, 4.95, .75, .04); k.push(.25, 2.95, .8); k.beam([0, 0, 0], [.85, 0, 0], .05, .05, M.iron); k.tube([[0, -.6, 0], [.2, -.5, 0], [.5, -.12, 0], [.7, 0, 0]], .025, 4, M.iron); lantern(k, T, .72, -.02, 0, .8); k.pop(); k.pop();
  for (let j = 0; j < 7; j++) { const z = -36 - j * 9, y = 1.2 + j * 1.15, gap = -3.4 - j * 2.1; for (let x = -46; x < 30; x += 6.6) { const X = x + (R() - .5) * 2; if (Math.abs(X - gap) < 5.6 + j * .5) continue; k.push(X, y - 1 + (R() - .3) * 1.6, z + (R() - .5) * 3, (R() * 4 | 0) * Math.PI / 2 + (R() - .5) * .3); house(k, T, { w: 5 + R() * 1.6, d: 5.4 + R(), f: 1 + (R() * 1.7 | 0), low: true, rh: 3 + R() * 2, lit: .5, smoke: false }); k.pop(); } k.box(9.6, .5, 8.7, M.stoneD, gap, y - .5, z); for (let i = 0; i < 8; i++) k.box(8, .22, 1.1, M.stone, gap + .8, y - 1.75 + i * .22, z + 8.4 - i * 1.06); if (j % 2 === 0) streetLamp(k, T, gap + 3.6, y - .2, z + 2, 2.6); }
  return { geo: k.geometry(), fx: T.fx };
}
