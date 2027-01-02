// The Mason (id: mason) in the fight: his clips, his blocks as things nobody walks through, every mark on the ground, and what stone does to stone. His rules and THE OWNER'S NUMBERS: mason-rules.js. How they meet the fight: fight-great.js. cast, enter, Mind, Sound: as in fight-foe.js.
// A PLACE may say where his blocks stand: place.masonBlocks=[{x,z,yaw,stage 0 rough | 1 hewn | 2 a face}], at most four. Else they are laid round his spot (LAID), each only where the ground is free
import * as THREE from 'three';import {GreatMind,castGreat,enterGreat} from './fight-great.js';import {Mason,LENGTH,MASON,BLOWS} from './mason-rules.js';import {cl,turn} from './great-rules.js';import {MasonSound} from './mason-own-snd.js';import {stage} from './fight-cast.js';import {prime} from './fight-fx.js';
export {MasonSound as Sound};
const R=Math.random,pn=()=>R()*2-1,TAU=Math.PI*2,hyp=Math.hypot;
/* seen from him at his work, metres: to his left, behind him; turned so much more; how far it has come (proposal: four, and one is begun) */
/* the halves of a broken one, as they lie: metres from its middle to either side, and how thick (measured on the body) */
const LIES=[1.15,1.80],HALF=.46;
const LAID=[[-5.2,4.6,.20,1],[6.4,3.6,-.25,0],[-7.0,11.2,.30,0],[4.2,11.4,-.15,0]];
export const cast=async o=>{const L=await castGreat(o,'mason','createMason');for(const b of stage.enemy.bodies)b.root.traverse(m=>{if(m.isMesh){m.userData.dynamic=true;m.frustumCulled=false}});return L};
let floor=null;
export const enter=w=>{enterGreat(w);for(const b of stage.enemy.bodies)prime(w,b.root);/* what the maul writes on the floor: the WebGPU page alone can draw it */floor=null;if(w.g&&w.lays)import('../gpu/foreman-ground.js').then(async m=>{floor=await new m.ForemanGround(w).load()})};
const K={Rules:Mason,LENGTH,one:'mason',falls:0,like:{turn_l:'idle',turn_r:'idle'},
 // [clip, seconds the rules want it to last (0: as it is), loop, fade]
 clip(m){const S=m.f.state,n=m.f.move,c=n==='sweep'&&m.side<0?'sweepr':n;if(S==='sleep')return['work',0,true];if(S==='wake')return['wake',m.W.wake];if(S==='kneel')return['kneel',m.len];if(S==='stagger')return['reel',m.len];if(S==='seized')return['held',0,true];if(S==='die')return['die',0];if(S==='wind')return[c+'_wind',m.T];if(S==='strike')return[c,m.out];if(n==='chips'&&m.bowed)return['bows',m.len];return[c+'_rest',m.len]},
 guide(m){const q=m.hit,n=m.f.move,S=m.f.state,rests=S==='rest'&&m.last_;return{at:q?.kind==='spot'&&S==='strike'?{x:q.x,z:q.z}:rests?m.last_:(S==='wind'&&n!=='one'&&BLOWS.includes(n)?m.last_:null),...S==='kneel'&&m.grieves?{to:m.grieves}:null}}};
