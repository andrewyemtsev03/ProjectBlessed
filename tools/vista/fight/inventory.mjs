// The bag (js/inventory.js, js/inventory-fight.js). node tools/vista/fight/inventory.mjs            the rules, without a browser
//                                                    node tools/vista/fight/inventory.mjs page [--shots <folder>]     and in the serpent's fight and the Bellwraith's, from one to the other and back
import {RELIC,INTERACT,inventory} from '../controls.mjs';
import fs from 'node:fs';import {fileURLToPath as P} from 'node:url';import {arsenal,TwoHands} from '../../../game/vista/js/weapons.js';import {Relics} from '../../../game/vista/js/relics.js';import {Inventory,blocked,NO,CELLS,SLOTS} from '../../../game/vista/js/inventory.js';
const J=JSON.stringify,json=JSON.parse(fs.readFileSync(P(new URL('../../../game/vista/js/weapons.json',import.meta.url)),'utf8')),names={weapons:json.weapons,relics:json.relics},/* the spares everybody starts with, in this order. The Still Heart is among them as soon as weapons.json knows it */SPARES=['dagger','dagger','thornblade','ember_step','stagger_ring','hanged_hand','stomp','giants_bone','frost_bind'].filter(id=>id in json.weapons||id in json.relics),ALLOF=SPARES.length+2/* and the two in his hands */,O={x:0,y:0,z:0};let bad=0;const ok=(w,y,m)=>{if(!y)bad++;console.log(`  ${y?'ok  ':'FAIL'} ${w}${m===undefined||y?'':' ('+(typeof m==='string'?m:J(m))+')'}`)};
// a hero without a body. not: relics this fight does not allow
const hero=({l='torch',r='longsword',not=[],cells}={})=>{const kit=arsenal(json,{}),H=new TwoHands(kit,()=>.5),relics={...json.relics};for(const k of not)delete relics[k];const R=new Relics(relics),S={live:true,paused:false,fallen:0,state:'free',phase:'',free:true},b=new Inventory({hands:H,relics:R,names,cells,refuse:()=>blocked(S),feet:()=>({x:3,y:1,z:4,yaw:.5})});if(l)H.take('l',O,H.put(l,O));if(r&&r!==l||r&&json.weapons[r].hands==='one')H.take('r',O,H.put(r,O));
 return{b,H,R,S,add:(id,c)=>{const w=id in json.weapons,t=w?H.put(id,O):R.put(id,null);t.at=null;return b.put(t,c)},fill:(n=b.room)=>{for(let i=0;i<n;i++){const t=H.put('dagger',O);t.at=null;b.put(t)}}}};
const ids=b=>b.bag.map(c=>b.thing(c)?.id||null).filter(Boolean).join(),has=b=>[b.hands.l.thing?.id||null,b.hands.r.thing?.id||null,b.hands.two,b.relics.held?.id||null].join();
// nothing twice, nothing lost, the pair is one that can be
const sound=(b,n)=>{const H=b.hands,held=new Set([H.l.thing,H.r.thing].filter(Boolean)),L=[...H.things,...b.relics.things],place=t=>(held.has(t)||b.relics.held===t?1:0)+(t.at?1:0)+(b.where(t)>=0?1:0),two=[...held].filter(t=>H.kit.weapons[t.id].hands==='two');return(n===undefined||L.length===n)&&L.every(t=>place(t)===1)&&H.things.every(t=>!!t.hand===held.has(t))&&(two.length?H.l.thing===H.r.thing&&H.two===two[0].id:!H.two&&(H.l.thing!==H.r.thing||!H.l.thing))&&new Set(b.bag.filter(Boolean).map(c=>c.kind+c.uid)).size===b.bag.filter(Boolean).length};

console.log('What there is');{const {b,add,H,R}=hero();add('ember_step');add('dagger',5);const s=b.slots(),c=b.cells();ok('eight slots, five of them armour and empty',s.map(q=>q.slot).join()===SLOTS.join()&&s.length===8&&s.filter(q=>q.armour&&!q.item).length===5);ok(CELLS+' cells',CELLS===36&&c.length===CELLS&&c[0].id==='ember_step'&&c[0].kind==='relic'&&c[0].usable&&c[5].name==='Dagger'&&c[1]===null,c.slice(0,6));ok('a weapon and a relic of the same uid are two things',H.things[0].uid===R.things[0].uid&&b.where(R.things[0])===0&&b.where(H.things[0])===-1);ok('what is in the bag is not found on the ground',H.near(O).l===null&&R.near(O)===null)}

console.log('Into his hands');{let {b,H,add}=hero();add('dagger',3);let q=b.equip(3,'l');ok('a dagger for the torch: they change places',q.ok&&q.took.id==='dagger'&&q.back[0].id==='torch'&&has(b)==='dagger,longsword,,'&&b.cells()[3].id==='torch'&&sound(b,3),has(b));
 q=b.equip(3,'r');ok('the torch in the right: the sword goes into the bag',q.ok&&has(b)==='dagger,torch,,'&&ids(b)==='longsword'&&sound(b,3),has(b));
 b.stow('l');q=b.equip(b.where(H.things[1]),'l');ok('into an empty hand: nothing comes back, the cell is free',q.ok&&!q.back.length&&has(b)==='longsword,torch,,'&&sound(b,3),has(b))
 ok('a hand is no place for a relic, nor a belt for a sword',(add('ember_step',9),b.can(9,'l')===NO.hand)&&b.can(b.where(H.things[2]),'relic')===NO.relic);ok('no armour yet, an empty cell, no such cell',b.can(9,'head')===NO.armour&&b.can(35,'l')===NO.empty&&b.can(CELLS,'l')===NO.cell&&b.can(-1,'l')===NO.cell&&b.can(1.5,'l')===NO.cell&&b.can(9,'tail')===NO.cell);
 const o=hero();delete o.H.kit.weapons.torch.moves.r;o.add('torch',0);ok('what is not made for that hand',o.b.can(0,'r')===NO.right&&o.b.can(0,'l')===null)}

