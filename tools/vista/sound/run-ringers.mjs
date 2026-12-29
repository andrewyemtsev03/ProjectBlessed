// Records the gallery's demo from the real sound.js and measures the place.
//   node run-ringers.mjs <folder with node_modules/playwright-core> <out folder> [demo|room|told|hero|files]     -> ringers-demo.wav, ringers-page.png, room-*.wav, told-*.wav
import { open, save, ok, f, out, run } from './stage.mjs';
import fs from 'node:fs'; import path from 'node:path'; import { fileURLToPath } from 'node:url';
const start = async () => { const o = await open('ringers.html'); await o.page.click('#go'); await o.page.waitForFunction(() => __sound.ready, null, { timeout: 40000 }); await o.page.waitForTimeout(2500); return o; }, end = async (o, n) => { ok(n + ': no errors', !o.errors.length, o.errors.join('; ') || 'none'); await o.page.close(); };
const HOOKS = ['settle', 'clock_tick', 'clock_tock', 'clock_ratchet', 'rope_creak', 'body_brushed', 'body_struck', 'body_knocks'], SPOTS = { north: [3.4, -7.8], middle: [0, 0], south: [0, 9.6], landing: [-13, .2], stair: [-18, 0], passage: [-20.5, -6] };
run({
  async demo() {
    const o = await open('ringers.html'), { page } = o; await page.click('#demo'); await page.waitForFunction(() => window.__demo > 0, null, { timeout: 40000 });
    const m = await page.evaluate(async () => { const P = await window.rec(['out'], 52); return { raw: window.wav(P), rate: __sound.context.sampleRate, steps: __steps, done: window.__done, at: window.__demo, played: __sound.debug().played }; }); save('ringers-demo', m.raw, m.rate);
    ok('demo recorded', m.steps.length > 25 && m.steps.every(Boolean), `${m.at.toFixed(1)} s, ${m.steps.length} steps and touches; played ${JSON.stringify(m.played)}`); await page.screenshot({ path: out + '/ringers-page.png' }); await end(o, 'demo');
  },
  async room() {      // the clock and the bed, each by itself, from six spots
    await Promise.all(Object.entries(SPOTS).map(async ([n, [x, z]]) => { const o = await start(), m = await o.page.evaluate(async ([x, z]) => { Object.assign(__ear, { x, z }); await new Promise(r => setTimeout(r, 2500)); const c = __sound.context, [a, b] = await Promise.all([window.rec(['detail', 'echo'], 12), window.rec(['wind'], 12)]); return { a: window.wav(a), b: window.wav(b), rate: c.sampleRate }; }, [x, z]); save(`room-${n}-clock`, m.a, m.rate); save(`room-${n}-bed`, m.b, m.rate); await end(o, n); }));
  },
  async told() {      // every hook: a sound of its own, how long it lasts
    const o = await start(), m = await o.page.evaluate(async H => { __set({ clock: false }); await new Promise(r => setTimeout(r, 800)); const P = window.rec(['detail', 'echo'], H.length * 2.4 + 1), l = []; for (const k of H) { l.push(__sound.detail(k, /clock/.test(k) ? __clock : [-3.7, /rope|settle/.test(k) ? 7.6 : 1.2, 1])); await new Promise(r => setTimeout(r, 2400)); } return { l, raw: window.wav(await P), rate: __sound.context.sampleRate }; }, HOOKS);
    save('told-all', m.raw, m.rate); ok('every hook has its sound', m.l.every(Boolean), HOOKS.map((k, i) => k + ' > ' + m.l[i]).join(', '));
    const q = await o.page.evaluate(async () => { const n = p => __sound.debug().played[p] || 0, a = n('rope_creak'); for (let i = 0; i < 6; i++) { __sound.detail('rope_creak', [i * 2 - 5, 7.6, 0]); await new Promise(r => setTimeout(r, 150)); } return n('rope_creak') - a; }); ok('six ropes answer within a second: one to three are let through', q >= 1 && q <= 3, q); await end(o, 'told');
  },
  async hero() {
    const o = await start(), { page } = o; await page.evaluate(() => { __set({ clock: false }); });
    for (const s of ['wood', 'stone']) { const r = await page.evaluate(s => { const p = window.db(['feet'], 2.1); for (let i = 0; i < 4; i++) setTimeout(() => __sound.footstep({ surface: s, pos: __ear, weight: .95 }), 100 + i * 500); return p; }, s); ok('steps: ' + s, r.db > -60, `${f(r.db)} dB, peak ${f(r.peak)}`); }
    const s = await page.evaluate(async () => { const s = __sound, l = []; for (let i = 0; i < 150; i++) { l.push(s.footstep({ surface: 'wood', pos: [0, 0, 0] })); if (i % 15 === 14) await new Promise(r => setTimeout(r, 60)); } return { twice: l.filter((x, i) => i && x === l[i - 1]).length, kinds: new Set(l).size, other: [s.footstep({ surface: 'snow', pos: [0, 0, 0] }), s.footstep({ surface: 'wetstone', pos: [0, 0, 0] })], no: s.splash('roll', {}) === null && s.detail('gutter') === null && s.shatter('window') === null && s.drip([0, 0, 0]) === null }; });
    ok('150 steps, none twice in a row', !s.twice && s.kinds === 22, s.kinds + ' variations'); ok('any other floor is the stone of the stair; nothing drips or breaks', s.other.every(n => /step_stone/.test(n)) && s.no, s.other.join());
    const odd = await page.evaluate(async () => { const { createSound } = await import('../../../game/vista/js/sound.js'), l = []; for (const room of [undefined, {}, { center: [1, 0, 1], radius: 'big', shutters: [], arch: NaN }, { shutters: [null, [NaN, 0, 0], [3, 3, 3]], center: 4, height: -1 }]) { const s = createSound({ base: '../../../game/vista/snd/', place: 'ringers', room }); await s.start(); for (let i = 0; i < 200; i++) s.update(.1, i % 2 ? { listener: [-i % 24, 0, 1], wind: { gust: i % 3 / 2 } } : null); l.push(s.ready && !!s.footstep({ surface: 'wood', pos: [1, 0, 1] })); s.dispose(); } return l; }); ok('empty and nonsense rooms are survived', odd.every(Boolean), odd.join()); await end(o, 'hero');
  },
  async files() {
    const dir = path.resolve(fileURLToPath(import.meta.url), '../../../../game/vista/snd/ringers'), list = JSON.parse(fs.readFileSync(dir + '/sounds.json')), gone = list.filter(d => !fs.existsSync(`${dir}/${d.file}`)), extra = fs.readdirSync(dir).filter(n => /\.(mp3|wav)$/.test(n) && !list.some(d => d.file === n));
    ok('every listed file is there and none lies about unlisted', !gone.length && !extra.length, `${list.length} files; missing ${gone.map(d => d.file).join() || 'none'}; unlisted ${extra.join() || 'none'}`);
    const o = await start(), v = await o.page.evaluate(() => { const d = __sound.debug(); return { v: d.variations, l: d.loops }; }), want = {}; for (const d of list) if (!d.loop && !d.ir) want[d.group] = (want[d.group] || 0) + 1;
    ok('and every one is loaded and decoded', Object.entries(want).every(([k, n]) => v.v[k] === n) && list.filter(d => d.loop).every(d => v.l.includes(d.group)), `${Object.values(want).reduce((a, b) => a + b)} single sounds in ${Object.keys(want).length} groups, loops ${v.l.join(', ')}`); await end(o, 'files');
  },
});
