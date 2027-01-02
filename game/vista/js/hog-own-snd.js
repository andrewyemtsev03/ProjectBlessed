// THE TUSK HOGS WITH RECORDINGS OF THEIR OWN (snd/fight/shore/hog-*, cut by tools/vista/sound/green/hogs.py from what the listener picked). It hears the same words as hog-snd.js, so one line in roam-hog.js switches it on:
//     import {Sound,hears} from './hog-own-snd.js';
// The listener has passed them (2027-01-02). Were 'hogs' put back into HELD (unheard.js), this would be hog-snd.js itself.
//   More snuffling and breath than grunting. ONE warning, and it always begins the same: the hard snort. Squeals are cut off. Two that meet are one blow.
import {held} from './unheard.js';import {ShoreSound,hears,R} from './shore-snd.js';import {Sound as Borrowed} from './hog-snd.js';
export {hears};
export const LIST={'hog-grunt':9,'hog-breath':9/* 0-3 begin low in the throat, 4-8 are breath alone */,'hog-snort':3,'hog-squeal':6,'hog-die':3,'hog-stone':9,'hog-mud':8,'hog-scrape':3,'hog-skid':2,'hog-brake':2,'hog-clash':3,'hog-crash':2,'hog-fall':3,'hog-dazed':3,
 'club-air':3};/* the tusks going up: still borrowed, nobody has picked anything for it */
// the Barn hog's own beside them (tools/vista/sound/green/barn.py; held: 'barn-hogs'): it feeds, grunts a little, and cries out shortly. Its warning stays the Tusk hog's snort
export const BARN={'barn-feed':4,'barn-grunt':3,'barn-pain':3};
export const HARD=new Set(['stone','slab','paving','rock','tile','brick','wetstone','rubble','court','shards']);
export class HogSound extends ShoreSound{
 // high: how much higher, and by as much shorter, than the Tusk hog: the Barn hog is 1.18 (roam-hog.js). Only what is the animal's own; the blade that meets it stays as it is
 constructor(ear,high=1){const farm=high!==1&&!held('barn-hogs');super(ear,farm?{...LIST,...BARN}:LIST,12);this.high=high;this.farm=farm;this.answers=0}
 say(n,o={}){return super.say(n,/^hog-/.test(n)&&this.high!==1?{...o,r:(o.r||1)*this.high}:o)}
 // what lies under its hooves: the ear knows it, as it does for his boots
 hard(at){return!!at&&HARD.has(this.ear.under?.(at[0],this.y??0,at[1])??this.ear.w?.place?.under?.(at[0],at[1]))}
 squeal(at,o){return this.speaks('hog-squeal',{at,far:20,w:.14,must:true,most:2,vary:.05,...o},.1)}
 // the nearest one is heard hoof by hoof, the others far less. A horse is known by its even beat, so here no two contacts keep the same distance, and in a gallop some are left out
 pad(e,at){const d=at?this.far(...at):0,N=this.near,T=this.T;if(!N||N.id===e.id||d<N.d||T-N.T>.5)this.near={id:e.id,d,T};const own=this.near.id===e.id;if(e.run&&R()<(own?.22:.5))return;const hard=this.hard(at);
  this.say(hard?'hog-stone':'hog-mud',{at,g:(e.run?1:.42)*(own?1:.35)*(.75+.5*R()),wait:R()*(e.run?.022:.03),gap:own?.035:.08,most:own?4:2,far:own?8:4.5,w:hard?0/* hard and dry: nothing into the echo */:.05,vary:.11})}
 hear(name,e={}){const at=e.x===undefined?null:[e.x,e.z],v=e.v||0,a=this.blow(e),S=(n,o)=>this.say(n,{at,far:10,w:.08,...o});
  if(name==='calls'){this.answers=1;this.say('hog-snort',{at,g:1.15,vary:.012,far:20,w:.14,gap:.3,most:1,must:true})}
  else if(name==='alert'){if(this.answers>0&&S('hog-grunt',{g:.7,gap:.3,most:1,wait:.25}))this.answers--}
  else if(name==='gives_up')S('hog-breath',{g:1.1,gap:.3,most:2,pick:R()*4|0});
  else if(name==='steps')this.pad(e,at);
  else if(name==='draws'){if(a==='charge')this.tell(e.id,'hog-snort',{at,g:.9,vary:.012,far:18,gap:.06,most:2});else this.tell(e.id,'hog-grunt',{at,g:1.2,r:1.12,far:14,gap:0,most:3})}
  else if(name==='paws')S('hog-scrape',{gap:.1,most:3,far:16,must:true,vary:.05});
  else if(name==='swipes'){if(a==='charge')this.squeal(at,{g:.9});else S('club-air',{g:.9,r:1.5,wait:.08,gap:0,must:true})}
  else if(name==='skids')S(this.hard(at)?'hog-brake':'hog-skid',{gap:.2,most:2,far:14});
  else if(name==='crash'){this.untell(e.id);S(e.with==='stone'?'hog-crash':'hog-clash',{vary:.02,gap:.12/* two that run into one another tell it twice */,most:2,far:22,w:0,must:true});S('hog-dazed',{g:1,wait:.5,gap:.3,most:2,far:12,must:true})}
  else if(name==='struck'){if(e.iced)return this.met(at,e,.5,1.1);if(e.dies)this.untell(e.id);this.met(at,e,.42,1.05);if(!e.dies)S(this.farm&&R()<.35?'barn-pain':'hog-squeal',{g:.75,gap:.14,most:2,far:14,must:true,vary:.07})}
  else if(name==='dies'){this.untell(e.id);if(!e.iced)S('hog-die',{gap:.06,most:2,far:16,must:true,vary:.05})}
  else if(name==='lands'||name==='body'||name==='wall'){if(name==='body'||v>1.2)S('hog-fall',{g:name==='body'?1:.4+.08*Math.min(8,v),gap:.07,most:3,far:14,w:.12,must:true})}
  else if(name==='snuffs'){const farm=this.farm&&R()<.6;S(farm?'barn-feed':'hog-breath',{g:.8,gap:.5,most:2,far:8,...(farm?{}:{pick:4+(R()*5|0)})})}else if(name==='digs')S('hog-mud',{g:.55,r:.84,gap:.4,most:2,far:7});
  /* three breaths to one grunt */else if(name==='snorts'||name==='grunts'){if(R()<.72)S('hog-breath',{g:.95,gap:.25,most:2,vary:.06});else S(this.farm&&R()<.5?'barn-grunt':'hog-grunt',{g:.55,gap:this.farm?2.5/* never a row of them */:.5,most:1,vary:.06})}}
 calm(beasts,dt){const hunt=beasts.some(b=>b.lives&&b.pack?.mode==='hunt');this.idle(beasts,dt,hunt?12:18,hunt?[.9,2]:[1.2,3.4],L=>{L=L.filter(b=>!b.striking&&!(b.b?.daze>0)&&(b.role!=='rest'||hunt));const b=L[R()*L.length|0];if(b)this.hear('grunts',{x:b.x,z:b.z})})}
}
export const Sound=held('hogs')?Borrowed:HogSound;
