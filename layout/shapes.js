// shapes.js: small helpers to write a place down in metres. x runs right on the screen, z towards the viewer, h is up.
export const rot = (x, z, r) => [x * Math.cos(r) - z * Math.sin(r), x * Math.sin(r) + z * Math.cos(r)];
export const rect = (cx, cz, w, d, r = 0) => [[-w / 2, -d / 2], [w / 2, -d / 2], [w / 2, d / 2], [-w / 2, d / 2]].map(([x, z]) => { const q = rot(x, z, r); return [cx + q[0], cz + q[1]]; });
export const disc = (cx, cz, rx, rz = rx, n = 40, r = 0) => Array.from({ length: n }, (_, i) => { const a = i / n * Math.PI * 2, q = rot(Math.cos(a) * rx, Math.sin(a) * rz, r); return [cx + q[0], cz + q[1]]; });
// a soft outline through roughly these corners
export const blob = (P, n = 2) => { for (let k = 0; k < n; k++) P = P.flatMap((p, i) => { const q = P[(i + 1) % P.length]; return [[p[0] * .75 + q[0] * .25, p[1] * .75 + q[1] * .25], [p[0] * .25 + q[0] * .75, p[1] * .25 + q[1] * .75]]; }); return P; };
// a smooth line through all the points
export const curve = (P, step = 2.5) => { if (P.length < 3) return P; const out = [], at = i => P[Math.max(0, Math.min(P.length - 1, i))]; for (let i = 0; i + 1 < P.length; i++) { const [a, b, c, d] = [at(i - 1), at(i), at(i + 1), at(i + 2)], n = Math.max(2, Math.ceil(Math.hypot(c[0] - b[0], c[1] - b[1]) / step)); for (let k = 0; k < n; k++) { const t = k / n, f = j => .5 * (2 * b[j] + (c[j] - a[j]) * t + (2 * a[j] - 5 * b[j] + 4 * c[j] - d[j]) * t * t + (3 * b[j] - a[j] - 3 * c[j] + d[j]) * t * t * t); out.push([f(0), f(1)]); } } out.push(P[P.length - 1]); return out; };
// a way of width w along a line
export const strip = (P, w, soft = true) => { const C = soft ? curve(P) : P, L = [], R = []; C.forEach((p, i) => { const a = C[Math.max(0, i - 1)], b = C[Math.min(C.length - 1, i + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, n = [-(b[1] - a[1]) / l, (b[0] - a[0]) / l], q = (Array.isArray(w) ? w[0] + (w[1] - w[0]) * i / (C.length - 1) : w) / 2; L.push([p[0] + n[0] * q, p[1] + n[1] * q]); R.push([p[0] - n[0] * q, p[1] - n[1] * q]); }); return [...L, ...R.reverse()]; };
export const inside = (P, x, z) => { let c = false; for (let i = 0, j = P.length - 1; i < P.length; j = i++) { const [a, b] = P[i], [d, e] = P[j]; if ((b > z) !== (e > z) && x < (d - a) * (z - b) / (e - b) + a) c = !c; } return c; };
export const rng = s => () => (s = s * 16807 % 2147483647) / 2147483647;

// coasts and cliffs as nature leaves them: the outline is walked in short steps and pushed in and out. hard: broken rock, no soft corners
export const rough = (P, amp = 1.6, seed = 1, step = 4, hard = false) => { const R = rng(seed * 7919 + 17), Q = []; P.forEach((a, i) => { const b = P[(i + 1) % P.length], n = Math.max(1, Math.round(Math.hypot(b[0] - a[0], b[1] - a[1]) / step)); for (let k = 0; k < n; k++) Q.push([a[0] + (b[0] - a[0]) * k / n, a[1] + (b[1] - a[1]) * k / n]); }); const N = Q.length, w = Q.map(() => R() * 2 - 1), v = w.map((x, i) => hard ? x : (x + .6 * w[(i + 1) % N] + .6 * w[(i + N - 1) % N]) / 1.5), O = Q.map((q, i) => { const a = Q[(i + N - 1) % N], b = Q[(i + 1) % N], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return [q[0] + (b[1] - a[1]) / l * v[i] * amp, q[1] - (b[0] - a[0]) / l * v[i] * amp]; }); return hard ? O : blob(O, 1); };
export const crag = (P, amp = 2, seed = 1, step = 5) => rough(P, amp, seed, step, true);

// what a land is made of
export const land = (p, h, k, o = {}) => ({ p, h, k, ...o });
export const slope = (a, b, w, ha, hb, k = 'road', o = {}) => ({ p: strip([a, b], w, false), a, b, ha, hb, k, ...o });
export const stairs = (a, b, w, ha, hb, o = {}) => slope(a, b, w, ha, hb, 'stair', { steps: Math.max(2, Math.round(Math.abs(hb - ha) / .3)), ...o });
