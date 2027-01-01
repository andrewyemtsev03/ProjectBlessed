// The bag in a running fight: the rules (inventory.js) get his real hands and his real relic, and whoever draws, sounds or writes hears of every change. No interface and no key in here. Loaded by gpu-fight.html after fight-arms.js.
//   ARMS.bag                  the Inventory, with these on top of its rules:
//   ARMS.bag.equip(cell,slot) stow(slot,cell) move(a,b) drop(cell) pick(kind,thing)     as in inventory.js, and it is done: the model is in his hand, on the ground or gone. pick needs no place, it is where he stands
//   ARMS.bag.swaps            what E changes for something on the ground goes into the bag (SWAP_TO_BAG below)
//   ARMS.bag.grantWeapon(id,chest) claimed(chest)     what a chest gives, once (shrine-chest.js): true when it is in the bag and written down
//                             a gun is given its bonuses with it (gun-affixes.js), once for ever: they stand on the thing, thing.gunAffixes, as soon as they are written down, and not before
//   ARMS.bag.restored         what was written down is his again: true from the first moment after FIGHT.ready, also if there was nothing
//   ARMS.on((k,d)=>..)        'bag' {what,..} after every change of what he has, whoever made it: 'equip','stow','move','drop','pick' with what the call gave back, 'took','laid','relic took' (E), 'grant' {thing,cell,chest}, 'restored'.
//                             Before it come the events there were: 'took' {hand,took,laid,bagged}, 'laid' {hand,thing} (hand null: out of the bag; thing.at null: into it), 'relic took' {took,laid,bagged}. laid is what lies on the ground now, bagged what went into the bag
// What he has is written down by name at every change (localStorage, KEY) and is his in the next fight. ?bag=0: nothing is read, nothing is written, and what he changes lies on the ground as it did before there was a bag, for tests.
import {before} from './fight.js';import {blank} from './held.js';import {relicBody} from './relic-bodies.js';import {enterItem,ahead} from './held.js';import {Inventory,blocked,STARTERS} from './inventory.js';import {rollGunAffixes,validGunAffixes} from './gun-affixes.js';import {ARSENAL,box,recruit} from './unique/arsenal.js';import {Armoured} from './armour.js';

/* ==== THE SWITCH ==== E on something that lies there while what he holds is in its way: true, what he held goes into the bag if there is room, else to the ground. false: always to the ground, as before. What he drags out of the bag is always laid on the ground */
export const SWAP_TO_BAG=true;

export const KEY='vista-bag';
const off=new URLSearchParams(location.search).get('bag')==='0';
const plain=q=>q&&typeof q==='object'&&!Array.isArray(q)?q:null;
// what is written, or null if there is nothing that can be made out. Throws if the browser does not let us look: that is not the same as nothing
const saved=()=>{const t=box.getItem(KEY);try{return plain(JSON.parse(t))}catch{return null}};
// what chests have given, as it was written down. Anything else there counts as nothing
const claimsIn=q=>Object.fromEntries(Object.entries(plain(q?.claimed)||{}).filter(e=>typeof e[1]==='string'));
class Bag extends Inventory{
 constructor(A,names){const F=A.F;super({hands:A.hands,relics:A.skills.relic,names,refuse:()=>blocked({live:F.ready&&F.input.live,paused:F.paused,fallen:F.fallen,state:F.state,phase:A.bone?.phase,free:A.free}),feet:()=>this.spot()});this.A=A;this.F=F;this.swaps=SWAP_TO_BAG&&!off;this.restored=false;this.own=false;this.claims={};this.rolls={}/* {chest id: the bonuses of its gun}, also such as could not be written yet: the next try takes the same */;this.blind=false;
  /* what lay down in its place for something else is taken up from there before anybody has drawn it */const H=A.hands,R=this.relics,tw=H.take.bind(H),tr=R.take.bind(R);H.take=(...a)=>{const q=tw(...a);if(!q||!this.swaps)return q;const bagged=this.keep(q.laid);return{...q,laid:q.laid.filter(t=>!bagged.includes(t)),bagged}};R.take=(...a)=>{const q=tr(...a);if(!q||!this.swaps)return q;const bagged=this.keep([q.laid]);return{...q,laid:bagged.length?null:q.laid,bagged}};
  /* a model that is in no hand and nowhere in the world still threw the shadow of where it was last: gpu/shadows.js asks only whether it is to be seen. held.js and rest() show it again */const ds=A.dress.bind(A);A.dress=()=>{ds();this.hide()};
  /* behind everybody who hears of that itself */const tl=A.tell.bind(A);A.tell=(k,d)=>{tl(k,d);if(k==='took')this.mend(d.took);if(!this.own&&(k==='took'||k==='laid'||k==='relic took'))this.changed(k,d)}}
 hide(){for(const t of this.hands.things)if(!t.at&&!t.hand){const o=this.A.items.get(t.uid),his=this.F.hero.holds;if(o&&o!==his?.l&&o!==his?.r/* still in his fist until he is dressed anew: a frame between needs its place */){o.removeFromParent();o.visible=false}}}
 // a free place at his feet: where he stands, else round him, clear of what lies there
 spot(){const F=this.F,p=F.pos,A=F.arena,lies=[...this.hands.things,...this.relics.things].filter(t=>t.at),good=(x,z)=>A.on(x,z,.1)&&Math.abs((A.y(x,z)??99)-p.y)<.6&&lies.every(t=>Math.hypot(t.at.x-x,t.at.z-z)>.4);let at=[p.x,p.z];if(!good(...at))find:for(const r of [.5,.9])for(let i=0;i<8;i++){const a=F.face+i*Math.PI/4,x=p.x+Math.sin(a)*r,z=p.z+Math.cos(a)*r;if(good(x,z)){at=[x,z];break find}}return{x:at[0],y:A.y(...at)??p.y,z:at[1],yaw:F.face+.9}}

