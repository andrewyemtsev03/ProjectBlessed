// land.js: the lie of the land outside the west gate. Laid out by hand: a pilgrim road with clearings off it, closed in by dead wood.
// Only numbers live here, so the rules (who stands where) and the pictures (what is drawn) can never disagree.
export const GATE = [-43.6, 3.5], EDGE = -45.6; // the wall's outer face
export const ROAD = [[-30, 3.5], [-44, 3.5], [-53, 3.2], [-63, -.5], [-73, -4.6], [-84, -3.2], [-94, 1.6], [-104, 7.4], [-115, 9.6], [-128, 8.4], [-142, 7.4]];
// clearings: centre and radius
export const OPEN = [[-51, 3.5, 8.5], [-69, -20, 13], [-84, 19, 13], [-101, -17, 13.5], [-127, 8.5, 11], [-59, 13, 6.5]];
const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x)), ss = (a, b, x) => { x = clamp((x - a) / (b - a)); return x * x * (3 - 2 * x); };
const h2 = (x, y) => { const s = Math.sin(x * 127.1 + y * 311.7) * 43758.5453; return s - Math.floor(s); }, vn = (x, y) => { const i = Math.floor(x), j = Math.floor(y), f = x - i, g = y - j, u = f * f * (3 - 2 * f), v = g * g * (3 - 2 * g); return (h2(i, j) * (1 - u) + h2(i + 1, j) * u) * (1 - v) + (h2(i, j + 1) * (1 - u) + h2(i + 1, j + 1) * u) * v; };
// the road as a smooth line, sampled every half metre
const LINE = (() => { const P = ROAD, o = []; for (let i = 0; i < P.length - 1; i++) { const a = P[Math.max(0, i - 1)], b = P[i], c = P[i + 1], d = P[Math.min(P.length - 1, i + 2)], n = Math.ceil(Math.hypot(c[0] - b[0], c[1] - b[1]) * 2); for (let k = 0; k < n; k++) { const t = k / n, q = e => .5 * (2 * b[e] + (c[e] - a[e]) * t + (2 * a[e] - 5 * b[e] + 4 * c[e] - d[e]) * t * t + (3 * b[e] - a[e] - 3 * c[e] + d[e]) * t ** 3); o.push([q(0), q(1)]); } } o.push(P[P.length - 1]); return o; })();
const roadSlow = (x, z) => { let m = 1e9; for (const [a, b] of LINE) { const d = (a - x) ** 2 + (b - z) ** 2; if (d < m) m = d; } return Math.sqrt(m); };
// a grid of heights and distances, worked out once
export const GX = -168, GZ = -76, GW = 125, GH = 156; // metres, one sample each
const H = new Float32Array(GW * GH), RD = new Float32Array(GW * GH), OUT = new Float32Array(GW * GH);
for (let j = 0; j < GH; j++) for (let i = 0; i < GW; i++) {
  const x = GX + i, z = GZ + j, r = roadSlow(x, z); let o = r - 7.5; for (const [a, b, q] of OPEN) o = Math.min(o, Math.hypot(x - a, z - b) - q); if (x < -137) o = Math.max(o, -137 - x); const k = j * GW + i; RD[k] = r; OUT[k] = o;
  const near = 1 - ss(-60, -47, x), off = ss(2.2, 9, r); let h = ((vn(x * .085, z * .085) - .5) * 2.1 + (vn(x * .23 + 9, z * .23) - .5) * .55) * off;
  h += ss(-1, 17, o) * (4.6 + 3.4 * vn(x * .06 + 3, z * .06)) * (x < -139 ? 1 - ss(-139, -152, x) * (1 - ss(6, 16, r)) : 1);
  h -= 1.7 * (1 - ss(2.5, 9.5, Math.hypot(x + 85, z - 21))); // the bell broke the ground where it fell
  h = h * (1 - (1 - ss(8, 13, Math.hypot(x + 101, z + 18))) * .85) + 1.15 * (1 - ss(8, 13.5, Math.hypot(x + 101, z + 18))); // the chapel's mound
  H[k] = h * near;
}
const at = (A, x, z) => { const u = clamp(x - GX, 0, GW - 1.001), v = clamp(z - GZ, 0, GH - 1.001), i = u | 0, j = v | 0, f = u - i, g = v - j, k = j * GW + i; return (A[k] * (1 - f) + A[k + 1] * f) * (1 - g) + (A[k + GW] * (1 - f) + A[k + GW + 1] * f) * g; };
export const land = (x, z) => at(H, x, z), road = (x, z) => at(RD, x, z), beyond = (x, z) => at(OUT, x, z); // height; metres to the road; metres past the last clearing (below zero: you may stand here)
export const field = { H, RD, OUT };
export const isOut = x => x < EDGE;
// what stands where: name, x, z, turn, size, how deep it sinks, and what stops you
export const THINGS = [
  ['lamp', -49.2, 7.6, 2.2, 1, 0, .3], ['lamp', -66.2, -5.9, -.4, 1, 0, .3], ['lamp', -88.6, -5.4, .3, 1, 0, .3], ['lamp', -107.8, 12.6, 2.9, 1, 0, .3], ['lamp', -122.2, 4.2, .5, 1, 0, .3],
  ['wagon', -56.2, 9.6, .5, 1, .05, 1.5], ['mourner', -49.6, -2.6, 1.0, 1, .05, .75], ['gibbet', -61.4, 4.6, 2.5, 1, .1, .3], ['gibbet', -78.8, -10.2, -.5, 1.05, .1, .3], ['gibbet', -110.6, 3.6, .7, 1.1, .1, .3],
  ['shrine', -92.6, 7.4, 2.75, 1, .05, 1.25], ['bell', -85, 21, .7, 1.12, 1.5, 3.6, .30, .16], ['ruin', -103.4, -25, 0, 1, .2, 0], ['mourner', -69.6, -29.6, .1, 1.35, .1, .95], ['mourner', -96, -13.6, 2.6, 1, .1, .75], ['mourner', -106.6, -13.2, -2.4, 1, .1, .75],
  ['gate', -138.2, 8, Math.PI / 2, 1, .1, 0], ['saint', -146, -31, 1.02, 1.25, 1.5, 0],
];
// rows of names
export const GRAVES = (() => { const o = []; let n = 0; for (let r = 0; r < 5; r++) for (let c = 0; c < 6; c++) { n++; const x = -78.2 + c * 3.5 + (h2(n, 1) - .5) * .9, z = -27.4 + r * 3.7 + (h2(n, 2) - .5) * .8; if (h2(n, 3) < .16 || Math.hypot(x + 69.6, z + 29.6) < 2.4 || Math.hypot(x + 69, z + 19.4) < 2.6 || beyond(x, z) > -1) continue; o.push([x, z, (h2(n, 4) - .5) * .5, .85 + h2(n, 5) * .5, (h2(n, 6) - .5) * .22, (h2(n, 7) - .5) * .2]); } for (const [x, z] of [[-98, -9.4], [-104.6, -8.2], [-107.4, -19], [-94.6, -20.4]]) o.push([x, z, h2(x, z) * 2 - 1, 1, .1, -.12]); return o; })();
// the wood: thick where you cannot go, a few stragglers where you can
export const TREES = (() => { const o = [], taken = [...THINGS.map(t => [t[1], t[2], (t[6] || 2) + 2.6]), ...GRAVES.map(g => [g[0], g[1], 1.6])]; let s = 7; const R = () => { s = (s * 16807) % 2147483647; return s / 2147483647; }; const try1 = (x, z, gap) => { for (const [a, b, r] of taken) if (Math.hypot(x - a, z - b) < Math.max(r, gap)) return false; return true; };
  for (let k = 0; k < 9000 && o.length < 250; k++) { const x = GX + 6 + R() * (-49 - GX - 6), z = GZ + 5 + R() * (GH - 10), b = beyond(x, z), inn = b < 0; if (road(x, z) < 4.2 || (inn && (b < -3.2 || R() < .86)) || b > 34 || (x > -53 && Math.abs(z - 3.5) < 12)) continue; if (Math.hypot(x + 146, z + 31) < 13 || (x < -130 && road(x, z) < 9)) continue; const gap = inn ? 5 : b < 7 ? 2.7 : 4.2; if (!try1(x, z, gap)) continue; const kind = R() < .42 ? 0 : 1; taken.push([x, z, gap * .8]); o.push([kind, x, z, R() * 6.28, .72 + R() * .62 + (b > 8 ? .2 : 0), (R() - .5) * .16, (R() - .5) * .16, b]); } return o; })();
