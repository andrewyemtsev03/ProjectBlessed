import * as THREE from 'three';
import { bearing } from './rail.js';
import { arm } from './railPose.js';

// Seconds in the existing melee clock. Pace affects footwork and the sword together.
const sequence = [
  { iris:1, dir:1, wind:.045, hit:.105, dodge:.13, again:.245, end:.405, travel:.93, reach:2.40, width:.24, power:.82 },
  { iris:2, dir:-1, wind:.065, hit:.146, dodge:.19, again:.305, end:.47, travel:.48, reach:2.24, arc:1.28, power:1 },
  { iris:3, dir:1, wind:.108, hit:.201, dodge:.27, again:.49, end:.62, travel:1.92, reach:2.68, width:.42, power:2 }
];
const smooth = t => { t=Math.max(0,Math.min(1,t)); return t*t*(3-2*t); };
const {sin,cos,hypot}=Math;
export function beginIris(g,input) {
  const w=sequence[g.far>0 && g.sw.iris ? g.sw.iris%3 : 0], p=g.pos;
  const range=w.travel+w.reach*g.P.reach;
  const angle=bearing(g,input,range+.6);
  // A small amount of help for thin targets. Reacquire on each click, then commit.
  let score=.30, gap=Infinity;
  for(const t of g.targets()){
    if(t.burst)continue;
    const x=t.x-p.x,z=t.z-p.z,d=hypot(x,z), a=Math.atan2(x,z);
    if(d>range+t.r || d<.01)continue;
    const error=Math.acos(Math.max(-1,Math.min(1,cos(a-angle))));
    const rating=error+d*.008-((t===g.hover || t===g.goal) ? .25 : 0);
    if(rating<score){score=rating;gap=d-t.r;g.turn=a;}
  }
  if(!Number.isFinite(gap))g.turn=angle;
  g.lunge=Math.min(w.travel,Math.max(0,gap-1.13));
  g.state='slash'; g.st=0; g.sw=w; g.did=g.whoosh=false;
  g.path=null; g.far=0; g.hero.stop(.06);
  return true;
}

export function advanceIris(g,dt) {
  const w=g.sw,t=g.st;
  if(t<w.hit || !g.did) {
    const d=g.turn-g.face;
    g.face+=Math.atan2(sin(d),cos(d))*Math.min(1,dt*g.P.pace*54);
  }
  if(!g.whoosh && t>=w.wind*.64){
    g.whoosh=true;
    g.snd.play('swing',{pick:[0,4,2][w.iris-1],r:[1.65,1.32,.97][w.iris-1],g:.76,w:.08});
    g.noise(7);
  }
  if(t>=w.end)g.state='free';
  // Integrate the distance, including the last partial frame before contact.
  const step=u=>smooth((u-w.wind*.38)/(w.hit-w.wind*.38));
  return dt>0 ? g.lunge*(step(t)-step(t-dt*g.P.pace))/dt : 0;
}

export function resolveIris(g) {
  if(g.did || g.st<g.sw.hit)return;
  g.did=true; g.face=g.turn;
  g.far=g.sw.iris===3 ? 0 : .72/g.P.pace;
  g.irisFX.stroke(g);
  g.strike();
}

export function withinIris(g,t) {
  const w=g.sw,p=g.pos,x=t.x-p.x,z=t.z-p.z,d=hypot(x,z);
  if(d>w.reach*g.P.reach+t.r || Math.abs((t.y??p.y)-p.y)>1.8)return false;
  const along=x*sin(g.face)+z*cos(g.face);
  if(along<0)return false;
  if(w.arc ? along<cos(w.arc)*d : Math.abs(x*cos(g.face)-z*sin(g.face))>w.width+t.r)return false;
  return g.spells.open(p.x,p.z,p.y+1.18,Math.atan2(x,z),d)>=d;
}

const vec=()=>new THREE.Vector3();
const ahead=vec(),side=vec(),goal=vec(),blade=vec(),up=vec(),flat=vec();
const frame=new THREE.Matrix4(),local=new THREE.Quaternion();
// Pose the rapier from the wrist. The other arm counterbalances the lunge.
export function fencePose(h) {
  const a=h.chA, w=h.fenceMove,t=h.fenceTime;
  const cut=w?.iris===2, long=w?.iris===3;
  const prep=w ? smooth(t/w.wind) : 0, drive=w ? smooth((t-w.wind)/(w.hit-w.wind)) : 0;
  const recover=w ? smooth((t-w.hit-.035)/(w.again-w.hit-.035)) : 0;
  const load=(prep-drive)*(1-recover), extend=drive*(1-recover);
  const sweep=cut ? (smooth((t-w.wind)/((w.hit-w.wind)*2))*2-1)*prep*(1-smooth((t-w.hit-.075)/.087)) : 0;
  const yaw=a+(cut ? -1.38*sweep : -.23*load)-.12*(1-extend);
  const lift=.24*(1-extend)+.014*sin(h.t*3)-.23*load+(cut?.49*sweep:0)-.04*extend;
  ahead.set(sin(a),0,cos(a));side.set(ahead.z,0,-ahead.x);
  blade.set(sin(yaw)*cos(lift),sin(lift),cos(yaw)*cos(lift));
  const spine=h.b('Spine');
  spine.rotateX((long?.26:.13)*extend-.11*load);
  spine.rotateY(.17*load-.25*extend-.32*sweep);
  goal.copy(h.root.position).addScaledVector(ahead,.32-.21*load+(long?.68:.52)*extend)
    .addScaledVector(side,-.35+.23*extend-.32*sweep);
  goal.y+=1.23+.11*extend+.24*sweep-.12*load+.022*sin(h.t*3);
  arm(h,'Right',-1,goal,side,blade);
  if(!(h.cast<.62)) {
    goal.copy(h.root.position).addScaledVector(ahead,-.17-.52*extend).addScaledVector(side,.39+.2*extend);
    goal.y+=1.13+load*.35+extend*.25;
    arm(h,'Left',1,goal,side,side);
  }
  const mount=h.sword;
  mount.parent.getWorldQuaternion(local);
  // The mesh runs down -Y with its broad guard in the XY plane.
  flat.set(cos(yaw),0,-sin(yaw));
  up.crossVectors(flat,blade).normalize();
  frame.makeBasis(up,blade.negate(),flat);
  mount.quaternion.setFromRotationMatrix(frame).premultiply(local.invert());
}
