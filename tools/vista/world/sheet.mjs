// THE BUILD SHEET INTO THE GAME: takes what has to stand where out of design/world/first-green/stretches.json and writes it as game/vista/js/wild/dress/sheet.js (game/ never reads from design/). Words, minutes and sounds stay in the sheet.
//   node tools/vista/world/sheet.mjs          after every change of the sheet, or after the plan moved under it. Then reload the page; nothing else has to be baked
// It also says what does not fit: metres that no longer agree with the road, and landmarks nobody has laid yet (marks in dress/carved-road.js)
import {readFileSync,writeFileSync} from 'node:fs';import {fileURLToPath as F} from 'node:url';
const R=new URL('../../../',import.meta.url),S=JSON.parse(readFileSync(F(new URL('design/world/first-green/stretches.json',R)))),J=JSON.parse(readFileSync(F(new URL('game/vista/assets/world/grey.json',R)))),L=o=>JSON.stringify(o);
const t=S.stretches.map(s=>` ${s.id}:{name:${L(s.name)},piece:${s.piece},ways:${L(s.ways)},outline:${L(s.outline)},${s.paths?`\n  paths:${L(s.paths.map(({why,...p})=>p))},`:''}
  stands:[${(s.stands||[]).map(g=>L([g.stand,...g.at])).join(',')}],
  clearings:${L((s.clearings||[]).map(c=>({id:c.id,at:c.at,r:c.r})))},
  marks:[${(s.landmarks||[]).map(m=>L({id:m.id,at:m.at,size:m.size,asset:m.asset?.replace(/assets\//g,"").replace(/\.glb/g,""),faces:m.faces,on:m.on})).join(',\n   ')}],
  packs:${L((s.creatures||[]).map(c=>({id:c.id,kind:c.kind,count:c.count,at:c.at,r:c.r})))},chests:${L((s.chests||[]).map(c=>({id:c.id,at:c.at})))}}`);
writeFileSync(F(new URL('game/vista/js/wild/dress/sheet.js',R)),`/* Made by tools/vista/world/sheet.mjs out of design/world/first-green/stretches.json. Do not edit: change the sheet and run the tool again. Positions are metres of the plan.\n   stands: groups of plants, laid as groups.js says. marks: landmarks, laid as carved-road.js says. packs and chests: where they will be; nothing stands there yet */\nexport const SHEET={\n${t.join(',\n')}};\n`);
const road=J.ways.find(w=>w.name==='The Carved Road').line;let l=0;for(let i=1;i<road.length;i++)l+=Math.hypot(road[i][0]-road[i-1][0],road[i][1]-road[i-1][1]);
console.log(`${S.stretches.length} stretches, ${S.stretches.reduce((a,s)=>a+(s.stands||[]).length,0)} groups, ${S.stretches.reduce((a,s)=>a+(s.landmarks||[]).length,0)} landmarks`);if(S.road_m&&Math.abs(S.road_m-l)>5)console.log(`ATTENTION: the road is ${l.toFixed(0)} m long, the sheet counts ${S.road_m}`);
const {STRETCHES}=await import(new URL('game/vista/js/wild/dress/plan.js',R));for(const d of STRETCHES)for(const id of d.sheet||[])for(const m of S.stretches.find(s=>s.id===id).landmarks||[])if(!(m.id in(d.marks||{})))console.log('not laid: '+id+' / '+m.id);
