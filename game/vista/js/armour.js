// Armour in the bag: the rules. Plain names and numbers, like inventory.js: nothing here knows three.js or a page. What he looks like in it: hero-worn.js.
//   const Bag2=Armoured(Bag)      the same bag (inventory.js: Inventory, or what stands on it), and it knows armour as well: the kind of a piece is 'armour', and each goes to its own slot and nowhere else
//   PIECES                        everything there is: id -> {name,slot,text,own}. own: the clothes he came in, part of hero.glb, no model of their own. A new piece is a line here, a picture (tools/vista/ui/items.mjs) and a model (tools/vista/hero/worn/)
// There is one of each. Everybody has them all from the start (as with the spares of inventory.js), and never two. His own clothes are on him, the rest is in the bag.
// No slot is ever empty: there is no bare body under the cloth. What he takes off changes places with his own piece; his own comes off only for another. No numbers yet: a piece is only worn, it protects from nothing.
// Written down beside the rest: wear:{head:id,..}. Where a save has nothing for a slot (from before there was armour, or before his clothes were pieces), his own is on.
import {ARMOUR,NO,SLOTS} from './inventory.js';
export const PIECES=Object.freeze({
 iron_helm:{name:'Iron Beak Helm',slot:'head',text:'Riveted plate, beaten into the shape of the old mask.'},
 iron_cuirass:{name:'Iron Cuirass',slot:'chest',text:'A dented breastplate and lamed shoulders.'},
 iron_gauntlets:{name:'Iron Gauntlets',slot:'hands',text:'Plated fingers, a leather palm.'},
 iron_legplates:{name:'Iron Leg Plates',slot:'legs',text:'Thigh plates and a ridged knee, buckled on.'},
 iron_boots:{name:'Iron-Shod Boots',slot:'boots',text:'Greaves over old leather, a nailed sole.'},
 carrion_hood:{name:'Carrion Hood',slot:'head',own:true,text:'Red wool, and the skull of a bird that ate well.'},
 buried_jerkin:{name:'Half-Buried Jerkin',slot:'chest',own:true,text:'Grave-stained linen, a torn mantle, iron for one shoulder.'},
 gravedigger_gloves:{name:'Gravedigger\'s Gloves',slot:'hands',own:true,text:'Buckled to the elbow. The dirt does not come out.'},
 mourning_rags:{name:'Mourning Rags',slot:'legs',own:true,text:'Red over black, worn to strips.'},
 dead_mans_boots:{name:'Dead Man\'s Boots',slot:'boots',own:true,text:'Good leather. He had no more use for them.'}});
export const OWN=Object.freeze(Object.fromEntries(Object.entries(PIECES).filter(e=>e[1].own).map(([id,q])=>[q.slot,id])));
export const WHY={place:Object.fromEntries(Object.entries({head:'on his head',chest:'on his chest',hands:'on his hands',legs:'on his legs',boots:'on his feet'}).map(([k,v])=>[k,'That goes '+v])),only:'Only armour goes there',keep:'Armour stays with him',bare:'Put another on in its place'};
const is=id=>typeof id==='string'&&Object.hasOwn(PIECES,id),thing=id=>({uid:'worn_'+id,id,at:null,left:0});
// what is on him by that save, slot by slot
const dressed=q=>{const w=q?.wear&&typeof q.wear==='object'?q.wear:{};return Object.fromEntries(ARMOUR.map(k=>[k,is(w[k])&&PIECES[w[k]].slot===k?w[k]:OWN[k]]))};
export const Armoured=Base=>class extends Base{
 constructor(...a){super(...a);this.dress(null)}
 dress(q){const on=dressed(q);this.pieces=Object.keys(PIECES).map(thing);this.wear_=Object.fromEntries(ARMOUR.map(k=>[k,this.pieces.find(t=>t.id===on[k])]));return Object.values(on)}
 // the cell his own piece for that slot lies in, or -1
 home(slot){return this.bag.findIndex(c=>c&&this.thing(c)?.id===OWN[slot])}
 list(kind){return kind==='armour'?this.pieces:super.list(kind)}
 kind(id){return is(id)?'armour':super.kind(id)}
 allowed(id){return is(id)||super.allowed(id)}
 worn(slot){return ARMOUR.includes(slot)?this.wear_[slot]:super.worn(slot)}
 item(t){return t&&is(t.id)?{kind:'armour',uid:t.uid,id:t.id,name:PIECES[t.id].name,two:false,usable:true,why:null,left:0,part:1,thing:t}:super.item(t)}
 can(cell,slot){const no=this.refuse();if(no)return no;const t=this.has(cell)?this.thing(this.bag[cell]):null,own=t&&is(t.id);if(!own)return t&&ARMOUR.includes(slot)?WHY.only:super.can(cell,slot);const at=PIECES[t.id].slot;return slot===at?null:SLOTS.includes(slot)?WHY.place[at]:NO.cell}
 canStow(slot,cell){if(!ARMOUR.includes(slot))return super.canStow(slot,cell);const no=this.refuse();if(no)return no;if(PIECES[this.worn(slot).id].own)return WHY.bare;const o=this.home(slot);if(cell===undefined)return o>=0||this.room?null:NO.full;return!this.has(cell)?NO.cell:this.bag[cell]&&cell!==o?NO.taken:null}
 canDrop(cell){const no=super.canDrop(cell);return no||(is(this.thing(this.bag[cell]).id)?WHY.keep:null)}
 told(what,q){if(this.did)this.did(what,q,()=>this.clink?.());return q}
 equip(cell,slot){if(!ARMOUR.includes(slot))return super.equip(cell,slot);const no=this.can(cell,slot);if(no)return this.no(no);const t=this.thing(this.bag[cell]),was=this.wear_[slot];this.bag[cell]=null;if(was)this.put(was,cell);this.wear_[slot]=t;return this.told('equip',{ok:true,slot,took:t,back:was?[was]:[]})}
 stow(slot,cell){if(!ARMOUR.includes(slot))return super.stow(slot,cell);const no=this.canStow(slot,cell);if(no)return this.no(no);const t=this.wear_[slot],o=this.home(slot);if(o>=0){this.bag[o]=null;cell??=o}else this.over=this.over.filter(id=>id!==OWN[slot]);let mine=this.pieces.find(t=>t.id===OWN[slot]);if(!mine)this.pieces.push(mine=thing(OWN[slot]));/* it was waiting for room */this.wear_[slot]=mine;return this.told('stow',{ok:true,slot,thing:t,cell:this.put(t,cell)})}
 store(){return{...super.store(),wear:Object.fromEntries(ARMOUR.map(k=>[k,this.wear_[k]?.id??null]))}}
 // what he has not got yet, on him, in the bag or waiting for room, he is given
 grantMissing(save,ids){const out=super.grantMissing(save,ids),has=new Set([...Object.values(dressed(save)),...out.bag,...out.over]);return{...out,over:[...out.over,...Object.keys(PIECES).filter(id=>!has.has(id))]}}
 // one of each, whatever is written there
 restore(q){if(!q||typeof q!=='object'||!Array.isArray(q.bag))return super.restore(q);const seen=new Set(this.dress(q));
  const once=id=>!is(id)?id:seen.has(id)?null:(seen.add(id),id);return super.restore({...q,bag:q.bag.map(once),over:Array.isArray(q.over)?q.over.map(once).filter(Boolean):[]})}
};
