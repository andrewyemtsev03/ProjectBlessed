// THE NIGHT HUNTER WITH RECORDINGS OF HIS OWN (snd/fight/shore/nh-*, cut by tools/vista/sound/green/lostfolk.py from what the listener picked). He hears the same words as hunter-snd.js, so one line in fight-hunter.js switches it on:
//     import {HunterSound} from './hunter-own-snd.js'      in the place of      './hunter-snd.js'
// HELD until she has passed it ('night-hunter', unheard.js): so long this is hunter-snd.js itself.
//   THE ONLY WARNING BEFORE HE IS SEEN is one leaf over another (nh-leaf), close and by itself: nothing else of his begins with it. THE WARNING OF THE THROW is a whole fern that is turned (nh-turn).
//   STILL BORROWED: his hand on the shaft, his bare feet, his one breath, a blade in him, his fall.
import {held} from './unheard.js';import {GreatSound} from './great-snd.js';import {SAYS as WAS,HunterSound as Borrowed} from './hunter-snd.js';
export const LIST={'nh-leaf':6,'nh-near':1,'nh-turn':3,'nh-move':11,'nh-cut':3,'nh-chaff':3,'nh-throw':4,'nh-thrust':4,'nh-stick':3,'nh-pluck':3,'club-scrape':3,'club-breath':2,'tyrant-flesh':5,'tyrant-fall':1,'runner-body':3};
const MORE={hu_step:['court/step_slab_',12],hu_creak:['ringers/rope_creak_',12]},leaf=(g,o={})=>['nh-leaf',{g,far:16,gap:.08,most:3,w:.02,...o}];
export const SAYS={...WAS,
 's:wake':[leaf(1),leaf(.85,{wait:.65})],
 spear_wind:[['nh-turn',{g:1.05,far:22,wind:1,gap:0}],['hu_creak',{g:.7,r:1.5,far:16,wait:.55,wind:1}]],throws:[['nh-throw',{g:1.15,far:26,gap:0}]],sticks:[['nh-stick',{w:0,g:1.05,far:24,gap:0}]],plucks:[['nh-pluck',{g:.7,far:16}]],
 three:[['nh-thrust',{g:1.1,far:18,gap:0}]],change_wind:[leaf(.9)],
 scatters:[['nh-chaff',{g:.9,far:20,gap:0}],['nh-move',{g:.6,far:18,gap:0}]],hides:[['nh-move',{g:.45,far:18}],leaf(.8,{wait:.25}),['nh-near',{g:.5,far:14,wait:.8}]],leaves:[['nh-move',{g:.45,far:16}]],
 leaf:[['nh-move',{g:.5,r:1.1,far:16,gap:.04}]],fells:[['nh-cut',{g:1.05,far:22,gap:0}],['nh-chaff',{g:.6,far:20,wait:.15,gap:0}]]};
export class OwnHunterSound extends GreatSound{
 constructor(ear){super(ear,LIST,SAYS);for(const [k,[f,n]] of Object.entries(MORE)){this.list[k]=n;for(let i=0;i<n;i++)fetch(new URL(`../snd/${f}${String(i+1).padStart(2,'0')}.mp3`,import.meta.url)).then(r=>r.ok?r.arrayBuffer():null).then(b=>{if(b)this.raw[k+i]=b}).catch(()=>{})}}
 cue(n,o={}){super.cue(n,o);if(n==='hit')this.met(o.x===undefined?o.at??null:[o.x,o.z],{},.35,.95,'hide')}
 BEDS(){return null}
}
export const HunterSound=held('night-hunter')?Borrowed:OwnHunterSound;
