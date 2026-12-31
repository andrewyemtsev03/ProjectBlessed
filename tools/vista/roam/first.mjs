// The first look: does the place come up, who lives in it, are the chests on ground he can reach, pictures of the grounds. node first.mjs [query]
import {roam,out} from './lib.mjs';import {mkdirSync} from 'node:fs';mkdirSync(out(''),{recursive:true});
const g=await roam({size:'1280x720',tier:'Medium',query:process.argv[2]});try{const {p}=g;
 console.log(JSON.stringify(await p.evaluate(()=>{const M=ROAM.M,A=FIGHT.arena,P=FIGHT.pos;return{count:M.count,hero:[P.x,P.y,P.z],packs:M.packs.map(k=>[k.id,k.mode,k.all.map(b=>[+b.x.toFixed(1),+b.z.toFixed(1),A.on(b.x,b.z,.2),b.role])]),lone:M.alone.map(l=>[l.id,l.mode,l.M.f.x,l.M.f.z,l.M.f.state]),chests:M.chests?.all.map(c=>{const f=[c.at.x+Math.sin(c.at.yaw)*1.1,c.at.z+Math.cos(c.at.yaw)*1.1];return[c.id,c.y,A.on(...f,.4),!!(A.line(P.x,P.z,...f,.45)||A.path(P.x,P.z,...f,.45))]})}})));
 await p.evaluate(()=>{VISTA.hold();VISTA.frames(20)});await p.screenshot({path:out('first-start.jpg'),quality:82});
 for(const [n,x,z] of [['west',-6,6],['gate',-4,-5],['wheel',5,4]]){await p.evaluate(([x,z])=>{ROAM.put(x,z);for(const k of ROAM.M.packs)for(const b of k.all)b.sure=-99;ROAM.run(1.5);VISTA.frames(8)},[x,z]);await p.screenshot({path:out('first-'+n+'.jpg'),quality:82})}
}finally{await g.end()}
