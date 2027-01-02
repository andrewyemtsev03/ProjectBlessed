// How the River otters sound (id otter): a wet snort, a chattering growl, a body of a hundred kilos leaving and entering water. The chatter stops before a shoot-out: that silence is the warning. Nothing like a word, never musical. EVERY RECORDING IN HERE IS BORROWED, until the sound engineer has real ones; what is wanted stands beside each line.
//   hear(name,{id,x,z,..})   what the place tells (ROAM.md: hears), and from the family (roam-otter.js): steps shoots slides enters leaves
import {ShoreSound,hears} from './shore-snd.js';
export {hears};
export const LIST={
 'surf-part':5,     // wanted: ot-out 4: a long heavy body breaks out of a river flat and fast, .5 s, water torn and thrown after it. And ot-in 5: the same body slips in again, short, hardly a splash
 'surf-hiss':2,     // wanted: THE WARNING OF THE SHOOT-OUT: ot-hump 4: the chatter has stopped; water heaps up and runs over stones towards him, .9 s, thicker and thicker
 'surf-belly':2,    // wanted: ot-slide 4: a wet belly slides five metres over gravel, .9 s, and comes to rest
 'surf-tail':3,     // wanted: ot-tail 3: a tail as thick as a leg through the air and over stones, .3 s
 'surf-jaws':3,     // wanted: ot-snap 4: teeth meet, small and hard, wet lips; and ot-bared 3: THE WARNING OF THE SNAP: a breath drawn in through bared teeth, .6 s
 'hog-snort':3,     // wanted: ot-snort 5: water blown out of a wet nose, .25 s
 'ape-cough':4,     // wanted: ot-chatter 8: a chattering growl of a big otter, 10 to 14 beats a second, .6 to 1.4 s, deep in the throat; no whistle
 'runner-yelp':7,   // wanted: ot-hurt 6: a short hoarse cry, once
 'runner-wade':7,   // wanted: ot-wade 8: four short legs in a hand of water
 'runner-body':3,   // wanted: ot-falls 3: a wet body comes down on gravel; in water 3
 'runner-step':6};  // wanted: ot-step 10: a broad wet paw on gravel, a little water with it
export class Sound extends ShoreSound{
 constructor(ear){super(ear,LIST,12)}
 chatters(at,g=.5,n=5){if(this.T<(this.talk||0))return;this.talk=this.T+.9+Math.random()*1.3;for(let i=0;i<n;i++)this.say('ape-cough',{at,g:g*(1-i*.07),r:1.55+Math.random()*.25,gap:.04,most:5,far:13,wait:i*(.075+Math.random()*.02),w:.06,vary:.1})}
 hear(name,e={}){const at=e.x===undefined?null:[e.x,e.z],a=this.blow(e),S=(n,o)=>this.say(n,{at,far:12,w:.08,...o});
  if(name==='steps'){if(e.wet)S('runner-wade',{g:.38,r:1.15,gap:.07,most:3,far:10,vary:.1});else S('runner-step',{g:e.run?.42:.25,r:.95,gap:.05,most:4,far:9,vary:.1})}
  else if(name==='alert'){S('hog-snort',{g:.8,r:1.35,gap:.12,most:2,far:14,vary:.08})}
  else if(name==='calls')this.chatters(at,.7,7);
  else if(name==='draws'){/* whoever chatters falls silent */this.talk=this.T+2.2;if(a==='shoot')this.tell(e.id,'surf-hiss',{at,g:1.35,r:1.05,far:18,gap:0,most:2});else if(a==='snap')this.tell(e.id,'hog-snort',{at,g:1.0,r:.9,far:14,gap:0,most:2});else if(a==='tail')this.tell(e.id,'surf-tail',{at,g:.55,r:.6,far:12,gap:0,most:2})}
  else if(name==='shoots'){this.untell(e.id);S('surf-part',{g:1.4,r:1.05,gap:0,far:20,must:true})}
  else if(name==='slides')S('surf-belly',{g:1.0,r:1.25,gap:0,far:16,must:true,wait:.08});
  else if(name==='enters')S('surf-part',{g:.55,r:1.4,gap:.1,most:2,far:13,vary:.08});
  else if(name==='leaves')S('surf-part',{g:.45,r:1.2,gap:.1,most:2,far:13,vary:.08});
  else if(name==='swipes'){if(a==='snap')S('surf-jaws',{w:0,g:.9,r:1.5,gap:0,far:14,must:true});else if(a==='tail')S('surf-tail',{g:1.1,r:1.15,gap:0,far:15,must:true})}
  else if(name==='struck'){if(e.iced)return this.met(at,e,.5,1.1);this.untell(e.id);this.met(at,e,.5,1);S('runner-yelp',{g:e.dies?.8:.55,r:e.dies?.62:.8,gap:.12,most:2,far:13,vary:.08})}
  else if(name==='dies')this.untell(e.id);
  else if(name==='lands'||name==='wall')S('runner-body',{g:.9,r:.9,gap:.08,most:2,far:15,w:.12,must:true})}
 // while nobody strikes, one or another chatters at him
 calm(beasts,dt){if(!(dt>0)||!this.c)return;const L=beasts.filter(q=>q.lives&&!q.iced&&q.pack?.mode==='hunt'&&q.state!=='strike'&&q.state!=='hurt');if(!L.length||beasts.some(q=>q.state==='strike'&&!q.landed))return;if(this.T>(this.talk||0)){const q=L[L.length*Math.random()|0];if(this.far(q.x,q.z)<14)this.chatters([q.x,q.z],.42,4+Math.random()*4|0)}}
}
