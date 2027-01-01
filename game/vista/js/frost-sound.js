// How The Still Heart (frost_bind) sounds: he draws the cold in with one deep breath and blows it out, long and harsh, with ice crackling in it; a crack as each one stands still, ice breaking when a frozen one dies, next to nothing when it lets go.
//   const frost = new FrostSound(F.snd)      F.snd: the fight's own sound (fight-snd.js). Its context, mute, distance and echo are used, and nothing is needed every frame
//   frost.draws({x, z})                      he begins to draw it in. It is made for the .28 s of his clip (js/still-breath.js)      frost.hush()   he was broken off before it left him
//   frost.cast({x, z})                       the breath leaves his mouth, whether it meets anyone or not
//   frost.freeze({id, x, z, big})            one stands frozen. big: a boss
//   frost.shatter({id, x, z, big})           he dies while frozen: where he stood before the throw. Silent for one who is not frozen (any more)
//   frost.thaw({id, x, z})                   a survivor's second is over
//   frost.clear()   the fight begins anew: all of it stops, nobody is frozen      frost.dispose()   gone for good      frost.n: how often each sound was started, frost.live: voices now
// Loudness does not add up. What comes within one frame is gathered into one event: one main sound, larger (not louder) for three or more, and a few light pieces to its sides. What follows within a few tenths steps back (heat).
// Files: snd/frost/, made by tools/vista/sound/frost/. Loudness is settled there.
import {held} from './unheard.js';
const SET={draw:2,rush:2,breath:held('still-heart')?0:3/* his own, a man's, pressed out under the frost (tools/vista/sound/real/) */,freeze:4,shatter:4,many:2,shard:4,thaw:3},FAR=12,BREAKS=.06/* so long the crack runs through him before he flies apart (fight-dead.js: ICE) */,R=Math.random,cl=(x,a=0,b=1)=>Math.max(a,Math.min(b,x));
let files=null;/* read and decoded once for a page, before there is a context: a decoded sound plays in any */
const load=()=>files??=(async()=>{const c=new OfflineAudioContext(1,1,44100),o={};await Promise.all(Object.entries(SET).flatMap(([k,n])=>Array.from({length:n},async(_,i)=>{try{const r=await fetch(new URL(`../snd/frost/${k}${i}.wav`,import.meta.url));if(!r.ok)throw Error(r.status);o[k+i]=await c.decodeAudioData(await r.arrayBuffer())}catch(e){console.warn(`frost-sound: ${k}${i}: ${e.message}`)}})));return o})();
export class FrostSound{
 constructor(snd){this.snd=snd;this.buf={};this.ready=load().then(b=>{this.buf=b});this.n={};this.last={};this.voices=new Set();this.frozen=new Set();this.wait={freeze:[],shatter:[],thaw:[]};this.heat={};this.turn=0;this.gone=false}
 get live(){return this.voices.size}
 draws(at){if(!this.gone)this.drawn=this.play('draw',at,{w:.05,vary:.02})}
 hush(){const v=this.drawn,T=this.snd.c?.currentTime??0;this.drawn=null;if(v&&this.voices.has(v)){v.G.gain.setTargetAtTime(0,T,.012);try{v.s.stop(T+.08)}catch{}}}
 cast(at){this.drawn=null;if(!this.gone){if(!held('still-heart'))this.play('breath',at,{w:.05,vary:.03});this.play('rush',at,{w:.12})}}
 freeze(e){if(this.gone||this.frozen.has(e.id))return;this.frozen.add(e.id);this.tell('freeze',e)}
 shatter(e){if(!this.gone&&this.frozen.delete(e.id))this.tell('shatter',e)}
 thaw(e){if(!this.gone&&this.frozen.delete(e.id))this.tell('thaw',e)}
 clear(){this.turn++;this.frozen.clear();for(const k in this.wait)this.wait[k]=[];this.heat={};const T=this.snd.c?.currentTime??0;for(const v of this.voices){v.G.gain.cancelScheduledValues(T);v.G.gain.setTargetAtTime(0,T,.012);try{v.s.stop(T+.08)}catch{}}}
 dispose(){this.clear();this.gone=true}
 // ---- gathered until the frame's own work is done, then heard at once
 tell(k,e){const q=this.wait[k];q.push({x:e.x,z:e.z,big:!!e.big});if(q.length===1){const t=this.turn;queueMicrotask(()=>{if(t!==this.turn)return;this.wait[k]=[];this[k+'s'](q.sort((a,b)=>this.away(a)-this.away(b)))})}}
 // how much of the same has just been heard: 0 nothing, 1 a full one this moment. Gives back what is left for the next, and counts it
 room(k,fall){const T=this.snd.c?.currentTime??0,o=this.heat[k],h=o?o.h*Math.exp(-(T-o.T)/fall):0;this.heat[k]={h:h+1,T};return h}
 freezes(q){const h=this.room('freeze',.12),g=1/(1+h*1.1),big=q.some(e=>e.big);this.play('freeze',q[0],{g:g*(big?1.15:1),r:big?.74:1});this.sides('freeze',q,g*.62,big&&q.length===1?1:0,big?.62:1.06)}
 shatters(q){const h=this.room('shatter',.16),g=1/(1+h*1.3),big=q.some(e=>e.big),n=q.length;if(h>1.6)return this.play('shard',q[0],{g:g*1.7});
  if((n>2||big)&&h<.5){const c={x:0,z:0};for(const e of q){c.x+=e.x/n;c.z+=e.z/n}this.play('many',c,{g,r:big?.86:1,w:.16,vary:.02,wait:BREAKS})}else this.play('shatter',q[0],{g,w:.12,r:1.06,wait:BREAKS});
  /* a hard, glassy crack before it, at once; then the small pieces that hop and slide over the stones, fewer and fainter. All of it breaking ice, none of it a tone */this.play('shard',q[0],{g:g*.85,r:1.55,w:.05});if(h<.5)for(let i=0;i<5;i++)if(this.live<20)this.play('shard',q[i%n],{g:g*.42*(1-i*.15),r:1.25+.55*R(),wait:BREAKS+.10+i*.085+R()*.06,vary:.12,w:.05});this.sides('shard',q,g*.9)}
 thaws(q){if(this.room('thaw',.1)<.5)this.play('thaw',q[0],{w:.02})}
 // up to three of the others, each from where he stands and a moment later; together never more than one of them
 sides(k,q,g,extra=0,r=1){const m=Math.min(3,q.length-1+extra);for(let i=0;i<m;i++)if(this.live<20)this.play(k,q[(i+1)*Math.max(1,(q.length-1)/m|0)]||q[0],{g:g/Math.sqrt(m),r,wait:.018+i*.03+R()*.014})}
 away(e){return Math.hypot(e.x-(this.snd.x??0),e.z-(this.snd.z??0))||0}
 play(k,at,{g=1,r=1,w=.08,wait=0,vary=.04}={}){const S=this.snd,c=S.c;if(!c||!S.out||c.state!=='running')return;let i=R()*SET[k]|0;if(i===this.last[k])i=(i+1)%SET[k];const b=this.buf[k+i];if(!b)return;this.last[k]=i;
  const s=c.createBufferSource(),G=c.createGain(),P=c.createStereoPanner(),E=c.createGain(),d=this.away(at);if(d>FAR*4)return;this.n[k]=(this.n[k]||0)+1;s.buffer=b;s.playbackRate.value=r*(1+(R()*2-1)*vary);G.gain.value=g/(1+(d/FAR)**1.8);P.pan.value=cl(((at.x-S.x)*S.rx+(at.z-S.z)*S.rz)/11,-.7,.7)||0;E.gain.value=w*(1+d/12)*1.6;
  let end=s,f=null;if(d>7){f=c.createBiquadFilter();f.type='lowpass';f.Q.value=.2;f.frequency.value=Math.max(4000,19000*Math.exp(-(d-7)/20));s.connect(f);end=f}end.connect(G);G.connect(P);P.connect(S.out);if(S.send){P.connect(E);E.connect(S.send)}
  const v={s,G};this.voices.add(v);s.onended=()=>{this.voices.delete(v);for(const n of [s,f,G,P,E])n?.disconnect()};s.start(c.currentTime+wait);return v}
}
