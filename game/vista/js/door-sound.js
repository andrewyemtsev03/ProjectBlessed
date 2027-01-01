// How the Last Door sounds (id door): six metres of oak and iron on chains, and a furnace behind it that he keeps shut. Never a note, never a voice: hinges, links, brick, glass, air and fire. For fight-door.js, whose rules (door-rules.js) are read here by their own words:
//   told(k, d, m)      everything the rules tell, 'state' and 'zone' too. A warning is played as fast as its wind-up is long, so the numbers may change; it ends on the blow
//   beds(m, dt)        once a step after m.step(): the fire behind him, and what lands when its hour comes. Not called while paused or frozen
//   heard(e, m)        what the body tells of itself: his steps, his knocking, the leaves falling shut, how he strains
//   struck({x, z, crit, soft})   steel on him: hollow oak, or into the fire while he stands open
//   cue('creak')       he has noticed somebody
//   drop()             everything of his own stops
// Files: snd/fight/door/dr_* (sounds.json is the list), made by tools/vista/sound/door/. Loudness is settled in the files. NOBODY HAS LISTENED TO THEM YET: they are measured only.
// In the fight's list each of them is called door-<group>: two sounds of one name are mixed there (fight-snd.js), and "fall" is the bell's. Here and in sounds.json they go by their short names; say() is the only way to play them
import {list,held} from './unheard.js';
import {FightSound} from './fight-snd.js';import {DOOR as W} from './door-rules.js';
const OWN='door-',R=Math.random,cl=(x,a=0,b=1)=>Math.max(a,Math.min(b,x)),DIR=new URL('../snd/fight/door/',import.meta.url);
export class DoorSound extends FightSound{
 constructor(ear){super(ear);this.own=new Set();this.wind={};this.loop=null;this.due=[];this.ready=fetch(new URL('sounds.json',DIR)).then(r=>r.json()).then(L=>Promise.all(list(L,'door-warnings').map(l=>{const n=OWN+l.group,k=n+(this.list[n]||0);this.list[n]=(this.list[n]||0)+1;if(l.wind)this.wind[l.group]=l.wind;if(l.loop)this.loop=l.loop;return fetch(new URL(l.file,DIR)).then(r=>r.ok?r.arrayBuffer():Promise.reject(Error(r.status+' '+l.file))).then(b=>{this.raw[k]=b;if(this.a)return this.dec(k)})}))).then(()=>true).catch(e=>{console.warn('door-sound: '+e.message);return false})}
 say(n,o){const s=this.play(OWN+n,o);if(s){this.own.add(s);const e=s.onended;s.onended=()=>{this.own.delete(s);e?.()}}return s}
 hush(s,t=.03){if(!s||!this.c)return;const T=this.c.currentTime;s.vol.cancelScheduledValues(T);s.vol.setTargetAtTime(0,T,t);try{s.stop(T+t*7)}catch{}}
 unwarn(){this.hush(this.warned);this.warned=null}
 douse(){this.hush(this.light,.06);this.light=null}
 drop(){super.drop();for(const s of this.own||[])this.hush(s,.04);this.warned=this.light=this.flame=null;this.due=[]}
 // a warning, so fast that it ends in sec. It has to be heard from anywhere in the hall
 // the pull's timber is never played faster: with less time it begins later in the recording
 warns(n,sec,at,o){this.unwarn();const whole=n==='warn_pull'&&!held('door-warnings')&&this.wind[n]>=sec;this.warned=this.say(n,{at,far:32,w:.1,vary:0,...whole?{r:1,off:this.wind[n]-sec}:{r:cl(this.wind[n]/sec||1,.7,1.6)},...o})}
 told(k,d={},m){const f=m.f,at=[f.x,f.z],S=(n,o)=>this.say(n,{at,far:24,w:.14,...o});
  if(k==='state'){const s=d.s;if(d.part==='wind')/* for pull d.wind is longer, with the draught in it: m.T is when it begins */this.warns(d.second?'warn_again':'warn_'+s,m.T,at);
   else{if(s!=='stalk')this.unwarn();if(!f.dead)this.douse();if(s==='wake')S('wake',{far:32,vary:0});else if(s==='tear'||s==='rage')this.warns(s==='tear'?'warn_fall':'warn_brace',W[s].at,at,{g:1.15});else if(s==='stagger'||s==='seized')S('rap',{g:.7});else if(s==='sleep')S('shut',{g:.7})}}
  else if(k==='zone'){/* what comes later, comes by the rules' clock */if(d.by==='rain'){S('pane',{at:[d.x,d.z],far:18,wait:R()*.12});this.due.push([d.at,'shatter',{at:[d.x,d.z],far:20,w:.16}])}else if(d.by==='glass'){const l=d.R*.6;this.due.push([d.at,'fly',{at:[d.x+Math.sin(d.face)*l,d.z+Math.cos(d.face)*l],far:18}])}else if(d.by==='ring')this.due.push([d.at,'ring',{at,far:26,w:.16,own:d.own}]);else if(d.by==='splinters'&&!this.due.some(q=>q[1]==='splint'))this.due.push([d.at,'splint',{at:[d.x+Math.sin(f.face)*4,d.z+Math.cos(f.face)*4],far:24,own:d.own}])}
  else if(k==='draws')S('draught',{far:30});
  else if(k==='contact'){const n=d.by;this.warned=null;if(n==='beam'){this.douse();this.light=S('beam',{far:32,vary:0})}else if(n==='knock')S('fist',{pick:d.index,far:28,w:.18,vary:.02});else if(n==='brace'){if(d.index!==undefined)S('jet',{far:28})}else S(n==='pull'?'slam':n,{far:30,w:.18})}
  else if(k==='turns')S('jet',{g:.55,r:1.15});
  else if(k==='swells')/* the next jets */S('warn_again',{far:30,vary:0,r:this.wind.warn_again/(W.brace.shown+.22)||1,g:.9});
  else if(k==='beam_off')this.douse();
  else if(k==='rises')S('rise',{vary:0,r:1.25/W.fall.rise});
  else if(k==='breaks'){this.unwarn();this.douse();S('breaks',{far:32,w:.18,vary:0})}
  else if(k==='bursts'){this.warned=null;S(d.phase>1?'rage':'tear',{far:40,w:.22,vary:0})}
  else if(k==='dies'){this.unwarn();this.douse();this.hush(this.flame,.5);this.flame=null;this.due=[];S('die',{far:36,w:.18,vary:0})}}
 // steps, knocks, and iron that is never quite still
 heard(e,m){const f=m.f,p=e.position||f,n=e.name,at=[p.x,p.z],s=e.strength??.5;
  if(n==='footstep'){/* a foot shifted within a blow is only a scrape; the later the fight, the heavier he treads */if(!e.both&&s>.08)this.say('step',{at,g:cl(.35+1.1*s,0,1.15)*(1+.1*m.phase),r:1-.05*m.phase,far:15+2*m.phase,w:.09,vary:.06})}
  else if(n==='knocks'){if(f.state==='answer'){this.say('rap',{at,pick:e.index,far:26,w:.18,vary:.02});/* each knock shakes more loose */if(e.index)this.say('settle',{at,g:.4+.25*e.index,far:20,w:.14,wait:.16,vary:.05})}}
  else if(n==='closes'){/* the wake has its own; a small give of the leaves is only iron */if(f.state==='wake'||f.dead)return;if(s>=.5)this.say('shut',{at,g:.45+.5*cl(s,0,1.1),far:22,w:.12});else this.say('settle',{at,g:.5+1.6*s,far:14,w:.1,vary:.06})}
  else if(n==='chains'){if(this.c&&this.c.currentTime-(this.rang??-9)>2.6&&!f.dead){this.rang=this.c.currentTime;this.say('settle',{at,g:.35+.4*cl(s),far:12,w:.1,vary:.08})}}
  else if(n==='crashes'){this.say('fall',{at,g:1.05,far:36,w:.24,vary:0});this.say('ash',{at,far:26,w:.14,vary:0,wait:2.1});/* the kilns give their fire back to him, it goes up in one column, and the hall is quiet (door-fx.js, grave) */this.say('draught',{at,g:.9,far:36,w:.24,vary:0,r:.82,wait:.7});this.say('jet',{at,g:1.15,far:36,w:.24,vary:0,r:.68,wait:2.3})}}
 struck({x,z,crit,soft}){const at=[x,z];/* the weapon's own sound on wood takes the place of the first (weapons-fight.js, MET); the hollow of him stays */this.say(soft?'burn':'hit',{at,g:crit?1.25:1,r:crit?.9:1,far:16,w:.09,vary:.05});if(crit||!soft)this.say(soft?'burn':'rap',{at,g:crit?.55:.34,r:crit?1:1.12,far:16,w:.1})}
 cue(n){if(n==='creak')this.say('settle',{g:.9,far:14,pick:1})}
 beds(m,dt){const f=m.f;if(!(dt>0)||!this.c)return;
  if(this.due.length){const L=this.due;this.due=[];for(const q of L){if(m.t<q[0]){this.due.push(q);continue}/* it was called off before its hour */if(q[2].own!==undefined&&!m.zones.some(z=>z.own===q[2].own))continue;this.say(q[1],q[2])}}
  /* the furnace: wide open when he is, behind the cracks when he burns, a breath of it when he sleeps */const want=f.dead?0:m.soft?1:m.phase>1?.42:f.state==='sleep'?.16:m.phase?.24:.1,d=Math.hypot(f.x-this.x,f.z-this.z);if(!this.flame){if(want<=0||!this.loop)return;const s=this.flame=this.say('fire',{g:.0001,far:16,vary:0,w:.12});if(!s)return;s.loop=true;[s.loopStart,s.loopEnd]=this.loop;s.onended=()=>{this.own.delete(s);this.live--;if(this.flame===s)this.flame=null}}
  this.flame.vol.setTargetAtTime(want/(1+(d/16)**1.8),this.c.currentTime,want>.5?.05:.25)}
}