export class Mind extends GreatMind{
 constructor(F){super(F,K);this.body.m=this.m;const A=this.arena,P=A.w.place;
  this.m.H.blocks=home=>{const L=[],[x,z,a]=home,s=Math.sin(a),c=Math.cos(a);if(P.masonBlocks)return P.masonBlocks.slice(0,this.body.blocks.length);for(const [u,w,y,st] of LAID){const X=x+c*u-s*w,Z=z-s*u-c*w;if(A.on(X,Z,1.15))L.push({x:X,z:Z,yaw:a+Math.PI+y,stage:st})}return L};this.rocks=[]}
 // nobody walks through a block: each is one more round thing of the place
 clears(){const A=this.arena;for(const [i,v] of this.cells||[])A.g[i]=v;this.cells=[];for(const s of this.rocks||[]){const i=A.sol.indexOf(s);if(i>=0)A.sol.splice(i,1)}this.rocks=[];this.sinking=null}
 lays(){const A=this.arena;if(this.m.blocks.some((q,i)=>!A.on(q.x,q.z,-.1)))return;for(const q of this.m.blocks){const s=[q.x,q.z,MASON.blocks.r-.06];A.sol.push(s);this.rocks.push(s);if(!A.g)continue;const n=Math.ceil(1.35/A.C);for(let j=-n;j<=n;j++)for(let i=-n;i<=n;i++){const X=q.x+i*A.C,Z=q.z+j*A.C;if(hyp(X-q.x,Z-q.z)<1.3){const e=A.id(X,Z);this.cells.push([e,A.g[e]]);A.g[e]=0}}}this.cells.reverse()}
 // the two halves come down beside what they stood on, and are stone from then on: each two round things in a row, which grow as it falls, so that who stands there is pushed aside and not caught
 down(o){const A=this.arena,s=Math.cos(o.a),c=-Math.sin(o.a);this.sinking=[];for(const k of[1,-1])for(const d of LIES){const q=[o.x+s*k*d,o.z+c*k*d,.02];A.sol.push(q);this.rocks.push(q);this.sinking.push(q);if(!A.g)continue;const n=Math.ceil(.9/A.C);for(let j=-n;j<=n;j++)for(let i=-n;i<=n;i++){const X=q[0]+i*A.C,Z=q[1]+j*A.C;if(hyp(X-q[0],Z-q[1])>.85)continue;const e=A.id(X,Z);this.cells.unshift([e,A.g[e]]);A.g[e]=0}}}
 sinks(dt){const L=this.sinking;if(!L)return;const f=this.f;for(const q of L)q[2]=Math.min(HALF,q[2]+dt*1.7);/* himself too, on his knees */for(const q of L){const x=f.x-q[0],z=f.z-q[1],d=hyp(x,z)||.01,o=q[2]+.5-d;if(o>0){f.x+=x/d*o;f.z+=z/d*o}}if(L[0][2]>=HALF)this.sinking=null}
 // he never heals: who goes home keeps his wounds, and his blocks stay as they are. Only a new fight finds him whole and them rough
 settle(at,back){if(back&&!this.f.dead)this.keep=true;super.settle(at,back)}
 reset(){const m=this.m,k=this.keep;this.keep=false;if(k)m.keep_={hp:m.f.hp};else{this.clears();m.whole();floor?.clear()}this.body.m=m;super.reset();m.keep_=null;if(!k)this.lays()}
 step(dt){const m=this.m,f=this.f;if(f.state!=='rest')m.bowed=null;super.step(dt);if(this.iced){floor?.lifts();floor?.step(dt);return}this.grit(dt);/* the two halves reach the floor */this.sinks(dt);const o=this.halves;if(o&&!o.down&&o.t-dt<.27){o.down=true;this.down(o)}if(o&&(o.t-=dt)<0){this.halves=null;for(const s of[1,-1])this.burst(o.x+Math.cos(o.a)*s*1.2,f.y,o.z-Math.sin(o.a)*s*1.2,.8,.5);this.fx.cam.shake=Math.max(this.fx.cam.shake,.6*this.near(26))}}
 /* ---- stone: the dust is the place's own where it has one (gpu/sundial.js: lit, and it covers), else the fight's ---- */
 puff(x,y,z,vx,vy,vz,size,life,a=.95){const A=this.fx.world?.weather;if(A?.puff)A.puff(x,y,z,vx,vy,vz,size,life,a,-1);else this.fx.g.puff(x,y,z,vx,vy,vz,life,size*.5,a*.4,.3)}
 chip(x,y,z,vx,vy,vz,size=.02){const A=this.fx.world?.weather;if(A?.grain)A.grain(x,y,z,vx,vy,vz,size*.8+(R()<.55?4:6));else this.fx.g.bit(x,y,z,vx,vy,vz,.5,size*.6,2,1)}
 // stone is struck there: dust that runs out low, and chips that jump
 burst(x,y,z,k=1,r=.4,dir){const n=Math.round(26*k),s=dir?Math.sin(dir):0,c=dir!==undefined?Math.cos(dir):0;for(let i=0;i<n;i++){const a=i/n*TAU+pn()*.3,u=Math.sin(a),w=Math.cos(a),v=(1.2+R()*2.6)*k**.5;this.puff(x+u*r,y+.10+R()*.15,z+w*r,u*v+s*1.5,.35+R()*1.1,w*v+c*1.5,.34+R()*.42*k**.5,.7+R()*.6)}
  for(let i=0;i<n*7;i++){const a=R()*TAU,v=.8+R()*3.6;this.chip(x+pn()*r,y+.06+R()*.2,z+pn()*r,Math.sin(a)*v+s*2.5*R(),1.4+R()*4,Math.cos(a)*v+c*2.5*R(),.014+R()*R()*.05)}}
 // what shakes loose where he is about to strike: the ground itself warns, grain by grain
 trembles(dt){const q=this.m.hit,f=this.f;if(!q||f.state!=='wind')return;const n=(4+26*q.p*q.p)*dt*3,m=Math.floor(n)+(R()<n%1?1:0);for(let i=0;i<m;i++){let x,z;if(q.kind==='spot'){const a=R()*TAU,r=Math.sqrt(R())*q.R*1.05;x=q.x+Math.sin(a)*r;z=q.z+Math.cos(a)*r}else{const a=q.face+q.a+(q.b-q.a)*R(),r=q.r+(Math.min(q.R,q.move==='sweep'?q.R:9)-q.r)*Math.sqrt(R());x=q.x+Math.sin(a)*r;z=q.z+Math.cos(a)*r}const y=this.arena.y(x,z);if(y===null)continue;this.chip(x,y+.02,z,pn()*.25,.7+R()*1.3*(.4+q.p),pn()*.25,.010+R()*.014);if(R()<.16)this.puff(x,y+.06,z,pn()*.2,.25+R()*.3,pn()*.2,.20+R()*.16,.7+R()*.5,.7)}}
 // the maul over the floor behind him
 grit(dt){const b=this.body,S=b.stone,v=b.drags,f=this.f;if(!this.fx||!(dt>0))return;this.trembles(dt);if(v>.25&&!/^(strike)$/.test(f.state)){const y=S.floor;if(floor){const L=this.at_;if(L){const l=hyp(S.x-L[0],S.z-L[1]);if(l>.06){if(l<1){floor.middle(S.x,S.z);floor.furrows(L,[S.x,S.z],l,.8)}this.at_=[S.x,S.z]}}else this.at_=[S.x,S.z]}if(R()<dt*(6+v*5))this.puff(S.x+pn()*.2,y+.08,S.z+pn()*.2,pn()*.4,.25+R()*.3,pn()*.4,.22+R()*.2,.6+R()*.5,.8);if(R()<dt*v*12)this.chip(S.x+pn()*.25,y+.04,S.z+pn()*.25,pn()*1.1,.6+R()*1.5,pn()*1.1,.010+R()*.02);this.snd.drags?.(v,S.x,S.z,dt)}else if(v<.05)this.at_=null;
  /* the sweep carries the broken stone of the floor round with it, as far out as it hurts */const q=this.m.hit;if(f.state==='strike'&&f.move==='sweep'&&q){const a0=q.face+(q.lead||0);for(let i=0;i<Math.ceil(dt*900);i++){const a=a0+pn()*.35,r=1.2+R()*2.8,x=f.x+Math.sin(a)*r,z=f.z+Math.cos(a)*r,y=this.arena.y(x,z);if(y===null)continue;const s=this.m.side*(4+R()*5);if(i%3)this.chip(x,y+.1+R()*.5,z,Math.cos(a)*s+Math.sin(a)*2,.5+R()*2,-Math.sin(a)*s+Math.cos(a)*2,.012+R()*.03);else this.puff(x,y+.15+R()*.3,z,Math.cos(a)*s*.5,.3+R()*.5,-Math.sin(a)*s*.5,.35+R()*.3,.5+R()*.4,.9)}}
  /* chips fly out over their ground */if(f.state==='strike'&&f.move==='chips'&&q&&f.st>this.m.out*.40)for(let i=0;i<Math.ceil(dt*1500);i++){const a=q.face+pn()*q.half_0,v=11+R()*13,r=MASON.blocks.stand+.5;this.chip(f.x+Math.sin(a)*r+pn()*.3,f.y+.8+R()*.9,f.z+Math.cos(a)*r+pn()*.3,Math.sin(a)*v,-.6+R()*2.6,Math.cos(a)*v,.016+R()*R()*.06);if(i%7===0)this.puff(f.x+Math.sin(a)*r,f.y+.7+R()*.8,f.z+Math.cos(a)*r,Math.sin(a)*v*.35,.3,Math.cos(a)*v*.35,.35+R()*.4,.6+R()*.5,.85)}
  floor?.step(dt)}
 // the ring of the third blow: the floor itself, as high as a knee, and gone at once
 wall(v){const n=Math.round(v.at*9);for(let i=0;i<n;i++){const a=R()*TAU,s=Math.sin(a),c=Math.cos(a),x=v.x+s*v.at,z=v.z+c*v.at,y=this.arena.y(x,z);if(y===null)continue;if(i%4)this.chip(x,y+R()*.25,z,s*3+pn()*.6,1+R()*2.4,c*3+pn()*.6,.014+R()*.035);else this.puff(x,y+.12+R()*.1,z,s*2.6,.3+R()*.5,c*2.6,.30+R()*.24,.45+R()*.3)}}
 dust(x,z,r,n){void n;this.burst(x,this.arena.y(x,z)??this.f.y,z,this.f.move==='three'?1.5:1,r)}
 signs(){const q=this.m.hit;if(q&&q.half_0===undefined)q.half_0=(q.b-q.a)/2;super.signs()}
 // flesh, leaf and dust: a blow on him beats the stone dust out of his mantle
 cut(p,o,crit){super.cut(p,o,crit);const l=hyp(...o)||1;for(let i=0;i<5;i++)this.puff(p.x+pn()*.25,p.y+pn()*.3,p.z+pn()*.25,o[0]/l*.9+pn()*.6,.2+R()*.5,o[1]/l*.9+pn()*.6,.25+R()*.25,.5+R()*.5,.7)}
 hears(k,d={}){const m=this.m;if(k==='land'){m.last_={x:d.x,z:d.z};floor?.dent(d.x,d.z)}else if(k==='state'&&!(d.s==='rest'||d.s==='wind'||d.s==='strike'))m.last_=null;else if(k==='state'&&d.s==='wind'&&!d.linked)m.last_=null;super.hears(k,d);const f=this.f,X=this.fx;if(!f||!X)return;const y=(x,z)=>this.arena.y(x,z)??f.y,shake=(v,r=24)=>{X.cam.shake=Math.max(X.cam.shake,v*this.near(r))},cue=(n,o)=>this.snd.cue?.(n,{x:f.x,z:f.z,k:1,...o});
  if(k==='wake'&&!this.told.mason){this.told.mason=1;this.hud.caption('The Mason','He gives the stone its face, and wears it.',4.5)}
  else if(k==='carves'){/* it comes off in flakes, all round */for(let i=0;i<5;i++){const a=R()*TAU;this.burst(d.x+Math.sin(a)*.7,y(d.x,d.z)+.3+R()*1.1,d.z+Math.cos(a)*.7,.7,.35)}this.burst(d.x,y(d.x,d.z),d.z,1.2,.9);shake(.7);cue('carves',{x:d.x,z:d.z})}
  else if(k==='breaks'){this.burst(d.x,y(d.x,d.z)+.9,d.z,1.6,.6);this.burst(d.x,y(d.x,d.z),d.z,1.4,1);shake(1.1,34);X.jolt?.(0,1,12*this.near(20));cue('breaks',{x:d.x,z:d.z});this.halves={x:d.x,z:d.z,a:d.q.yaw,t:.85}}
  else if(k==='state'&&d.s==='strike'&&d.move==='sweep')shake(.3)}
 heard(n,d){if(!this.f||!this.fx)return;const X=this.fx,S=this.body.stone,f=this.f,shake=(v,r=22)=>{X.cam.shake=Math.max(X.cam.shake,v*this.near(r))};
  if(n==='works'){this.burst(S.x,S.y-.1,S.z,.55,.25);shake(.16,20);return this.snd.cue?.(n,{x:S.x,z:S.z,k:1})}if(n==='cracks'){shake(.5);return this.snd.cue?.(n,{x:S.x,z:S.z,k:1})}if(n==='lifts'||n==='frees'){const y=S.floor??f.y;for(let i=0;i<12;i++)this.chip(S.x+pn()*.25,y+.1+R()*.3,S.z+pn()*.25,pn()*.5,.3+R(),pn()*.5,.012+R()*.02)}
  if(n==='knees'){this.burst(f.x+Math.sin(f.face)*.3,f.y,f.z+Math.cos(f.face)*.3,.6,.5);shake(.35)}if(n==='maul_down'){this.burst(d.x,f.y,d.z,.6,.3);shake(.3)}super.heard(n,d)}
 crown(){const f=this.f;return{x:f.x,z:f.z,top:f.y+2.85,low:f.y+1.5,r:.7}}
 grips(){const f=this.f;return f.dead?[]:[{id:'enemy',name:'back',x:f.x,y:f.y+1.9,z:f.z,nx:0,ny:1,nz:0,r:.42}]}
}
