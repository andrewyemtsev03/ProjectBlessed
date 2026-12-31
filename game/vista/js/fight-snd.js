// The fight's own sounds, the painted game's recordings (snd/fight/), played in the same audio context as the storm (sound.js by way of ear.js).
// Here are the hero's and what everyone needs; an enemy brings his own list and lays his class over this one (fight-foe.js). Nothing here is musical. Rules of loudness and distance as in game/js/audio.js.
// Whoever has sounds of his own under one of these names gets both mixed. So nothing that rings may stand here: "fall" is a struck bell and the Bellwraith's alone (fight-bellwraith.js: list). Test: tools/vista/fight/death-sounds.mjs
const LIST={swing:6,crit:3,tread:6,roll:3,wound:2,fallen:1},SLOW=new Set(['knell','fallen']),R=Math.random,cl=(x,a=0,b=1)=>Math.max(a,Math.min(b,x));
export class FightSound{
 constructor(ear,{dir='',list={}}={}){this.list={...LIST,...list};this.ear=ear;this.raw={};this.buf={};this.last={};this.rises=[];this.live=0;this.n={};for(const [k,c] of Object.entries(this.list))for(let i=0;i<c;i++){const f=`${k in LIST?'':dir}${k}${i}.${SLOW.has(k)?'mp3':'wav'}`;fetch(new URL('../snd/fight/'+f,import.meta.url)).then(r=>r.ok?r.arrayBuffer():null).then(b=>{if(b){this.raw[k+i]=b;if(this.a)this.dec(k+i)}}).catch(()=>{});}const a=ear.s?.early;if(a)this.join(a)}
 dec(k){const b=this.raw[k];delete this.raw[k];this.a.decodeAudioData(b).then(x=>this.buf[k]=x).catch(()=>{})}
 // its desk, the recordings and the echo: while the page loads (sound.js: early), long before anything may be heard. c, the context to play with, is there only once the storm has begun
 join(c){this.a=c;const g=v=>{const n=c.createGain();n.gain.value=v;return n},lim=this.lim=c.createDynamicsCompressor();lim.threshold.value=-6;lim.ratio.value=14;lim.knee.value=4;lim.attack.value=.001;lim.release.value=.12;this.out=g(1);this.out.connect(lim);lim.connect(this.ear.s.out||c.destination)/* the storm's own way out, which keeps the two together from clipping */;
   // the gorge answers: late slaps off the far wall and a dark tail, made of noise
   let ir=null;if(!this.indoors){const N=c.sampleRate*3.4|0;ir=c.createBuffer(2,N,c.sampleRate);for(let q=0;q<2;q++){const d=ir.getChannelData(q);let lp=0;for(let i=0;i<N;i++){const t=i/c.sampleRate;let e=.10*Math.exp(-t*1.7)*cl(t/.06);for(const [s,a] of [[.13+q*.02,.8],[.29,.5+q*.1],[.47-q*.03,.35],[.8,.2]])if(t>s)e+=a*Math.exp(-(t-s)*26);lp+=(R()*2-1-lp)*(.42*Math.exp(-t*1.2)+.05);d[i]=lp*e*cl((3.4-t)*3);}}}
   this.send=g(.9);if(this.indoors){/* a place with a room of its own (sound.js: echo) answers instead of the gorge */this.send.gain.value=1.4;this.send.connect(this.ear.s.echo)}else{const cv=c.createConvolver();cv.buffer=ir;this.send.connect(cv);cv.connect(this.out)}}
 // called every frame: plays as soon as the storm's context has begun
 step(p,rig){this.y=p.y;const c=this.ear.s.context;if(!this.a&&c)this.join(c);if(this.a)for(const k in this.raw)this.dec(k);if(c)this.c=c;
  if(this.c)this.out.gain.setTargetAtTime(this.ear.off||document.hidden?0:.92*(this.quieted??1)/* fate holds its breath: fate-execute.js */,c.currentTime,this.quieted<1?.03:.05*(this.quieted?.3:1));this.x=p.x;this.z=p.z;const e=rig.cam.matrixWorld.elements,l=Math.hypot(e[0],e[2])||1;this.rx=e[0]/l;this.rz=e[2]/l;}
 play(n,{at=null,g=1,r=1,w=.08,off=0,far=9,pick=-1,wait=0,vary=.035}={}){this.n[n]=(this.n[n]||0)+1;const c=this.c,N=this.list[n];if(!c||c.state!=='running'||this.live>36)return null;let i=pick;if(i<0){i=R()*N|0;if(N>1&&i===this.last[n])i=(i+1)%N}this.last[n]=i;const b=this.buf[n+i];if(!b)return null;
  const T=c.currentTime+wait,s=c.createBufferSource(),G=c.createGain();s.buffer=b;s.playbackRate.value=r*(1+(R()*2-1)*vary);let end=s,pan=0,v=g*(1+(R()*2-1)*.1);if(at){const dx=at[0]-this.x,dz=at[1]-this.z,d=Math.hypot(dx,dz);if(d>far*4.5)return null;v/=1+(d/far)**1.8;w*=1+d/12;pan=cl((dx*this.rx+dz*this.rz)/11,-.7,.7);if(d>7){const f=c.createBiquadFilter();f.type='lowpass';f.Q.value=.2;f.frequency.value=Math.max(3500,19000*Math.exp(-(d-7)/20));s.connect(f);end=f}}
  G.gain.value=v;const o=c.createStereoPanner();o.pan.value=pan;end.connect(G);G.connect(o);o.connect(this.out);const S=c.createGain();S.gain.value=w*1.6;o.connect(S);S.connect(this.send);this.live++;s.vol=G.gain;s.onended=()=>{this.live--;G.disconnect();o.disconnect();S.disconnect()};s.start(T,off);return s}
 get indoors(){return!!(this.ear.w.place.hear?.place&&this.ear.s.echo)}
 // A floor that lies under water has recordings of its own, which the storm's sounds play (sound.js: splash; his steps come by way of ear.js). There these take the place of roll, fall and tread, so that nothing is heard twice
 get wet(){return this.ear.w.place.under?.(this.x,this.z)==='water'}
 wade(kind,weight=1,at){this.ear.tell('splash',kind,{pos:at?[at[0],this.y??0,at[1]]:[this.x,this.y??0,this.z],weight})}
 // what the hero's own body does, at the moment his clip has it (hero.js: events). On dry ground nothing is said here
 body(n,o){if(!this.wet)return;if(n==='body_down'&&!(o.clip==='land_hard'&&o.time>0))this.wade('fall',o.clip==='death'?1:1.25);else if(n==='slides')this.wade('slide');else if(n==='hand_down')this.wade('rise');else if(n==='skids')this.wade('drag',1.2)}
 // the swell that leads into a blow and ends exactly on it
 raise(sec,n,at,first){const s=Math.min(1,sec),q=this.play('raise',{at,pick:cl(n,0,2),off:1-s,w:.1,far:11,vary:0,wait:sec-s});if(first)this.play('haul',{at,w:.06,far:9});if(q)this.rises.push({q,t:this.c.currentTime,left:s,r:1})}
 hold(sec){if(!this.c)return;const T=this.c.currentTime;this.rises=this.rises.filter(o=>{const left=o.left-(T-o.t)*o.r;if(left<=.004)return false;o.r=left/(left/o.r+sec);o.left=left;o.t=T;o.q.playbackRate.setValueAtTime(o.r,T);return true})}
 drop(){for(const o of this.rises)o.q.vol.setTargetAtTime(0,this.c.currentTime,.03);this.rises=[]}
 swing(d){this.sw=((this.sw||0)+1+(R()*2|0))%3;this.play('swing',{pick:(d>0?0:3)+this.sw,w:.05})}
 // a heavy body comes down: his own "fall". Silent for whoever brings none
 thud(v,at){const T=performance.now()/1e3;if(v<.16||T-(this.ft||0)<.12)return;this.ft=T;if(this.wet)return this.wade('fall',.3+v,at);this.play('fall',{at,g:.2+v*.9,w:.16,far:10,vary:.02})}
 tread(at){this.play('tread',{at,w:.06,far:7.5,vary:.05})}dodge(){this.wet?this.wade('roll'):this.play('roll',{w:.05})}wound(){this.play('wound',{w:.06})}fallen(){this.play('fallen',{w:.15,vary:0})}
}
