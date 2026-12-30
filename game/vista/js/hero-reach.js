// A walking strike at somebody who stands just out of reach: he throws himself after the blow. Over the clip, and only while hero.reaches says so (fight.js: outreach); without it nothing here runs.
//   his hips go out over the front foot and down, his chest leans and turns the shoulder of the striking arm into the blow, that arm goes out to its full length the way the clip has it swing, the other one stays back as his balance
//   the boot that is in the air comes down farther on, the way he walks, and stands there: one long step. No boot that stands is touched, and how fast he goes is not decided here
// The way of the blade between two pictures is asked of the same bones (at), so what the blade meets is what one sees it meet.
//   hero.reaches={clip,hand,a: how much of it (0..1), to: [x,z] which way, unit, from, hit, cut, again: seconds of the clip}
import * as THREE from 'three';
const V=()=>new THREE.Vector3(),Qn=()=>new THREE.Quaternion(),cl=(x,a=0,b=1)=>Math.max(a,Math.min(b,x)),ss=(a,b,x)=>{x=cl((x-a)/(b-a));return x*x*(3-2*x)};
const UP=new THREE.Vector3(0,1,0),HIPS=.24,DOWN=.15,LEAN=.60,TWIST=.55,ARM=.985,OUT=.35,HIGH=.8,STEP=.30,A=V(),B=V(),C=V(),q=Qn(),SPINE=[['Hips',.22],['Spine',.26],['Spine1',.28],['Spine2',.24]];
export class Reach{
 constructor(h){this.h=h;this.x=0;this.x0=0;this.with=1;this.a=0;this.to=V();this.way=V();this.act=null;this.r=null}
 clear(){this.x=this.a=0;this.act=this.r=null}
 get on(){return this.x>.001||!!this.h.reaches}
 // how far out he is at time t of the clip: out before the blade meets, held until it is through, and back before the next strike of that hand
 env(t){const r=this.r;return r&&this.h.act===this.act?t<=r.cut+.015?this.x0+(1-this.x0)*ss(0,r.hit*.78,t):1-ss(r.cut+.015,r.again+.12,t):null}
 begin(dt){const h=this.h,r=h.reaches,a=h.act;if(r&&a?.name===r.clip){if(this.act!==a){this.act=a;this.x0=this.x;if(this.x<.02){this.a=r.a;this.to.set(r.to[0],0,r.to[1])}}this.r=r;const k=1-Math.exp(-dt*30);this.a+=(r.a-this.a)*k;this.to.lerp(A.set(r.to[0],0,r.to[1]),k).normalize()}}
 // once a step, when the clip has gone on
 step(dt){const e=this.env(this.h.act?.t);if(e===null){this.r=null;this.x*=Math.exp(-dt*11);if(this.x<.004)this.clear()}else this.x=e;const v=Math.hypot(this.h.v.x,this.h.v.z);if(v>1)this.way.set(this.h.v.x/v,0,this.h.v.z/v);/* going back from him he cannot throw his weight that way: chest and arm have to do it */{const w=cl(1+1.4*this.way.dot(this.to));this.with=this.x<.1?w:this.with+(w-this.with)*(1-Math.exp(-dt*22))}/* down first: then his front boot can reach as far as it is to go */if(this.x*this.a>.002)this.sink(this.x*this.a)}
 sink(k){const h=this.h,H=h.b.Hips;A.copy(this.to).multiplyScalar(HIPS*k*this.with).applyAxisAngle(UP,-h.yaw);H.position.add(A);H.position.y-=DOWN*k;H.updateWorldMatrix(false,true)}
 // the boot in the air goes farther
 stride(f,ball,ank){if(f.down)return;const k=STEP*this.x*this.a*this.with;ball.addScaledVector(this.way,k);ank.addScaledVector(this.way,k)}
 // his body, as his bones stand now. x: how far out, if that is not a whole step (then his hips are not down yet)
 lay(x){const part=x!==undefined;if(!part)x=this.x;const h=this.h,b=h.b,k=x*this.a;if(k<.002||!this.hand_())return;const right=this.hand==='r',n=right?'Right':'Left',S=b[n+'Arm'],F=b[n+'ForeArm'],H=b[n+'Hand'],pos=(o,v)=>v.setFromMatrixPosition(o.matrixWorld);
  const s0=pos(S,V()),h0=pos(H,V()),turn=H.getWorldQuaternion(Qn()),head=b.Head.getWorldQuaternion(Qn()),out=h0.clone().sub(s0),len=out.length();
  if(part)this.sink(k);
  C.set(this.to.z,0,-this.to.x);for(const [m,w] of SPINE)h.rot(b[m],Qn().setFromAxisAngle(C,LEAN*w*k).multiply(q.setFromAxisAngle(UP,(right?1:-1)*TWIST*(m==='Hips'?.12:.88/3)*k)));
  // his eyes stay on whom he strikes at
  b.Head.parent.getWorldQuaternion(q).invert().multiply(head);b.Head.quaternion.slerp(q,.75);b.Head.updateWorldMatrix(false,true);
  // the arm: the same way out from the shoulder, but all of its length. The fist turns only so much that the blade goes out with it, and cuts as it did
  const l1=pos(S,A).distanceTo(pos(F,B)),l2=B.distanceTo(pos(H,C)),s=pos(S,V()),d=out.divideScalar(len),L=len+Math.max(0,(l1+l2)*ARM-len)*k,t=s.clone().addScaledVector(d,L);/* at the height the clip has his fist, however low he goes himself */t.y+=(h0.y-t.y)*HIGH*k;{const y=cl(t.y-s.y,-L*.95,L*.95),w=Math.hypot(t.x-s.x,t.z-s.z)||1,m=Math.sqrt(L*L-y*y)/w;t.set(s.x+(t.x-s.x)*(1+(m-1)*k),s.y+y,s.z+(t.z-s.z)*(1+(m-1)*k))}h.leg({hip:S,knee:F,ankle:H},t);H.parent.getWorldQuaternion(q).invert().multiply(turn);H.quaternion.copy(q);H.updateWorldMatrix(false,true);A.set(0,1,0).transformDirection(b['hand_'+this.hand].matrixWorld);h.rot(H,Qn().slerp(q.setFromUnitVectors(A,d),OUT*k))}
 hand_(){if(this.r)this.hand=this.r.hand;return this.hand}
}
