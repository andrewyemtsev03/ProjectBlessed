// The Stomp only. Choose a pair of falls once, when the front hits. The hero
// can leave that spot immediately. The jaws never track him along the ground.
import {Way,JOINTS as n,LINK,STEP,cl,ss,mix,wrap} from './serpent-spine.js';

const sq=(x,z)=>x*x+z*z,chin=1.3,reach=5.2; // same reserve of belly as a bite
const bend=i=>LINK/(i<=6?2.6:2.1);

// Three arcs, five links apiece. The points are for scoring and collision
// checks only. The live neck always sums the links from its moving root.
const curves=[];
for(let i=-4;i<=4;i++)for(let j=-4;j<=4;j++)for(let k=-4;k<=4;k++){
 const a=[0],points=[];let x=0,z=0;
 for(let m=1;m<=n;m++){
  const b=a[m-1],v=b+bend(m)*(m<=5?i:m<=10?j:k)/4;
  a.push(v);x+=LINK*Math.sin((b+v)/2);z+=LINK*Math.cos((b+v)/2);
  points.push([x,z]);
 }
 const dx=Math.sin(a[n]),dz=Math.cos(a[n]);
 for(const d of [.65,chin,2.1,2.9])points.push([x+d*dx,z+d*dz]);
 curves.push({a,points,cost:.003*(i*i+j*j+k*k)+.002*((i-j)**2+(j-k)**2)});
}

// Try feeding a little of her travelling body into the fall. Way.slide
// advances both roots along the same trail, so this costs the other end
// exactly the length gained here. Preview it without touching the live way.
function surge(s,e,d,at){
 const p={x:at.x,z:at.z};
 const w=s.way,v=Object.assign(new Way(),w,{P:w.P.slice(),th:w.th.slice(),k:w.k.slice()});
 const steer=(x,z,a)=>cl(wrap(Math.atan2(p.x-x,p.z-z)-a)*1.3,-.36,.36);
 const stages=[];
 let fed=0;
 for(const f of [.16,.25,.33,.40,.47,.54,.61,.68,.76,.84,.92,1]){
  const next=d*ss(0,.93,f);v.slide(e,next-fed,steer);fed=next;
  const belly=[];
  for(let i=v.u;i<=v.root(1);i+=.75/STEP)belly.push(v.at(i));
  stages.push({f,belly,roots:[0,1].map(i=>({...v.at(v.root(i)),base:v.out(i)}))});
 }
 const belly=stages.at(-1).belly;
 for(let i=0;i<belly.length;i++)for(let j=i+5;j<belly.length;j++){
  if(e?j<belly.length-1-d/.75:i>d/.75)continue;
  if(sq(belly[i].x-belly[j].x,belly[i].z-belly[j].z)<2.12**2)return null;
 }
 return {e,d,v,steer,belly,stages,p};
}

// Take up the bend of a reared or striking neck gradually. Some incoming
// poses already exceed the fall's limits. Clamping them on frame one would
// jump the skull, so unwind those joints first without adding any bend.
function pose(q,base,f,a,b,kick=0){
 const {old,up,grade,lift,curve}=q;
 a[0]=base;b[0]=up[0];
 // A breathing neck folds as the breath breaks off, in time for the damage ring.
 const drop=q.exhaling?ss(0,1,f):mix(f**1.35,f*f,lift),arc=Math.sin(Math.PI*f),swing=wrap(base-q.base);
 for(let i=1;i<=n;i++){
  const u=i/n,k=ss(.13*u,.94+.06*u,f);
  const pitch=mix(up[i],grade,drop)+lift*(arc*.30*Math.sin(Math.PI*u)+kick*u);
  const turn=base+mix(old[i],curve.a[i],k)+u*(mix(0,q.rotation,k)-swing)-a[i-1],rise=pitch-b[i-1];
  const limit=bend(i),start=Math.hypot(old[i]-old[i-1],up[i]-up[i-1]);
  const scale=Math.min(1,(limit+Math.max(0,start-limit)*(1-ss(0,.5,f)))/(Math.hypot(turn,rise)||1));
  a[i]=a[i-1]+turn*scale;b[i]=b[i-1]+rise*scale;
 }
}
function sweep(q,path,e){
 const a=[],b=[];
 return path.stages.map(({f,roots})=>{
  const r=roots[e],points=[];let {x,z}=r,y=r.l;
  pose(q,r.base,f,a,b);
  for(let i=1;i<=n;i++){
   const t=(a[i-1]+a[i])/2,p=(b[i-1]+b[i])/2,l=LINK*Math.cos(p);
   x+=l*Math.sin(t);z+=l*Math.cos(t);y=Math.max(0,y+LINK*Math.sin(p));
   if(i%2)points.push({x,y,z});
  }
  for(const d of [.7,1.6,2.3,2.9])points.push({x:x+d*Math.sin(a[n])*Math.cos(b[n]),z:z+d*Math.cos(a[n])*Math.cos(b[n]),y:Math.max(0,y+d*Math.sin(b[n]))});
  return points;
 });
}

