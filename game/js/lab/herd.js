// herd.js: who lives in the wide world. There are many places where something waits, but only a few bodies.
// A body is lent to the places near you and taken back when you are far away. Who was killed stays dead for a while.
const NEAR = 42, FAR = 56, BACK = 300;

export class Herd {
  constructor(game, list, pool) { // list: [kind, x, z, face]; pool: the bodies of each kind
    this.g = game; this.L = list.map(([k, x, z, f]) => ({ k, x, z, f, dead: 0, b: null })); this.pool = pool; this.t = 0; this.now = 0; game.herd = this;
    for (const P of pool) for (const b of P) { b.place = null; b.show(false); b.x = b.home[0]; b.z = b.home[1]; }
  }
  lend(s, b) { this.drop(b); b.home = [s.x, s.z, s.f]; b.place = s; s.b = b; this.g.wakeUp(b); b.show(false); this.g.foes.push(b); }
  drop(b) { const s = b.place, F = this.g.foes, i = F.indexOf(b); if (i >= 0) F.splice(i, 1); b.show(false); b.tell = b.line = null; b.markK = 0; b.glow = 0; if (s) { if (b.dead && !s.dead) s.dead = this.now; s.b = null; b.place = null; } }
  update(dt) {
    this.now += dt; if ((this.t -= dt) > 0) return; this.t = .3; const p = this.g.pos, d = s => Math.hypot(s.x - p.x, s.z - p.z);
    for (const P of this.pool) for (const b of P) { const s = b.place; if (!s) continue; if (b.dead && !s.dead) s.dead = this.now + .01; if (Math.min(d(s), Math.hypot(b.x - p.x, b.z - p.z)) > FAR || (d(s) > FAR && b.state === 'sleep')) this.drop(b); }
    const want = this.L.filter(s => !s.b && d(s) < NEAR).sort((a, b) => d(a) - d(b)); for (const s of want) {
      if (s.dead) { if (this.now - s.dead > BACK && d(s) > 34) s.dead = 0; else continue; }
      const P = this.pool[s.k], b = P.find(b => !b.place) || P.find(b => b.dead && b.gone >= 1) || P.filter(b => !b.dead && b.state === 'sleep' && d(b.place) > d(s) + 9).sort((a, c) => d(c.place) - d(a.place))[0]; if (b) this.lend(s, b);
    }
  }
  // he fell: the bell calls everyone back, not only him
  rise() { for (const P of this.pool) for (const b of P) { this.drop(b); b.dead = false; } for (const s of this.L) s.dead = 0; this.t = 0; }
}
