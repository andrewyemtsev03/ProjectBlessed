// lay.js: the lie of the open world, laid out by hand. Only numbers: roads, water, clearings, landmarks, names.
// Both the 3D guide that gets painted and the maps the game walks on are made from this one file.
// +x is east, -z is north (the cathedral). On screen, west is up-left, north up-right, east down-right, south down-left.
export const PXU = 1024 / 15.5, KX = PXU * Math.SQRT1_2, KY = KX * Math.sin(.76), KH = PXU * Math.cos(.76);
// logical pixel of a point (the grid of the first painting); the inverse for level ground
export const px = (x, y, z) => [1792 + KX * (x - z - 17.6), 512 + 2.3 * KH + KY * (x + z - 3.8) - KH * y];
export const ground = (X, Y, y = 0) => { const a = (X - 1792) / KX + 17.6, b = (Y - 512 - 2.3 * KH + KH * y) / KY + 3.8; return [(a + b) / 2, (b - a) / 2]; };
// the sheet: 15 x 15 pictures of 1536 x 1024, stepping 1280 x 832
export const TW = 1536, TH = 1024, SX = 1280, SY = 832, NX = 15, NY = 15, OX = -8448, OY = -6144, WW = SX * (NX - 1) + TW, WH = SY * (NY - 1) + TH;
export const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x)), ss = (a, b, x) => { x = clamp((x - a) / (b - a)); return x * x * (3 - 2 * x); };
export const h2 = (x, y) => { const s = Math.sin(x * 127.1 + y * 311.7) * 43758.5453; return s - Math.floor(s); };
export const vn = (x, y) => { const i = Math.floor(x), j = Math.floor(y), f = x - i, g = y - j, u = f * f * (3 - 2 * f), v = g * g * (3 - 2 * g); return (h2(i, j) * (1 - u) + h2(i + 1, j) * u) * (1 - v) + (h2(i, j + 1) * (1 - u) + h2(i + 1, j + 1) * u) * v; };
export const WALL = { x0: -44.6, x1: 44.6, z0: -58, z1: 36.6 }, inTown = (x, z, m = 0) => x > WALL.x0 - m && x < WALL.x1 + m && z > WALL.z0 - m && z < WALL.z1 + m;
export const WATER = -1.25;

