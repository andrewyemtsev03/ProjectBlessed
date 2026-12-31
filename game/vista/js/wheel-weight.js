// The weight of the Broken Wheels, the big one and the small: what a blow, a stone, a start and a stop do to something that heavy on so narrow a rim. Only for the eye.
// The rules never see any of it: they ask tilt, bank, reach() and stance() of the body, and none of those is touched in here. It throws no dice. What it works out is laid over the picture in place() of brokenwheel.js and brokenwheel-small.js.
//   w.lean(target,dt,o)   how far he is seen to lean: he follows what the body says like something with weight, goes a little too far and comes back. A blow from the side (blow) sets him reeling on top of that, and he yaws against it as every rolling wheel does
//   w.road(y,dt)          how high he is carried: up a stone at once but not in one picture, down again no faster than he falls. Comes down hard: fell is how fast, for that one picture
//   w.along(dt)           metres he is pushed ahead or back of his place on the ground, by blows and by every start and stop. He rolls there and back
//   w.turn(yaw,dt)        radians he is seen behind the way he already looks: a skid, a blow and the first moment of a rise turn him with a start
//   w.lie(dt)             lying: a blow lifts one side of him, and it slaps down again
//   w.rocks(dt)           lying: and he rocks on his rim from the side the blow came from, like a lid set down hard. [along x, along z] how steep he lies for it, in the world
// All in the measures of the wheel itself: his own forward, his own side. big and small differ only in how quick they are (o)
const cl=(x,a,b)=>x<a?a:x>b?b:x;
export class Weight{
 constructor(o){this.o=o;this.reset()}
 reset(){this.x=null;this.v=0;this.kx=this.kxv=this.kz=this.kzv=0;this.tip=[0,0];this.a=this.av=0;this.s=this.sv=0;this.h=null;this.hv=this.hg=0;this.b=this.bv=0;this.y=0;this.fell=0;this.was=null;this.slap=0;this.vx=this.vz=0;this.new=true;this.f=null;this.fv=0}
 // side, ahead: where the blow drives him, in his own directions; k 1 is a sword
 blow(side,ahead,k,lying){const o=this.o;if(lying){this.bv=Math.max(this.bv,Math.min(3.2,o.up*k*(.75+.25*Math.abs(side))));return}this.av=cl(this.av-side*o.kick*k,-o.kick*1.7,o.kick*1.7);this.sv=cl(this.sv+ahead*o.push*k,-o.push*1.6,o.push*1.6)}
 // x, z: where the blow drives him in the world: that edge goes down, the other one up
 knock(x,z,k){const o=this.o,v=o.rock*Math.min(1.6,k);this.kxv=cl(this.kxv-x*v,-v*1.4,v*1.4);this.kzv=cl(this.kzv-z*v,-v*1.4,v*1.4)}
 rocks(dt){const T=this.tip,w=this.o.lid;if(dt>0&&Math.abs(this.kx)+Math.abs(this.kz)+Math.abs(this.kxv)+Math.abs(this.kzv)>1e-3){const n=Math.ceil(dt/.004),h=dt/n;for(let i=0;i<n;i++){this.kxv+=(-w*w*this.kx-.44*w*this.kxv)*h;this.kx+=this.kxv*h;this.kzv+=(-w*w*this.kz-.44*w*this.kzv)*h;this.kz+=this.kzv*h}}T[0]=this.kx;T[1]=this.kz;return T}
 // free 0..1: how much he may reel: all of it on his rim, nothing once he goes over. hard: he has just struck the ground, and stops there
 lean(T,dt,{free=1,hard=false}={}){const o=this.o;if(this.x===null||dt<=0){if(this.x===null){this.x=T;this.v=0;this.t=T}return this.x+this.a}
  const tv=cl((T-this.t)/dt,-14,14);this.t=T;if(hard){this.x=T;this.v=0}else{const w=o.w+(70-o.w)*(1-free),z=o.z+(1-o.z)*(1-free),n=Math.ceil(dt/.004),h=dt/n,from=T-tv*dt;for(let i=1;i<=n;i++){this.v+=(w*w*(from+tv*h*i-this.x)+2*z*w*(tv-this.v))*h;this.x+=this.v*h}}
  {const n=Math.ceil(dt/.004),h=dt/n,w=o.reel;for(let i=0;i<n;i++){this.av+=(-w*w*this.a-2*o.still*w*this.av)*h;this.a+=this.av*h}if(free<1){const e=Math.exp(-dt*9*(1-free));this.a*=e;this.av*=e}this.a=cl(this.a,-o.most,o.most)}
  this.y=cl(this.av*o.yaw*free,-.16,.16);return this.x+this.a}
 // y0: where his place on the ground is, y: how high above it the stones carry him. The sum is what has to be smooth: both of them jump at a step
 road(y0,y,dt){const Y=y0+y;this.fell=0;if(this.h===null||dt<0||Math.abs(Y-this.h)>3){this.h=this.hy=Y;this.hv=this.hg=0;return y}if(!dt)return this.h-y0;/* hg: how fast the ground itself goes down under him. He goes down a slope with it, he does not sail over it: a gap wider than his weight would leave is closed the harder the wider it is */const n=Math.ceil(dt/.004),h=dt/n,w=this.o.climb;this.hg+=(cl((Y-this.hy)/dt,-9,0)-this.hg)*(1-Math.exp(-dt*14));this.hy=Y;for(let i=0;i<n;i++){const g=this.h-Y,a=-w*w*g-1.7*w*(this.hv-this.hg),air=g>.004;this.hv+=Math.max(a,-11-170*Math.max(0,g-.06))*h;this.h+=this.hv*h;if(air&&this.h<=Y+.004&&this.hv-this.hg<-.55)this.fell=Math.max(this.fell,this.hg-this.hv)}if(this.h<Y-this.o.sink){this.h=Y-this.o.sink;this.hv=Math.max(this.hv,0)}return this.h-y0}
 // vx, vz: how fast his place on the ground goes, in the world; f: which way he looks. What it jumps by he takes up over a tenth of a second, as anything does that weighs something. hard: he has run into something, and that is a jerk
 along(dt,ahead,hard){const o=this.o;if(dt<=0)return this.s;if(this.was===null)this.was=ahead;const d=ahead-this.was;this.was=ahead;if(!hard&&Math.abs(d)>.25&&Math.abs(d)<14)this.sv-=d*o.slow;const n=Math.ceil(dt/.004),h=dt/n,w=o.hold;for(let i=0;i<n;i++){this.sv+=(-w*w*this.s-2*.5*w*this.sv)*h;this.s+=this.sv*h}return this.s=cl(this.s,-o.far,o.far)}
 // yaw: which way his place on the ground looks. He comes round to it as fast as he can, not between two pictures. Gives back by how much he is seen behind it
 turn(yaw,dt,free=1){const o=this.o;if(this.f===null){this.f=yaw;this.yo=yaw;return 0}if(dt<=0)return Math.atan2(Math.sin(this.f-yaw),Math.cos(this.f-yaw));let d=Math.atan2(Math.sin(yaw-this.yo),Math.cos(yaw-this.yo));this.yo=yaw;const tv=d/dt;let e=Math.atan2(Math.sin(this.f-yaw),Math.cos(this.f-yaw))+d;const w=o.round+(90-o.round)*(1-free),n=Math.ceil(dt/.004),h=dt/n;for(let i=0;i<n;i++){e-=tv*h;this.fv+=(-w*w*e+w*(.9*tv-1.7*this.fv))*h;e+=this.fv*h}e=cl(e,-.45,.45);this.f=yaw+e;return e}
 lie(dt){this.slap=0;if(!(this.b>0||this.bv>0))return 0;this.bv-=this.o.fall*dt;this.b+=this.bv*dt;if(this.b<=0){this.slap=-this.bv;this.b=0;this.bv=this.slap>.9?this.slap*.30:0}return this.b}
}
// round: how quickly he comes round. w: how quickly he takes up a lean, z: how much of it he overshoots. reel, still: how fast he sways after a blow and how soon he is quiet. most: radians
export const BIG={w:13,z:.42,reel:7.2,still:.15,most:.42,kick:1.75,yaw:.055,push:1.5,hold:9,slow:.85,far:.26,climb:24,sink:.05,up:1.85,fall:11,round:17,rock:1.15,lid:9.5},
 LIGHT={w:21,z:.38,reel:12,still:.15,most:.5,kick:3.0,yaw:.05,push:2.2,hold:15,slow:.8,far:.22,climb:34,sink:.03,up:2.7,fall:19,round:30,rock:2.1,lid:15};
