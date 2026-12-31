// How the Cliff flyers sound (id flyer, files snd/fight/shore/flyer-*). Leather, wind and a dry throat. The scream is the tell of the dive and nothing else in a fight may be taken for it: it is heard from everywhere, once at a time.
//   hear(name,{id,x,z,air,..})   what the place tells (ROAM.md: hears) and, for its body (flyer.js), when a clip has it:  flaps  opens  folds  clacks  knuckles  passes  screams
//   calm(beasts,dt)              every picture from the herd's step: slow wingbeats of the one in the air, a beak that clacks, skin in the wind
import {ShoreSound,hears,R,cl} from './shore-snd.js';
export {hears};
export const LIST={'flyer-snap':3,'flyer-beat':4,'flyer-wind':2,'flyer-scream':3,'flyer-clack':5,'flyer-beak':2,'flyer-knuckle':4,'flyer-tear':3,'flyer-rattle':2,'runner-body':3/* something falls in sand: it is the same sand */};
export class FlyerSound extends ShoreSound{
 constructor(ear){super(ear,LIST,12);this.hit={}}
 hear(name,e={}){const at=e.x===undefined?null:[e.x,e.z],v=e.v||0,S=(n,o)=>this.say('flyer-'+n,{at,far:13,w:.1,gap:.08,...o}),a=this.blow(e);
  if(name==='calls')this.speaks('flyer-scream',{at,g:.8,r:.9,far:34,w:.2,must:true});
  else if(name==='screams')this.speaks('flyer-scream',{at,g:.5,r:.88,far:26,w:.18});
  else if(name==='gives_up'){this.speaks('flyer-scream',{at,g:.42,r:.82,far:28,w:.2});/* and away: hard strokes, each farther and slower */for(let i=0;i<5;i++)S('beat',{g:1.7-.24*i,r:1.08-.03*i,wait:.06+i*(.3+.02*i),gap:0,most:6,far:18})}
  else if(name==='alert'||name==='opens')S('snap',{gap:.13,most:3,far:16});
  else if(name==='takes off'){S('snap',{far:16,must:true});S('beat',{g:1.7,wait:.3,most:3,gap:.1})}
  else if(name==='steps'||name==='flaps'||name==='knuckles'){if(e.air||name==='flaps')S('beat',{g:1.1,gap:.42,most:2,far:11,vary:.07});else S('knuckle',{g:e.lame?1.25:1,r:e.lame?.88:1,gap:.09,most:3,far:7,w:.05,vary:.08})}
  else if(name==='draws'){if(a==='dive')this.tell(e.id,'flyer-scream',{at,r:this.pace(e,1),gap:0,most:2,far:40,w:.2});else if(a==='wing')this.tell(e.id,'flyer-snap',{at,g:1,r:.82,gap:0,far:16,w:.1});else this.tell(e.id,'flyer-clack',{at,g:1.5,r:.94,gap:0,far:14,w:.08})}
  /* told .12 s before it comes: the dive is loudest as it goes over him, the beak goes into the sand */else if(name==='swipes'){if(a==='dive')S('wind',{off:.12,g:1.5,r:1.15,gap:0,far:20,must:true});else if(a==='wing'){S('snap',{g:1.25,r:1.08,wait:.06,gap:0,far:18,must:true});S('beat',{g:2,r:1.2,gap:0,most:3,must:true})}else S('beak',{wait:.12,gap:0,far:16,must:true})}
  else if(name==='struck'){this.met(at,e,.42,1.05);if(e.iced)return;this.untell(e.id);this.hit[e.id]=this.T;S('tear',{g:e.dies?1.1:1,gap:.05,most:3,far:15,must:true,vary:.06})}
  else if(name==='dies'){this.untell(e.id);if(e.iced)return;if(this.T-(this.hit[e.id]??-9)>.2)S('tear',{g:.7,must:true});this.speaks('flyer-rattle',{at,g:.9,wait:.75,far:13,w:.1},.1)}
  else if((name==='lands'||name==='wall')&&v>1){this.say('runner-body',{at,g:.45+.08*Math.min(8,v),r:.86,gap:.08,most:3,far:13,must:true});S('snap',{g:.4,r:.8,wait:.05,most:3})}
  else if(name==='folds')S('snap',{g:.4,r:.8});else if(name==='clacks')S('clack',{g:.8,gap:.3,most:2});else if(name==='passes')S('wind',{g:.8,gap:.6,most:2})}
 calm(beasts,dt){const hunt=beasts.some(b=>b.lives&&b.pack?.mode==='hunt');this.idle(beasts,dt,18,hunt?[1,2.4]:[1.6,4.5],L=>{const b=L[R()*L.length|0];if(b.striking)return;this.hear(b.winged?R()<.7?'flaps':'passes':hunt?'clacks':['clacks','folds','passes'][R()*3|0],{x:b.x,z:b.z,air:!!b.winged})})}
}
export {FlyerSound as Sound};
