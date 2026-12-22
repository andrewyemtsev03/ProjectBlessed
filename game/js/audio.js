// audio.js: every sound is synthesised here; nothing is loaded.
export class Sound {
  constructor() { this.on = true; }
  start() {
    if (this.c) return; const C = window.AudioContext || window.webkitAudioContext; if (!C) return; const c = this.c = new C(); this.out = c.createGain(); this.out.gain.value = this.on ? .8 : 0; const cp = c.createDynamicsCompressor(); this.out.connect(cp); cp.connect(c.destination);
    const n = c.sampleRate * 3, b = this.noise = c.createBuffer(1, n, c.sampleRate), d = b.getChannelData(0); for (let i = 0; i < n; i++) d[i] = Math.random() * 2 - 1;
    const bed = (type, f, q, g) => { const s = c.createBufferSource(); s.buffer = b; s.loop = true; const F = c.createBiquadFilter(); F.type = type; F.frequency.value = f; F.Q.value = q; const G = c.createGain(); G.gain.value = g; s.connect(F); F.connect(G); G.connect(this.out); s.start(0, Math.random() * 2); return G; };
    bed('bandpass', 2600, .4, .045); bed('lowpass', 420, .3, .085); this.fire = bed('bandpass', 900, .8, 0); this.wind = bed('bandpass', 260, 2.2, .06);
  }
  toggle() { this.on = !this.on; if (this.c) { this.c.resume(); this.out.gain.setTargetAtTime(this.on ? .8 : 0, this.c.currentTime, .05); } return this.on; }
  burst(type, f0, f1, q, g, t, delay = 0) { const c = this.c; if (!c) return; const T = c.currentTime + delay, s = c.createBufferSource(); s.buffer = this.noise; const F = c.createBiquadFilter(); F.type = type; F.Q.value = q; F.frequency.setValueAtTime(f0, T); F.frequency.exponentialRampToValueAtTime(f1, T + t); const G = c.createGain(); G.gain.setValueAtTime(0, T); G.gain.linearRampToValueAtTime(g, T + Math.min(.012, t * .2)); G.gain.exponentialRampToValueAtTime(.0008, T + t); s.connect(F); F.connect(G); G.connect(this.out); s.start(T, Math.random() * 2); s.stop(T + t + .05); }
  tone(f, f1, g, t, type = 'sine', delay = 0) { const c = this.c; if (!c) return; const T = c.currentTime + delay, o = c.createOscillator(), G = c.createGain(); o.type = type; o.frequency.setValueAtTime(f, T); o.frequency.exponentialRampToValueAtTime(f1, T + t); G.gain.setValueAtTime(0, T); G.gain.linearRampToValueAtTime(g, T + .006); G.gain.exponentialRampToValueAtTime(.0006, T + t); o.connect(G); G.connect(this.out); o.start(T); o.stop(T + t + .05); }
  swing(k = 0) { this.burst('bandpass', k === 2 ? 500 : 900, k === 2 ? 1500 : 2600, 1.4, .3, .2); }
  hit(hard) { this.tone(hard ? 130 : 170, 45, hard ? .55 : .36, .18); this.burst('bandpass', 1500, 500, .8, .34, .12); this.burst('highpass', 3200, 2000, .6, .1, .07); }
  smash() { for (let i = 0; i < 5; i++) this.burst('bandpass', 700 + Math.random() * 1700, 300, 2.5, .3, .07 + Math.random() * .08, i * .028); this.tone(140, 60, .3, .14); }
  bell(f = 98, g = .32, len = 5) { [[.5, .7, 1], [1, 1, .8], [1.19, .5, .6], [1.5, .34, .5], [2, .5, .42], [2.74, .22, .26], [3.76, .14, .18], [5.1, .08, .1]].forEach(([r, a, l]) => { this.tone(f * r, f * r * .998, g * a, len * l); this.tone(f * r * 1.004, f * r * 1.003, g * a * .5, len * l * .9); }); this.burst('bandpass', 2400, 900, 1, g * .6, .06); }
  thunder(d = 1) { this.burst('lowpass', 260, 60, .5, .55, 2.6, d); this.burst('lowpass', 140, 50, .5, .5, 3.6, d + .5); this.burst('bandpass', 700, 130, .6, .16, .5, d); }
  step(wet) { this.burst('bandpass', wet ? 1700 : 1000, 500, .9, wet ? .075 : .05, .07); this.tone(95, 60, .05, .05); }
  dodge() { this.burst('bandpass', 420, 1500, .9, .22, .26); this.burst('lowpass', 700, 200, .6, .16, .16, .26); }
  caw() { for (let i = 0; i < 2; i++) { this.tone(760, 520, .05, .16, 'sawtooth', i * .24); this.burst('bandpass', 1500, 1000, 5, .09, .16, i * .24); } }
  crackle(near) { if (!this.c) return; this.fire.gain.setTargetAtTime(near * .055, this.c.currentTime, .2); if (Math.random() < near * .16) this.burst('bandpass', 1800 + Math.random() * 2600, 1200, 4, near * .16, .025); }
}
