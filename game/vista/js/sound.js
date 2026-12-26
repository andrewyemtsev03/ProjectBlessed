// The sound of the Vista: a frozen mountain shrine in a storm. Web Audio, no libraries.
// Real-world sound only. Nothing in here is music, and nothing may become music.
//
//   import { createSound } from './js/sound.js';
//   const sound = createSound({ base: 'snd/' });            // folder that holds sounds.json, relative to the page
//   addEventListener('pointerdown', () => sound.start(), { once: true });
//   addEventListener('keydown', () => sound.start(), { once: true });
//   // every frame, dt in seconds:
//   sound.update(dt, state);
//
// createSound options, all but `base` optional:
//   volume   0..1, default 1
//   auto     true (default): the module places drips, snow slides, rock cracks and crows by itself at random.
//            The first time the game calls drip(), snowslide(), crack() or crow(), the module stops doing that one kind
//            and leaves it to the game, so a drip you see and a drip you hear are never two drips.
//   bridge   {pos, radius}  where the crevasse is heard from, default {pos:[0,0,0], radius:4} (the bridge deck centre)
//   alcove   {pos, radius}  the sheltered landing. Default: around the first fire in state.fires, radius 3.5
//
// state, every field optional. A position is a THREE.Vector3, any {x,y,z}, or [x,y,z], in metres, +X screen right:
//   listener   the followed figure (not the camera, which is high above)
//   right      the camera's right on the ground, {x,z}; only needed if the camera can turn. Default {x:1,z:0}
//   wind       {strength 0..1, gust 0..1, direction}  direction: where the wind blows TO, as {x,z} (or a Vector3) or an
//              angle in radians (0 = +X, PI/2 = +Z). Let gust rise and fall over a second or more; each rise starts a gust.
//   fires      [{pos, intensity 0..1}]   keep the order stable from frame to frame; intensity 0 is a cold brazier
//   chains     [{pos, swing 0..1}]       how strongly it moves, not the momentary angle
//   ribbons    [{pos, flutter 0..1}]
//   lanterns   [{pos, swing 0..1}]       only if there are any; creaks
//   shelter    0..1, overrides the alcove muffling
//
// Methods:
//   start()            call inside a click or key handler. Returns a promise that resolves when everything is loaded. Safe to repeat.
//   update(dt, state)  safe to call before start()
//   footstep({pos, surface, weight})   surface: 'snow' | 'deepsnow' | 'wetstone' | 'stone'; weight 0..1.5, default 1. Call when the foot lands
//   drip(pos)  snowslide(pos)  crack(pos)  crow(pos, {wings:false})  wings(pos)
//   setVolume(v)  mute(bool)  dispose()
//   debug()            levels in dB per bus, live values, how often each group has played. For the test page.
//   ready, context     whether all sounds are loaded; the AudioContext

const clamp = (v, a = 0, b = 1) => v > a ? (v < b ? v : b) : a; // NaN becomes a
const mix = (a, b, t) => a + (b - a) * t;
const rnd = (a, b) => a + Math.random() * (b - a);
const smooth = t => (t = clamp(t), t * t * (3 - 2 * t));
const dB = v => Math.pow(10, v / 20);

function point(p) {
  if (!p) return null;
  const q = Array.isArray(p) || ArrayBuffer.isView(p) ? { x: +p[0], y: +p[1], z: +p[2] } : { x: +p.x, y: +(p.y ?? 0), z: +p.z };
  return Number.isFinite(q.x + q.y + q.z) ? q : null;
}

