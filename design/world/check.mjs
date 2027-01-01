// node design/world/check.mjs      reads both layouts, says what is wrong with them, and puts fresh copies into index.html (for opening the page straight from the disk)
import fs from 'node:fs'; import vm from 'node:vm';
const at = f => new URL(f, import.meta.url), read = f => fs.readFileSync(at(f), 'utf8');
vm.runInThisContext(read('viewer.js')); const { faults, lay, sums, census, apart, numbers } = globalThis.WorldMath;
let page = read('index.html'), wrong = 0; const was = page;
for (const [file, id] of [['world.json', 'copy'], ['world-slices.json', 'copy-slices']]) {
  let W; try { W = JSON.parse(read(file)); } catch (e) { console.error(file + ' is not valid JSON: ' + e.message); process.exit(1); }
  const { bad, look } = faults(W); console.log(`\n${file}: ${W.name}`);
  for (const z of W.zones) { if (z.picture && !fs.existsSync(at(z.picture.file))) bad.push(`${z.name}: the picture ${z.picture.file} is missing`); if (z.status === 'built' && !fs.existsSync(at(`../../game/vista/js/place-${z.place}.js`))) bad.push(`${z.name}: there is no place "${z.place}" in game/vista`); }
  for (const s of W.sizes) { const M = lay(W, s), t = sums(M); console.log(`  ${s.name}: ${Object.entries(numbers(M)).map(([k, v]) => k + ' ' + v).join(', ')}; land ${(t.land / 1e6).toFixed(2)} km2, built ${t.built} m2 = ${(t.share * 100).toFixed(2)} %, proposed zones = ${Math.round(t.propShores)} shores`); for (const q of M.islands) if (q.q) console.log(`    ${q.i.name}: ${Math.round(apart(q.ring, M.rim))} m of water to the mainland`); if (s.id === W.recommended) for (const q of M.zones) if (q.line) console.log(`    ${q.z.name}: ${Math.round(q.length)} m`); }
  console.log(`  ${W.zones.length} zones:`, JSON.stringify(census(W))); for (const q of look) console.log('  look: ' + q); for (const q of bad) console.log('  WRONG: ' + q); wrong += bad.length;
  const copy = JSON.stringify(W).replace(/</g, '\\u003c'); page = page.replace(new RegExp(`(<script type="application/json" id="${id}">)[\\s\\S]*?(</script>)`), (_, a, b) => a + copy + b);
}
if (wrong) process.exit(1); if (page !== was) { fs.writeFileSync(at('index.html'), page); console.log('\nindex.html has fresh copies.'); } console.log('Both layouts are sound.');
