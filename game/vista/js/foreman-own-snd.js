// THE FOREMAN WITH RECORDINGS OF HIS OWN (snd/fight/shore/fm-*, cut by tools/vista/sound/green/foreman.py from what the listener picked). He hears the same words as foreman-snd.js, so one line in fight-foreman.js switches it on:
//     import {ForemanSound} from './foreman-own-snd.js';      in the place of      './foreman-snd.js'
// Released in the fifth round, THE CHAIN in the sixth. 'foreman' in HELD (unheard.js) would make it foreman-snd.js again; 'foreman-chain' would give its links alone the borrowed sounds they had (foreman-snd.js: grips, tugs, strains, parts, chain).
//   THE KNOCK is his warning: dead wood, no ring, no second knock. Then the eight breathe in, and that ends in the ropes as they take the weight.
//   THE SLEDGE has no loop: short pieces come and go over one another, never at the same distance, a low one under them. How it starts and how it stops are sounds of their own.
//   THE EIGHT are the Haulers of the road and have their sounds (hl-*, passed). While they pull together ONE step is heard for all of them, and one or two bare feet a little behind it.
//   STILL BORROWED: a blade in him (tyrant-flesh), him who is hit (runner-body).
import {held} from './unheard.js';import {GreatSound,behind} from './great-snd.js';import {ForemanSound as Borrowed} from './foreman-snd.js';import {HARD} from './hog-own-snd.js';
const CHAIN=!held('foreman-chain');
export const LIST={'fm-knock':4,'fm-near':4/* the same four, .04 s before */,'fm-inhale':3,'fm-tight':3,'fm-strain':3,'fm-go':12,'fm-low':3,'fm-chips':3,'fm-start':3,'fm-stop':3,'fm-swing':2,'fm-staff':3,'fm-crash':3,'fm-side':3,...(CHAIN?{'fm-chain':5/* 3 and 4: single links, now and then */,'fm-loose':2,'fm-taut':3,'fm-part':2}:{'club-scrape':3,'club-crack':1,'club-thud':3}),'fm-cloak':4,'fm-wide':2,'fm-shell':4,'fm-chipped':4,'fm-foot':6,'fm-march':8,'fm-slip':2,'fm-knees':1,'fm-fall':2,
 'hl-breath':10,'hl-stamp':3,'hl-strain':3,'hl-step':12,'hl-soft':8,'hl-cut':3,'hl-leaf':4,'hl-down':7,'hl-dry':7,'tyrant-flesh':5,'runner-body':3};
