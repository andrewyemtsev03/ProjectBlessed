// How the Mason sounds (id: mason): a maul on rock, heavy and short, always in the same slow step; breath; grit. Nobody here has a voice, and nothing rings: the stone is dull, and the guardian that breaks only breaks. Never musical. EVERY RECORDING IN HERE IS BORROWED, until the sound engineer has real ones; what is wanted stands beside each line. Words and rules of loudness: great-snd.js
import {GreatSound,behind} from './great-snd.js';
export const LIST={
 'tyrant-stamp':2,     // wanted: THE WARNING OF THE PLACE, heard before he is seen: mason-work 5: a stone maul of a hundredweight on a fixed rock, one blow, short, dull, the rock answers low, no ring; and mason-ground 4: the same maul on the floor, grit jumps
 'tyrant-crash':2,     // wanted: mason-third 3: the third blow, all of him behind it, the floor breaks and the pieces run outward
 'tyrant-slam':2,      // wanted: mason-breaks 3: a stone head as large as a man splits down the middle, a breath of nothing, then two halves fall on a stone floor, one after the other
 'club-crack':1,       // wanted: mason-splits 6: a flake as large as a door comes off a block, sharp and dry; mason-chips 4: a fan of stone chips flies over a stone floor and is still, .5 s
 'club-scrape':3,      // wanted: mason-drag, a loop, and 3 starts and stops: a block of stone dragged by its shaft over a stone floor behind a slow man; mason-stuck 3: he tears at the maul and it sits fast
 'club-air':3,         // wanted: THE WARNING OF A BLOW: mason-lift 4: the maul leaves the ground, grit falls from it, the shaft creaks, .8 s; and mason-swing 4: it comes down, short and low; mason-sweep 2: all the way round him, .3 s
 'club-breath':2,      // wanted: mason-breath 6: one deep breath behind a wooden mask as he lifts, and one pressed out as he strikes. No voice in it
 'club-thud':3,        // wanted: mason-step 6: the bare foot of a very heavy man on stone, grit under it; mason-knees 2: both his knees on stone
 'tyrant-flesh':5,'tyrant-fall':1,'runner-body':3}; // wanted: mason-hit 5: a blade into leaf, shell and body; mason-falls 1: his knees, a pause, the shaft slides on stone, then all of him; and 1 of the maul that falls beside him
const MORE={ms_step:['court/step_slab_',12]/* stands in for mason-step */,ms_creak:['ringers/rope_creak_',12]/* wanted: mason-shaft 4: the lashing of the maul works under load */};const far={far:34};
export const SAYS={
 works:[['tyrant-stamp',{w:0,g:1.15,r:1.12,gap:.2,far:38}],['club-crack',{w:0,g:.45,r:.9,gap:.2,far:24}]],draws:[['club-scrape',{g:.35,r:.9,far:14}]],
 lifts:[['club-scrape',{g:.45,r:1.2,far:16,gap:.2}],['ms_creak',{g:1.1,r:.6,far:18,wait:.1,gap:.2}]],plants:[['ms_step',{g:.9,r:.66,far:16}]],breathes:[['club-breath',{g:.9,r:.72,far:18}]],swings:[['club-air',{g:1.4,r:.52,far:28,gap:0}]],shifts:[['ms_creak',{g:1.3,r:.72,far:20}],['club-breath',{g:.8,r:.8,far:16}]],
 lands:(k,Q)=>Q.m?.f.move==='three'?[['tyrant-crash',{w:0,g:1.3,r:.9,far:40,gap:0}],['tyrant-stamp',{w:0,g:1.3,r:.7,...far}]]:[['tyrant-stamp',{w:0,g:1.25,r:.92,gap:0,...far}],['club-crack',{w:0,g:.5,r:.7,far:24,gap:0}]],
 sweep:[['club-air',{g:1.5,r:.40,far:32,gap:0}],['club-scrape',{g:1,r:1.0,far:24,wind:1}]],
 cracks:[['tyrant-stamp',{w:0,g:1.1,r:1.2,gap:0,...far}],['club-crack',{w:0,g:1.5,r:1.0,gap:0,...far}]],carves:[['club-crack',{w:0,g:1.2,r:.72,wait:.03,gap:0,far:32}],['club-thud',{w:0,g:.8,r:1.2,wait:.3,gap:0,far:20}]],
 breaks:[['tyrant-slam',{w:0,g:1.4,r:.9,gap:0,far:44}],['club-crack',{w:0,g:1.6,r:.6,gap:0,far:40}],['club-thud',{w:0,g:1.3,r:.6,gap:0,wait:.85,far:28}],['club-thud',{w:0,g:1.1,r:.68,gap:0,wait:1.0,far:28}]],
 tugs:[['club-scrape',{g:.9,r:.7,far:20,gap:.1}],['ms_creak',{g:1.5,r:.55,far:20,gap:.1}]],tugs2:[['club-scrape',{g:1,r:.62,far:20,gap:.1}],['club-breath',{g:.8,r:.85,far:16}]],frees:[['club-scrape',{g:.9,r:1.1,far:18,gap:.1}]],
 knees:[['club-thud',{w:0,g:1.4,r:.58,far:28}],['tyrant-fall',{g:.5,r:1.3,far:24}]],maul_down:[['tyrant-stamp',{w:0,g:.7,r:1.15,far:24}]],fall:[['tyrant-fall',{g:1,r:1.05,far:32}]],
 step:[['ms_step',{foot:1,g:1,r:.68,far:14}]],breath:k=>k>.45?[['club-breath',{g:.3,r:.8,far:10,gap:.6,most:1}]]:[],hit:k=>[['tyrant-flesh',{gap:.03,far:16,r:1.12,g:(.7+.2*k)*behind()}]],hits:[['runner-body',{g:.9}]]};
export class MasonSound extends GreatSound{
 constructor(ear){super(ear,LIST,SAYS);for(const [k,[f,n]] of Object.entries(MORE)){this.list[k]=n;for(let i=0;i<n;i++)fetch(new URL(`../snd/${f}${String(i+1).padStart(2,'0')}.mp3`,import.meta.url)).then(r=>r.ok?r.arrayBuffer():null).then(b=>{if(b)this.raw[k+i]=b}).catch(()=>{})}}
 cue(n,o={}){super.cue(n,o);if(n==='hit')this.met(o.x===undefined?o.at??null:[o.x,o.z],{},.35,.8,'hide')}
 // the maul behind him over the stone: short pieces one into the other, until there is a loop
 drags(v,x,z,dt){if(v>.3&&(this.next=(this.next??0)-dt)<=0){this.next=.3;this.say('club-scrape',{at:[x,z],g:.22+.14*Math.min(3,v),r:.86+.04*Math.min(3,v),gap:.2,most:2,far:16,vary:.07})}}
 BEDS(){return null}
}
