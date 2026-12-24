// map.js: the painted map. It shows the whole world, dark where you have not been, with the names of the places you found.
import { SHEET as S, LAND } from './world.js';
const $ = i => document.getElementById(i), KEY = 'blessed.map.3', C = 4, N = 26, O = -52; // four metre cells
export class WorldMap {
  constructor(game, toPx, snd, zones, test) {
    this.g = game; this.toPx = toPx; this.snd = snd; this.zones = zones; this.test = test; this.been = new Uint8Array(N * N); this.found = new Set(); this.open = false; this.t = 0;
    if (!test) try { const o = JSON.parse(localStorage.getItem(KEY)); if (o) { for (const c of o.b || []) if (c >= 0 && c < N * N) this.been[c] = 1; for (const n of o.f || []) this.found.add(n); } } catch { /* nothing kept */ }
    $('m-close').onclick = () => this.hide(); $('map').addEventListener('pointerdown', e => { if (e.target === $('map')) this.hide(); });
    $('m-c').addEventListener('pointermove', e => { const f = this.under(e); if (f !== this.over) { this.over = f; $('m-c').style.cursor = f ? 'pointer' : ''; this.open && this.draw(); } }); $('m-c').addEventListener('pointerdown', e => { const f = this.under(e); if (!f) return; const F = this.g.fires; if (!F.free()) { $('m-n').textContent = 'Not while something is hunting you'; return; } this.hide(); F.go(f); }); addEventListener('keydown', e => { if (this.open && ['Escape', 'Tab', 'KeyN'].includes(e.code)) { e.preventDefault(); e.stopPropagation(); this.hide(); } }, true); addEventListener('resize', () => this.open && this.draw());
  }
  walk(p) { const c = ((p.z - O) / C | 0) * N + ((p.x - O) / C | 0); if (!this.been[c]) { this.been[c] = 1; this.new = 1; } for (const z of this.zones) if (!this.found.has(z[0]) && Math.hypot(p.x - z[2], p.z - z[3]) < z[4]) { this.found.add(z[0]); this.new = 1; this.onFind?.(z); } if (this.new && ++this.t > 90) { this.t = this.new = 0; this.keep(); } }
  keep() { if (this.test) return; try { localStorage.setItem(KEY, JSON.stringify({ b: [...this.been.keys()].filter(i => this.been[i]), f: [...this.found] })); } catch { /* private window */ } }
  // the night, a little lighter, as maps are
  async show() { if (this.open) return; this.open = true; this.g.paused = true; $('map').hidden = false; this.snd.book(); if (!this.im) { const i = new Image(); i.src = LAND + 'far.webp'; await i.decode().catch(() => {}); if (i.naturalWidth) { const c = document.createElement('canvas'), x = c.getContext('2d'); c.width = i.naturalWidth; c.height = i.naturalHeight; x.drawImage(i, 0, 0); x.globalCompositeOperation = 'lighter'; x.globalAlpha = .75; x.drawImage(i, 0, 0); this.im = c; } } if (this.open) this.draw(); $('m-close').focus({ preventScroll: true }); }
  hide() { if (!this.open) return; this.open = false; this.g.paused = false; $('map').hidden = true; this.snd.book(); this.onClose?.(); }
  y(x, z) { return this.g.land?.height(x, z) || 0; }
  // which fire lies under the pointer
  under(e) { const F = this.g.fires; if (!F || !this.k) return null; const b = $('m-c').getBoundingClientRect(), x = e.clientX - b.left, y = e.clientY - b.top; let o = null, m = 24; for (const f of F.F) if (f.lit) { const [u, v] = this.toPx(f.sx, this.y(f.sx, f.sz), f.sz), d = Math.hypot((u + S.X0) * this.k - x, (v + S.Y0) * this.k - y); if (d < m) { m = d; o = f; } } return o; }
  draw() {
    const c = $('m-c'), box = $('map').getBoundingClientRect(), k = Math.min((box.width - 24) / S.PW, (box.height - 90) / S.PH), q = Math.min(2, devicePixelRatio || 1), W = Math.round(S.PW * k * q), H = Math.round(S.PH * k * q), x = c.getContext('2d'); this.k = k; c.width = W; c.height = H; c.style.width = W / q + 'px'; c.style.height = H / q + 'px'; if (!this.im) return;
    const at = (X, Z) => { const [a, b] = this.toPx(X, this.y(X, Z), Z); return [(a + S.X0) * k * q, (b + S.Y0) * k * q]; }, m = document.createElement('canvas'); m.width = W >> 2; m.height = H >> 2; const y = m.getContext('2d'), R = 620 * k * q / 4;
    const spot = (X, Z, r) => { const [a, b] = at(X, Z), g = y.createRadialGradient(a / 4, b / 4, 0, a / 4, b / 4, r); g.addColorStop(0, '#000'); g.addColorStop(.45, '#000c'); g.addColorStop(1, '#0000'); y.fillStyle = g; y.fillRect(a / 4 - r, b / 4 - r, r * 2, r * 2); };
    for (let i = 0; i < N * N; i++) if (this.been[i]) spot(O + (i % N + .5) * C, O + ((i / N | 0) + .5) * C, R);
    const f = document.createElement('canvas'); f.width = W; f.height = H; const z = f.getContext('2d'); z.drawImage(m, 0, 0, W, H); z.globalCompositeOperation = 'source-in'; z.drawImage(this.im, 0, 0, W, H);
    x.globalAlpha = .2; x.drawImage(this.im, 0, 0, W, H); x.globalAlpha = 1; x.drawImage(f, 0, 0);
    const s = Math.max(12, Math.min(19, W / q / 74)) * q; x.textAlign = 'center'; x.font = `600 ${s}px Gotisch, serif`; x.lineJoin = 'round'; const put = (n, X, Z, dy = 0, A = null, B = 0) => { const [a, b] = A === null ? at(X, Z) : [A, B]; x.lineWidth = s * .3; x.strokeStyle = '#0a0706e6'; x.strokeText(n, a, b + dy); x.fillStyle = '#f0d9a4'; x.fillText(n, a, b + dy); };
    for (const [n, , X, Z] of this.zones) if (this.found.has(n)) put(n, X, Z);
    if (this.g.fires) for (const f of this.g.fires.F) if (f.lit) { const [a, b] = at(f.sx, f.sz), on = this.over === f, r = s * (on ? .62 : .46), g = x.createRadialGradient(a, b, 0, a, b, r * 3.4); g.addColorStop(0, '#ffb03cb0'); g.addColorStop(1, '#ff7a1000'); x.fillStyle = g; x.beginPath(); x.arc(a, b, r * 3.4, 0, 7); x.fill(); x.fillStyle = '#1a0c05'; x.beginPath(); x.arc(a, b, r * 1.25, 0, 7); x.fill(); x.fillStyle = on ? '#fff0b8' : '#ffb648'; x.beginPath(); x.moveTo(a, b - r * 1.05); x.quadraticCurveTo(a + r * .95, b + r * .1, a, b + r * .8); x.quadraticCurveTo(a - r * .95, b + r * .1, a, b - r * 1.05); x.fill(); if (on) { x.textAlign = 'center'; put(f.n, 0, 0, 0, a, b - r * 2.1); } }
    { const [a, b] = at(this.g.pos.x, this.g.pos.z), r = s * .42; x.fillStyle = '#ff5b3c'; x.strokeStyle = '#1a0a06'; x.lineWidth = r * .5; x.beginPath(); x.moveTo(a, b); x.arc(a, b - s * 1.5, r * 1.25, Math.PI * .8, Math.PI * 2.2); x.closePath(); x.stroke(); x.fill(); x.fillStyle = '#ffe9b8'; x.beginPath(); x.arc(a, b - s * 1.5, r * .5, 0, 7); x.fill(); }
    $('m-n').textContent = `${this.found.size} of ${this.zones.length} places found${this.g.fires ? '. Choose a fire to go there' : ''}`;
  }
}
