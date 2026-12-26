// Runs the painted game's own hero (game/js/hero.js, read only) without a browser and writes down what his skeleton and his weapon do. So the moves come from the game itself, with its timing.
import './modules.mjs';import fs from 'node:fs';import path from 'node:path';import {fileURLToPath,pathToFileURL} from 'node:url';const THREE=await import('three');
const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'../../..'),V=(x=0,y=0,z=0)=>new THREE.Vector3(x,y,z),Y=V(0,1,0);
export async function recorder(){
 globalThis.document??={createElement:()=>({getContext:()=>null,style:{}})};globalThis.createImageBitmap??=async()=>({width:4,height:4});const net=globalThis.fetch;globalThis.fetch=async u=>{const b=fs.readFileSync(path.join(root,'game',u));return{json:async()=>JSON.parse(b),blob:async()=>b}};
 const at=f=>import(pathToFileURL(path.join(root,'game/js',f)));const H=await at('hero.js');await H.loadHero();globalThis.fetch=net;const {weapons}=await at('items/equipment.js');
 // the three combo tables are private to fencing.js: read out of its text
 const text=fs.readFileSync(path.join(root,'game/js/items/fencing.js'),'utf8'),table=n=>Function(`return ${text.match(new RegExp(`const ${n} = (\\[[\\s\\S]*?\\n\\]);`))[1]}`)();
 const MOVES={iris:table('sequence'),dusk:table('reap'),blood:table('cleave')},RUPTURE=weapons.bloodletter.secondary.move,K=H.SIZE;
 const fresh=combo=>{const h=new H.Hero(new THREE.Scene());h.combo=combo||null;return h};
 // one step of the painted game; he stands at the origin and faces +Z
 const tick=(h,dt)=>{h.root.rotation.y=0;h.steer(false,0,0,null,1);h.update(dt,0,0)};
 // bones as they are, in a frame that faces where he faces; the weapon's grip and frame (y along the blade) in metres of the sculpt
 const read=h=>{h.root.updateMatrixWorld(true);const y=h.root.rotation.y,turn=new THREE.Quaternion().setFromAxisAngle(Y,y),q=h.bones.map(b=>b.quaternion.clone().normalize());q[0].premultiply(turn);const p=h.bones[0].position.clone().applyAxisAngle(Y,y),m=h.sword.matrixWorld,X=V().setFromMatrixColumn(m,0).normalize().negate(),B=V().setFromMatrixColumn(m,1).normalize().negate();return{q,h:p,grip:V().setFromMatrixPosition(m).divideScalar(K),blade:B,edge:X}};
 return{SIZE:K,SWING:H.SWING,MOVES,RUPTURE,fresh,tick,read,
  // plays list of moves [w, leave after seconds] one after another and records the last of them
  combo(kind,list,fps=60,sub=4){const h=fresh(kind),dt=1/fps/sub;for(let i=0;i<300;i++)tick(h,1/120);let out=[];list.forEach(([w,leave],n)=>{const last=n===list.length-1;h.comboStride=w.travel*.68;h.comboMove=w;if(last){h.comboTime=0;const N=Math.round(w.end*fps);out=[read(h)];for(let f=1;f<=N*sub;f++){h.comboTime=f*dt*w.end/(N/fps);tick(h,dt);if(f%sub===0)out.push(read(h));}}else for(let t=dt;t<=leave;t+=dt){h.comboTime=t;tick(h,dt);}});return out},
  // the way he waits with that weapon
  guard(kind,sec,fps=30){const h=fresh(kind);for(let i=0;i<300;i++)tick(h,1/120);const o=[read(h)];for(let f=1;f<=Math.round(sec*fps*1.25);f++){for(let i=0;i<4;i++)tick(h,1/fps/4);o.push(read(h));}return o},
  // the free hand thrown forward for a spell, over the standing pose
  cast(up,fps=60){const h=fresh();for(let i=0;i<300;i++)tick(h,1/120);h.reach(0,up);const o=[read(h)];for(let f=1;f<=38;f++){tick(h,1/fps);o.push(read(h));}return o},
  // slash and back exactly as swingPose shows them
  swing(name,fps=60){const h=fresh();for(let i=0;i<300;i++)tick(h,1/120);if(name==='back'){h.play('slash');for(let t=0;t<h.sw.again;t+=1/240)tick(h,1/240);}h.play(name);const w=h.sw,N=Math.round(w.end*fps),o=[read(h)];for(let f=1;f<=N;f++){for(let i=0;i<4;i++)if(h.move)tick(h,w.end/N/4*(1-1e-7));o.push(read(h));}return o}};}
