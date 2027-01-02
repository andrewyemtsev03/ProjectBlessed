// How the Hermit sounds (id: hermit). He has no voice. Stone dragged over stone, water that pours out of a hollow, joints like wet wood, bubbles; and when the face splits one crack, and then quiet. Never musical: nothing of stone or shell rings. EVERY RECORDING IN HERE IS BORROWED until the sound engineer has real ones; what is wanted stands beside each line. Words and rules of loudness: great-snd.js
import {GreatSound,behind} from './great-snd.js';
export const LIST={
 'club-scrape':3,      // wanted hermit-drag, a loop, and 3 starts and 3 stops: a stone head of thirty tons pulled over slabs, low, in jerks; a second loop over wet sand, softer
 'tyrant-stamp':2,     // wanted hermit-sets 3: the head is set down, dull and deep, water runs out from under it
 'tyrant-slam':2,      // wanted hermit-rolls 2: the head falls on its side, then grates back; hermit-half 2: half a face falls into shallow water
 'tyrant-crash':2,     // wanted hermit-claw-slab 4: a shell claw as large as a man into a stone slab, hard, chips; hermit-claw-sand 4: the same into wet sand, a wet punch
 'club-crack':1,       // wanted hermit-splits 1: ONE crack through thick stone, dry, near, with nothing before it and nothing after it
 'club-thud':3,        // wanted hermit-foot 10: a pointed hard foot as thick as an arm set on wet stone, and 6 on sand under a hand of water
 'club-air':3,         // wanted hermit-shears-air 3
 'club-horn':4,        // wanted hermit-shell-hit 6: a blade on thick wet crab shell; hermit-stone-hit 4: a blade on a stone head that is hollow: dead, short
 'tyrant-flesh':5,     // wanted hermit-back-hit 5: a blade into soft, wet, boneless flesh
 'tyrant-fall':1,      // wanted hermit-falls 1: ten legs give way one after the other, shell on stone, water
 'surf-part':5,        // wanted hermit-lifts 3: a claw as large as a man comes up out of shallow water and the water runs off it
 'surf-runoff':2,      // wanted hermit-hollow 3: water pours out of the hollow head when he lifts it
 'surf-belly':2,       // wanted hermit-wave 2: he throws the water before him, 14 m of white water over sand
 'surf-hiss':2};       // wanted tide-in 2, tide-out 2: the sea breathes in over sand and slabs, eight seconds, and out again
