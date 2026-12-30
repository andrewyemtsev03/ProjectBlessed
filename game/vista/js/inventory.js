// What the hero has with him: the rules. Plain numbers in, plain numbers out, like relics.js: nothing here knows three.js, a page or an enemy. His hands are the TwoHands of weapons.js, his relic the Relics of relics.js; this puts a bag of spare things beside them.
//   const b=new Inventory({hands,relics,names,refuse,feet})
//        names: {weapons,relics}, everything there is by id, also what this fight does not know (weapons.json). refuse(): why nothing can be changed in this moment, in words, or null. feet(): where a thing he drops comes to lie, {x,y,z,yaw}
//   b.slots()                 what he wears and holds, in the order of SLOTS: [{slot,name,armour,item},..]. A weapon for both hands stands in l and in r, the same thing. The five for armour are always empty as yet
//   b.cells()                 the bag, CELLS long: an item or null
//        an item: {kind:'weapon'|'relic',uid,id,name,two,usable,why,left,part,thing}. usable false: this fight does not allow it, why says so. left, part: seconds until a relic is ready, and how much of that is over (1: ready)
//   b.can(cell,slot)          may what is in that cell go into 'l', 'r' or 'relic' now? null if so, else why not, in a few words that can be shown
//   b.equip(cell,slot)        it does; what was there goes into the bag. A weapon for both hands takes both, whichever was asked for, and gives back up to two
//   b.canStow(slot,cell) b.stow(slot,cell)      out of his hand (or off his belt) into the bag; without a cell into the first that is free
//   b.move(from,to)           two cells change places; one of them can be empty
//   b.canDrop(cell) b.drop(cell)                out of the bag onto the ground at his feet
//   b.pick(p,kind,thing)      what lies nearest to p goes straight into the bag. kind 'weapon', 'relic' or nothing for either; thing: this one, if it is in reach
//   b.keep(things)            those that lie there go into the bag as long as there is room; gives back which. It asks nobody: for what changes hands by the old rules (weapons.js: take, relics.js: take)
//   b.store() b.restore(q)    what he has, by ids, to be written down and to be read again in another fight
// equip, stow, move, drop and pick give back {ok:true,..} or {ok:false,why}. If the answer is no, nothing at all has changed.
// The bag holds uids, the things themselves stay in hands.things and relics.things with hand and at null: near() passes them by, and a relic goes on cooling down by itself, so nothing is gained by changing it for another and back.
// What a fight does not allow has no thing there. It is kept here (away), can be moved in the bag, and is written down like the rest.
import {HANDS} from './weapons.js';
export const CELLS=36/* 6 x 6; the sheet (ui-inventory.js) takes the number from here, the places of its cells from its picture */,ARMOUR=['head','chest','hands','legs','boots'],SLOTS=[...HANDS,'relic',...ARMOUR];
export const NAMES={l:'Left hand',r:'Right hand',relic:'Relic',head:'Head',chest:'Chest',hands:'Hands',legs:'Legs',boots:'Boots'};
export const NO={full:'The bag is full',empty:'Nothing is there',place:'It cannot be used in this place',relic:'Only a relic goes there',hand:'A relic is not held in the hand',left:'It is not made for the left hand',right:'It is not made for the right hand',armour:'There is no armour yet',taken:'Something is there already',cell:'The bag has no such place',far:'Nothing lies within reach',fallen:'He has fallen',held:'He is held fast',bone:'Not while the giant\'s arms are on him',busy:'Not in the middle of a move',paused:'Not while time stands still',yet:'Not yet'};
const BANNED=new Set(['moth_lantern','moth-lantern']);/* the owner took it out of the game: never shown, never written down */
// why he can change nothing now, or null. All of it plain: live (the fight has begun), paused, fallen, state (fight.js), phase (relic-bone.js), free (weapons-fight.js: free)
export const blocked=q=>!q.live?NO.yet:q.fallen?NO.fallen:q.state==='held'||q.state==='plunge'?NO.held:q.paused?NO.paused:q.phase?NO.bone:!q.free?NO.busy:null;

