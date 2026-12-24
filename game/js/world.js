// world.js: the open world. One huge painting, cut into squares that load as you walk; and what the land is made of underneath:
// how high it stands, where you may go, what blocks you, what each place is called.
import * as THREE from 'three';
import { DEEP } from './style.js';
import { heightAt as townAt, setLand, inside } from './town.js';

export const LAND = (window.__land || (window.__test && location.search.match(/land=([\w/]+)/)?.[1]) || 'art') + '/'; // which land is loaded: the world, or one of the lab's test lands
const TILE = n => (window.__town?.includes(n) ? 'lands/town/' : LAND + 'w/') + n; // the lab's lands share the pictures that only show the town
export const SHEET = { PW: 24576, PH: 16384, X0: 11008, Y0: 8000 }, SQ = 1024, AP = 16; // sheet size, its corner in the grid of the first painting; a square and the rim it shares with its neighbours
const WALL = { x0: -44.6, x1: 44.6, z0: -58, z1: 36.6 }, inTown = (x, z) => x > WALL.x0 && x < WALL.x1 && z > WALL.z0 && z < WALL.z1;
const bits = async u => { const b = await createImageBitmap(await (await fetch(u)).blob(), { premultiplyAlpha: 'none', colorSpaceConversion: 'none' }), c = new OffscreenCanvas(b.width, b.height), x = c.getContext('2d', { willReadFrequently: true }); x.drawImage(b, 0, 0); return x.getImageData(0, 0, b.width, b.height); };

export async function loadLand() {
  const [D, im] = await Promise.all([fetch(LAND + 'land.json').then(r => r.json()), bits(LAND + 'land.webp')]), N = im.width, { x: GX, z: GZ, s: GS } = D.grid, H = new Float32Array(N * N), F = new Float32Array(N * N);
  for (let i = 0; i < N * N; i++) { H[i] = (im.data[i * 4] * 256 + im.data[i * 4 + 1]) / 64 - (D.deep || 4); F[i] = (im.data[i * 4 + 2] - 128) / 24; }
  DEEP.v = D.deep || 4;
  const at = (A, x, z) => { const u = Math.max(0, Math.min(N - 1.001, (x - GX) * GS)), v = Math.max(0, Math.min(N - 1.001, (z - GZ) * GS)), i = u | 0, j = v | 0, f = u - i, g = v - j, k = j * N + i; return (A[k] * (1 - f) + A[k + 1] * f) * (1 - g) + (A[k + N] * (1 - f) + A[k + N + 1] * f) * g; };
  // what stands in the way, sorted into four metre boxes so that only the near ones are asked
  const cols = D.cols.map(a => a.length === 5 ? { x: a[0], z: a[1], r: a[2], y: a[3], h: a[4], disc: true } : { x: a[0], z: a[1], hw: a[2], hd: a[3], c: a[4], s: a[5], y: a[6], h: a[7], r: Math.hypot(a[2], a[3]) }), box = new Map(), none = [];
  for (const c of cols) { const q = c.r + 1.2; for (let i = Math.floor((c.x - q) / 4); i <= (c.x + q) / 4; i++) for (let j = Math.floor((c.z - q) / 4); j <= (c.z + q) / 4; j++) { const k = i * 1000 + j; if (!box.has(k)) box.set(k, []); box.get(k).push(c); } }
  const L = {
    D, cols, inTown, size: N / GS, height: (x, z) => at(H, x, z), room: (x, z) => at(F, x, z), near: (x, z) => box.get(Math.floor(x / 4) * 1000 + Math.floor(z / 4)) || none,
    // keep off water, cliffs and the thick of the woods: slide along their edge
    limit(p, r) { for (let n = 0; n < 4; n++) { const d = at(F, p.x, p.z); if (d >= r) return n > 0; let gx = at(F, p.x + .4, p.z) - at(F, p.x - .4, p.z), gz = at(F, p.x, p.z + .4) - at(F, p.x, p.z - .4); const l = Math.hypot(gx, gz); if (l < 1e-3) return true; p.x += gx / l * (r - d) * 1.02; p.z += gz / l * (r - d) * 1.02; } return true; },
    soft: (x, z) => !inTown(x, z) && at(H, x, z) < 9 && !D.hard.some(q => Math.abs((x - q[0]) * q[3] - (z - q[1]) * q[2]) < q[5] && Math.abs((x - q[0]) * q[2] + (z - q[1]) * q[3]) < q[4]),
    grid() { const G = { x: GX, z: GZ, w: N, h: N, b: new Uint8Array(N * N) }; for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) if (F[j * N + i] < .44) G.b[j * N + i] = 1; return G; },
  };
  setLand(L.height, inTown); void townAt; void inside; return L;
}

