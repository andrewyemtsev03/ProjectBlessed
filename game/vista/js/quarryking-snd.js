// How the Quarry King sounds (id: quarryking). A great chest that works like a bellows, a cough, a block over stone, the air a rope cuts, and one roar in the whole fight: when the rope breaks. Never musical: the rope hums as wind hums in a stay, no note. EVERY RECORDING IN HERE IS BORROWED until the sound engineer has real ones; what is wanted stands beside each line. Words and rules of loudness: great-snd.js
import {GreatSound,behind} from './great-snd.js';
export const LIST={
 'tyrant-breath':5,    // wanted king-breath 8: a great ape's breath like a bellows, in and out, heavy and slow; 4 of them fast, after a blow
 'tyrant-sleep':2,     // wanted king-sleep 2: the same, sitting at rest
 'tyrant-grunt':5,     // wanted king-cough 6: a short hard cough out of the chest, his warning
 'tyrant-inhale':3,    // wanted king-inhale 2: the breath before the roar
 'tyrant-roar':5,      // wanted king-roar 1: ONE roar, 1.9 s, when the rope breaks
 'tyrant-pain':6,'tyrant-dazed':3,'tyrant-stagger':4,'tyrant-die':5, // wanted king-pain 5, king-dazed 2, king-die 1: throat of an ape, no lizard
 'tyrant-step':4,      // wanted king-foot 5, king-knuckle 6: a bare heavy foot, and knuckles put down on stone
 'tyrant-stamp':2,     // wanted king-fists 3: two fists on a slab at once
 'tyrant-slam':2,      // wanted king-block-down 3: a ton of stone into paving, the slab cracks
 'tyrant-crash':2,     // wanted king-guardian 2: a heavy body against a standing stone
 'tyrant-fall':1,'tyrant-flesh':5,
 'club-air':3,         // wanted king-rope-air, a loop: the hum of a thick rope with a block on it, its loudness follows the speed
 'club-scrape':3,      // wanted king-block-drag, a loop: a dressed block over stone, a dull low grinding, and 3 short pieces as it starts
 'club-thud':3,        // wanted king-block-touch 4: the block set down; king-chest 3: two blows of a fist on his own chest
 'club-crack':1,       // wanted king-slab 3: a slab torn out of its bed; king-slab-burst 3: it bursts
 'runner-body':3};
