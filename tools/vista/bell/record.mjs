// node record.mjs   Plays every move of the painted Bellwraith and writes down his bones 60 times a second -> raw/moves.json
// What comes out is what the game does after all its corrections: planted feet, the chest opening before a toll, the recoil, the slump.
import fs from 'node:fs';import {G,THREE,calm,spawn,U} from './game.mjs';import {BIG,ROOT} from './source.mjs';
const FPS=60,SUB=4,OUT=ROOT+'tools/vista/raw/bell/',I=G.info(),L=I.clips.walk.len;fs.mkdirSync(OUT,{recursive:true});
const go=(b,g,dt,n=1)=>{for(let i=0;i<n;i++){U.uT.value+=dt;g.raw=dt;b.update(dt,g)}};
const clips={};const rec=(name,{dur,loop=false,setup,fps=FPS,before=0,each,events=[],info={}})=>{const b=spawn(),g=calm();g.foes=[b];const s={b,g,z:0};setup?.(s);if(before)go(b,g,1/240,Math.round(before*240));s.start?.();
 const n=Math.round(dur*fps),dt=dur/n/SUB,q=[],h=[],toes=[[],[]],hips=[];const v=new THREE.Vector3(),snap=k=>{const z=s.drift?s.drift(k/n):0;for(const o of b.bones)q.push(...o.quaternion.toArray().map(x=>+x.toFixed(6)));const p=b.bones[0].position;h.push(...[p.x*BIG,p.y*BIG,p.z*BIG+z].map(x=>+x.toFixed(5)));['LeftToeBase','RightToeBase'].forEach((t,i)=>toes[i].push(v.setFromMatrixPosition(b.b[t].matrixWorld).y));hips.push(v.setFromMatrixPosition(b.b.Spine2.matrixWorld).y);};
 // state shown on frame 0 needs one tiny step so that the bones hold it
 go(b,g,1e-4);snap(0);for(let k=1;k<=n;k++){for(let i=0;i<SUB;i++){each?.(s,(k-1+i/SUB)/n);go(b,g,dt);}snap(k);}
 if(loop){const W=b.bones.length*4;for(let e=0;e<W;e++)q[n*W+e]=q[e];for(let e=0;e<3;e++)h[n*3+e]=h[e];}
 clips[name]={fps:n/dur,frames:n+1,duration:dur,loop,q,h,events:typeof events==='function'?events({toes,hips,n,dur,s}):events,...info};console.log(name.padEnd(12),dur.toFixed(3),'s',n+1,'frames',JSON.stringify(clips[name].events));};
const st=n=>s=>{s.b.go(n);};
const idle=(I.clips.idle.f-1)/30;
// a foot that has been in the air for a while comes down
const steps=({toes,n,dur})=>{const o=[];['left','right'].forEach((side,i)=>{const y=toes[i],m=Math.min(...y);let up=0;for(let k=1;k<=n;k++){if(y[k]>m+.075)up++;else if(y[k]<m+.045){if(up>4)o.push({t:+(k/n*dur).toFixed(3),name:'foot_down',side});up=0;}}});return o.sort((a,b)=>a.t-b.t)};
rec('idle',{dur:idle,loop:true,setup:s=>{s.b.state='idle'}});
rec('sleep',{dur:idle/.55,loop:true,setup:s=>{s.b.go('sleep');s.b.slump=1;s.g.pos.z=900},before:3,});
// walking: a full round of the recorded walk at the pace he hunts at. What his body gains and loses on the steady pace stays in the hips, so his feet hold the ground
{const v=1.95,rate=Math.min(2.9,Math.max(.8,v/(I.gait.mean*BIG)/1.35)),dur=L/rate;
 // the class walks by itself only when it hunts, so it is given a prey that keeps its distance
 const b=spawn(),g=calm();g.foes=[b];b.go('chase');b.cool=99;b.max=b.hp=360;const step=dt=>{b.cool=99;g.pos.set(0,0,b.z+8);U.uT.value+=dt;b.update(dt,g)};for(let i=0;i<240*12;i++)step(1/240);
 while(b.phase>.002)step(1/2400);const n=Math.round(dur*FPS),q=[],h=[],zs=[],down=[[],[]];let ph=0;const d=L/b.rate/n/SUB;for(let k=0;k<=n;k++){q.push(...b.bones.flatMap(o=>o.quaternion.toArray().map(x=>+x.toFixed(6))));const p=b.bones[0].position;h.push(p.x*BIG+b.x,p.y*BIG,p.z*BIG);zs.push(b.z);const f=Math.min(I.gait.n-1,b.phase*I.gait.n|0);down[0].push(I.gait.down[0][f]);down[1].push(I.gait.down[1][f]);if(k<n)for(let i=0;i<SUB;i++)step(d);}
 const mean=(zs[n]-zs[0])/n,off=zs.map((z,k)=>z-zs[0]-mean*k),m=off.reduce((a,b)=>a+b)/off.length;for(let k=0;k<=n;k++)h[k*3+2]+=off[k]-m;
 const W=b.bones.length*4;let gap=0;for(let e=0;e<W;e++)gap=Math.max(gap,Math.abs(Math.abs(q[n*W+e])-Math.abs(q[e])));
 for(let e=0;e<W;e++)q[n*W+e]=q[e]; for(let e=0;e<3;e++)h[n*3+e]=h[e];const ev=[];['left','right'].forEach((side,i)=>{for(let k=0;k<n;k++)if(down[i][k]&&!down[i][(k-1+n)%n])ev.push({t:+(k/n*dur).toFixed(3),name:'foot_down',side})});
 clips.walk={fps:n/dur,frames:n+1,duration:dur,loop:true,speed:+(mean*n/dur).toFixed(4),q,h:h.map(x=>+x.toFixed(5)),events:ev.sort((a,b)=>a.t-b.t)};console.log('walk again',dur.toFixed(3),'s at',clips.walk.speed,'m/s, seam',gap.toFixed(4),JSON.stringify(clips.walk.events));}
