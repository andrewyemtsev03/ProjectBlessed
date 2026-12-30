// How the sting-tailed beast sounds (id scorpion): a starved, eyeless hound of seven metres that hunts by nose and ear, with a tail of shell. Three calls, for fight-scorpion.js (whose rules, scorpion-rules.js, are read here by their own words):
//   told(k, d, m, W)   everything the rules tell, 'state' too ({s, ...}). m: the rules' beast, W: SCORPION. A warning is played as fast as its wind-up is long, so the numbers may change
//   beds(m, dt)        once a step after m.step(): breath, sniffing, a low growl and the tail between blows; the sting being torn out. Not called while paused or frozen
//   cue(name, {x, z, k, stone, open, tail})   what only the body or the fight knows: 'step' a paw comes down, 'hit' steel on it (k 1: a crit, open: it lies open, tail: on the shell), 'fall' the body is down, 'snarl' it bares its teeth for T seconds
//   drop()             everything of its own stops
// Files: snd/scorpion/ (sounds.json is the list), made by tools/vista/sound/scorpion/. Loudness is settled in the files.
import {FightSound} from './fight-snd.js';
const R=Math.random,cl=(x,a=0,b=1)=>Math.max(a,Math.min(b,x)),DIR=new URL('../snd/scorpion/',import.meta.url),QUIET=['sleep','stalk','home','snapped','raked','lashed','stuck','spent','landed'];
// the state that begins a blow -> [sound, seconds of its wind-up]
const WARN={snap:(d,W)=>d.again?['warn_again',W.snap.again]:['warn_snap',W.snap.wind],rake:(d,W)=>d.again?['warn_swipe',W.rake.again]:['warn_rake',W.rake.wind],lash:(d,W)=>['warn_lash',W.lash.wind],sting:(d,W)=>['warn_sting',W.sting.wind],crouch:(d,W)=>['warn_pounce',W.pounce.wind],brace:(d,W)=>['warn_charge',W.charge.wind]};
export class ScorpionSound extends FightSound{
 constructor(ear){super(ear);this.own=new Set();this.wind={};this.rest=2;this.ready=fetch(new URL('sounds.json',DIR)).then(r=>r.json()).then(L=>Promise.all(L.map(l=>{const n=l.group,k=n+(this.list[n]||0);this.list[n]=(this.list[n]||0)+1;if(l.wind)this.wind[n]=l.wind;return fetch(new URL(l.file,DIR)).then(r=>r.ok?r.arrayBuffer():Promise.reject(Error(r.status+' '+l.file))).then(b=>{this.raw[k]=b;if(this.c)return this.dec(k)})}))).then(()=>true).catch(e=>{console.warn('scorpion-sound: '+e.message);return false})}
 say(n,o){const s=this.play(n,o);if(s){this.own.add(s);const e=s.onended;s.onended=()=>{this.own.delete(s);e?.()}}return s}
 hush(s,t=.03){if(!s)return;const T=this.c.currentTime;s.vol.cancelScheduledValues(T);s.vol.setTargetAtTime(0,T,t);try{s.stop(T+t*7)}catch{}}
 // a warning that is off, and the breath it drew before one: there is one throat
 unwarn(){this.hush(this.warned);this.warned=null}
 still(){this.hush(this.idle,.05);this.idle=null}
 drop(){super.drop();for(const s of this.own||[])this.hush(s,.04);this.warned=this.idle=this.sting=null}
 told(k,d={},m,W){const f=m.f,at=[f.x,f.z],S=(n,o)=>this.say(n,{at,far:22,w:.1,...o});
  if(k==='state'){const s=d.s;if(!QUIET.includes(s))this.still();if(['stagger','seized','die'].includes(s))this.unwarn();
   if(WARN[s]){const [n,sec]=WARN[s](d,W);this.unwarn();/* a warning has to be heard from anywhere in the arena */this.warned=S(n,{far:32,w:.08,vary:0,r:cl((this.wind[n]||sec)/(sec*m.wind),.7,1.6)})}
   else if(s==='snapping')S('jaws',{far:26});else if(s==='raking')this.claws(m,1);else if(s==='lashing')S('lash',{at:[f.x-Math.sin(f.face)*2.5,f.z-Math.cos(f.face)*2.5],far:24});else if(s==='stab')S('whip',{far:26,w:.05,r:1.05});else if(s==='leap')S('leap',{far:26});else if(s==='rush')S('rush',{far:26});else if(s==='spent')d.wall?S('crash',{far:28,w:.16}):this.claws(m,.5);else if(s==='stagger')S('hurt',{far:26});
   this.rest=Math.max(this.rest,.3)}
  else if(k==='wake'){this.still();S('wake',{far:28,vary:0})}else if(k==='land'){const x=d.x??f.x,z=d.z??f.z;S(d.stone??m.H.stone(x,z)?'land_stone':'land_sand',{at:[x,z],far:32,w:.16})}else if(k==='struck'){S(d.stone?'sting_stone':'sting_sand',{at:[d.x,d.z],far:28,w:.14});this.sting=d}else if(k==='fury')S('fury',{far:30,wait:.12});else if(k==='dies'){this.unwarn();this.still();S('die',{far:34,w:.14,vary:0})}else if(k==='gives up')S('leaves',{far:28});else if(k==='hit'&&d.by==='charge')S('crash',{far:22,g:.5})}
 // the paw goes over the ground some way before it: is that stone or sand?
 claws(m,g){const f=m.f,x=f.x+Math.sin(f.face)*3.6,z=f.z+Math.cos(f.face)*3.6;this.say(m.H.stone(x,z)?'rake_stone':'rake_sand',{at:[x,z],g,far:24,w:.1})}
 cue(n,{x,z,k=1,stone=true,open=false,tail=false,T=1}={}){const at=x===undefined?null:[x,z];if(n==='step'){const T=this.c?.currentTime??0;/* two paws in one moment are one */if(T-(this.trod??-1)<.04)return;this.trod=T;this.say(stone?'step_stone':'step_sand',{at,g:.45+.6*cl(k),w:.06,far:15,vary:.06})}
  /* it bares its teeth between two blows, for T seconds: one of its two hound's growls, from where they are loud already, a little higher and nearer than those it hunts with. One throat: the sniffing stops, and the next blow silences it */else if(n==='snarl'){this.still();const q=this.idle=this.say('growl',{at,g:1.7,r:1.15,off:.18,far:22,w:.09,pick:this.lip=this.lip?0:2});if(q&&this.c){q.vol.setTargetAtTime(0,this.c.currentTime+T,.09);this.rest=Math.max(this.rest,T+.45)}}
  else if(n==='hit')this.say(tail?'hit_tail':open?'wound':'hit',{at,g:.8+.25*k,w:.07,far:14});else if(n==='fall')this.say('fall',{at,g:cl(k,.4,1),w:.16,far:30,vary:0})}
 beds(m,dt){const f=m.f,s=f.state,at=[f.x,f.z];if(!(dt>0))return;
  /* the sting is worked loose: loudest at the end, when it is free */if(s==='stuck'&&this.sting&&!m.stuck){this.say('pull',{at:[this.sting.x,this.sting.z],far:22});this.sting=null}else if(s!=='stuck')this.sting=null;
  if(f.dead||!QUIET.includes(s)||(this.rest-=dt)>0)return;
  /* asleep it only breathes. Hunting it sniffs and growls; spent it pants */const asleep=s==='sleep',spent=!asleep&&s!=='stalk'&&s!=='home',u=R(),n=asleep||spent?u<.85?'breath':'tail':u<.34?'sniff':u<.62?'breath':u<.82?'growl':'tail',q=this.say(n,{at,g:asleep?.55:spent?1:.9,r:asleep?.8:spent?1.18:1,far:asleep?11:16,w:.07,vary:.06});if(n!=='tail')this.idle=q;
  this.rest=(q?q.buffer.duration/q.playbackRate.value:.5)+(asleep?1.4+R()*1.6:spent?.1+R()*.2:.4+R()*1.5)}
}
