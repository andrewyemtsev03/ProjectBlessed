// How the Sun cats sound (id suncats): many soft feet in dry grass, one rasp as they get up, a breath thrown out with each spring. NO ROAR, never musical. Ten of them: every word has its own small number of voices, so that a pride is a rush and not a noise. EVERY RECORDING IN HERE IS BORROWED, until the sound engineer has real ones; what is wanted stands beside each line.
//   hear(name,{id,x,z,..})   what the place tells (ROAM.md: hears), and from the pride (roam-suncats.js): steps springs hops
import {ShoreSound} from './shore-snd.js';
export const LIST={
 'ape-cough':4,     // wanted: suncat-cough 3 (as in suncat-snd.js): ONE SAWING COUGH FROM FAR OFF, in and out, .9 s, heard over forty metres: the first thing anybody knows of them. And cats-up 3: a lioness's rasp, one stroke, .4 s, two or three of them not quite together: they have seen him
 'hl-leaf':4,       // wanted: cats-grass 6: dry grass torn by a light body at a gallop, .3 s; cats-rise 3: several bodies get up out of grass at once, .6 s
 'hl-soft':8,       // wanted: cats-run 8: a soft pad and a little turf, at a gallop, .1 s, nearly nothing by itself
 'hog-breath':9,    // wanted: cats-gathers 4: THE WARNING: a short hiss through the teeth as it crouches, .35 s, starts hard
 'tyrant-breath':5, // wanted: cats-spring 5: the breath it throws out as it springs, .25 s, hoarse
 'runner-yelp':7,   // wanted: cats-dies 6: a short broken cry, .25 s, cut off
 'ape-land':5};     // wanted: cats-falls 5: a hundred and twenty kilos of cat thrown down on turf, .4 s, and slides
export class Sound extends ShoreSound{
 constructor(ear){super(ear,LIST,14)}
 hear(name,e={}){const at=e.x===undefined?null:[e.x,e.z],S=(n,o)=>this.say(n,{at,far:14,w:.06,...o});
  if(name==='steps'){S('hl-soft',{w:0,g:e.run?.34:.16,r:.95,gap:.03,most:6,far:13,vary:.12});if(e.run&&Math.random()<.3)S('hl-leaf',{g:.2,r:1.35,gap:.09,most:3,far:12,vary:.1})}
  else if(name==='coughs'){S('ape-cough',{g:1.1,r:.80,gap:0,far:46,must:true});S('ape-cough',{g:.9,r:.70,gap:0,far:46,must:true,wait:.42})}
  else if(name==='calls'){S('ape-cough',{g:.95,r:.98,gap:0,far:26,must:true});S('ape-cough',{g:.6,r:1.12,gap:0,far:24,wait:.16});S('hl-leaf',{g:.8,r:.8,gap:0,far:18,wait:.1})}
  else if(name==='draws')this.tell(e.id,'hog-breath',{at,g:.55,r:1.25,far:15,gap:.05,most:3});
  else if(name==='springs'){this.untell(e.id);S('tyrant-breath',{g:.6,r:1.9,gap:.05,most:3,far:16,vary:.08})}
  else if(name==='struck'){this.untell(e.id);if(e.iced)return this.met(at,e,.5,1.1);this.met(at,e,.5,1);if(!e.dies)S('runner-yelp',{g:.4,r:.72,gap:.12,most:2,far:13,vary:.08})}
  else if(name==='dies'){this.untell(e.id);S('runner-yelp',{g:.6,r:.6,gap:.07,most:3,far:16,vary:.1})}
  else if(name==='lands'||name==='wall')S('ape-land',{g:.6,r:1.2,gap:.05,most:3,far:16,w:0});
  else if(name==='hops')S('hl-leaf',{g:.5,r:.9,gap:.08,most:2,far:14})}
 calm(){}
}