function choices(s,path,e,p,face,first,alive){
 const {v,belly}=path,r=v.at(v.root(e)),base=v.out(e),C=Math.cos(base),S=Math.sin(base);
 const h=s.heads[e],N=s.necks[e],old=N.yaw.map(a=>a-N.base),list=[];
 for(const curve of curves){
  const [u,w]=curve.points[n+1],x=r.x+C*u+S*w,z=r.z+C*w-S*u;
  const dx=x-p.x,dz=z-p.z,d=Math.sqrt(sq(dx,dz)),travel=Math.sqrt(sq(x-h.pos.x,z-h.pos.z));
  // A second head beyond sword range is worthwhile too, unless it has to
  // swing across the entire animal to get there.
  const front=(dx*face.x+dz*face.z)/Math.max(.01,d);
  const score=curve.cost+(alive?(first?Math.abs(d-3.15)+2*Math.max(0,d-3.9)+1.25*(1-front)+.034*travel:
   .13*d+.65*Math.max(0,d-7.6)+.12*travel):travel);
  list.push({curve,score,travel,x,z});
 }
 list.sort((a,b)=>a.score-b.score);
 const out=[];
 next:for(const q of list){
  // Keep alternate bends for when the best endpoints cross on the way down.
  if(out.length>=8&&out.some(b=>sq(q.x-b.x,q.z-b.z)<1.2**2))continue;
  const P=[];
  for(const [u,w] of q.curve.points){
   const x=r.x+C*u+S*w,z=r.z+C*w-S*u;
   if(sq(x-p.x,z-p.z)<1.44**2)continue next;
   for(const b of s.solids)if(b[2]<2.5&&sq(x-b[0],z-b[1])<(b[2]+.8)**2)continue next;
   for(let j=0;j<belly.length;j++){
    if((e?belly.length-1-j:j)*.75+(P.length+1)*LINK<3)continue;
    if(sq(x-belly[j].x,z-belly[j].z)<2.04**2)continue next;
   }
   P.push({x,z});
  }
  q.P=P;q.old=old;q.up=s.down[e].up;q.exhaling=h.act==='breath';q.lift=alive&&!q.exhaling?ss(1,5,q.travel):0;
  q.base=N.base;q.rotation=wrap(base-N.base);
  q.grade=cl((s.ground(q.x,q.z)-s.ground(r.x,r.z)-r.l-.10)/8.8,-.40,.14);
  out.push(q);if(out.length===22)break;
 }
 return out;
}
function clear(q,path,e){
 if(q.motion)return q.clear;
 q.motion=sweep(q,path,e);q.push=0;q.speed=0;
 for(let i=0;i<q.motion.length;i++){
  const belly=path.stages[i].belly;
  for(let k=0;k<q.motion[i].length;k++){
   const p=q.motion[i][k];
   if(p.y<1.85)q.push=Math.max(q.push,1.42-Math.sqrt(sq(p.x-path.p.x,p.z-path.p.z)));
   if(i&&k===9){
    const v=q.motion[i-1][k];
    q.speed=Math.max(q.speed,Math.sqrt(sq(p.x-v.x,p.z-v.z))/(path.stages[i].f-path.stages[i-1].f));
   }
   for(let j=0;j<belly.length;j++){
    if((e?belly.length-1-j:j)*.75+k+.5<3)continue;
    const b=belly[j];
    if(sq(p.x-b.x,p.z-b.z)+(p.y-b.l)**2<1.96**2)return q.clear=false;
   }
  }
 }
 return q.clear=true;
}
function separate(a,b,path,e,unwind){
 for(const p of a.P)for(const q of b.P)if(sq(p.x-q.x,p.z-q.z)<2.04**2)return false;
 if(!clear(a,path,e)||!clear(b,path,1-e))return false;
 let cost=0;
 for(let i=0;i<a.motion.length;i++)for(const p of a.motion[i])for(const q of b.motion[i]){
  const d=sq(p.x-q.x,p.z-q.z)+(p.y-q.y)**2;
  if(d>=2.02**2)continue;
  if(!unwind||i>=4)return false;
  cost=Math.max(cost,(2.02-Math.sqrt(d))*(i+1));
 }
 return cost;
}

