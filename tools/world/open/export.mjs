// the land as the game needs it: height you stand on, room to the nearest edge, places, hard ground
import * as L from '../town3d/js/lay.js'; import fs from 'fs';
const N = L.GN, H = new Float32Array(N * N), n2 = N * 2, F = new Uint8Array(n2 * n2);
for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) { const x = L.G0X + i / 2, z = L.G0Z + j / 2; H[j * N + i] = L.deck(x, z, .75) ?? L.height(x, z); }
for (let j = 0; j < n2; j++) for (let i = 0; i < n2; i++) F[j * n2 + i] = L.free(L.G0X + i / 4, L.G0Z + j / 4) ? 1 : 0;
const O = '/home/claude/work/open/'; fs.writeFileSync(O + 'H.f32', Buffer.from(H.buffer)); fs.writeFileSync(O + 'F.u8', Buffer.from(F.buffer));
const hard = []; for (const d of L.DECKS) for (let i = 0; i < d.p.length - 1; i++) { const [a, b] = [d.p[i], d.p[i + 1]], l = Math.hypot(b[0] - a[0], b[1] - a[1]); hard.push([(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (b[0] - a[0]) / l, (b[1] - a[1]) / l, l / 2, d.w].map(v => +v.toFixed(3))); }
fs.writeFileSync(O + 'lay.json', JSON.stringify({ grid: { x: L.G0X, z: L.G0Z, s: 2 }, zones: L.ZONES, hard }));
