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
 const fallen=s.down[1-h.e];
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
   if(fallen.killed)gap=Math.max(gap,3.8-Math.hypot(x-fallen.x,z-fallen.z));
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
function glance(s,h,d,at,first,retry){
 const R=h.rod,B=s.mass.x,u=R.at(KS-5);
 let score=Infinity,best;
 for(const r of (first?[3.35]:retry?[5,6.4,7.5]:[7.3]))for(let i=0;i<48;i++){
  const a=i*Math.PI/24;
  const x=at.x+r*Math.sin(a),z=at.z+r*Math.cos(a),l=Math.hypot(x-u.x,z-u.z)||1;
  let gap=0;
  for(const m of [-1.4,0,1.45]){
   const X=x+m*(x-u.x)/l,Z=z+m*(z-u.z)/l;
   for(let j=h.e?0:10;j<(h.e?73:83);j++)
    gap=Math.max(gap,2.25-Math.hypot(X-B[j*3],Z-B[j*3+2]));
  }
  if(retry){
   // The other nose extends past its last link, even when already down.
   const other=s.heads[1-h.e];
   for(const m of [-1.4,0,1.45])for(const p of [other.pos,other.snout])
    gap=Math.max(gap,2.4-Math.hypot(x+m*(x-u.x)/l-p.x,z+m*(z-u.z)/l-p.z));
   gap=Math.max(gap,2.5-Math.hypot(x-d.x,z-d.z));
  }
  const cost=Math.hypot(x-h.pos.x,z-h.pos.z)+(retry?12:6)*gap;
  if(cost<score){score=cost;best={x,z,X:(x-u.x)/l,Z:(z-u.z)/l}}
 }
 Object.assign(d,best);
}

export function stompFall(s,p,yaw,live,clock){
 const at={x:p.x,y:p.y,z:p.z,stomp:{bend,rest:[]}};
 live.sort((a,b)=>dist(a.pos,at)-dist(b.pos,at));
 clock.stomp=true;
 function direct(h,other){
  const d=s.down[h.e],q=target(s,h,at,yaw,other),travel=dist(h.pos,q);
  const scale=Math.min(1,12/Math.max(.01,travel));
  d.x=h.pos.x+(q.x-h.pos.x)*scale;d.z=h.pos.z+(q.z-h.pos.z)*scale;
  const u=h.rod.at(KS-10),l=dist(d,u)||1;
  d.X=(d.x-u.x)/l;d.Z=(d.z-u.z)/l;
  d.fall={height:h.low,pull:ss(6,10,travel)};
  return q;
 }
 if(live.length){
  const first=direct(live[0]);
  if(live[1])direct(live[1],first);
 }
 // The wave reaches different pieces at different times. Damage arrives
 // after the initial throw. Return a killed jaw to its unsteered fall
 // and give the survivor the close spot before the next physics step.
 function lost(h){
  const i=live.indexOf(h);
  if(i<0||clock.land!=null)return;
  live.splice(i,1);
  const d=s.down[h.e],D=h.rod.D,c=Math.hypot(D.x,D.z)||1;
  Object.assign(d,{x:h.pos.x,z:h.pos.z,X:D.x/c,Z:D.z/c,fall:null,killed:true});
  if(!i&&live.length)direct(live[0]);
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
   if(clock.t>(f.next??.62)&&h.low>.55&&(left<3.6||clock.t>1.1)&&(R.v[k+1]>-1||clock.t>.85)){
    glance(s,h,d,at,h===live[0],!!f.next);f.next=clock.t+.48;
    // A jaw wedged across the other neck needs the underlying bend to
    // give too, or it will keep levering the planted head off its spot.
    if(clock.t>.85)for(const a of live)s.down[a.e].fall.pull=1;
   }
   // The normal stun clip tells the ground and the ears when she hits.
   // Hold that marker back while she's airborne or perched on a coil.
   const grounded=h.low<.18&&speed<.45&&Math.hypot(R.v[k],R.v[k+2])<.6;
   const supported=h.low<.36&&clock.t>1.4&&speed<.35&&Math.abs(R.v[k+1])<.6;
   if((clock.t>.32&&grounded)||supported||(clock.t>2&&h.low<.45&&speed<.5)){
    at.stomp.rest[h.e?PIECES-1:0]=true;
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
   for(let j=KS-6;j<KS;j++){
    R.q[j*3]=f.hit[j*3];R.q[j*3+2]=f.hit[j*3+2];R.lies[j]=1;R.w[j]=27;R.ff[j]=0;
   }
   R.w[KS]=42;R.im[KS]=.0004;R.top[KS]=.4;R.cap[KS]=120;
   R.Q.x=d.X;R.Q.z=d.Z;R.Q.y=-.05;R.turn.w=14;R.turn.most=.22;
  }
  // A trapped end must never leave the fight stuck. Bound the wait,
  // but keep steering a high jaw instead of pinning it in midair.
  if(clock.land==null&&(clock.t>3.5||live.every(a=>s.down[a.e].fall.hit||a.act!=='stun')))clock.land=clock.t;
 }
 return {at,aim,lost};
}
