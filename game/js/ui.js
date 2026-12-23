// ui.js: caption boxes, damage lettering, cooldowns, buttons. Plain DOM over the canvas.
import * as THREE from 'three';
const $ = i => document.getElementById(i);
export class UI {
  constructor(cam) { this.cam = cam; this.pops = []; this.bars = new Map(); this.capT = 0; this.zone = null; this.seen = {}; this.v = new THREE.Vector3(); }
  project(x, y, z) { const v = this.v.set(x, y, z).project(this.cam); return [(v.x * .5 + .5) * innerWidth, (.5 - v.y * .5) * innerHeight, v.z < 1]; }
  pop(x, y, z, text, cls, life, rise) { if (this.pops.length > 40) this.pops.shift().e.remove(); const e = document.createElement('span'); e.className = cls; e.textContent = text; $('pops').append(e); this.pops.push({ e, x, y, z, t: 0, life, rise, dx: (Math.random() - .5) * 60, r: (Math.random() - .5) * 16 }); }
  damage(x, y, z, n, crit, cls = '') { this.pop(x, y, z, n, (crit ? 'crit ' : '') + cls, crit ? 1.1 : .75, crit ? 74 : 58); }
  caption(z, hold = 0) { if (!hold && this.hold > 0) return; this.hold = hold; $('cap').querySelector('h2').textContent = z.n; $('cap').querySelector('p').textContent = z.d; $('cap').classList.add('on'); this.capT = 5.5; }
  health(g) { const k = Math.max(0, g.hp / g.maxHp), n = Math.ceil(g.hp), wd = Math.round(g.P.ward); if (wd !== this.wd || g.P.cap !== this.wc) { this.wd = wd; this.wc = g.P.cap; this.hp = -1; $('ward').hidden = !(g.P.cap > 0); $('ward').style.transform = `scaleX(${Math.min(1, wd / Math.max(1, g.P.k.overflow ? g.maxHp : g.P.max))})`; } $('life').classList.toggle('low', k <= .25); if (n === this.hp) return; this.hp = n; $('hp').style.transform = $('hpl').style.transform = `scaleX(${k})`; $('hpn').textContent = `${n} / ${g.maxHp}` + (wd > 0 ? ` + ${wd}` : ''); $('life').setAttribute('aria-valuenow', n); }
  weapon(ranged, combo, secondary) {
    const alt = $('s-secondary');
    alt.hidden = !secondary;
    if (secondary) alt.querySelector('em:last-child').textContent = secondary.name;
    const button = $('s-slash'), label = button.querySelector('em:last-child');
    label.textContent = ranged ? 'Fire' : combo==='blood' ? 'Cleave' : combo==='dusk' ? 'Reap' : combo ? 'Fence' : 'Strike';
    const svg = button.querySelector('svg');
    this.swordIcon ??= svg.innerHTML;
    this.comboIcon = combo ? svg : null;
    delete svg.dataset.combo;
    if (combo) {
      svg.innerHTML = '<path d="M15 30L44 3 20 34Z" fill="#e7cdff"/><path d="M7 40L20 27M9 26Q17 27 22 37Q10 40 9 31" stroke="#edbb69" stroke-width="2" fill="none"/><path d="M16 31L13 18 19 22 23 18 23 25 31 26Z" fill="#bf80fd"/><g stroke="#ddb1ff" stroke-width=".7"><path d="M11 42l3 3-3 3-3-3Z"/><path d="M25 42l3 3-3 3-3-3Z"/><path d="M39 42l3 3-3 3-3-3Z"/></g>';
      if(combo==='blood') svg.innerHTML='<path d="M12 34L32 7 44 3 41 15 17 37Z" fill="#9e283c" stroke="#ffd1a6"/><path d="M5 41L40 8M7 23L24 39" stroke="#ff7364" stroke-width="3"/>'+svg.querySelector('g').outerHTML;
      if(combo==='dusk') svg.innerHTML='<path stroke="#ffd884" stroke-width="3" d="M9 39L33 6"/><path fill="#fa6aad" d="M22 6Q49 6 43 38Q39 16 22 13Z"/><circle cx="30" cy="11" r="6" fill="#221438" stroke="#ffba78" stroke-width="2"/>'+svg.querySelector('g').outerHTML;
      return;
    }
    svg.innerHTML = ranged ? '<path fill="#91eaff" d="M5 37L39 6 43 10 10 43Z M21 36L44 14 46 17 25 39Z"/><path fill="#fff" d="M37 3L39 10 47 12 40 14 38 21 35 14 29 12 36 10Z"/>' : this.swordIcon;
  }
  no(a) { const e = $('s-' + a); e.classList.remove('no'); void e.offsetWidth; e.classList.add('no'); }
  level(n) { const e = $('lvl'); e.textContent = 'Level ' + n; e.classList.remove('up'); void e.offsetWidth; e.classList.add('up'); }
  hurt() { const l = $('life'); l.classList.remove('jolt'); void l.offsetWidth; l.classList.add('jolt'); }
  update(dt, g) {
    const mana = $('mana');
    mana.hidden = !g.P.k.silver;
    if (!mana.hidden) mana.firstElementChild.style.transform = 'scaleX(' + g.mana / g.maxMana + ')';
    if (g.gear.weapon.secondary) {
      const alt=$('s-secondary');
      alt.querySelector('u').style.setProperty('--c',(g.cd.secondary||0)/g.gear.weapon.secondary.cooldown);
      if (alt.dataset.drops!==String(g.drops)) {
        alt.dataset.drops=g.drops;
        alt.querySelectorAll('circle').forEach((c,i)=>c.setAttribute('fill',i<g.drops?'#ff493c':'#401020'));
      }
    }
    if (this.comboIcon) {
      const n = g.sw.secondary ? 0 : g.state === 'slash' || g.far > 0 ? g.sw.stage : 0;
      if (this.comboIcon.dataset.combo !== String(n)) {
        this.comboIcon.dataset.combo = n;
        this.comboIcon.querySelectorAll('g path').forEach((p,i)=>p.setAttribute('fill',i<n ? '#f9d2ff' : '#392349'));
      }
    }
    for (const p of [...this.pops]) { p.t += dt / p.life; if (p.t >= 1) { p.e.remove(); this.pops.splice(this.pops.indexOf(p), 1); continue; } const [x, y] = this.project(p.x, p.y, p.z), k = p.t, s = k < .12 ? .5 + k / .12 * .75 : 1.25 - Math.min(1, (k - .12) / .15) * .25; p.e.style.transform = `translate(${x + p.dx * k}px,${y - p.rise * (1 - (1 - k) ** 2)}px) translate(-50%,-100%) rotate(${p.r}deg) scale(${s})`; p.e.style.opacity = k > .7 ? (1 - k) / .3 : 1; }
    this.health(g); for (const d of [...g.dummies, ...g.foes]) { let b = this.bars.get(d); const foe = !!d.home; if ((d.bar > 0 || d.doom > 0 || d.blessed > 0) && (!d.dead || foe) && d.on !== false && !g.fallen) { if (!b) { b = document.createElement('div'); b.style.position = 'absolute'; b.innerHTML = `<div class="bar${foe ? ' foe' : ''}"><i></i><s></s></div>`; $('pops').append(b); this.bars.set(d, b); } const [x, y] = foe ? this.project(d.x, d.y + (d.top || 3.3), d.z) : this.project(d.x, 2.75, d.z); b.style.transform = `translate(${x}px,${y}px)`; const h = Math.max(0, d.hp / d.max * 100), q = Math.min(h, (d.doom || 0) / d.max * 100), B = b.firstChild; B.classList.toggle('holy', d.blessed > 0); B.firstChild.style.width = h + '%'; B.lastChild.style.left = h - q + '%'; B.lastChild.style.width = q + '%'; } else if (b) { b.remove(); this.bars.delete(d); } }
    $('s-dodge').querySelector('u').style.setProperty('--c', g.P.k.ghost && g.rolls < 1 ? 0 : g.cd.dodge / g.P.rollBack);
    if (this.capT > 0 && (this.capT -= dt) <= 0) $('cap').classList.remove('on');
    const p = g.pos; let z = null; for (const q of g.T.zones) if (q.t(p.x, p.z)) z = q; if (this.hold > 0) this.hold -= dt; else if (z && z !== this.zone) { this.zone = z; if (!this.seen[z.n] || performance.now() - this.seen[z.n] > 45000) { this.seen[z.n] = performance.now(); this.caption(z); } }
  }
}
