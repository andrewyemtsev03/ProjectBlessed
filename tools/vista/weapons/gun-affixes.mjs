// node tools/vista/weapons/gun-affixes.mjs
import assert from 'node:assert/strict';import {readFileSync} from 'node:fs';
import {arsenal,TwoHands} from '../../../game/vista/js/weapons.js';import {discharge,fan} from '../../../game/vista/js/scattergun.js';import {affords} from '../../../game/vista/js/chaos-weapon.js';
import {rollGunAffixes,validGunAffixes,gunStats,gunAffixLines} from '../../../game/vista/js/gun-affixes.js';
const kit=arsenal(JSON.parse(readFileSync(new URL('../../../game/vista/js/weapons.json',import.meta.url)))),base=kit.weapons.pistol,frozen=JSON.stringify(kit);
const LIMITS={damage:[5,15],reload:[5,15],range:[5,20],spread:[4,12],full:[10,30],edge:[5,15]},ids=Object.keys(LIMITS),all=k=>ids.map(id=>({id,value:LIMITS[id][k]})),low=all(0),high=all(1),p={x:0,y:0,z:0};
const close=(a,b,m)=>assert.ok(Math.abs(a-b)<1e-6,`${m||''} ${a} is not ${b}`);
{ // the dice: how many, which and how much, each as likely as the next
 let seed=1;const rnd=()=>{seed=seed+0x6D2B79F5|0;let t=Math.imul(seed^seed>>>15,1|seed);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296},N=60000,count={},which={},value={};
 for(let i=0;i<N;i++){const r=rollGunAffixes(rnd);assert.ok(validGunAffixes(r));count[r.length]=(count[r.length]||0)+1;for(const q of r){which[q.id]=(which[q.id]||0)+1;(value[q.id]??={})[q.value]=(value[q.id][q.value]||0)+1}}
 assert.deepEqual(Object.keys(count),['2','3','4','5','6']);for(const n in count)assert.ok(Math.abs(count[n]/N-.2)<.01,'count '+n);
 for(const id of ids){assert.ok(Math.abs(which[id]/N-4/6)<.01,id);const [a,b]=LIMITS[id],k=Object.keys(value[id]).map(Number);assert.deepEqual([Math.min(...k),Math.max(...k),k.length],[a,b,b-a+1]);for(const n of k)assert.ok(Math.abs(value[id][n]/which[id]*(b-a+1)-1)<.15,id+n)}
 for(const r of [()=>0,()=>1-1e-16,()=>1])assert.ok(validGunAffixes(rollGunAffixes(r)));assert.equal(rollGunAffixes(()=>0).length,2);assert.deepEqual(rollGunAffixes(()=>1),high);assert.ok(validGunAffixes(rollGunAffixes()));
}
{ // what is no roll changes nothing
 const g={id:'damage',value:10},h={id:'edge',value:10};assert.ok(validGunAffixes([g,h]));assert.ok(validGunAffixes(JSON.parse(JSON.stringify(high))));
 for(const bad of [undefined,null,{},'damage',7,[],[g],[g,g],[g,{id:'damage',value:11}],[g,null],[g,,h],[g,{id:'hp',value:10}],[g,{id:'constructor',value:10}],[g,{id:'edge',value:10.5}],[g,{id:'edge',value:'10'}],[g,{id:'edge',value:4}],[g,{id:'edge',value:16}],[g,{id:'edge',value:NaN}],[...high,g]]){assert.equal(validGunAffixes(bad),false);assert.equal(gunStats(base,bad),base);assert.deepEqual(gunAffixLines(bad),[])}
 assert.equal(gunStats(kit.weapons.longsword,high),kit.weapons.longsword);
}
{ // the numbers, least and most, and each bonus by itself
 const a=gunStats(base,low),b=gunStats(base,high);
 assert.deepEqual(a.damage,[44.1,51.45]);assert.deepEqual(b.damage,[48.3,56.35]);close(a.cooldown,1.2825);close(b.cooldown,1.1475);
 assert.deepEqual(a.scatter,{range:6.3,full:2.2,edge:.37,halfDegrees:38});assert.deepEqual(b.scatter,{range:7.2,full:2.6,edge:.47,halfDegrees:42});
 for(const h of ['l','r'])assert.deepEqual(b.moves[h][0].damage,b.damage);
 const pairs=ids.flatMap((x,i)=>ids.slice(i+1).map(y=>[x,y])),field={damage:w=>w.damage,reload:w=>w.cooldown,range:w=>w.scatter.range,spread:w=>w.scatter.halfDegrees,full:w=>w.scatter.full,edge:w=>w.scatter.edge};
 for(const two of pairs){const w=gunStats(base,high.filter(q=>two.includes(q.id)));for(const id of ids)(two.includes(id)?assert.notDeepEqual:assert.deepEqual)(field[id](w),field[id](base),two+' '+id)}
 // less harm the farther, never more than all of it nor less than the edge, whatever the roll
 const flat={y:()=>0,on:()=>true,top:()=>0};for(let i=0;i<200;i++){const w=i?gunStats(base,rollGunAffixes()):b;let was=1;for(let z=.3;z<=w.scatter.range+.2;z+=.1){const [q]=fan(w,p,0,[{id:'x',x:0,z,y:0,h:1.8,r:.25}],flat);assert.ok(q.scale<=was+1e-9&&q.scale<=1&&q.scale>=w.scatter.edge-1e-9);was=q.scale}}
 assert.deepEqual(gunAffixLines(high),['+15% damage','−15% reload time','+20% maximum range','+12° spread','+30% full-damage distance','+15% of full damage kept at maximum range']);
}
const setup=(h,foes,roll)=>{const H=new TwoHands(kit,()=>.5),gun=H.put('pistol',p);if(roll)gun.gunAffixes=roll;H.take(h,p,gun);const log=[],F={pos:p,turn:0,him:{},hp:100,note(){},arena:{y:()=>0,on:()=>true,top:()=>0}},A={F,hands:H,land:b=>log.push(b),targets:()=>foes,tell:(k,d)=>A.word=d};H.refuses=w=>!affords(w,F.hp);
 return{A,F,H,gun,log,fire(k=h){H.release(k);H.press(k);F.sw=H.step(.01,.01,'free',0);if(F.sw)discharge(A);H.release(k);H.now=null;return F.sw}}},at=(id,z,x=0)=>({id,x,z,y:0,h:1.8,r:.25});
