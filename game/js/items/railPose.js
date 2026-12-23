import * as THREE from 'three';
import { HEIGHT } from './rail.js';

// Two-link arm solve in world space. Each elbow bends down and out; slight
// shoulder movement from the running animation survives under the aiming pose.
const vec = () => new THREE.Vector3();
const shoulder=vec(), reach=vec(), pole=vec(), elbow=vec(), direction=vec(), current=vec();
const hand=vec(), ahead=vec(), side=vec(), pivot=vec(), target=vec();
const rot=new THREE.Quaternion(), parent=new THREE.Quaternion(), basis=new THREE.Matrix4();
export function point(joint,child,dir) {
  joint.updateWorldMatrix(true,false);
  child.getWorldPosition(current).sub(direction.setFromMatrixPosition(joint.matrixWorld)).normalize();
  rot.setFromUnitVectors(current,dir);
  joint.parent.getWorldQuaternion(parent);
  rot.multiply(parent).premultiply(parent.invert());
  joint.quaternion.premultiply(rot);
}
export function arm(hero,name,sign,goal=target,axis=side,grasp=ahead) {
  const upper=hero.b(name+'Arm'), lower=hero.b(name+'ForeArm'), wrist=hero.b(name+'Hand');
  upper.getWorldPosition(shoulder);
  const a=lower.position.length()*hero.root.scale.x, b=wrist.position.length()*hero.root.scale.x;
  reach.subVectors(goal,shoulder);
  const d=THREE.MathUtils.clamp(reach.length(),Math.abs(a-b)+.001,a+b-.001);
  reach.normalize();
  pole.copy(axis).multiplyScalar(sign*.56); pole.y=-1;
  pole.addScaledVector(reach,-pole.dot(reach)).normalize();
  const u=(d*d+a*a-b*b)/(2*d);
  elbow.copy(reach).multiplyScalar(u).addScaledVector(pole,Math.sqrt(Math.max(0,a*a-u*u)));
  point(upper,lower,hand.copy(elbow).normalize());
  point(lower,wrist,hand.copy(reach).multiplyScalar(d).sub(elbow).normalize());
  point(wrist,hero.b(name+'HandMiddle4'),grasp);
}

export function brace(hero) {
  const a=hero.chA, t=hero.fireTime;
  // Sharp rearward impulse, delayed muzzle climb and a smaller return below level.
  const kick=t>0 ? Math.min(1,t/.027)*Math.exp(-13*Math.max(0,t-.027)) : 0;
  const lift=t>0 ? .27*Math.sin(t*19)*Math.exp(-10*t) : 0;
  ahead.set(Math.sin(a),0,Math.cos(a)); side.set(ahead.z,0,-ahead.x);
  pivot.copy(hero.root.position).addScaledVector(side,-.10).addScaledVector(ahead,.355-.145*kick);
  pivot.y+=HEIGHT-.15+.022*kick+.012*Math.sin(hero.t*3.5);
  target.copy(pivot).addScaledVector(ahead,-.09);
  arm(hero,'Right',-1);
  // Use the wrist as the socket so the barrel and the tracer share an origin.
  const mount=hero.sword;
  mount.parent.getWorldQuaternion(parent);
  mount.position.copy(pivot); mount.parent.worldToLocal(mount.position);
  reach.copy(ahead).multiplyScalar(-Math.cos(lift)); reach.y=-Math.sin(lift);
  pole.crossVectors(reach,side);
  rot.setFromRotationMatrix(basis.makeBasis(pole,reach,side));
  mount.quaternion.copy(parent.invert().multiply(rot));
  if (!hero.chOn && !(hero.cast<.62)) {
    target.copy(pivot).addScaledVector(ahead,.19).addScaledVector(side,.095);
    target.y+=.026+lift*.32;
    arm(hero,'Left',1);
  }
}
