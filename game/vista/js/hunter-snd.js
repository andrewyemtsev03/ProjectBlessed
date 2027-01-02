// How the Night Hunter sounds (id: nighthunter): almost not at all. A leaf drawn over a leaf, the shaft that leaves his hand, a blade in earth. Nobody here has a voice. Never musical. EVERY RECORDING IN HERE IS BORROWED, until the sound engineer has real ones; what is wanted stands beside each line. Words and rules of loudness: great-snd.js
import {GreatSound,behind} from './great-snd.js';
export const LIST={
 'surf-hiss':2,        // wanted: THE ONLY WARNING BEFORE HE IS SEEN: hunter-leaf 6: one dry fern frond drawn slowly over another, .5 s, close, nothing else; and hunter-turn 4: a whole fern turned the wrong way, 1 s, a breath of leaves that grows (THE WARNING OF THE THROW)
 'club-air':3,         // wanted: hunter-throw 4: a thin shaft leaves a hand, short and hard, then air that goes by; hunter-thrust 4: the same shaft pushed out and held, .15 s
 'club-thud':3,        // wanted: hunter-sticks 4: a stone blade goes a hand deep into soft earth and leaf, and the shaft trembles after it, no ring, .5 s
 'club-scrape':3,      // wanted: hunter-plucks 3: it is pulled out of earth, a root tears; hunter-shaft 3: the hand slides far back on the shaft (THE WARNING OF THE THRUSTS)
 'surf-part':5,        // wanted: hunter-chaff 3: two hands of dry litter thrown up, and it comes down again over 1.5 s; hunter-through 4: a man goes quickly through a fern; hunter-fells 4: a blade through twenty wet stalks, and they fall over each other
 'club-breath':2,      // wanted: hunter-breath 3: one breath behind wood, cut off, when he is thrown out of his fern. The only one he makes
 'tyrant-flesh':5,'tyrant-fall':1,'runner-body':3}; // wanted: hunter-hit 5: a blade through leaves into a thin man; hunter-falls 1: he goes down on leaf litter, the shaft after him
const MORE={hu_step:['court/step_slab_',12]/* wanted: hunter-step 8: a bare foot in wet litter, running low */,hu_creak:['ringers/rope_creak_',12]/* wanted: with hunter-shaft: his grip closes */};
const leaf=(g,r,o={})=>['surf-hiss',{g,r,far:16,gap:.08,most:3,...o}];
export const SAYS={
 's:wake':[leaf(.55,1.9),leaf(.5,1.6,{wait:.65})],
 spear_wind:[leaf(.95,1.35,{far:22,wind:1,gap:0}),['hu_creak',{g:.7,r:1.5,far:16,wait:.55,wind:1}]],throws:[['club-air',{g:1.1,r:1.55,far:26,gap:0}]],sticks:[['club-thud',{w:0,g:1.0,r:1.0,far:24,gap:0}],['hu_creak',{g:.5,r:1.9,far:14,wait:.04}]],plucks:[['club-scrape',{g:.5,r:1.5,far:16}]],
 three_wind:[['club-scrape',{g:.55,r:1.7,far:16,wind:1,gap:0}],['hu_creak',{g:.6,r:1.3,far:14,gap:0}]],three:[['club-air',{g:.95,r:1.8,far:18,gap:0}]],
 change_wind:[leaf(.5,1.8)],scatters:[['surf-part',{g:.55,r:1.7,far:20,gap:0}],leaf(.6,1.2,{wait:.25})],hides:[['surf-part',{g:.30,r:1.5,far:18}],leaf(.5,1.7,{wait:.2}),leaf(.35,1.9,{wait:.9})],leaves:[['surf-part',{g:.30,r:1.7,far:16}]],
 leaf:[['surf-part',{g:.45,r:1.9,far:16,gap:.04}]],fells:[['surf-part',{g:.8,r:1.25,far:22,gap:0}],leaf(.8,1.0,{wait:.12})],
 's:stagger':[['club-breath',{g:.7,r:1.15,far:16}]],fall:[['tyrant-fall',{g:.45,r:1.5,far:22}]],step:[['hu_step',{foot:1,g:.34,r:.62,far:9}]],hit:k=>[['tyrant-flesh',{gap:.03,far:14,r:1.25,g:(.6+.2*k)*behind()}]],hits:[['runner-body',{g:.9}]]};
export class HunterSound extends GreatSound{
 constructor(ear){super(ear,LIST,SAYS);for(const [k,[f,n]] of Object.entries(MORE)){this.list[k]=n;for(let i=0;i<n;i++)fetch(new URL(`../snd/${f}${String(i+1).padStart(2,'0')}.mp3`,import.meta.url)).then(r=>r.ok?r.arrayBuffer():null).then(b=>{if(b)this.raw[k+i]=b}).catch(()=>{})}}
 cue(n,o={}){super.cue(n,o);if(n==='hit')this.met(o.x===undefined?o.at??null:[o.x,o.z],{},.35,.95,'hide')}
 BEDS(){return null}
}
