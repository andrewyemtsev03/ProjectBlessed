// FATE, as one sees it on the WebGPU version: PALE FIRE, cold, the colour of pearl and candle smoke. FateFx is the Cinder Maw's own machine (maw-fx.js: the same fan, the same moments, the same calls) with another fire in it; and the same fire takes whoever fate takes. js/scattergun-fx.js makes one beside the Chaos one.
//   const fx=await FateFx.load(world)                             shot, lick, breath, tear, bit, step, clear: as in maw-fx.js. Nothing of it stays on the ground, and nothing in the air longer than LIFE
//   fx.vanish({x,y,z,h,r,takes})                                  the fire that eats somebody (fate-execute.js), in `takes` seconds. y: the ground under him, h: how tall, r: how far round. Gives {end()}: put it out, he is let go
//   fx.flare({x,y,z,r})                                           a brief flare of it at one spot: what a boss gets
//   fx.flank({x,y,z,face,r,h,thick,low,ground,follow})            and on a great beast: fire that takes hold of its hide and licks up over it (fate-execute.js: great). x,y,z: the outermost of the body there, face: along it, r: half as wide as the fire, h, low: how far up and down, thick: half the body, follow(s): puts it where the beast is now
//   fx.ember(x,y,z,vx,vy,vz,T,s,hot,rise,wait)                    one ember that rises and goes out
// At rest nothing is written and nothing is drawn.
import {MawFx,FATE} from './maw-fx.js';
// The colours of the fire: the pearl of maw-fx.js (FATE), warmed as candle smoke is before it, for in the blue of the night the bare pearl is steel. rose and green: only the last of a tongue has them
export const PALE={...FATE,core:[5.6,4.5,3.4],hot:[1.50,1.09,.76],body:[.275,.205,.160],edge:[.62,.58,.56],smoke:[.080,.074,.072],rose:[1.36,.78,1.06],green:[.88,1.12,.86],/* of the lamp: a white of the same strength is many times as bright to the eye as the violet of chaos, and would drown the fire that throws it */light:[.58,.55,.55]};
const paleColours=()=>new Float32Array(['core','hot','body','deep','edge','smoke','soot','glow','rose','blue','green'].flatMap(n=>[...FLAME[n],0]));
const R=Math.random,pn=()=>R()*2-1,cl=(x,a=0,b=1)=>Math.max(a,Math.min(b,x)),H='rgba16float',/* seconds until nothing is left of a shot */LIFE=1.2,/* so many of them at once */TAKES=8,/* and so many times what it takes to eat him, until the last smoke of it is gone */AFTER=1.85;
/* the fire of the gun itself: the same, a pearl that stays one where many tongues lie behind each other, and more of the soap skin at the ends (the cards keep PALE) */
export const FLAME={...PALE,core:[3.4,2.6,1.85],hot:[1.90,1.22,.82],body:[.30,.20,.150],rose:[1.42,.74,1.10],green:[.88,1.12,.90]};
export class FateFx extends MawFx{
 static KIND={el:'Fate',files:['fate-pearl','gun-stream','fate-blast','fate-spark','fate-shine','serpent-fire'],colours:paleColours,blast:['fate-pearl','fate-blast'],spark:['fate-pearl','fate-spark'],marks:false};
 make(){super.make();const g=this.g,U=GPUBufferUsage.UNIFORM;for(let i=0;i<TAKES;i++)this.B.push(g.buf('fate takes '+i,112,U));this.FB=[0,1,2].map(i=>g.buf('fate shot '+i,112,U));this.dG=g.draw('fate shine',['fate-pearl','fate-shine'],{targets:[H],blend:'mul',cull:'front'});this.w.lays.push(p=>this.shine(p))}
 shot(o){super.shot(o);this.till=this.hot=-1;/* embers all through the fan, a moment after the fire: they rise out of its smoke */const {muzzle:m,face,half,range,far}=o;for(let i=0;i<46;i++){const a=face+pn()*half,r=.7+Math.sqrt(R())*(Math.min(far,range*.85)-.7);this.ember(m[0]+Math.sin(a)*r,m[1]+pn()*.10*r,m[2]+Math.cos(a)*r,Math.sin(a)*1.4+pn()*.5,.2+R()*.6,Math.cos(a)*1.4+pn()*.5,.35+R()*.55,.0035+R()*.0045,.55+R()*.5,.5+R()*.9,.05+R()*.16)}}
 // one thing that flies: shut is how long the eye holds it; below nought, an ember, and how fast it rises
 put(...a){super.bit(...a)}
 ember(x,y,z,vx,vy,vz,T,s,hot=.8,rise=.8,wait=0){this.now+=wait;this.put(x,y,z,vx,vy,vz,Math.min(T,.95),s,hot,-rise);this.now-=wait}
 bit(x,y,z,vx,vy,vz,T,s,hot=.8,shut=.016){/* what would lie there and glow comes to nothing: fate leaves nothing on the ground */if(!vx&&!vy&&!vz){if(R()<.18)this.ember(x,y+.05+R()*.5,z,pn()*.2,.1,pn()*.2,.4+R()*.4,.003+R()*.004,hot,.4+R()*.8);return}
  if(R()<.42)this.ember(x,y,z,vx*.8,vy*.6,vz*.8,.25+Math.min(T,1)*.55,Math.min(s*1.2,.009),hot,.3+R()*.9);else this.put(x,y,z,vx,vy*.7,vz,Math.min(T,.55)*.8,s*.7,hot,shut)}
 // a spray of it: hard pale streaks, and embers among them
 tear(p,d,o){super.tear.call({bit:(...a)=>R()<.14?this.ember(...a.slice(0,6),.3+R()*.4,Math.min(a[7]*1.4,.009),a[8],.3+R()*.8):this.put(...a)},p,d,{...o,thick:o.thick*.72,speed:o.speed*1.1,life:o.life*.8,shut:o.shut?o.shut*1.3:.022})}
 // whom it takes stays in the list with the shots, but the machine of the Cinder Maw does not know such: he is taken out while it does its own
 without(fn){const V=this.all.filter(s=>s.takes);if(V.length)this.all=this.all.filter(s=>!s.takes);const r=fn();if(V.length)this.all.push(...V);return r}
 lick(at){this.without(()=>super.lick(at))}
 breath(at){this.without(()=>super.breath(at))}
 step(raw){this.without(()=>{super.step(raw);this.all=this.all.filter(s=>s.arm||s.t<LIFE)});for(const s of this.all)if(s.takes){s.t+=raw;s.follow?.(s)}this.all=this.all.filter(s=>!s.takes||s.t<s.takes*AFTER)}
 take(s){const V=this.all.filter(q=>q.takes);if(V.length>=TAKES)this.all.splice(this.all.indexOf(V[0]),1);this.all.push(s);this.low=s.y;return{end:()=>{this.all=this.all.filter(q=>q!==s)}}}
 vanish({x,y,z,h,r=.42,takes=.7,long=1,face=0}){const s=this.take({t:0,takes,x,y,z,h,r,long,face,seed:R()*20,arm:true});/* off him all the while, from the edges first; and a few when nothing else is left */for(let i=0;i<44;i++){const k=R(),a=R()*6.283,q=r*(.9-.6*k);this.ember(x+Math.sin(a)*q,y+(.1+R()*.9)*h,z+Math.cos(a)*q,Math.sin(a)*.8+pn()*.3,.3+R()*.8,Math.cos(a)*.8+pn()*.3,.30+R()*.45,.003+R()*.005,.7+R()*.4,1.0+R()*1.5,k*takes*.95)}return s}
 flare({x,y,z,r=.55}){const s=this.take({t:0,takes:.36,x,y:y-r,z,h:r*2,r,small:true,seed:R()*20,arm:true});for(let i=0;i<16;i++)this.ember(x+pn()*r*.5,y+pn()*r*.5,z+pn()*r*.5,pn()*2.2,.3+R()*1.4,pn()*2.2,.3+R()*.4,.003+R()*.005,.7+R()*.4,.6+R()*1.2,R()*.12);return s}
 flank({x,y,z,face,r,h,thick,low,ground,follow}){const s=this.take({t:0,takes:.40,x,y,z,face,r,h,thick,low,ground,follow,great:true,seed:R()*20,arm:true}),X=Math.sin(face),Z=Math.cos(face);for(let i=0;i<46;i++){const a=pn()*r,o=R()*.25;this.ember(x+X*a+Z*o,y-low*.5+R()*(low*.5+h*.6),z+Z*a-X*o,X*pn()*.7+Z*(.3+R()*1.3),.5+R()*1.6,Z*pn()*.7-X*(.3+R()*1.3),.3+R()*.42,.004+R()*.006,.7+R()*.4,.9+R()*1.4,R()*.32)}return s}
 // as the shot's own numbers lie (struct Maw), with others in them: fate-blast.wgsl, the third kind
 fill(s){const f=this.f;if(!s.takes){if(!super.fill(s))return false;if(!s.arm){f[10]=LIFE;/* its smoke spreads wider than the other's: room for it, once the flame is out */const g=.7*Math.min(1,Math.max(0,s.t-.34)*2.5);f[18]-=g;f[20]+=g;f[21]+=g*.7;f[22]+=g}return true}f.fill(0);if(s.great){const m=s.r*1.3+.1,g=s.ground-s.y;f.set([s.x,s.y,s.z,s.t,Math.sin(s.face),Math.cos(s.face),s.r,s.seed,s.h,2,s.takes,this.day,s.thick,g,s.low,1,-m,Math.max(g+.05,-s.low-.35),-2.2*s.thick,0,m,s.h*1.15,.8,0,0,0,0,-1]);s.box=[s.x,s.y,s.z,f[4],f[5]];return true}/* late there is only smoke, and it is wider */const m=s.r*(1.5+.9*Math.min(1,Math.max(0,s.t/s.takes-.7)*2))+.1;const l=s.long||1,ml=m*l;f.set([s.x,s.y,s.z,s.t,Math.sin(s.face||0),Math.cos(s.face||0),s.r,s.seed,s.h,s.small?1:0,s.takes,this.day,l,0,0,1,-ml,-.05,-m,0,ml,s.h+(s.small?.5:1.15),m,0,0,0,0,-1]);s.box=[s.x,s.y,s.z,f[4],f[5]];return true}
 // the light of a shot on what stands round it, on every pixel
 shine(p){if(!this.all.length||!this.dG.p)return;let i=0;for(const s of this.all)if(!s.arm&&s.t<.55&&i<this.FB.length&&this.fill(s)){const A=this.FB[i++];this.g.d.queue.writeBuffer(A,0,this.f);this.dG.use(p,{A,CH:this.CH,tD:this.w.pipe.gD});p.draw(36)}}
 get light(){return PALE.light}
}
