// node bake.mjs   Plays every move with the browser's module and writes the bones down, 60 pictures a second, for hand.glb. Each starts where it starts in the fight; loops are closed by laying their end over their beginning.
import fs from 'node:fs';import {spawn,THREE,CLIPS,seed} from './run.mjs';import {RAW} from './source.mjs';
const FPS=60,before={shut:['taps'],leap:['taps','shut'],grab:['taps','shut','leap'],carry:['taps','shut','leap','grab'],throw:['taps','shut','leap','grab'],stuck:['taps','shut','leap'],recover:['taps','shut','leap','stuck'],wake:['sleep']},names=[],out={info:CLIPS,clips:{}};
for(const [n,c] of Object.entries(CLIPS)){seed();const h=await spawn();h.lookAt(new THREE.Vector3(0,1.4,5));const step=k=>{for(let i=0;i<k;i++)h.update(1/FPS)};if(before[n]){h.play(before[n][0]);if(before[n][0]==='sleep')step(90);for(const b of before[n]){h.play(b);step(Math.round(CLIPS[b].duration*FPS))}}else step(90);
 const o={};if(n==='scuttle')o.inPlace=c.speed;h.play(n,o);if(c.loop)step(Math.round(FPS*1.2));names.length||names.push(...h.J.filter(j=>j.name!=='Eye'&&j.name!=='Bottle_center').map(j=>j.name),'Eye');
 const F=[],shot=()=>F.push(Object.fromEntries(names.map(b=>[b,[...h.b[b].position.toArray(),...h.b[b].quaternion.toArray()]])));const N=Math.max(2,Math.round(c.duration*FPS)),lap=c.loop?18:0;h.update(1e-6);shot();for(let i=0;i<N+lap;i++){h.update(c.duration/N);shot()}
 const b={};for(const k of names){const q=[],t=[];let last=null;for(let i=0;i<=N;i++){let p=F[i][k];if(lap&&i>N-lap){// towards the frame that comes one round earlier, which is before the beginning: so blend the beginning instead
    }
    if(lap&&i<=lap){const w=1-i/lap,e=F[N+i]?.[k];if(e){const s=e[3]*p[3]+e[4]*p[4]+e[5]*p[5]+e[6]*p[6]<0?-1:1;p=p.map((x,a)=>x+((a>2?e[a]*s:e[a])-x)*w*w*(3-2*w))}}
    let Q=p.slice(3);const l=Math.hypot(...Q);Q=Q.map(x=>x/l);if(last&&Q.reduce((s,x,a)=>s+x*last[a],0)<0)Q=Q.map(x=>-x);last=Q;q.push(...Q);t.push(...p.slice(0,3))}
   b[k]={q:q.map(x=>+x.toFixed(6)),t:t.map(x=>+x.toFixed(5))};for(let i=0;i<b[k].q.length;i+=4){const l=Math.hypot(...b[k].q.slice(i,i+4));for(let a=0;a<4;a++)b[k].q[i+a]/=l}}
 out.clips[n]={duration:c.duration,n:N+1,b}}
fs.writeFileSync(RAW+'moves.json',JSON.stringify(out));console.log(Object.entries(out.clips).map(([n,c])=>n+' '+c.n).join(', '));
