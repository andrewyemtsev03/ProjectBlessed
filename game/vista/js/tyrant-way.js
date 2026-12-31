// THE WAY OF EIGHT TONNES behind a root that has no weight. The rules move that as they like; this goes after it as fast as so much animal can, and never faster. Plain numbers, no three.js.
const cl=(x,a,b)=>x<a?a:x>b?b:x,turn=(a,b)=>Math.atan2(Math.sin(a-b),Math.cos(a-b));
/* m/s²: how it throws itself into a charge; how it starts and stops at a walk; how hard it can ever brake. rad/s²: how it takes up a turn */const THROW=60,WALK=9,BRAKE=70,TURN=13;
export class Way{
 constructor(size=1){this.k=size;this.put(0,0,0)}
 put(x,z,yaw){this.x=this.rx=x;this.z=this.rz=z;this.yaw=this.ryaw=yaw;this.vx=this.vz=this.w=0;this.fast=false;this.brake=0;return this}
 far(x,z){return Math.hypot(x-this.x,z-this.z)}
 // charge: how far past the root it may slide when that stops (0: it does not charge)   crash: it ran into something   lies: it is on its side yet, and turns only when it has its feet under it   dies: how fast its last steps go, m/s, or -1   free(x,z): may it stand there
 step(dt,x,z,yaw,{charge=0,crash=false,dies=-1,lies=false,free=()=>true}={}){const s=this.k,ux=(x-this.rx)/dt,uz=(z-this.rz)/dt,u=Math.hypot(ux,uz),wr=turn(yaw,this.ryaw)/dt;this.rx=x;this.rz=z;this.ryaw=yaw;
  let ax,az,most;const v=Math.hypot(this.vx,this.vz);
  if(dies>=0){/* the last steps, and what speed it still has */const S=Math.sin(this.yaw),C=Math.cos(this.yaw),q=free(this.x+S*1.2*s,this.z+C*1.2*s)?dies:0;this.fast=false;this.brake=0;ax=S*q;az=C*q;most=q>v?30:26}
  else if(charge&&u>3){this.fast=true;this.over=charge;this.brake=0;ax=ux;az=uz;most=THROW*s}
  else{if(this.fast){/* the root stands. How much way is left to it */this.fast=false;const dx=this.vx/(v||1),dz=this.vz/(v||1),lag=(x-this.x)*dx+(z-this.z)*dz;let o=crash?0:this.over*s;while(o>.05&&!(free(x+dx*o,z+dz*o)&&free(x+dx*(o+3*s),z+dz*(o+3*s))&&free(x+dx*(o+5.8*s),z+dz*(o+5.8*s))))o-=.25;this.brake=Math.min(BRAKE*s,v*v/(2*Math.max(.3,lag+Math.max(0,o))))}
   if(this.brake){most=this.brake;ax=az=0;if(v<.3)this.brake=0}
   if(!this.brake){const ex=x-this.x,ez=z-this.z,e=Math.hypot(ex,ez),cap=Math.min(e*1.9,(u>.4?1.7:.95)*s);if(e<.012&&u<.01){ax=az=0}else{ax=ux+(e?ex/e*cap:0);az=uz+(e?ez/e*cap:0)}most=WALK*s}}
  const dx=ax-this.vx,dz=az-this.vz,d=Math.hypot(dx,dz),m=Math.min(1,most*dt/(d||1));this.vx+=dx*m;this.vz+=dz*m;this.x+=this.vx*dt;this.z+=this.vz*dt;
  const e=turn(yaw,this.yaw),c=Math.abs(e)>.35?1.5:1.1,want=dies>=0||lies?0:Math.abs(e)<.004&&!wr?0:cl(wr+cl(e*5,-c,c),-1.95,1.95);this.w+=cl(want-this.w,-TURN*dt,TURN*dt);this.yaw+=this.w*dt}
}
