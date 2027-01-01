// How the Club-tail sounds (id clubtail, files snd/fight/shore/club-*): nine metres of horn, slow, broad and deep. Words and rules of loudness: great-snd.js.
// What its body says (MARKS, clubtail-clips.js) and what its rules say at the same moment is one sound: thud and beats, bury and lands, body_down and fall. Whichever comes first is heard.
import {GreatSound,behind} from './great-snd.js';import {HORN,bladed} from './blade-snd.js';
export const LIST={'club-step':4,'club-thud':3,'club-furrow':2,'club-bury':2,'club-tug':2,'club-torn':2,'club-scrape':3,'club-inhale':2,'club-breath':2,'club-side':2,'club-belly':1,'club-haunch':2,'club-fall':1,'club-chin':1,'club-roll':1,'club-air':3,'club-plates':3,'club-horn':4,'club-flesh':5,'club-crack':1,'club-crash':2,'club-groan':7,'club-grunt':8,'club-heave':5,'club-pain':6,'club-dazed':3,'club-die':7,'club-chew':3,'runner-body':3/* it has struck him, and he falls in sand */};
const foot=[['club-step',{foot:1,far:12}]],thud=[['club-thud',{far:26}]],bury=[['club-bury',{far:28}]],fall=[['club-fall',{far:30}]],plates=(g=1,o)=>['club-plates',{g,...o}],grunt=o=>['club-grunt',{voice:1,...o}],heave=o=>['club-heave',{voice:1,...o}];
export const SAYS={
 // the body
 foot_down:foot,step:foot,thud,beats:thud,furrow:[['club-furrow',{wind:1,far:22}]],bury,lands:bury,tug:[['club-tug'],grunt({g:.7,r:.92})],torn:[['club-torn',{far:22}],grunt({wait:.04})],scrape:[['club-scrape',{wind:1,gap:.12,far:22}]],
 breath:(k,S)=>S.m?.f.state==='wind'||k>=.9?[['club-inhale',{voice:0,wind:1}]]:[['club-breath',{voice:0}]],
 side_down:[['club-side',{far:26}]],belly_down:[['club-belly',{far:22}]],haunch_down:[['club-haunch',{far:22}]],body_down:fall,fall,chin_down:[['club-chin']],roll:[['club-roll']],
 // its blows: what tells of them, and them
 sweep_wind:[plates(.7,{wind:1})],sweep:[['club-air',{far:22}],grunt()],
 hammer_wind:[plates(1,{wind:1,wait:.1}),['club-groan',{voice:0,g:.6,r:1.12,at:.12,wind:1}]],hammer:[heave()],
 circle_wind:[plates(1,{wind:1}),['club-groan',{voice:0,g:.45,r:1.3,wind:1}]],circle:[heave({r:.95}),['club-air',{g:1.1,r:.85,far:24}],['club-air',{g:.9,r:.9,wait:.3,gap:0,far:24}]],
 shove_wind:[plates(.8,{wind:1,wait:.15})],shove:[grunt({r:.9}),['club-scrape',{g:1.2,r:.8,far:22,gap:.1/* its feet have scraped just before, and this is the blow */}]],
 drop_wind:[plates(1,{wind:1}),['club-groan',{voice:0,g:.5,r:1.2,at:.2,wind:1}]],drop:[grunt({r:.88})],hunker_wind:[plates(1.2)],
 // what is done to it
 hit:(k,S)=>[['club-flesh',{gap:.03,g:(.8+.2*k)*behind()}],...S.aches(k,'club-pain')],horn:()=>[['club-horn',{gap:.03,g:bladed()?.6:1}]],hits:[['runner-body',{g:.7}]],
 crash:[['club-crash',{far:30}]],half:[['club-crack',{far:30}],['club-pain',{voice:2,wait:.08}]],sags:[['club-pain',{voice:2,r:.9}]],'s:dazed':[['club-dazed',{voice:2,wait:.45}]],'s:stagger':[['club-dazed',{voice:2,r:1.08}]],die:[['club-die',{voice:4,far:26}]],
 // it warns; it has had enough; it lets him go
 ':warns':[['club-groan',{voice:1,far:28}]],':wake':[['club-groan',{voice:2,r:1.12,far:26}]],'s:home':[['club-breath',{voice:0}]]};
export class ClubtailSound extends GreatSound{
 constructor(ear){super(ear,{...LIST,...HORN},SAYS)}
 cue(n,o={}){super.cue(n,o);/* and the weapon's own sound: on horn it is the greater part */if(n==='hit'||n==='horn')this.met(o.x===undefined?o.at??null:[o.x,o.z],{},n==='horn'?.6:.35,n==='horn'?.8:.9,n==='horn'?'horn':'hide')}
 BEDS({f}){const S=f.state;return S==='sleep'?[[['club-chew',{}],['club-chew',{}],['club-chew',{}],['club-breath',{g:.6}]],[.3,1.8]]:['hunt','home','rest','sag'].includes(S)?[[['club-breath',{g:.8}]],[1.2,3.5]]:null}
}
export {ClubtailSound as Sound};
