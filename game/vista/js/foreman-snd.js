// How the Foreman sounds (id: foreman). Nobody here has a voice: a staff on stone, one dull knock, and eight men breathe in; beams that grind over chips, ropes that jump tight, a chain that drags. Never musical: the knock is dead wood on a loaded slab and does not ring, the bronze chain rattles low and does not chime. EVERY RECORDING IN HERE IS BORROWED until the sound engineer has real ones; what is wanted stands beside each line. Words and rules of loudness: great-snd.js
import {GreatSound,behind} from './great-snd.js';
export const LIST={
 'tyrant-stamp':2,     // wanted foreman-knock 4: a staff as thick as an arm with a stone foot, struck once on a big loaded block: short, dull, deep, no ring. And foreman-foot 3: the same foot into stone chips, hard, chips fly
 'club-breath':2,      // wanted watch-inhale 4: EIGHT MEN BREATHE IN at once through wooden masks, short, no voice in it; and single hard breaths of men who pull, 8
 'club-scrape':3,      // wanted sledge-grind, a loop, and 3 starts and 3 stops of it: two heavy beams under nine tons over stone chips, low grinding, its loudness follows the speed
 'tyrant-crash':2,     // wanted sledge-rock 3: the loaded sledge runs against rock, beams groan, chips fall afterwards
 'tyrant-slam':2,      // wanted sledge-swing-rock 2: the sledge swung sideways into rock, harder than the one above
 'club-air':3,         // wanted staff-air 3: a thick pole through the air, low; cloak-open 2: many big dry leaves at once; sledge-swing 2: the beams over the chips in one sweep, nearly a second
 'club-thud':3,        // wanted foreman-step 6: a heavy bare foot in chips, dry leaves over it; watch-shoulder 3
 'club-crack':1,       // wanted chain-part 2: a link of cast bronze breaks, dull crack, then the rattle of both ends falling
 'tyrant-flesh':5,'tyrant-fall':1,'runner-body':3}; // wanted foreman-hit 5: a blade into leaf, cord and body; foreman-falls 1: his knees in the chips, a pause, then all of him, leaves settling; watch-falls 4