// waking: from the slump to standing
{const b=spawn(),g=calm();g.foes=[b];b.go('sleep');b.slump=1;go(b,g,1/240,720);b.t=0;b.go('alert');g.pos.z=6;g.pos.y=0;const n=57,q=[],h=[];for(let k=0;k<=n;k++){if(!k)go(b,g,1e-4);q.push(...b.bones.flatMap(o=>o.quaternion.toArray().map(x=>+x.toFixed(6))));const p=b.bones[0].position;h.push(p.x*BIG,p.y*BIG,p.z*BIG);if(k<n){b.st=Math.min(b.st,.9);go(b,g,.95/n/SUB,SUB);}}clips.wake={fps:60,frames:n+1,duration:.95,loop:false,q,h,events:[]};}
// one toll, and the triple one: raise, strike, and the reeling after it that is the player's chance
const toll=(name,T,spin)=>{let t=0;const hit=T.map(w=>({t:+(t+=w.wind).toFixed(3),name:'mallet_hits_bell',reach:w.R}));rec(name,{dur:t+spin,/* so that every blow falls on a written frame */fps:T.length>1?50:60,before:.5,setup:s=>{s.b.state='idle';s.start=()=>{const b=s.b;b.hp=T.length>1?b.max*.4:b.max;b.go('wind');b.tolls=T;b.ti=0;b.t=0;}},events:o=>[...hit,...steps(o)].sort((a,b)=>a.t-b.t),info:{winds:T.map(w=>w.wind),open:[+t.toFixed(3),+(t+spin).toFixed(3)]}});};
toll('toll',G.TOLL,1.75);toll('triple_toll',G.FURY,2.5);
rec('reel',{dur:1.75,setup:s=>{s.start=()=>{s.b.go('dizzy');s.b.spin=9}},before:.3,events:steps});
rec('stagger',{dur:.72,setup:s=>{s.start=()=>{s.b.go('stagger')}},before:.3,events:steps});
rec('hit',{dur:.55,setup:s=>{s.b.state='idle';s.start=()=>{s.b.leanV-=3.2;s.b.rollV+=.9}},before:.3});
rec('die',{dur:3.45,setup:s=>{s.start=()=>{s.b.dead=true;s.b.go('die')}},before:.3,events:({hips,n,dur})=>{const m=Math.min(...hips);let k=n;while(k>0&&hips[k]<m+.10)k--;return[{t:1.32,name:'bell_breaks_loose'},{t:+(k/n*dur).toFixed(3),name:'falls'}]}});
const bones=I.bones.map(b=>({n:b.n,p:b.p,t:b.t.map(x=>x*BIG),q:b.q}));fs.writeFileSync(OUT+'moves.json',JSON.stringify({bones,clips}));console.log((fs.statSync(OUT+'moves.json').size/1e6).toFixed(1)+' MB');
