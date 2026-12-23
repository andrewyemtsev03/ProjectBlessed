// map.js: the painted map. It shows the whole world, dark where you have not been, with the names of the places you found.
import { SHEET as S, LAND } from './world.js';
const $ = i => document.getElementById(i), KEY = 'blessed.map.1', C = 8, N = 54, O = -216; // eight metre cells
export class WorldMap {
  constructor(game, toPx, snd, zones, test) {
    this.g = game; this.toPx = toPx; this.snd = snd; this.zones = zones; this.test = test; this.been = new Uint8Array(N * N); this.found = new Set(); this.open = false; this.t = 0;
    if (!test) try { const o = JSON.parse(localStorage.getItem(KEY)); if (o) { for (const c of o.b || []) if (c >= 0 && c < N * N) this.been[c] = 1; for (const n of o.f || []) this.found.add(n); } } catch { /* nothing kept */ }
    $('m-close').onclick = () => this.hide(); $('map').addEventListener('pointerdown', e => { if (e.target === $('map')) this.hide(); });
    addEventListener('keydown', e => { if (this.open && ['Escape', 'Tab', 'KeyN'].includes(e.code)) { e.preventDefault(); e.stopPropagation(); this.hide(); } }, true); addEventListener('resize', () => this.open && this.draw());
  }
  walk(p) { const c = ((p.z - O) / C | 0) * N + ((p.x - O) / C | 0); if (!this.been[c]) { this.been[c] = 1; this.new = 1; } for (const z of this.zones) if (!this.found.has(z[0]) && Math.hypot(p.x - z[2], p.z - z[3]) < z[4]) { this.found.add(z[0]); this.new = 1; } if (this.new && ++this.t > 90) { this.t = this.new = 0; this.keep(); } }
  keep() { if (this.test) return; try { localStorage.setItem(KEY, JSON.stringify({ b: [...this.been.keys()].filter(i => this.been[i]), f: [...this.found] })); } catch { /* private window */ } }
  // the night, a little lighter, as maps are
  async show() { if (this.open) return; this.open = true; this.g.paused = true; $('map').hidden = false; this.snd.book(); if (!this.im) { const i = new Image(); i.src = LAND + 'far.webp'; await i.decode().catch(() => {}); if (i.naturalWidth) { const c = document.createElement('canvas'), x = c.getContext('2d'); c.width = i.naturalWidth; c.height = i.naturalHeight; x.drawImage(i, 0, 0); x.globalCompositeOperation = 'lighter'; x.globalAlpha = .75; x.drawImage(i, 0, 0); this.im = c; } } if (this.open) this.draw(); $('m-close').focus({ preventScroll: true }); }
  hide() { if (!this.open) return; this.open = false; this.g.paused = false; $('map').hidden = true; this.snd.book(); this.onClose?.(); }
  draw() {
    const c = $('m-c'), box = $('map').getBoundingClientRect(), k = Math.min((box.width - 24) / S.PW, (box.height - 90) / S.PH), q = Math.min(2, devicePixelRatio || 1), W = Math.round(S.PW * k * q), H = Math.round(S.PH * k * q), x = c.getContext('2d'); c.width = W; c.height = H; c.style.width = W / q + 'px'; c.style.height = H / q + 'px'; if (!this.im) return;
    const at = (X, Z) => { const [a, b] = this.toPx(X, 0, Z); return [(a + S.X0) * k * q, (b + S.Y0) * k * q]; }, m = document.createElement('canvas'); m.width = W >> 2; m.height = H >> 2; const y = m.getContext('2d'), R = 1150 * k * q / 4;
    const spot = (X, Z, r) => { const [a, b] = at(X, Z), g = y.createRadialGradient(a / 4, b / 4, 0, a / 4, b / 4, r); g.addColorStop(0, '#000'); g.addColorStop(.45, '#000c'); g.addColorStop(1, '#0000'); y.fillStyle = g; y.fillRect(a / 4 - r, b / 4 - r, r * 2, r * 2); };
    spot(0, 0, R * 2.1); spot(-26, 6, R * 1.6); spot(24, 6, R * 1.6); spot(4, -34, R * 1.7); for (let i = 0; i < N * N; i++) if (this.been[i]) spot(O + (i % N + .5) * C, O + ((i / N | 0) + .5) * C, R);
    const f = document.createElement('canvas'); f.width = W; f.height = H; const z = f.getContext('2d'); z.drawImage(m, 0, 0, W, H); z.globalCompositeOperation = 'source-in'; z.drawImage(this.im, 0, 0, W, H);
    x.globalAlpha = .2; x.drawImage(this.im, 0, 0, W, H); x.globalAlpha = 1; x.drawImage(f, 0, 0);
    const s = Math.max(12, Math.min(19, W / q / 74)) * q; x.textAlign = 'center'; x.font = `600 ${s}px Gotisch, serif`; x.lineJoin = 'round'; const put = (n, X, Z, dy = 0) => { const [a, b] = at(X, Z); x.lineWidth = s * .3; x.strokeStyle = '#0a0706e6'; x.strokeText(n, a, b + dy); x.fillStyle = '#f0d9a4'; x.fillText(n, a, b + dy); };
    put('Bell Square', 0, 4, s * 1.7); for (const [n, , X, Z] of this.zones) if (this.found.has(n)) put(n, X, Z);
    { const [a, b] = at(this.g.pos.x, this.g.pos.z), r = s * .42; x.fillStyle = '#ff5b3c'; x.strokeStyle = '#1a0a06'; x.lineWidth = r * .5; x.beginPath(); x.moveTo(a, b); x.arc(a, b - s * 1.5, r * 1.25, Math.PI * .8, Math.PI * 2.2); x.closePath(); x.stroke(); x.fill(); x.fillStyle = '#ffe9b8'; x.beginPath(); x.arc(a, b - s * 1.5, r * .5, 0, 7); x.fill(); }
    $('m-n').textContent = `${this.found.size} of ${this.zones.length} places found`;
  }
}
