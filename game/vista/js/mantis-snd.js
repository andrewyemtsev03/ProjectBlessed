// How the Green Mantis sounds (id: mantis): reeds. A dry rustle that goes on as long as she sways, and THE WARNING OF THE CUT IS THAT IT STOPS; a joint clicks once. She has no voice. Never musical. EVERY RECORDING IN HERE IS BORROWED, until the sound engineer has real ones; what is wanted stands beside each line. Words and rules of loudness: great-snd.js
import {GreatSound,behind} from './great-snd.js';
export const LIST={
 'ape-leaves':3,       // wanted: mantis-rustle 6: a bundle of dry reeds leans and comes back, 1.2 s, close and quiet; it is heard among other reeds only because it is a little too regular
 'fc-joint':5,         // wanted: mantis-click 6: one hard dry joint locks, .08 s, like a snapped stem (the arms open; once, in the silence)
 'club-air':3,         // wanted: mantis-cut 5: a long thin arm goes by, air and a dry leaf, .15 s
 'club-thud':3,        // wanted: mantis-land 4: four stilts and two hooks go into mud under a hand of water, .4 s; mantis-stamp 4: one stilt alone, short, a sucking end
 'fc-wade':14,         // wanted: mantis-step 8: a thin stem is set into water, no splash, .2 s; one drawn out of mud
 'club-crack':1,       // wanted: mantis-arm 3: a thick green stalk breaks through and tears, .5 s, and falls into water
 'tyrant-flesh':5};    // wanted: mantis-hit 6: a blade into a green stalk: wet, fibrous, no flesh
const MORE={mt_rattle:['ribbon_flutter_',7]/* wanted: THE WARNING OF THE LEAF FALL: mantis-rattle 4: two long dry leaves beat against each other faster and faster, 1.2 s */};
const leaf=(g,r,o={})=>['ape-leaves',{g,r,far:13,gap:.1,most:3,...o}],click=(g,r,o={})=>['fc-joint',{g,r,far:18,gap:0,w:0,...o}];
export const SAYS={
 's:wake':[leaf(.5,1.5),click(.9,1.7,{wait:.35}),click(.7,1.9,{wait:.72})],
 cut_wind:[click(1.3,1.9,{wait:.14,wind:1})],single_wind:[click(1.3,2.0,{wait:.10,wind:1})],cut2_wind:[click(.7,2.1,{wind:1})],cut:[['club-air',{g:1.1,r:1.7,far:20,gap:0}]],cut2:[['club-air',{g:1.1,r:1.5,far:20,gap:0}]],single:[['club-air',{g:1.1,r:1.7,far:20,gap:0}]],
 leaf_wind:[['mt_rattle',{g:1.7,r:1.25,far:24,gap:0,wind:1}],['mt_rattle',{g:1.9,r:1.55,far:24,gap:0,wait:.55,wind:1}]],leaf:[['club-air',{g:.9,r:1.1,far:20,gap:0}]],lands:[['club-thud',{w:0,g:1.1,r:.95,far:26,gap:0}],['fc-wade',{g:.9,r:.8,far:18,gap:0}]],
 kick_wind:[['fc-wade',{g:.6,r:.75,far:16,gap:0}],click(1.0,1.5,{wait:.2,wind:1})],arm:[['club-crack',{w:0,g:.9,r:1.5,far:22,gap:0}]],arm_lies:[['fc-wade',{g:.9,r:.7,far:18,gap:0}]],
 's:stagger':[leaf(.8,1.2)],step:[['fc-wade',{foot:1,g:.24,r:1.3,far:9}]],fall:[['club-thud',{w:0,g:.8,r:.85,far:24}],leaf(1,.9)],die:[leaf(.9,.9)],hit:k=>[['tyrant-flesh',{gap:.03,far:14,r:1.5,g:(.5+.2*k)*behind()}]],hits:[['club-thud',{w:0,g:.5,r:1.5}]]};
export class MantisSound extends GreatSound{
 constructor(ear){super(ear,LIST,SAYS);for(const [k,[f,n]] of Object.entries(MORE)){this.list[k]=n;for(let i=0;i<n;i++)fetch(new URL(`../snd/${f}${String(i+1).padStart(2,'0')}.mp3`,import.meta.url)).then(r=>r.ok?r.arrayBuffer():null).then(b=>{if(b)this.raw[k+i]=b}).catch(()=>{})}}
 cue(n,o={}){super.cue(n,o);if(n==='hit')this.met(o.x===undefined?o.at??null:[o.x,o.z],{},.3,1.2,'hide')}
 // the rustle: as long as she sways
 BEDS(m){return/^(sleep|hunt|home)$/.test(m.f.state)?[[['ape-leaves',{g:.34,r:1.05,far:10}],['ape-leaves',{g:.28,r:1.2,far:10}]],[.3,.5]]:null}
}
