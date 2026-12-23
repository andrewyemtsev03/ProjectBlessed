import * as THREE from 'three';
import { arm, point } from './railPose.js';

const {sin,cos,min,max,sqrt}=Math;
const clamp=t=>max(0,min(1,t));
const ease=t=>clamp(t)**2*(3-2*clamp(t));
// Local wrist (across, high, forward), blade yaw and lift, hip drive, knee bend,
// chest rotation, and extension of the off hand. Times use the melee clock.
const guard=[-.34,1.24,.39, .03,.21, 0,0, .06,0];
const keys=[
  null,
  [ // Straight extension, then lower the point into the next cut.
    [.034,-.39,1.29,.26, -.11,.12, -.038,.032, -.08,.08],
    [.098,-.12,1.33,.90, .045,-.028, .12,.063, .29,.82],
    [.132,-.12,1.34,.91, .047,-.028, .124,.063, .30,.87],
    [.237,-.43,1.12,.55, -.44,-.14, .035,.055, -.14,.31],
    [.36,...guard]
  ],
  [ // Start by the outside hip. Carry the point across the chest and up.
    [.066,-.60,1.02,.32, -1.19,-.29, -.045,.115, -.36,.36],
    [.142,-.11,1.26,.82, .047,.02, .062,.075, .15,.56],
    [.217,.32,1.59,.51, 1.16,.47, .05,.015, .51,.63],
    [.30,-.08,1.53,.34, .73,.64, -.022,.035, .19,.25],
    [.435,...guard]
  ],
  [ // Compress, drive from the back leg, stay over the front knee, recover.
    [.075,-.37,1.46,.19, .19,.36, -.108,.134, -.16,.18],
    [.112,-.42,1.34,.14, .16,.07, -.12,.17, -.18,.27],
    [.204,-.08,1.31,1.07, .033,-.018, .214,.188, .36,1],
    [.263,-.09,1.32,1.04, .034,.015, .21,.18, .34,1],
    [.365,-.29,1.39,.51, -.34,.36, .075,.102, .09,.38],
    [.455,-.36,1.30,.39, -.15,.27, .003,.025, .02,.06],
    [.565,...guard]
  ]
];

function motion(h,dt) {
  const pose=h.irisPose ||= {values:guard.slice(),start:guard.slice(),weight:0,move:null};
  const w=h.comboMove,t=h.comboTime, q=pose.values;
  if(w!==pose.move){
    pose.move=w;
    for(let i=0;i<q.length;i++)pose.start[i]=q[i];
  }
  const target=1-Math.min(1,h.run*1.65);
  pose.weight+=(target-pose.weight)*(1-Math.exp(-dt*(w?38:19)));
  if(!w) {
    for(let i=0;i<q.length;i++)q[i]+=(guard[i]-q[i])*(1-Math.exp(-dt*23));
    return pose;
  }
  // Shape-preserving cubic tangents carry momentum through the hit, without
  // overshooting the stops at full extension or at a change of direction.
  const path=keys[w.stage];
  let j=0;
  while(j<path.length-1 && t>path[j][0])j++;
  const a=path[j-1],b=path[j],c=path[j+1],prev=path[j-2];
  const span=b[0]-(a?.[0]||0), u=clamp(1+(t-b[0])/span),v=1-u;
  for(let i=0;i<q.length;i++){
    const k=i+1, x=a?a[k]:pose.start[i], y=b[k],d=y-x;
    const last=prev?prev[k]:pose.start[i];
    const m=a && (x-last)*d>0 ? (y-last)*span/(b[0]-(prev?.[0]||0)) : 0;
    const n=c && (c[k]-y)*d>0 ? (c[k]-x)*span/(c[0]-(a?.[0]||0)) : 0;
    q[i]=x+d*ease(u)+u*v*(v*m-u*n);
  }
  return pose;
}

