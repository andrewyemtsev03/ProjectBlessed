// The wave breaks her balance. Pick a patch of ground once, before the
// player can run away. The weighted rods still decide where the jaws land.
import {KS,BACK,KI} from './serpent-neck.js';
import {PIECES} from './serpent-mass.js';
import {cl,ss} from './serpent-spine.js';

const dist=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z);
// Allow for compression when the shock pushes both necks into one another.
const bend=Float64Array.from({length:PIECES},(_,k)=>{
 const i=Math.min(k,PIECES-1-k);
 return (i<10?.19:i<17?.135:.126)/KI[Math.max(0,KS-i)];
});
function target(s,h,at,yaw,other){
 const first=!other,root=h.rod.at(KS-10),body=s.mass.x;
 const from=h.pos,bearing=Math.atan2(from.x-at.x,from.z-at.z);
 const r=first?3.18:cl(dist(from,at),4.8,6.8);
 let best,score=Infinity;
 for(let i=0;i<48;i++){
  const a=yaw+i*Math.PI/24,q={x:at.x+r*Math.sin(a),z:at.z+r*Math.cos(a)};
  const travel=dist(from,q),l=dist(root,q)||1;
  // Leave room for the whole jaw, the other end and the low flank.
  // Aiming both ends along the same ray can put the far one on the nape.
  let gap=0;
  for(const m of [-2.5,-1,0,1.6]){
   const x=q.x+m*(q.x-root.x)/l,z=q.z+m*(q.z-root.z)/l;
   gap=Math.max(gap,1.65-Math.hypot(x-at.x,z-at.z));
   if(other)gap=Math.max(gap,3.85-Math.hypot(x-other.x,z-other.z));
   for(let j=h.e?0:17;j<(h.e?66:83);j+=2)
    gap=Math.max(gap,2.25-Math.hypot(x-body[3*j],z-body[3*j+2]));
  }
  const cost=travel*(first?.14:.42)+Math.max(0,travel-11)**2+
   (first?2*(1-Math.cos(a-yaw)):1-Math.cos(a-bearing))+5*gap;
  if(cost<score){score=cost;best=q}
 }
 return best;
}

// A coil may move under a falling chin after the shock. While still
// airborne, let it glance off towards the nearest free patch of ground.
function glance(s,h,d,at,first){
 const R=h.rod,B=s.mass.x,u=R.at(KS-5);
 let score=Infinity,best;
 for(let i=0;i<48;i++){
  const a=i*Math.PI/24,r=first?3.35:7.3;
  const x=at.x+r*Math.sin(a),z=at.z+r*Math.cos(a),l=Math.hypot(x-u.x,z-u.z)||1;
  let gap=0;
  for(const m of [-1.4,0,1.45]){
   const X=x+m*(x-u.x)/l,Z=z+m*(z-u.z)/l;
   for(let j=h.e?0:10;j<(h.e?73:83);j++)
    gap=Math.max(gap,2.25-Math.hypot(X-B[j*3],Z-B[j*3+2]));
  }
  const cost=Math.hypot(x-h.pos.x,z-h.pos.z)+6*gap;
  if(cost<score){score=cost;best={x,z,X:(x-u.x)/l,Z:(z-u.z)/l}}
 }
 Object.assign(d,best);
}

export function stompFall(s,p,yaw,live,clock){
 const at={x:p.x,y:p.y,z:p.z,stomp:{bend}};
 live.sort((a,b)=>dist(a.pos,at)-dist(b.pos,at));
 clock.stomp=true;
 let first;
 for(const h of live){
  const d=s.down[h.e],q=target(s,h,at,yaw,first),travel=dist(h.pos,q);
  first??=q;
  const scale=Math.min(1,12/Math.max(.01,travel));
  d.x+=(q.x-d.x)*scale;d.z+=(q.z-d.z)*scale;
  const u=h.rod.at(KS-10),l=dist(d,u)||1;
  d.X=(d.x-u.x)/l;d.Z=(d.z-u.z)/l;
  d.fall={height:h.low,pull:ss(6,10,travel)};
 }
 function aim(h){
  const d=s.down[h.e],f=d.fall;
  if(!f||h.act!=='stun')return;
  const R=h.rod,k=KS*3,left=dist(d,h.pos);
  // For a long throw the grounded flank has to feed the neck too.
  // Let go gradually towards the shoulder instead of hinging at one link.
  for(let j=6;j<BACK;j++){
   const release=f.pull*ss(6,14,j);
   R.w[j]*=1-release;R.top[j]+=6*release;
  }
  if(!f.hit){
   // Keep the chin clear until the forward swing spends itself. No
   // horizontal drag once its weight is on the ground.
   const speed=f.prev?dist(h.pos,f.prev)/Math.max(.001,s.dt):Infinity;
   f.prev={x:h.pos.x,z:h.pos.z};
   if(clock.t>.62&&h.low>.72&&left<3.6&&!f.glanced&&R.v[k+1]>-1){
    glance(s,h,d,at,h===live[0]);f.glanced=true;
   }
   // The normal stun clip tells the ground and the ears when she hits.
   // Hold that marker back while she's airborne. A piled-up coil can
   // support the jaw, so allow the fall to finish on that support too.
   const grounded=h.low<.18&&speed<.45&&Math.hypot(R.v[k],R.v[k+2])<.6;
   const supported=clock.t>1.4&&speed<.6&&Math.abs(R.v[k+1])<.6;
   if((clock.t>.32&&grounded)||supported||clock.t>2){
    f.hit=R.x.slice();d.x=h.pos.x;d.z=h.pos.z;d.X=R.D.x;d.Z=R.D.z;
    h.t=.55-1e-6;
   }else{
    h.t=Math.min(h.t,.48);
    const lift=ss(.06,1.25,left)*cl(f.height,1.15,2.5)*ss(1.16,.82,clock.t);
    R.q[k+1]+=lift;
    R.w[KS]=24;R.cap[KS]=260;R.top[KS]=19;
    R.Q.y=-.05;R.rise=9;
    if(f.height<.7&&clock.t<.15){
     const w=ss(0,.15,clock.t);
     for(const i of [k,k+2])R.q[i]=R.x[i]+(R.q[i]-R.x[i])*w;
    }
    for(let j=BACK-9;j<KS;j++){
     const a=ss(BACK-9,BACK,j);
     R.top[j]=Math.max(R.top[j],5+14*a);
     R.cap[j]=Math.max(R.cap[j],70+190*a);
    }
   }
  }
  if(f.hit){
   if(clock.land==null&&live.every(a=>s.down[a.e].fall.hit||a.act!=='stun'))clock.land=clock.t;
   for(let j=KS-6;j<KS;j++){
    R.q[j*3]=f.hit[j*3];R.q[j*3+2]=f.hit[j*3+2];R.lies[j]=1;R.w[j]=27;R.ff[j]=0;
   }
   R.w[KS]=42;R.im[KS]=.008;R.top[KS]=.4;R.cap[KS]=120;
   R.Q.x=d.X;R.Q.z=d.Z;R.Q.y=-.05;R.turn.w=14;R.turn.most=.22;
  }
 }
 return {at,aim};
}
