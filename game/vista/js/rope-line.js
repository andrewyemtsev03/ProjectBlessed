// WHAT A ROPE MAN THROWS: a sling with its stone, and 8.4 m of cord with a stone hook. One body (assets/world/foes/ropeline), its joints laid in the world here. No rules: js/roam-ropeman.js says what he does and when the stone or the hook is where.
//   const l=await RopeLine.make(assets);world.join(l.b);world.own?.known?.(l.b.root)
//   every picture:  l.step(dt,{hand,other,yaw,floor,cam})    hand: who swings the sling, other: who holds the line, [x,y,z]
//   THE SLING   l.turn: times a second it goes round over him (0 it hangs); l.tilt [x,z] how far its circle leans, and where to; l.loaded: the stone is in it      l.looses(to,sec) the stone is on its way, gives back where from      l.stone {x,y,z,k 0..1} while it flies      l.on(fn): 'round' each time it has gone round
//   THE HOOK    l.hook=null: put away      l.hook={x,y,z,s,c,slack 0..1}: there it is, pointing that way
import * as THREE from 'three';import {loadFoe} from '../assets/shore/foes/body.js';
const NS=7,DS=.17,NL=28,DL=.30,WHERE=new URL('../assets/world/foes/',import.meta.url).href,Z=new THREE.Vector3(0,0,1),t=new THREE.Vector3(),q=new THREE.Quaternion(),TAU=Math.PI*2,cl=(x,a=0,b=1)=>Math.max(a,Math.min(b,x)),ss=x=>{x=cl(x);return x*x*(3-2*x)},hyp=Math.hypot;
export const REACH=NS*DS;
export class RopeLine{
 static async make(assets){return new RopeLine(await loadFoe({assets,kind:'ropeline',from:WHERE,feel:{porous:.2,vary:.1,cloth:.08}}))}
 constructor(b){this.b=b;this.turn=0;this.rate=0;this.a=Math.random()*TAU;this.up=0;this.tilt=[0,0];this.lean=[0,0];this.loaded=true;this.hook=null;this.stone=null;this.fn=null;this.hang=[0,0];this.was=null;this.S=Array.from({length:NS+1},()=>[0,0,0]);this.L=Array.from({length:NL+1},()=>[0,0,0]);this.first=true;this.thin=false}
 on(f){this.fn=f}
 hide(on=true){this.b.root.visible=!on}
 // where the stone leaves it
 looses(to,sec){const p=this.S[NS];this.loaded=false;this.stone={from:[...p],to:[...to],t:0,T:sec,x:p[0],y:p[1],z:p[2],k:0};return p}
 put(n,p,tx,ty,tz,k=1){const b=this.b.bones[n],r=this.b.root.position;b.position.set(p[0]-r.x,p[1]-r.y,p[2]-r.z);t.set(tx,ty,tz);if(t.lengthSq()>1e-9){t.normalize();/* carried on, so that it does not twist */q.setFromUnitVectors(v.copy(Z).applyQuaternion(b.quaternion),t);b.quaternion.premultiply(q).normalize()}b.scale.setScalar(k)}
 step(dt,{hand,other,floor=()=>0,cam=null}){const S=this.S,L=this.L,r=this.b.root;r.position.set(hand[0],floor(hand[0],hand[2]),hand[2]);
  if(dt>0){this.rate+=(this.turn-this.rate)*(1-Math.exp(-dt*(this.turn>this.rate?5:3.5)));const a0=this.a;this.a+=this.rate*TAU*dt;if(this.turn>0&&Math.floor(a0/TAU)!==Math.floor(this.a/TAU))this.fn?.('round',{rate:this.rate});/* it lies in the air as soon as it is quick enough */const to=ss((this.rate-.45)/.75);this.up+=(to-this.up)*(1-Math.exp(-dt*7));for(const i of[0,1])this.lean[i]+=(this.tilt[i]-this.lean[i])*(1-Math.exp(-dt*6));if(this.was){/* hanging, it is left behind a little */const k=1-Math.exp(-dt*7);for(const i of[0,1]){const v=(hand[i*2]-this.was[i*2])/dt;this.hang[i]+=(cl(-v*.12,-.5,.5)-this.hang[i])*k}}this.was=[...hand]}
  /* the cord trails behind its own hand the more the farther out: seen from above a comma, not a spoke */const u=this.up,x0=hand[0],y0=hand[1],z0=hand[2];for(let i=0;i<=NS;i++){const f=i/NS,A=this.a-.55*f*u,s=f*REACH,cx=Math.sin(A),cz=Math.cos(A),ly=-(this.lean[0]*cx+this.lean[1]*cz)+.05-.16*(1-u),o=S[i],h=[this.hang[0]*f,-1,this.hang[1]*f],m=hyp(...h);let dx=cx*u+h[0]/m*(1-u),dy=ly*u+h[1]/m*(1-u),dz=cz*u+h[2]/m*(1-u);const l=hyp(dx,dy,dz)||1;o[0]=x0+dx/l*s;o[1]=y0+dy/l*s;o[2]=z0+dz/l*s;const g=floor(o[0],o[2])+.03;if(o[1]<g){/* what is too long for him lies on the ground */const over=g-o[1];o[1]=g;o[0]+=over*.5*Math.sin(this.a);o[2]+=over*.5*Math.cos(this.a)}}
  for(let i=0;i<=NS;i++){const a=S[Math.max(0,i-1)],b=S[Math.min(NS,i+1)];this.put('S'+i,S[i],b[0]-a[0],b[1]-a[1],b[2]-a[2])}
  const w=this.stone;if(w){w.t+=dt;const k=w.k=cl(w.t/w.T);w.x=w.from[0]+(w.to[0]-w.from[0])*k;w.z=w.from[2]+(w.to[2]-w.from[2])*k;w.y=w.from[1]+(w.to[1]-w.from[1])*k+.5*k*(1-k);this.put('Stone',[w.x,w.y,w.z],Math.sin(w.t*23),Math.cos(w.t*23),.3);if(k>=1)this.stone=null}else this.put('Stone',S[NS],0,0,0,this.loaded?1:.001);
  /* the line: from the hook back to the hand; what is not out yet is in the hand */const H=this.hook;if(H&&other){const ex=H.x-H.s*.02,ey=H.y,ez=H.z-H.c*.02,dx=other[0]-ex,dy=other[1]-ey,dz=other[2]-ez,d=hyp(dx,dy,dz)||.01,sag=(H.slack||0)*Math.min(1.1,.10+d*.16),wave=(H.wave||0);for(let i=0;i<=NL;i++){const k=Math.min(1,(NL-i)*DL/d),b=Math.sin(Math.PI*k),p=L[i];p[0]=ex+dx*k+dz/d*wave*Math.sin(k*9-this.a*3)*b;p[1]=ey+dy*k-4*sag*k*(1-k);p[2]=ez+dz*k-dx/d*wave*Math.sin(k*9-this.a*3)*b;const g=floor(p[0],p[2])+.018;if(p[1]<g)p[1]=g}
   for(let i=0;i<=NL;i++){const a=L[Math.max(0,i-1)],b=L[Math.min(NL,i+1)],held=(NL-i)*DL>=d+.3;this.put('L'+i,L[i],b[0]-a[0],b[1]-a[1],b[2]-a[2],held?.001:1)}this.put('Hook',[H.x,Math.max(H.y,floor(H.x,H.z)+.03),H.z],H.s,-.10,H.c)}
  else{const p=other||hand;for(let i=0;i<=NL;i++)this.put('L'+i,p,0,0,0,.001);this.put('Hook',p,0,0,0,.001)}
  if(cam){const d=cam.position.distanceTo(r.position)>22;if(d!==this.thin){this.thin=d;this.b.far(d)}}this.b.step(this.first);this.first=false}
}
const v=new THREE.Vector3();