const vec=()=>new THREE.Vector3();
const ahead=vec(),side=vec(),goal=vec(),blade=vec(),up=vec(),flat=vec();
const frame=new THREE.Matrix4(),local=new THREE.Quaternion();
const hip=vec(),axis=vec(),pole=vec(),thigh=vec(),calf=vec(),ankle=vec(),toe=vec();
const worldUp=new THREE.Vector3(0,1,0);
export function plant(h,lead,forward,lift,weight) {
  ahead.set(sin(h.root.rotation.y),0,cos(h.root.rotation.y)); side.set(ahead.z,0,-ahead.x);
  const name=lead?'Right':'Left', upper=h.b(name+'UpLeg'), lower=h.b(name+'Leg'), foot=h.b(name+'Foot');
  upper.getWorldPosition(hip);
  goal.copy(h.root.position).addScaledVector(ahead,forward).addScaledVector(side,lead?-.185:.215);
  goal.y+=.159+lift;
  foot.getWorldPosition(ankle).lerp(goal,weight);
  axis.subVectors(ankle,hip);
  const a=lower.position.length()*h.root.scale.x, b=foot.position.length()*h.root.scale.x;
  const d=max(.05,min(a+b-.002,axis.length()));
  axis.normalize();
  pole.copy(ahead).addScaledVector(side,lead?-.16:.92);
  pole.addScaledVector(axis,-pole.dot(axis)).normalize();
  const x=(d*d+a*a-b*b)/(2*d);
  thigh.copy(axis).multiplyScalar(x).addScaledVector(pole,sqrt(max(0,a*a-x*x)));
  calf.copy(axis).multiplyScalar(d).sub(thigh);
  point(upper,lower,thigh.normalize());
  point(lower,foot,calf.normalize());
  const tip=h.b(name+'ToeBase');
  foot.getWorldPosition(ankle);
  tip.getWorldPosition(toe).sub(ankle).normalize();
  goal.copy(ahead).addScaledVector(side,lead?-.08:1.13).normalize();
  goal.y=-1.04+lift*2;
  point(foot,tip,toe.lerp(goal.normalize(),weight).normalize());
}

export function fencePose(h,dt) {
  const {values:q,weight}=motion(h,dt);
  const [across,high,reach,turn,pitch,drive,bend,twist,counter]=q;
  const a=h.chA,w=h.comboMove,t=h.comboTime;
  const breath=.014*sin(h.t*3)*(1-counter);
  ahead.set(sin(a),0,cos(a));side.set(ahead.z,0,-ahead.x);
  const hips=h.b('Hips'),spine=h.b('Spine'),chest=h.b('Spine2');
  if(weight>.001) {
    const scale=h.root.scale.x;
    hips.position.lerp(goal.set(0,(1.171-bend+breath)/scale,(.015+drive)/scale),weight);
    hips.quaternion.slerp(local.setFromAxisAngle(worldUp,.32+twist*.4),weight);
    // The lead foot lands just before contact. The back foot follows later.
    const stride=w ? min(.52,h.comboStride*.65) : 0;
    const step=w ? ease((t-w.wind*.25)/(w.hit-w.wind*.25)) : 0;
    const gather=w ? ease((t-w.hit)/(w.again-w.hit)) : 0;
    const stretch=w ? (w.stage===3?.185:w.stage===1?.073:.035)*step*(1-gather) : 0;
    const frontLift=stride*.23*sin(Math.PI*step);
    const backLift=stride*.17*sin(Math.PI*gather);
    plant(h,true,.34+stretch+stride*.22*sin(Math.PI*step),frontLift,weight);
    plant(h,false,-.31-stride*.43*step*(1-gather),backLift,weight);
  }
  ahead.set(sin(a),0,cos(a));side.set(ahead.z,0,-ahead.x);
  spine.rotateX(drive*.94+.035*weight);
  chest.rotateY(twist*.68);
  h.b('Neck').rotateY(-.36*weight-.65*twist);
  h.b('Head').rotateX(-drive*.68);
  const yaw=a+turn, lift=pitch+breath-.18*h.run;
  blade.set(sin(yaw)*cos(lift),sin(lift),cos(yaw)*cos(lift));
  goal.copy(h.root.position).addScaledVector(ahead,reach).addScaledVector(side,across);
  goal.y+=high+breath-.12*h.run;
  arm(h,'Right',-1,goal,side,blade);
  if(!(h.cast<.62)) {
    goal.copy(h.root.position).addScaledVector(ahead,-.17-.64*counter).addScaledVector(side,.44+.14*counter);
    goal.y+=1.24+counter*.27+.11*sin(h.phase*Math.PI*2)*h.run;
    arm(h,'Left',1,goal,side,side);
  }
  const mount=h.sword;
  mount.parent.getWorldQuaternion(local);
  flat.set(cos(yaw),0,-sin(yaw));
  up.crossVectors(flat,blade).normalize();
  frame.makeBasis(up,blade.negate(),flat);
  mount.quaternion.setFromRotationMatrix(frame).premultiply(local.invert());
  mount.rotateY(.26+.62*twist);
}
