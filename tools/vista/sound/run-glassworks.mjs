// Records the glassworks' demo from the real sound.js and measures the place.
//   node run-glassworks.mjs <folder with node_modules/playwright-core> <out folder> [demo|room|hero|glass|files]     -> glassworks-demo.wav, glassworks-breaks.wav, glassworks-page.png
import { open, save, ok, f, out, run } from './stage.mjs';
import fs from 'node:fs'; import path from 'node:path'; import { fileURLToPath } from 'node:url';
const start = async () => { const o = await open('glassworks.html'); await o.page.evaluate(() => __set({ self: false })); await o.page.click('#go'); await o.page.waitForFunction(() => __sound.ready, null, { timeout: 40000 }); return o; }, end = async (o, n) => { ok(n + ': no errors', !o.errors.length, o.errors.join('; ') || 'none'); await o.page.close(); };
run({
  async demo() {
    const o = await open('glassworks.html'), { page } = o; await page.click('#demo'); await page.waitForFunction(() => window.__demo > 0, null, { timeout: 40000 });
    const m = await page.evaluate(async () => { const P = await window.rec(['out'], 45); return { raw: window.wav(P), rate: __sound.context.sampleRate, steps: __steps, done: window.__done, at: window.__demo, played: __sound.debug().played }; }); save('glassworks-demo', m.raw, m.rate);
    const n = k => m.steps.filter(s => s?.includes('step_' + k)).length; ok('demo recorded', m.steps.length > 25 && m.steps.every(Boolean) && n('brick') > 8 && n('puddle') > 3 && n('shards') > 1 && n('grind') > 2, `${m.at.toFixed(1)} s, ${m.steps.length} steps: brick ${n('brick')}, puddle ${n('puddle')}, shards ${n('shards')} breaking, ${n('grind')} ground; same step twice in a row: ${m.steps.filter((s, i) => i && s === m.steps[i - 1]).length}`); console.log('     played', JSON.stringify(m.played)); await page.screenshot({ path: out + '/glassworks-page.png' }); await end(o, 'demo');
  },
  async room() {
    const o = await start(), { page } = o, at = (set, x, z, bus, s = 3) => page.evaluate(([set, x, z, bus, s]) => { __set({ self: false, ...set }); Object.assign(__ear, { x, z }); return window.db(bus, s, 1500); }, [set, x, z, bus, s]);
    const r = []; for (const rain of [1, .3, 0]) r.push(await at({ rain, gust: 0, strength: .4 }, 1, 5, ['wind'])); ok('rain in the hall, full / light / none', r[0].db > r[1].db + 3 && r[2].db < -70, r.map(v => f(v.db)).join(' / ') + ' dB');
    const k = []; for (const [x, z] of [[0, 8], [0, 0], [0, -5], [0, -7]]) k.push(await at({ rain: 1 }, x, z, ['fire'])); ok('the middle kiln, from 17 / 9 / 4 / 2 m', k.every((v, i) => !i || v.db > k[i - 1].db + .8) && k[3].db > k[0].db + 8, k.map(v => f(v.db)).join(' / ') + ' dB');
    const a = await at({}, 7.5, -6, ['fire']), b = await at({}, -7.5, -6, ['fire']), c = await at({ kilns: 0, rain: 0 }, 0, -7, ['fire']); ok('kilns turn with him / go out', a.side > 2 && b.side < -2 && c.db < -70, `right minus left ${f(a.side)} / ${f(b.side)} dB; out ${f(c.db)} dB`);
    const s = []; for (const [x, z] of [[1, 9], [0, 0], [0, -6.5]]) s.push(await at({ kilns: 1, rain: 1 }, x, z, ['out'], 4)); console.log('     standing at the entrance / in the middle / at the middle kiln: ' + s.map(v => f(v.db)).join(' / ') + ' dB rms out');
    const g = await page.evaluate(() => { __set({ gust: 1, strength: .9 }); const b = { ...__sound.debug().played }; return new Promise(r => setTimeout(() => { const p = __sound.debug().played; r([Object.fromEntries(Object.keys(p).filter(k => p[k] > (b[k] || 0)).map(k => [k, p[k] - (b[k] || 0)])), __sound.debug().voices]); }, 14000)); }); ok('14 s of full gust: roof, pipes, drips, kilns', ['roof_gust', 'beam_drip', 'kiln_tick', 'drop_sizzle'].every(k => g[0][k]), JSON.stringify(g[0]) + `, voices ${g[1]}`);
    await end(o, 'room');
  },
  async hero() {
    const o = await start(), { page } = o; await page.evaluate(() => __set({ self: false, gust: 0 }));
    for (const s of ['brick', 'puddle', 'shards', 'sand']) { const r = await page.evaluate(s => { const p = window.db(['feet'], 1.6); for (let i = 0; i < 3; i++) setTimeout(() => __sound.footstep({ surface: s, pos: __ear, weight: .95 }), 100 + i * 500); return p; }, s); ok('steps: ' + s, r.db > -60, `${f(r.db)} dB, peak ${f(r.peak)}`); }
    for (const k of ['roll', 'slide', 'fall', 'rise', 'drag']) for (const on of ['brick', 'shards']) { const r = await page.evaluate(([k, on]) => { const p = window.db(['feet'], 1.5); setTimeout(() => __sound.splash(k, { pos: __ear, surface: on }), 80); return p; }, [k, on]); ok(`hero: ${k} on ${on}`, r.db > -70, `${f(r.db)} dB, peak ${f(r.peak)}`); await page.waitForTimeout(200); }
    const s = await page.evaluate(async () => { const s = __sound, l = [], T = (p, on) => s.footstep({ pos: p, surface: on })?.replace(/.*step_|_\d+.mp3/g, ''); for (let i = 0; i < 150; i++) { l.push(s.footstep({ surface: 'brick', pos: [0, 0, 0] })); if (i % 15 === 14) await new Promise(r => setTimeout(r, 60)); }
      return { twice: l.filter((x, i) => i && x === l[i - 1]).length, kinds: new Set(l).size, where: { 'snow on a heap': T([6, 0, 8], 'snow'), 'wetstone in a puddle': T([-5, 0, -1], 'wetstone'), 'nothing said': T([0, 0, 0]), water: T([0, 0, 0], 'water'), sand: T([0, 0, 0], 'sand') }, no: s.splash('nonsense') === null && s.detail('gutter') === null && s.shatter('window') === null }; });
    ok('150 steps, none twice in a row', !s.twice && s.kinds === 20, s.kinds + ' variations used'); ok('the floor is found when the game names none of the hall’s own', Object.values(s.where).join() === 'shards,puddle,brick,puddle,sand' && s.no, JSON.stringify(s.where));
    const odd = await page.evaluate(async () => { const { createSound } = await import('../../../game/vista/js/sound.js'), l = []; for (const room of [undefined, {}, { kilns: [], puddles: [], shards: [], glass: [], timber: [], pipes: [], drips: [], slates: [] }, { kilns: 'x', puddles: [null, { pos: [1, 0, 1], radius: 2 }, [NaN, 0, 0]], center: 4 }]) { const s = createSound({ base: '../../../game/vista/snd/', place: 'glassworks', room }); await s.start(); for (let i = 0; i < 200; i++) s.update(.1, i % 2 ? { listener: [i % 9, 0, 1], kilns: i % 4 ? [1, 'a'] : NaN, rain: 'x', wind: { gust: i % 3 / 2 } } : null); l.push(s.ready && !!s.footstep({ pos: [1, 0, 1] })); s.dispose(); } return l; }); ok('empty and nonsense rooms are survived', odd.every(Boolean), odd.join());
    await end(o, 'hero');
  },
  async glass() {
    const o = await start(), { page } = o, list = ['flask', 'bottle', 'carboy', 'rack', 'scatter'];
    const m = await page.evaluate(async list => { Object.assign(__ear, { x: 0, z: 3 }); const p = window.rec(['out'], 19), l = []; let t = 500; for (const k of list) for (let i = 0; i < 2; i++) { const n = l.length, at = t; l.push(null); setTimeout(() => l[n] = __sound.shatter(k, { pos: [i ? 3 : -3, .8, 1] }), at); t += { rack: 4200, carboy: 2000 }[k] || 1200; } const P = await p; return { raw: window.wav(P), rate: __sound.context.sampleRate, l }; }, list); save('glassworks-breaks', m.raw, m.rate); ok('flask, bottle, carboy, rack, scatter, each left and right', m.l.every(Boolean), m.l.join(' ')); await end(o, 'glass');
  },
  async files() {
    const dir = path.resolve(fileURLToPath(import.meta.url), '../../../../game/vista/snd/glassworks'), list = JSON.parse(fs.readFileSync(dir + '/sounds.json')), gone = list.filter(d => !fs.existsSync(`${dir}/${d.file}`)), extra = fs.readdirSync(dir).filter(n => /\.(mp3|wav)$/.test(n) && !list.some(d => d.file === n));
    ok('every listed file is there and none lies about unlisted', !gone.length && !extra.length, `${list.length} files; missing ${gone.map(d => d.file).join() || 'none'}; unlisted ${extra.join() || 'none'}`);
    const o = await start(), v = await o.page.evaluate(() => { const d = __sound.debug(); return { v: d.variations, l: d.loops }; }), want = {}; for (const d of list) if (!d.loop && !d.ir) want[d.group] = (want[d.group] || 0) + 1;
    ok('and every one is loaded and decoded', Object.entries(want).every(([k, n]) => v.v[k] === n) && list.filter(d => d.loop).every(d => v.l.includes(d.group)), `${Object.values(want).reduce((a, b) => a + b)} single sounds in ${Object.keys(want).length} groups, loops ${v.l.join(', ')}`); await end(o, 'files');
  },
});
