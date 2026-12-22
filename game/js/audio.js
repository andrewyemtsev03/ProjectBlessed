// audio.js: recorded sounds (snd/), placed in the world. Rule: every sound has something on screen that makes it. The only thing that
// runs all the time is the rain, a field recording. Sources: rain by alex36917 and thunder by Digifish music (CC BY, edited); all else
// is public domain (CC0): Kenney, Versilian Community Sample Library, SFX Kit by Wyzowl.
const db = x => 10 ** (x / 20), SLOW = new Set(['town', 'thunder', 'ash', 'fallen', 'light', 'knell', 'level', 'holy', 'void', 'weft', 'holyin', 'voidin', 'weftin', 'judge', 'sealed', 'sever', 'mend']), BED = db(-17.4), LOOP = db(-8), clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x)), R = Math.random;
const keep = { get(k) { try { return localStorage.getItem(k); } catch { return null; } }, set(k, v) { try { localStorage.setItem(k, v); } catch { /* private window */ } } };
export class Sound {
  constructor() { this.on = true; this.rain = keep.get('pb-rain') !== '0'; this.buf = {}; this.last = {}; this.rises = new Map(); this.live = 0; this.lx = this.lz = 0; this.rx = Math.SQRT1_2; this.rz = -Math.SQRT1_2; this.ready = this.fetch(); }
  // everything is fetched and decoded while the title is up, so the first click already has every sound. A file that fails is asked for
  // again, and never takes the others down with it
  async fetch() {
    const O = window.OfflineAudioContext || window.webkitOfflineAudioContext; if (!O) return; const dec = new O(2, 1, 44100), nap = t => new Promise(r => setTimeout(r, t));
    const take = async f => { for (let k = 0; ; k++) { try { const r = await fetch('snd/' + f); if (!r.ok) throw 0; return r; } catch { if (k > 4) return null; await nap(300 * 2 ** k); } } }, get = async (k, f) => { const r = await take(f); if (r) try { const b = await r.arrayBuffer(); if (k === 'square') this.echo = b.slice(0); this.buf[k] = await dec.decodeAudioData(b); this.wire(k); } catch { /* that one stays silent */ } };
    const r = await take('list.json'); if (!r) return; const L = this.list = await r.json(); await Promise.all([get('rain', 'rain.mp3'), get('square', 'square.wav'), ...Object.entries(L).flatMap(([n, c]) => Array.from({ length: c }, (_, i) => get(n + i, `${n}${i}.${SLOW.has(n) ? 'mp3' : 'wav'}`)))]);
  }
  wire(k) { if (!this.c || !this.buf[k]) return; if (k === 'square') { if (this.echo) this.c.decodeAudioData(this.echo).then(b => { this.room.buffer = b; }).catch(() => {}); this.echo = null; } // an echo must have the sample rate of the player's own sound card
    if (k === 'rain') this.pour(); }
  start() {
    if (this.c) return; const C = window.AudioContext || window.webkitAudioContext; if (!C) return; this.graph(new C({ latencyHint: 'interactive' })); this.wire('square'); this.wire('rain');
    // browsers may hold sound back at first or after a switch of tab: any click or key wakes it
    const wake = () => { if (!document.hidden && this.c.state !== 'running') this.c.resume(); }; wake(); for (const e of ['pointerdown', 'keydown']) addEventListener(e, wake, true); document.addEventListener('visibilitychange', () => document.hidden ? this.c.suspend() : this.c.resume());
  }
  graph(c) { // sounds -> master -> a ceiling that only catches the peaks; a little of each goes through the square's echo
    this.c = c; const g = v => { const n = c.createGain(); n.gain.value = v; return n; }, lim = c.createDynamicsCompressor(); lim.threshold.value = -4; lim.ratio.value = 20; lim.knee.value = 3; lim.attack.value = .001; lim.release.value = .08;
    this.out = g(this.on ? 1 : 0); this.out.connect(lim); const top = g(.88); lim.connect(top); top.connect(c.destination); this.dry = g(1); this.dry.connect(this.out);
    this.send = g(1); this.room = c.createConvolver(); this.send.connect(this.room); this.room.connect(this.out); this.bed = g(0); this.bed.connect(this.out);
  }
  toggle() { this.on = !this.on; if (this.c) { this.c.resume(); this.out.gain.setTargetAtTime(this.on ? 1 : 0, this.c.currentTime, .04); } return this.on; }
  toggleRain() { this.rain = !this.rain; keep.set('pb-rain', this.rain ? '1' : '0'); if (this.c) this.bed.gain.setTargetAtTime(this.rain ? BED : 0, this.c.currentTime, .3); return this.rain; }
  pour() { const s = this.c.createBufferSource(); s.buffer = this.buf.rain; s.loop = true; s.loopStart = .5; s.loopEnd = 60.5; s.connect(this.bed); s.start(0, .5 + R() * 55); this.bed.gain.setTargetAtTime(this.rain ? BED : 0, this.c.currentTime, 1.2); }
  listen(x, z, r) { this.lx = x; this.lz = z; this.rx = r[0]; this.rz = r[1]; }
  // one sound. at: where in the world [x, z]; g: extra loudness; r: speed; w: share of echo; off: start this far in; far: metres at which it has halved; pick: a given version
  play(n, { at = null, g = 1, r = 1, w = .08, off = 0, far = 9, pick = -1, wait = 0, vary = .035 } = {}) {
    const c = this.c, N = this.list?.[n]; if (!c || !N || this.live > 36) return null; let i = pick; if (i < 0) { i = R() * N | 0; if (N > 1 && i === this.last[n]) i = (i + 1 + (R() * (N - 1) | 0)) % N; if (N > 1 && i === this.last[n]) i = (i + 1) % N; } this.last[n] = i; const b = this.buf[n + i]; if (!b) return null;
    const T = c.currentTime + wait, s = c.createBufferSource(), G = c.createGain(); s.buffer = b; s.playbackRate.value = r * (1 + (R() * 2 - 1) * vary); let end = s, pan = 0, v = g * (1 + (R() * 2 - 1) * .1);
    if (at) { const dx = at[0] - this.lx, dz = at[1] - this.lz, d = Math.hypot(dx, dz); if (d > far * 4.5) return null; v /= 1 + (d / far) ** 1.8; w *= 1 + d / 12; pan = clamp((dx * this.rx + dz * this.rz) / 11, -.7, .7); if (d > 7) { const f = c.createBiquadFilter(); f.type = 'lowpass'; f.Q.value = .2; f.frequency.value = Math.max(3500, 19000 * Math.exp(-(d - 7) / 20)); s.connect(f); end = f; } }
    G.gain.value = v; end.connect(G); let o = G; if (Math.abs(pan) > .02 && c.createStereoPanner) { o = c.createStereoPanner(); o.pan.value = pan; G.connect(o); } o.connect(this.dry); if (w > .01) { const S = c.createGain(); S.gain.value = w; o.connect(S); S.connect(this.send); } this.live++; s.vol = G.gain; s.onended = () => { this.live--; G.disconnect(); o.disconnect(); }; s.start(T, off); return s;
  }
  /* ---- the hero ---- */
  swing(d = 1) { this.play('swing', { pick: (d > 0 ? 0 : 3) + (this.sw = ((this.sw || 0) + 1 + (R() * 2 | 0)) % 3), w: .05 }); }
  cut(on, d, at, crit) { const r = d > 0 ? 1 : .95; this.play(on === 'wood' ? 'flesh' : on, { at, r, w: .08, far: 14, g: on === 'wood' ? .55 : 1 }); if (crit) this.play('crit', { at, w: .12, far: 14 }); }
  dent(d, at, crit) { this.play('dent', { at, r: d > 0 ? 1 : .944, g: crit ? 1.35 : 1, w: .12, far: 14, vary: .012 }); }
  smash(sack, at) { this.play(sack ? 'sack' : 'wood', { at, w: .09, far: 13 }); }
  step(soft) { this.play(soft ? 'grass' : 'stone', { g: (this.foot = !this.foot) ? .6 : .53, w: .04, vary: .05 }); }
  dodge() { this.play('roll', { w: .05 }); }
  light() { this.play('light', { w: .15, vary: 0 }); }
  wound() { this.play('wound', { w: .06 }); }
  fallen() { this.play('fallen', { w: .15, vary: 0 }); }
  /* ---- the Bellwraith ---- */
  // the swell that leads into a blow and ends exactly on it: when a hit freezes the fight it stretches by as much, and it dies with him
  raise(sec, n, at, first, who) { const s = Math.min(1, sec), q = this.play('raise', { at, pick: clamp(n, 0, 2), off: 1 - s, w: .10, far: 11, vary: 0, wait: sec - s }); if (first) this.play('haul', { at, w: .06, far: 9 }); if (q) this.rises.set(who, { q, t: this.c.currentTime, left: s, r: 1 }); }
  hold(sec) { if (!this.c) return; const T = this.c.currentTime; for (const [k, o] of this.rises) { const left = o.left - (T - o.t) * o.r; if (left <= .004) { this.rises.delete(k); continue; } o.r = left / (left / o.r + sec); o.left = left; o.t = T; o.q.playbackRate.setValueAtTime(o.r, T); } }
  drop(who) { const o = this.rises.get(who); if (!o) return; this.rises.delete(who); o.q.vol.setTargetAtTime(0, this.c.currentTime, .03); }
  toll(n, crack, at, big) { this.play(crack > .42 ? 'tollc' : 'toll', { at, pick: n, g: .92 + big * .1, w: .18, far: 13, vary: .006 }); }
  clank(v, at) { const T = this.c?.currentTime || 0; if (v < .05 || T - (this.ct || 0) < .09) return; this.ct = T; this.play('clank', { at, g: .25 + v * 1.1, w: .10, far: 7, vary: .008 }); }
  hum(at) { this.play('clank', { at, g: 1.2, w: .2, far: 12, vary: .006 }); }
  tread(at) { this.play('tread', { at, w: .06, far: 7.5, vary: .05 }); }
  dying(at) { this.play('dying', { at, w: .15, far: 15, vary: 0 }); } // he is a bell: he breaks like one
  knell(at) { this.play('knell', { at, pick: 1, g: .8, w: .2, far: 14, vary: 0 }); }
  thud(v, at) { const T = this.c?.currentTime || 0; if (v < .16 || T - (this.ft || 0) < .15) return; this.ft = T; this.play('fall', { at, g: .2 + v * .9, w: .12, far: 10, vary: .02 }); }
  ash(at) { this.play('ash', { at, w: .1, far: 10 }); }
  /* ---- the left hand: one sound that lasts exactly as long as he holds it ---- */
  channel(k) {
    const c = this.c; if (!c) return; const T = c.currentTime; if (this.ch) { const { s, G } = this.ch; G.gain.cancelScheduledValues(T); G.gain.setTargetAtTime(0, T, .16); s.stop(T + 1.3); this.ch = null; } if (!k) return; const n = { bless: 'holy', chaos: 'void', fate: 'weft' }[k]; this.play(n + 'in', { w: .15, vary: .01 }); const b = this.buf[n + '0']; if (!b) return;
    const s = c.createBufferSource(), G = c.createGain(), S = c.createGain(); s.buffer = b; s.loop = true; s.loopStart = .5; s.loopEnd = 12.5; G.gain.value = 0; G.gain.setTargetAtTime(LOOP * .8, T, .07); S.gain.value = .06; s.connect(G); G.connect(this.dry); G.connect(S); S.connect(this.send); s.start(T, .5); this.ch = { s, G, t: T };
  }
  bend(r, g) { if (!this.ch || this.c.currentTime - this.ch.t < .15) return; const T = this.c.currentTime; this.ch.s.playbackRate.setTargetAtTime(r, T, .08); this.ch.G.gain.setTargetAtTime(g * LOOP, T, .08); }
  lash(at) { const T = this.c?.currentTime || 0; if (T - (this.lt || 0) < .055) return; this.lt = T; this.play('lash', { at, w: .05, far: 12, vary: .12, g: .7 + R() * .4 }); }
  /* ---- the town ---- */
  town() { this.play('town', { w: .2, vary: 0 }); }
  wings(at) { this.play('wings', { at, w: .06, far: 10, vary: .08 }); }
  thunder(wait) { this.play('thunder', { w: .05, wait, vary: .08 }); }
  book() { this.play('book', { w: .04 }); }
}