console.log('Both hands');for(const h of ['l','r']){let {b,add,fill}=hero();add('thornblade',7);let q=b.equip(7,h);ok(h+': it takes both and gives back two',q.ok&&q.back.length===2&&has(b)==='thornblade,thornblade,thornblade,'&&b.cells()[7].id==='torch'&&ids(b)==='longsword,torch'&&sound(b,3),[has(b),ids(b)]);
 q=b.equip(7,h);ok(h+': one hand takes the torch, the great blade leaves both',q.ok&&q.back.length===1&&b.hands[h].thing.id==='torch'&&!b.hands[h==='l'?'r':'l'].thing&&sound(b,3),has(b));
 q=b.equip(7,h);ok(h+': back again, one comes out',q.ok&&q.back.length===1&&sound(b,3));b.stow(h);ok(h+': stowed it leaves both',has(b)===',,,'&&sound(b,3))}
{const {b,add,fill}=hero();add('thornblade',7);fill();const was=J([has(b),b.bag]);ok('full bag: two would come back and one cell is free: no',b.can(7,'l')===NO.full&&J(b.equip(7,'l'))===J({ok:false,why:NO.full})&&J([has(b),b.bag])===was&&sound(b));ok('but one for one goes',b.equip(0,'l').ok&&sound(b));ok('nothing more fits in',b.stow('l').why===NO.full&&b.stow('r').why===NO.full);b.drop(1);ok('with one cell more the great blade goes',b.equip(7,'r').ok&&b.room===0&&sound(b),b.room);ok('and full again: a dagger for the great blade goes',b.equip(0,'r').ok&&b.cells()[0].id==='thornblade'&&sound(b))}
{const {b,add,fill}=hero({r:null});add('thornblade',0);fill();ok('full bag and only one hand full: the great blade goes',b.equip(0,'r').ok&&b.cells()[0].id==='torch'&&sound(b))}
{const {b,H,add}=hero();add('dagger',0);H.press('l');H.step(.01,.01,'free',0);ok('what a stroke was is over when hands change',H.now&&b.equip(0,'l').ok&&H.arms('l').id==='dagger'&&H.l.mem===0&&H.l.next===0)}

console.log('One relic, and it goes on waiting');{const {b,R,add}=hero();add('ember_step',0);add('stomp',1);ok('onto his belt',b.equip(0,'relic').ok&&has(b)==='torch,longsword,,ember_step'&&!b.cells()[0]);R.press();R.step(.01,'free',0,null);R.now=null;const cd=json.relics.ember_step.cooldown;ok('used',Math.abs(R.left-cd)<.02,R.left);R.asked=.2;b.equip(1,'relic');ok('changed: one is worn, the other in its cell',has(b).endsWith('stomp')&&b.cells()[1].id==='ember_step'&&R.left===0&&R.asked===0&&sound(b,4));for(let i=0;i<20;i++)R.step(.1,'free',0,null);const c=b.cells()[1];ok('in the bag it goes on',Math.abs(c.left-(cd-2))<.02&&Math.abs(c.part-2/cd)<.01,c.left);b.equip(1,'relic');ok('and has the rest of it left when it is worn again: nothing gained',Math.abs(R.left-(cd-2))<.02&&R.press()==='waits',R.left);b.stow('relic',20);ok('stowed: he has none',!R.held&&R.press()==='none'&&b.cells()[20].id==='ember_step'&&sound(b,4))}

console.log('In the bag, to the ground and up again');{const {b,H,R,S,add,fill}=hero();add('dagger',0);add('stomp',1);ok('move to a free one, and two for each other',b.move(0,9).ok&&!b.cells()[0]&&b.move(9,1).ok&&b.cells()[1].id==='dagger'&&b.cells()[9].id==='stomp'&&sound(b,4));ok('nothing from nothing, nothing to nowhere',b.move(0,2).why===NO.empty&&b.move(1,CELLS).why===NO.cell);ok('stow to a cell, not onto something',b.stow('l',9).why===NO.taken&&b.stow('l',10).ok&&b.stow('l').why===NO.empty&&b.stow('legs').why===NO.armour);
 let q=b.drop(1);ok('dropped it lies at his feet',q.ok&&J(q.thing.at)===J({x:3,y:1,z:4,yaw:.5})&&H.near({x:3,y:1,z:4}).l===q.thing&&sound(b,4));b.drop(9);ok('the relic as well',R.near({x:3,y:1,z:4})?.id==='stomp');ok('too far off',b.pick(O).why===NO.far);const f={x:3.1,y:1,z:4};ok('up again, by kind and by name',b.pick(f,'relic').thing.id==='stomp'&&b.pick(f,'relic').why===NO.far&&b.pick(f,'weapon',q.thing).ok&&sound(b,4));b.drop(b.where(q.thing));fill();ok('not into a full one',b.pick(f).why===NO.full&&!!q.thing.at)}
{const {b,H,R,fill}=hero();const d=H.put('thornblade',{x:1,y:0,z:0}),q=H.take('l',O,d);ok('what he changed for something else: into the bag',b.keep(q.laid).length===2&&ids(b)==='torch,longsword'&&sound(b,3));const o=hero();o.fill(CELLS-1);const e=o.H.take('l',O,o.H.put('thornblade',O)),k=o.b.keep(e.laid);ok('one free cell: the first goes in, the other stays on the ground',k.length===1&&k[0].id==='torch'&&!!e.laid[1].at&&sound(o.b))}

console.log('When he may not');{const {b,S,H,R,add}=hero();add('dagger',0);add('stomp',1);add('ember_step',2);b.equip(1,'relic');H.put('dagger',O);const was=()=>J([has(b),b.bag,H.things.map(t=>[t.at,t.hand]),R.things.map(t=>t.at)]),w0=was();
 for(const [what,s,why] of [['in the middle of a stroke',{state:'slash',free:false},NO.busy],['in a roll',{state:'dodge',free:false},NO.busy],['while he uses a relic',{state:'skill',free:false},NO.busy],...['grow','on','crumble','back'].map(p=>['the giant\'s arms: '+p,{phase:p},NO.bone]),['fallen',{fallen:.1,state:'fallen',free:false},NO.fallen],['in a grip',{state:'held',free:false},NO.held],['over the edge',{state:'plunge',free:false},NO.held],['paused',{paused:true},NO.paused],['before it begins',{live:false},NO.yet]]){const o={...S};Object.assign(S,s);const L=[b.equip(0,'l'),b.equip(2,'relic'),b.stow('l'),b.stow('relic'),b.move(0,5),b.drop(0),b.pick(O)];ok(what+': '+why,L.every(q=>q.ok===false&&q.why===why)&&b.can(0,'l')===why&&b.canStow('r')===why&&b.canDrop(0)===why&&was()===w0,L);Object.assign(S,o)}
 ok('and then he may again',b.equip(0,'l').ok);ok('every reason is a few plain words',Object.values(NO).every(s=>s.length>5&&s.length<50))}

