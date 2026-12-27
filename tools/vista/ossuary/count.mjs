// What stands in the room and what it costs: node count.mjs [n]
import f from 'node:fs';const A=new URL('../../../game/vista/assets/ossuary/',import.meta.url),j=n=>JSON.parse(f.readFileSync(new URL(n,A))),P=j('props/props.json'),D=j('props/dressing.json'),c={};for(const i of D.items){c[i.prop]??=0;c[i.prop]++}
const L=Object.entries(c).map(([k,n])=>[k,n,P[k].triangles,n*P[k].triangles]).sort((a,b)=>b[3]-a[3]);for(const l of L.slice(0,+(process.argv[2]||99)))console.log(...l);console.log('pieces',D.items.length,'triangles',L.reduce((a,l)=>a+l[3],0));