 /* ---- the same rules, and everybody hears of it ---- */
 did(what,q,fn){if(!q.ok)return q;this.own=true;try{fn?.()}finally{this.own=false}this.changed(what,q);return q}
 changed(what,d){this.write();this.A.tell('bag',{...d,what})}
 // his hands are other than they were: the end of a stroke he could already walk out of is over (as in bend), and the models follow
 hands_(){const F=this.F;if(F.state==='slash'){F.state='free';F.lunge=0;F.quiet(.16)}this.A.dress()}
 relic_(){const R=this.relics,B=this.A.bears;this.F.hero.relic=R.held?.id??null;B.lies();B.write()}
 equip(cell,slot){const A=this.A,q=super.equip(cell,slot);return this.did('equip',q,()=>{if(slot==='relic'){this.relic_();A.tell('relic took',{took:q.took,laid:null,bagged:q.back})}else{this.hands_();A.tell('took',{hand:slot,took:q.took,laid:[],bagged:q.back})}})}
 stow(slot,cell){const A=this.A,/* where its flame goes out */tip=slot!=='relic'&&this.worn(slot)&&A.way(slot).tip,q=super.stow(slot,cell);return this.did('stow',q,()=>{if(slot==='relic')return this.relic_(),this.clink();this.hands_();if(A.kit.weapons[q.thing.id].light)A.lying.torch.position.set(...tip);A.tell('laid',{hand:slot,thing:q.thing})})}
 move(a,b){return this.did('move',super.move(a,b))}
 drop(cell){const A=this.A,q=super.drop(cell);return this.did('drop',q,()=>{if(A.items.has(q.thing.uid)&&this.hands.things.includes(q.thing)){A.dress();A.tell('laid',{hand:null,thing:q.thing})}else{A.bears.lies();/* its card waits until he has gone a step, as when he changes it for another */if(A.bears.cards)A.bears.cards.sent=q.thing;this.clink()}})}
 pick(kind,thing){const q=super.pick(this.F.pos,kind,thing);return this.did('pick',q,()=>{this.A.dress();this.A.bears.lies();this.clink()})}
 clink(){this.F.snd.play('gear/stow',{w:.05})}

