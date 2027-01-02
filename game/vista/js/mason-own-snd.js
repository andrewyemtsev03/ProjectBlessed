// THE MASON WITH RECORDINGS OF HIS OWN (snd/fight/shore/ms-*, cut by tools/vista/sound/green/lostfolk.py from what the listener picked). He hears the same words as mason-snd.js, so one line in fight-mason.js switches it on:
//     import {MasonSound} from './mason-own-snd.js'      in the place of      './mason-snd.js'
// HELD until she has passed it ('mason', unheard.js): so long this is mason-snd.js itself.
//   Each blow is a maul on rock with its own chips behind it. Ordinary work never brings a wall down: only the third blow and the guardian that breaks have the large material in them.
//   STILL BORROWED: the air of the maul, his breath, his bare feet, his knees, a blade in him, his fall. THE LASHING (ms-shaft) is a few quiet fibres: no convincing recording of it has been found.
import {held} from './unheard.js';import {GreatSound} from './great-snd.js';import {SAYS as WAS,MasonSound as Borrowed} from './mason-snd.js';
export const LIST={'ms-work':5,'ms-ground':4,'ms-third':3,'ms-crack':3,'ms-carve':3,'ms-break':2,'ms-drag':6,'ms-stuck':3,'ms-shaft':4,'club-air':3,'club-breath':2,'club-thud':3,'tyrant-flesh':5,'tyrant-fall':1,'runner-body':3};
const MORE={ms_step:['court/step_slab_',12]},far={far:34};
export const SAYS={...WAS,
 works:[['ms-work',{w:0,g:1.15,gap:.2,far:38}]],draws:[['ms-drag',{g:.35,r:.9,far:14}]],
 lifts:[['ms-drag',{g:.45,r:1.1,far:16,gap:.2}],['ms-shaft',{g:1.1,far:18,wait:.12,gap:.2}]],shifts:[['ms-shaft',{g:1.2,r:.9,far:20}],['club-breath',{g:.8,r:.8,far:16}]],
 lands:(k,Q)=>Q.m?.f.move==='three'?[['ms-third',{w:0,g:1.3,far:40,gap:0}]]:[['ms-ground',{w:0,g:1.2,gap:0,...far}]],
 sweep:[['club-air',{g:1.5,r:.40,far:32,gap:0}],['ms-drag',{g:1,r:1.05,far:24,wind:1}]],
 cracks:[['ms-crack',{w:0,g:1.3,gap:0,...far}]],carves:[['ms-carve',{w:0,g:1.1,wait:.03,gap:0,far:32}]],
 /* it splits; its two halves come down one after the other */breaks:[['ms-break',{w:0,g:1.4,gap:0,far:44}],['ms-ground',{w:0,g:1,r:.68,gap:0,wait:.85,far:28}],['ms-ground',{w:0,g:.8,r:.76,gap:0,wait:1.02,far:28}]],
 tugs:[['ms-stuck',{g:.9,far:20,gap:.1}],['ms-shaft',{g:1.5,r:.85,far:20,gap:.1}]],tugs2:[['ms-stuck',{g:1,r:.9,far:20,gap:.1}],['club-breath',{g:.8,r:.85,far:16}]],frees:[['ms-drag',{g:.9,r:1.1,far:18,gap:.1}]],
 maul_down:[['ms-ground',{w:0,g:.55,r:1.08,far:24}]]};
export class OwnMasonSound extends GreatSound{
 constructor(ear){super(ear,LIST,SAYS);for(const [k,[f,n]] of Object.entries(MORE)){this.list[k]=n;for(let i=0;i<n;i++)fetch(new URL(`../snd/${f}${String(i+1).padStart(2,'0')}.mp3`,import.meta.url)).then(r=>r.ok?r.arrayBuffer():null).then(b=>{if(b)this.raw[k+i]=b}).catch(()=>{})}}
 cue(n,o={}){super.cue(n,o);if(n==='hit')this.met(o.x===undefined?o.at??null:[o.x,o.z],{},.35,.8,'hide')}
 // the maul behind him over the stone: pieces of .75 s that run into each other, never the same one twice running, and louder the faster it goes
 drags(v,x,z,dt){if(v>.3&&(this.next=(this.next??0)-dt)<=0){this.next=.46;this.say('ms-drag',{at:[x,z],g:.24+.14*Math.min(3,v),r:.9+.04*Math.min(3,v),gap:.3,most:3,far:16,vary:.06})}}
 BEDS(){return null}
}
export const MasonSound=held('mason')?Borrowed:OwnMasonSound;