const MORE={hm_joint:['ringers/rope_creak_',12]/* wanted hermit-joint 10: a joint like wet wood, short, low; and 6 long ones when he pulls */,hm_bubble:['choir/drip_water_',20]/* wanted hermit-bubbles, a loop: froth at his mouth */,hm_drag:['choir/drag_water_',9]/* wanted: a leg drawn through shallow water, 8 */,hm_fall:['choir/fall_water_',6]/* wanted: half a stone face into the shallows, 2 */,hm_rise:['choir/rise_water_',5],hm_slide:['../snd/snowslide_',5]};
const far={far:32};
export const SAYS={
 wakes:[['club-scrape',{g:.9,r:.42,...far}],['hm_bubble',{g:2,r:.7}],['surf-runoff',{g:1.1,r:.8,wait:.9,...far}]],
 claw_out:[['tyrant-stamp',{g:.9,r:1.1,far:26}],['hm_joint',{g:1.8,r:.6}]],
 claw_wind:[['surf-part',{g:1.3,r:.8,far:26}],['hm_joint',{g:2.2,r:.50,wind:1}],['hm_joint',{g:1.9,r:.62,wait:.35,wind:1}]],claw:[['club-air',{g:1.2,r:.6,far:22}]],
 slab_hit:[['tyrant-crash',{g:1.2,r:1.25,...far}],['club-crack',{g:.8,r:1.1}]],sand_hit:[['tyrant-stamp',{g:1.2,r:.95,...far}],['hm_fall',{g:1.0,r:.8}]],
 strains:[['hm_joint',{g:2.4,r:.46,gap:.1,far:24}],['club-scrape',{g:.9,r:1.25,gap:.1,far:22}]],frees:[['club-scrape',{g:1.2,r:1.0}],['tyrant-stamp',{g:.7,r:1.2}]],
 shears_wind:[['hm_joint',{g:1.9,r:.85,wind:1}]],shears:[['club-air',{g:1.1,r:1.15}],['club-crack',{g:.55,r:1.7,wait:.06}]],
 roll_wind:[['club-scrape',{g:1.2,r:.40,...far,wind:1}],['hm_joint',{g:2,r:.42,wind:1}]],roll:[['club-scrape',{g:1.3,r:.55,...far}]],slam:[['tyrant-slam',{g:1.35,r:.78,far:40}],['hm_fall',{g:1.2,r:.6,wait:.05}]],
 wave_wind:[['surf-hiss',{g:1.3,r:.8,...far,wind:1}],['club-scrape',{g:1.1,r:.45,wind:1}]],wave:[['surf-belly',{g:1.4,r:.75,far:36}],['hm_fall',{g:1.3,r:.55}]],
 heave_wind:[['hm_joint',{g:2.3,r:.48,wind:1}]],heave:[['surf-runoff',{g:1.5,r:.75,...far}]],sets:[['tyrant-stamp',{g:1.3,r:.72,...far}],['club-scrape',{g:.8,r:.5,wait:.05}]],
 tide_in:[['surf-hiss',{g:1.6,r:.6,far:60}],['hm_rise',{g:1.6,r:.7,far:60}]],tide_out:[['surf-runoff',{g:1.0,r:.6,far:60}]],
 splits:[['club-crack',{g:2.2,r:.62,far:60,gap:9}]],half:[['tyrant-slam',{g:1.2,r:.9,wait:.62,far:40}],['hm_fall',{g:1.4,r:.55,wait:.66}]],
 step:k=>[['club-thud',{foot:1,g:.34+.2*k,r:1.35,far:12}],['hm_joint',{g:.5,r:.95,gap:.22,far:9,most:2}]],wade:k=>[['hm_drag',{foot:1,g:.6+.4*k,r:1.1,far:13,gap:.08}]],
 stone:k=>[['club-horn',{g:.9+.3*k,r:.62,gap:.05,far:16}]],horn:k=>[['club-horn',{g:.8+.2*k,r:1.05,gap:.04,far:16}]],hit:k=>[['tyrant-flesh',{g:(.8+.2*k)*behind(),r:1.0,gap:.03,far:16}]],
 die:[['hm_joint',{g:2.2,r:.45,far:26}]],fall:[['tyrant-fall',{g:1.1,r:1.15,...far}],['hm_fall',{g:1.1,r:.8}]],mouth:[['surf-runoff',{g:1.6,r:.45,far:60,wait:1.2}]]};
export class HermitSound extends GreatSound{
 constructor(ear){super(ear,LIST,SAYS);for(const [k,[f,n]] of Object.entries(MORE)){this.list[k]=n;for(let i=0;i<n;i++)fetch(new URL(`../snd/${f}${String(i+1).padStart(2,'0')}.mp3`,import.meta.url)).then(r=>r.ok?r.arrayBuffer():null).then(b=>{if(b)this.raw[k+i]=b}).catch(()=>{})}}
 cue(n,o={}){if(this.still_>this.T&&!/^(splits|hit|horn)$/.test(n))return;super.cue(n,o);if(n==='splits')this.still_=this.T+.55;if(n==='hit')this.met(o.x===undefined?o.at??null:[o.x,o.z],{},.35,.8,'flesh')}
 // the head over slabs and sand: short pieces one into the other, until there is a loop
 drags(v,x,z,dt){if(v>.2&&(this.next=(this.next??0)-dt)<=0){this.next=.26;this.say('club-scrape',{at:[x,z],g:.55+.16*Math.min(5,v),r:.38+.03*Math.min(5,v),gap:.18,most:3,far:24,vary:.07})}}
 bubbles(x,z,dt){if((this.nb=(this.nb??1)-dt)<=0){this.nb=.25+Math.random()*.9;this.say('hm_bubble',{at:[x,z],g:.7,r:.8,gap:.1,most:2,far:9,vary:.2})}}
 BEDS(){return null}
}