/* the chain: her own links, or what was there before */const C=(L,was)=>CHAIN?L:was;
/* wood and stone: hard and dry, nothing into the echo */const DRY=/^(knock|near|staff|chipped|crash|side)$/,F=(n,o)=>['fm-'+n,DRY.test(n)?{w:0,...o}:o],U=(a,b)=>a+(b-a)*Math.random(),many=Q=>Math.sqrt((Q.m?.alive?.length??8)/8),NEAR=.042;
export const SAYS={
 /* the staff comes down: its contact is the frame of the knock (foreman-clips.js: wake .52, run_wind .22), so these .04 s before it are begun ahead of it */
 's:wake':[F('near',{wait:.988-NEAR,far:20,gap:0})],'s:wind':(k,Q)=>Q.m?.f.move==='run'?[F('near',{at:.22,wait:-NEAR,far:20,gap:0,wind:1})]:[],
 knock:[F('knock',{far:34,gap:.2,vary:.015})],breathes:(k,Q)=>!Q.m?.alive?.length?[]:[F('inhale',{g:1.25*many(Q),far:28,gap:0,vary:.02})],tight:[F('tight',{g:1.05,far:30,gap:0})],
 run:[F('start',{g:1.25,far:32,gap:0})],crash:[F('crash',{g:1.1,far:40})],knocks:[F('side',{g:1.1,far:40})],
 opens:[F('wide',{g:.9,far:18})],swings:(k,Q)=>Q.m?.f.move==='round'?[]:[F('staff',{g:1.05,far:22})],lifts:[F('cloak',{g:.9,far:16})],
 lands:[F('chipped',{g:1.05,far:32})],frees:[F('slip',{g:.8,far:14})],staff_down:[F('chipped',{g:.3,r:1.08,far:14})],
 grips:C([F('loose',{g:1.1,far:16})],[['club-scrape',{g:.6,r:1.35,far:20}]]),tugs:[...C([F('taut',{g:1,far:26})],[['club-scrape',{g:.9,r:.9,far:26}]]),F('start',{g:.8,far:26,wait:.14,gap:0})],strains:[...C([F('taut',{g:.85,far:26})],[['club-scrape',{g:.8,r:.9,far:26}]]),F('strain',{g:1,far:20,wait:.2,wind:1})],
 round:[F('swing',{g:1.15,far:34,gap:0}),F('shell',{g:.9,far:12})],parts:C([F('part',{g:1.1,far:36,gap:0,vary:.01})],[['club-crack',{g:1.7,r:.8,far:36}],['club-scrape',{g:1,r:1.5,wait:.10,gap:0}],['club-thud',{g:.9,r:1.3,wait:.25}]]),
 jumps:[F('cloak',{g:1.1,far:16}),F('shell',{g:.8,far:12,wait:.05})],down:[F('knees',{g:1.25,r:1.08,far:26})],knees:[F('knees',{g:1,far:26})],fall:[F('fall',{g:1.1,far:30})],
 step:[F('foot',{foot:1,g:1,far:14})],hit:k=>[['tyrant-flesh',{gap:.03,far:16,r:1.2,g:(.7+.2*k)*behind()}],F('cloak',{g:.4,far:12,gap:.4})],hits:[['runner-body',{g:.9}]],
 h_breath:[['hl-breath',{g:.7,far:8,gap:.2,most:2,must:false}]],h_stamp:[['hl-stamp',{w:0,g:1.1,gap:.3,far:20}]],h_body_down:[['hl-down',{g:1.1,gap:.09,far:14,most:4}],['hl-dry',{w:0,g:1,gap:.09,far:14,most:3}]],h_knees:[['hl-down',{g:.5,r:1.1,gap:.09,far:12}]],
 cut:[['hl-cut',{g:1.3,far:20,gap:0}],['hl-strain',{g:.6,far:10,wait:.05}]],shoves:[['hl-leaf',{g:1.3,far:12,gap:.05}]]};