const MORE={king_creak:['ringers/rope_creak_',12]/* wanted king-rope-tight 6: a thick rope jumps tight and creaks */,king_snap:['court/cloth_snap_',8]/* wanted king-fray 4: strands that go one by one; king-part 2: the rope breaks */};
const B=(n,o)=>['tyrant-'+n,o],far={far:30};
export const SAYS={
 step:[B('step',{foot:1,far:16,r:1.15,g:.9})],knuckle:[B('step',{foot:1,far:14,r:1.55,g:.5})],fall:[B('fall',{far:32,r:1.15})],
 breath:[B('breath',{voice:0,r:1.28,far:16})],cough:[B('grunt',{voice:1,r:1.32,far:24})],
 tight:[['king_creak',{g:2.2,r:.62,far:24}]],lifts:[['club-scrape',{g:1.0,r:.62,far:22}],['king_creak',{g:1.2,r:.75,far:18}]],touches:[['club-thud',{g:1.5,r:.55,far:24}],['club-scrape',{g:.9,r:.66,far:20}]],
 tug:[['king_creak',{g:1.8,r:.70,far:20}],B('grunt',{voice:1,r:1.45,g:.7})],tug2:[['king_creak',{g:2.0,r:.62,far:20}],B('grunt',{voice:1,r:1.38,g:.8})],frees:[['club-scrape',{g:1.3,r:.58,far:24}],['club-crack',{g:.7,r:.9}]],
 chest:[['club-thud',{g:1.5,r:.80,far:22}],['club-thud',{g:1.3,r:.72,far:22,wait:.13,gap:0}]],pound:[['club-thud',{g:1.4,r:.66,far:22}]],pound2:[['club-thud',{g:1.5,r:.60,far:22}]],
 grips:[['club-scrape',{g:.6,r:.9}]],strains:[B('growl',{voice:1,r:1.35}),['club-crack',{g:.6,r:.7}]],tears:[['club-crack',{g:1.6,r:.62,far:28}],B('crash',{g:.8,r:1.2,far:26})],throws:[['club-air',{g:1.4,r:.75,far:24}],B('grunt',{voice:1,r:1.2})],slab_lands:[B('crash',{far:30,r:1.1}),['club-crack',{g:1.2,r:.8,far:26}]],
 frays:[['king_snap',{g:1.5,r:.7,far:22}],['king_snap',{g:1.1,r:.85,far:20,wait:.22,gap:0}],['king_creak',{g:1.6,r:.9}]],parted:[['king_snap',{g:2.2,r:.45,far:34}],['club-crack',{g:1.3,r:1.1,far:30}],['club-thud',{g:1.2,r:.5,wait:.12}]],roar:[B('roar',{voice:3,r:1.22,far:46,w:.08})],breaks_wind:[B('inhale',{voice:3,r:1.1,wind:1,wait:.35})],
 round:[['club-air',{g:1.5,r:.52,far:28,wind:1}]],short:[['club-air',{g:1.5,r:.56,far:28,wind:1}],['club-air',{g:1.5,r:.56,far:28,wind:1,wait:.6,gap:0}]],down_wind:[['club-air',{g:1.1,r:.50,far:26,at:.42,wind:1}]],down:[['club-air',{g:1.5,r:.66,far:26}]],
 lands:(k,Q)=>Q.m?.f.move==='down'?[B('slam',{far:36,r:.95}),B('stamp',{far:32,r:.8})]:[B('stamp',{far:30,r:1.1,gap:.1})],
 run_wind:[B('grunt',{voice:1,r:1.15,g:1.1}),['club-scrape',{g:.7,r:1,at:.4}]],crash:[B('crash',{far:34})],skids:[['club-scrape',{g:.9,r:.85}]],
 hit:(k,Q)=>[B('flesh',{gap:.03,far:16,r:1.1,g:(.8+.2*k)*behind()}),...Q.aches(k,'tyrant-pain')],hits:[['runner-body',{g:.9}]],
 's:dazed':[B('dazed',{voice:2,r:1.25,wait:.4})],'s:stagger':[B('stagger',{voice:2,r:1.25})],knees:[B('step',{r:.9,g:1.2})],die:[B('die',{voice:4,r:1.18,far:32})]};
export class KingSound extends GreatSound{
 constructor(ear){super(ear,LIST,SAYS);for(const [k,[f,n]] of Object.entries(MORE)){this.list[k]=n;for(let i=0;i<n;i++)fetch(new URL(`../snd/${f}${String(i+1).padStart(2,'0')}.mp3`,import.meta.url)).then(r=>r.ok?r.arrayBuffer():null).then(b=>{if(b)this.raw[k+i]=b}).catch(()=>{})}}
 cue(n,o={}){super.cue(n,o);if(n==='hit')this.met(o.x===undefined?o.at??null:[o.x,o.z],{},.35,.8,'hide')}
 // the block over the floor: short pieces one into the other, until there is a loop
 drags(v,b,r,dt){if(v>.3&&(this.next=(this.next??0)-dt)<=0){this.next=.26;this.say('club-scrape',{at:[b.x,b.z],g:.25+.16*Math.min(3,v),r:.55+.03*Math.min(6,v),gap:.2,most:3,far:16,vary:.06})}}
 BEDS(m){const S=m.f.state;return S==='sleep'?[[['tyrant-sleep',{far:13,r:1.25}]],[.7,1.3]]:['hunt','rest','home'].includes(S)?[[['tyrant-breath',{r:1.25}],['tyrant-breath',{r:1.35,g:.8}]],[.3,1.1]]:null}
}