export const ROADS = [
  { n: 'west', w: 1.9, p: [[-40, 3.5], [-50, 3.2], [-60, 1], [-72, -4], [-90, -2], [-108, 4], [-126, 0], [-145, -4], [-163, -3]] },
  { n: 'northwest', w: 1.4, p: [[-88, -2], [-92, -25], [-86, -48], [-64, -66], [-38, -78], [-8, -78], [22, -74]] },
  { n: 'north', w: 1.8, p: [[22, -54], [22, -64], [22, -74], [24, -90], [15, -108], [15, -124]] },
  { n: 'northeast', w: 1.4, p: [[22, -74], [46, -72], [66, -60], [74, -38], [70, -14], [65, 1]] },
  { n: 'east', w: 1.9, p: [[40, 3.5], [54, 3], [66, 1], [86, -5], [106, -10], [126, -6], [146, -10], [162, -13]] },
  { n: 'southeast', w: 1.4, p: [[68, 1], [78, 8], [80, 14], [80, 30], [81, 40], [70, 56], [48, 60], [24, 54], [3, 49]] },
  { n: 'south', w: 1.9, p: [[0, 32], [0, 40], [2, 49], [-6, 62], [-14, 71]] },
  { n: 'southwest', w: 1.4, p: [[1, 49], [-20, 50], [-44, 48], [-62, 50], [-72, 43], [-75, 28], [-79, 12], [-74, -3]] },
  { n: 'limepath', w: 1.0, p: [[24, 54], [22, 66], [30, 78]] }, { n: 'weeping', w: 1.0, p: [[69, -58], [80, -62], [96, -57], [108, -42], [111, -26]] },
];
export const RIVER = [{ x: -175, z: 62, w: 7 }, { x: -140, z: 60, w: 7 }, { x: -112, z: 50, w: 7 }, { x: -92, z: 38, w: 6 }, { x: -76, z: 28, w: 5 }, { x: -60, z: 21.5, w: 4 }, { x: -44, z: 21, w: 3.4 }, { x: 44, z: 21, w: 3.4 }, { x: 62, z: 20.5, w: 3.8 }, { x: 80, z: 22, w: 4.2 }, { x: 100, z: 20, w: 4.6 }, { x: 122, z: 25, w: 5 }, { x: 145, z: 30, w: 5.5 }, { x: 185, z: 36, w: 6 }];
export const POOLS = [[-100, 62, 24], [-84, 56, 15], [-118, 60, 14]]; // the Still Mere
// walked surfaces that are not earth: middle line, half width, height at the ends and extra height in the middle
export const DECKS = [
  { k: 'stone', p: [[80, 13.5], [80, 30.5]], w: 2.1, y: .15, up: 1.2 }, { k: 'broken', p: [[-73.2, 41], [-78.2, 14.5]], w: 2.0, y: .2, up: 1.5 },
  { k: 'plank', p: [[-13.5, 70], [-22, 85], [-14, 100], [-20, 119], [-12, 135], [-12, 146]], w: 1.45, y: .4, up: 0 }, { k: 'plank', p: [[-22, 86], [-35, 97]], w: 1.25, y: .4, up: 0 }, { k: 'plank', p: [[-14.5, 101], [3, 108]], w: 1.25, y: .4, up: 0 }, { k: 'plank', p: [[-19.6, 118], [-28, 124]], w: 1.25, y: .4, up: 0 }, { k: 'plank', p: [[-97, 27], [-101, 45]], w: 1.2, y: .4, up: 0 },
];
// clearings you can wander in: x, z, radius
export const OPEN = [
  [-58, 0, 12], [-76, -20, 15], [-90, -8, 11], [-110, -19, 15], [-120, 13, 10.5], [-97, 8, 8], [-138, -12, 11], [-128, 0, 9], [-160, -3, 9],
  [-79, 8, 8], [-68, 47, 11], [-54, 52, 10], [-97, 24, 9], [-30, 51, 8],
  [-88, -48, 11], [-100, -44, 11], [-66, -66, 13], [-56, -80, 10], [-38, -78, 9], [-12, -78, 9],
  [22, -78, 19], [23, -98, 15], [15, -133, 21], [-2, -128, 13], [30, -142, 12], [-6, -110, 9],
  [46, -72, 10], [68, -80, 15], [72, -54, 11], [72, -28, 11], [62, 0, 12], [92, -22, 13], [111, -22, 13], [131, -17, 15], [150, -28, 13], [101, 5, 9], [148, -10, 9], [161, -13, 8], [87, 9, 8],
  [81, 39, 9], [72, 57, 15], [89, 54, 13], [55, 70, 14], [77, 76, 13], [38, 59, 11], [14, 74, 12], [31, 82, 11], [95, -57, 12], [108, -42, 9],
  [2, 49, 11], [-20, 52, 9], [-7, 63, 9], [-18, 86, 6.5], [-37, 101, 10], [7, 110, 10], [-20, 121, 7.5], [-31, 127, 11], [-12, 152, 11.5],
];
export const ISLES = OPEN.slice(-7).concat([[-46, 88, 7], [18, 94, 7], [-52, 118, 8], [22, 124, 9], [6, 134, 6], [-32, 152, 7]]);
const FENC = [-14, 112];
const spline = (P, step = .5) => { const o = []; for (let i = 0; i < P.length - 1; i++) { const a = P[Math.max(0, i - 1)], b = P[i], c = P[i + 1], d = P[Math.min(P.length - 1, i + 2)], n = Math.max(1, Math.ceil(Math.hypot(c[0] - b[0], c[1] - b[1]) / step)); for (let k = 0; k < n; k++) { const t = k / n, q = e => .5 * (2 * b[e] + (c[e] - a[e]) * t + (2 * a[e] - 5 * b[e] + 4 * c[e] - d[e]) * t * t + (3 * b[e] - a[e] - 3 * c[e] + d[e]) * t ** 3); o.push(P[0].map((_, e) => q(e))); } } o.push(P[P.length - 1]); return o; };
export const LINES = ROADS.map(r => ({ ...r, l: spline(r.p) })), RIV = spline(RIVER.map(r => [r.x, r.z, r.w]));
// quick look-ups on a half metre grid
export const G0X = -215, G0Z = -218, GN = 840; // 420 m
const grid = f => { const a = new Float32Array(GN * GN); for (let j = 0; j < GN; j++) for (let i = 0; i < GN; i++) a[j * GN + i] = f(G0X + i / 2, G0Z + j / 2); return a; };
const at = (A, x, z) => { const u = clamp((x - G0X) * 2, 0, GN - 1.001), v = clamp((z - G0Z) * 2, 0, GN - 1.001), i = u | 0, j = v | 0, f = u - i, g = v - j, k = j * GN + i; return (A[k] * (1 - f) + A[k + 1] * f) * (1 - g) + (A[k + GN] * (1 - f) + A[k + GN + 1] * f) * g; };
const stamp = (L, R, val) => { const a = new Float32Array(GN * GN).fill(R); for (const p of L) { const i0 = Math.max(0, (p[0] - R - G0X) * 2 | 0), i1 = Math.min(GN - 1, (p[0] + R - G0X) * 2 | 0), j0 = Math.max(0, (p[1] - R - G0Z) * 2 | 0), j1 = Math.min(GN - 1, (p[1] + R - G0Z) * 2 | 0); for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) { const d = Math.hypot(G0X + i / 2 - p[0], G0Z + j / 2 - p[1]) - (val ? p[2] : 0), k = j * GN + i; if (d < a[k]) a[k] = d; } } return a; };
const RD = stamp(LINES.flatMap(l => l.l), 14), RV = stamp(RIV.concat(POOLS.flatMap(([x, z, r]) => [[x, z, r]])), 32, 1);
export const road = (x, z) => at(RD, x, z), river = (x, z) => at(RV, x, z) + (vn(x * .22, z * .22) - .5) * 2.4 * ss(50, 70, Math.abs(x));
// metres outside the picture (negative: inside), measured on level ground
export const rim = (x, z) => { const [X, Y] = px(x, 0, z); return Math.max(OX + 330 - X, X - (OX + WW - 330), 0 * Y, (OY + 640 - Y) * 1.4, (Y - (OY + WH - 260)) * 1.4) / PXU || Math.max(OX + 330 - X, X - (OX + WW - 330), (OY + 640 - Y) * 1.4, (Y - (OY + WH - 260)) * 1.4) / PXU; };
// metres past the edge of where you may go
const BY = grid((x, z) => { let o = road(x, z) - 6.5; for (const [a, b, r] of OPEN) o = Math.min(o, Math.hypot(x - a, z - b) - r); o += (vn(x * .16 + 40, z * .16) - .5) * 3.2; const [X, Y] = px(x, 0, z); return Math.max(o, Math.max(OX + 900 - X, X - (OX + WW - 900), (OY + 900 - Y) * 1.4, (Y - (OY + WH - 560)) * 1.4) / PXU); });
export const beyond = (x, z) => at(BY, x, z);
const QUAR = [[15, -133, 21], [-2, -128, 13], [30, -142, 12]], qd = (x, z) => { let o = 99; for (const [a, b, r] of QUAR) o = Math.min(o, Math.hypot(x - a, z - b) - r); return o + (vn(x * .3, z * .3 + 7) - .5) * 2; };
export const fen = (x, z) => ss(64, 74, z + (vn(x * .1, z * .1) - .5) * 9) * ss(-66, -56, x) * (1 - ss(30, 42, x)) * ss(14, 21, Math.hypot(x - 27, z - 80)); // the lime pits stay dry
export const field = (x, z) => { for (const [a, b, r, t] of FIELDS) { const c = Math.cos(t), s = Math.sin(t), u = (x - a) * c + (z - b) * s, v = -(x - a) * s + (z - b) * c; if (Math.abs(u) < r && Math.abs(v) < r * .72) return Math.sin(v * 5.2) * .5 + .5 + 1e-3; } return 0; };
export const FIELDS = [[62, 60, 7, .35], [76, 76, 7, -.2], [40, 66, 6.5, .1], [100, 44, 7, .5]];
// how high the earth is
export const HT = grid((x, z) => {
  const b = beyond(x, z), r = road(x, z), off = ss(1.5, 7, r); let h = ((vn(x * .07, z * .07) - .5) * 1.7 + (vn(x * .21 + 9, z * .21) - .5) * .5) * off;
  // land climbs behind you (away from the eye) and stays low in front, so nothing hides the road
  const back = ss(-3, 3, (beyond(x - 2, z - 2) - beyond(x + 2, z + 2))); h += ss(0, 13, b) * (1.2 + 5.5 * back) * (.6 + .8 * vn(x * .05 + 3, z * .05));
  h += 4.6 * (1 - ss(3, 15, Math.hypot(x - 68, z + 85))); // Gallows Hill
  h += 2.2 * (1 - ss(5, 13, Math.hypot(x - 151, z + 30))) * ss(1.5, 7, r); h += 1.5 * (1 - ss(9, 17, Math.hypot(x + 111, z + 22))); h += 1.6 * (1 - ss(4, 14, Math.hypot(x - 90, z - 54)));
  // the postern stands on the cathedral's terrace; the way down is long
  { const n = 1 - ss(62, 92, -z); if (z < -52) h = h * (1 - n * .9) + 3 * n * (1 - ss(32, 52, Math.abs(x - 14))); }
  { const q = qd(x, z); if (q < 24) { const nn = ss(-.25, .45, ((qd(x - 2, z - 2) - qd(x + 2, z + 2)) / 5)); h = q < 0 ? h * .12 - .42 * ss(0, -3, q) : h + nn * (6.5 * ss(0, 1.1, q) + 4.5 * ss(4.2, 5.2, q)) * (1 - ss(10, 20, r > 3 ? 0 : 20)); } } // the quarry's cut walls
  { const f = fen(x, z); if (f > 0) { let i = 9; for (const [a, c, R] of ISLES) i = Math.min(i, Math.hypot(x - a, z - c) - R + (vn(x * .35 + 2, z * .35) - .5) * 3.4); const bank = b > 2 ? ss(3, 12, b) * 2.2 : 0; h = h * (1 - f) + f * ((-2.3 + 2.55 * ss(1.4, -1.6, i)) + (z > 164 || x > 26 || x < -54 ? bank : 0) + (vn(x * .3, z * .3) - .5) * .3); } }
  { const v = river(x, z); if (v < 3 && !(x > -44.4 && x < 44.4)) h = h * ss(-.2, 3, v) + (1 - ss(-1.3, 1.3, v)) * -2.4; }
  { const f = field(x, z); if (f) h = h * .5 + f * .16; }
  const t = Math.max(WALL.x0 - x, x - WALL.x1, WALL.z0 - z, z - WALL.z1); if (t < 5) { const y0 = z < -52 && Math.abs(x - 14) < 40 ? 3 * (1 - ss(18, 34, Math.abs(x - 14))) : 0; h = river(x, z) < 1.5 ? h : y0 + (h - y0) * ss(0, 5, t); } if (t <= 0) h = z < -17 && x > -14.2 && x < 30.2 ? 3 : 0;
  return h;
});
export const height = (x, z) => at(HT, x, z);
const seg = (x, z, a, b) => { const dx = b[0] - a[0], dz = b[1] - a[1], L = dx * dx + dz * dz, t = clamp(((x - a[0]) * dx + (z - a[1]) * dz) / L); return [Math.hypot(x - a[0] - dx * t, z - a[1] - dz * t), t, Math.sqrt(L)]; };
// height of a walked deck here, or null
export const deck = (x, z, m = 0) => { let best = null; for (const d of DECKS) { let tot = 0; const n = d.p.length; for (let i = 0; i < n - 1; i++) { const [q, t, L] = seg(x, z, d.p[i], d.p[i + 1]); if (q < d.w + m) { const y = d.y + (d.up ? Math.sin(t * Math.PI) * d.up : 0); if (best === null || y > best) best = y; } tot += L; } } return best; };
export const walk = (x, z) => deck(x, z) ?? height(x, z);
export const slope = (x, z) => Math.hypot(height(x + .5, z) - height(x - .5, z), height(x, z + .5) - height(x, z - .5));
export const free = (x, z) => { if (inTown(x, z)) return true; if (deck(x, z, -.12) !== null) return true; return beyond(x, z) < -.2 && height(x, z) > -.62 && slope(x, z) < 1.1; };

