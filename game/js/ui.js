// ui.js: caption boxes, damage lettering, cooldowns, buttons. Plain DOM over the canvas.
import * as THREE from 'three';
const $ = i => document.getElementById(i);
export class UI {
  constructor(cam) { this.cam = cam; this.pops = []; this.bars = new Map(); this.capT = 0; this.zone = null; this.seen = {}; this.v = new THREE.Vector3(); }
  project(x, y, z) { const v = this.v.set(x, y, z).project(this.cam); return [(v.x * .5 + .5) * innerWidth, (.5 - v.y * .5) * innerHeight, v.z < 1]; }
  pop(x, y, z, text, cls, life, rise) { if (this.pops.length > 40) this.pops.shift().e.remove(); const e = document.createElement('span'); e.className = cls; e.textContent = text; $('pops').append(e); this.pops.push({ e, x, y, z, t: 0, life, rise, dx: (Math.random() - .5) * 60, r: (Math.random() - .5) * 16 }); }
  damage(x, y, z, n, crit) { this.pop(x, y, z, n, crit ? 'crit' : '', .85, 66); }
  caption(z, hold = 0) { if (!hold && this.hold > 0) return; this.hold = hold; $('cap').querySelector('h2').textContent = z.n; $('cap').querySelector('p').textContent = z.d; $('cap').classList.add('on'); this.capT = 5.5; }
  candles(g) { if (g.hp === this.hp) return; const L = $('life').children; for (let i = 0; i < L.length; i++) { const on = i < g.hp; if (this.hp !== undefined && on !== i < this.hp) { L[i].classList.remove('snuff', 'lit'); void L[i].offsetWidth; L[i].classList.add(on ? 'lit' : 'snuff'); } L[i].classList.toggle('out', !on); } $('life').setAttribute('aria-label', `${Math.max(0, g.hp)} of ${g.maxHp} candles burning`); this.hp = g.hp; }
  no(a) { const e = $('s-' + a); e.classList.remove('no'); void e.offsetWidth; e.classList.add('no'); }
  level(n) { const e = $('lvl'); e.textContent = 'Level ' + n; e.classList.remove('up'); void e.offsetWidth; e.classList.add('up'); }
  spell(k, s) { const e = $('s-spell'); e.hidden = false; e.querySelector('i').style.backgroundImage = `url(art/card_${k}.webp)`; e.dataset.k = k; e.querySelector('em+em').textContent = s.n; e.title = s.n; this.sp = s; $('p-spell').hidden = false; $('p-name').textContent = s.n; }
  hurt() { const l = $('life'); l.classList.remove('jolt'); void l.offsetWidth; l.classList.add('jolt'); }
  update(dt, g) {
    for (const p of [...this.pops]) { p.t += dt / p.life; if (p.t >= 1) { p.e.remove(); this.pops.splice(this.pops.indexOf(p), 1); continue; } const [x, y] = this.project(p.x, p.y, p.z), k = p.t, s = k < .12 ? .5 + k / .12 * .75 : 1.25 - Math.min(1, (k - .12) / .15) * .25; p.e.style.transform = `translate(${x + p.dx * k}px,${y - p.rise * (1 - (1 - k) ** 2)}px) translate(-50%,-100%) rotate(${p.r}deg) scale(${s})`; p.e.style.opacity = k > .7 ? (1 - k) / .3 : 1; }
    this.candles(g); for (const d of [...g.dummies, ...g.foes]) { let b = this.bars.get(d); const foe = !!d.home; if (d.bar > 0 && (!d.dead || foe) && d.on !== false && !g.fallen) { if (!b) { b = document.createElement('div'); b.style.position = 'absolute'; b.innerHTML = `<div class="bar${foe ? ' foe' : ''}"><i></i></div>`; $('pops').append(b); this.bars.set(d, b); } const [x, y] = foe ? this.project(d.x, d.y + 3.3, d.z) : this.project(d.x, 2.75, d.z); b.style.transform = `translate(${x}px,${y}px)`; b.firstChild.firstChild.style.width = Math.max(0, d.hp / d.max * 100) + '%'; } else if (b) { b.remove(); this.bars.delete(d); } }
    $('s-dodge').querySelector('u').style.setProperty('--c', g.cd.dodge / .75);
    if (this.sp) { const c = Math.max(0, g.cd.spell || 0) / this.sp.cool, e = $('s-spell'); e.querySelector('u').style.setProperty('--c', c); if (this.wasC > 0 && c <= 0) { e.classList.remove('rdy'); void e.offsetWidth; e.classList.add('rdy'); } this.wasC = c; }
    if (this.capT > 0 && (this.capT -= dt) <= 0) $('cap').classList.remove('on');
    const p = g.pos; let z = null; for (const q of g.T.zones) if (q.t(p.x, p.z)) z = q; if (this.hold > 0) this.hold -= dt; else if (z && z !== this.zone) { this.zone = z; if (!this.seen[z.n] || performance.now() - this.seen[z.n] > 45000) { this.seen[z.n] = performance.now(); this.caption(z); } }
  }
}