 /* ---- from one fight to the next ---- */
 // One synchronous replacement of the whole record, so the bag and what chests have given are written together or not at all.
 // Another window may have written since this one read: its bag is replaced by this one, but what is written of chests is never taken back, whoever writes and whatever extra says. A weapon that is missing from the bag for it comes back at the next load (start).
 // No cross-tab locking: two windows that write in the very same moment are not kept apart.
 // gunRolls: {chest id: the bonuses of the gun it gave}, beside the claims (never in them: an older page knows only names there) and in the same moment. What is written there stands, also what this page cannot read (a later or a damaged one): that is left as it is, and the gun is a plain one. Only a gun with nothing there (given before there were bonuses) is given some. gunFrom: {chest id: where its gun is, 'l', 'r' or the cell}, so that two guns of one name do not change their bonuses
 // extra: fields to be written along with it. claimed: {chest id: weapon id}, added to those there. True if it is written. False, and nothing is touched, if what is there cannot be looked at
 write(extra={}){
  if(off||!this.restored)return false;
  try{
   const was=saved(),there=claimsIn(was);this.claims={...this.claims,...there};
   // he plays with the bare kit because his save could not be read: it is there after all, and worth more than this
   if(this.blind&&was)return false;
   const claimed={...plain(was?.claimed),...this.claims,...claimsIn(extra),...there},rolls=this.rolled(claimsIn({claimed}),was),next={v:1,...was,...extra,...this.store(),claimed,...(Object.keys(rolls).length?{gunRolls:rolls,gunFrom:this.from()}:{})};
   box.setItem(KEY,JSON.stringify(next));
   this.blind=false;this.claims=claimsIn(next);this.link(rolls);
   return true;
  }catch{return false}
 }
 gun(id){return!!this.names.weapons[id]?.scatter}
 // the bonuses of all that chests have given: as they are written, else as this window knows them, else new ones. Nobody has them yet: link, when they are written down
 rolled(claims,was){const there=was?.gunRolls??{};if(!plain(there))return there;const out={...there};for(const [c,id] of Object.entries(claims))if(this.gun(id)){out[c]??=this.rolls[c]??rollGunAffixes();if(validGunAffixes(out[c]))this.rolls[c]=out[c]}return out}
 guns(){return[...this.hands.things,...this.away].filter(t=>this.gun(t.id))}
 from(){const q={};for(const t of this.guns())if(t.chest){const c=this.where(t),at=t.hand||(c<0?null:c);if(at!==null)q[t.chest]=at}return q}
 // each gun has its chest (thing.chest) and the bonuses of it: first by where it was written to be, the rest one after the other. He has what is written and nothing else; an array that says the same is left as it is. Nobody can change what is in it
 link(rolls,from){const L=this.guns(),open=Object.entries(this.claims).filter(([c,id])=>this.gun(id)&&!L.some(t=>t.chest===c)),at=p=>p==='l'||p==='r'?this.hands[p].thing:this.thing(this.bag[p]);
  for(const near of [true,false])for(const [c,id] of open){if(L.some(t=>t.chest===c))continue;const t=near?at(plain(from)?.[c]):L.find(t=>!t.chest&&t.id===id);if(t&&!t.chest&&t.id===id)t.chest=c}
  for(const t of L){const q=rolls[t.chest];if(!validGunAffixes(q))delete t.gunAffixes;else if(JSON.stringify(q)!==JSON.stringify(t.gunAffixes))t.gunAffixes=Object.freeze(q.map(Object.freeze))}}
 // a gun from before there were bonuses is given its own when the fight is loaded. Only they are written, the rest of the record is not touched. If that fails he has none yet, and the next write tries again
 settle(){try{const was=saved();if(!was||this.blind)return;const rolls=this.rolled(claimsIn(was),was);if(JSON.stringify(rolls)!==JSON.stringify(was.gunRolls??{}))box.setItem(KEY,JSON.stringify({...was,gunRolls:rolls}));this.link(rolls)}catch{}}
 // Has this chest given what was in it?
 claimed(chest){return Object.hasOwn(this.claims,chest)}
 // A chest's weapon straight into the bag, once for ever. True only when bag and claim are both saved. On false nothing at all has changed, and the chest stays shut.
 grantWeapon(id,chest){
  if(off||!this.restored||typeof chest!=='string'||!chest||this.refuse()||!this.room||this.kind(id)!=='weapon'||!this.allowed(id))return false;
  let was;try{was=saved()}catch{return false}
  /* another window may have been here first */this.claims={...this.claims,...claimsIn(was)};if(this.claimed(chest))return false;
  // he has one that no chest is written down for: the claim was lost, not the weapon. It is written down again and he gets no second one
  if(this.unclaimed(id,was)){this.write({claimed:{[chest]:id}});return false}
  const H=this.hands,t=H.put(id,null),cell=this.put(t);t.chest=chest;
  if(!this.write({claimed:{[chest]:id}})){this.bag[cell]=null;H.things.splice(H.things.indexOf(t),1);return false}
  this.make(t).catch(e=>console.warn('no model for '+id,e));this.hide();
  this.A.tell('bag',{what:'grant',ok:true,thing:t,cell,chest});return true}
 // more of these, here or in the save, than chests are known to have given? Never so for what he starts with: there it cannot be told
 unclaimed(id,was){if(STARTERS.includes(id))return false;const {l,r,bag,over}=was||{},n=L=>L.filter(x=>x===id).length,list=x=>Array.isArray(x)?x:[];
  const here=n([...this.hands.things,...this.away].map(t=>t.id))+n(this.over),there=n([l,r===l&&this.names.weapons[id]?.hands==='two'?null:r,...list(bag),...list(over)]);return Math.max(here,there)>n(Object.values(this.claims))}
 read(){if(off)return null;try{return saved()}catch{return null}}
 async back(){const A=this.A;if(!off){
   let was=null;try{was=saved()}catch{this.blind=true}this.claims=claimsIn(was);const q=this.start(was,[...(ARSENAL?['torch','longsword','harvester','mjolnir','twinchaos','twingrace']:[]),...Object.values(this.claims)]);this.link(was?.gunRolls??{},was?.gunFrom);
   // With a full save even a default hand item may have gone into overflow.
   for(const [uid,o] of A.items)if(!this.hands.things.some(t=>t.uid===uid)){o.removeFromParent();o.visible=false;A.items.delete(uid)}
   await Promise.all(q.made.map(t=>this.make(t)));
   A.dress();if(A.torch()==='none')A.dark=0;this.relic_();if(this.relics.held)A.bears.cards?.pic(this.relics.held.id);/* the giant's arms are there before the place opens, so that the first Q is answered at once: when he wears the bone, and in the demo when it is in the bag */if(A.bone&&(this.relics.held?.id==='giants_bone'||/[?&]demo=1\b/.test(location.search)&&this.relics.things.some(t=>t.id==='giants_bone')))await Promise.race([A.bone.load(),new Promise(r=>setTimeout(r,20000))]);A.wield?.write();/* a chest may have been opened in another window meanwhile */this.claims={...this.claims,...claimsIn(this.read())};this.settle()}this.restored=true;A.tell('bag',{what:'restored',ok:true})}
 // how a thing looks that this fight had none of
 make(t){const A=this.A,F=this.F,w=F.world;if(this.kind(t.id)==='weapon'){/* what did not come a moment ago is not waited for a second time before the fight begins */const o=blank(F.hero.o.as,t.id,this.restored||!A.missing?.has(t.id));A.items.set(t.uid,o);return this.comes(t,o)}
  const B=A.bears;return relicBody(F.hero.o.as,this.relics.kit[t.id].body).then(o=>{B.bodies.set(t.uid,o);B.rest(t,o);enterItem(w,o);B.cards.pic(t.id)})}
 // its model is in, or it does not come: then the thing is his all the same, nothing that is written down knows of it
 comes(t,o){const A=this.A;return Promise.resolve(o.userData.ready).then(async w=>{if(w)A.found?.(t.id);else A.miss?.(t.id);if(A.items.get(t.uid)!==o)return;/* its shaders first: what he sees or takes in hand does not make the picture stand */if(w){enterItem(this.F.world,o);if(!Object.values(this.F.hero?.holds||{}).includes(o))o.visible=false;await ahead(this.F.world,o);if(A.items.get(t.uid)!==o)return}if(t.at)A.rest(t);else enterItem(this.F.world,o);this.hide();if(t.id==='thornblade')A.thorn?.fit?.()})}
 // he takes up something that has no body: it is asked for again, for every one of that name, while he goes on
 mend(t){if(!t)return;const A=this.A,L=A.hands.things.filter(q=>q.id===t.id).map(q=>[q,A.items.get(q.uid)]).filter(([,o])=>o?.userData.load&&!o.userData.full&&!o.userData.busy);for(const [q,o] of L){o.userData.load();this.comes(q,o)}}
}
before.push(async F=>{const A=window.ARMS;if(!A)return;/* the stand-in hero has no hands for it */const json=recruit(await fetch(new URL('./weapons.json',import.meta.url)).then(r=>r.json())),B=A.bag=new (Armoured(Bag))(A,{weapons:json.weapons,relics:json.relics});
 await B.back()});
