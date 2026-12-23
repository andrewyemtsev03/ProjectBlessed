// ui.js: caption boxes, damage lettering, cooldowns, buttons. Plain DOM over the canvas.
import * as THREE from 'three';
const $ = i => document.getElementById(i);
export class UI {
  constructor(cam) { this.cam = cam; this.pops = []; this.bars = new Map(); this.capT = 0; this.zone = null; this.seen = {}; this.v = new THREE.Vector3(); }
  project(x, y, z) { const v = this.v.set(x, y, z).project(this.cam); return [(v.x * .5 + .5) * innerWidth, (.5 - v.y * .5) * innerHeight, v.z < 1]; }
  pop(x, y, z, text, cls, life, rise) { if (this.pops.length > 40) this.pops.shift().e.remove(); const e = document.createElement('span'); e.className = cls; e.textContent = text; $('pops').append(e); this.pops.push({ e, x, y, z, t: 0, life, rise, dx: (Math.random() - .5) * 60, r: (Math.random() - .5) * 16 }); }
  damage(x, y, z, n, crit) { this.pop(x, y, z, n, crit ? 'crit' : '', .85, 66); }
  deny(id) { const e = $('s-' + id); e.classList.remove('no'); void e.offsetWidth; e.classList.add('no'); }
  caption(z) { $('cap').querySelector('h2').textContent = z.n; $('cap').querySelector('p').textContent = z.d; $('cap').classList.add('on'); this.capT = 5.5; }
  update(dt, g) {
    for (const p of [...this.pops]) { p.t += dt / p.life; if (p.t >= 1) { p.e.remove(); this.pops.splice(this.pops.indexOf(p), 1); continue; } const [x, y] = this.project(p.x, p.y, p.z), k = p.t, s = k < .12 ? .5 + k / .12 * .75 : 1.25 - Math.min(1, (k - .12) / .15) * .25; p.e.style.transform = `translate(${x + p.dx * k}px,${y - p.rise * (1 - (1 - k) ** 2)}px) translate(-50%,-100%) rotate(${p.r}deg) scale(${s})`; p.e.style.opacity = k > .7 ? (1 - k) / .3 : 1; }
    for (const d of g.dummies) { let b = this.bars.get(d); if (d.bar > 0 && !d.dead) { if (!b) { b = document.createElement('div'); b.style.position = 'absolute'; b.innerHTML = '<div class="bar"><i></i></div>'; $('pops').append(b); this.bars.set(d, b); } const [x, y] = this.project(d.x, 2.75, d.z); b.style.transform = `translate(${x}px,${y}px)`; b.firstChild.firstChild.style.width = Math.max(0, d.hp / d.max * 100) + '%'; } else if (b) { b.remove(); this.bars.delete(d); } }
    $('s-toll').querySelector('u').style.setProperty('--c', g.cd.toll / 5); $('s-dodge').querySelector('u').style.setProperty('--c', g.cd.dodge / .75);
    if (this.capT > 0 && (this.capT -= dt) <= 0) $('cap').classList.remove('on');
    const p = g.pos; let z = null; for (const q of g.T.zones) if (q.t(p.x, p.z)) z = q; if (z && z !== this.zone) { this.zone = z; if (!this.seen[z.n] || performance.now() - this.seen[z.n] > 45000) { this.seen[z.n] = performance.now(); this.caption(z); } }
  }
}
