// node tools/vista/weapons/scattergun.mjs
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {arsenal,TwoHands} from '../../../game/vista/js/weapons.js';
import {discharge,sees,fan,aimed} from '../../../game/vista/js/scattergun.js';
import {CHAOS,affords} from '../../../game/vista/js/chaos-weapon.js';
const data=JSON.parse(readFileSync(new URL('../../../game/vista/js/weapons.json',import.meta.url)));
const kit=arsenal(data),p={x:0,y:0,z:0},target=(id,x,z)=>({id,x,z,y:0,h:1.8,r:.25});
// flat ground at 0; pillars [x,z,radius,height] stand on it, a chasm is where hole says
const arena=(pillars=[],hole=()=>false)=>({y:(x,z)=>hole(x,z)?null:0,on:(x,z)=>!hole(x,z)&&!pillars.some(([a,b,r])=>Math.hypot(x-a,z-b)<r),top:(x,z)=>Math.max(hole(x,z)?-20:0,...pillars.filter(([a,b,r])=>Math.hypot(x-a,z-b)<r).map(q=>q[3]??4))});
function setup(h='r',foes=[]){
 const H=new TwoHands(kit,()=>.5),gun=H.put('pistol',p),log=[],shots=[];
 H.take(h,p,gun);
 const F={pos:p,turn:0,him:{},hp:100,note(){},arena:arena([[1,1.5,.3]])};H.refuses=w=>!affords(w,F.hp);
 const A={F,hands:H,land:b=>log.push(b),targets:()=>foes,tell:(k,d)=>{shots.push(k);A.word=d},gun:{mouth:()=>({p:{toArray:()=>[.4,1.3,.5]},grip:{toArray:()=>[.3,1.2,.1]}})}};
 function start(hand=h){H.press(hand);F.sw=H.step(.01,.01,'free',0);return F.sw}
 return {A,H,gun,F,start,fire:()=>discharge(A),log,shots}
}
{
 const near=target('near',0,2),group=[near,near,target('side',-2,3),target('far',0,6.25),
  target('wall',2,3),target('outside',-3,1),target('behind',0,-.2),target('distant',0,6.26),{...near,id:'above',y:4}];
 const {A,H,start,fire,log,shots}=setup('l',group);
 const s=start();assert.equal(s.hand,'l');
 assert.deepEqual(H.reached(p,group),[]);
 fire();fire();assert.deepEqual(shots,['chaosBlast']);{const w=A.word;assert.deepEqual([w.hand,w.muzzle,w.grip,w.face,w.range],['l',[.4,1.3,.5],[.3,1.2,.1],0,6]);assert.ok(Math.abs(w.half*2*180/Math.PI-72)<1e-9)}
 for(const b of log){assert.equal(b.strike,log[0].strike,'one strike');assert.equal(b.event.alone,true);assert.equal(b.goes,undefined,'no way of a blade');assert.ok(b.event&&b.way[1]>0,'forward, from the shot')}
 assert.deepEqual(log.map(b=>b.target),['near','side','far']);
 assert.ok(log[0].dmg>log[1].dmg&&log[1].dmg>log[2].dmg);
 assert.ok(log[1].way[0]<0&&log[1].way[1]>0);
}
{
 const {F,start,fire,log}=setup('r',[target('enemy',3,0)]);
 F.turn=Math.PI/2;F.f={kx:0,kz:0};start();fire();
 assert.equal(log.length,1);assert.deepEqual(log[0].way,[0,0]);assert.ok(log[0].dmg>0)
}
{
 const {F,start,fire,log}=setup('r',[target('body',0,3),target('ice',0,2)]);
 F.him.whole=()=>[];start();fire();assert.deepEqual(log.map(b=>b.target),['ice'])
}
{
 const {H,start,fire,gun}=setup();
 start();H.release('r');H.press('r');fire(); // miss still reloads, including a tap during windup
 assert.equal(H.step(.45,.45,'free',0),null);
 H.lay('r',p);H.take('l',p,gun);H.press('l');
 assert.equal(H.step(.1,.1,'free',0),null);
 assert.equal(H.step(2,2,'free',0),null); // held through reload
 H.release('l');assert.equal(start('l').weapon,'pistol')
}
{
 const {H,gun,start,fire}=setup();
 H.take('l',p,H.put('torch',p));assert.equal(H.joint(),null);
 start();fire();H.press('l');assert.equal(H.step(.01,.01,'slash',.24).weapon,'torch');
 H.drop();H.release('l');H.release('r');H.step(2,2,'free',0);
 H.press('r');assert.equal(H.step(.01,.01,'dodge',.1),null);
 assert.equal(H.step(.01,.01,'dodge',.37).gun,gun);
 H.release('r');H.press('r');H.lay('r',p);H.take('r',p,H.put('longsword',p));
 assert.equal(H.step(.1,.1,'free',0),null);H.release('r');
 assert.equal(H.joint().name,'Brand');H.press('r');H.take('r',p,gun);
 assert.equal(H.step(.5,.5,'free',0),null);
}
{ // what stands between: a pillar does, a chasm, a low stone and a branch overhead do not
 const g=target('x',0,5);assert.ok(sees(arena(),p,g));assert.ok(!sees(arena([[0,2.5,.6]]),p,g));assert.ok(sees(arena([[0,2.5,.6,.5]]),p,g),'over a low stone');
 assert.ok(sees(arena([[0,2.5,.12]]),p,{...g,r:.4}),'past a thin post');assert.ok(sees(arena([],(x,z)=>z>1&&z<3),p,g),'across a chasm');
 const hill={...arena(),y:(x,z)=>z>2&&z<3?2.2:0,top:(x,z)=>z>2&&z<3?2.2:0};assert.ok(!sees(hill,p,g),'not through a rise');assert.ok(sees({...arena(),top:()=>6},p,g),'under a roof');
}
for(const head of ['ice','fire']){ // the serpent: what he aims at takes the shot, not what lies closer to the side. One hit, whatever it is
 const w=kit.weapons.pistol,part=(id,x,z,r=.5,o={})=>({id,x,z,y:0,h:1.4,r,open:id!=='body',...o}),open=part(head,0,2.5),coil=part('body',1.48,1.76,.7),her={},shot=(L,{face=0,at=arena(),him=her}={})=>fan(w,p,face,L,at,him),ids=h=>h.map(q=>q.g.of||q.g.id);
 for(const L of [[open,coil],[coil,open]]){const h=shot(L);assert.deepEqual(ids(h),[head],'the head he aims at');assert.equal(h[0].scale,1);assert.deepEqual(ids(shot(L,{face:Math.atan2(1.48,1.76)})),['body'],'aimed at the coil')}
 assert.deepEqual(ids(shot([part(head,-1.5,1.6),part('body',0,3.5,.7)])),['body'],'no snapping to an open head aside, even a nearer one');
 assert.deepEqual(ids(shot([open,part('body',0,1.3,.4)])),['body'],'a coil across the line takes it');
 assert.deepEqual(ids(shot([open,coil],{at:arena([[0,1.3,.6]])})),['body'],'the head behind a pillar: what is free');assert.deepEqual(shot([open],{at:arena([[0,1.3,.6]])}),[]);
 assert.deepEqual(ids(shot([part(head,-1.2,3),part('body',1.3,1.8,.6)])),['body'],'aimed past all of her: the nearest');assert.deepEqual(shot([part(head,0,7)]),[],'out of range');
 assert.deepEqual(ids(shot([open,coil,target('crow',.4,3)])),[head,'crow'],'others beside her as ever');
 // her neck is the nearest of that name, the head itself lies on the line: whole() knows it, and it is that place that is struck
 const neck=part(head,1.2,1.5,.5,{open:false}),far=part(head+3,0,2.6,.5,{of:head}),him={whole:()=>[far,part('body9',2,2,.6,{of:'body'})]};assert.equal(shot([neck,coil],{him})[0].g,far);
 const {A,F,start,fire,log}=setup('r',[neck,coil]);F.arena=arena();F.him=him;const struck=[],own=A.find=id=>A.targets().find(g=>g.id===id);A.land=b=>{log.push(b);struck.push(A.find(b.target))};start();fire();assert.deepEqual(log.map(b=>[b.target,b.open]),[[head,true]]);assert.deepEqual(struck,[far]);assert.equal(A.find,own);assert.equal(F.hp,95);
}
{ // held over him, or beside the line: only if the shot meets nobody else
 const w=kit.weapons.pistol,g=(id,x,y,z,o={})=>({id,x,y,z,r:.5,h:.9,...o}),ids=(L,him=null,face=0)=>fan(w,p,face,L,arena(),him).map(q=>q.g.id);
 assert.deepEqual(ids([g('ice',0,2.3,1.5)]),['ice'],'a head right over the fire');assert.deepEqual(ids([g('ice',0,3.2,1.5)]),[],'far over it');assert.deepEqual(ids([g('ice',0,3.1,3)]),[],'over the top of the fire');assert.deepEqual(ids([g('ice',0,2.3,5)]),[],'high, and farther than the fire goes');
 assert.deepEqual(ids([g('tail',0,2.3,1.5),g('enemy',0,0,3)]),['enemy'],'who stands in it goes before');assert.deepEqual(ids([g('a',.3,2.3,1.6),g('b',0,2.3,1.5)]),['b'],'one of them, the nearest');
 assert.deepEqual(ids([],{whole:()=>[g('ice4',.9,0,1.6,{of:'ice'})]}),['ice4'],'a place of hers beside the line');
 // the cursor on a raised head: from an eye above and behind him the ground under it lies far off to the other side
 const eye={x:0,y:9,z:-9},on=(x,y,z)=>{const d=[x-eye.x,y-eye.y,z-eye.z],l=Math.hypot(...d);return{origin:eye,direction:{x:d[0]/l,y:d[1]/l,z:d[2]/l}}},turn=(foes,c,o={})=>{const t=(.9-eye.y)/c.direction.y,face=Math.atan2(eye.x+c.direction.x*t,eye.z+c.direction.z*t),{A,H}=setup('r',foes);A.F.arena=arena();A.F.ray={ray:c};A.F.input={seen:true};Object.assign(A.F,o);H.press('r');return[aimed(A,H.step(.01,.01,'free',0),face),face]};
 const head=g('head',0,1.5,-1),[to,was]=turn([head],on(0,2.2,-1));assert.ok(Math.abs(was)<.01&&Math.abs(Math.abs(to)-Math.PI)<.01,'turns round to it');{const [a,b]=turn([head,g('other',0,0,2)],on(0,2.2,-1));assert.equal(a,b,'somebody stands there: as ever')}{const [a,b]=turn([head],on(3,0,-1));assert.equal(a,b,'the cursor beside it: as ever')}{const [a,b]=turn([head],on(0,2.2,-1),{auto:()=>0});assert.equal(a,b)}
}
for(const hand of ['l','r'])for(const whole of [false,true,undefined,1]){ // the Bellwraith says with `whole` that one clip holds his reeling too: a yes or no, no geometry
 const {A,F,H,gun,start,fire,log,shots}=setup(hand,[target('enemy',0,1.6),target('crow',.5,2)]);F.him={whole};F.f={kx:0,kz:0};A.find=()=>null;start();fire();fire();assert.deepEqual(log.map(b=>b.target),['enemy','crow'],'whole: '+whole);assert.ok(log[0].dmg>50);assert.deepEqual(log[0].way,[0,0]);assert.equal(F.hp,95);assert.deepEqual(shots,['chaosBlast']);assert.ok(gun.readyAt>H.clock);
}
{ // Chaos: twice the harm, five health once a shot, whoever it meets or nobody
 const raw=data.weapons.pistol.damage;for(const foes of [[],[target('a',0,1)],[target('a',0,1),target('b',.6,1.4),target('c',-.6,1.4)]]){const {F,start,fire,log}=setup('r',foes);start();fire();fire();assert.equal(F.hp,100-CHAOS.hpCost);assert.equal(log.length,foes.length);for(const b of log)assert.ok(b.dmg>=raw[0]*2&&b.dmg<=raw[1]*2,'doubled once: '+b.dmg)}
 assert.deepEqual([CHAOS.damageMultiplier,CHAOS.hpCost,kit.chaos],[2,5,CHAOS]);
}
for(const hp of [5,3,1]){ // no blood for it: no strike, no reload, no word to the effects, no harm, no cost
 const {H,F,gun,fire,log,shots}=setup('r',[target('a',0,1)]);F.hp=hp;assert.equal(H.press('r'),false);assert.equal(H.step(.01,.01,'free',0),null);assert.equal(H.queue.length,0);assert.equal(gun.readyAt,undefined);assert.equal(F.hp,hp);assert.deepEqual([log,shots],[[],[]]);
 H.release('r');F.hp=6;assert.equal(H.press('r'),true);F.sw=H.step(.01,.01,'free',0);fire();assert.equal(F.hp,1);assert.equal(log.length,1);
}
{ // wounded between click and shot, and between click and strike
 const {H,F,gun,start,fire,log,shots}=setup('r',[target('a',0,1)]);start();F.hp=5;fire();assert.deepEqual([F.hp,gun.readyAt,log.length,shots.length],[5,undefined,0,0]);
 const q=setup();q.H.press('r');q.F.hp=4;assert.equal(q.H.step(.01,.01,'free',0),null);
}
{ // a click just before it is loaded comes when it is; the other hand does not wait for it
 const {H,start,fire}=setup();H.take('l',p,H.put('dagger',p));start();fire();H.release('r');H.step(1.0,1.0,'free',0);H.press('r');H.press('l');assert.equal(H.step(.01,.01,'free',0).weapon,'dagger');H.now=null;let s=null,t=0;while(!s&&t<1){t+=.02;s=H.step(.02,.02,'free',0)}assert.equal(s?.weapon,'pistol');assert.ok(t>.3&&t<.37,'as soon as it is loaded: '+t);
}
{ // the way of every other weapon is untouched by low health
 const H=new TwoHands(kit);H.refuses=w=>!affords(w,1);H.take('r',p,H.put('longsword',p));assert.equal(H.press('r'),true);assert.equal(H.step(.01,.01,'free',0).weapon,'longsword');
}
console.log('Scattergun fan, cover, bosses, the aimed part of the serpent, what is held high, the cursor on it, reload, switches, rolls adjacent hands, sight and the price of Chaos passed.');