function crossed(s){
 const b=s.body;
 for(let i=0;i<58;i+=2)for(let j=s.count-58;j<s.count;j+=2){
  const a=i*4,c=j*4;
  if(sq(b[a]-b[c],b[a+2]-b[c+2])+(b[a+1]-b[c+1])**2<(b[a+3]+b[c+3])**2)return true;
 }
 return false;
}

export function stompFall(s,p,yaw,live,clock){
 if(!live.length)return .55;
 const face={x:Math.sin(yaw),z:Math.cos(yaw)},distance=e=>sq(s.heads[e].pos.x-p.x,s.heads[e].pos.z-p.z);
 const order=live.slice().sort((a,b)=>distance(a)-distance(b));let best;
 // Her snouts can already cross in an incoming attack. Only if no clear
 // start exists, favour the pair that separates fastest in the first third.
 const paths=[0,1.75,3.5,reach,-1.75,-3.5,-reach].map(d=>
  surge(s,d<0?1-order[0]:order[0],Math.abs(d),p)).filter(Boolean);
 for(const unwind of [false,true]){
  if(unwind&&!crossed(s))break;
  for(const e of order)for(const path of paths){
   // Every remaining cost is positive. Skip a whole search when even a
   // perfect fall here would lose to the first end.
   const cost=.085*path.d+(e===order[0]?0:1.2);
   if(best&&cost>=best.score)continue;
   const A=choices(s,path,e,p,face,true,true);
   if(!A.length||best&&cost+A[0].score>=best.score)continue;
   const B=choices(s,path,1-e,p,face,false,live.includes(1-e));
   for(const a of A)for(const b of B){
    let score=a.score+.17*b.score+cost;
    if(best&&score>=best.score)break;
    const gap=separate(a,b,path,e,unwind);
    if(gap===false)continue;
    score+=3*gap;
    score+=2*(a.push+b.push)+.045*Math.max(0,a.speed-19,b.speed-19);
    if(best&&score>=best.score)continue;
    best={score,path,ends:e?[b,a]:[a,b]};
   }
  }
  if(best)break;
 }
 // An already tangled loop can leave neither end a clear sweep. Keep the
 // original slackening pose in that case, still counting from chin contact.
 if(!best)return .55;
 const {ends,path}=best,T=cl(Math.max(...ends.map(q=>Math.max(.54+q.travel*.029,q.speed/32))),.59,1.06);
 let fed=0;
 clock.fall=()=>{
  const next=path.d*ss(0,T*.93,clock.t);
  if(next>fed)s.way.slide(path.e,next-fed,path.steer);
  fed=next;
 };
 for(const h of s.heads){
  const e=h.e,N=s.necks[e],D=s.down[e],q=ends[e];
  D.stomp=()=>{
   const f=cl(clock.t/T),base=N.base+wrap(s.way.out(e)-N.base),a=N.ty,b=N.tu;
   pose(q,base,f,a,b,.019*Math.sin(Math.PI*ss(T,T+.16,clock.t)));
   N.yaw.set(a);N.up.set(b);
  };
 }
 return T;
}