for(const h of ['l','r']){ // real shots, either hand: once doubled by Chaos, once raised by the roll, five health
 const foes=[at('near',2),at('mid',2.8),at('far',7.4),at('wide',Math.cos(.80)*3,Math.sin(.80)*3)],a=setup(h,foes),b=setup(h,foes,high);a.fire();b.fire();const dmg=q=>Object.fromEntries(q.log.map(o=>[o.target,o.dmg]));
 assert.deepEqual(dmg(a).near,91);assert.equal(dmg(b).near,Math.round(52.325*2));assert.equal(dmg(b).mid,dmg(b).near);assert.ok(dmg(a).mid<91);assert.equal(dmg(a).far,undefined);assert.equal(dmg(b).far,Math.round(104.65*.47+104.65*.53*(.05/4.6)));assert.ok(dmg(b).wide);
 assert.deepEqual([a.F.hp,b.F.hp],[95,95]);assert.equal(b.A.word.range,7.2);close(b.A.word.half,42*Math.PI/180);close(a.A.word.half,36*Math.PI/180);
 close(a.gun.readyAt-a.H.clock,1.35);close(b.gun.readyAt-b.H.clock,1.1475);
 b.H.step(1.2,1.2,'free',0);a.H.step(1.2,1.2,'free',0);assert.ok(b.fire());a.H.press(h);assert.equal(a.H.step(.01,.01,'free',0),null,'the plain gun still loads');
 b.H.step(2,2,'free',0);b.F.hp=5;assert.equal(b.fire(),null);assert.equal(b.F.hp,5);
}
{ // the edge of the fan: a body only the wider one meets
 const g=[{...at('wide',Math.cos(.72)*4,Math.sin(.72)*4),r:.1}],a=setup('r',g),b=setup('r',g,high);a.fire();b.fire();assert.deepEqual([a.log.length,b.log.length],[0,1]);
}
{ // the roll belongs to that gun: from hand to hand, laid down and taken up, beside a plain one, and nothing else is changed by it
 const {H,gun,fire}=setup('r',[at('x',1)],high),other=H.put('pistol',p),want=gunStats(base,high);H.take('l',p,other);
 assert.deepEqual(H.arms('r'),want);assert.equal(H.arms('r'),H.arms('r'));assert.equal(H.arms('l'),base);assert.deepEqual(fire('l').damage,base.damage);assert.deepEqual(fire('r').damage,want.damage);
 H.lay('r',p);assert.equal(H.arms('r'),null);H.take('l',p,gun);assert.deepEqual(H.arms('l'),want);H.take('r',p,other);assert.equal(H.arms('r'),base);assert.equal(gun.gunAffixes,high);
 gun.gunAffixes=low;assert.deepEqual(H.arms('l'),gunStats(base,low),'a new roll is seen');gun.gunAffixes=[{id:'damage',value:900}];assert.equal(H.arms('l'),base);delete gun.gunAffixes;assert.equal(H.arms('l'),base);
 const s=H.put('longsword',p);s.gunAffixes=high;H.take('r',p,s);assert.equal(H.arms('r'),kit.weapons.longsword);
}
assert.equal(JSON.stringify(kit),frozen,'the kit itself is never written to');
console.log('Gun bonuses: dice, limits, damaged rolls, falloff, shots of both hands, reload, switches, Chaos and the untouched kit passed.');