export class OwnForemanSound extends GreatSound{
 constructor(ear){super(ear,LIST,SAYS);this.goes=null;this.pieces=new Set();this.step_=-9;this.bare=0}
 cue(n,o={}){if(n==='h_step')return this.foot(o);
  /* the chain breaks in the same moment as the sledge strikes: what comes down there steps back, or nobody hears that it is still for a moment */if(n==='parts')for(const s of this.own)if(s.side){const T=this.T;s.vol.cancelScheduledValues(T);s.vol.setTargetAtTime(s.vol.value*.14,T+.02,.018)}
  /* stone stops it at once, and with it all that moved */if(n==='knocks'||n==='crash')this.stands(.02);super.cue(n,o);if(n==='hit')this.met(o.x===undefined?o.at??null:[o.x,o.z],{},.35,.8,'hide')}
 say(n,o){const s=super.say(n,o);if(s&&n==='fm-side')s.side=true;if(s&&n==='fm-swing')this.pieces.add(s);return s}
 stands(t){for(const s of this.pieces)if(this.own.has(s))this.hush(s,t);this.pieces.clear()}
 hard(at){return HARD.has(this.ear.under?.(at[0],this.y??0,at[1])??this.ear.w?.place?.under?.(at[0],at[1]))}
 // eight men who pull: one step for all of them, never in an even beat, and after it a bare foot or two. Who is off the rope is heard by himself
 foot(o){const m=this.m,T=this.T,at=o.x===undefined?null:[o.x,o.z],bare=g=>this.say(at&&this.hard(at)?'hl-step':'hl-soft',{at,g,gap:.03,most:4,far:9,w:.05,vary:.06});if(!at)return;
  if(!m||m.phase)return bare(.55);this.walked=T;const L=m.alive,n=L.length||1;if(T>=this.step_){const run=m.D.v>4.5,x=L.reduce((a,q)=>a+q.x,0)/n,z=L.reduce((a,q)=>a+q.z,0)/n;this.step_=T+(run?U(.22,.31):U(.36,.52));this.bare=n>4?2:n>2?1:0;this.since=T;this.say('fm-march',{at:[x,z],g:(run?1.15:.85)*many(this),gap:.1,most:2,far:14,w:.05,vary:.06})}
  else if(this.bare>0&&T-this.since>.05&&T-this.since<.26){this.bare--;bare(.2)}}
 // the beams over the chips. Called only while they move; that they have stopped is seen in tick()
 drags(v,x,z,dt){const at=[x,z],T=this.T,G=this.goes;this.still_=0;this.said_=true;if(v<.5||!(dt>0))return;
  if(!G){this.goes={low:T,go:T,chips:T+U(.3,.9)};this.say('fm-start',{at,g:.45+.07*Math.min(7,v),gap:1.6,most:1,far:24})}const g=this.goes,w=Math.min(8,v),put=(n,o)=>{const s=this.say(n,{at,most:5,gap:.05,far:24,w:.06,must:true/* or the steps and breaths of eight men take its place */,...o});if(s)this.pieces.add(s)};
  if(T>=g.go){/* it holds, and comes loose again */g.go=T+U(.75,1.25)*(.50-.032*w)*(Math.random()<.14?1.8:1);put('fm-go',{g:(.40+.085*w)*U(.7,1.15),r:.88+.022*w,vary:.06})}
  if(T>=g.low){g.low=T+U(2.7,3.3);put('fm-low',{g:.35+.06*w,r:.94+.015*w,most:2})}
  if(T>=g.chips){g.chips=T+U(.7,1.9);put('fm-chips',{g:.5+.07*w,most:2,far:14})}}
 // the links behind him: now and then, never in a row, and never more than the sledge
 chain(v,x,z,dt){if(!this.said_)this.itself(dt);this.said_=false;this.tick(dt);if(!(v>.35)||(this.nc=(this.nc??U(.2,.6))-dt)>0)return;const o={at:[x,z],g:.40+.10*Math.min(4,v),gap:.2,most:2,far:12,vary:.06};this.nc=U(.55,1.3)+(Math.random()<.3?U(.6,1.4):0);if(!CHAIN)this.say('club-scrape',{at:o.at,g:.12+.05*Math.min(4,v),r:1.45,gap:.3,most:1,far:12,vary:.1});else if(this.m?.broken)this.say('fm-loose',o);else this.say('fm-chain',{...o,pick:Math.random()<.8?Math.random()*3|0:3+(Math.random()*2|0)})}
 // in the run and in the swing the rules take the speed back before anybody can read it (foreman-rules.js: drives sets D.drag to 0 after blow has set it), so there it is asked of the sledge itself. Should that be put right, drags() is told first and this is never used
 itself(dt){const m=this.m,f=m?.f,D=m?.D;if(!D||f.dead)return;const v=f.move==='run'&&f.state==='strike'?D.v:f.move==='round'?f.state==='strike'?14:f.state==='wind'&&f.st>.18*m.T&&f.st<.84*m.T?2.2:0:0;if(v>.5)this.drags(v,D.x,D.z,dt)}
 tick(dt){const T=this.T,f=this.m?.f;/* counted in moments of the game: on a slow machine one frame is longer than that */this.still_=(this.still_||0)+Math.max(0,dt||0);if(this.goes&&this.still_>.2){this.goes=null;this.stands(.07);if(f&&T-Math.max(this.when['fm-crash']??-9,this.when['fm-side']??-9)>.6){const D=this.m.D;this.say('fm-stop',{at:[D.x,D.z],g:.75,gap:1.2,most:1,far:24})}}
  /* the men stand again: their feet slip a little in the chips */if(this.walked&&T-this.walked>.45){this.walked=0;const q=this.m?.alive?.[0];if(q&&!this.m.phase)this.say('fm-slip',{at:[q.x,q.z],g:.8*many(this),gap:1.5,most:1,far:12})}}
 drop(){super.drop();this.goes=null;this.pieces?.clear();this.walked=0}
 BEDS(){return null}
}
export const ForemanSound=held('foreman')?Borrowed:OwnForemanSound;