const MORE={fm_creak:['ringers/rope_creak_',12]/* wanted tow-ropes 3: two ropes as thick as a wrist jump tight at the same moment, eight men in them */,fm_step:['court/step_slab_',12]/* wanted watch-steps 8: eight men who walk in step through chips */,fm_snap:['court/cloth_snap_',8]/* wanted rope-cut 2; shell-rattle 4: cords of small shells when he turns hard */};
/* NOTHING FITS for the bronze chain: wanted chain-drag, a loop: a heavy bronze chain dragged over chips, low, no chime; chain-tight 2: it jumps tight. Until then the grinding stands in for it, higher and softer */
const far={far:34};
export const SAYS={
 knock:[['tyrant-stamp',{g:1.3,r:.74,gap:.2,...far}],['club-thud',{g:1.1,r:.52,gap:.2,...far}]],
 breathes:[['club-breath',{g:1.5,r:1.05,gap:0,far:30,most:5}],['club-breath',{g:1.3,r:1.18,gap:0,wait:.04,far:30,most:5}],['club-breath',{g:1.1,r:.94,gap:0,wait:.07,far:30,most:5}]],
 tight:[['fm_creak',{g:2.2,r:.62,gap:0,far:30}],['fm_creak',{g:2.0,r:.72,gap:0,wait:.03,far:30}]],
 run:[['tyrant-crash',{g:.5,r:.7,far:30}],['club-scrape',{g:1.5,r:.48,far:34,wind:1}]],crash:[['tyrant-crash',{g:1.3,r:.82,far:40}],['club-crack',{g:1,r:.55,far:34}],['club-scrape',{g:1,r:.6,wait:.12}]],
 knocks:[['tyrant-slam',{g:1.3,r:.85,far:40}],['tyrant-crash',{g:1.2,r:.95,far:40,wait:.02}],['club-crack',{g:1,r:.6}]],
 opens:[['fm_snap',{g:.9,r:.55,far:20}]],swings:[['club-air',{g:1.4,r:.62,far:26}]],lifts:[['fm_snap',{g:.6,r:.5,far:18}]],
 lands:[['tyrant-stamp',{g:1.35,r:.92,far:34}],['club-thud',{g:1.2,r:.66,far:26}]],frees:[['club-scrape',{g:.6,r:.95,far:16}]],staff_down:[['club-thud',{g:.8,r:.85,far:18}]],
 grips:[['club-scrape',{g:.6,r:1.35,far:20}]],tugs:[['fm_creak',{g:1.6,r:.5,far:28}],['club-scrape',{g:1.4,r:.5,far:30}]],strains:[['fm_creak',{g:1.9,r:.52,far:30}],['club-scrape',{g:1.0,r:.5,far:30,wait:.2,wind:1}]],
 round:[['club-air',{g:1.5,r:.42,far:34}],['club-scrape',{g:1.6,r:.56,far:34,wind:1}]],parts:[['club-crack',{g:1.7,r:.8,far:36}],['club-scrape',{g:1,r:1.5,wait:.10,gap:0}],['club-thud',{g:.9,r:1.3,wait:.25}]],
 jumps:[['fm_snap',{g:.7,r:.5}]],down:[['club-thud',{g:1.4,r:.6,far:28}]],knees:[['tyrant-fall',{g:.7,r:1.3,far:28}]],fall:[['tyrant-fall',{g:1,r:1.05,far:32}]],
 step:[['fm_step',{foot:1,g:.9,r:.74,far:14}]],hit:(k)=>[['tyrant-flesh',{gap:.03,far:16,r:1.2,g:(.7+.2*k)*behind()}]],hits:[['runner-body',{g:.9}]],
 h_step:[['fm_step',{g:.5,r:.95,far:11,gap:.05,most:3}]],h_breath:[['club-breath',{g:.4,r:1.55,far:11,gap:.12,most:3}]],h_stamp:[['club-thud',{g:1.2,r:.82,gap:.05,far:24}]],h_body_down:[['runner-body',{g:1.1,r:.78,gap:.06,far:18,most:3}]],h_knees:[['runner-body',{g:.5,r:.9,gap:.06,far:14}]],
 cut:[['fm_snap',{g:1.8,r:.72,far:22}],['fm_creak',{g:1.2,r:1.5,wait:.03}]],shoves:[['club-air',{g:.8,r:.95}]]};
export class ForemanSound extends GreatSound{
 constructor(ear){super(ear,LIST,SAYS);for(const [k,[f,n]] of Object.entries(MORE)){this.list[k]=n;for(let i=0;i<n;i++)fetch(new URL(`../snd/${f}${String(i+1).padStart(2,'0')}.mp3`,import.meta.url)).then(r=>r.ok?r.arrayBuffer():null).then(b=>{if(b)this.raw[k+i]=b}).catch(()=>{})}}
 cue(n,o={}){super.cue(n,o);if(n==='hit')this.met(o.x===undefined?o.at??null:[o.x,o.z],{},.35,.8,'hide')}
 // the beams over the chips and the chain behind them: short pieces one into the other, until there are loops
 drags(v,x,z,dt){if(v>.25&&(this.next=(this.next??0)-dt)<=0){this.next=.24;this.say('club-scrape',{at:[x,z],g:.5+.13*Math.min(8,v),r:.44+.018*Math.min(8,v),gap:.18,most:3,far:24,vary:.06})}}
 chain(v,x,z,dt){if(v>.35&&(this.nc=(this.nc??0)-dt)<=0){this.nc=.5;this.say('club-scrape',{at:[x,z],g:.12+.05*Math.min(4,v),r:1.45,gap:.3,most:1,far:12,vary:.1})}}
 BEDS(){return null}
}
