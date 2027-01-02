// THE HERMIT WITH RECORDINGS OF HIS OWN (snd/fight/shore/hm-*, cut by tools/vista/sound/green/hermit.py from what the listener picked). He hears the same words as hermit-snd.js, so one line in fight-hermit.js switches it on:
//     import {HermitSound} from './hermit-own-snd.js'      in the place of      './hermit-snd.js'
// HELD until she has passed it ('hermit', unheard.js): so long this is hermit-snd.js itself.
//   He has no voice, and here he has no froth either: nobody has found a recording of it yet, and drops of water are not froth. bubbles() is silent.
//   THE HEAD OVER THE GROUND: it comes loose, then pieces of .95 s that run into each other, never the same one twice, and it settles. On a slab stone and grit; on the sand, which is always wet there, the same weight with its grit under a cloth and shallow water that goes along.
//   WATER IS ONLY HEARD WHERE WATER STANDS: the blow of the claw, the head on its side and the head set down ask the place how deep it is.
//   WHEN THE FACE SPLITS everything of his stops, there is one crack, and then for .55 s nothing at all, until the first half lies in the water.
//   HARD SINGLE BLOWS SEND NOTHING INTO THE ECHO (w:0): the court and the open country answer one with separate knocks (.40, .50, .86 s), which was a voice to her behind the Ford crabs' claws, and would fall into the silence after the crack.
import {held} from './unheard.js';import {GreatSound,behind} from './great-snd.js';import {HermitSound as Borrowed} from './hermit-snd.js';
export const LIST={'hm-drag':6,'hm-wet':4,'hm-first':2,'hm-rests':2,'hm-grate':3,'hm-sets':3,'hm-slam':2,'hm-half':2,'hm-splash':3,'hm-slab':4,'hm-sand':3,'hm-touch':3,'hm-pull':4,'hm-joint':4,'hm-air':4,'hm-meet':2,'hm-split':1,'hm-step':10,'hm-wade':8,'hm-stone':4,'hm-horn':5,'hm-back':6,'hm-legs':1,'hm-fall':1,'hm-lifts':4,'hm-pours':3,'hm-draws':2,'hm-wave':2,'hm-came':2,'hm-goes':2};
const H=(n,o)=>['hm-'+n,o],far={far:32},wet=(Q,g,wait=.03)=>Q.deep()?[H('splash',{g,wait,far:28})]:[];
export const SAYS={
 /* he trembles, he reaches out, and after 2.2 s he lifts the stone */wakes:[H('rests',{g:1.3,r:.85,...far}),H('joint',{g:.9,wait:.25,far:24}),H('first',{g:.9,wait:1.9,...far}),H('pours',{g:1,wait:2.25,...far})],
 claw_out:[H('touch',{g:1.3,far:26})],
 claw_wind:[H('lifts',{g:1,far:26}),H('joint',{g:1.1,far:24,at:.06,made:1.15,wind:1})],claw:[H('air',{g:1,r:1.2,far:22})],
 slab_hit:[H('slab',{g:1,w:0,...far})],sand_hit:(k,Q)=>[H('sand',{g:1,...far}),...wet(Q,.8)],
 strains:[H('pull',{g:1.1,gap:.1,far:24}),H('grate',{g:.55,r:1.15,gap:.1,far:22,wait:.05})],/* nobody tells him when the claw comes out; he is held 2.2 s (HERMIT.jam), and it gives way in the last of them */':jams':[H('grate',{g:1.1,far:26,wait:1.72,gap:0,wind:1}),H('touch',{g:.9,wait:1.80,far:24,wind:1})],
 /* the air begins .07 of the wind before the blow: it is loudest as the claws close */shears_wind:[H('joint',{g:1.1,far:24,made:1.15,wind:1}),H('air',{g:1,at:.93,far:22,wind:1})],shears:[H('meet',{g:1,w:0,wait:.10,far:24,wind:1})],
 roll_wind:[H('first',{g:1.1,r:.95,...far,wind:1}),H('joint',{g:.9,at:.2,far:24,wind:1})],roll:[H('grate',{g:1.3,...far})],slam:(k,Q)=>[H('slam',{g:1,far:40}),...wet(Q,1.2,.05)],
 wave_wind:[H('draws',{g:1,far:40,made:1.5,wind:1,vary:0})],wave:[H('wave',{g:1,far:40})],
 heave_wind:[H('joint',{g:1,r:1.2,far:24,wind:1}),H('grate',{g:.8,wait:.1,far:26,wind:1})],heave:[H('pours',{g:1.2,...far})],sets:(k,Q)=>[H('sets',{g:1,gap:.6,...far}),...wet(Q,.9)],
 tide_in:[H('came',{g:1,far:60})],tide_out:[H('goes',{g:1,far:60})],
 splits:[H('split',{g:1.35,w:0,far:60,gap:9,vary:0})],half:[H('half',{g:1,wait:.62,far:40,gap:.2,most:2})],
 step:[H('step',{foot:1,g:1.1,far:12})],wade:[H('wade',{foot:1,g:1.4,far:13})],
 stone:[H('stone',{g:1,w:0,gap:.05,far:16})],horn:[H('horn',{g:.9,w:0,gap:.04,far:16})],hit:()=>[H('back',{g:1.05*behind(),w:0,gap:.03,far:16})],
 /* ten legs, in the time he takes to come down */die:[H('legs',{g:1,far:26,vary:0})],fall:[H('fall',{g:1,...far})],mouth:[H('goes',{g:1.3,r:.85,wait:.8,far:60}),H('rests',{g:1.2,r:.7,wait:1.2,far:40})]};
