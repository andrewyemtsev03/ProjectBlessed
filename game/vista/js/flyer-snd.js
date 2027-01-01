// How the Cliff flyers sound (id flyer, files snd/fight/shore/flyer-*). Leather, wind and a dry throat. The scream is the tell of the dive and nothing else in a fight may be taken for it: it is heard from everywhere, once at a time.
//   hear(name,{id,x,z,air,..})   what the place tells (ROAM.md: hears) and, for its body (flyer.js), when a clip has it:  flaps  opens  folds  clacks  knuckles  passes  screams
//   calm(beasts,dt)              every picture from the herd's step: a beak that clacks, skin in the wind (the wingbeats come from the body, one by one: flap)
import {held} from './unheard.js';
import {ShoreSound,hears,R,cl} from './shore-snd.js';
export {hears};
export const LIST={'flyer-snap':4,'flyer-beat':7,'flyer-wind':2,'flyer-scream':held('flyer-screams')?5:6,'flyer-clack':5,'flyer-beak':2,'flyer-knuckle':4,'flyer-tear':3,'flyer-rattle':2,'runner-body':3/* something falls in sand: it is the same sand */};
/* every flyer-beat is loudest so many seconds after its start; the body says when the wing presses hardest (`press`, seconds from the top of the stroke): flyer-pose.js */const FULL=.17;
export class FlyerSound extends ShoreSound{
 constructor(ear){super(ear,LIST,12);this.hit={};this.hard={}}
 // its own wings, stroke by stroke as the body makes them. Leaving the ground, or the fight, it beats harder: so many seconds long
 flap(at,e){const k=(this.hard[e.id]??-9)>this.T,r=(k?.96:1)*(.95+.1*R());return this.say('flyer-beat',{at,g:k?1.7:1.1,r,vary:0,wait:Math.max(0,(e.press??FULL)-FULL/r),gap:.3,most:3,far:k?18:11,w:.1})}
 hear(name,e={}){const at=e.x===undefined?null:[e.x,e.z],v=e.v||0,S=(n,o)=>this.say('flyer-'+n,{at,far:13,w:.1,gap:.08,...o}),a=this.blow(e);
  if(name==='calls')this.speaks('flyer-scream',{at,g:.8,r:.9,far:34,w:.2,must:true});
  else if(name==='screams')this.speaks('flyer-scream',{at,g:.5,r:.88,far:26,w:.18});
  else if(name==='gives_up'){this.speaks('flyer-scream',{at,g:.42,r:.82,far:28,w:.2});/* and away, with hard strokes */this.hard[e.id]=this.T+4.5}
  else if(name==='alert'||name==='opens')S('snap',{gap:.13,most:3,far:16});
  else if(name==='takes off'){S('snap',{far:16,must:true});this.hard[e.id]=this.T+2}
  else if(name==='steps'||name==='flaps'||name==='knuckles'){if(e.air||name==='flaps')this.flap(at,e);else S('knuckle',{g:e.lame?1.25:1,r:e.lame?.88:1,gap:.09,most:3,far:7,w:.05,vary:.08})}
  else if(name==='draws'){if(a==='dive')this.tell(e.id,'flyer-scream',{at,r:this.pace(e,1),gap:0,most:2,far:40,w:.2});else if(a==='wing')this.tell(e.id,'flyer-snap',{at,g:1,r:.82,gap:0,far:16,w:.1});else this.tell(e.id,'flyer-clack',{at,g:1.5,r:.94,gap:0,far:14,w:.08})}
  /* told .12 s before it comes: the dive is loudest as it goes over him, the beak goes into the sand */else if(name==='swipes'){if(a==='dive')S('wind',{off:.12,g:1.5,r:1.15,gap:0,far:20,must:true});else if(a==='wing'){S('snap',{g:1.25,r:1.08,wait:.06,gap:0,far:18,must:true});S('beat',{g:2,r:1.2,gap:0,most:3,must:true})}else S('beak',{wait:.12,gap:0,far:16,must:true})}
  else if(name==='struck'){this.met(at,e,.42,1.05);if(e.iced)return;this.untell(e.id);this.hit[e.id]=this.T;S('tear',{g:e.dies?1.1:1,gap:.05,most:3,far:15,must:true,vary:.06})}
  else if(name==='dies'){this.untell(e.id);if(e.iced)return;if(this.T-(this.hit[e.id]??-9)>.2)S('tear',{g:.7,must:true});this.speaks('flyer-rattle',{at,g:.9,wait:.75,far:13,w:.1},.1)}
  else if((name==='lands'||name==='wall')&&v>1){this.say('runner-body',{at,g:.45+.08*Math.min(8,v),r:.86,gap:.08,most:3,far:13,must:true});S('snap',{g:.4,r:.8,wait:.05,most:3})}
  else if(name==='folds')S('snap',{g:.4,r:.8});else if(name==='clacks')S('clack',{g:.8,gap:.3,most:2});else if(name==='passes')S('wind',{g:.8,gap:.6,most:2})}
 calm(beasts,dt){const hunt=beasts.some(b=>b.lives&&b.pack?.mode==='hunt');this.idle(beasts,dt,18,hunt?[1,2.4]:[1.6,4.5],L=>{const b=L[R()*L.length|0];if(b.striking)return;/* its wingbeats are told by its body */this.hear(b.winged?'passes':hunt?'clacks':['clacks','folds','passes'][R()*3|0],{x:b.x,z:b.z,air:!!b.winged})})}
}
export {FlyerSound as Sound};
