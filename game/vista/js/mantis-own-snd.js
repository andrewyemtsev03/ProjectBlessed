// THE GREEN MANTIS WITH RECORDINGS OF HER OWN (snd/fight/shore/mt-*, cut by tools/vista/sound/green/lostfolk.py from what the listener picked). She hears the same words as mantis-snd.js, so one line in fight-mantis.js switches it on:
//     import {MantisSound} from './mantis-own-snd.js'      in the place of      './mantis-snd.js'
// HELD until she has passed it ('mantis', unheard.js): so long this is mantis-snd.js itself.
//   The rustle goes on as long as she sways. THE WARNING OF THE CUT IS THAT IT STOPS: with the first moment of any wind-up the last rustle is out within a fiftieth of a second, and in the silence one joint locks, once. THE WARNING OF THE LEAF FALL is single leaves, each sooner than the last, 1.2 s, and then none.
//   STILL BORROWED: the air of her cut, the blow on a man.
import {held} from './unheard.js';import {GreatSound,behind} from './great-snd.js';import {SAYS as WAS,MantisSound as Borrowed} from './mantis-snd.js';
export const LIST={'mt-reeds':6,'mt-click':6,'mt-arm':3,'mt-hit':5,'mt-beat':4,'mt-step':8,'mt-land':3,'mt-stamp':2,'mt-falls':2,'club-air':3,'club-thud':3};
const leaf=(g,r,o={})=>['mt-reeds',{g,r,far:13,gap:.1,most:3,...o}],click=(g,r=1,o={})=>['mt-click',{g,r,far:18,gap:0,w:0,...o}];
export const SAYS={...WAS,
 's:wake':[leaf(.6,1),click(.9,1,{wait:.35}),click(.7,1.06,{wait:.72})],
 cut_wind:[click(1.3,1,{wait:.14,wind:1})],single_wind:[click(1.3,1.04,{wait:.10,wind:1})],cut2_wind:[click(.8,1.08,{wind:1})],
 /* 1.2 s are made for 1.2 s */leaf_wind:[['mt-beat',{g:1,far:24,gap:0,made:1.2,wind:1}]],lands:[['mt-land',{w:0,g:1.05,far:26,gap:0}]],
 kick_wind:[['mt-step',{g:.7,r:.85,far:16,gap:0}],click(1.0,.95,{wait:.2,wind:1})],kick:[['mt-stamp',{w:0,g:.8,far:22,gap:0}]],arm:[['mt-arm',{w:0,g:1,far:22,gap:0}]],arm_lies:[['mt-falls',{g:.8,far:18,gap:0}]],
 's:stagger':[leaf(1,1)],step:[['mt-step',{foot:1,g:.26,far:9}]],fall:[['mt-land',{w:0,g:.85,r:.88,far:24}],leaf(1,.9)],die:[leaf(1,.9)],hit:k=>[['mt-hit',{gap:.03,far:14,g:(.55+.2*k)*behind()}]]};
export class OwnMantisSound extends GreatSound{
 constructor(ear){super(ear,LIST,SAYS)}
 cue(n,o={}){if(n==='s:wind'&&this.mouth)this.hush(this.mouth.s,.005);super.cue(n,o);if(n==='hit')this.met(o.x===undefined?o.at??null:[o.x,o.z],{},.3,1.2,'hide')}
 // the rustle: as long as she sways
 BEDS(m){return/^(sleep|hunt|home)$/.test(m.f.state)?[[['mt-reeds',{g:.42,r:.96,far:10}],['mt-reeds',{g:.34,r:1.06,far:10}]],[.12,.5]]:null}
}
export const MantisSound=held('mantis')?Borrowed:OwnMantisSound;
