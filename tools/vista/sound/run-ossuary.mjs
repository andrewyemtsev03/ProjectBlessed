// Records the ossuary's demo from the real sound.js and measures the place.
//   node run-ossuary.mjs <folder with node_modules/playwright-core> <out folder> [demo|room|hero|glass|files]     -> ossuary-demo.wav, ossuary-breaks.wav, ossuary-page.png
import { open, save, ok, f, out, run } from './stage.mjs';
import fs from 'node:fs'; import path from 'node:path'; import { fileURLToPath } from 'node:url';
const start = async () => { const o = await open('ossuary.html'); await o.page.click('#go'); await o.page.waitForFunction(() => __sound.ready, null, { timeout: 40000 }); return o; }, end = async (o, n) => { ok(n + ': no errors', !o.errors.length, o.errors.join('; ') || 'none'); await o.page.close(); };
run({
  async demo() {
    const o = await open('ossuary.html'), { page } = o; await page.click('#demo'); await page.waitForFunction(() => window.__demo > 0, null, { timeout: 40000 });
    const m = await page.evaluate(async () => { const P = await window.rec(['out'], 47); return { raw: window.wav(P), rate: __sound.context.sampleRate, steps: __steps, done: window.__done, at: window.__demo, played: __sound.debug().played }; }); save('ossuary-demo', m.raw, m.rate);
    const n = k => m.steps.filter(s => s?.includes('step_' + k)).length; ok('demo recorded', m.steps.length > 25 && m.steps.every(Boolean) && ['tile', 'dust', 'bone', 'glass'].every(k => n(k) > 1), `${m.at.toFixed(1)} s, ${m.steps.length} steps: tile ${n('tile')}, dust ${n('dust')}, bone ${n('bone')} (${n('bone_snap')} snapping), glass ${n('glass')} (${n('glass_crack')} breaking); same step twice in a row: ${m.steps.filter((s, i) => i && s === m.steps[i - 1]).length}`); console.log('     played', JSON.stringify(m.played)); await page.screenshot({ path: out + '/ossuary-page.png' }); await end(o, 'demo');
  },
  async room() {
    const o = await start(), { page } = o, at = (set, x, z, bus, s = 4) => page.evaluate(([set, x, z, bus, s]) => { __set(set); Object.assign(__ear, { x, z }); return window.db(bus, s, 1500); }, [set, x, z, bus, s]);
    const q = []; for (const [x, z] of [[0, 3], [0, -10.4]]) q.push(await at({}, x, z, ['out'], 8)); ok('standing in the middle / at the wall: nearly silent, not silent', q.every(v => v.db > -56 && v.db < -36), q.map(v => f(v.db)).join(' / ') + ' dB rms out');
    const l = await at({}, 10.4, -2, ['fire']), r = await at({}, -10.4, -2, ['fire']), c = await at({}, 0, 0, ['fire']); ok('lamps grow at the wall and stand on their side', l.db > c.db + 1 && l.side > 1 && r.side < -1, `middle ${f(c.db)}, wall ${f(l.db)} dB; right minus left ${f(l.side)} / ${f(r.side)} dB`);
    await at({ lamps: 0 }, 0, 0, ['fire'], 1); const out = await at({ lamps: 0 }, 0, 0, ['fire'], 2); ok('lamps out', out.db < -75, f(out.db) + ' dB');
    const g = await page.evaluate(() => { __set({ lamps: 1 }); const b = { ...__sound.debug().played }; return new Promise(r => setTimeout(() => { const p = __sound.debug().played; r([Object.fromEntries(Object.keys(p).filter(k => p[k] > (b[k] || 0)).map(k => [k, p[k] - (b[k] || 0)])), __sound.debug().voices]); }, 30000)); }); ok('30 s of the place by itself', ['grit_fall', 'lamp_tick', 'lamp_breath', 'glass_tick', 'bone_shift'].every(k => g[0][k]), JSON.stringify(g[0]) + `, voices ${g[1]}`);
    const w = await page.evaluate(async () => { const s = __sound; __set({}); const p = window.pair("for (let i = 0; i < 3; i++) setTimeout(() => __sound.footstep({ surface: 'tile', pos: __ear }), 100 + i * 500)", 1.8); return p; }).catch(() => null); if (w) console.log('     room against step', JSON.stringify(w));
    await end(o, 'room');
  },
  async hero() {
    const o = await start(), { page } = o;
    for (const s of ['tile', 'dust', 'bone', 'glass']) { const r = await page.evaluate(s => { const p = window.db(['feet'], 1.6); for (let i = 0; i < 3; i++) setTimeout(() => __sound.footstep({ surface: s, pos: __ear, weight: .95 }), 100 + i * 500); return p; }, s); ok('steps: ' + s, r.db > -60, `${f(r.db)} dB, peak ${f(r.peak)}`); }
    for (const k of ['roll', 'slide', 'fall', 'rise', 'drag']) for (const on of ['tile', 'dust', 'bone', 'glass']) { const r = await page.evaluate(([k, on]) => { const p = window.db(['feet'], 1.5); setTimeout(() => __sound.splash(k, { pos: __ear, surface: on }), 80); return p; }, [k, on]); ok(`hero: ${k} on ${on}`, r.db > -70, `${f(r.db)} dB, peak ${f(r.peak)}`); await page.waitForTimeout(200); }
    const s = await page.evaluate(async () => { const s = __sound, l = [], T = (p, on) => s.footstep({ pos: p, surface: on })?.replace(/.*step_|_\d+.mp3/g, ''); for (let i = 0; i < 150; i++) { l.push(s.footstep({ surface: 'tile', pos: [0, 0, 0] })); if (i % 15 === 14) await new Promise(r => setTimeout(r, 60)); }
      return { twice: l.filter((x, i) => i && x === l[i - 1]).length, kinds: new Set(l).size, where: { 'snow in the middle': T([0, 0, 0], 'snow'), 'wetstone on bones': T([-8, 0, -4.5], 'wetstone'), 'nothing said': T([3, 0, 5]), 'in dust': T([6, 0, -6], 'water') }, no: s.splash('nonsense') === null && s.detail('gutter') === null && s.shatter('window') === null && s.shatter('carboy') === null && s.drip([0, 0, 0]) === null }; });
    ok('150 steps, none twice in a row', !s.twice && s.kinds === 20, s.kinds + ' variations used'); ok('the floor is found when the game names none of the ossuary’s own', /^glass(_crack)?,bone(_snap)?,tile,dust$/.test(Object.values(s.where).join()) && s.no, JSON.stringify(s.where));
    const odd = await page.evaluate(async () => { const { createSound } = await import('../../../game/vista/js/sound.js'), l = []; for (const room of [undefined, {}, { lamps: [], jars: [], stacks: [], roots: [], dust: [], bones: [], glass: [] }, { lamps: 'x', roots: [null, { pos: [1, 3, 1], radius: 2 }, [NaN, 0, 0]], center: 4, radius: 'big' }]) { const s = createSound({ base: '../../../game/vista/snd/', place: 'ossuary', room }); await s.start(); for (let i = 0; i < 200; i++) s.update(.1, i % 2 ? { listener: [i % 9, 0, 1], lamps: i % 4 ? [1, 'a'] : NaN, wind: { gust: i % 3 / 2 } } : null); l.push(s.ready && !!s.footstep({ pos: [1, 0, 1] })); s.dispose(); } return l; }); ok('empty and nonsense rooms are survived', odd.every(Boolean), odd.join());
    await end(o, 'hero');
  },
  async glass() {
    const o = await start(), { page } = o, list = ['belljar', 'reliquary', 'bones', 'splinters', 'scatter'];
    const m = await page.evaluate(async list => { Object.assign(__ear, { x: 0, z: 3 }); const p = window.rec(['out'], 19.5), l = []; let t = 500; for (const k of list) for (let i = 0; i < 2; i++) { const n = l.length, at = t; l.push(null); setTimeout(() => l[n] = __sound.shatter(k, { pos: [i ? 3 : -3, .8, 1] }), at); t += { bones: 3600 }[k] || 1400; } const P = await p; return { raw: window.wav(P), rate: __sound.context.sampleRate, l }; }, list); save('ossuary-breaks', m.raw, m.rate); ok('bell jar, reliquary, bones, splinters, scatter, each left and right', m.l.every(Boolean), m.l.join(' ')); await end(o, 'glass');
  },
  async files() {
    const dir = path.resolve(fileURLToPath(import.meta.url), '../../../../game/vista/snd/ossuary'), list = JSON.parse(fs.readFileSync(dir + '/sounds.json')), gone = list.filter(d => !fs.existsSync(`${dir}/${d.file}`)), extra = fs.readdirSync(dir).filter(n => /\.(mp3|wav)$/.test(n) && !list.some(d => d.file === n));
    ok('every listed file is there and none lies about unlisted', !gone.length && !extra.length, `${list.length} files; missing ${gone.map(d => d.file).join() || 'none'}; unlisted ${extra.join() || 'none'}`);
    const o = await start(), v = await o.page.evaluate(() => { const d = __sound.debug(); return { v: d.variations, l: d.loops }; }), want = {}; for (const d of list) if (!d.loop && !d.ir) want[d.group] = (want[d.group] || 0) + 1;
    ok('and every one is loaded and decoded', Object.entries(want).every(([k, n]) => v.v[k] === n) && list.filter(d => d.loop).every(d => v.l.includes(d.group)), `${Object.values(want).reduce((a, b) => a + b)} single sounds in ${Object.keys(want).length} groups, loops ${v.l.join(', ')}`); await end(o, 'files');
  },
});
