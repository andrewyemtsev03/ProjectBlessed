// Runs the listening room in a hidden, muted browser and measures what comes out.
//   node run-test.mjs <folder with node_modules/playwright-core> <out folder>
import { createRequire } from 'node:module'; import http from 'node:http'; import fs from 'node:fs'; import path from 'node:path'; import { fileURLToPath } from 'node:url';
const { chromium } = createRequire(path.resolve(process.argv[2]) + '/')('playwright-core'), out = path.resolve(process.argv[3]);
const root = path.resolve(fileURLToPath(import.meta.url), '../../../..'), type = { '.html': 'text/html', '.js': 'text/javascript', '.json': 'application/json', '.mp3': 'audio/mpeg' };
const server = http.createServer((q, r) => { const f = path.join(root, decodeURIComponent(q.url.split('?')[0])); if (!f.startsWith(root) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) return r.writeHead(404).end(); r.writeHead(200, { 'content-type': type[path.extname(f)] || 'application/octet-stream' }); fs.createReadStream(f).pipe(r); });
await new Promise(r => server.listen(0, '127.0.0.1', r)); const url = `http://127.0.0.1:${server.address().port}/tools/vista/sound/test.html`;
const browser = await chromium.launch({ headless: true, channel: 'msedge', args: ['--mute-audio'] }); let failed = 0; const lines = [];
const say = s => lines.push(s), ok = (name, good, seen) => { if (!good) failed++; say(`${good ? 'ok  ' : 'FAIL'} ${name}: ${seen}`); };
async function open(quiet = true, start = true) {
  const page = await (await browser.newContext({ viewport: { width: 1200, height: 1000 } })).newPage(), errors = []; page.on('pageerror', e => errors.push(e.message)); page.on('console', m => /error|warning/.test(m.type()) && !/favicon|404|ScriptProcessorNode is deprecated/.test(m.text()) && errors.push(m.text()));
  await page.goto(url); if (start) { await page.click('#go'); await page.waitForFunction(() => window.__sound.ready, null, { timeout: 30000 }); } if (quiet) await page.click('#auto');
  await page.evaluate(() => {
    window.set = o => Object.assign(window.__v, o);
    // stereo level and brightness of one bus over some seconds
    window.measure = async (bus, secs) => { const c = window.__sound.context, sp = c.createScriptProcessor(4096, 2, 2), L = [], R = []; sp.onaudioprocess = e => { L.push(e.inputBuffer.getChannelData(0).slice()); R.push(e.inputBuffer.getChannelData(1).slice()); };
      const tap = window.__sound.debug().taps[bus]; tap.connect(sp); sp.connect(c.destination); await new Promise(r => setTimeout(r, secs * 1000)); tap.disconnect(sp); sp.disconnect();
      let l = 0, r = 0, d = 0, n = 0, pk = 0; for (let i = 0; i < L.length; i++) for (let j = 1; j < 4096; j++) { const a = L[i][j], b = R[i][j]; l += a * a; r += b * b; d += (a - L[i][j - 1]) ** 2; pk = Math.max(pk, Math.abs(a), Math.abs(b)); n++; }
      const D = x => 10 * Math.log10(x + 1e-12); return { db: D((l + r) / 2 / n), side: D(r / n) - D(l / n), bright: Math.sqrt(d / (l + 1e-15)), peak: 20 * Math.log10(pk + 1e-6), L, R }; };
    window.level = async (bus, secs = 2.5, settle = 1500) => { await new Promise(r => setTimeout(r, settle)); const m = await window.measure(bus, secs); delete m.L; delete m.R; return m; };
  });
  return { page, errors };
}
const f = x => x.toFixed(1);
const jobs = {
  async state() {
    const { page, errors } = await open(), at = (o, bus) => page.evaluate(([o, b]) => { window.set(o); return window.level(b); }, [o, bus]);
    const w1 = await at({ strength: .1, gust: 0, fire: 40, bridge: 40, swing: 0, flutter: 0 }, 'wind'), w5 = await at({ strength: .5 }, 'wind'), w9 = await at({ strength: 1 }, 'wind'); ok('wind grows with strength .1 / .5 / 1', w5.db > w1.db + 2 && w9.db > w5.db + 2, [w1, w5, w9].map(x => f(x.db)).join(' / ') + ' dB');
    const g = await at({ strength: .5, gust: .9 }, 'wind'); ok('a gust swells the wind', g.db > w5.db + 5, `${f(w5.db)} -> ${f(g.db)} dB, brightness ${w5.bright.toFixed(3)} -> ${g.bright.toFixed(3)}`);
    const over = await at({ gust: 0, bridge: 0 }, 'wind'); ok('the crevasse is heard at the bridge', over.db > w5.db + 1, `40 m away ${f(w5.db)}, on the bridge ${f(over.db)} dB`);
    const lee = await at({ bridge: 40, fire: 1 }, 'wind'); ok('the alcove muffles the wind', lee.db < w5.db - 2 && lee.bright < w5.bright, `open ${f(w5.db)}, sheltered ${f(lee.db)} dB, brightness ${w5.bright.toFixed(3)} -> ${lee.bright.toFixed(3)}`);
    const worst = await at({ strength: 1, gust: 1, fire: 1, bridge: 0, swing: 1, flutter: 1 }, 'out'), lim = await page.evaluate(() => window.__sound.debug().limiting); ok('the worst storm stays under the ceiling', worst.peak < -.5, `peak ${f(worst.peak)} dB, level ${f(worst.db)} dB, limiter ${f(lim)} dB`);
    ok('no errors', !errors.length, errors.join('; ') || 'none');
  },
  async fire() {
    const { page, errors } = await open(), at = (o, bus) => page.evaluate(([o, b]) => { window.set(o); return window.level(b, 3); }, [o, bus]); const r = [];
    for (const d of [1, 5, 12, 25, 40]) r.push(await at({ strength: .4, fire: d }, 'fire')); ok('fire fades with distance 1 / 5 / 12 / 25 / 40 m', r.every((x, i) => !i || x.db < r[i - 1].db - 2), r.map(x => f(x.db)).join(' / ') + ' dB'); ok('and gets duller', r[3].bright < r[0].bright * .7, r.slice(0, 4).map(x => x.bright.toFixed(3)).join(' / ')); ok('and moves off to its own side (left)', r[2].side < -1, `right minus left ${f(r[2].side)} dB`);
    const g = await at({ fire: 2, gust: .9 }, 'fire'), c = await at({ gust: 0 }, 'fire'); ok('a gust makes it roar', g.db > c.db + 1.5, `${f(c.db)} -> ${f(g.db)} dB`); const cold = await at({ heat: 0 }, 'fire'); ok('a cold brazier is silent', cold.db < -80, f(cold.db) + ' dB'); ok('no errors', !errors.length, errors.join('; ') || 'none');
  },
  async events() {
    const { page, errors } = await open();
    for (const k of ['drip', 'snowslide', 'crack', 'crow', 'wings']) { await page.evaluate(() => window.set({ swing: 0, flutter: 0, side: 6, strength: .3 })); const m = page.evaluate(() => window.level('detail', 1.6, 0)); await page.waitForTimeout(60); await page.click('#b-' + k); const r = await m; ok(k, r.db > -75 && r.side > .5, `${f(r.db)} dB, peak ${f(r.peak)}, ${f(r.side)} dB more on its side`); await page.waitForTimeout(1400); }
    for (const s of ['snow', 'deepsnow', 'wetstone', 'stone']) { await page.click('#w-' + s); const r = await page.evaluate(() => window.level('feet', 2.2, 200)); await page.click('#w-' + s); ok('steps on ' + s, r.db > -55, `${f(r.db)} dB, peak ${f(r.peak)}`); }
    const q = await page.evaluate(() => { const a = []; for (let i = 0; i < 120; i++) a.push(window.__sound.footstep({ pos: [0, 0, 8], surface: 'snow' })); return a; }); ok('120 steps in a row, none the same as the one before', q.every((x, i) => x && x !== q[i - 1]) && new Set(q).size === 10, new Set(q).size + ' variations used');
    const still = await page.evaluate(async () => { window.set({ swing: 0, flutter: 0 }); const a = window.__sound.debug().played; await new Promise(r => setTimeout(r, 4000)); const b = window.__sound.debug().played; window.set({ swing: .9, flutter: .9 }); await new Promise(r => setTimeout(r, 7000)); const c = window.__sound.debug().played, n = (o, k) => o[k] || 0, K = ['chain_creak', 'chain_clink', 'ribbon_flutter', 'ribbon_snap']; return K.map(k => [k, n(b, k) - n(a, k), n(c, k) - n(b, k)]); });
    ok('chains and ribbons are quiet when still (4 s), alive when moving (7 s)', still.every(x => !x[1]) && still.reduce((s, x) => s + x[2], 0) > 5, still.map(x => `${x[0]} ${x[1]} -> ${x[2]}`).join(', ')); ok('no errors', !errors.length, errors.join('; ') || 'none');
  },
  async mix() {
    const { page, errors } = await open(false); await page.evaluate(() => window.set({ strength: .6, fire: 5, bridge: 9, swing: .3, flutter: .4 })); await page.click('#w-snow'); await page.waitForTimeout(1500);
    const m = await page.evaluate(async () => { const m = await window.measure('out', 40), n = m.L.length * 4096, i16 = new Int16Array(n * 2); let clip = 0; m.L.forEach((a, i) => a.forEach((x, j) => { i16[(i * 4096 + j) * 2] = x * 32767; i16[(i * 4096 + j) * 2 + 1] = m.R[i][j] * 32767; if (Math.abs(x) >= 1) clip++; })); const u = new Uint8Array(i16.buffer); let s = ''; for (let i = 0; i < u.length; i += 32768) s += String.fromCharCode(...u.subarray(i, i + 32768)); return { rate: window.__sound.context.sampleRate, clip, peak: m.peak, raw: btoa(s), played: window.__sound.debug().played }; });
    const pcm = Buffer.from(m.raw, 'base64'), h = Buffer.alloc(44); h.write('RIFF'); h.writeUInt32LE(36 + pcm.length, 4); h.write('WAVEfmt ', 8); h.writeUInt32LE(16, 16); h.writeUInt16LE(1, 20); h.writeUInt16LE(2, 22); h.writeUInt32LE(m.rate, 24); h.writeUInt32LE(m.rate * 4, 28); h.writeUInt16LE(4, 32); h.writeUInt16LE(16, 34); h.write('data', 36); h.writeUInt32LE(pcm.length, 40); fs.writeFileSync(out + '/mix.wav', Buffer.concat([h, pcm]));
    ok('40 s of storm, walking', !m.clip && m.peak < -.5, `peak ${f(m.peak)} dB, clipped samples ${m.clip}, played ${JSON.stringify(m.played)}`); await page.screenshot({ path: out + '/room.png' }); ok('no errors', !errors.length, errors.join('; ') || 'none');
  },
  async misuse() {
    const { page, errors } = await open(true, false); await page.route('**/crow_0*.mp3', r => r.abort());
    const r = await page.evaluate(async () => { const { createSound } = await import('/game/vista/js/sound.js'); const w = console.warn; let warned = 0; console.warn = () => warned++; const s = createSound({ base: '/game/vista/snd' });
      s.update(.016, {}); s.footstep({ pos: null }); s.mute(true); s.setVolume(.5); s.mute(false); return { early: s.ready, warned: (console.warn = w, window.__s = s, warned) }; });
    ok('calls before start do nothing', r.early === false, 'no throw'); await page.mouse.move(600, 900); await page.click('h1'); 
    const q = await page.evaluate(async () => { let warned = 0; const w = console.warn; console.warn = () => warned++; const s = window.__s, a = s.start(), b = s.start(); await Promise.all([a, b]); for (const st of [undefined, null, {}, { listener: [NaN, 0, 0], wind: { strength: NaN, gust: 'x', direction: { x: 0, z: 0 } }, fires: [null, { pos: null, intensity: 1 }, { pos: [1, 0, 1], intensity: NaN }], chains: [{}], ribbons: null }, { listener: [1, 0, 2], wind: { direction: 2.1 }, fires: [{ pos: new Float32Array([1, 0, 1]), intensity: 1 }] }]) for (let i = 0; i < 30; i++) s.update(i ? .016 : NaN, st);
      s.crow([3, 5, 0]); s.footstep(); await new Promise(r => setTimeout(r, 1200)); const lv = s.debug().levels.out.rms; s.mute(); await new Promise(r => setTimeout(r, 900)); const off = s.debug().levels.out.rms; s.mute(false); await new Promise(r => setTimeout(r, 900)); const on = s.debug().levels.out.rms; Object.defineProperty(document, 'hidden', { value: true, configurable: true }); document.dispatchEvent(new Event('visibilitychange')); await new Promise(r => setTimeout(r, 700)); const away = s.context.state; delete document.hidden; document.dispatchEvent(new Event('visibilitychange')); await new Promise(r => setTimeout(r, 900)); const back = s.context.state, bl = s.debug().levels.out.rms; s.dispose(); s.dispose(); s.update(.016, {}); s.footstep({}); console.warn = w; return { lv, off, on, warned, away, back, bl }; });
    ok('nonsense state, missing files, double start and use after dispose are survived', Number.isFinite(q.lv) && q.lv > -90, `${f(q.lv)} dB`); ok('mute and unmute', q.off < -80 && q.on > -70, `${f(q.off)} / ${f(q.on)} dB`); ok('a hidden tab goes silent and comes back', q.away === 'suspended' && q.back === 'running' && q.bl > -70, `${q.away} -> ${q.back}, ${f(q.bl)} dB`); const bad = errors.filter(e => !/ERR_FAILED|missing crow_/.test(e)); ok('no errors', !bad.length, bad.join('; ') || 'none');
  },
};
try { const want = process.argv.slice(4); const todo = Object.entries(jobs).filter(([k]) => !want.length || want.includes(k)); await Promise.all([0, 1].map(async () => { while (todo.length) { const [k, j] = todo.shift(); try { await j(); } catch (e) { failed++; say(`FAIL ${k} stopped: ${e.message.split('\n')[0]}`); } } })); /* two pages at a time, to be easy on memory */ }
finally { await browser.close(); server.close(); }
console.log(lines.join('\n') + `\n${failed ? failed + ' FAILED' : 'all passed'}`); process.exit(failed ? 1 : 0);