// what everybody starts with beside the torch and the longsword in his hands
const LOOSE=['dagger','dagger','thornblade','ember_step','stagger_ring','hanged_hand','stomp','giants_bone','frost_bind'];
export const STARTERS=['torch','longsword',...LOOSE];
export class Inventory{
 constructor({hands,relics,names,refuse=()=>null,feet=()=>({x:0,y:0,z:0,yaw:0}),cells=CELLS}){Object.assign(this,{hands,relics,names,refuse,feet});this.bag=Array(cells).fill(null);/* each {kind,uid} */this.away=[];/* things this fight does not allow */this.over=[];/* ids there was no room for when they were read: written down again */this.n=0}

 /* ---- what there is ---- */
 list(kind){return kind==='weapon'?this.hands.things:this.relics.things}
 thing(c){return c?this.away.find(t=>t.uid===c.uid)||this.list(c.kind).find(t=>t.uid===c.uid)||null:null}
 // which cell a thing is in, or -1. Weapons and relics are counted each for themselves, so a uid alone does not say it
 where(t){return this.bag.findIndex(c=>c&&this.thing(c)===t)}
 kind(id){return BANNED.has(id)?null:Object.hasOwn(this.names.weapons,id)?'weapon':Object.hasOwn(this.names.relics,id)?'relic':null}
 allowed(id){return!!(this.kind(id)==='weapon'?this.hands.kit.weapons[id]:this.relics.kit[id]?.events)}
 item(t){if(!t)return null;const kind=this.kind(t.id),own=kind==='weapon'?this.names.weapons[t.id]:this.names.relics[t.id],usable=!t.away,left=t.left||0,cd=own?.cooldown;return{kind,uid:t.uid,id:t.id,name:own?.name||t.id,two:own?.hands==='two',usable,why:usable?null:NO.place,left,part:cd?1-Math.min(1,left/cd):1,thing:t}}
 slots(){return SLOTS.map(slot=>({slot,name:NAMES[slot],armour:ARMOUR.includes(slot),item:this.item(this.worn(slot))}))}
 cells(){return this.bag.map(c=>this.item(this.thing(c)))}
 worn(slot){return HANDS.includes(slot)?this.hands[slot].thing:slot==='relic'?this.relics.held:null}
 free(){return this.bag.indexOf(null)}
 get room(){return this.bag.filter(c=>!c).length}

 /* ---- may he ---- */
 no(why){return{ok:false,why}}
 has(c){return Number.isInteger(c)&&c>=0&&c<this.bag.length}
 // what has to leave his hands for t to come into hand h, each thing once
 yields(h,t){const H=this.hands,two=H.kit.weapons[t.id].hands==='two';return[...new Set([...(two||H.two?HANDS:[h])].map(k=>H[k].thing))].filter(Boolean)}
 can(cell,slot){const no=this.refuse();if(no)return no;if(!this.has(cell))return NO.cell;const c=this.bag[cell],t=this.thing(c);if(!t)return NO.empty;if(ARMOUR.includes(slot))return NO.armour;if(!SLOTS.includes(slot))return NO.cell;if((c.kind==='relic')!==(slot==='relic'))return c.kind==='relic'?NO.hand:NO.relic;if(t.away)return NO.place;if(c.kind==='relic')return null;
  if(!this.hands.fits(slot,t.id))return slot==='l'?NO.left:NO.right;/* its own cell is free then */return this.yields(slot,t).length>this.room+1?NO.full:null}
 canStow(slot,cell){const no=this.refuse();if(no)return no;if(ARMOUR.includes(slot))return NO.armour;if(!this.worn(slot))return NO.empty;if(cell===undefined)return this.room?null:NO.full;return!this.has(cell)?NO.cell:this.bag[cell]?NO.taken:null}
 canDrop(cell){const no=this.refuse();if(no)return no;if(!this.has(cell))return NO.cell;const t=this.thing(this.bag[cell]);return!t?NO.empty:t.away?NO.place:null}

