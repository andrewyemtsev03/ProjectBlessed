// How the Tusk hogs sound (id hog). EVERY RECORDING IN HERE IS BORROWED from the animals of the shore, played higher: until the sound engineer has real ones. What is wanted is written beside each line; a new file only has to be put into LIST under its name.
//   hear(name,{id,x,z,..})   what the place tells (ROAM.md: hears), and from the body (roam-hog.js): steps {run} paws skids digs snuffs snorts body crash {with:'stone'|'hog'}
//   calm(beasts,dt)          every picture from the herd's step: a grunt now and then, more of them while they hunt
import {ShoreSound,hears,R} from './shore-snd.js';
export {hears};
export const LIST={
 'club-grunt':8,    // wanted: short wild boar grunts, close, dry, 8 of them; and the hard warning snort of the one that has found him
 'runner-yelp':7,   // wanted: boar squeals cut short, for the charge and for pain
 'club-breath':2,   // wanted: snuffling and blowing with the snout in the earth
 'club-scrape':3,   // wanted: a cloven hoof raking back over earth, and over stone
 'club-furrow':2,   // wanted: four hooves that brake on earth, on stone
 'runner-step':6,   // wanted: cloven hooves at a walk and at a gallop on mud, on stone
 'club-thud':3,     // wanted: two heavy animals running into one another, skull and shoulder
 'club-horn':4,     // wanted: skull and tusk against stone
 'club-air':3,      // wanted: the tusks going up through the air, short and low
 'club-dazed':3,    // wanted: a groaning, wheezing breath after the blow
 'club-die':7,      // wanted: a last long squeal that breaks off
 'runner-body':3};  // a body that falls
export class HogSound extends ShoreSound{
 constructor(ear,high=1){super(ear,LIST,11);this.high=high/* how much higher than the Tusk hog's */;this.answers=0;this.hit={}}
 squeal(at,o){return this.speaks('runner-yelp',{at,far:20,w:.14,must:true,most:2,...o,r:(o.r||1)*this.high},.1)}
 hear(name,e={}){const at=e.x===undefined?null:[e.x,e.z],v=e.v||0,a=this.blow(e),H=this.high,S=(n,o)=>this.say(n,{at,far:10,w:.08,...o,r:(o.r||1)*H});
  if(name==='calls'){this.answers=2;this.speaks('club-grunt',{at,far:20,w:.14,must:true,most:2,g:1.35,r:1.2*H,vary:.04},.1)}
  else if(name==='alert'){if(this.answers>0&&S('club-grunt',{g:.9,r:1.7,gap:.12,most:2}))this.answers--}
  else if(name==='gives_up')S('club-grunt',{g:.8,r:1.45});
  else if(name==='steps')S('runner-step',{g:e.run?1.25:.5,r:e.run?.84:.95,gap:e.run?.05:.1,most:4,far:8,w:.05,vary:.09});
  else if(name==='draws'){if(a==='charge')this.tell(e.id,'club-grunt',{at,g:1.3,r:1.3*H,far:18,gap:0,most:3});else this.tell(e.id,'club-grunt',{at,g:1,r:1.75*H,far:14,gap:0,most:3})}
  else if(name==='paws')S('club-scrape',{g:1.1,r:1.35,gap:.1,most:3,far:16,must:true});
  else if(name==='swipes'){if(a==='charge')this.squeal(at,{g:.9,r:.82,vary:.05});else S('club-air',{g:.9,r:1.5,wait:.08,gap:0,must:true})}
  else if(name==='skids')S('club-furrow',{g:.9,r:1.4,gap:.2,most:2,far:14});
  else if(name==='crash'){this.untell(e.id);S('club-thud',{g:1.5,r:1.25,gap:0,far:20,w:.15,must:true});if(e.with==='stone')S('club-horn',{g:1.1,r:1.15,gap:0,far:18,must:true});else this.say('runner-body',{at,g:1.1,r:.85,gap:0,far:16,must:true});S('club-dazed',{g:.8,r:1.55,wait:.45,gap:.3,most:2,far:12,must:true})}
  else if(name==='struck'){if(e.iced)return this.met(at,e,.5,1.1);if(e.dies)this.untell(e.id);this.met(at,e,.42,1.05);if(!e.dies)S('runner-yelp',{g:.8,r:.95,gap:.09,most:3,far:14,must:true,vary:.07})}
  else if(name==='dies'){this.untell(e.id);if(!e.iced)S('club-die',{g:1,r:1.5,gap:.06,most:3,far:16,must:true,vary:.05})}
  else if(name==='lands'||name==='body'||name==='wall'){if(name==='body'||v>1.2)this.say('runner-body',{at,g:name==='body'?1.1:.4+.09*Math.min(8,v),r:.82,gap:.07,most:3,far:14,w:.12,must:true})}
  else if(name==='snuffs')S('club-breath',{g:.5,r:1.6,gap:.5,most:2,far:7});else if(name==='digs')S('club-scrape',{g:.35,r:1.2,gap:.4,most:2,far:7});else if(name==='snorts'||name==='grunts')S('club-grunt',{g:.6,r:1.5+.3*R(),gap:.25,most:2,vary:.06})}
 calm(beasts,dt){const hunt=beasts.some(b=>b.lives&&b.pack?.mode==='hunt');this.idle(beasts,dt,hunt?12:18,hunt?[.9,2]:[1.2,3.4],L=>{L=L.filter(b=>!b.striking&&!(b.b?.daze>0)&&b.role!=='rest'||hunt&&!b.striking);const b=L[R()*L.length|0];if(b)this.hear('grunts',{x:b.x,z:b.z})})}
}
export {HogSound as Sound};
