// ground.js: turns the layout into ground one can stand on. The game rule: he is a disc of 40 cm, walks up nothing steeper than a stair, and falls off nothing.
import { rot, rect, disc, strip, inside, rng } from './shapes.js';
export const C = .25, R0 = .4, SPEED = 6.1;
const T = .5; // thickness of a house wall
export const toLocal = (b, x, z) => rot(x - b.x, z - b.z, -b.r), toWorld = (b, u, v) => { const q = rot(u, v, b.r); return [b.x + q[0], b.z + q[1]]; };
// the walls of a house one can enter, as boxes in its own directions, with the doors left open
export function walls(b) {
  const L = [], { w, d } = b, side = (s, len, put) => { const ds = (b.doors || []).filter(q => q[0] === s).map(q => [q[1] - (q[2] || 2.4) / 2, q[1] + (q[2] || 2.4) / 2]).sort((a, c) => a[0] - c[0]); let t = -len / 2; for (const [a, c] of [...ds, [len / 2, len / 2]]) { if (a - t > .05) put(t, a); t = c; } };
  side('n', w, (a, c) => L.push([(a + c) / 2, -d / 2 + T / 2, c - a, T])); side('s', w, (a, c) => L.push([(a + c) / 2, d / 2 - T / 2, c - a, T])); side('w', d, (a, c) => L.push([-w / 2 + T / 2, (a + c) / 2, T, c - a])); side('e', d, (a, c) => L.push([w / 2 - T / 2, (a + c) / 2, T, c - a]));
  for (const [x1, z1, x2, z2] of b.inner || []) L.push([(x1 + x2) / 2, (z1 + z2) / 2, Math.abs(x2 - x1) + T, Math.abs(z2 - z1) + (x1 === x2 ? 0 : T)]); return L;
}
export const heightOn = (l, x, z) => { if (l.h !== undefined) return l.h; const dx = l.b[0] - l.a[0], dz = l.b[1] - l.a[1], t = Math.max(0, Math.min(1, ((x - l.a[0]) * dx + (z - l.a[1]) * dz) / (dx * dx + dz * dz))); return l.ha + (l.hb - l.ha) * t; };