// the painting itself. Each square is its own flat piece with its own two pictures: what it looks like, and how high every pixel stands
export class Squares {
  constructor(r, scene, uniforms, vs, fs, far, calm) {
    this.r = r; this.scene = scene; this.u = uniforms; this.vs = vs; this.fs = fs; this.map = new Map(); this.files = new Map(); this.has = new Set(); this.busy = 0; this.max = calm ? 14 : 24; this.t = 0; this.quad = new THREE.PlaneGeometry(2, 2);
    this.far = this.piece({ t: far, m: this.blank(), uO: new THREE.Vector4(0, 0, SHEET.PW, SHEET.PH), uA: new THREE.Vector4(0, 0, SHEET.PW, SHEET.PH) }, -11); this.far.visible = true;
  }
  blank() { const t = new THREE.DataTexture(new Uint8Array([1, 0, 0, 255]), 1, 1); t.needsUpdate = true; return t; }
  piece(o, order) { const u = { ...this.u }; for (const k in o) u[k] = { value: o[k] }; const m = new THREE.Mesh(this.quad, new THREE.ShaderMaterial({ glslVersion: THREE.GLSL3, depthWrite: true, depthTest: true, depthFunc: THREE.AlwaysDepth, uniforms: u, vertexShader: this.vs, fragmentShader: this.fs })); m.frustumCulled = false; m.renderOrder = order; m.visible = false; this.scene.add(m); return m; }
  // four squares travel in one file, which is kept while you are near
  file(url) { let f = this.files.get(url); this.files.delete(url); if (!f) f = fetch(url).then(q => { if (!q.ok) throw 0; return q.blob(); }).catch(() => { this.files.delete(url); return null; }); this.files.set(url, f); if (this.files.size > 24) this.files.delete(this.files.keys().next().value); return f; }
  async image(url, i, j, plan) { const b = await this.file(url), n = SQ + 2 * AP; if (!b) return null; const t = new THREE.Texture(await createImageBitmap(b, (i & 1) * n, (j & 1) * n, n, n, { premultiplyAlpha: 'none', colorSpaceConversion: 'none', imageOrientation: 'flipY' })); t.flipY = false; t.premultiplyAlpha = false; t.minFilter = plan ? THREE.NearestFilter : THREE.LinearMipmapLinearFilter; t.magFilter = plan ? THREE.NearestFilter : THREE.LinearFilter; t.generateMipmaps = !plan; t.anisotropy = 4; t.needsUpdate = true; return t; }
  load(i, j) { const k = i + '_' + j; if (this.map.has(k) || !this.has.has(k)) return null; const c = { i, j, used: this.t, m: null, on: false }; this.map.set(k, c); this.busy++; return c.wait = Promise.all([this.image(TILE(`${i >> 1}_${j >> 1}.webp`), i, j), this.image(TILE(`${i >> 1}_${j >> 1}p.webp`), i, j, true)]).then(([a, b]) => { this.busy--; if (!a || !b || !this.map.has(k)) { a?.dispose(); b?.dispose(); this.map.delete(k); return; } c.m = this.piece({ t: a, m: b, uO: new THREE.Vector4(i * SQ, j * SQ, SQ, SQ), uA: new THREE.Vector4(AP, AP, SQ + 2 * AP, SQ + 2 * AP) }, -10); c.a = a; c.b = b; (this.queue ||= []).push(c); }).catch(() => { this.busy--; this.map.delete(k); }); }
  // V: the view on the sheet, x y w h from the top left. pull: which way the hero runs, so the next squares are there before him
  update(V, dx = 0, dy = 0) {
    this.t++; const q = this.queue?.shift(); if (q) { this.r.initTexture(q.a); this.r.initTexture(q.b); q.on = true; }
    let miss = false; const see = (x, y, w, h) => x < V[0] + V[2] && x + w > V[0] && y < V[1] + V[3] && y + h > V[1], want = [], X = V[0] + V[2] / 2, Y = V[1] + V[3] / 2, px = 620, py = 560, x0 = Math.floor((V[0] - px + Math.min(0, dx) * 600) / SQ), x1 = Math.floor((V[0] + V[2] + px + Math.max(0, dx) * 600) / SQ), y0 = Math.floor((V[1] - py + Math.min(0, dy) * 600) / SQ), y1 = Math.floor((V[1] + V[3] + py + Math.max(0, dy) * 600) / SQ);
    for (let j = y0; j <= y1; j++) for (let i = x0; i <= x1; i++) { const k = i + '_' + j; if (!this.has.has(k)) continue; const c = this.map.get(k); if (c) c.used = this.t; else want.push([Math.hypot((i + .5) * SQ - X, (j + .5) * SQ - Y), i, j]); if (!c?.on && see(i * SQ, j * SQ, SQ, SQ)) miss = true; }
    want.sort((a, b) => a[0] - b[0]); for (const w of want) { if (this.busy >= 4) break; this.load(w[1], w[2]); }
    for (const c of this.map.values()) if (c.m) c.m.visible = c.on && see(c.i * SQ, c.j * SQ, SQ, SQ); this.far.visible = miss || !this.whole;
    if (this.map.size > this.max) { let o = null; for (const c of this.map.values()) if (c.on && c.used < this.t - 60 && (!o || c.used < o.used)) o = c; if (o) { this.map.delete(o.i + '_' + o.j); this.scene.remove(o.m); o.m.material.dispose(); o.a.dispose(); o.b.dispose(); } }
  }
  async first(V) { const L = []; for (let j = Math.floor(V[1] / SQ); j <= (V[1] + V[3]) / SQ; j++) for (let i = Math.floor(V[0] / SQ); i <= (V[0] + V[2]) / SQ; i++) L.push(this.load(i, j)); await Promise.all(L); while (this.queue?.length) this.update(V); }
  // the plan under one point of the sheet, for whoever stands behind it
  plan(x, y) { return this.map.get(Math.floor(x / SQ) + '_' + Math.floor(y / SQ)); }
}
