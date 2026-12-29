// How the great scorpion sounds: shell, bone, stone, sand and pressed air. It has no voice. Three calls, for fight-scorpion.js (whose rules, scorpion-rules.js, are read here by their own words):
//   told(k, d, m, W)   everything the rules tell, 'state' too ({s, ...}). m: the Scorpion, W: SCORPION. A warning is played as fast as its wind-up is long, so the numbers may change
//   beds(m, dt)        once a step after m.step(): the digging that follows the ridge, plates and mouthparts between blows. Not called (paused, frozen) the digging falls silent by itself
//   cue(name, {x, z, k, stone, open})   what only the body or the fight knows: 'step' a leg comes down, 'hit' steel on it (k 1: a crit, open: it lies open), 'fall' the body is down
//   drop()             everything of its own stops
// Files: snd/scorpion/ (sounds.json is the list), made by tools/vista/sound/scorpion/. Loudness is settled in the files.
import {FightSound} from './fight-snd.js';
const R=Math.random,cl=(x,a=0,b=1)=>Math.max(a,Math.min(b,x)),DIR=new URL('../snd/scorpion/',import.meta.url),QUIET=['sleep','stalk','home','snapped','swept','stuck','spent','seized'];
// the state that begins a blow -> [sound, seconds of its wind-up]
const WARN={snap:(d,W)=>d.again?['warn_again',W.snap.again]:['warn_snap',W.snap.wind],sweep:(d,W)=>['warn_sweep',W.sweep.wind],sting:(d,W)=>['warn_sting',W.sting.wind],brace:(d,W)=>['warn_charge',W.charge.wind],swell:(d,W)=>['swell',W.burrow.swell/* its length does not go with fury */,1]};
export class ScorpionSound extends FightSound{
 constructor(ear){super(ear);this.own=new Set();this.wind={};this.loopAt={};this.rest=2;this.pick=1;this.ready=fetch(new URL('sounds.json',DIR)).then(r=>r.json()).then(L=>Promise.all(L.map(l=>{const n=l.group,k=n+(this.list[n]||0);this.list[n]=(this.list[n]||0)+1;if(l.wind)this.wind[n]=l.wind;if(l.loop)this.loopAt=l.loop;return fetch(new URL(l.file,DIR)).then(r=>r.ok?r.arrayBuffer():Promise.reject(Error(r.status+' '+l.file))).then(b=>{this.raw[k]=b;if(this.c)return this.dec(k)})}))).then(()=>true).catch(e=>{console.warn('scorpion-sound: '+e.message);return false})}
 say(n,o){const s=this.play(n,o);if(s){this.own.add(s);const e=s.onended;s.onended=()=>{this.own.delete(s);e?.()}}return s}
 hush(s,t=.03){if(!s)return;const T=this.c.currentTime;s.vol.cancelScheduledValues(T);s.vol.setTargetAtTime(0,T,t);try{s.stop(T+t*7)}catch{}}
 unwarn(){this.hush(this.warned);this.warned=null}
 drop(){super.drop();for(const s of this.own||[])this.hush(s,.04);this.warned=null;this.dig(0)}
 told(k,d={},m,W){const f=m.f,at=[f.x,f.z],S=(n,o)=>this.say(n,{at,far:22,w:.1,...o});
  if(k==='state'){const s=d.s;if(['stagger','seized','die'].includes(s))this.unwarn();
   if(WARN[s]){const [n,sec,own]=WARN[s](d,W);this.unwarn();/* a warning has to be heard from anywhere in the arena */this.warned=S(n,{far:32,w:.08,vary:0,r:cl((this.wind[n]||sec)/(sec*(own?1:m.wind)),.7,1.6)})}
   else if(s==='snapping')S('snap',{far:26});else if(s==='sweeping')this.scrape(m,1);else if(s==='stab')S('whip',{far:26,w:.05,r:1.05});else if(s==='rush')S('rush',{far:26});else if(s==='spent')d.wall?S('crash',{far:28,w:.16}):this.scrape(m,.55);else if(s==='dive')S('dive',{far:24,vary:0,r:cl(.95/W.burrow.dive,.8,1.25)});else if(s==='stagger')S('hurt',{far:26});
   
   this.rest=Math.max(this.rest,.35)}
  else if(k==='wake')S('wake',{far:28,vary:0});else if(k==='struck'){S(d.stone?'sting_stone':'sting_sand',{at:[d.x,d.z],far:28,w:.14});this.sting=d}else if(k==='erupt')S('erupt',{at:[d.x,d.z],far:34,w:.18});else if(k==='fury')S('fury',{far:30,wait:.12});else if(k==='dies'){this.unwarn();S('die',{far:34,w:.14,vary:0})}else if(k==='gives up')S('leaves',{far:28});else if(k==='hit'&&d.by==='charge')S('crash',{far:22,g:.5})}
 // the pincer goes over the ground some way before it: is that stone or sand?
 scrape(m,g){const f=m.f,x=f.x+Math.sin(f.face)*3.4,z=f.z+Math.cos(f.face)*3.4;this.say(m.H.stone(x,z)?'scrape_stone':'scrape_sand',{at:[x,z],g,far:24,w:.1})}
 cue(n,{x,z,k=1,stone=true,open=false}={}){const at=x===undefined?null:[x,z];if(n==='step'){const T=this.c?.currentTime??0;/* eight legs: two in one moment are one */if(T-(this.trod??-1)<.03)return;this.trod=T;this.say(stone?'step_stone':'step_sand',{at,g:.45+.6*cl(k),w:.06,far:15,vary:.07})}
  else if(n==='hit')this.say(open?'crack':'hit',{at,g:.8+.25*k,w:.07,far:14});else if(n==='fall')this.say('fall',{at,g:cl(k,.4,1),w:.16,far:30,vary:0})}
 beds(m,dt){const f=m.f,s=f.state,at=[f.x,f.z];if(!(dt>0))return;
  /* the tail is worked loose: the pull is loudest at its end, when it is free */if(s==='stuck'&&this.sting&&!m.stuck){this.say('pull',{at:[this.sting.x,this.sting.z],far:22});this.sting=null}else if(s!=='stuck')this.sting=null;
  this.dig(s==='ridge'?1:s==='dive'?.8*cl((f.deep-.45)*1.8):s==='swell'?.45:0,at);
  if(f.dead||!QUIET.includes(s))return;if((this.rest-=dt)>0)return;const asleep=s==='sleep';this.pick=!this.pick||R()<.25;/* now the plates, now the mouth */this.say(this.pick?'creak':'click',{at,g:asleep?.5:.9,r:asleep?.85:1,far:asleep?10:15,w:.08,vary:.09});this.rest=asleep?3+R()*4:.9+R()*1.9}
 // the loop under the sand. Each call writes its end into the clock beforehand, so whatever stops the fight stops it too
 dig(v,at){const c=this.c;let L=this.digs;if(!c)return;const T=c.currentTime;if(!L){const b=this.buf.dig0;if(v<.01||!b||c.state!=='running')return;const q=c.createBufferSource(),F=c.createBiquadFilter(),G=c.createGain(),P=c.createStereoPanner(),S=c.createGain(),[a,z]=this.loopAt;q.buffer=b;q.loop=true;q.loopStart=a;q.loopEnd=z;F.type='lowpass';F.Q.value=.2;G.gain.value=0;S.gain.value=.16;q.connect(F);F.connect(G);G.connect(P);P.connect(this.out);P.connect(S);S.connect(this.send);q.start(T,a+R()*(z-a));L=this.digs={q,F,G,P,S};this.n.dig=(this.n.dig||0)+1;q.onended=()=>{for(const x of [F,G,P,S])x.disconnect()}}
  const g=L.G.gain;g.cancelScheduledValues(T);if(v<.01){this.digs=null;g.setTargetAtTime(0,T,.07);L.q.stop(T+.6);return}
  const dx=at[0]-this.x,dz=at[1]-this.z,d=Math.hypot(dx,dz),e=v/(1+(d/20)**1.8);g.setTargetAtTime(e,T,.08);g.setTargetAtTime(0,T+.3,.1);L.F.frequency.setTargetAtTime(Math.max(1800,15000*Math.exp(-Math.max(0,d-4)/12)),T,.1);L.P.pan.setTargetAtTime(cl((dx*this.rx+dz*this.rz)/11,-.7,.7),T,.08)}
}
