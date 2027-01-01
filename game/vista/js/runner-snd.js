// How the Carrion runners sound (id runner, files snd/fight/shore/runner-*). Twelve of them at once: one bark at a time, few feet, and every blow that kills one is heard.
//   hear(name,{id,x,z,..})   what the place tells (ROAM.md: hears) and, for its body (runner.js), when a clip has it:  tears  knocks  clicks  barks  scrapes  body
//   calm(beasts,dt)          every picture from the herd's step: tearing, bones and clicks while they feed, clicks while they circle him
import {ShoreSound,hears,R,cl} from './shore-snd.js';import {held} from './unheard.js';
export {hears};
export const LIST={'runner-tear':3,'runner-bone':3,'runner-click':4,'runner-bark':7,'runner-nip':5,'runner-step':6,'runner-wade':7/* the same foot in the shallows */,'runner-scrape':2,'runner-yelp':7,'runner-body':3};
export class RunnerSound extends ShoreSound{
 constructor(ear){super(ear,LIST,12);this.answers=0;this.hit={}}
 bark(at,o){return this.speaks('runner-bark',{at,far:20,w:.14,must:true,most:1,...o},.1)}
 hear(name,e={}){const at=e.x===undefined?null:[e.x,e.z],v=e.v||0,a=this.blow(e);
  if(name==='calls'){this.answers=2;this.bark(at,{g:1.1,vary:.05})}
  /* the others take it up: two at most answer, each when the one before is done; one or two only click */else if(name==='alert'){if(this.answers>0&&this.bark(at,{g:.6,r:1.1,vary:.08}))this.answers--;else if(R()<.4)this.say('runner-click',{at,g:.8,gap:.3,most:1,far:9})}
  else if(name==='gives_up'){this.bark(at,{g:.55,r:.88});this.say('runner-click',{at,wait:.5,gap:.3})}
  else if(name==='steps'){if(e.wet||held('runner-feet'))this.say(e.wet?'runner-wade':'runner-step',{at,g:e.run?1:.5,gap:e.run?.045:.12,most:4,far:7,w:.05,vary:.09});else this.pad(e,at)}
  else if(name==='draws'){const leap=a==='leap';this.tell(e.id,leap?'runner-scrape':'runner-nip',{at,g:leap?1:.95,r:this.pace(e,leap?.75:.6),gap:0,most:3,far:14,w:.07})}
  /* the leap leaves the ground; the nip has its teeth in its own sound */else if(name==='swipes'){if(a==='leap')this.say('runner-step',{at,g:1.8,r:.8,gap:.02,far:10})}
  else if(name==='wounds')this.say('runner-tear',{at,g:1.2,r:1.35,off:.5,gap:.12,most:2,far:9});
  else if(name==='struck'){if(e.iced)return this.met(at,e,.5,1.25);if(e.dies)this.untell(e.id);this.met(at,e,.42,1.25);this.yelps(e.id,at,e.dies?1:.7)}
  else if(name==='dies'){this.untell(e.id);if(!e.iced&&this.T-(this.hit[e.id]??-9)>.2)this.yelps(e.id,at,.8)}
  else if(name==='lands'||name==='body'){if(name==='body'||v>1.2)this.say('runner-body',{at,g:name==='body'?1:.35+.09*Math.min(8,v),gap:.07,most:3,far:12,w:.12,must:true})}
  else if(name==='wall'){this.say('runner-body',{at,g:.4+.08*Math.min(8,v),r:1.15,gap:.07,most:3,far:12,must:true});this.say('runner-bone',{at,g:1.4,r:.85,gap:.1,most:2})}
  else if(name==='tears')this.say('runner-tear',{at,gap:.35,most:2,far:8,w:.06});else if(name==='knocks')this.say('runner-bone',{at,gap:.2,most:2,far:8,w:.06});else if(name==='clicks')this.say('runner-click',{at,gap:.25,most:2,far:8});else if(name==='barks')this.bark(at,{g:.8});else if(name==='scrapes')this.say('runner-scrape',{at,g:.7,gap:.3,most:2})}
 // on dry ground the feet of the nearest one are heard out, and nothing stands in their way; the others are far quieter, fewer, and gone beyond a few metres: a pack is one animal near him and a patter behind it
 pad(e,at){const d=at?this.far(...at):0,N=this.near,T=this.T;if(!N||N.id===e.id||d<N.d||T-N.T>.5)this.near={id:e.id,d,T};const own=this.near.id===e.id;this.say('runner-step',{at,g:(e.run?1:.5)*(own?1:.35),gap:own?.02:.07,most:own?4:2,far:own?7:4,w:.05,vary:.09})}
 // one stroke through five of them: the first cry is whole, the next two stand behind it, the others he does not need
 yelps(id,at,g){const T=this.T,n=T-(this.first??-9)<.22?++this.many:(this.first=T,this.many=0);this.hit[id]=T;if(n<3)this.say('runner-yelp',{at,g:g*[1,.6,.4][n],wait:.035*n,gap:0,most:3,far:14,w:.1,must:true,vary:.07})}
 calm(beasts,dt){const hunt=beasts.some(b=>b.lives&&b.pack?.mode==='hunt');this.idle(beasts,dt,hunt?10:18,hunt?[.7,1.8]:[.35,1.3],L=>{if(hunt)L=L.filter(b=>!b.striking&&b.pack?.mode==='hunt');const b=L[R()*L.length|0];if(!b)return;const n=hunt||b.role==='watch'?'clicks':b.role==='feed'?['tears','tears','knocks','clicks'][R()*4|0]:null;if(n)this.hear(n,{x:b.x,z:b.z})})}
}
export {RunnerSound as Sound};
