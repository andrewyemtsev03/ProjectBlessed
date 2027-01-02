// THE QUARRY KING WITH RECORDINGS OF HIS OWN (snd/fight/shore/king-*, cut by tools/vista/sound/green/king.py from what the listener picked). He hears the same words as quarryking-snd.js, so one line in fight-quarryking.js switches it on:
//     import {KingSound} from './quarryking-own-snd.js';      in the place of      './quarryking-snd.js'
// Released in the sixth round; 'quarryking' in HELD (unheard.js) would make it quarryking-snd.js again.
//   He breathes in single slow movements with silence between them. One roar, when the rope breaks, and silence just before it. Stone comes down with all its weight at once.
//   STILL BORROWED, because every recording of it held a note: the rope that goes round (club-air). His own stand on top of it: the rope leaving the ground, and one dark rush as the block crosses the hero.
//   THE BLOCK over the floor is a real slab: a catch as it begins to move, then whole pulls of about a second, never the same twice running, with what lies between two pulls left open. When it stands, it is still.
import {held} from './unheard.js';import {GreatSound,behind} from './great-snd.js';import {KingSound as Borrowed} from './quarryking-snd.js';
export const LIST={'king-breath':3,'king-pant':3,'king-effort':3,'king-cough':6,'king-warn':1,'king-foot':5,'king-knuckle':6,'king-chest':3,'king-pound':4,'king-fists':3,'king-down':3,'king-touch':4,'king-grind':2,'king-drag':5,'king-slab':3,'king-burst':3,'king-sweep':3,'king-whip':2,'king-load':2,'king-tight':2,'king-fray':4,'king-part':1,'king-roar':1,'king-stagger':2,'king-guardian':2,'king-knees':2,'king-fall':2,'king-last':1,
 'club-air':3,/* wanted: rough air without a note, a weighted bundle on a thick frayed rope */'tyrant-flesh':5,'runner-body':3};
/* stone on stone and fists on it: hard and dry, nothing into the echo */const DRY=/^(slab|burst|touch|guardian|knuckle|pound|fists|down)$/,K=(n,o)=>['king-'+n,DRY.test(n)?{w:0,...o}:o];
export const SAYS={
 step:[K('foot',{foot:1,far:16,g:.9})],knuckle:[K('knuckle',{foot:1,far:14,g:.7})],fall:[K('fall',{far:32}),K('last',{voice:4,wait:.95,far:16})],
 breath:[K('breath',{voice:0,far:16})],cough:[K('cough',{voice:1,far:24,g:1.1})],
 tight:[K('load',{g:1.3,far:24})],lifts:[K('whip',{g:1.1,far:22,wind:1}),K('grind',{g:.8,far:18})],touches:[K('touch',{g:1.1,far:24})],
 tug:[K('load',{g:1.2,far:20}),K('effort',{voice:1,g:.8})],tug2:[K('load',{g:1.4,r:.92,far:20}),K('effort',{voice:1,g:.95})],frees:[K('grind',{g:1.2,far:24}),K('slab',{g:.7,far:24})],
 chest:[K('chest',{g:1.1,far:22})],pound:[K('pound',{g:1,far:22})],pound2:[K('pound',{g:1.15,r:.95,far:22})],
 /* at the breaking rope he pulls; at a slab he lifts */grips:[K('grind',{g:.5})],strains:(k,Q)=>Q.m?.f.move==='breaks'?[K('tight',{g:1.5,far:26,wind:1}),K('effort',{voice:1,g:1.1,wait:.08})]:[K('effort',{voice:1,g:1.1})],tears:[K('slab',{g:1.3,far:28})],throws:[['club-air',{g:1.4,r:.75,far:24}],K('effort',{voice:1,g:1})],slab_lands:[K('burst',{g:1,far:30})],
 frays:[K('fray',{g:1.3,far:22}),K('fray',{g:.9,far:20,wait:.34,gap:0})],parted:[K('part',{g:1.2,far:34,vary:0})],roar:[K('roar',{voice:3,far:46,w:.08,g:1.1,vary:0})],breaks_wind:[],
 round:[['club-air',{g:1.5,r:.52,far:28,wind:1}]],short:[['club-air',{g:1.5,r:.56,far:28,wind:1}],['club-air',{g:1.5,r:.56,far:28,wind:1,wait:.6,gap:0}]],down_wind:[['club-air',{g:1.1,r:.50,far:26,at:.42,wind:1}]],down:[K('sweep',{g:1.1,r:1.1,far:26})],
 lands:(k,Q)=>Q.m?.f.move==='down'?[K('down',{far:36,g:1.05})]:[K('fists',{far:30,gap:.1})],
 run_wind:[K('warn',{g:.7,far:22})],crash:[K('guardian',{far:34,g:1.1})],skids:[K('drag',{g:.9,r:.95})],
 hit:(k,Q)=>[['tyrant-flesh',{gap:.03,far:16,r:1.1,g:(.8+.2*k)*behind()}],...Q.aches(k,'king-effort')],hits:[['runner-body',{g:.9}]],
 's:dazed':[K('pant',{voice:2,wait:.5})],'s:stagger':[K('stagger',{voice:2,g:.8})],knees:[K('knees',{g:1})],die:[K('effort',{voice:4,r:.82,far:24})]};