// How each group of recordings is played.
// lufs: how loud it is within `ref` metres (the files carry their own measured loudness, so this is the mix itself); far: silent beyond; rate/vary: random speed and level spread;
// wet: how much goes to the echo of the gorge; gap: shortest time between two of them, in seconds.
const KIND = {
  wind_gust:     { bus: 'wind',   lufs: -21, rate: .07, vary: 1.5 },
  fire_flare:    { bus: 'fire',   lufs: -27, ref: 2,   far: 26, rate: .1,  vary: 2,   wet: .05, gap: .8 },
  fire_pop:      { bus: 'fire',   lufs: -41, ref: 2,   far: 18, rate: .14, vary: 4,   wet: .03, gap: .09 },
  chain_creak:   { bus: 'detail', lufs: -30, ref: 2.5, far: 20, rate: .08, vary: 3,   wet: .12, gap: .9 },
  chain_clink:   { bus: 'detail', lufs: -33, ref: 2.5, far: 20, rate: .08, vary: 4,   wet: .12, gap: .35 },
  ribbon_flutter:{ bus: 'detail', lufs: -34, ref: 2,   far: 14, rate: .1,  vary: 3,   wet: .02, gap: .6 },
  ribbon_snap:   { bus: 'detail', lufs: -35, ref: 2,   far: 16, rate: .12, vary: 4,   wet: .05, gap: .3 },
  step_snow:     { bus: 'feet',   lufs: -27, ref: 4,   far: 30, rate: .05, vary: 1.5, wet: .02 },
  step_deepsnow: { bus: 'feet',   lufs: -26, ref: 4,   far: 30, rate: .05, vary: 1.5, wet: .02 },
  step_wetstone: { bus: 'feet',   lufs: -27, ref: 4,   far: 30, rate: .05, vary: 1.5, wet: .07 },
  step_stone:    { bus: 'feet',   lufs: -28, ref: 4,   far: 30, rate: .05, vary: 1.5, wet: .07 },
  drip:          { bus: 'detail', lufs: -33, ref: 2,   far: 13, rate: .12, vary: 4,   wet: .1,  gap: .12 },
  snowslide:     { bus: 'detail', lufs: -28, ref: 4,   far: 45, rate: .1,  vary: 2,   wet: .2,  gap: 3 },
  crack:         { bus: 'detail', lufs: -25, ref: 14,  far: 140,rate: .12, vary: 3,   wet: .3,  gap: 6 },
  crow:          { bus: 'detail', lufs: -27, ref: 8,   far: 90, rate: .05, vary: 2,   wet: .4,  gap: 2 },
  wings:         { bus: 'detail', lufs: -31, ref: 4,   far: 40, rate: .06, vary: 2,   wet: .1,  gap: 1 },
  lantern_creak: { bus: 'detail', lufs: -33, ref: 2,   far: 14, rate: .08, vary: 3,   wet: .04, gap: 1.2 },
};
const SURFACE = { snow: 'step_snow', deepsnow: 'step_deepsnow', wetstone: 'step_wetstone', stone: 'step_stone' };
const MAX_VOICES = 30, FIRE_SLOTS = 4;
const LIFT = 4.5; // dB on everything: the one number to turn if the whole scene should be louder or quieter

