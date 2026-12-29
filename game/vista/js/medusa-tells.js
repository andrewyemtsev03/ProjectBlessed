// What the Frog Medusa's effects know, as plain numbers without a renderer: where her gaze lies, where it will sweep, where she comes down. gpu/foes/medusa-fx.js draws it, tools/vista/medusa/tells.mjs checks it.
// The picture is made of the same numbers the rules hand over, so what one sees is what hurts. sees(x,z) is that wedge as a question.
//  gaze({eyes:[[x,y,z],[x,y,z]], x,z, yaw, half, near, range, warn, live, from, to, clip}) | null     yaw 0 looks along +Z, atan2(x,z). from, to: yaw where the sweep begins and ends. clip: metres to the first ruin, evenly from yaw-half to yaw+half
//  leap({x,z,r,p,air,fx,fz}) | null     p 0..1 until she lands, air: off the ground and the place no longer changes
//  land({x,z,r,power})     stone({x,y,z,k,left,broken}) | null: how far he is turned to stone     clear()     step(dt): seconds of the game; nothing here moves without it
export const RAYS=32,FADE=.16/* s her light needs to die: the danger is gone at once */,DUST=1.3/* s a landing is seen on the ground */,LINGER=2.6/* s until the last crust has crumbled */,SIDE=44/* metres the map of the crust is wide */;
const cl=(x,a=0,b=1)=>x<a?a:x>b?b:x,num=(v,d=0)=>Number.isFinite(v)?v:d,turn=a=>Math.atan2(Math.sin(a),Math.cos(a));
export class Tells{
 constructor({x=0,z=0}={}){this.at=[x,z];this.f=new Float32Array(12*4+RAYS);this.clear()}
 clear(){this.t=0;this.G=this.J=this.S=null;this.gk=this.jk=0;this.hits=[];this.left=0;this.owed=0;this.wipe=true;this.f.fill(0)}
 gaze(q){if(!q){if(this.G)this.G.on=false;return}const yaw=num(q.yaw),half=cl(num(q.half,.61),.02,3.1),e=q.eyes?.length?q.eyes:[[q.x,2,q.z]],range=Math.max(.1,num(q.range,11)),C=this.G?.C||new Float32Array(RAYS),n=q.clip?.length||0;
  for(let i=0;i<RAYS;i++){let d=range;if(n){const u=i/(RAYS-1)*(n-1),j=Math.floor(u),a=num(q.clip[j],range),b=num(q.clip[Math.min(n-1,j+1)],range);d=a+(b-a)*(u-j)}C[i]=cl(d,0,range)}
  this.G={on:true,A:[...e[0]],B:[...(e[1]||e[0])],x:num(q.x),z:num(q.z),yaw,half,near:Math.max(0,num(q.near)),range,warn:cl(num(q.warn)),live:cl(num(q.live)),from:yaw+turn(num(q.from,yaw)-yaw),to:yaw+turn(num(q.to,yaw)-yaw),C};this.gk=1}
 leap(q){if(!q){if(this.J)this.J.on=false;return}this.J={on:true,x:num(q.x),z:num(q.z),r:Math.max(.1,num(q.r,2.6)),p:cl(num(q.p)),air:!!q.air};this.jk=1}
 land(q){this.J=null;this.jk=0;this.hits.unshift({x:num(q.x),z:num(q.z),r:Math.max(.1,num(q.r,2.6)),power:cl(num(q.power,1)),age:0});this.hits.length=Math.min(2,this.hits.length)}
 stone(q){this.S=q&&!q.broken&&q.k>0?{x:num(q.x),z:num(q.z),k:cl(q.k)}:null}
 // does her gaze lie on that spot now? The wedge of the picture, exactly
 sees(x,z){const G=this.G;if(!G?.on||!(G.live>0))return false;const dx=x-G.x,dz=z-G.z,l=Math.hypot(dx,dz);if(l<G.near||l>G.range)return false;const a=turn(Math.atan2(dx,dz)-G.yaw);if(Math.abs(a)>G.half)return false;return l<=this.reach(a)}
 reach(a){const C=this.G.C,u=cl((a/this.G.half*.5+.5)*(RAYS-1),0,RAYS-1),i=Math.floor(u);return C[i]+(C[Math.min(RAYS-1,i+1)]-C[i])*(u-i)}
 step(dt){if(!(dt>0))return;this.t+=dt;this.owed=Math.min(.1,this.owed+dt);if(this.G?.on||this.S)this.left=LINGER;else this.left=Math.max(0,this.left-dt);
  if(this.G&&!this.G.on&&(this.gk-=dt/FADE)<=0){this.G=null;this.gk=0}if(this.J&&!this.J.on&&(this.jk-=dt/FADE)<=0){this.J=null;this.jk=0}for(const h of this.hits)h.age+=dt;this.hits=this.hits.filter(h=>h.age<DUST)}
 // is there anything on the ground at all, and does the crust map still hold something
 get any(){return!!(this.G||this.J||this.hits.length||this.left>0)}get crust(){return this.left>0||this.wipe}
 // twelve rows of four, then the rays: struct M in gpu/wgsl/medusa-at.wgsl
 numbers(){const f=this.f.fill(0),G=this.G,J=this.J,S=this.S;f[3]=this.t;f[31]=this.owed;
  if(G){const m=G.A.map((v,i)=>(v+G.B[i])/2),on=G.on?1:0;f.set([...m,this.t, G.x,G.z,G.yaw,G.half, G.near,G.range,G.warn,G.live, G.from,G.to,Math.max(0,this.gk),on],0);f.set([...G.A,1,...G.B,1],36);f.set(G.C,48)}
  if(J)f.set([J.x,J.z,J.r,J.p, Math.max(0,this.jk),J.air?1:0],16);f.set([this.at[0]-SIDE/2,this.at[1]-SIDE/2,1/SIDE,this.wipe?1:0],24);f[22]=S?S.k:0;f[28]=S?S.x:0;f[29]=S?S.z:0;f[30]=0;
  this.hits.forEach((h,i)=>f.set([h.x,h.z,h.r,h.age],i?44:32));if(!this.hits[0])f[35]=99;if(!this.hits[1])f[47]=99;return f}
}