 /* ---- he does ---- */
 put(t,cell=this.free()){t.at=null;if(this.kind(t.id)==='weapon')t.hand=null;this.bag[cell]={kind:this.kind(t.id),uid:t.uid};return cell}
 // his hands hold this from now on and nothing else: always a pair that can be. The same as TwoHands.take leaves behind
 grip(l,r){const H=this.hands;for(const h of HANDS)if(H[h].thing)H[h].thing.hand=null;H.l.thing=l;H.r.thing=r;H.two=l&&l===r?l.id:null;for(const [h,t] of [['l',l],['r',r]])if(t){t.at=null;t.hand=h}H.forget()}
 equip(cell,slot){const no=this.can(cell,slot);if(no)return this.no(no);const c=this.bag[cell],t=this.thing(c),H=this.hands;this.bag[cell]=null;
  if(c.kind==='relic'){const was=this.relics.held;if(was)this.put(was,cell);this.wear(t);return{ok:true,slot,took:t,back:was?[was]:[]}}
  const back=this.yields(slot,t),two=H.kit.weapons[t.id].hands==='two',other=k=>back.includes(H[k].thing)?null:H[k].thing;two?this.grip(t,t):slot==='l'?this.grip(t,other('r')):this.grip(other('l'),t);back.forEach((o,i)=>this.put(o,i?undefined:cell));return{ok:true,slot,took:t,back}}
 wear(t){this.relics.held=t;this.relics.asked=0;if(t)t.at=null}
 stow(slot,cell){const no=this.canStow(slot,cell);if(no)return this.no(no);const t=this.worn(slot),H=this.hands;if(slot==='relic')this.wear(null);else this.grip(...HANDS.map(h=>H[h].thing===t?null:H[h].thing));return{ok:true,slot,thing:t,cell:this.put(t,cell)}}
 move(a,b){const no=this.refuse();if(no)return this.no(no);if(!this.has(a)||!this.has(b))return this.no(NO.cell);if(!this.bag[a])return this.no(NO.empty);[this.bag[a],this.bag[b]]=[this.bag[b],this.bag[a]];return{ok:true,from:a,to:b}}
 drop(cell){const no=this.canDrop(cell);if(no)return this.no(no);const t=this.thing(this.bag[cell]);this.bag[cell]=null;t.at={...this.feet()};return{ok:true,thing:t}}
 pick(p,kind,thing){const no=this.refuse();if(no)return this.no(no);const H=this.hands,K=H.kit.pick,far=t=>Math.hypot(t.at.x-p.x,t.at.z-p.z),L=[...(kind==='relic'?[]:H.things.map(t=>[t,K.reach,K.up])),...(kind==='weapon'?[]:this.relics.things.map(t=>[t,1.2,1.2]/* relics.js: near */))].filter(([t,r,up])=>t.at&&(!thing||t===thing)&&this.kind(t.id)&&far(t)<r&&Math.abs((t.at.y??0)-(p.y??0))<=up).map(q=>q[0]).sort((a,b)=>far(a)-far(b));
  if(!L.length)return this.no(NO.far);if(!this.room)return this.no(NO.full);return{ok:true,thing:L[0],cell:this.put(L[0])}}
 keep(things){return things.filter(t=>{if(!t?.at||!this.room||!this.kind(t.id))return false;this.put(t);return true})}

