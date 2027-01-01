// A ROPE BETWEEN TWO who hold its ends. It hangs, lies on the ground, drags, jumps tight, and is cut in the middle: then each has his half. Two halves of assets/world/foes/rope/rope.glb, bent on the card like every body; where it goes is reckoned here, seventeen points with weight. No rules.
//   const r=await Rope.make(assets);for(const b of r.b){world.join(b);world.own?.known?.(b.root)}
//   every picture:  r.step(dt,A,B,{tight:0..1,floor:(x,z)=>y})     A, B: {shoulder:[x,y,z],hand:[x,y,z]} or null, whoever let go of it       r.cut()   r.whole()   r.mid {x,y,z}   r.near(x,z) the point of it nearest to there      r.hide(half,on)
import * as THREE from 'three';import {loadFoe} from '../assets/shore/foes/body.js';
const N=16,H=8,STEP=1/90,G=9.8,hyp=Math.hypot,WHERE=new URL('../assets/world/foes/',import.meta.url).href,Z=new THREE.Vector3(0,0,1),t=new THREE.Vector3(),q=new THREE.Quaternion();
export const LONG=3.7/* metres between two shoulders */;
export class Rope{
 static async make(assets){return new Rope(await Promise.all([0,1].map(()=>loadFoe({assets,kind:'rope',from:WHERE,feel:{porous:.2,vary:.1}}))))}
 constructor(b){this.b=b;this.P=Array.from({length:N+1},()=>({x:0,y:0,z:0,a:0,b:0,c:0}));this.parted=false;this.left=0;this.fresh=true;this.turn=b.map(()=>Array.from({length:H+1},()=>new THREE.Quaternion()));this.far_=[false,false]}
 get mid(){return this.P[H]}
 near(x,z){let m=this.P[H],d=1e9;for(let i=2;i<=N-2;i++){const p=this.P[i],e=(p.x-x)**2+(p.z-z)**2;if(e<d){d=e;m=p}}return m}
 cut(){if(this.parted)return;this.parted=true;/* it was tight: both ends fly */for(const i of[H-2,H-1,H,H+1,H+2]){const p=this.P[i],s=i<H?-1:i>H?1:0,o=this.P[i<H?0:N],l=hyp(o.x-p.x,o.z-p.z)||1;p.a-=(o.x-p.x)/l*.05*Math.abs(s);p.c-=(o.z-p.z)/l*.05*Math.abs(s);p.b-=.03*Math.random()}this.q=this.P[H];this.other={...this.P[H]}}
 whole(){this.parted=false;this.other=null}
 hide(i,on=true){this.b[i].root.visible=!on}
 lay(A,B){const a=(A||B).shoulder,b=(B||A).shoulder;this.P.forEach((p,i)=>{const k=Math.max(0,Math.min(1,(i-1)/(N-2)));p.x=p.a=a[0]+(b[0]-a[0])*k;p.y=p.b=a[1]+(b[1]-a[1])*k;p.z=p.c=a[2]+(b[2]-a[2])*k})}
 step(dt,A,B,{tight=0,floor=()=>0,cam=null}={}){if(this.fresh&&(A||B)){this.fresh=false;this.lay(A,B);this.jump=true}const P=this.P;
  if(dt>0){const far=A&&B&&!this.parted?hyp(A.shoulder[0]-B.shoulder[0],A.shoulder[1]-B.shoulder[1],A.shoulder[2]-B.shoulder[2]):0,l0=LONG*1.06/(N-2),l=far?Math.max(far*1.004/(N-2),l0*(1-tight)+far*1.004/(N-2)*tight):l0;this.left=Math.min(.06,this.left+dt);while(this.left>=STEP){this.left-=STEP;this.moment(A,B,l,tight,floor)}}
  this.pins(A,B);this.draw(cam)}
 // the hand holds it only where the hand is at the shoulder
 pins(A,B){const P=this.P,set=(p,v)=>{p.x=v[0];p.y=v[1];p.z=v[2]};for(const [E,i,j] of[[A,0,1],[B,N,N-1]])if(E){set(P[j],E.shoulder);const d=hyp(E.hand[0]-E.shoulder[0],E.hand[1]-E.shoulder[1],E.hand[2]-E.shoulder[2]);if(d<.46)set(P[i],E.hand)}}
 moment(A,B,l,tight,floor){const P=this.parted?[...this.P,this.other]:this.P,drag=.988-.03*tight;for(const p of P){const x=p.x,y=p.y,z=p.z,on=p.on?.55:drag;p.x+=(x-p.a)*on;p.y+=(y-p.b)*drag-G*STEP*STEP;p.z+=(z-p.c)*on;p.a=x;p.b=y;p.c=z}
  const pull=(a,b,l)=>{const x=b.x-a.x,y=b.y-a.y,z=b.z-a.z,d=hyp(x,y,z)||1e-4,k=(d-l)/d*.5;if(d<l)return;a.x+=x*k;a.y+=y*k;a.z+=z*k;b.x-=x*k;b.y-=y*k;b.z-=z*k};
  for(let it=0;it<16;it++){this.pins(A,B);for(let n=0;n<N;n++){const i=it&1?N-1-n:n,a=this.P[i],b=this.parted&&i+1===H?this.other:this.P[i+1];pull(a,b,i===0||i===N-1?.27:l)}}
  for(const p of P){const y=floor(p.x,p.z)+.035;p.on=p.y<y;if(p.on){p.y=y;if(p.b<y)p.b=y}}this.pins(A,B)}
 draw(cam){const P=this.P;for(const h of[0,1]){const b=this.b[h];if(!b.root.visible)continue;/* the one half from his end inward, the other from the other's: in the middle they meet */const at=i=>h?P[N-i]:this.parted&&i===H?this.other:P[i],o=at(1),r=b.root.position.set(o.x,o.y,o.z);let last=null;for(let i=0;i<=H;i++){const p=at(i),e=at(Math.max(0,i-1)),f=at(Math.min(H,i+1)),n=b.bones['R'+i],u=this.turn[h][i];n.position.set(p.x-r.x,p.y-r.y,p.z-r.z);t.set(f.x-e.x,f.y-e.y,f.z-e.z);if(t.lengthSq()<1e-8)t.set(0,-1,0);t.normalize();if(last){/* carried on from the joint before, so that the plait does not twist */q.setFromUnitVectors(v.copy(Z).applyQuaternion(last),t);u.copy(q).multiply(last)}else{q.setFromUnitVectors(v.copy(Z).applyQuaternion(u),t);u.premultiply(q)}last=u;n.quaternion.copy(u)}
   if(!h&&!this.parted){/* whole, the second half takes up the plait where the first has it */}if(cam){const d=cam.position.distanceTo(b.root.position)>16;if(d!==this.far_[h]){this.far_[h]=d;b.far(d)}}b.step(!!this.jump)}this.jump=false}
}
const v=new THREE.Vector3();