export class OwnHermitSound extends GreatSound{
 constructor(ear){super(ear,LIST,SAYS);this.still_=-9;this.here=null;this.goes=0;this.piece=null}
 // does water stand where this happens
 deep([x,z]=this.here||[this.m?.f.x,this.m?.f.z]){return x!==undefined&&(this.m?.H?.depth?.(x,z)??0)>.04}
 cue(n,o={}){if(this.still_>this.T&&!/^(splits|hit|horn)$/.test(n))return;const f=this.m?.f;
  /* his rules say that he sets the stone down as the heave ends; the stone itself says it, where it stands, when it touches. That one is heard */if(n==='sets'&&f?.move==='heave'&&o.x===f.x&&o.z===f.z)return;
  this.here=o.x===undefined?null:[o.x,o.z];if(n==='splits'){for(const s of [...this.own])this.hush(s,.02);this.piece=null;this.goes=0}super.cue(n,o);if(n==='splits')this.still_=this.T+.55;if(n==='hit')this.met(o.x===undefined?o.at??null:[o.x,o.z],{},.35,.8,'flesh')}
 // v: how fast the stone goes over the ground. It is called only while it moves (v over .18), so that it has stopped is seen in bubbles() below
 drags(v,x,z,dt){const T=this.T;if(!this.c||this.still_>T)return;if(!this.goes||T-this.last_>.25){this.goes=T;this.next=.55;this.say('hm-first',{at:[x,z],g:.45+.12*Math.min(3,v),gap:2.2,most:1,far:24,must:true})}this.last_=T;this.lies=[x,z];
  if((this.next-=dt)>0)return;const slab=!this.deep([x,z])&&!!this.m?.H?.slab?.(x,z),s=this.piece=this.say(slab?'hm-drag':'hm-wet',{at:[x,z],g:.5+.14*Math.min(4,v),r:.94+.025*Math.min(4,v),gap:.2,most:3,far:24,vary:.03,must:true});/* the next one comes in while this one goes out */this.next=(s?s.buffer.duration/s.playbackRate.value:.9)-.24}
 bubbles(){/* wanted still: fine froth at his mouth. Called every frame while he lives: here it is seen that the stone has stopped */if(this.goes&&this.T-this.last_>.12){if(this.T-this.goes>.9)this.say('hm-rests',{at:this.lies,g:.9,gap:1,most:1,far:22});if(this.piece&&this.own.has(this.piece))this.hush(this.piece,.07);this.piece=null;this.goes=0}}
 BEDS(){return null}
}
export const HermitSound=held('hermit')?Borrowed:OwnHermitSound;
