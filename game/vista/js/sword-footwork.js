// His feet under a longsword cut struck while he walks. The clip keeps trunk, arms and blade exactly where they are; the legs below go on with the stride he was in, the way he really goes.
// hero.walkSword=true before hero.step, on every step of such a cut while he is steered. How far he goes is hero.drive, as ever. Without the flag nothing here runs.
//   k      how much of his legs is the stride's: 1 from the first step of the cut until he walks by himself again, so the stride is never begun anew
//   yaw    which way his legs face, in the world: toward where he goes, no farther from his chest than SIDE, and backwards if that is behind him. They come round to it, FAST radians a second at most
//   back   1 or -1: whether they go forward or backward in that. Turned round under him in full stride the foot in front stays the foot in front: the stride is mirrored (phase) and runs the other way
import * as THREE from 'three';
const V=()=>new THREE.Vector3(),Qn=()=>new THREE.Quaternion(),cl=(x,a,b)=>Math.max(a,Math.min(b,x)),ss=(a,b,x)=>{x=cl((x-a)/(b-a),0,1);return x*x*(3-2*x)},turn=a=>((a+Math.PI)%(2*Math.PI)+2*Math.PI)%(2*Math.PI)-Math.PI;
const UP=new THREE.Vector3(0,1,0),SIDE=1.2,ROUND=16,FAST=15,SWAY=14,FADE=16,PELVIS=.6,A=V(),B=V(),q=Qn(),r=Qn();
const LEG=['hip','knee','ankle','toe'];
export class Footwork{
 constructor(h){this.h=h;this.k=0;this.yaw=0;this.hip=V();this.shift=V();this.legs=h.feet.map(f=>({f,w:LEG.map(()=>Qn()),own:LEG.map(()=>Qn()),ball:V(),ank:V(),q:Qn(),was:LEG.map(()=>Qn()),y:0,age:9,last:null}))}
 get on(){return this.k>0}
 // how far his legs are turned under his chest
 get off(){return turn(this.yaw-this.h.yaw)}
 clear(){this.k=0}
 // once a step, before the stride goes on: whose the legs are, and which way they go. Gives back the sign of the stride, or 0 if it is none of his
 begin(dt,want){const h=this.h,a=h.act,strike=a&&!a.only;if(strike&&h.walkSword){a.walks=true;if(this.k<.999){if(!this.k){this.yaw=h.stood??h.yaw;this.mode=this.back=h.back||1;this.p=0;this.dir=this.eased=null;for(const l of this.legs){l.age=9;l.last=null;}}if((h.calm??1)<.999)this.seed(true);}this.k=1;}
  else if(!this.k)return 0;else if(strike&&!a.walks){/* something else has him now: the legs go over to it with the rest of him */if(a.legs===undefined)a.legs=this.k;this.k=a.legs*(1-ss(0,Math.max(a.fade,.06),a.age+dt));if(this.k<.002){this.k=0;return 0;}}
  const goes=want>.3,to=goes?Math.atan2(h.v.x,h.v.z):0,way=goes?turn(to-h.yaw):0;if(Math.abs(way)>1.9)this.mode=-1;else if(Math.abs(way)<1.6)this.mode=1;
  const d=turn(h.yaw+cl(this.mode<0&&goes?turn(way+Math.PI):way,-SIDE,SIDE)-this.yaw);this.yaw=turn(this.yaw+cl(d*(1-Math.exp(-dt*ROUND)),-FAST*dt,FAST*dt));
  if(goes){const l=Math.abs(turn(to-this.yaw)),was=this.back;if(l>1.75)this.back=-1;else if(l<1.4)this.back=1;A.set(Math.sin(to),0,Math.cos(to));if(!this.dir)this.dir=A.clone().multiplyScalar(this.back);else{if(this.back!==was&&Math.cos(turn(to-this.to))>0){const G=h.G,m=h.mix||0,mid=G.st.map(q=>2*q[0][0]+q[0][1]),r=mid[0]+(mid[1]-mid[0])*m;h.phase=((r-h.phase)%1+1)%1;this.dir.negate();this.seed();}this.dir.lerp(A.multiplyScalar(this.back),1-Math.exp(-dt*SWAY));}this.to=to;}
  else this.dir||=V().set(Math.sin(this.yaw),0,Math.cos(this.yaw));
  if(!strike&&(h.calm??1)>=.999&&!h.out&&Math.abs(this.off)<.01&&(!goes||this.dir.dot(A.set(Math.sin(to),0,Math.cos(to)).multiplyScalar(this.back))>.999)){this.k=0;return 0;}
  for(const l of this.legs)(l.last||=V()).setFromMatrixPosition(l.f.ankle.matrixWorld);this.p+=(cl(this.off*PELVIS,-.7,.7)-this.p)*(1-Math.exp(-dt*18));return this.back}
 // how the stride has his legs, when it is laid and the clip is not yet
 read(){const h=this.h,yaw=h.yaw;h.yaw=this.yaw;h.set();h.place();h.yaw=yaw;this.hip.setFromMatrixPosition(h.b.Hips.matrixWorld);this.at=h.hip.clone();
  for(const l of this.legs){const f=l.f;LEG.forEach((n,i)=>{f[n].getWorldQuaternion(l.w[i]);l.own[i].copy(f[n].quaternion)});l.ball.setFromMatrixPosition(f.toe.matrixWorld);l.ank.setFromMatrixPosition(f.ankle.matrixWorld);if(l.age<.5){const e=Math.exp(-Math.max(0,l.age)*FADE);for(let i=0;i<3;i++)l.w[i].slerp(q.setFromAxisAngle(UP,this.yaw).multiply(l.was[i]),e);}}}
 // the stride takes his feet up from where they are seen, at the speed they have: the cut was begun standing and he goes only now (all), or it runs the other way from here on (what stands goes on standing)
 seed(all){const h=this.h,Y=q.setFromAxisAngle(UP,-this.yaw).clone();for(const l of this.legs){const f=l.f;f.fresh=false;l.age=-1;(l.from||=V()).setFromMatrixPosition(f.ankle.matrixWorld);if(l.last)l.from.add(A.copy(l.from).sub(l.last).clampLength(0,.25));LEG.forEach((n,i)=>f[n].getWorldQuaternion(l.was[i]).premultiply(Y));if(!all)l.was[2].premultiply(r.setFromAxisAngle(UP,-(f.twist||0)));else{f.down=f.done=false;f.step=-1;f.twist=0;f.err?.set(0,0,0);f.y=(h.y??0)-h.p.y;}}}
 // the stride's feet go under the clip's hips
 below(dt){const h=this.h;this.shift.set(h.hip.x-this.at.x,0,h.hip.z-this.at.z).applyAxisAngle(UP,h.yaw);/* hips of the stride were turned about the root with the legs */A.set(this.at.x,0,this.at.z);this.shift.add(B.copy(A).applyAxisAngle(UP,h.yaw)).sub(A.applyAxisAngle(UP,this.yaw));/* when he turns sharply his feet come after */if(this.eased)this.eased.lerp(this.shift,1-Math.exp(-dt*28));else this.eased=this.shift.clone();this.shift.copy(this.eased);
  for(const l of this.legs){l.ball.add(this.shift);l.ank.add(this.shift);if(l.age>=0)l.age+=dt;}}
 // the stride's foot has its place: what is left between it and where he had it dies out
 meet(f,ank){const l=this.legs[f.i];if(l.age>=0)return;l.age=0;l.y=l.from.y-ank.y-f.y;if(!f.down){f.off.copy(l.from).sub(ank);f.off.y=0;}}
 // his pelvis comes round halfway to his legs; chest, arms and blade stay to a hair
 pelvis(calm){const h=this.h,b=h.b,p=this.p*this.k*(1-calm);if(Math.abs(p)<1e-4)return;const top=b.Spine2,w=top.getWorldQuaternion(Qn()),at=V().setFromMatrixPosition(top.matrixWorld);h.rot(b.Hips,q.setFromAxisAngle(UP,p).clone());for(const n of ['Spine','Spine1'])h.rot(b[n],Qn().setFromAxisAngle(UP,-p/3));this.face(top,w,1);at.sub(A.setFromMatrixPosition(top.matrixWorld)).applyAxisAngle(UP,-h.yaw);b.Hips.position.add(at);b.Hips.updateWorldMatrix(false,true);}
 face(b,w,k){b.parent.getWorldQuaternion(r).invert();r.multiply(w);if(k>=1)b.quaternion.copy(r);else b.quaternion.slerp(r,k);b.updateWorldMatrix(false,true)}
 // the leg bends as in the stride, before it is brought to where the foot stands
 leg(f){const l=this.legs[f.i];for(let i=0;i<3;i++)this.face(f[LEG[i]],l.w[i],this.k);if(this.k>=1)f.toe.quaternion.copy(l.own[3]);else f.toe.quaternion.slerp(l.own[3],this.k);f.toe.updateWorldMatrix(false,true);}
 // that, in height; and no boot goes into the ground
 rest(f,ball,floor){const l=this.legs[f.i];if(l.age<.5)f.t.y+=l.y*Math.exp(-l.age*FADE);f.t.y+=Math.max(0,floor-ball.y-f.rise);}
}
