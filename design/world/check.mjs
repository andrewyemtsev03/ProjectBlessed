// node design/world/check.mjs      reads world.json, says what is wrong with it, and puts a fresh copy into index.html (for opening the page straight from the disk)
import fs from 'node:fs'; import vm from 'node:vm';
const at = f => new URL(f, import.meta.url), read = f => fs.readFileSync(at(f), 'utf8');
vm.runInThisContext(read('viewer.js')); const { faults, lay, sums, census, apart } = globalThis.WorldMath;
let W; try { W = JSON.parse(read('world.json')); } catch (e) { console.error('world.json is not valid JSON: ' + e.message); process.exit(1); }
const { bad, look } = faults(W);
for (const z of W.zones) { if (z.picture && !fs.existsSync(at(z.picture.file))) bad.push(`${z.name}: the picture ${z.picture.file} is missing`); if (z.status === 'built' && !fs.existsSync(at(`../../game/vista/js/place-${z.place}.js`))) bad.push(`${z.name}: there is no place "${z.place}" in game/vista`); }
for (const s of W.sizes) { const M = lay(W, s), t = sums(M); console.log(`${s.name}: radius ${s.radius} m, ${(t.full / 1e6).toFixed(2)} km2 (land ${(t.land / 1e6).toFixed(2)}), built ${t.built} m2 = ${(t.share * 100).toFixed(2)} %, rim ${Math.round(t.sprint)} s sprint / ${Math.round(t.run)} s run, ${Math.round(t.shores)} shore-sized zones to fill it, proposed zones = ${Math.round(t.propShores)} shores`); for (const q of M.islands) console.log(`  ${q.i.name}: ${Math.round(apart(q.ring, M.rim))} m of water to the mainland`); for (const q of M.zones) if (q.line) console.log(`  ${q.z.name}: ${Math.round(q.length)} m, ${Math.round(q.length / W.speeds.sprint)} s sprint / ${Math.round(q.length / W.speeds.run)} s run`); }
console.log(`${W.zones.length} zones:`, JSON.stringify(census(W)));
for (const q of look) console.log('look: ' + q); for (const q of bad) console.log('WRONG: ' + q);
if (bad.length) process.exit(1);
const page = read('index.html'), copy = JSON.stringify(W).replace(/</g, '\\u003c'), next = page.replace(/(<script type="application\/json" id="copy">)[\s\S]*?(<\/script>)/, (_, a, b) => a + copy + b);
if (next !== page) { fs.writeFileSync(at('index.html'), next); console.log('index.html has a fresh copy.'); } console.log('The layout is sound.');