export class OwnKingSound extends GreatSound{
 constructor(ear){super(ear,LIST,SAYS);this.goes=false;this.pull=null;this.turned=null;this.crossed=-9}
 cue(n,o={}){/* the strands that were under load stop with it: nothing is heard until he roars */if(n==='parted')this.off();super.cue(n,o);if(n==='hit')this.met(o.x===undefined?o.at??null:[o.x,o.z],{},.35,.8,'hide')}
 // v: how fast the block goes over the floor, b: where it is, r: the rope
 drags(v,b,r,dt){const at=[b.x,b.z];if(v>.3){if(!this.goes)this.say('king-grind',{at,g:.9,gap:2.4,most:1,far:18});this.goes=true;if((this.next=(this.next??0)-dt)<=0){const s=this.pull=this.say('king-drag',{at,g:.35+.16*Math.min(3,v),r:.90+.02*Math.min(5,v),gap:.2,most:2,far:18,vary:.03,must:true});/* the next pull: it runs into this one, or waits a moment */this.next=(s?s.buffer.duration/s.playbackRate.value:.5)-.10+(Math.random()<.45?0:.08+.22*Math.random())}}else if(v<.06){this.goes=false;this.next=0;if(this.pull&&this.own.has(this.pull))this.hush(this.pull,.045);this.pull=null}this.passes(b,r,dt)}
 // the block in the air comes by: the rush is loudest .18 s after it begins, so it is begun that much before the block has the hero's bearing
 passes(b,r,dt){const f=this.m?.f;if(r?.mode!=='led'||!(r.speed>10)||f?.state!=='strike'||!(dt>0)){this.turned=null;return}const on=a=>Math.atan2(Math.sin(a),Math.cos(a)),a=Math.atan2(b.x-f.x,b.z-f.z),was=this.turned;this.turned=a;if(was===null)return;const w=on(a-was)/dt,to=on(Math.atan2((this.x??0)-f.x,(this.z??0)-f.z)-a),t=Math.abs(w)>1?to/w:-1;if(t>0&&t<.18&&this.T-this.crossed>.35){this.crossed=this.T;const s=this.say('king-sweep',{at:[this.x??0,this.z??0],must:true,gap:.3,most:2,g:1.15,far:20,r:1.1,w:.05});if(s)this.winds.add(s)}}
 // after a blow he pants; else one slow breath, and then nothing for a while
 BEDS(m){const S=m.f.state;return S==='sleep'?[[['king-breath',{far:13,r:.92,g:.8}]],[2.4,4.2]]:S==='rest'?[[['king-pant',{g:1}]],[.35,.8]]:['hunt','home'].includes(S)?[[['king-breath',{g:.9}]],[1.6,3.2]]:null}
}
export const KingSound=held('quarryking')?Borrowed:OwnKingSound;
