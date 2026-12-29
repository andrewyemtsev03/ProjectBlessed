// The bonuses of a Mythic gun in the real fight, headless: node tools/vista/weapons/gun-affixes-game.mjs [--out folder]
// One plain Cinder Maw and one with the highest roll, in either hand: whom the blast meets, how hard, what the effects are told, when it is loaded, what it costs. The gun is given for the test, nothing is saved.
import fs from 'node:fs';import {open} from '../gpu/lib.mjs';import {overlay} from './overlay.mjs';
const out=process.argv[2]==='--out'&&process.argv[3];if(out)fs.mkdirSync(out,{recursive:true});let bad=0;const errors=[],ok=(t,g,m='')=>{if(!g)bad++;console.log((g?'  ok    ':'  FAILS ')+t,typeof m==='string'?m:JSON.stringify(m))},near=(a,b,e)=>Math.abs(a-b)<=e;
const g=await open({page:'gpu-fight.html',size:out?'1920x1080':'640x360',tier:out?'High':'Low',query:'bag=0&enemy=pack',before:async p=>{p.on('console',m=>m.type()==='error'&&errors.push(m.text()));p.on('pageerror',e=>errors.push(e.message));await overlay(p)}});
try{const {p}=g;await p.waitForFunction(()=>window.FIGHT?.ready&&window.ARMS,null,{timeout:40000});
 await p.evaluate(async()=>{const X=await import('./js/gun-affixes.js'),F=FIGHT,A=ARMS,H=A.hands;VISTA.hold();window.HIGH=[['damage',15],['reload',15],['range',20],['spread',12],['full',30],['edge',15]].map(([id,value])=>({id,value}));window.KIT=JSON.stringify(H.kit.weapons.pistol);window.LINES=X.gunAffixLines(HIGH);F.auto=()=>[0,0];H.rnd=()=>.5;
  // dummies that only count, on open ground before him; each is asked alone what it took
  const marks=[['near',2,0],['mid',2.8,0],['far',7.3,0],['wide',4,40]];
  window.fire=(h,roll,still)=>{A.give(h,'pistol');const gun=H[h].thing;if(roll)gun.gunAffixes=roll;const R=F.arena,f=F.face;let at=null;for(let i=0;i<64&&!at;i++){const a=i/64*6.283;let good=true;for(let u=0;u<=7.6&&good;u+=.2)for(const b of [0,.7])if(b===0||u<4.4){const x=F.pos.x+Math.sin(a+b)*u,z=F.pos.z+Math.cos(a+b)*u,y=R.y(x,z);if(y===null||!R.on(x,z,.3)||Math.abs(y-F.pos.y)>.4)good=false}if(good)at=a}if(at===null)throw Error('no open ground');
   F.safe=99;F.hp=100;F.vel=[0,0];F.state='free';F.face=F.turn=at;F.aim.set(F.pos.x+Math.sin(at)*3,F.pos.y+.9,F.pos.z+Math.cos(at)*3);F.input.seen=F.input.live=true;
   const T=marks.map(([id,d,o])=>{const a=at+o/57.2958,x=F.pos.x+Math.sin(a)*d,z=F.pos.z+Math.cos(a)*d;return{id,x,z,y:R.y(x,z),r:.25,h:1.8,hurt(){}}}),own=Object.hasOwn(A,'targets'),was=A.targets;A.targets=()=>T;const seen={hits:{}};const off=A.on((k,d)=>{if(k==='chaosBlast'){seen.range=d.range;seen.half=d.half*57.29578;seen.t0=H.clock;seen.loads=gun.readyAt-H.clock}else if(k==='hit')seen.hits[d.target]=d.dmg;else if(k==='ready')seen.took=H.clock-seen.t0});
   A.press(h);H.release(h);let n=0;while(seen.t0===undefined&&n++<40)VISTA.frames(1);if(still)VISTA.frames(3);if(own)A.targets=was;else delete A.targets;seen.cost=100-F.hp;window.rest=()=>{let n=0;while(seen.took===undefined&&n++<200)VISTA.frames(1);off();return{...seen,held:H.arms(h).cooldown,raw:gun.gunAffixes||null}}}});
 for(const h of ['l','r']){const R={};for(const k of ['plain','high']){await p.evaluate(([h,k])=>fire(h,k==='high'?HIGH:null,true),[h,k]);if(out){await p.screenshot({path:`${out}/${h}-${k}.png`});process.emit('director:test-active')}R[k]=await p.evaluate(()=>rest())}
  const {plain:a,high:b}=R;console.log(h,JSON.stringify(a.hits),JSON.stringify(b.hits),a.took?.toFixed(3),b.took?.toFixed(3));
  ok('plain: as weapons.json says',a.hits.near===91&&a.hits.mid<91&&a.hits.far===undefined&&a.hits.wide===undefined&&a.range===6&&near(a.half,36,.01)&&near(a.took,1.35,.03),a);
  ok('rolled: harder, wider, farther, sooner, once',b.hits.near===105&&b.hits.mid===105&&b.hits.far>=49&&b.hits.far<=51&&b.hits.wide>0&&b.range===7.2&&near(b.half,42,.01)&&near(b.took,1.1475,.03),b);
  ok('both cost five health',a.cost===5&&b.cost===5)}
 const q=await p.evaluate(()=>{const F=FIGHT,A=ARMS,H=A.hands,gun=H.r.thing,want=JSON.stringify(H.arms('r'));F.hp=5;const was=gun.readyAt;A.press('r');H.release('r');VISTA.frames(12);const refused=F.hp===5&&gun.readyAt===was;F.hp=100;
  A.give('r','pistol');const plain=H.arms('r')===H.kit.weapons.pistol;const laid=gun.at;H.take('l',laid,gun);return{refused,plain,moved:JSON.stringify(H.arms('l'))===want,kit:JSON.stringify(H.kit.weapons.pistol)===KIT,lines:LINES}});
 ok('refused at five health, moves to the other hand with its gun, a second gun is plain, the kit untouched',q.refused&&q.plain&&q.moved&&q.kit,q);
 const loud=errors.filter(t=>!/404/.test(t));ok('the console is quiet',!loud.length,loud.join())
}finally{await g.end()}process.exit(bad?1:0);
