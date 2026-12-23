// passives.js: what the tree does. Every number on it ends up here, and the rest of the game asks this file.
const R = Math.random, STUN = new Set(['dizzy', 'stagger', 'spent', 'reel']), AWAY = new Set(['sleep', 'home', 'seek', 'sound']), YOU = .8;
export const PER = 3, need = l => 100 + Math.max(0, l - 2) * 12; // points a level; what the next level costs
export class Passives {
  constructor(g) { this.g = g; this.roll = this.kill = this.hurt = this.borrow = this.grace = this.wardT = this.drip = 0; this.ward = 0; this.s = {}; this.k = {}; this.apply({}, {}); }
  v(k) {
    const base = this.s[k] || 0;
    // Conditional damage joins the shared attack and spell damage pool, including ranged hits.
    if (k !== 'ad') return base;
    if (this.k.strafe && Math.hypot(...this.g.vel) > 3) return base + 35;
    if (this.k.drawcut && this.roll > 2) return base + 60;
    return base;
  }
  apply(sum, keys) {
    const g = this.g, s = { ...sum }, k = this.k = keys, add = (a, n) => { s[a] = (s[a] || 0) + n; }, m = s.mi || 0, q = s.gr || 0, w = s.wi || 0; add('hp', m); add('sd', m * .3); add('cc', q * .6); add('ms', q * .08); add('mp', w); add('ed', w * .3); this.s = s;
    const r = g.maxHp ? g.hp / g.maxHp : 1, q0 = this.max ? this.ward / this.max : 1; let hp = (100 + this.v('hp')) * (1 + this.v('hpp') / 100) * (k.fasting ? 1.8 : 1) * (k.ghost ? .7 : 1), wd = this.v('wd'); if (k.vessel) { wd += (hp - 1) * 1.5; hp = 1; }
    g.maxHp = Math.round(hp); if (g.hp > 0) g.hp = Math.max(1, Math.min(g.maxHp, g.maxHp * r)); this.max = Math.round(wd); this.cap = k.overflow ? this.max + g.maxHp : this.max; this.ward = Math.min(this.cap, k.overflow ? this.ward : this.max * q0);
    const mr = g.maxMana ? g.mana / g.maxMana : 1; g.maxMana = Math.round((100 + this.v('mp')) * (k.borrowed ? .5 : 1)); g.mana = g.maxMana * mr; if (g.hero) { g.hero.rate = this.pace; g.hero.stride = this.speed; g.hero.long = this.reach; } if (g.ui) g.ui.hp = -1;
  }
  get pace() { return (this.g.gear.weapon.speed || 1) * (1 + this.v('sa') / 100) * (this.k.onecut ? .65 : 1); }
  get speed() { return 1 + this.v('ms') / 100; }
  get reach() { return (this.g.gear.weapon.reach || 1) * (1 + this.v('rg') / 100); }
  get quiet() { return this.k.silent ? 0 : Math.max(.25, 1 - this.v('qt') / 100); }
  get rollBack() { return .75 / (1 + this.v('rc') / 100) * (this.k.unbowed ? 2 : 1); }
  get rollFar() { return 1 + this.v('rd') / 100; }
  tier() { return Math.max(0, this.g.level - 2); }
  toughen(f) { f.max = f.hp = Math.round(f.max * (1 + .05 * this.tier())); }
  stunned(t) { return STUN.has(t.state) && !!t.home; }
  unaware(t) { return !!t.home && (AWAY.has(t.state) || t.blind > 0); }
  // everything that adds up, then everything that multiplies
  inc(t) { const h = t.hp / t.max; return this.v('ad') + (h < .35 ? this.v('lo') : 0) + (h > .9 ? this.v('fu') : 0) + (this.stunned(t) ? this.v('op') : 0) + (this.unaware(t) ? this.v('hs') : 0) + (this.roll > 0 ? this.v('rl') + this.g.gear.afterDodge(this.g.level) : 0) + (this.kill > 0 ? this.v('fk') : 0) + (this.hurt > 0 ? this.v('fh') : 0); }
  mult() { const k = this.k, g = this.g; let m = 1; if (k.noluck) m *= 1.4; if (k.silent) m *= .8; if (k.restless) m *= this.roll > 0 ? 1.5 : .75; if (k.wound) m *= 1 + .9 * (1 - g.hp / g.maxHp); if (k.duel) { let n = 0; for (const f of g.foes) if (!f.dead && f.on && Math.hypot(f.x - g.pos.x, f.z - g.pos.z) < 9) n++; m *= n > 1 ? .7 : 1.5; } if (k.lottery) m *= R() * 2.5; return m; }
  chance(t) { const k = this.k; if (k.noluck) return 0; const open = this.stunned(t) || t.blind > 0; if (k.dark) return open || this.unaware(t) ? 1 : 0; if (k.pendulum) return this.g.sw.dir < 0 ? 1 : 0; if (t.blind > 0) return 1; return Math.min(.95, (t.home ? (open ? .34 : .12) : .15) * (1 + this.v('cc') / 100)); }
  bite() { return 1 + (YOU + this.v('cd') / 100 + this.g.gear.critical(this.g.level)) * (this.k.dark ? 2 : 1); } // what a critical hit multiplies by
  sword(t) {
    if (this.k.tithe && t.hp < .35 * t.max) this.leech(6);
    const k = this.k, crit = R() < this.chance(t); let m = 1 + (this.v('sd') + this.inc(t) + (this.g.sw.dir < 0 ? this.v('bk') : 0) + (t.blessed > 0 ? this.v('vb') : 0)) / 100; m *= this.mult() * (k.onecut ? 2 : 1) * (k.severed ? 1.5 : 1) * (k.nails ? .7 : 1); let judged = false; if (k.judge && t.blessed > 0) { m *= 3; judged = true; }
    const g = this.g, hit = g.gear.hit(g.attack, k.vessel ? this.ward : g.hp);
    if (hit.spent) {
      if (k.vessel) { this.ward -= hit.spent; this.wardT = 3; } else g.hp -= hit.spent;
    }
    if (hit.heal) g.mend(hit.heal);
    return { dmg: Math.max(1, Math.round((31 + R() * 11) * m * hit.power * (crit ? this.bite() : 1))), crit, judged, twice: R() * 100 < this.v('dbl') };
  }
  // the blade has landed: what flows back
  took(dmg) { const g = this.g; this.leech(dmg * this.v('ls') / 100 + this.v('lh')); g.mana = Math.min(g.maxMana, g.mana + this.v('mh')); this.dealt(dmg); }
  dealt(dmg) { if (this.k.hollow) this.heal(dmg * .05, true); }
  element(kind, t) { return (1 + (this.v('ed') + this.v({ bless: 'bd', chaos: 'kd', fate: 'fd' }[kind]) + this.inc(t)) / 100) * this.mult() * (this.k.bloodprice ? 1.4 : 1); }
  leech(n) { if (n > 0) this.heal(n); }
  heal(n, own) {
    const g = this.g, k = this.k; if (g.fallen || n <= 0 || (k.hollow && !own)) return 0; n *= (1 + this.v('he') / 100) * (k.fasting ? .5 : 1); const top = k.wound ? Math.max(1, g.maxHp / 2) : g.maxHp, room = Math.max(0, top - g.hp), d = Math.min(room, n); g.hp += d; if (k.overflow && n > d) this.ward = Math.min(this.cap, this.ward + n - d); return d;
  }
  // a blow on its way in. Returns what is left for the flesh, or null if it never landed
  stand(dmg, from) {
    const g = this.g, k = this.k, p = g.pos; if (R() * 100 < Math.min(60, this.v('ev'))) { g.ui.pop(p.x, p.y + 2.5, p.z, 'Missed', 'heal', .9, 44); return null; }
    if (R() * 100 < Math.min(60, this.v('bl'))) { g.ui.pop(p.x, p.y + 2.5, p.z, 'Blocked', 'gold', .9, 44); g.snd.play('clank', { at: [p.x, p.z], far: 12, w: .1 }); this.prick(from); return null; }
    let d = dmg * (1 + .02 * this.tier()) * (1 - Math.min(75, this.v('dr')) / 100); if (k.statue) d *= Math.hypot(...g.vel) > 1 ? 1.15 : .6; if (k.silver) { const m = Math.min(g.mana, d * .5); g.mana -= m; g.rest = .8; d -= m; } this.wardT = 3; const w = Math.min(this.ward, d); this.ward -= w; d -= w; this.hurt = 5; this.prick(from); return d;
  }
  prick(from) { const n = this.v('th') * (this.k.nails ? 4 : 1), g = this.g; if (n <= 0) return; for (const f of g.foes) if (!f.dead && f.on && (f === from || (this.k.nails && Math.hypot(f.x - g.pos.x, f.z - g.pos.z) < 4))) g.smite(f, Math.round(n), 0, 0, { quiet: true, soft: true, cls: 'gold' }); }
  update(dt) {
    if (this.g.tree && this.g.worldId !== this.g.tree.sourceWorld) this.g.tree.setWorld(this.g.worldId);
    const g = this.g; for (const q of ['roll', 'kill', 'hurt', 'borrow', 'grace']) this[q] = Math.max(0, this[q] - dt); if (g.fallen) return; this.wardT -= dt; if (this.wardT <= 0 && this.ward < this.max && !this.k.overflow) this.ward = Math.min(this.max, this.ward + this.max * .25 * (1 + this.v('wr') / 100) * dt);
    if (this.v('hr') && g.hp < g.maxHp) this.heal(this.v('hr') * dt);
  }
}