export const ROCKS = (() => { const o = []; let s = 41; const R = () => { s = (s * 16807) % 2147483647; return s / 2147483647; }; for (let k = 0; k < 5000 && o.length < 54; k++) { const x = GX + 20 + R() * (-49 - GX - 20), z = GZ + 20 + R() * (GH - 40), b = beyond(x, z); if (road(x, z) < 4.6 || b < -2.5 || b > 5 || (b < -.5 && R() < .7)) continue; let ok = true; for (const q of o) if (Math.hypot(q[0] - x, q[1] - z) < 4) ok = false; for (const t of TREES) if (Math.hypot(t[1] - x, t[2] - z) < 1.6) ok = false; for (const t of THINGS) if (Math.hypot(t[1] - x, t[2] - z) < (t[6] || 3) + 2) ok = false; if (ok) o.push([x, z, R() * 6.28, .55 + R() * .75]); } return o; })();
export const ZONES = [
  { n: 'The West Gate', d: 'They open it for anyone going out.', t: (x, z) => x < -40.5 && x > -53 && Math.abs(z - 3.5) < 9 },
  { n: 'The Pilgrim Road', d: 'Every name on it walked this way once.', t: (x, z) => x < -57 && x > -126 && road(x, z) < 6 },
  { n: 'Field of Names', d: 'The town buried its own out here when the Acre filled.', t: (x, z) => x < EDGE && Math.hypot(x + 69, z + 21) < 12 },
  { n: 'The Fallen Bell', d: 'It rang once on the way down. Some heard it, and stayed.', t: (x, z) => x < EDGE && Math.hypot(x + 84, z - 19.5) < 11.5 },
  { n: 'Chapel of No Roof', d: 'Something sleeps where the altar was. Walk softly.', t: (x, z) => x < EDGE && Math.hypot(x + 101, z + 18) < 11.5 },
  { n: 'The Drinking Saint', d: 'Rest here. The water is clean.', t: (x, z) => Math.hypot(x + 92.6, z - 6.4) < 3.6 },
  { n: 'The Toll Gate', d: 'Shut from the other side. Not today.', t: (x, z) => x < -127 && x > -142 && Math.abs(z - 8) < 9 },
];
