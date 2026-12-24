// fires.js: places to rest. Stand by one and it warms you; if you fall, you wake at the last one you rested at. From the map you can go from fire to fire.
const KEY = 'blessed.fires.1';
export class Fires {
  constructor(game, list, snd, hgt, keep, open) { // list: [name, x, z, radius, x and z of the place where he wakes]
    this.g = game; this.snd = snd; this.hgt = hgt; this.keep = keep; this.t = 0; this.stay = 0; this.F = list.map(([n, x, z, r, sx, sz]) => ({ n, x, z, r, sx: sx ?? x, sz: sz ?? z, lit: !!open })); this.last = null; game.fires = this;
    if (keep) try { for (const n of JSON.parse(localStorage.getItem(KEY)) || []) { const f = this.F.find(q => q.n === n); if (f) f.lit = true; } } catch { /* nothing kept */ }
  }
  wakeAt(f) { return [f.sx, this.hgt(f.sx, f.sz), f.sz]; }
  update(dt) {
    if ((this.t -= dt) > 0) return; this.t = .25; const g = this.g, p = g.pos; if (g.fallen) return; const f = this.F.find(f => Math.hypot(p.x - f.x, p.z - f.z) < f.r); if (!f) { this.stay = 0; return; }
    this.stay += .25; if (this.stay < .75 || this.last === f) return; this.last = f; f.lit = true; g.start = this.wakeAt(f); if (this.keep) try { localStorage.setItem(KEY, JSON.stringify(this.F.filter(q => q.lit).map(q => q.n))); } catch { /* private window */ }
    if (!g.told.fire) { g.told.fire = 1; g.ui.caption({ n: f.n, d: 'The fire knows you now. Fall, and you wake here. On the map you can go from fire to fire.' }, 5.5); } this.snd.light();
  }
  // may he leave now? Not while something is after him
  free() { const g = this.g, p = g.pos; return !g.fallen && !g.rite && !g.foes.some(f => !f.dead && f.on && !['sleep', 'coffin', 'home'].includes(f.state) && Math.hypot(f.x - p.x, f.z - p.z) < 16); }
  go(f) { const g = this.g; g.pos.set(...this.wakeAt(f)); g.vel = [0, 0]; g.kb = [0, 0]; g.path = g.goal = null; g.state = 'free'; g.dim = 1; g.safe = 1.5; this.last = f; g.start = this.wakeAt(f); if (g.herd) g.herd.t = 0; this.snd.town(); this.onGo?.(); }
}
