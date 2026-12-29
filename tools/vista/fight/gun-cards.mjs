// What stands on the card of a gun with bonuses of its own (js/item-cards.js, js/gun-affixes.js), and whether the gun shoots like that.
//   node tools/vista/fight/gun-cards.mjs                       the words and numbers, no browser
//   node tools/vista/fight/gun-cards.mjs --game [--part cards|shots|save] [--out folder]   a hidden browser as well, about a minute for all three: bag, hand, comparison and ground in three windows, and the shots themselves. OVERLAY as in ../weapons/overlay.mjs
import assert from 'node:assert/strict';import fs from 'node:fs';
import {arsenal} from '../../../game/vista/js/weapons.js';import {gunStats,gunAffixLines,rollGunAffixes} from '../../../game/vista/js/gun-affixes.js';
import {facts,weaponCard,weaponRow,carried,tierLabel} from '../../../game/vista/js/item-cards.js';
const roll=(...v)=>['damage','reload','range','spread','full','edge'].map((id,i)=>({id,value:v[i]})).filter(q=>q.value);
const LOW=roll(5,5,5,4,10,5),HIGH=roll(15,15,20,12,30,15),TWO=roll(0,7,13);
const kit=arsenal(JSON.parse(fs.readFileSync(new URL('../../../game/vista/js/weapons.json',import.meta.url),'utf8'))),plain=JSON.stringify(kit),of=t=>Object.fromEntries(facts(kit,'pistol',false,t)),gun=(gunAffixes,uid=1)=>({uid,id:'pistol',gunAffixes});
const A=(l,r)=>({kit,skills:{relic:{things:[]}},hands:{kit,l:{thing:l},r:{thing:r}}}),count=(s,x)=>s.split(x).length-1;
// written out by hand, so that a mistake in the reckoning cannot confirm itself
const OLD={Damage:'84 to 98','Full up to':'2 m','At 6 m':'27 to 31',Spread:'72°','Reloads in':'1.35 s'};
assert.deepEqual(of(gun()),OLD);assert.deepEqual(of(null),OLD);
assert.deepEqual(of(gun(HIGH)),{Damage:'97 to 113','Full up to':'2.6 m','At 7.2 m':'45 to 53',Spread:'84°','Reloads in':'1.15 s'});
assert.deepEqual(of(gun(LOW)),{Damage:'88 to 103','Full up to':'2.2 m','At 6.3 m':'33 to 38',Spread:'76°','Reloads in':'1.28 s'});
assert.deepEqual(of(gun(TWO)),{Damage:'84 to 98','Full up to':'2 m','At 6.78 m':'27 to 31',Spread:'72°','Reloads in':'1.26 s'});
for(const bad of [undefined,null,[],[{id:'damage',value:10}],[{id:'damage',value:99},{id:'range',value:9}],'x']){assert.deepEqual(of(gun(bad)),OLD);assert.doesNotMatch(weaponCard(A(),'pistol',{thing:gun(bad)}),/bonus/)}
for(let i=0;i<300;i++){const q=rollGunAffixes(),t=gun(q),L=gunAffixLines(q),cards=[weaponCard(A(),'pistol',{thing:t,whose:'In your bag'}),weaponRow(A(),'pistol','Left hand',t)],w=gunStats(kit.weapons.pistol,q);
 for(const h of cards){assert.equal(count(h,'property bonus'),q.length);let at=-1;for(const s of L){const n=h.indexOf(`>${s}<`);assert.ok(n>at,s);at=n}assert.equal(count(h,'&times;2'),1);assert.match(h,/Each shot costs 5 HP.*Needs more than 5 HP/);assert.ok(h.includes(`${Math.round(w.damage[0]*2)} to ${Math.round(w.damage[1]*2)}<`));assert.ok(h.includes(`At ${+w.scatter.range.toFixed(2)} m<`))}
 /* drawing writes nothing on the thing */assert.deepEqual(Object.keys(t),['uid','id','gunAffixes']);assert.ok(q.every(a=>Object.keys(a).join()==='id,value'))}
