// audio.js: recorded and mastered sounds (snd/), placed in the world. Nothing hisses in the background: between events there is only
// a quiet organ-and-glass drone, which can be turned off. Sources, all public domain (CC0): Kenney, Versilian Community Sample
// Library, SFX Kit by Wyzowl. The bronze is modelled on the partials of a real minor-third bell.
const SLOW = new Set(['town', 'wake', 'dying', 'thunder', 'ash', 'fallen', 'light', 'daze', 'knell', 'timber']), BED = .36, clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x)), R = Math.random;
const keep = { get(k) { try { return localStorage.getItem(k); } catch { return null; } }, set(k, v) { try { localStorage.setItem(k, v); } catch { /* private window */ } } };
export class Sound {
  constructor() { this.on = true; this.music = keep.get('pb-music') !== '0'; this.raw = {}; this.buf = {}; this.last = {}; this.rises = new Map(); this.live = 0; this.lx = this.lz = 0; this.rx = Math.SQRT1_2; this.rz = -Math.SQRT1_2; this.emb = 1; this.odd = 14; this.ready = this.fetch(); }
  async fetch() { try { const L = this.list = await (await fetch('snd/list.json')).json(), get = async (k, f) => { const b = await (await fetch('snd/' + f)).arrayBuffer(); if (this.c) await this.open(k, b); else this.raw[k] = b; }; await Promise.all([get('square', 'square.wav'), ...Object.entries(L).flatMap(([n, c]) => Array.from({ length: c }, (_, i) => get(n + i, `${n}${i}.${SLOW.has(n) ? 'mp3' : 'wav'}`)))]); await get('air', 'air.mp3'); } catch { /* the game plays on, silently */ } }
  async open(k, b) { try { this.buf[k] = await this.c.decodeAudioData(b); } catch { return; } if (k === 'square') this.room.buffer = this.buf.square; if (k === 'air') this.air(); }
  start() {
    if (this.c) return; const C = window.AudioContext || window.webkitAudioContext; if (!C) return; this.graph(new C({ latencyHint: 'interactive' })); for (const [k, b] of Object.entries(this.raw)) this.open(k, b); this.raw = {}; document.addEventListener('visibilitychange', () => document.hidden ? this.c.suspend() : this.c.resume());
  }
  graph(c) { // sounds -> ear -> master; a little of each goes through the square's echo; music is separate and steps back for the bells
    this.c = c; const g = v => { const n = c.createGain(); n.gain.value = v; return n; }, comp = (t, r, k, a, l) => { const n = c.createDynamicsCompressor(); n.threshold.value = t; n.ratio.value = r; n.knee.value = k; n.attack.value = a; n.release.value = l; return n; };
    this.out = g(this.on ? 1 : 0); const glue = comp(-15, 2.2, 10, .012, .22), lim = comp(-2.5, 20, 0, .001, .09); this.out.connect(glue); glue.connect(lim); const top = g(.72); lim.connect(top); top.connect(c.destination); this.ear = c.createBiquadFilter(); this.ear.type = 'lowpass'; this.ear.frequency.value = 19000; this.ear.Q.value = .3; this.ear.connect(this.out);
    this.dry = g(1); this.dry.connect(this.ear); this.send = g(1); this.room = c.createConvolver(); const cut = c.createBiquadFilter(); cut.type = 'highpass'; cut.frequency.value = 150; const wet = g(.85); this.send.connect(this.room); this.room.connect(cut); cut.connect(wet); wet.connect(this.ear); this.bed = g(0); this.bed.connect(this.out);
  }
  toggle() { this.on = !this.on; if (this.c) { this.c.resume(); this.out.gain.setTargetAtTime(this.on ? 1 : 0, this.c.currentTime, .04); } return this.on; }
  toggleMusic() { this.music = !this.music; keep.set('pb-music', this.music ? '1' : '0'); if (this.c) this.bed.gain.setTargetAtTime(this.music ? BED : 0, this.c.currentTime, .5); return this.music; }
  air() { const s = this.c.createBufferSource(); s.buffer = this.buf.air; s.loop = true; s.loopStart = 1; s.loopEnd = 49; s.connect(this.bed); s.start(0, 1); this.bed.gain.setTargetAtTime(this.music ? BED : 0, this.c.currentTime, 2.5); }
  hush(to, s) { if (!this.c || !this.music) return; const T = this.c.currentTime, p = this.bed.gain; p.cancelScheduledValues(T); p.setTargetAtTime(to * BED, T, .03); p.setTargetAtTime(BED, T + s, .8); }
  listen(x, z, r) { this.lx = x; this.lz = z; this.rx = r[0]; this.rz = r[1]; }
  // one sound. at: where in the world [x, z]; g: extra loudness; r: speed; w: share of echo; off: start this far in; far: metres at which it has halved; pick: a given version
  play(n, { at = null, g = 1, r = 1, w = .14, off = 0, far = 9, pick = -1, wait = 0, vary = .035 } = {}) {
    const c = this.c, N = this.list?.[n]; if (!c || !N || this.live > 36) return null; let i = pick; if (i < 0) { i = R() * N | 0; if (N > 1 && i === this.last[n]) i = (i + 1 + (R() * (N - 1) | 0)) % N; if (N > 1 && i === this.last[n]) i = (i + 1) % N; } this.last[n] = i; const b = this.buf[n + i]; if (!b) return null;
    const T = c.currentTime + wait, s = c.createBufferSource(), G = c.createGain(); s.buffer = b; s.playbackRate.value = r * (1 + (R() * 2 - 1) * vary); let end = s, pan = 0, v = g * (1 + (R() * 2 - 1) * .1);
    if (at) { const dx = at[0] - this.lx, dz = at[1] - this.lz, d = Math.hypot(dx, dz); if (d > far * 4.5) return null; v /= 1 + (d / far) ** 1.8; w *= 1 + d / 7; pan = clamp((dx * this.rx + dz * this.rz) / 11, -.7, .7); if (d > 3) { const f = c.createBiquadFilter(); f.type = 'lowpass'; f.Q.value = .2; f.frequency.value = Math.max(700, 17000 * Math.exp(-(d - 3) / 11)); s.connect(f); end = f; } }
    G.gain.value = v; end.connect(G); let o = G; if (Math.abs(pan) > .02 && c.createStereoPanner) { o = c.createStereoPanner(); o.pan.value = pan; G.connect(o); } o.connect(this.dry); if (w > .01) { const S = c.createGain(); S.gain.value = w; o.connect(S); S.connect(this.send); } this.live++; s.vol = G.gain; s.onended = () => { this.live--; G.disconnect(); o.disconnect(); }; s.start(T, off); return s;
  }
  /* ---- the hero ---- */
  swing(d = 1) { this.play('swing', { pick: (d > 0 ? 0 : 3) + (this.sw = ((this.sw || 0) + 1 + (R() * 2 | 0)) % 3), w: .10 }); }
  cut(on, d, at, crit) { const r = d > 0 ? 1 : .95; this.play(on === 'wood' ? 'flesh' : on, { at, r, w: .16, far: 14, g: on === 'wood' ? .55 : 1 }); if (crit) this.play('crit', { at, w: .3, far: 14 }); }
  dent(d, at, crit) { this.play('dent', { at, r: d > 0 ? 1 : .944, g: crit ? 1.35 : 1, w: .30, far: 14, vary: .012 }); }
  smash(sack, at) { this.play(sack ? 'sack' : 'wood', { at, w: .2, far: 13 }); }
  step(soft) { this.play(soft ? 'grass' : 'stone', { g: (this.foot = !this.foot) ? 1.3 : 1.12, w: soft ? .05 : .20, vary: .06 }); }
  dodge() { this.play('roll', { w: .12 }); }
  light() { this.play('light', { w: .35, vary: 0 }); }
  // the ring goes through his skull: the world dulls, one glass note stays, and his heart is loud
  wound() { const c = this.c; if (!c) return; this.play('wound', { w: .1 }); this.play('daze', { w: .2, vary: .01, wait: .05 }); this.hush(.25, 1.4); const T = c.currentTime, F = this.ear.frequency; F.cancelScheduledValues(T); F.setValueAtTime(Math.max(500, F.value), T); F.exponentialRampToValueAtTime(620, T + .16); F.setValueAtTime(620, T + .55); F.exponentialRampToValueAtTime(19000, T + 1.9); }
  fallen() { this.play('fallen', { w: .4, vary: 0 }); this.hush(.05, 4); }
  /* ---- the Bellwraith ---- */
  wake(at) { this.play('wake', { at, w: .4, far: 12 }); }
  // the swell that leads into a blow and ends exactly on it: when a hit freezes the fight it stretches by as much, and it dies with him
  raise(sec, n, at, first, who) { const s = Math.min(1, sec), q = this.play('raise', { at, pick: clamp(n, 0, 2), off: 1 - s, w: .22, far: 11, vary: 0, wait: sec - s }); if (first) this.play('haul', { at, w: .15, far: 9 }); if (q) this.rises.set(who, { q, t: this.c.currentTime, left: s, r: 1 }); }
  hold(sec) { if (!this.c) return; const T = this.c.currentTime; for (const [k, o] of this.rises) { const left = o.left - (T - o.t) * o.r; if (left <= .004) { this.rises.delete(k); continue; } o.r = left / (left / o.r + sec); o.left = left; o.t = T; o.q.playbackRate.setValueAtTime(o.r, T); } }
  drop(who) { const o = this.rises.get(who); if (!o) return; this.rises.delete(who); o.q.vol.setTargetAtTime(0, this.c.currentTime, .03); }
  toll(n, crack, at, big) { this.play(crack > .42 ? 'tollc' : 'toll', { at, pick: n, g: .92 + big * .1, w: .34, far: 13, vary: .006 }); this.hush(.3, 1.6); }
  clank(v, at) { const T = this.c?.currentTime || 0; if (v < .05 || T - (this.ct || 0) < .09) return; this.ct = T; this.play('clank', { at, g: .25 + v * 1.1, w: .22, far: 7, vary: .008 }); }
  hum(at) { this.play('clank', { at, g: 1.2, w: .5, far: 12, vary: .006 }); }
  grunt(at) { this.play('grunt', { at, w: .25, far: 10, vary: .07 }); }
  tread(at) { this.play('tread', { at, w: .20, far: 7.5, vary: .05 }); }
  dying(at) { this.play('dying', { at, w: .4, far: 13 }); this.play('knell', { at, pick: 0, w: .4, far: 15, vary: 0 }); this.hush(.2, 3); }
  knell(at) { this.play('knell', { at, pick: 1, g: .7, w: .4, far: 14, vary: 0 }); }
  thud(v, at) { const T = this.c?.currentTime || 0; if (v < .16 || T - (this.ft || 0) < .15) return; this.ft = T; this.play('fall', { at, g: .2 + v * .9, w: .25, far: 10, vary: .02 }); }
  ash(at) { this.play('ash', { at, w: .4, far: 10 }); }
  /* ---- the town ---- */
  town() { this.play('town', { g: .62, w: .5, vary: 0 }); this.hush(.3, 4); }
  wings(at) { this.play('wings', { at, w: .15, far: 10, vary: .08 }); }
  thunder(wait) { this.play('thunder', { g: .42, w: .2, wait, vary: .08 }); }
  book() { this.play('book', { w: .04 }); }
  // single embers snapping in the nearest fire, and now and then a timber settling somewhere in the dark
  idle(dt, fire, d) { if (!this.c) return; if ((this.emb -= dt) < 0) { this.emb = .25 + R() * 1.5; if (d < 9) this.play('ember', { at: fire, g: .5 + R() * .7, w: .10, far: 4.5, vary: .2 }); } if ((this.odd -= dt) < 0) { this.odd = 16 + R() * 26; const a = R() * 6.28; this.play('timber', { at: [this.lx + Math.sin(a) * 9, this.lz + Math.cos(a) * 9], w: .5, far: 16, vary: .1 }); } }
}