export const ZONES = [
  ['The West Gate', 'They open it for anyone going out.', -46, 3.5, 9], ['The Pilgrim Moor', 'Every name on it walked this way once.', -66, -2, 9], ['Field of Names', 'The town buried its own out here when the Acre filled.', -76, -20, 13], ['Chapel of No Roof', 'The rain comes to every service.', -110, -20, 13], ['The Fallen Bell', 'It rang once on the way down.', -121, 13, 9], ['The Drinking Saint', 'Rest here. The water is clean.', -97, 8, 5], ['The Colossus', 'He was here before the road, and did not move for it.', -138, -12, 10], ['The Toll Gate', 'Shut from the other side.', -159, -3, 8],
  ['The Broken Span', 'Half a bridge, and planks for the rest.', -76, 28, 12], ['The Still Mere', 'Nothing on it moves, not even the rain.', -98, 26, 11], ['Reedbank', 'The ferrymen left their boats and took their oars.', -64, 48, 14],
  ['The Dry Aqueduct', 'It carried water to the town until the water changed.', -78, -56, 18], ['The Shepherd’s Fold', 'The wall is whole. The flock is not.', -56, -80, 9],
  ['The Postern', 'A small door, for those who leave quietly.', 22, -62, 8], ['Ossuary Terrace', 'When the ground was full they started building.', 22, -86, 19], ['Quarry of Saints', 'They cut them out one by one. Some were not finished.', 14, -132, 25],
  ['Gallows Hill', 'The view is good. Few looked at it.', 68, -82, 14], ['The Mournwood', 'The trees lean in to listen.', 92, -20, 14], ['The Lodge', 'The fire is lit. Nobody lit it.', 111, -22, 12], ['The Hollow', 'Wide enough to live in. Something did.', 131, -17, 13], ['The Ring of Nine', 'Count them twice.', 151, -28, 12], ['The Barrow', 'A door in the hill, and no handle.', 162, -13, 8], ['The Mill', 'It still turns. There is nothing left to grind.', 88, 9, 8],
  ['Ashfields', 'They burned the harvest so it would not spread.', 76, 58, 26], ['The Black Mill', 'It caught fire in the wind and kept turning.', 89, 55, 10], ['Tithe Farm', 'One tenth for the church, the rest for the fire.', 54, 70, 14],
  ['The Lime Pits', 'They dug them before anyone was sick.', 24, 78, 14], ['The Weeping Stones', 'Water comes out of the rock here. It is warm.', 97, -56, 12], ['The South Gate', 'Whoever is out there, do not answer.', 0, 43, 9], ['The Drowned Fen', 'Keep to the planks.', -16, 84, 14], ['The Eel Huts', 'Smoke, but no cooks.', -37, 101, 11], ['The Sunken Shrine', 'It prays under water now.', 7, 110, 10], ['The Long Ribs', 'It crawled this far inland to die.', -31, 127, 12], ['The Drowned Saint', 'Only his hand kept above it.', -12, 151, 13],
];