// of two guns each is compared with its own bonuses; two alike are one line
const two=A(gun(LOW,1),gun(HIGH,2)),his=carried(two,gun(undefined,3));assert.ok(his.includes('Left hand')&&his.includes('Right hand')&&his.includes('88 to 103')&&his.includes('97 to 113'));
assert.equal(count(carried(two,gun(HIGH,2)),'class="ic row"'),1);assert.match(carried(A(gun(HIGH,1),gun([...HIGH],2)),{uid:3,id:'dagger'}),/In each hand/);assert.equal(carried(A(gun(HIGH,1),gun([...HIGH],2)),gun(HIGH,3)),'');
// a gun this fight does not know still says its bonuses; a dagger never has any
assert.equal(count(tierLabel('weapon','pistol',gun(HIGH)),'property bonus'),6);assert.doesNotMatch(weaponCard(A(),'dagger',{thing:{id:'dagger',gunAffixes:HIGH}}),/bonus/);
assert.equal(JSON.stringify(kit),plain);console.log('Gun cards: words and numbers passed.');
if(!process.argv.includes('--game'))process.exit(0);

const only=process.argv.includes('--part')&&process.argv[process.argv.indexOf('--part')+1],part=n=>!only||only===n;
const {open}=await import('../gpu/lib.mjs'),{overlay}=await import('../weapons/overlay.mjs');
const i=process.argv.indexOf('--out'),out=i>0&&process.argv[i+1];if(out)fs.mkdirSync(out,{recursive:true});
let bad=0;const errors=[],J=JSON.stringify,ok=(t,g,m='')=>{if(!g)bad++;console.log((g?'  ok    ':'  FAILS ')+t,g?'':typeof m==='string'?m:J(m))};
const g=await open({page:'gpu-fight.html',size:'1280x720',tier:out?'High':'Low',query:'bag=1&enemy=pack',before:async p=>{p.on('console',m=>m.type()==='error'&&errors.push(m.text()));p.on('pageerror',e=>errors.push(e.message));await overlay(p)}});
try{const {p}=g,ready=async()=>{await p.waitForFunction(()=>window.FIGHT?.ready&&window.SHEET&&window.ARMS?.bag?.restored,null,{timeout:60000});await p.evaluate(()=>{const F=FIGHT;VISTA.hold();/* ?shot hides the glass */document.body.classList.remove('bare');F.him.step=()=>{};F.auto=()=>[0,0];F.safe=1e9;F.input.live=true;VISTA.frames(2);
  window.PUT=roll=>{const B=ARMS.bag,t=ARMS.hands.put('pistol',null);if(roll)t.gunAffixes=roll;B.put(t);ARMS.dress();ARMS.tell('bag',{what:'grant'});return t.uid};window.CELL=uid=>ARMS.bag.cells().findIndex(c=>c?.uid===uid);window.GO=(uid,h)=>{const q=ARMS.bag.equip(CELL(uid),h);VISTA.frames(3);return q}})};
 await ready();
 // what can be read in the box: each card with its rows, and whatever is too small, cut off or out of the window
 const read=box=>p.evaluate(box=>{const b=document.querySelector(box+'.on');if(!b)return null;const wrong=[];const cards=[...b.querySelectorAll('.ic')].filter(e=>e.offsetWidth).map(c=>{const r=c.getBoundingClientRect();if(r.left<-.5||r.top<-.5||r.right>innerWidth+.5||r.bottom>innerHeight+.5)wrong.push(['out',r.left,r.top,r.right,r.bottom]);for(const e of c.querySelectorAll('.property,dt,dd,.tier')){if(!e.offsetWidth)continue;const q=e.getBoundingClientRect();if(q.left<r.left-.5||q.right>r.right+.5||q.bottom>r.bottom+.5||e.scrollWidth>e.clientWidth+1||parseFloat(getComputedStyle(e).fontSize)<14)wrong.push(e.textContent)}
   return{whose:c.querySelector('.whose')?.innerText,bonus:[...c.querySelectorAll('.bonus')].map(e=>e.innerText),text:c.innerText,rows:Object.fromEntries([...c.querySelectorAll('dt')].map(e=>[e.innerText,e.nextSibling.innerText]))}});const r=b.getBoundingClientRect();return{cards,wrong,mode:b.className,box:[r.width,r.height].map(Math.round)}},box);
 const still=async n=>{if(out){await p.screenshot({path:`${out}/${n}.png`});process.emit('director:test-active')}};
 const says=(c,roll)=>c&&J(c.bonus)===J(gunAffixLines(roll))&&J(c.rows)===J(of(gun(roll)))&&/Each shot costs 5 HP\s+Needs more than 5 HP/.test(c.text);
 const uid=await p.evaluate(([a,b])=>{/* no chest gave these, so the save would take their bonuses away: not here. Part save has the true way, after loading again */if(ARMS.bag.link)ARMS.bag.link=()=>{};const l=PUT(a),h=PUT(b),o=PUT(null);const q=GO(l,'r');if(!q.ok)throw Error(q.why);return{low:l,high:h,old:o}},[LOW,HIGH]);
 const point=async sel=>{const b=await p.locator(sel).boundingBox();await p.mouse.move(b.x+b.width/2,b.y+b.height/2);await p.waitForTimeout(200)};
 if(part('cards'))for(const [W,H] of [[1280,720],[2560,1440],[640,900]]){const n=W+'x'+H+': ';await p.setViewportSize({width:W,height:H});await p.evaluate(()=>{VISTA.frames(2);if(!SHEET.on)SHEET.open()});await p.waitForTimeout(250);
  await point(`[data-cell="${await p.evaluate(u=>CELL(u),uid.high)}"]`);let c=await read('#sheetcard');await still(W+'-bag');ok(n+'in the bag, the highest roll',c&&says(c.cards.at(-1),HIGH)&&!c.wrong.length,c);const beside=c?.cards.find(x=>x.whose.startsWith('Right hand'));ok(n+'what he holds beside it, with its own roll'+(beside?'':' (NOT SHOWN: '+c?.mode+')'),beside?says(beside,LOW):W<700,c);
  await point(`[data-cell="${await p.evaluate(u=>CELL(u),uid.old)}"]`);c=await read('#sheetcard');ok(n+'a gun without a roll',c&&says(c.cards.at(-1),null)&&!c.wrong.length,c);
  await point('[data-slot="r"]');c=await read('#sheetcard');await still(W+'-hand');ok(n+'in his hand, the lowest roll',c&&c.cards.length===1&&says(c.cards[0],LOW)&&!c.wrong.length,c);
  // on the ground, a step before him
  await p.evaluate(u=>{SHEET.close();const B=ARMS.bag,q=B.drop(CELL(u));if(!q.ok)throw Error(q.why);const t=ARMS.hands.things.find(t=>t.uid===u);VISTA.frames(4)},uid.high);
  const at=await p.evaluate(u=>{const q=ARMS.hover.plates().find(q=>q[0].uid===u);return q&&[(q[2][0]+q[2][2])/2,(q[2][1]+q[2][3])/2]},uid.high);if(!at)ok(n+'its name on the ground',false,'none');else{await p.mouse.move(...at);await p.evaluate(()=>VISTA.frames(30));await p.waitForTimeout(200);c=await read('#itemcard');await still(W+'-ground');ok(n+'on the ground',c&&says(c.cards.at(-1),HIGH)&&!c.wrong.length,c);const b=c?.cards.find(x=>x.whose.startsWith('Right hand'));ok(n+'and what he holds'+(b?'':' (NOT SHOWN: '+c?.mode+')'),b?says(b,LOW):W<700,c);
   if(W===1280){await p.evaluate(([u,a])=>{ARMS.hands.things.find(t=>t.uid===u).gunAffixes=a;VISTA.frames(2)},[uid.high,TWO]);c=await read('#itemcard');ok(n+'a roll that comes while the card is open',c&&says(c.cards.at(-1),TWO),c);await p.evaluate(([u,a])=>{ARMS.hands.things.find(t=>t.uid===u).gunAffixes=a},[uid.high,HIGH])}}
  await p.mouse.move(2,2);await p.evaluate(u=>{const t=ARMS.hands.things.find(t=>t.uid===u),q=ARMS.bag.pick('weapon',t);if(q&&q.ok===false)throw Error(q.why);VISTA.frames(20)},uid.high)}
 // THE SHOTS: one mark right before him, one at the very end of the range; the dice at their lowest and highest, no critical blow
 await p.setViewportSize({width:640,height:360});
 if(part('shots'))for(const [name,u,roll] of [['lowest',uid.low,LOW],['highest',uid.high,HIGH],['none',uid.old,null]]){const w=gunStats(kit.weapons.pistol,roll);
  const r=await p.evaluate(([u,range,full])=>{const F=FIGHT,A=ARMS,H=A.hands,R=F.arena,res={near:[],far:[]};if(H.r.thing?.uid!==u){const q=GO(u,'r');if(!q.ok)throw Error(q.why)}H.kit.crit={open:0,plain:0,by:1};let at=null;for(let i=0;i<64&&at===null;i++){const a=i/64*6.283;let good=true;for(let d=0;d<=range+.6&&good;d+=.2){const x=F.pos.x+Math.sin(a)*d,z=F.pos.z+Math.cos(a)*d,y=R.y(x,z);if(y===null||!R.on(x,z,.3)||Math.abs(y-F.pos.y)>.4)good=false}if(good)at=a}if(at===null)throw Error('no open ground');
   for(const dice of [0,.999999]){H.rnd=()=>dice;F.hp=100;F.vel=[0,0];F.state='free';F.face=F.turn=at;F.aim.set(F.pos.x+Math.sin(at)*3,F.pos.y+.9,F.pos.z+Math.cos(at)*3);F.input.seen=F.input.live=true;
    const own=Object.hasOwn(A,'targets'),was=A.targets;A.targets=()=>[['near',full+.25-.001],['far',range+.25-.001]].map(([id,d])=>{const x=F.pos.x+Math.sin(at)*d,z=F.pos.z+Math.cos(at)*d;return{id,x,z,y:R.y(x,z),r:.25,h:1.8,hurt(){}}});let t0=null;const gun=H.r.thing,off=A.on((k,d)=>{if(k==='chaosBlast'){t0=H.clock;res.range=d.range;res.fan=d.half*2*180/Math.PI;res.load=gun.readyAt-H.clock}else if(k==='hit')res[d.target]?.push(d.dmg)});
    A.press('r');H.release('r');for(let n=0;n<40&&t0===null;n++)VISTA.frames(1);VISTA.frames(2);res.cost=100-F.hp;off();if(own)A.targets=was;else delete A.targets;VISTA.frames(130)}
   F.hp=5;const was=H.r.thing.readyAt;A.press('r');H.release('r');VISTA.frames(12);res.refused=F.hp===5&&H.r.thing.readyAt===was;F.hp=100;return res},[u,w.scatter.range,w.scatter.full]);
  const f=facts(kit,'pistol',false,gun(roll)),two=v=>+v.toFixed(2),seen=[['Damage',r.near.join(' to ')],f[1],[`At ${two(r.range)} m`,r.far.join(' to ')],['Spread',two(r.fan)+'°'],['Reloads in',two(r.load)+' s']];console.log('   ',name,J(seen));
  ok(`${name} roll: the gun shoots what its card says`,J(seen)===J(f),[seen,f]);ok(`${name} roll: five health a shot, refused at five`,r.cost===5&&r.refused,r)}
 // the whole way: an old save whose gun has no roll yet is given one, the card shows it, and after loading again it is the same
 if(part('save'))if(await p.evaluate(()=>!!ARMS.bag.settle)){await p.setViewportSize({width:1280,height:720});const seen=[];await p.evaluate(()=>{const k='vista-bag',s=JSON.parse(localStorage.getItem(k));s.bag=s.bag.map(x=>x==='pistol'?null:x);s.bag[s.bag.indexOf(null)]='pistol';s.r='longsword';if(s.l==='pistol')s.l='torch';s.over=[];s.claimed={'shrine-path-01':'pistol'};delete s.rolls;delete s.from;window.addEventListener('pagehide',()=>localStorage.setItem(k,JSON.stringify(s)));localStorage.setItem(k,JSON.stringify(s))});
  for(let n=0;n<2;n++){await p.reload();await ready();const t=await p.evaluate(()=>{SHEET.open();const c=ARMS.bag.cells(),i=c.findIndex(c=>c?.id==='pistol');return{i,roll:c[i]?.thing.gunAffixes,n:c.filter(c=>c?.id==='pistol').length}});await p.waitForTimeout(250);await point(`[data-cell="${t.i}"]`);const c=await read('#sheetcard');ok(n?'loaded again: the same card':'an old save: its gun has a roll and the card shows it',t.n===1&&t.roll?.length>=2&&c&&says(c.cards.at(-1),t.roll)&&!c.wrong.length,[t,c]);seen.push(J(t.roll))}ok('one roll for ever',seen[0]===seen[1],seen)}else ok('the save keeps the roll (js/inventory-fight.js)',false,'this copy does not save rolls yet');
 const loud=errors.filter(t=>!/404/.test(t));ok('the console is quiet',!loud.length,loud.join())
}finally{await g.end()}process.exit(bad?1:0);
