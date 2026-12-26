// The fight's own sounds, the painted game's recordings (snd/fight/), played in the same audio context as the storm (sound.js by way of ear.js).
// The Bellwraith is only ever bell and metal, and nothing here is musical. Rules of loudness and distance as in game/js/audio.js.
const LIST={toll:3,tollc:3,knell:2,dent:5,clank:5,raise:3,haul:3,swing:6,crit:3,tread:6,roll:3,fall:3,dying:1,wound:2,fallen:1},SLOW=new Set(['knell','fallen']),R=Math.random,cl=(x,a=0,b=1)=>Math.max(a,Math.min(b,x));
export class FightSound{
 constructor(ear){this.ear=ear;this.raw={};this.buf={};this.last={};this.rises=[];this.live=0;this.n={};for(const [k,c] of Object.entries(LIST))for(let i=0;i<c;i++){const f=`${k}${i}.${SLOW.has(k)?'mp3':'wav'}`;fetch(new URL('../snd/fight/'+f,import.meta.url)).then(r=>r.ok?r.arrayBuffer():null).then(b=>{if(b){this.raw[k+i]=b;if(this.c)this.dec(k+i)}}).catch(()=>{});}}
 dec(k){const b=this.raw[k];delete this.raw[k];this.c.decodeAudioData(b).then(x=>this.buf[k]=x).catch(()=>{})}
 // called every frame: joins the storm's context as soon as there is one
 step(p,rig){const c=this.ear.s.context;if(c&&!this.c){this.c=c;const g=v=>{const n=c.createGain();n.gain.value=v;return n},lim=c.createDynamicsCompressor();lim.threshold.value=-6;lim.ratio.value=14;lim.knee.value=4;lim.attack.value=.001;lim.release.value=.12;this.out=g(1);this.out.connect(lim);lim.connect(c.destination);
   // the gorge answers: late slaps off the far wall and a dark tail, made of noise
   const N=c.sampleRate*3.4|0,ir=c.createBuffer(2,N,c.sampleRate);for(let q=0;q<2;q++){const d=ir.getChannelData(q);let lp=0;for(let i=0;i<N;i++){const t=i/c.sampleRate;let e=.10*Math.exp(-t*1.7)*cl(t/.06);for(const [s,a] of [[.13+q*.02,.8],[.29,.5+q*.1],[.47-q*.03,.35],[.8,.2]])if(t>s)e+=a*Math.exp(-(t-s)*26);lp+=(R()*2-1-lp)*(.42*Math.exp(-t*1.2)+.05);d[i]=lp*e*cl((3.4-t)*3);}}
   this.send=g(.9);const cv=c.createConvolver();cv.buffer=ir;this.send.connect(cv);cv.connect(this.out);for(const k of Object.keys(this.raw))this.dec(k);}
  if(this.c)this.out.gain.setTargetAtTime(this.ear.off||document.hidden?0:.92,c.currentTime,.05);this.x=p.x;this.z=p.z;const e=rig.cam.matrixWorld.elements,l=Math.hypot(e[0],e[2])||1;this.rx=e[0]/l;this.rz=e[2]/l;}
 play(n,{at=null,g=1,r=1,w=.08,off=0,far=9,pick=-1,wait=0,vary=.035}={}){this.n[n]=(this.n[n]||0)+1;const c=this.c,N=LIST[n];if(!c||c.state!=='running'||this.live>36)return null;let i=pick;if(i<0){i=R()*N|0;if(N>1&&i===this.last[n])i=(i+1)%N}this.last[n]=i;const b=this.buf[n+i];if(!b)return null;
  const T=c.currentTime+wait,s=c.createBufferSource(),G=c.createGain();s.buffer=b;s.playbackRate.value=r*(1+(R()*2-1)*vary);let end=s,pan=0,v=g*(1+(R()*2-1)*.1);if(at){const dx=at[0]-this.x,dz=at[1]-this.z,d=Math.hypot(dx,dz);if(d>far*4.5)return null;v/=1+(d/far)**1.8;w*=1+d/12;pan=cl((dx*this.rx+dz*this.rz)/11,-.7,.7);if(d>7){const f=c.createBiquadFilter();f.type='lowpass';f.Q.value=.2;f.frequency.value=Math.max(3500,19000*Math.exp(-(d-7)/20));s.connect(f);end=f}}
  G.gain.value=v;const o=c.createStereoPanner();o.pan.value=pan;end.connect(G);G.connect(o);o.connect(this.out);const S=c.createGain();S.gain.value=w*1.6;o.connect(S);S.connect(this.send);this.live++;s.vol=G.gain;s.onended=()=>{this.live--;G.disconnect();o.disconnect();S.disconnect()};s.start(T,off);return s}
 // the swell that leads into a blow and ends exactly on it
 raise(sec,n,at,first){const s=Math.min(1,sec),q=this.play('raise',{at,pick:cl(n,0,2),off:1-s,w:.1,far:11,vary:0,wait:sec-s});if(first)this.play('haul',{at,w:.06,far:9});if(q)this.rises.push({q,t:this.c.currentTime,left:s,r:1})}
 hold(sec){if(!this.c)return;const T=this.c.currentTime;this.rises=this.rises.filter(o=>{const left=o.left-(T-o.t)*o.r;if(left<=.004)return false;o.r=left/(left/o.r+sec);o.left=left;o.t=T;o.q.playbackRate.setValueAtTime(o.r,T);return true})}
 drop(){for(const o of this.rises)o.q.vol.setTargetAtTime(0,this.c.currentTime,.03);this.rises=[]}
 swing(d){this.sw=((this.sw||0)+1+(R()*2|0))%3;this.play('swing',{pick:(d>0?0:3)+this.sw,w:.05})}
 dent(d,at,crit){this.play('dent',{at,r:d>0?1:.944,g:crit?1.35:1,w:.14,far:14,vary:.012});if(crit)this.play('crit',{at,w:.12,far:14})}
 toll(n,crack,at,big){this.play(crack>.42?'tollc':'toll',{at,pick:n,g:.92+big*.1,w:.3,far:13,vary:.006})}
 clank(v,at){const T=performance.now()/1e3;if(v<.05||T-(this.ct||0)<.09)return;this.ct=T;this.play('clank',{at,g:.25+v*1.1,w:.1,far:7,vary:.008})}
 // his bell on the ground, struck: the blow, the bronze that is still in it, and the clapper falling about inside. Metal only
 struck(d,at,crack){this.dent(d,at,false);this.play('tollc',{at,g:.34,w:.26,far:12,r:1.06,vary:.03});this.play('clank',{at,g:.55,w:.12,far:8,wait:.09+R()*.05,vary:.02});this.play('fall',{at,g:.45,w:.14,far:10,vary:.03});void crack}
 // the bell against the wall of the crevasse, on its way down
 rock(v,at){this.play('dent',{at,g:1.1*v,w:.4,far:16,r:.9,vary:.01});this.play('knell',{at,pick:v>.8?1:0,g:.85*v,w:.4,far:16,vary:0})}
 thud(v,at){const T=performance.now()/1e3;if(v<.16||T-(this.ft||0)<.12)return;this.ft=T;this.play('fall',{at,g:.2+v*.9,w:.16,far:10,vary:.02})}
 tread(at){this.play('tread',{at,w:.06,far:7.5,vary:.05})}dodge(){this.play('roll',{w:.05})}wound(){this.play('wound',{w:.06})}fallen(){this.play('fallen',{w:.15,vary:0})}
 dying(at){this.play('dying',{at,w:.3,far:15,vary:0})}knell(at){this.play('knell',{at,pick:1,g:.8,w:.35,far:14,vary:0})}
}
