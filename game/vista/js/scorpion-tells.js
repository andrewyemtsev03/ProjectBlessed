// The Sting-Tailed Beast (id scorpion): what its effects know, as plain numbers without a renderer: gpu/foes/scorpion-fx.js draws it, tools/vista/scorpion/tells.mjs checks it. It knows nothing of the body ("she" below): places, radii and yaws come from her rules (js/fight-scorpion.js). yaw = atan2(x,z).
// STATES, told every step, null when over. p 0..1 until the blow, locked: the place no longer changes
//  sting({x,z,r,p,locked,bx,bz,joints})   the tail comes down there. bx,bz: where her body stands. joints [[x,y,z,radius],..]: her real tail from root to sting, else one is made up
//  sweep({x,z,yaw,half,r0,r1,p,locked})   the floor a claw will cover      snap(..)   the same for the bite, narrow      charge({x,z,yaw,half,len,p,locked})   the lane she will take
//  scrape({x,z,yaw,r0,r1,dir})   claw or tail runs over the floor, yaw where it is now      wake({x,z,yaw,speed,half})   she charges      venom({x,y,z,k})   poison in the hero
//  lash(..)   the same for the tail that sweeps over flanks and rear, yaw points behind her      pounce({x,z,r,p,locked})   she will land there; p stays 1 while she flies. bx,bz: where her body is
// ONCE  struck({x,z,stone,dx,dz})   snapped({x,z,yaw,r})   land({x,z,r,stone})   foot({x,z,yaw,r,k})   a paw comes down, k how hard   clear()     and step(dt): seconds of the game; nothing here moves without it
export const SIDE=64/* metres the map of the sand is wide: the hero walks to 24 m all round and to 35 m toward +z */,TILE=2,TILES=SIDE/TILE,DIAL=13/* the pavement: slabs break only there */,JOINTS=10,HITS=6,OPS=12,CRACK=9/* s until sand has filled a crack */,WET=2.6/* s venom shines */,STAIN=16/* s until its stain is gone */;
export const CRATER=1,VENOM=2,SCRAPE=3,WAKE=4,PRINT=5;
export const cl=(x,a=0,b=1)=>x<a?a:x>b?b:x,num=(v,d=0)=>Number.isFinite(v)?v:d,ss=(a,b,x)=>{x=cl((x-a)/(b-a));return x*x*(3-2*x)};
const FADE=.14;
export class Tells{
 // sun: () => {x,y,z}, the way to the light, of length one
 constructor({x=0,z=6,sun=()=>({x:-.476,y:.438,z:-.763})}={}){this.at=[x,z];this.sun=sun;this.f=new Float32Array((6+JOINTS+HITS+OPS*2)*4);this.tiles=new Map();this.clear()}
 clear(){this.t=0;this.S={};this.zone=null;this.zk=0;this.hits=[];this.ops=[];this.owed=0;this.left=0;this.wipe=true;this.tail=null;this.sway=0;this.clawAt=null;this.air=0;this.swipe=null;this.tiles.clear();this.f.fill(0)}
 set(k,q,o){this.S[k]=q?{...q,x:num(q.x),z:num(q.z),yaw:num(q.yaw),p:cl(num(q.p)),r:Math.max(.05,num(q.r,1)),...o}:null}
 sting(q){this.set('sting',q);this.area('sting',q&&{...q,yaw:0},q&&[1,9,0,num(q.r,1)]/* seen only where the spot lies in shade: no shadow of a tail can fall there */)} venom(q){this.set('venom',q)}
 lash(q){this.area('lash',q,q&&[1,num(q.half,1.9),num(q.r0),num(q.r1,5)])} pounce(q){this.set('pounce',q);this.area('pounce',q&&{...q,yaw:0},q&&[1,9/* all round */,0,num(q.r,2.4)])}
 scrape(q){this.set('scrape',q,q&&{r0:num(q.r0),r1:num(q.r1,4),dir:q.dir<0?-1:1})} wake(q){this.set('wake',q,q&&{speed:Math.max(0,num(q.speed)),half:num(q.half,1.2)})}
 sweep(q){this.area('sweep',q,q&&[1,num(q.half,.6),num(q.r0),num(q.r1,4)])} snap(q){this.area('snap',q,q&&[1,num(q.half,.6),num(q.r0),num(q.r1,2.6)])} charge(q){this.area('charge',q,q&&[2,num(q.half,1.2),0,num(q.len,10)])}
 // one warned area at a time: she does one thing at a time. Whoever says null only takes back his own
 area(k,q,a){if(q){if(k!=='sting'&&k!=='pounce')this.swipe=k;this.zone={k,on:true,x:num(q.x),z:num(q.z),yaw:num(q.yaw),kind:a[0],half:a[1],r0:a[2],r1:a[3],p:cl(num(q.p)),locked:!!q.locked};this.zk=1}else if(this.zone?.k===k)this.zone.on=false}
 // is that spot inside the warned area? The one the picture is cut from
 inside(x,z){const Z=this.zone;if(!Z?.on)return false;const a=x-Z.x,b=z-Z.z,s=Math.sin(Z.yaw),c=Math.cos(Z.yaw),t=a*s+b*c,u=a*c-b*s;if(Z.kind===2)return t>=0&&t<=Z.r1&&Math.abs(u)<=Z.half;const l=Math.hypot(a,b);return l>=Z.r0&&l<=Z.r1&&Math.abs(Math.atan2(u,t))<=Z.half}
 // where the sting hangs so that the sun throws its shadow on x,z: as high as a low sun allows without it being far away, and straight down the light in the last moment
 over(x,z,p=0,floor=0){const d=this.sun(),e=Math.max(.05,d.y),flat=Math.hypot(d.x,d.z),h=Math.min(5.2,6.5*e/Math.max(flat,.05))*(1-ss(.86,1,p))+.02,k=h/e;return{x:x+d.x*k,y:floor+h,z:z+d.z*k}}
 joint(q,dt){if(q.joints?.length>1){const J=q.joints;return Array.from({length:JOINTS},(_,i)=>{const u=i/(JOINTS-1)*(J.length-1),j=Math.min(J.length-2,Math.floor(u)),f=u-j;return[0,1,2,3].map(n=>num(J[j][n],.2)+(num(J[j+1][n],.2)-num(J[j][n],.2))*f)})}
  /* it searches as long as it is not sure, and stands dead still once it is */this.sway+=((q.locked?0:1)-this.sway)*Math.min(1,dt*(q.locked?14:5));const s=this.sway*(1-.6*q.p)*.55,wx=Math.sin(this.t*3.1)*s,wz=Math.sin(this.t*4.3+1)*s*.7,T=this.over(q.x+wx,q.z+wz,q.p),d=this.sun(),bx=num(q.bx,q.x+d.x*9),bz=num(q.bz,q.z+d.z*9);
  /* out of her back, up, over, and down to the sting: a bow in the plane of body and spot */const l=Math.hypot(T.x-bx,T.z-bz)||1/* its thick end, the bulb, hangs over the spot itself; the thorn points on */,ux=(T.x-bx)/l,uz=(T.z-bz)/l,A=[bx-ux*1.4,1.5,bz-uz*1.4],B=[bx-ux*2.0,Math.max(T.y+3.4,6.5),bz-uz*2.0],C=[T.x-ux*.7,T.y+3.0,T.z-uz*.7];return Array.from({length:JOINTS},(_,i)=>{if(i===JOINTS-1)return[T.x+ux*.95,Math.max(.02,T.y-.25),T.z+uz*.95,.03];const u=i/(JOINTS-2),v=1-u,a=v*v*v,b=3*v*v*u,c=3*v*u*u,e=u*u*u;return[A[0]*a+B[0]*b+C[0]*c+T.x*e,A[1]*a+B[1]*b+C[1]*c+T.y*e,A[2]*a+B[2]*b+C[2]*c+T.z*e,i===JOINTS-2?.62:.52-.20*u]})}
 // the shadow of what comes down on the spot in a leap: one line from the sting over the back to the head. Small and faint when the place is settled, as large as she is when she lands
 fall(q,dt){if(!q.locked&&q.p<1)return null;this.air+=dt;const s=.30+.70*ss(0,.85,this.air),d=this.sun(),e=Math.max(.05,d.y),bx=num(q.bx,q.x+d.x*9),bz=num(q.bz,q.z+d.z*9),l=Math.hypot(q.x-bx,q.z-bz)||1,ux=(q.x-bx)/l,uz=(q.z-bz)/l,up=.25+5*(1-ss(.45,.95,this.air));/* along her, over the ground, how thick */return[[-1.2,1.5,.05],[-1.9,1.9,.22],[-2.7,1.7,.30],[-3.0,1.1,.34],[-2.5,.7,.50],[-1.6,.5,.86],[-.4,.4,.76],[.8,.5,.98],[2.0,.35,.55],[3.0,.1,.24]].map(([a,h,r])=>{const y=up+h*s;return[q.x+ux*(a-1.2)*s+d.x*up/e,y,q.z+uz*(a-1.2)*s+d.z*up/e,r*s]})}
 op(kind,x,z,r,yaw=0,len=0,k=1){if(this.ops.length>=OPS)this.ops.shift();this.ops.push([x,z,r,kind,Math.sin(yaw),Math.cos(yaw),len,k]);this.left=Math.max(this.left,kind===VENOM?STAIN+1:kind===SCRAPE?6:kind===PRINT?15:9);if(kind===CRATER||kind===WAKE)this.touch(x,z,r+len+.6)}
 // squares of the floor on which sand stands up, and until when
 touch(x,z,r){const [ax,az]=this.at,to=v=>Math.floor((v+SIDE/2)/TILE);for(let j=Math.max(0,to(z-az-r));j<=Math.min(TILES-1,to(z-az+r));j++)for(let i=Math.max(0,to(x-ax-r));i<=Math.min(TILES-1,to(x-ax+r));i++)this.tiles.set(j*TILES+i,this.t+9)}
 struck(q){const x=num(q.x),z=num(q.z),stone=q.stone??Math.hypot(x,z)<DIAL,a=Math.atan2(num(q.dx),num(q.dz,1));if(stone)this.crack(x,z,2.5);else this.op(CRATER,x,z,.75,0,0,.6);this.op(VENOM,x+Math.sin(a)*.25,z+Math.cos(a)*.25,.95,a,1.7,1)}
 crack(x,z,r){this.hits.unshift({x,z,r,age:0});this.hits.length=Math.min(HITS,this.hits.length)}
 // heavy paws: slabs crack, sand is thrown out
 land(q){const x=num(q.x),z=num(q.z),r=num(q.r,2.4),stone=q.stone??Math.hypot(x,z)<DIAL;if(this.zone?.k==='pounce')this.zone.on=false;if(stone)this.crack(x,z,r*1.45);this.op(CRATER,x,z,r*(stone?1.0:.95),0,0,stone?.42:1.1)}
 foot(q){this.op(PRINT,num(q.x),num(q.z),num(q.r,.40),num(q.yaw),0,cl(num(q.k,.7),.35,1))}
 snapped(q){const a=num(q.yaw),r=num(q.r,2.4);for(const s of [-.16,.16])this.op(SCRAPE,num(q.x)+Math.sin(a+s)*r*.72,num(q.z)+Math.cos(a+s)*r*.72,.07,a-s*2.4,r*.24,1)}
 step(dt){if(!(dt>0))return;this.t+=dt;this.owed=Math.min(.1,this.owed+dt);this.left=Math.max(0,this.left-dt);const {sting,pounce,scrape:c,wake:k}=this.S;if(!pounce)this.air=0;this.tail=sting?this.joint(sting,dt):pounce?this.fall(pounce,dt):null;
  if(k)this.op(WAKE,k.x,k.z,k.half,k.yaw,.9,Math.min(1,k.speed/5));if(c){/* a claw is fast: each scratch is as long as the way since the last step */const from=this.clawAt??c.yaw,turn=Math.atan2(Math.sin(c.yaw-from),Math.cos(c.yaw-from)),a=c.yaw-turn/2;/* four claws side by side; a tail has none, it rubs one broad band */const L=this.swipe==='lash'?[[.5,.30,.45],[1.5,.26,.35]]:[[.20,.075,1],[.55,.085,1],[.92,.085,1],[1.30,.07,1]];for(const [o,wd,kk] of L){const r=c.r1-o;this.op(SCRAPE,c.x+Math.sin(a)*r,c.z+Math.cos(a)*r,wd,a+Math.PI/2,Math.min(1.2,Math.abs(turn)*r/2)+.05,kk)}this.clawAt=c.yaw}else this.clawAt=null
  if(this.zone&&!this.zone.on&&(this.zk-=dt/FADE)<=0){this.zone=null;this.zk=0}for(const h of this.hits)h.age+=dt;this.hits=this.hits.filter(h=>h.age<CRACK);for(const [i,t] of this.tiles)if(t<this.t)this.tiles.delete(i)}
 get any(){return!!(this.tail||this.zone||this.hits.length||this.left>0)}
 // struct Scorpion in gpu/wgsl/scorpion-at.wgsl
 numbers(){const f=this.f.fill(0),Z=this.zone,n=Math.min(OPS,this.ops.length);f.set([this.t,this.owed,this.wipe?1:0,n, this.at[0]-SIDE/2,this.at[1]-SIDE/2,1/SIDE,this.tiles.size?1:0]);
  if(Z)f.set([Z.x,Z.z,Z.kind,Z.p, Z.yaw,Z.half,Z.r0,Z.r1, this.zk,Z.locked?1:0,Z.k==='sting'?1:0],8);f.set([this.tail?JOINTS:0,0,0,0],20);this.tail?.forEach((j,i)=>f.set(j,24+i*4));for(let i=0;i<HITS;i++){const h=this.hits[i];f.set(h?[h.x,h.z,h.r,h.age]:[0,0,0,99],(6+JOINTS+i)*4)}for(let i=0;i<n;i++)f.set(this.ops[i],(6+JOINTS+HITS+i*2)*4);return f}
 // the map has taken them in
 taken(){this.ops.length=0;this.owed=0;this.wipe=false}
}