 /* ---- written down and read again ---- */
 // At boot only. The two daggers are distinct. Count a two-handed grip once.
 // Only for starter quantities. Keep later rewards out of the starter list.
 grantMissing(save,ids){
  const {l,r,relic,bag}=save,over=Array.isArray(save.over)?[...save.over]:[];
  const owned=new Map();
  for(const id of [l,r===l&&this.names.weapons[l]?.hands==='two'?null:r,relic,...bag,...over])
   owned.set(id,(owned.get(id)||0)+1);
  for(const id of ids)if(this.kind(id)){
   if(owned.get(id))owned.set(id,owned.get(id)-1);
   else over.push(id);
  }
  // restore fills gaps from over in order, keeping any excess for the next load.
  return{...save,over};
 }
 // rewards: weapons his chests have given. One he left lying in the last fight comes back like the starters do, never a second one
 start(saved,rewards=[]){
  const initial=this.store(),save=Array.isArray(saved?.bag)?{...initial,...saved}:initial;
  // Ownership is the same everywhere. restore marks local restrictions as away.
  return this.restore(this.grantMissing(save,[initial.l,this.hands.two?null:initial.r,initial.relic,...LOOSE,...rewards]));
 }
 // {l,r,relic,bag:[id or null,..],over:[id,..]}: ids only, a uid means nothing in another fight
 store(){const id=t=>t&&this.kind(t.id)?t.id:null;return{l:id(this.hands.l.thing),r:id(this.hands.r.thing),relic:id(this.relics.held),bag:this.bag.map(c=>id(this.thing(c))),over:[...this.over]}}
 // He has what is written there. A thing of that name that he was given or that lies about in this fight is the one he has, so nothing is there twice; only if there is none is it made. What he was given and has no more by what is written lies at his feet.
 // What this fight does not allow goes into the bag, also if he wore it. Gives back {made:[..],laid:[..]}, or null if q is nothing that was written here
 restore(q){if(!q||typeof q!=='object'||!Array.isArray(q.bag))return null;const H=this.hands,R=this.relics,made=[],used=new Set(),had=[...new Set([H.l.thing,H.r.thing,R.held])].filter(Boolean);
  const get=id=>{const kind=typeof id==='string'?this.kind(id):null;if(!kind)return null;if(!this.allowed(id)){const t={uid:'away'+ ++this.n,id,at:null,left:0,away:true};this.away.push(t);return t}
   const L=this.list(kind).filter(t=>t.id===id&&!used.has(t));let t=L.find(t=>had.includes(t))||L[0];if(!t){t=kind==='weapon'?H.put(id,{x:0,y:0,z:0,yaw:0}):R.put(id,null);made.push(t)}t.at=null;used.add(t);return t};
  this.bag.fill(null);this.away=[];this.over=[];const spare=[],hand=h=>{const id=q[h];if(this.kind(id)!=='weapon')return null;const t=get(id);if(t.away||!H.fits(h,id)){spare.push(t);return null}return t},two=HANDS.map(h=>q[h]).find(id=>this.kind(id)==='weapon'&&this.allowed(id)&&H.kit.weapons[id].hands==='two');let l,r;
  if(two){l=r=get(two);/* never written so, but nothing gets lost: what the other hand is said to hold as well */for(const h of HANDS)if(q[h]!==two&&this.kind(q[h])==='weapon')spare.push(get(q[h]))}else{l=hand('l');r=hand('r')}this.grip(l,r);
  let relic=this.kind(q.relic)==='relic'?get(q.relic):null;if(relic?.away){spare.push(relic);relic=null}this.wear(relic);
  q.bag.forEach((id,i)=>{const t=get(id);if(!t)return;if(i<this.bag.length)this.put(t,i);else spare.push(t)});for(const id of Array.isArray(q.over)?q.over:[]){const t=get(id);if(t)spare.push(t)}
  for(const t of spare)if(this.room)this.put(t);else{this.over.push(t.id);this.away=this.away.filter(o=>o!==t);const L=this.list(this.kind(t.id)),i=L.indexOf(t);if(i>=0)L.splice(i,1)}
  const laid=had.filter(t=>!used.has(t));for(const t of laid)t.at={...this.feet()};return{made:made.filter(t=>this.list(this.kind(t.id)).includes(t)),laid}}
}
