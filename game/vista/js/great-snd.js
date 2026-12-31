// WHAT THE TWO GREAT ONES OF THE LOST SHORE HAVE IN COMMON WHEN THEY MAKE A SOUND: clubtail-snd.js, tyrant-snd.js. How to attach them, and every file by name: design/shore/SOUNDS.md. Recordings: snd/fight/shore/, made by tools/vista/shore-snd/
//   cue(word,{x,z,k})   what the fight says (fight-great.js: move, move_wind, step, hit, horn, lands, crash, fall ..) and what the body says at the moment of its clip (MARKS). k or v: how hard, 0..1
//   hear(word,{x,z,v})  the same, for a body that is not in a fight      told(what,data,rules)   everything its rules tell; a state is the word `s:name`, all else `:what`
//   beds(rules,dt)      once a step, if the fight wants it to breathe, chew and growl between its blows (great.mjs of the tools shows it). Without it only that is missing
// ONE THROAT. voice: 0 breath, 1 effort, 2 pain, dazed, 3 the roar and the breath before it, 4 death. A greater one silences a lesser, never the other way round.
// UNDER THE LIMITER: a foot, a voice, and a foot under a voice stay below -6 dB, where the desk begins to press (fight-snd.js: join). The files are made for it (their highest points: SOUNDS.md), and while it gives voice its feet step back (UNDER).
import {ShoreSound,cl} from './shore-snd.js';import {FLESH,HIDE,OUT,bladed} from './blade-snd.js';/* what a blade does in him stands in front, his own body behind it */export const behind=()=>bladed()?.6:1;
const UNDER=[.35,.15,.1,.1,.1],CRY=.9;
export class GreatSound extends ShoreSound{
 // SAYS {word: [[sound,{g,r,far,voice,wait (s) or at (part of the wind-up),made (s: played as long as the wind-up is),wind (falls silent when the blow is off)}],..] or (k,this) => such a list}
 constructor(ear,LIST,SAYS){super(ear,LIST,14,{...HIDE,'torch-flesh':FLESH['torch-flesh'],...OUT});this.SAYS=SAYS;this.winds=new Set();this.feet=new Set();this.mouth=null;this.sore=-9}
 get speaks_(){return this.mouth&&this.own.has(this.mouth.s)?this.mouth:null}
 hear(n,e={}){this.cue(n,{...e,k:e.v??e.k})}
 cue(n,{x,z,at,k=1}={}){let L=this.SAYS[n];if(!L||!this.c)return;k=cl(k);if(typeof L==='function')L=L(k,this);const p=x===undefined?at??null:[x,z],T=this.m?.T||0;
  for(const [snd,o={}] of L||[]){const {voice,at:q,made,wind,foot,g=1,wait=0,...rest}=o,a={at:p,far:18,w:.05/* open beach: hardly anything answers */,gap:.3,must:true,vary:.03,...rest,g:g*(.35+.65*k),wait:wait+(q||0)*T};if(made&&T>0)a.r=(a.r||1)*cl(made/T,.75,1.4);
   const s=voice!==undefined?this.sings(snd,voice,a):foot?this.steps(snd,a):this.say(snd,a);if(s&&wind)this.winds.add(s)}}
 sings(n,p,a){const m=this.speaks_;if(m&&(m.p>p||m.p===p&&(p===0||this.T-m.t<.3)))return null;const s=this.say(n,{...a,g:a.g*CRY,gap:0});if(!s)return null;if(m)this.hush(m.s,.025);this.mouth={s,p,t:this.T};for(const f of this.feet)if(this.own.has(f)){f.vol.setTargetAtTime(f.vol.value*UNDER[p],this.T,.008)}else this.feet.delete(f);return s}
 steps(n,a){const m=this.speaks_,s=this.say(n,{...a,gap:.06,most:4,g:a.g*(m?UNDER[m.p]:1)});if(s)this.feet.add(s);return s}
 // the throat changes hands in one short time, whoever asks for it (fight-great.js: a breath gives way to a tell)
 hush(s,t){super.hush(s,s&&s===this.mouth?.s?Math.min(t??.025,.025):t)}
 // the blow it warned of will not come
 off(){for(const s of this.winds)if(this.own.has(s))this.hush(s,.04);this.winds.clear()}
 told(k,d={},m){if(m)this.m=m;const f=this.m?.f,o=f?{x:f.x,z:f.z}:{};if(k==='state'){if(d.s==='wind')this.winds.clear();else if(d.s!=='strike'&&d.s!=='rest')this.off();this.cue('s:'+d.s,o)}else this.cue(':'+k,o)}
 // not every blow is answered: a hard one soon, the others now and then
 aches(k,n){if(this.T-this.sore<(k>=1?1:2.6))return[];this.sore=this.T;return[[n,{voice:2,wait:.03}]]}
 drop(){super.drop();this.mouth=null;this.winds?.clear();this.feet?.clear()}
 // BEDS: {state: [[sound,options],..]}, one of them every now and then: [from,to] seconds of quiet between
 beds(m,dt){if(m)this.m=m;const f=this.m?.f;if(!this.c||!f||!(dt>0)||(this.rest-=dt)>0)return;const B=this.BEDS?.(this.m);if(!B||f.dead||this.speaks_){this.rest=.3;return}const [L,[lo,hi]]=B,[n,o]=L[Math.random()*L.length|0],s=this.sings(n,0,{at:[f.x,f.z],far:13,w:.04,vary:.05,g:1,...o});this.rest=(s?s.buffer.duration/s.playbackRate.value:.5)+lo+(hi-lo)*Math.random()}
}