export function createSound({ base = 'snd/', volume = 1, auto = true, bridge, alcove } = {}) {
  if (!base.endsWith('/')) base += '/';
  const root = new URL(base, document.baseURI).href;
  const bridgeAt = point(bridge?.pos) || { x: 0, y: 0, z: 0 }, bridgeR = bridge?.radius ?? 4;
  const alcoveAt = point(alcove?.pos), alcoveR = alcove?.radius ?? 3.5;

  let ctx = null, starting = null, ready = false, dead = false, muted = false;
  let master, limiter, busses, echo, taps;
  const groups = {};             // name -> [{buffer, name}]
  const loops = {};              // name -> {buffer, start, end}
  const bags = {}, last = {}, played = {}, voices = new Set();
  const layer = {}, fireSlots = [];
  const live = { gust: 0, strength: 0, shelter: 0, crevasse: 0, fire: 0 };
  let ear = { x: 0, y: 0, z: 0 }, right = { x: 1, z: 0 }, toward = { x: 1, z: 0 };
  let armed = true, sinceGust = 99, tick = 0, foot = 1, unblock = null;
  const owned = {};              // detail kinds the game drives itself
  const wait = { drip: rnd(1, 4), snowslide: rnd(18, 45), crack: rnd(12, 40), crow: rnd(15, 50) };

  // Fetching needs no click, so it begins at once; decoding waits for start().
  const files = fetch(root + 'sounds.json').then(r => {
    if (!r.ok) throw new Error('sounds.json ' + r.status);
    return r.json();
  }).then(list => Promise.all(list.map(async s => {
    try {
      const r = await fetch(root + s.file);
      if (!r.ok) throw new Error(r.status);
      return { ...s, bytes: await r.arrayBuffer() };
    } catch (e) { console.warn('[sound] missing', s.file, e.message); return null; }
  }))).catch(e => { console.warn('[sound] no sounds:', e.message); return []; });

  // ---- the mixing desk -------------------------------------------------------------------------------------------

  function gainNode(v, to) { const g = ctx.createGain(); g.gain.value = v; if (to) g.connect(to); return g; }
  function glide(param, v, tau) { if (Number.isFinite(v)) param.setTargetAtTime(v, ctx.currentTime, tau); }

  function desk() {
    // Slow, soft limiter. The browser's compressor adds make-up gain of its own; `trim` takes it out again.
    limiter = ctx.createDynamicsCompressor();
    limiter.threshold.value = -9; limiter.knee.value = 6; limiter.ratio.value = 20; limiter.attack.value = .004; limiter.release.value = .28;
    const trim = gainNode(dB(-5.2), null);
    master = gainNode(0, limiter);
    limiter.connect(trim).connect(ctx.destination);
    busses = {}; taps = {};
    for (const [b, v] of Object.entries({ wind: 1, fire: 1, detail: 1, feet: 1, echo: .8 })) {
      busses[b] = gainNode(v, master);
      const a = taps[b] = ctx.createAnalyser(); a.fftSize = 8192; busses[b].connect(a);
    }
    const out = taps.out = ctx.createAnalyser(); out.fftSize = 8192; trim.connect(out);

    // The gorge: a few late slaps off the far wall and a dark tail. Made of noise, so it has no note of its own.
    const n = Math.floor(ctx.sampleRate * 3.2), ir = ctx.createBuffer(2, n, ctx.sampleRate);
    for (let c = 0; c < 2; c++) {
      const d = ir.getChannelData(c); let lp = 0;
      const slaps = [.11, .23, .37, .52, .81].map(t => [t + rnd(0, .03), rnd(.5, 1) * Math.exp(-t * 1.6)]);
      for (let i = 0; i < n; i++) {
        const t = i / ctx.sampleRate; let e = .16 * Math.exp(-t * 1.9) * smooth(t / .12);
        for (const [s, a] of slaps) if (t > s) e += a * Math.exp(-(t - s) * 42);
        lp += (Math.random() * 2 - 1 - lp) * mix(.5, .05, clamp(t / 1.6));
        d[i] = lp * e * clamp((3.2 - t) * 4);
      }
    }
    echo = ctx.createConvolver(); echo.buffer = ir; echo.connect(busses.echo);
  }

  // ---- where things are --------------------------------------------------------------------------------------------

  function place(pos, ref, far) {
    if (!pos) return { d: 0, gain: 1, cut: 20000, pan: 0 };
    const dx = pos.x - ear.x, dy = pos.y - ear.y, dz = pos.z - ear.z, d = Math.hypot(dx, dy, dz);
    const past = Math.max(0, d - ref);
    const side = dx * right.x + dz * right.z;
    return {
      d, gain: ref / (ref + past) * (1 - smooth((d - far * .6) / (far * .4))),
      cut: Math.max(700, 20000 * Math.exp(-past / 16)),      // air takes the top off first
      pan: clamp(side / (Math.hypot(dx, dz) + 3), -1, 1) * .85, // never hard left or right, and centred when close
    };
  }

  // ---- playing one recording ---------------------------------------------------------------------------------------

  // A shuffled bag per group: every variation is heard before one comes back, and never twice in a row.
  function pick(name) {
    const g = groups[name]; if (!g?.length) return null;
    const b = bags[name] ||= { left: [], last: -1 };
    if (!b.left.length) {
      b.left = g.map((_, i) => i).sort(() => Math.random() - .5);
      if (g.length > 1 && b.left.at(-1) === b.last) b.left.unshift(b.left.pop());
    }
    return g[b.last = b.left.pop()];
  }

  function play(name, { pos = null, level = 1, delay = 0, rate = 1, pan = 0, sweep = 0, into = null } = {}) {
    if (!ready || dead || ctx.state !== 'running' || !(level > 0)) return null;
    const k = KIND[name], now = ctx.currentTime;
    if (k.gap && now + delay - (last[name] ?? -99) < k.gap) return null;
    const at = place(pos, k.ref ?? 1, k.far ?? 1e9);
    if (at.gain < .004) return null;
    if (voices.size >= MAX_VOICES && k.bus !== 'feet') return null;
    const take = pick(name); if (!take) return null;
    last[name] = now + delay; played[name] = (played[name] || 0) + 1;

    const src = ctx.createBufferSource(); src.buffer = take.buffer;
    src.playbackRate.value = rate * (1 + rnd(-k.rate, k.rate));
    const lp = ctx.createBiquadFilter(); lp.type = 'lowpass'; lp.Q.value = .4; lp.frequency.value = Math.min(at.cut, ctx.sampleRate * .45);
    const g = gainNode(dB(k.lufs - take.lufs + rnd(-k.vary, k.vary)) * level * at.gain);
    const p = ctx.createStereoPanner(), side = clamp(at.pan + pan, -1, 1);
    p.pan.value = side;
    const secs = take.buffer.duration / src.playbackRate.value;
    if (sweep) { p.pan.setValueAtTime(clamp(side - sweep, -1, 1), now); p.pan.linearRampToValueAtTime(clamp(side + sweep, -1, 1), now + secs); }
    src.connect(lp).connect(g).connect(p).connect(into || busses[k.bus]);
    let send = null;
    if (k.wet) { send = gainNode(k.wet); g.connect(send); send.connect(echo); }
    voices.add(src);
    src.onended = () => { voices.delete(src); for (const x of [src, lp, g, p, send]) x?.disconnect(); };
    src.start(now + delay);
    return take.name;
  }

  // ---- things that sound all the time ------------------------------------------------------------------------------

  function loop(name, bus, rate = 1) {
    const l = loops[name]; if (!l) return null;
    const src = ctx.createBufferSource(); src.buffer = l.buffer; src.loop = true; src.loopStart = l.start; src.loopEnd = l.end; src.playbackRate.value = rate;
    const lp = ctx.createBiquadFilter(); lp.type = 'lowpass'; lp.Q.value = .3; lp.frequency.value = 8000;
    const g = gainNode(0), p = ctx.createStereoPanner();
    src.connect(lp).connect(g).connect(p).connect(busses[bus]);
    src.start(0, l.start + Math.random() * (l.end - l.start));   // never the same opening twice
    return {
      set(level, cut, pan, tau = .25) { glide(g.gain, level * l.trim, tau); glide(lp.frequency, clamp(cut, 60, ctx.sampleRate * .45), tau); glide(p.pan, clamp(pan, -1, 1), tau); },
      stop() { src.stop(); },
    };
  }

  function begin() {
    layer.wind = loop('wind_base', 'wind');
    layer.spray = loop('wind_spindrift', 'wind');
    layer.gorge = loop('wind_crevasse', 'wind');
    layer.gusts = gainNode(0); layer.gustCut = ctx.createBiquadFilter(); layer.gustCut.type = 'lowpass'; layer.gustCut.Q.value = .3; layer.gustCut.frequency.value = 12000;
    layer.gusts.connect(layer.gustCut).connect(busses.wind);
    ready = true;
    setMaster(1.2); // the storm comes up instead of switching on
  }

  function setMaster(tau = .08) { if (master) { master.gain.cancelScheduledValues(ctx.currentTime); glide(master.gain, muted || document.hidden ? 0 : volume * volume * dB(LIFT), tau); } }

  function onHide() {
    if (!ctx || dead) return;
    setMaster(.05);
    if (document.hidden) setTimeout(() => { if (document.hidden && !dead) ctx.suspend(); }, 300);
    else ctx.resume();
  }

  function start() {
    if (dead) return Promise.resolve();
    if (starting) { if (ctx.state === 'suspended' && !document.hidden) ctx.resume(); return starting; }
    ctx = new (window.AudioContext || window.webkitAudioContext)({ latencyHint: 'interactive' });
    desk();
    ctx.resume();
    // If the browser did not accept this as a click, the next real one will do.
    unblock = () => { if (ctx.state === 'suspended' && !document.hidden) ctx.resume(); };
    addEventListener('pointerdown', unblock); addEventListener('keydown', unblock);
    document.addEventListener('visibilitychange', onHide);
    return starting = files.then(list => Promise.all(list.filter(Boolean).map(async s => {
      try {
        const buffer = await ctx.decodeAudioData(s.bytes); s.bytes = null;
        if (s.loop) loops[s.group] = { buffer, start: s.loop[0], end: s.loop[1], trim: dB(-s.lufs) };
        else (groups[s.group] ||= []).push({ buffer, name: s.file, lufs: s.lufs });
      } catch (e) { if (!dead) console.warn('[sound] cannot decode', s.file, e.message); }
    }))).then(() => { if (!dead) begin(); });
  }

  // ---- every frame -------------------------------------------------------------------------------------------------

  // True on average `perSecond` times a second, at moments that follow no pattern.
  const chance = (perSecond, dt) => Math.random() < 1 - Math.exp(-perSecond * dt);

  // Nearest things matter most and there can be dozens, so pick one by how loud it would be here.
  function busiest(list, key, far) {
    let total = 0, chosen = null;
    for (const it of list || []) {
      const pos = point(it?.pos), move = clamp(it?.[key]); if (!pos || move < .04) continue;
      const w = move * Math.max(0, 1 - Math.hypot(pos.x - ear.x, pos.y - ear.y, pos.z - ear.z) / far); if (!w) continue;
      total += w; if (Math.random() * total < w) chosen = { pos, move };
    }
    return chosen && { ...chosen, total };
  }

  function update(dt, state) {
    state ||= {};
    if (!ready || dead || ctx.state !== 'running') return;
    dt = clamp(dt, 0, .1);
    ear = point(state.listener) || ear;
    const r = state.right; if (r && Number.isFinite(r.x + r.z)) { const l = Math.hypot(r.x, r.z) || 1; right = { x: r.x / l, z: r.z / l }; }
    const w = state.wind || {}, blow = w.direction;
    if (typeof blow === 'number' && Number.isFinite(blow)) toward = { x: Math.cos(blow), z: Math.sin(blow) };
    else if (blow) { const q = point(blow), l = q && Math.hypot(q.x, q.z); if (l) toward = { x: q.x / l, z: q.z / l }; }
    const across = toward.x * right.x + toward.z * right.z;   // -1 blows to the left of the screen, 1 to the right
    const gust = clamp(w.gust), strength = clamp(w.strength ?? .5);
    live.gust += (gust - live.gust) * (1 - Math.exp(-dt / (gust > live.gust ? .25 : .9)));
    live.strength += (strength - live.strength) * (1 - Math.exp(-dt / .5));

    // Shelter of the alcove, and how near the gorge is.
    const fires = (state.fires || []).map(f => ({ pos: point(f?.pos), heat: clamp(f?.intensity) }));
    const lee = alcoveAt || fires.find(f => f.pos && f.heat > .05)?.pos;
    live.shelter = Number.isFinite(state.shelter) ? clamp(state.shelter)
      : lee ? 1 - smooth((Math.hypot(lee.x - ear.x, lee.y - ear.y, lee.z - ear.z) - alcoveR) / 4) : 0;
    live.crevasse = 1 - smooth((Math.hypot(bridgeAt.x - ear.x, bridgeAt.z - ear.z) - bridgeR) / 14);

    sinceGust += dt;
    if (gust < .18) armed = true;
    if (gust > .28 && (armed || (gust > .5 && sinceGust > 4.5))) {
      armed = false; sinceGust = 0;
      play('wind_gust', { sweep: .6 * across, into: layer.gusts });
    }

    if ((tick -= dt) <= 0) { tick = .05; mixLayers(across, fires); }

    // Fire: small pops all the time, a flare when the wind gets into it.
    for (const f of fires) {
      if (!f.pos || f.heat < .05) continue;
      if (chance(.55 * f.heat * (1 + 2.5 * live.gust), dt)) play('fire_pop', { pos: f.pos, level: rnd(.5, 1) * mix(.6, 1, f.heat) });
      if (gust > .35 && chance(.5 * gust * f.heat, dt)) play('fire_flare', { pos: f.pos, level: mix(.45, 1, gust) * mix(.5, 1, f.heat) });
    }

    // Iron, cloth. How often follows how much of it moves around you, how loud follows how much that one moves.
    const busy = 1 + live.gust;
    const c = busiest(state.chains, 'swing', 20);
    if (c) {
      if (chance(.32 * busy * Math.min(2, c.total), dt)) play('chain_creak', { pos: c.pos, level: mix(.35, 1, c.move) });
      if (c.move > .2 && chance(.5 * busy * Math.min(2, c.total), dt)) play('chain_clink', { pos: c.pos, level: mix(.25, 1, c.move) });
    }
    const b = busiest(state.ribbons, 'flutter', 14);
    if (b) {
      if (chance(.6 * Math.min(2, b.total), dt)) play('ribbon_flutter', { pos: b.pos, level: mix(.25, 1, b.move), rate: mix(.9, 1.1, b.move) });
      if (b.move > .5 && chance(.7 * b.move * Math.min(1.5, b.total), dt)) play('ribbon_snap', { pos: b.pos, level: mix(.3, 1, b.move) });
    }
    const l = busiest(state.lanterns, 'swing', 14);
    if (l && chance(.35 * Math.min(1.5, l.total), dt)) play('lantern_creak', { pos: l.pos, level: mix(.4, 1, l.move) });

    if (auto) details(dt, fires);
  }

  // The numbers inside dB() are loudness in LUFS: what that layer alone would measure.
  function mixLayers(across, fires) {
    const s = live.strength, g = live.gust, lee = live.shelter;
    const open = mix(1, .5, lee);                            // the alcove takes the wind down and, more, its top
    layer.wind?.set(dB(mix(-38, -25, s) + 4 * g) * (s > .001 || g > .01 ? 1 : 0) * open, mix(2600, 13000, clamp(s * .6 + g * .6)) * mix(1, .16, lee), -.12 * across);
    layer.spray?.set(dB(mix(-50, -35, s) + 8 * g) * smooth((s + g) * 4) * mix(1, .25, lee), mix(6000, 16000, clamp(s + g)) * mix(1, .4, lee), .25 * across);
    layer.gorge?.set(dB(mix(-38, -28, clamp(s + .3 * g)) + 3 * g) * mix(.05, 1, live.crevasse) * mix(1, .6, lee), mix(350, 2200, live.crevasse), 0, .4);
    glide(layer.gusts.gain, g * mix(1, .5, lee), .12);
    glide(layer.gustCut.frequency, mix(14000, 2200, lee), .25);

    live.fire = 0;
    for (let i = 0; i < Math.min(FIRE_SLOTS, fires.length); i++) {
      const f = fires[i], at = f.pos && place(f.pos, 1.6, 30);
      const on = at && f.heat > .02 ? Math.pow(f.heat, .7) * at.gain : 0;
      if (on && !fireSlots[i]) fireSlots[i] = { crackle: loop('fire', 'fire', 1 + rnd(-.03, .03)), roar: loop('fire_roar', 'fire', 1 + rnd(-.04, .04)) };
      const slot = fireSlots[i]; if (!slot) continue;
      live.fire = Math.max(live.fire, on);
      // Close by it is bright and crackling; far off only the low part is left.
      const near = at ? Math.exp(-Math.max(0, at.d - 1.6) / 5) : 0;
      slot.crackle?.set(on * dB(-25 + 2 * g), mix(1100, 17000, near), at?.pan || 0, .15);
      slot.roar?.set(on * dB(-29 + 9 * g), mix(260, 1500, clamp(near * .6 + g * .5)), (at?.pan || 0) * .6, .15);
    }
    for (let i = fires.length; i < fireSlots.length; i++) { fireSlots[i]?.crackle?.set(0, 1000, 0); fireSlots[i]?.roar?.set(0, 300, 0); }
  }

  // The rare things. Gaps are drawn from a long-tailed random spread, so there is no rhythm to notice.
  function details(dt, fires) {
    const again = (least, mean) => least + -Math.log(1 - Math.random()) * mean;
    const around = (a, b, y) => { const t = rnd(0, Math.PI * 2), d = rnd(a, b); return { x: ear.x + Math.cos(t) * d, y: ear.y + y, z: ear.z + Math.sin(t) * d }; };
    if (!owned.drip && (wait.drip -= dt) <= 0) {
      wait.drip = again(.35, 2.6);
      const hot = fires.filter(f => f.pos && f.heat > .15), f = hot[Math.floor(Math.random() * hot.length)];
      if (f) play('drip', { pos: { x: f.pos.x + rnd(-2.8, 2.8), y: f.pos.y, z: f.pos.z + rnd(-2.8, 2.8) } });
    }
    if (!owned.snowslide && (wait.snowslide -= dt * (1 + 2 * live.gust)) <= 0) { wait.snowslide = again(22, 40); play('snowslide', { pos: around(5, 16, 3) }); }
    if (!owned.crack && (wait.crack -= dt) <= 0) { wait.crack = again(28, 45); play('crack', { pos: { x: bridgeAt.x + rnd(-25, 25), y: bridgeAt.y - rnd(12, 35), z: bridgeAt.z + rnd(-25, 25) }, rate: rnd(.8, 1) }); }
    if (!owned.crow && (wait.crow -= dt) <= 0) { wait.crow = again(45, 70); crowAt(around(12, 34, 9), Math.random() < .35); }
  }

  function crowAt(pos, wings) {
    play('crow', { pos, level: rnd(.7, 1) });
    if (wings) play('wings', { pos, delay: rnd(1.4, 2.6) });
  }

  // ---- what the game can call --------------------------------------------------------------------------------------

  return {
    start, update,
    footstep({ pos, surface = 'snow', weight = 1 } = {}) {
      foot = -foot;
      return play(SURFACE[surface] || 'step_snow', { pos: point(pos), level: clamp(weight, 0, 1.5), pan: .05 * foot });
    },
    drip(pos) { owned.drip = true; return play('drip', { pos: point(pos) }); },
    snowslide(pos) { owned.snowslide = true; return play('snowslide', { pos: point(pos) }); },
    crack(pos) { owned.crack = true; return play('crack', { pos: point(pos) }); },
    crow(pos, { wings = false } = {}) { owned.crow = true; crowAt(point(pos), wings); },
    wings(pos) { return play('wings', { pos: point(pos) }); },
    setVolume(v) { volume = clamp(+v); setMaster(); },
    mute(on = true) { muted = !!on; setMaster(); },
    dispose() {
      if (dead) return; dead = true; ready = false;
      document.removeEventListener('visibilitychange', onHide);
      if (unblock) { removeEventListener('pointerdown', unblock); removeEventListener('keydown', unblock); }
      ctx?.close();
    },
    debug() {
      const levels = {};
      for (const k in taps) {
        const a = new Float32Array(taps[k].fftSize); taps[k].getFloatTimeDomainData(a);
        let s = 0, p = 0; for (const v of a) { s += v * v; p = Math.max(p, Math.abs(v)); }
        levels[k] = { rms: 10 * Math.log10(s / a.length + 1e-12), peak: 20 * Math.log10(p + 1e-6) };
      }
      return { levels, ...live, voices: voices.size, played: { ...played }, limiting: limiter?.reduction ?? 0, variations: Object.fromEntries(Object.entries(groups).map(([k, v]) => [k, v.length])), loops: Object.keys(loops), taps };
    },
    get ready() { return ready; },
    get context() { return ctx; },
  };
}
