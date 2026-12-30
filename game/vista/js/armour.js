// Armour in the bag: the rules. Plain names and numbers, like inventory.js: nothing here knows three.js or a page. What he looks like in it: hero-worn.js.
//   const Bag2=Armoured(Bag)      the same bag (inventory.js: Inventory, or what stands on it), and it knows armour as well: the kind of a piece is 'armour', and each goes to its own slot and nowhere else
//   PIECES                        everything there is: id -> {name,slot,text}. A new piece is a line here, a picture (tools/vista/ui/items.mjs) and a model (tools/vista/hero/worn/)
// There is one of each. Everybody has them all from the start (as with the spares of inventory.js), and never two. No numbers yet: a piece is only worn, it protects from nothing.
// Written down beside the rest: wear:{head:id,..}. A save from before there was armour has none on, and the pieces in the bag.
import {ARMOUR,NO,SLOTS} from './inventory.js';
export const PIECES=Object.freeze({
 iron_helm:{name:'Iron Beak Helm',slot:'head',text:'Riveted plate, beaten into the shape of the old mask.'},
 iron_cuirass:{name:'Iron Cuirass',slot:'chest',text:'A dented breastplate and lamed shoulders.'},
 iron_gauntlets:{name:'Iron Gauntlets',slot:'hands',text:'Plated fingers, a leather palm.'},
 iron_legplates:{name:'Iron Leg Plates',slot:'legs',text:'Thigh plates and a ridged knee, buckled on.'},
 iron_boots:{name:'Iron-Shod Boots',slot:'boots',text:'Greaves over old leather, a nailed sole.'}});
export const WHY={place:Object.fromEntries(Object.entries({head:'on his head',chest:'on his chest',hands:'on his hands',legs:'on his legs',boots:'on his feet'}).map(([k,v])=>[k,'That goes '+v])),only:'Only armour goes there',keep:'Armour stays with him'};
const is=id=>typeof id==='string'&&Object.hasOwn(PIECES,id);
export const Armoured=Base=>class extends Base{
 constructor(...a){super(...a);this.pieces=[];this.wear_=Object.fromEntries(ARMOUR.map(k=>[k,null]))}
 list(kind){return kind==='armour'?this.pieces:super.list(kind)}
 kind(id){return is(id)?'armour':super.kind(id)}
 allowed(id){return is(id)||super.allowed(id)}
 worn(slot){return ARMOUR.includes(slot)?this.wear_[slot]:super.worn(slot)}
 item(t){return t&&is(t.id)?{kind:'armour',uid:t.uid,id:t.id,name:PIECES[t.id].name,two:false,usable:true,why:null,left:0,part:1,thing:t}:super.item(t)}
 can(cell,slot){const no=this.refuse();if(no)return no;const t=this.has(cell)?this.thing(this.bag[cell]):null,own=t&&is(t.id);if(!own)return t&&ARMOUR.includes(slot)?WHY.only:super.can(cell,slot);const at=PIECES[t.id].slot;return slot===at?null:SLOTS.includes(slot)?WHY.place[at]:NO.cell}
 canStow(slot,cell){if(!ARMOUR.includes(slot))return super.canStow(slot,cell);const no=this.refuse();if(no)return no;if(!this.worn(slot))return NO.empty;if(cell===undefined)return this.room?null:NO.full;return!this.has(cell)?NO.cell:this.bag[cell]?NO.taken:null}
 canDrop(cell){const no=super.canDrop(cell);return no||(is(this.thing(this.bag[cell]).id)?WHY.keep:null)}
 told(what,q){if(this.did)this.did(what,q,()=>this.clink?.());return q}
 equip(cell,slot){if(!ARMOUR.includes(slot))return super.equip(cell,slot);const no=this.can(cell,slot);if(no)return this.no(no);const t=this.thing(this.bag[cell]),was=this.wear_[slot];this.bag[cell]=null;if(was)this.put(was,cell);this.wear_[slot]=t;return this.told('equip',{ok:true,slot,took:t,back:was?[was]:[]})}
 stow(slot,cell){if(!ARMOUR.includes(slot))return super.stow(slot,cell);const no=this.canStow(slot,cell);if(no)return this.no(no);const t=this.wear_[slot];this.wear_[slot]=null;return this.told('stow',{ok:true,slot,thing:t,cell:this.put(t,cell)})}
 store(){return{...super.store(),wear:Object.fromEntries(ARMOUR.map(k=>[k,this.wear_[k]?.id??null]))}}
 // what he has not got yet, on him, in the bag or waiting for room, he is given
 grantMissing(save,ids){const out=super.grantMissing(save,ids),wear=save.wear&&typeof save.wear==='object'?save.wear:{},has=new Set([...Object.entries(wear).filter(([k,id])=>is(id)&&PIECES[id].slot===k).map(e=>e[1]),...out.bag,...out.over]);return{...out,over:[...out.over,...Object.keys(PIECES).filter(id=>!has.has(id))]}}
 // one of each, whatever is written there
 restore(q){if(!q||typeof q!=='object'||!Array.isArray(q.bag))return super.restore(q);this.pieces=Object.keys(PIECES).map(id=>({uid:'worn_'+id,id,at:null,left:0}));const seen=new Set(),wear=q.wear&&typeof q.wear==='object'?q.wear:{};
  for(const k of ARMOUR){const id=wear[k],ok=is(id)&&PIECES[id].slot===k;this.wear_[k]=ok?this.pieces.find(t=>t.id===id):null;if(ok)seen.add(id)}
  const once=id=>!is(id)?id:seen.has(id)?null:(seen.add(id),id);return super.restore({...q,bag:q.bag.map(once),over:Array.isArray(q.over)?q.over.map(once).filter(Boolean):[]})}
};