console.log('Written down and read again');{const A=hero();A.add('dagger',4);A.add('giants_bone',6);A.add('ember_step',7);A.add('thornblade',8);A.b.equip(7,'relic');A.b.equip(4,'l');const q=JSON.parse(J(A.b.store()));ok('by name, no uid in it',q.l==='dagger'&&q.r==='longsword'&&q.relic==='ember_step'&&q.bag[4]==='torch'&&q.bag[6]==='giants_bone'&&q.bag.length===CELLS&&!/uid/.test(J(q)),q);
 const lie=B=>{for(const id of ['dagger','dagger','thornblade'])B.H.put(id,O);for(const id in B.R.kit)B.R.put(id,O)};const B=hero();lie(B);const n=B.H.things.length+B.R.things.length,m=B.b.restore(q);ok('the same in the next fight, cell by cell',J(B.b.store())===J(q)&&has(B.b)===has(A.b),B.b.store());ok('taken from what lies there: nothing is made, nothing is twice',!m.made.length&&!m.laid.length&&sound(B.b,n)&&B.H.things.filter(t=>t.id==='dagger'&&t.at).length===1);
 const C=hero({not:['giants_bone','stomp']});lie(C);C.b.restore(q);const c=C.b.cells()[6];ok('what is not allowed there stays in the bag and says so',c.id==='giants_bone'&&!c.usable&&c.why===NO.place&&C.b.can(6,'relic')===NO.place&&C.b.canDrop(6)===NO.place&&C.b.cells()[8].usable);ok('it can be moved, and is written down',C.b.move(6,0).ok&&C.b.store().bag[0]==='giants_bone');
 const D=hero({not:['ember_step']});D.b.restore(q);ok('worn, and not allowed: into the bag, the belt is empty',has(D.b)==='dagger,longsword,,'&&D.b.cells().some(c=>c?.id==='ember_step'&&!c.usable)&&D.b.store().bag.includes('ember_step'));ok('what lies nowhere there is made',D.H.things.filter(t=>t.id==='thornblade').length===1);
 const E=hero();E.b.stow('l');E.b.drop(0);const e=E.b.store(),G=hero(),g=G.b.restore(e);ok('the torch he left behind lies at his feet, it is not lost',has(G.b)===',longsword,,'&&g.laid[0].id==='torch'&&G.H.things[0].at.x===3&&sound(G.b,2));
 const W=hero(),w={...q,bag:q.bag.slice(0,24)};W.b.restore(w);ok('a bag of 24, as it was written before, comes back into 36',ids(W.b)===ids(A.b)&&W.b.cells().length===CELLS&&W.b.move(8,35).ok&&sound(W.b));
 const T=hero();T.add('thornblade',0);T.b.equip(0,'l');const U=hero();lie(U);U.b.restore(T.b.store());ok('both hands on one thing',has(U.b)==='thornblade,thornblade,thornblade,'&&sound(U.b));
 const M=hero();M.b.restore({l:'moth_lantern',r:'longsword',relic:'moth_lantern',bag:['moth_lantern','no such thing','toString',null,7,{},'dagger'],over:'x'});ok('no Moth Lantern, and nothing that nobody knows',has(M.b)===',longsword,,'&&ids(M.b)==='dagger'&&!/moth/.test(J(M.b.store()))&&sound(M.b));for(const x of [null,undefined,7,'x',{},{bag:3}])if(M.b.restore(x)!==null)ok('nonsense is nothing',false,x);ok('nonsense changes nothing',ids(M.b)==='dagger');
 const F=hero({not:['stomp']});F.b.restore({l:'thornblade',r:'dagger',relic:'stomp',bag:Array(CELLS).fill('dagger')});ok('too much for the bag, and a pair that cannot be: nothing is lost',has(F.b)==='thornblade,thornblade,thornblade,'&&F.b.store().over.sort().join()==='dagger,stomp'&&sound(F.b),F.b.store().over);const Z=F.b.store();Z.bag[0]=Z.bag[1]=null;const Y=hero();Y.b.restore(Z);ok('and is there when there is room',!Y.b.store().over.length&&ids(Y.b).includes('stomp')&&sound(Y.b))}

console.log('Fight starters');{
 const fresh=hero(),b=fresh.b;
 fresh.H.kit.weapons.future={...fresh.H.kit.weapons.thornblade,id:'future'};
 fresh.R.kit.future_relic=fresh.R.kit.stomp;
 b.names={weapons:fresh.H.kit.weapons,relics:fresh.R.kit};
 b.start(null);
 const clean=b=>sound(b)&&![...b.hands.things,...b.relics.things].some(t=>t.at);
 ok('both daggers and every loose item, no ground',ids(b)===SPARES.join()&&clean(b));
 const old=hero(),save={l:'dagger',r:null,relic:'stomp',bag:[null,'moth_lantern','torch','dagger']};
 old.b.start(save);const next=hero();next.b.start(old.b.store());
 ok('old cells and empty hand survive, missing starters filled once',has(old.b)==='dagger,,,stomp'&&old.b.cells()[3].id==='dagger'&&clean(old.b)&&sound(old.b,ALLOF)&&J(next.b.store())===J(old.b.store()));
 const full=hero(),again=hero();full.b.start({l:'thornblade',r:'thornblade',bag:Array(36).fill('dagger'),over:['stomp']});
 const q=full.b.store();again.b.start(q);
 ok('overflow is stable, no ground and one two-hander',clean(full.b)&&q.over.length===SPARES.length-1&&J(q)===J(again.b.store()),q);
 q.bag[4]=null;const room=hero();room.b.start(q);
 ok('old overflow has priority when space opens',room.b.cells()[4].id==='stomp'&&room.b.over.length===SPARES.length-2&&clean(room.b));
 const other=hero({not:['stomp','giants_bone']});other.b.start(old.b.store());
 ok('restricted relics retained once',clean(other.b)&&other.b.cells().filter(c=>c&&!c.usable).length===2);
 const gallery=hero({not:['stomp','giants_bone']}).b;gallery.start(null);
 ok('fresh restricted start owns the whole kit',clean(gallery)&&J(gallery.store())===J(b.store())&&gallery.can(7,'relic')===NO.place&&gallery.canDrop(7)===NO.place);
 const field=hero().b;field.start(gallery.store());
 ok('field unlocks the same items without duplicates',clean(field)&&J(field.store())===J(b.store())&&field.can(7,'relic')===null);
}
console.log('The Still Heart');{
 // with and without its entry in weapons.json, whichever is there
 const {frost_bind,...without}=json.relics,known={...without,frost_bind:frost_bind||{...json.relics.stagger_ring,name:'The Still Heart',cooldown:45}};
 const born=(relics,save)=>{const h=hero();h.R.kit=relics;h.b.names={weapons:json.weapons,relics};h.b.start(save);return h.b},n=b=>{const q=b.store();return[q.relic,...q.bag,...q.over].filter(id=>id==='frost_bind').length},lies=b=>[...b.hands.things,...b.relics.things].some(t=>t.at);
 const b=born(known,null),at=b.cells().findIndex(c=>c?.id==='frost_bind');ok('new game: once, last of the nine spares, usable, not on the ground',n(b)===1&&at===8&&b.cells()[at].usable&&!lies(b)&&sound(b,11),b.store());
 const before=born(without,null);before.equip(before.cells().findIndex(c=>c?.id==='hanged_hand'),'relic');before.move(0,20);const old=before.store(),now=born(known,old),q=now.store();ok('no entry for it: no such thing, and nothing breaks',n(before)===0&&!lies(before)&&sound(before,10));
 ok('a save from before it: it is added once, all else stays where it was',n(now)===1&&q.l===old.l&&q.r===old.r&&q.relic==='hanged_hand'&&old.bag.every((id,i)=>!id||q.bag[i]===id)&&!lies(now)&&sound(now,11),q);
 ok('loaded again and again: still one',J(born(known,born(known,q).store()).store())===J(q));
 now.equip(now.cells().findIndex(c=>c?.id==='frost_bind'),'relic');const worn=born(known,now.store());ok('worn, it is still worn after loading, with no second one in the bag',worn.relics.held?.id==='frost_bind'&&n(worn)===1&&sound(worn,11));
 const stuffed={...old,relic:null,bag:[...old.bag.filter(Boolean),'hanged_hand'].concat(Array(CELLS).fill('dagger')).slice(0,CELLS),over:[]},full=born(known,stuffed),w=full.store();ok('a full bag: nothing is pushed out, it waits for room',n(full)===1&&w.over.join()==='frost_bind'&&J(w.bag)===J(stuffed.bag)&&!lies(full),w);
 w.bag[30]=null;const roomy=born(known,w);ok('and takes the first cell that is free',roomy.cells()[30].id==='frost_bind'&&n(roomy)===1&&!roomy.over.length);
}
console.log('What chests have given');{
 const start=(save,rewards)=>{const h=hero();h.H.kit.weapons.pistol={...h.H.kit.weapons.dagger,id:'pistol'};h.b.names={weapons:h.H.kit.weapons,relics:json.relics};h.b.start(save,rewards);return h.b},n=b=>[...b.store().bag,b.store().l,b.store().r,...b.store().over].filter(k=>k==='pistol').length;
 ok('it is no starter',n(start(null))===0);const b=start(null,['pistol']);ok('claimed but left lying: it is his again, once',n(b)===1&&sound(b));ok('and once only, however often he comes back',n(start(start(b.store(),['pistol']).store(),['pistol']))===1);
 const c=start(b.store(),['pistol']);c.equip(c.cells().findIndex(i=>i?.id==='pistol'),'r');ok('in his hand it counts as well',n(start(c.store(),['pistol']))===1&&start(c.store(),['pistol']).store().r==='pistol');
 const f=start({l:'torch',r:'longsword',bag:Array(CELLS).fill('dagger')},['pistol']);ok('a full bag: it waits, it is not lost',n(f)===1&&f.store().over.includes('pistol'));
}
console.log('Ten thousand changes at random');{const all=hero();for(const id of ['dagger','dagger','thornblade'])all.H.put(id,O);for(const id in json.relics)all.R.put(id,{x:.5,y:0,z:0});const {b,H,R}=all,n=H.things.length+R.things.length;let s=7,wrong=0,did=0;const r=k=>(s=(s*16807)%2147483647)%k;b.feet=()=>({x:r(9)/10,y:0,z:0,yaw:0});for(let i=0;i<10000;i++){const c=r(CELLS),h=['l','r','relic'][r(3)],can=[b.can(c,h),b.canStow(h),b.canDrop(c)],k=r(6),q=k===0?b.equip(c,h):k===1?b.stow(h):k===2?b.move(c,r(CELLS)):k===3?b.drop(c):k===4?b.pick(O):(t=>t?(b.keep(t.laid),{ok:true}):{ok:false})(H.take(['l','r'][r(2)],O));if(k<2&&(can[k]===null)!==q.ok||k===3&&(can[2]===null)!==q.ok||!sound(b,n))wrong++;did+=q.ok}ok('nothing twice, nothing lost, never a pair that cannot be',!wrong&&did>1000,[wrong,did])}