export function ground(L) {
  const [x0, z0, x1, z1] = L.box, W = Math.ceil((x1 - x0) / C), H = Math.ceil((z1 - z0) / C), h = new Float32Array(W * H).fill(-60), kind = new Uint8Array(W * H), walk = new Uint8Array(W * H), kinds = [''];
  const fill = (P, f) => { let a = 1e9, b = -1e9; for (const p of P) { a = Math.min(a, p[1]); b = Math.max(b, p[1]); } for (let j = Math.max(0, Math.floor((a - z0) / C - .5)); j <= Math.min(H - 1, (b - z0) / C); j++) { const z = z0 + (j + .5) * C, X = []; for (let i = 0, k = P.length - 1; i < P.length; k = i++) { const p = P[i], q = P[k]; if ((p[1] > z) !== (q[1] > z)) X.push(p[0] + (z - p[1]) / (q[1] - p[1]) * (q[0] - p[0])); } X.sort((m, n) => m - n); for (let s = 0; s + 1 < X.length; s += 2) for (let i = Math.max(0, Math.ceil((X[s] - x0) / C - .5)); i < W && x0 + (i + .5) * C <= X[s + 1]; i++) f(j * W + i, x0 + (i + .5) * C, z); } };
  const idx = (x, z) => { const i = Math.floor((x - x0) / C), j = Math.floor((z - z0) / C); return i < 0 || j < 0 || i >= W || j >= H ? -1 : j * W + i; };
  const G = { L, W, H, x0, z0, h, kind, kinds, walk, shut: new Set(L.gates.map(g => g.id)), idx, at: (x, z) => { const i = idx(x, z); return i < 0 ? -60 : h[i]; }, kindAt: (x, z) => { const i = idx(x, z); return i < 0 ? '' : kinds[kind[i]]; } };
  const gateOf = new Map();
  for (const l of L.land) { let k = kinds.indexOf(l.k); if (k < 0) k = kinds.push(l.k) - 1; const cells = []; fill(l.p, (i, x, z) => { if (l.gate) cells.push([i, h[i], kind[i], walk[i]]); h[i] = heightOn(l, x, z); kind[i] = k; walk[i] = l.walk === false ? 0 : 1; }); if (l.gate) gateOf.set(l.gate, cells); }
  for (const b of L.buildings) { b.y = b.y0 ?? G.at(b.x, b.z); const R = rect(b.x, b.z, b.w, b.d, b.r), off = i => { walk[i] = 0; }, box = (u, v, w, d) => { const [x, z] = toWorld(b, u, v); fill(rect(x, z, w, d, b.r), off); };
    if (b.enter) { fill(R, i => { h[i] = b.y + .15; walk[i] = 1; }); for (const w of walls(b)) box(...w); for (const s of b.stuff || []) box(...s); } else fill(R, off); if (b.tower && (Math.abs(b.tower[0]) > b.w / 2 || Math.abs(b.tower[1]) > b.d / 2)) box(b.tower[0], b.tower[1], b.tower[2], b.tower[2]); }
  for (const w of L.walls) for (let i = 0; i + 1 < w.p.length; i++) { const [a, b] = [w.p[i], w.p[i + 1]], l = Math.hypot(b[0] - a[0], b[1] - a[1]), e = [(b[0] - a[0]) / l * w.t / 2, (b[1] - a[1]) / l * w.t / 2]; fill(strip([[a[0] - e[0], a[1] - e[1]], [b[0] + e[0], b[1] + e[1]]], Math.max(w.t, .4), false), i => { walk[i] = 0; }); }
  for (const t of L.things) fill(t.R ? disc(t.x, t.z, t.R) : rect(t.x, t.z, t.w, t.d, t.r), i => { walk[i] = 0; });
  for (const [x, z] of L.trees) fill(disc(x, z, .5), i => { walk[i] = 0; });
  // an edge: the higher side of every drop is where the ground ends
  const base = walk.slice(); G.field = () => {
    walk.set(base); for (const g of L.gates) if (g.type === 'bridge') { for (const [i, y, k, w] of gateOf.get(g.id)) if (G.shut.has(g.id)) { h[i] = y; kind[i] = k; walk[i] = w; } else { const l = L.land.find(l => l.gate === g.id); h[i] = l.h; kind[i] = kinds.indexOf(l.k); } } else if (G.shut.has(g.id)) fill(rect(g.at[0], g.at[1], g.w, .6, g.r), i => { walk[i] = 0; });
    const end = []; for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) { const k = j * W + i; if (!walk[k]) continue; if (!i || !j || i === W - 1 || j === H - 1 || h[k] - h[k - 1] > .5 || h[k] - h[k + 1] > .5 || h[k] - h[k - W] > .5 || h[k] - h[k + W] > .5) end.push(k); } for (const k of end) walk[k] = 0;
    // how far to the nearest place one cannot stand on
    const INF = 1e12, F = G.F || (G.F = new Float32Array(W * H)), D = new Float64Array(W * H); for (let i = 0; i < D.length; i++) D[i] = walk[i] ? INF : 0; const n = Math.max(W, H), f = new Float64Array(n), v = new Int32Array(n), q = new Float64Array(n + 1);
    const pass = (o, s, m) => { for (let i = 0; i < m; i++) f[i] = D[o + i * s]; let k = 0; v[0] = 0; q[0] = -INF; q[1] = INF; for (let i = 1; i < m; i++) { let t; do { const p = v[k]; t = (f[i] + i * i - f[p] - p * p) / (2 * i - 2 * p); } while (t <= q[k] && --k >= 0); k++; v[k] = i; q[k] = t; q[k + 1] = INF; } k = 0; for (let i = 0; i < m; i++) { while (q[k + 1] < i) k++; D[o + i * s] = (i - v[k]) ** 2 + f[v[k]]; } };
    for (let i = 0; i < W; i++) pass(i, W, H); for (let j = 0; j < H; j++) pass(j * W, 1, W); for (let i = 0; i < D.length; i++) F[i] = Math.min(60, Math.sqrt(D[i]) * C - (D[i] ? C / 2 : 0)); return G;
  };
  G.room = (x, z) => { const u = Math.max(0, Math.min(W - 1.01, (x - x0) / C - .5)), v = Math.max(0, Math.min(H - 1.01, (z - z0) / C - .5)), i = u | 0, j = v | 0, a = u - i, b = v - j, k = j * W + i, F = G.F; return (F[k] * (1 - a) + F[k + 1] * a) * (1 - b) + (F[k + W] * (1 - a) + F[k + W + 1] * a) * b; };
  G.limit = p => { for (let n = 0; n < 5; n++) { const d = G.room(p[0], p[1]); if (d >= R0) return; let gx = G.room(p[0] + .3, p[1]) - G.room(p[0] - .3, p[1]), gz = G.room(p[0], p[1] + .3) - G.room(p[0], p[1] - .3); const l = Math.hypot(gx, gz); if (l < 1e-4) return; p[0] += gx / l * (R0 - d) * 1.02; p[1] += gz / l * (R0 - d) * 1.02; } };
  return G.field();
}
// the wood itself: trees wherever the plan says wood, never close to a way
export function wood(G) { const R = rng(4711), k = G.kinds.indexOf('woods'), out = [], cell = new Map(), key = (x, z) => Math.floor(x / 3) + ',' + Math.floor(z / 3); if (k < 0) return out; for (let n = 0; n < 60000; n++) { const x = G.x0 + R() * G.W * C, z = G.z0 + R() * G.H * C; if ([[0, 0], [1.1, 0], [-1.1, 0], [0, 1.1], [0, -1.1]].some(([a, b]) => G.kindAt(x + a, z + b) !== 'woods')) continue; let near = false; for (let i = -1; i < 2 && !near; i++) for (let j = -1; j < 2 && !near; j++) for (const q of cell.get(key(x + i * 3, z + j * 3)) || []) if (Math.hypot(q[0] - x, q[1] - z) < 2.5) { near = true; break; } if (near) continue; const t = [x, z, .8 + R() * .5]; out.push(t); const c = key(x, z); cell.has(c) ? cell.get(c).push(t) : cell.set(c, [t]); } return out; }
