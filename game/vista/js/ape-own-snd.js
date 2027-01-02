// THE BOUGH APES WITH RECORDINGS OF THEIR OWN (snd/fight/shore/ape-*, cut by tools/vista/sound/green/apes.py from what the listener picked). It hears the same words as ape-snd.js, so one line in roam-ape.js (load) switches it on:
//     import('./ape-own-snd.js')      in the place of      import('./ape-snd.js')
// Released in the fifth round ('apes' in HELD, unheard.js, would make it ape-snd.js again). Only the arms through the air still wait ('ape-arms').
//   A hoot warns, a low cough is all they say besides; no bark, no laugh. Hands on earth and hands on stone are two things, and so are a hand and a foot on bark. The arms through the air are a jacket, and a thick blanket when all of it comes down; until she has passed them a club's (club-air).
import {held} from './unheard.js';import {ShoreSound,hears,R} from './shore-snd.js';import {Sound as Borrowed} from './ape-snd.js';import {HARD} from './hog-own-snd.js';
export {hears};
const ARMS=!held('ape-arms');
export const LIST={'ape-hoot':2,'ape-cough':4,'ape-hurt':4,'ape-palm':12,'ape-tread':8,'ape-palm-stone':6,'ape-tread-stone':6,'ape-hand':6,'ape-foot':5,'ape-catch':3,'ape-push':2,'ape-leaves':3,'ape-earth':2,'ape-stone':3,'ape-body':4,'ape-fists':3,'ape-land':5,'ape-land-dirt':2,'ape-land-stone':2,'ape-dead':2,
 ...(ARMS?{'ape-arm':4,'ape-arms':2}:{'club-air':3})};
export class ApeSound extends ShoreSound{
 constructor(ear){super(ear,LIST,12);this.reach=new Map()}
 hard(at){return!!at&&HARD.has(this.ear.under?.(at[0],this.y??0,at[1])??this.ear.w?.place?.under?.(at[0],at[1]))}
 hear(name,e={}){const at=e.x===undefined?null:[e.x,e.z],v=e.v||0,a=this.blow(e),S=(n,o)=>this.say(n,{at,far:10,w:/-stone$/.test(n)?0/* hard and dry: nothing into the echo */:.08,...o}),on=n=>this.hard(at)?n+'-stone':n;
  if(name==='steps')S(on('ape-tread'),{g:(e.run?.42:.26)*(.8+.4*R()),r:.88/* a sole: broader than the hand */,gap:.04,most:4,far:7,vary:.08});
  else if(name==='palms')S(on('ape-tread'),{g:(e.run?.6:.36)*(.8+.4*R()),r:1.06,gap:.04,most:4,far:8,vary:.08});
  else if(name==='slaps')S(on('ape-palm'),{g:1.25,gap:.05,most:3,far:14,vary:.07});
  /* hand, foot, hand, and now and then a grip that takes all its weight */else if(name==='climbs'){const k=(this.reach.get(e.id)||0)+1;this.reach.set(e.id,k);S(k%2?k%5===0?'ape-catch':'ape-hand':'ape-foot',{g:.8*(.8+.4*R()),gap:.05,most:3,far:12,vary:.09})}
  else if(name==='coughs')S('ape-cough',{g:.7,gap:.35,most:1,far:14,vary:.06});
  else if(name==='bark')S('ape-cough',{g:1.0,r:1.05,gap:.15,most:2,far:18,must:true});
  /* it lets go: the branch, and the push that takes it off the trunk. The drop itself has no rush of its own */else if(name==='leaves'){S('ape-push',{g:.8,gap:0,far:16,must:true});S('ape-leaves',{g:1,gap:0,far:18,must:true,wait:.05})}
  else if(name==='draws'){if(a)this.tell(e.id,'ape-hoot',{at,g:1,r:a==='stone'?.95:1,far:16,gap:.25/* never two in a row, like a laugh */,most:2})}
  else if(name==='swings')ARMS?/* both are loudest as it strikes: a fist .14 s later, the whole animal .20 s */S(a==='drop'?'ape-arms':'ape-arm',{g:a==='drop'?.8:.9,gap:.03,most:3,far:14,must:true}):S('club-air',{g:.9,r:1.25,gap:.03,most:3,far:14,must:true});
  else if(name==='slams'){S('ape-fists',{g:1,gap:.03,most:3,far:16,must:true});if(this.hard(at))S('ape-palm-stone',{g:.6,gap:0,far:14,must:true,wait:.004})}
  else if(name==='falls'){S('ape-fists',{g:1.1,r:.94,gap:0,far:20,w:.12,must:true});S(this.hard(at)?'ape-land-stone':'ape-land-dirt',{g:.9,gap:0,far:16,must:true,wait:.012})}
  else if(name==='looses')S(ARMS?'ape-arm':'club-air',{g:1.0,r:ARMS?.92:1,gap:0,far:16,must:true});
  else if(name==='stone')S(e.hit?'ape-body':this.hard(at)?'ape-stone':'ape-earth',{g:1,gap:0,far:16,must:true});
  else if(name==='struck'){if(e.iced)return this.met(at,e,.5,1.1);if(e.dies)this.untell(e.id);this.met(at,e,.42,1);if(!e.dies)S('ape-hurt',{g:.8,gap:.18,most:1,far:13,must:true,vary:.05})}
  else if(name==='dies')this.untell(e.id);
  else if(name==='body')S('ape-dead',{g:.9,gap:.07,most:3,far:13,w:.12,must:true});
  else if(name==='lands'||name==='wall'){if(v>1.2)S(name==='wall'||!this.hard(at)?'ape-land':'ape-land-stone',{g:.45+.09*Math.min(8,v),gap:.07,most:3,far:13,...(name!=='wall'&&this.hard(at)?{}:{w:.12}),must:true})}}
 calm(beasts,dt){this.idle(beasts,dt,12,[6,14],L=>{const b=L[R()*L.length|0];if(b)this.hear('coughs',{x:b.x,z:b.z})})}
}
export const Sound=held('apes')?Borrowed:ApeSound;