/* ---- in the real page ---- */ // there he has the five pieces of armour as well (js/armour.js)
const STARTS=[...SPARES,...Object.entries((await import('../../../game/vista/js/armour.js')).PIECES).filter(e=>!e[1].own/* those are on him */).map(e=>e[0])];
// node tools/vista/fight/inventory.mjs gallery [dead|pack] [--capture, with FIGHT_OUT]     the gallery and the field, then the bridge (dead) and the court (pack); --straight: only the place that is named, all of it is too much for one minute; and --part worn | travel | home | refuse: what he puts on there, his way out with it, by the serpent home again and a reload, a relic from place to place
if(process.argv.includes('gallery')){
 process.env.FIGHT_PAGE='gpu-fight.html';
 const {open}=await import('./lib.mjs'),g=await open({tier:'Low',size:'960x540',query:'enemy=bellwraith&bag=1'}),p=g.p;
 try{
  const inspect=async(label,restricted)=>{
   const s=await p.evaluate(()=>{
    VISTA.frames(3);
    const A=ARMS,B=A.bag,R=A.skills.relic,H=A.hands,at=id=>B.cells().findIndex(t=>t?.id===id),i=at('stomp'),bone=at('giants_bone');
    return {ids:B.store().bag.filter(Boolean).join(),can:B.can(i,'relic'),drop:B.canDrop(i),bone:B.can(bone,'relic'),torch:A.torch(),
     total:H.things.length+R.things.length+B.away.length+B.over.length,
     clear:H.things.every(t=>!t.at&&(t.hand||!A.items.get(t.uid).visible))&&R.things.every(t=>!t.at&&!A.bears.bodies.get(t.uid).visible)&&
      !A.wield.tags.size&&!document.querySelector('[data-relic-uid]')};
   });
   ok(label,s.ids===STARTS.join()&&s.total===ALLOF&&s.clear&&s.torch==='held'&&s.can===(restricted?NO.place:null)&&s.drop===s.can&&s.bone===null,s);
  };
  if(!process.argv.includes('--straight')){await inspect('gallery first, all starters: the Stomp and the bone are both for this place',false);
  await inventory(p);
  await p.waitForFunction(()=>window.SHEET?.on&&SHEET.bag[7].getAttribute('aria-label')!=='empty',null,{timeout:4000});
  if(process.argv.includes('--capture')&&process.env.FIGHT_OUT)await p.screenshot({path:process.env.FIGHT_OUT+'/gallery.png'});
  await inventory(p);
  ok('deliberate drop appears and can be recovered',await p.evaluate(async()=>{
   const A=ARMS,B=A.bag,t=B.drop(0).thing;await PLAY(.25);
   const visible=t?.at&&A.items.get(t.uid).visible&&A.wield.tags.has(t.uid);
   return !!visible&&B.pick('weapon',t).ok&&!!localStorage.getItem('vista-bag');
  }));
  for(const enemy of ['serpent','serpent','bellwraith']){
   const url=p.url().replace(/enemy=\w+/,'enemy='+enemy);
   if(url===p.url())await p.reload();else await p.goto(url);
   await p.waitForFunction(()=>window.FIGHT?.ready,null,{timeout:60000});
   await p.evaluate(()=>VISTA.hold());
   await inspect(enemy+' with saved gear',false);
  }}
  // The bridge and the court, with keys and clicks on the sheet. Which relics a place refuses: none any more, the Stomp has ground of its own everywhere (relic-stomp.js)
  const START=STARTS.join(),LEFT={dead:[],pack:[],bellwraith:[],serpent:[]};
  const go=async(enemy,fresh)=>{
   if(fresh)await p.evaluate(()=>localStorage.removeItem('vista-bag'));
   const url=p.url().replace(/enemy=\w+/,'enemy='+enemy);
   if(url===p.url())await p.reload();else await p.goto(url);
   await p.waitForFunction(()=>window.FIGHT?.ready&&window.ARMS?.bag?.restored&&window.SHEET,null,{timeout:120000});
   await p.addStyleTag({content:'#load{display:none!important}#panel{display:none}'});
   await p.evaluate(()=>VISTA.hold());
  };
  const see=()=>p.evaluate(()=>{
   VISTA.frames(3);
   const A=ARMS,B=A.bag,R=A.skills.relic,H=A.hands,h=FIGHT.hero,q=B.store(),held=[...new Set([H.l.thing,H.r.thing])].filter(Boolean);
   return {l:q.l,r:q.r,relic:R.held?.id||null,two:H.two||null,body:h.kind('l')+','+h.kind('r'),bag:q.bag.map(x=>x||'-').join().replace(/(,-)+$/,''),torch:A.torch(),state:FIGHT.state,fallen:FIGHT.fallen,
    barred:B.cells().filter(x=>x&&!x.usable).map(x=>x.id).sort().join(),
    all:[...held.map(t=>t.id),R.held?.id,...q.bag,...(q.over||[])].filter(Boolean).sort().join(),
    total:H.things.length+R.things.length+B.away.length+B.over.length,
    ground:[...H.things,...R.things].filter(t=>t.at).map(t=>t.id).join(),
    seen:[...H.things.filter(t=>!t.hand&&A.items.get(t.uid)?.visible),...R.things.filter(t=>A.bears.bodies.get(t.uid)?.visible)].map(t=>t.id).join(),
    names:A.wield.tags.size+document.querySelectorAll('[data-relic-uid]').length};
  });
  const ALL=[...START.split(','),'torch','longsword'].sort().join();
  // everything once, nothing on the ground, in the picture or named there, and only what this place refuses is refused
  const whole=(s,enemy)=>s.all===ALL&&s.total===ALLOF&&!s.ground&&!s.seen&&!s.names&&s.barred===LEFT[enemy].filter(id=>s.bag.split(',').includes(id)).sort().join()&&!s.fallen;
  const cell=id=>p.evaluate(id=>ARMS.bag.cells().findIndex(c=>c?.id===id),id),at=i=>p.locator('.cell[data-cell="'+i+'"]');
  const click=async(id,button='left')=>{await at(await cell(id)).click({button});return see()};
  const sheet=async on=>{await inventory(p);await see();return await p.evaluate(()=>SHEET.on)===on};
  const has=(s,l,r,relic,bag)=>s.l===l&&s.r===r&&s.relic===relic&&s.bag===bag,shot=async n=>{if(process.argv.includes('--capture')&&process.env.FIGHT_OUT)await p.screenshot({path:process.env.FIGHT_OUT+'/'+n+'.png'})};
  const part=process.argv.includes('--part')?process.argv[process.argv.indexOf('--part')+1]:'',does=n=>!part||part===n;
  const only=['dead','pack'].filter(e=>process.argv.includes(e));
  if(part!=='refuse')for(const enemy of only.length?only:['dead','pack']){
   console.log(enemy==='dead'?'On the bridge (dead)':'In the court (pack)');
   await go(enemy,true);let s=await see();
   ok(enemy+': fresh start, every spare in the bag and nothing on the ground',has(s,'torch','longsword',null,START)&&s.body==='torch,longsword'&&s.torch==='held'&&whole(s,enemy),s);
   ok(enemy+': I opens the sheet',await sheet(true));
   if(does('worn')){
   await p.waitForFunction(L=>L.every((id,i)=>/ember_step|stagger_ring/.test(id)||SHEET.bag[i].querySelector('i.thing')),STARTS,{timeout:4000}).catch(()=>{});
   const shown=await p.evaluate(()=>SHEET.bag.map(c=>{const i=c.querySelector('i.thing');return{name:c.getAttribute('aria-label'),text:c.textContent,pic:!!i,filter:i&&getComputedStyle(i).filter}}));
   /* Ember step and Stagger ring have no art: their names stand there */ok(enemy+': every spare is shown, the other cells are empty',shown.slice(0,STARTS.length).every(c=>c.name!=='empty'&&(c.pic||c.text===c.name))&&STARTS.every((id,i)=>/ember_step|stagger_ring/.test(id)||shown[i].pic)&&shown.length===CELLS&&shown.slice(STARTS.length).every(c=>!c.pic&&c.name==='empty'),shown.slice(0,STARTS.length+1));
   await shot(enemy+'-fresh');
   for(const id of ['stomp','giants_bone']){
    const i=await cell(id),no=LEFT[enemy].includes(id);
    ok(enemy+': '+id+(no?' looks disabled':' looks ready'),/grayscale/.test(shown[i].filter||'')===no,shown[i]);
    await at(i).hover();await see();
    const card=await p.evaluate(()=>({on:SHEET.card.classList.contains('on'),why:[...SHEET.card.querySelectorAll('.not')].map(e=>e.textContent)}));
    ok(enemy+': the card of '+id+(no?' says why not':' has no refusal'),card.on&&(no?card.why.includes(NO.place):!card.why.length),card);
    await shot(enemy+'-'+id);
    if(!no)continue;
    s=await click(id);const why=await p.evaluate(()=>SHEET.why.classList.contains('on')&&SHEET.why.textContent);
    ok(enemy+': '+id+' cannot be worn, and the sheet says so',has(s,'torch','longsword',null,START)&&why===NO.place,[why,s]);
    const b=await at(i).boundingBox();await p.mouse.move(b.x+b.width/2,b.y+b.height/2);await p.mouse.down();await p.mouse.move(300,270,{steps:6});await p.mouse.up();s=await see();
    ok(enemy+': '+id+' cannot be dragged onto the ground',has(s,'torch','longsword',null,START)&&whole(s,enemy),s);
   }
   s=await click('dagger');ok(enemy+': left click, dagger and torch change places',has(s,'dagger','longsword',null,START.replace('dagger','torch'))&&s.body==='dagger,longsword'&&s.torch==='none'&&s.state==='free'&&whole(s,enemy),s);
   s=await click('torch');ok(enemy+': and back, the torch is held',has(s,'torch','longsword',null,START)&&s.torch==='held'&&whole(s,enemy),s);
   s=await click('dagger','right');ok(enemy+': right click, the dagger is in the right hand',has(s,'torch','dagger',null,START.replace('dagger','longsword'))&&s.body==='torch,dagger'&&whole(s,enemy),s);
   s=await click('longsword','right');ok(enemy+': and the longsword again',has(s,'torch','longsword',null,START)&&whole(s,enemy),s);
   s=await click('thornblade');ok(enemy+': the Thorn-iron takes both hands, both weapons are in the bag',s.two==='thornblade'&&s.l==='thornblade'&&['torch','longsword'].every(id=>s.bag.split(',').includes(id))&&whole(s,enemy),s);
   await click('torch');s=await click('longsword','right');ok(enemy+': one hand each again',has(s,'torch','longsword',null,START)&&s.body==='torch,longsword'&&!s.two&&whole(s,enemy),s);
   }
   s=await click('ember_step');ok(enemy+': a relic is worn',s.relic==='ember_step'&&s.bag===START.replace('ember_step','-')&&whole(s,enemy),s);
   s=await click('hanged_hand');ok(enemy+': another takes its place',s.relic==='hanged_hand'&&s.bag===START.replace('ember_step','-').replace('hanged_hand','ember_step')&&whole(s,enemy),s);
   const mine=await click('dagger');ok(enemy+': I closes the sheet',await sheet(false));
   // his choice goes with him through every place and home again
   const away=[enemy==='dead'?'pack':'dead','bellwraith'],home=['serpent',enemy,enemy];
   for(const next of part==='travel'?away:part==='home'?home:part?[]:[...away,...home]){
    await go(next);s=await see();
    ok(enemy+' to '+next+': same hands, relic and cells, nothing twice',has(s,mine.l,mine.r,mine.relic,mine.bag)&&s.l==='dagger'&&s.relic==='hanged_hand'&&s.body===mine.body&&whole(s,next),s);
   }
  }
  if(does('refuse')){console.log('A relic from place to place');
  await go('dead',true);await sheet(true);let s=await click('giants_bone');ok('the bone is worn on the bridge',s.relic==='giants_bone'&&whole(s,'dead'),s);
  await go('pack');s=await see();ok('in the court as well',s.relic==='giants_bone'&&whole(s,'pack'),s);
  await go('dead');s=await see();ok('back on the bridge it is still worn',s.relic==='giants_bone'&&whole(s,'dead'),s)}
  ok('no page errors',!g.errors.length,g.errors);
 }finally{await g.close()}
}
if(process.argv.includes('save')){
 process.env.FIGHT_PAGE='gpu-fight.html';
 const {open}=await import('./lib.mjs'),g=await open({tier:'Low',size:'800x450',query:'enemy=serpent&bag=1'});
 try{
  const result=await g.p.evaluate(()=>{
   const B=ARMS.bag,key='vista-bag',get=()=>localStorage.getItem(key);
   localStorage.setItem(key,JSON.stringify({...B.store(),v:2,other:{ids:[7]}}));
   const success=B.write({flags:{one:true}}),moved=B.move(0,35).ok;
   const before=get(),record=JSON.parse(before),original=Storage.prototype.setItem;
   let failed;
   try{
    Storage.prototype.setItem=()=>{throw new DOMException('Full','QuotaExceededError')};
    failed=B.write({flags:{two:true}});
   }finally{Storage.prototype.setItem=original}
   return {success,moved,record,failed,unchanged:get()===before};
  });
  const {success,moved,record,failed,unchanged}=result;
  ok('save returns true and a normal move preserves additional fields',success===true&&moved&&record.v===2&&record.other?.ids[0]===7&&record.flags?.one&&record.bag[35]==='dagger',result);
  ok('failed replacement returns false and leaves the previous record intact',failed===false&&unchanged,result);
  ok('no page errors',!g.errors.length,g.errors);
 }finally{await g.close()}
}
if(process.argv.includes('page')){process.env.FIGHT_PAGE='gpu-fight.html';const {open,args}=await import('./lib.mjs'),[o]=args();
 const g=await open({quiet:true,size:o.size||'640x360',tier:o.tier||'Low',query:'enemy=serpent&shake=0&bag=1',hold:true}),p=g.p,K=p.keyboard,q=(f,a)=>p.evaluate(f,a),run=t=>q(t=>PLAY(t),t),shot=async n=>{if(o.shots){fs.mkdirSync(o.shots,{recursive:true});await run(.05);await p.screenshot({path:o.shots+'/'+n+'.png'})}};
 // he stands still, nobody strikes him; what he is said to have, what his body has, and which weapons throw a shadow
 const calm=()=>q(()=>{const F=FIGHT,A=ARMS;F.auto=()=>[0,0];F.wound=()=>false;F.seize=()=>false;for(const k in F.told||{})F.told[k]=1;window.HEARD=[];A.on((k,d)=>{if(['bag','took','laid','relic took'].includes(k))HEARD.push(k==='bag'?'bag:'+d.what:k)});
  window.SEE=()=>{const H=A.hands,R=A.skills.relic,h=F.hero,seen=o=>{for(let m=o;m;m=m.parent)if(!m.visible)return false;return true},up=(o,r)=>{for(;o;o=o.parent)if(o===r)return true;return false},cast=VISTA.world.shadows.cast,ghosts=H.things.filter(t=>!t.at&&!t.hand&&A.items.get(t.uid)).filter(t=>{const o=A.items.get(t.uid);return o.parent||cast.some(c=>seen(c.m)&&up(c.m,o))}).map(t=>t.id),dark=H.things.filter(t=>(t.at||t.hand)&&A.items.get(t.uid)).filter(t=>!cast.some(c=>c.m&&seen(c.m)&&up(c.m,A.items.get(t.uid)))&&!(h.holds.r===h.longsword&&A.items.get(t.uid)===h.longsword)).map(t=>t.id);
   /* names on the ground (relic-drops.js): of what is his, there may be none; of what lies near him, there is one */const name=(t,w)=>w?A.wield.tags.get(t.uid):document.querySelector('[data-relic-uid="'+t.uid+'"]'),named=[...H.things.map(t=>[t,true]),...R.things.map(t=>[t,false])];
   return{ghostNames:named.filter(([t,w])=>!t.at&&name(t,w)).map(q=>q[0].id),named:named.filter(([t,w])=>t.at&&name(t,w)).map(q=>q[0].id),l:H.l.thing?.id||null,r:H.r.thing?.id||null,body:[h.kind('l'),h.kind('r')].join(),relic:R.held?.id||null,mine:h.relic||null,left:+R.left.toFixed(2),bag:A.bag.cells().map(c=>c&&c.id+(c.usable?'':'!')).filter(Boolean).join(),lie:H.things.filter(t=>t.at).map(t=>t.id).sort().join(),torch:A.torch(),ghosts,dark,slots:[...document.querySelectorAll('#hands .slot span')].map(e=>e.textContent).join(),orb:document.querySelector('#socket')?.getAttribute('aria-label')??null,state:F.state,saved:JSON.parse(localStorage.getItem('vista-bag'))}};
  window.TO=t=>{F.pos.set(t.at.x+.3,t.at.y,t.at.z+.2)};window.CELL=id=>A.bag.cells().findIndex(c=>c?.id===id)}),see=()=>q(()=>SEE()),ready=async(e,bag='bag=1')=>{await p.goto(p.url().replace(/\?.*/,'?tier='+(o.tier||'Low')+'&dpr=1&shake=0&enemy='+e+'&'+bag));await p.waitForFunction(()=>window.FIGHT?.ready&&window.ARMS?.bag?.restored,null,{timeout:120000});await p.addStyleTag({content:'#load{display:none!important}#panel{display:none}'});await p.addScriptTag({path:P(new URL('bots.js',import.meta.url))});await q(()=>VISTA.hold());await calm();await run(.2)};
 try{console.log('In the serpent\'s field');await p.waitForFunction(()=>ARMS.bag?.restored);await calm();await run(.3);const idsForField=STARTS.join();let s,r;const part=process.argv.includes('--part')?process.argv[process.argv.indexOf('--part')+1]:'';/* page --part field: his hands and bag there; --part after: the same page again; --part next: another enemy, and back; --part bare: without the bag */
  if(!part||part==='field'){
  await inventory(p);await run(.2);ok('the middle button shows the bag',await q(()=>SHEET.on&&SHEET.bag.length===36));await p.locator('.cell[data-cell="0"]').hover();await run(.2);
  ok('the spare dagger compares with the equipped gear',await q(()=>document.querySelectorAll('#sheetcard .whose').length>1));
  await shot('0-start');await inventory(p);
  s=await see();ok('starts with all spares and no drops',s.body==='torch,longsword'&&s.bag===idsForField&&!s.lie&&!s.named.length&&!s.ghostNames.length&&await q(()=>ARMS.skills.relic.things.every(t=>!t.at&&!ARMS.bears.bodies.get(t.uid).visible))&&!s.ghosts.length&&!s.dark.length,s);
  /* E with full hands: into the bag */await q(()=>{ARMS.bag.drop(CELL('dagger'));HEARD.length=0});await run(.2);const says=await q(()=>[...document.querySelectorAll('#fight .tag.on')].map(e=>e.innerText.replace(/\s+/g,' ')).join());await K.press(INTERACT);await run(1.6);s=await see();ok('E for a dagger with full hands: into the bag, and its name says so',/Dagger ?E ?into the bag/.test(says)&&s.body==='torch,longsword'&&s.bag===idsForField&&!s.lie&&await q(()=>HEARD.join()==='bag:pick'),[says,s,await q(()=>HEARD)]);
  /* the dagger for the torch, out of the bag */await q(()=>{HEARD.length=0;ARMS.bag.equip(CELL('dagger'),'l')});await run(1.6);s=await see();ok('the torch goes into the bag, not to the ground',s.body==='dagger,longsword'&&s.bag===idsForField.replace('dagger','torch')&&!s.lie.includes('torch')&&s.torch==='none',s);ok('no name of it on the ground, nor of the dagger he took; no stray names',!s.ghostNames.length&&!s.named.includes('torch')&&!s.named.length,[s.ghostNames,s.named]);ok('its model has left the picture and throws no shadow',!s.ghosts.length&&!s.dark.length,[s.ghosts,s.dark]);ok('(left to be seen it would still throw one, so this can be measured)',await q(()=>{const o=ARMS.items.get(ARMS.hands.things.find(t=>t.id==='torch').uid);o.visible=true;const g=SEE().ghosts.join();o.visible=false;return g})==='torch');ok('everybody heard of it, and it is written down',await q(()=>HEARD.join()==='took,bag:equip')&&s.saved.l==='dagger'&&s.saved.bag[0]==='torch',[await q(()=>HEARD),s.saved]);await run(1);ok('it is dark: the light of the torch is out',await q(()=>VISTA.world.lamps.find(l=>l.kind==='torch').up<.02),await q(()=>VISTA.world.lamps.find(l=>l.kind==='torch').up));await shot('1-torch-in-the-bag');
  /* out of the bag into his hand */await q(()=>{HEARD.length=0});r=await q(()=>{const q=ARMS.bag.equip(CELL('torch'),'l');return[q.ok,q.why]});await run(.8);s=await see();ok('equip: the torch burns in his hand again, the dagger is in the bag',r[0]&&s.body==='torch,longsword'&&s.bag===idsForField&&s.torch==='held'&&!s.ghosts.length&&!s.dark.length&&s.slots==='Torch,Longsword'&&await q(()=>HEARD.join()==='took,bag:equip'&&VISTA.world.lamps.find(l=>l.kind==='torch').up>.5),[r,s,await q(()=>[HEARD,VISTA.world.lamps.find(l=>l.kind==='torch').up])]);await shot('2-torch-again');
  /* laid down from the bag, taken up into the empty hand */const lays=async()=>{await q(()=>{ARMS.bag.stow('l');ARMS.bag.drop(CELL('torch'))});await run(1.6)};await lays();await K.press(INTERACT);await run(1.6);s=await see();ok('E with the left hand empty: the torch is in it again',s.body==='torch,longsword'&&s.torch==='held'&&!s.lie&&!s.ghosts.length&&!s.dark.length,s);await lays();s=await see();ok('out of the bag the torch lies on the ground, and burns there',s.l===null&&s.lie.includes('torch')&&s.torch==='ground'&&s.bag===idsForField&&s.named.includes('torch'),s);
  r=await q(()=>{const t=ARMS.hands.things.find(t=>t.id==='torch');TO(t);const q=ARMS.bag.pick('weapon',t);return[q.ok,q.why]});await run(.3);s=await see();ok('pick: it goes straight into the bag, out of the picture',r[0]&&s.bag===idsForField+',torch'&&s.torch==='none'&&!s.ghosts.length&&!s.named.includes('torch')&&!s.ghostNames.length,[r,s]);await q(()=>{HEARD.length=0;ARMS.bag.equip(CELL('torch'),'l')});await run(.5);
  /* mid-swing */r=await q(async()=>{const H=ARMS.hands;H.press('r');H.release('r');for(let i=0;i<30&&FIGHT.state!=='slash';i++)await PLAY(1/60);const a=ARMS.bag.equip(CELL('dagger'),'r'),st=FIGHT.state;await PLAY(2);const b=ARMS.bag.equip(CELL('dagger'),'r');return[st,a.why,b.ok]});s=await see();ok('not in the middle of a stroke, but after it',r[0]==='slash'&&r[1]===NO.busy&&r[2]&&s.r==='dagger',r);
  r=await q(async()=>{const H=ARMS.hands,out=[];H.press('l');H.release('l');for(let i=0;i<200;i++){await PLAY(1/60);if(FIGHT.state==='slash'&&ARMS.free){out.push(ARMS.bag.equip(CELL('longsword'),'r').ok,FIGHT.state);break}}await PLAY(.6);H.press('r');H.release('r');await PLAY(.1);out.push(H.now?.weapon);await PLAY(1.5);return out});ok('in the end of a stroke he could walk out of, he may; and the next one is the new weapon\'s',r.join()==='true,free,longsword',r);
  /* both hands */await q(()=>ARMS.bag.drop(CELL('thornblade')).ok);await run(.2);await K.press(INTERACT);await run(2);s=await see();ok('E for the Thorn-iron: both hands, what they held is in the bag',s.l==='thornblade'&&s.r==='thornblade'&&s.body===',thornblade'&&['torch','longsword','dagger'].every(k=>s.bag.includes(k))&&!s.ghosts.length&&!s.dark.length&&s.slots==='Both hands,Thorn-iron blade'&&!s.ghostNames.length&&!s.named.includes('longsword'),s);await shot('3-thorn-iron');
  await q(()=>ARMS.bag.equip(CELL('longsword'),'r'));await run(.5);s=await see();ok('one hand for it: the great blade is in the bag and out of the picture',s.body===',longsword'&&s.l===null&&s.bag.includes('thornblade')&&!s.ghosts.length&&!s.dark.length,s);await q(()=>ARMS.bag.equip(CELL('torch'),'l'));await run(.3);
  r=await q(()=>{const c=CELL('thornblade'),q=ARMS.bag.drop(c),a=q.thing.at;return[q.ok,Math.hypot(a.x-FIGHT.pos.x,a.z-FIGHT.pos.z)]});await run(.3);s=await see();ok('drop: it lies at his feet, and has its name again',r[0]&&r[1]<1.1&&s.named.includes('thornblade')&&!s.ghostNames.length&&s.lie.includes('thornblade')&&!s.dark.length,[r,s]);await shot('4-dropped');await q(()=>ARMS.bag.pick('weapon').ok);
  /* relics */const relic=async id=>{await q(id=>{ARMS.bag.drop(CELL(id))},id);await run(.3);await K.press(INTERACT);await run(.8)};await relic('ember_step');await K.press(RELIC);await run(1.5);const l0=(await see()).left;await relic('stomp');s=await see();ok('E for another relic: the first is in the bag, without a name on the ground',!s.ghostNames.length&&!s.named.includes('ember_step')&&s.relic==='stomp'&&s.mine==='stomp'&&s.bag.includes('ember_step')&&l0>2,[l0,s]);r=await q(async()=>{const a=ARMS.bag.cells()[CELL('ember_step')].left;await PLAY(1);const b=ARMS.bag.cells()[CELL('ember_step')].left,e=ARMS.bag.equip(CELL('ember_step'),'relic');return[a,b,e.ok,ARMS.skills.relic.left]});s=await see();ok('it goes on waiting in the bag, and has the rest left on his belt',Math.abs(r[0]-r[1]-1)<.05&&r[2]&&r[3]===r[1]&&s.relic==='ember_step'&&s.mine==='ember_step',[r,s]);
  await q(()=>ARMS.bag.stow('relic'));await run(.2);s=await see();ok('stowed: the orb is empty',s.relic===null&&s.mine===null&&s.orb==='No relic',s);
  /* the giant's arms */await relic('giants_bone');await q(()=>ARMS.bone.load());await K.press(RELIC);await run(.4);r=await q(async()=>{for(let i=0;i<120&&ARMS.bone.phase!=='on';i++)await PLAY(1/60);const n=JSON.stringify(ARMS.bag.store()),L=[ARMS.bag.equip(CELL('dagger'),'l'),ARMS.bag.stow('relic'),ARMS.bag.stow('r'),ARMS.bag.move(0,20)];return[ARMS.bone.phase,L.map(q=>q.why),n===JSON.stringify(ARMS.bag.store())]});ok('while the giant\'s arms are on him nothing changes',r[0]==='on'&&r[1].every(w=>w===NO.bone)&&r[2],r);await shot('5-giant');r=await q(async()=>{await PLAY(16,()=>!ARMS.bone.phase&&FIGHT.state==='free');return[ARMS.bone.phase,ARMS.bag.can(CELL('dagger'),'l')]});ok('and then it does again',r[0]===''&&r[1]===null,r);
  }else await q(()=>{ARMS.bag.equip(CELL('giants_bone'),'relic')});
  await q(()=>{ARMS.bag.equip(CELL('dagger'),'r')});await run(.3);const was=await see();ok('he goes with the bone on his belt',was.relic==='giants_bone'&&was.body==='torch,dagger',was);
  if(!part||part==='after'){console.log('The same page again');await ready('serpent');s=await see();const same=(a,b)=>a.body===b.body&&a.relic===b.relic&&J(a.saved)===J(b.saved)&&a.bag===b.bag;ok('all of it is his again',same(s,was)&&s.mine==='giants_bone'&&s.torch==='held'&&!s.ghosts.length&&!s.dark.length,[s,was]);ok('nothing is there twice',await q(()=>{const n=k=>ARMS.hands.things.filter(t=>t.id===k).length;return n('torch')===1&&n('longsword')===1&&n('dagger')===2&&n('thornblade')===1&&new Set(ARMS.skills.relic.things.map(t=>t.id)).size===ARMS.skills.relic.things.length}));await shot('6-reload');
  await q(()=>{FIGHT.fallen=2});await K.press('KeyR');await run(.3);
  ok('retry keeps the loadout without respawning gear',same(await see(),s)&&await q(()=>!FIGHT.fallen&&![...ARMS.hands.things,...ARMS.skills.relic.things].some(t=>t.at)));
  }if(!part||part==='next'){console.log('Another enemy');await ready('bellwraith');s=await see();ok('hands, bag and belt are the same',s.body==='torch,dagger'&&s.relic==='giants_bone'&&s.bag.includes('longsword')&&!s.ghosts.length&&!s.dark.length,s);r=await q(()=>{const i=CELL('stomp');return i<0?[]:[ARMS.bag.can(i,'relic'),ARMS.bag.canDrop(i)]});ok('the Stomp can be worn and dropped here as well',r.length===2&&r.every(w=>w===null),r);ok('nothing is written before he changes something',s.saved.relic==='giants_bone',s.saved);await shot('7-shrine');await q(()=>ARMS.bag.equip(CELL('longsword'),'r'));await run(.3);
  await ready('serpent');s=await see();ok('back at the serpent: the sword is in his hand, the bone on his belt',s.body==='torch,longsword'&&s.relic==='giants_bone'&&!s.bag.includes('!'),s);
  }if(!part||part==='bare'){console.log('Without the bag');await ready('serpent','bag=0');s=await see();ok('?bag=0: he begins as ever',s.body==='torch,longsword'&&!s.bag&&s.relic===null,s);await q(()=>TO(ARMS.hands.things.find(t=>t.at&&t.id==='dagger')));await run(.2);await K.press(INTERACT);await run(1.6);const z=await see();ok('and what he changes lies on the ground, nothing is written',z.r==='dagger'&&z.lie.includes('longsword')&&!z.bag&&J(z.saved)===J(s.saved),z);
  }
 }catch(e){bad++;console.log('  FAILED',e.stack?.slice(0,900))}finally{await g.close()}ok('no errors on the page',!g.errors.length,g.errors.slice(0,4))}
console.log(bad?`\n${bad} FAILED`:'\nall good');process.exit(bad?1:0);
