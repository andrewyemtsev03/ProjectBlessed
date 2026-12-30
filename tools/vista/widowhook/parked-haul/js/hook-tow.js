// HIM ON THE CHAIN: what the hook does with one of the frozen dead (fight-dead.js). He is not killed. He loses his feet, hangs on the chain as a limp body with real weight (thrown.js), is hauled to the hero, lies there open to the sword, and if nobody strikes he gathers himself and gets up.
// Only for a Mind that has bodies for thrown.js (him.W) and bones of that kind (q.b). Everything is laid over that one Mind at run time; without the hook not a line of fight-dead.js behaves differently.
//   const T=towing(F)      null if whoever is fought here has no such bodies
//   T.who(target)          him, if he can be taken now       T.take(q,[x,z])   the chain has him, and drags him that way       T.haul(q,to,seconds)   he is torn there       T.drop(q)   let go where he is
//   T.mid(q)               the middle of his chest           T.on=(what,q)=>   'lands', 'up', 'lost' (struck dead, or gone)
import {TICK,dice} from '../thrown.js';import {RIG,PARTS,SIZE} from '../skeleton-rig.js';import {CLIPS} from '../skeleton-rig.js';import {launch} from '../hit-force.js';import {haul,HOOK} from './hook-rules.js';import * as THREE from 'three';
const TRUNK=PARTS.find(p=>p.bone==='Spine2'),HIPS=PARTS.find(p=>p.bone==='Hips'),HEAD=PARTS.find(p=>p.bone==='Head'),NOBODY={has:()=>true,add(){}},cl=(x,a=0,b=1)=>Math.max(a,Math.min(b,x)),mix=(a,b,k)=>a+(b-a)*k,UP=.55/* seconds from lying to his own way of getting up */,FROM=.62,CLEAR=1.05/* so far off the hero his chest and hips come to lie, metres: before his feet, not on them */;
const pa=new THREE.Vector3(),pb=new THREE.Vector3(),sa=new THREE.Vector3(),qa=new THREE.Quaternion(),qb=new THREE.Quaternion();
/* how he comes: his chest in hops, each lower than the one before; he turns over and over, and where he strikes the ground every limb is flung its own way. All of it hangs on the body and the hop alone, so it is the same at 30 and at 144 pictures a second */const HOP={every:2.1,most:3,up:.62,less:.55,spin:[7,6],yaw:7,fling:[1.6,4.2],left:.10};
export const towing=F=>F.him.W?.throw&&F.him.kill&&F.him.walks?new Tow(F):null;
class Tow{
 constructor(F){this.F=F;const M=this.M=F.him,W=M.W;this.all=new Set();this.on=null;this.buf=new Float64Array(300);const T=this;
  const walks=M.walks.bind(M),meet=M.meet.bind(M),kill=M.kill.bind(M),go=M.go.bind(M),bowled=M.bowled.bind(M),reset=M.reset.bind(M),falls=M.falls.bind(M),step=W.step.bind(W),move=W.move.bind(W);
  M.walks=(q,dt)=>{if(q.tow)return;walks(q,dt);if(q.wakes)T.gathers(q,dt)};
  M.meet=dt=>{const up=M.up;M.up=up.filter(q=>!q.tow);meet(dt);M.up=up};
  M.go=(q,s,o)=>{if(!q.tow)go(q,s,o)};
  M.bowled=(q,h)=>{if(!q?.tow)bowled(q,h)};
  M.kill=(q,h)=>{const t=q.tow;q.wakes=null;if(t){T.all.delete(q);q.tow=null;W.drop(t.B);T.plain(q)}kill(q,h);if(t)T.on?.('lost',q)};
  M.reset=()=>{T.all.clear();reset()};
  /* a dragged one strikes the ground with every bone, over and over: no burst of snow or sand from the fight itself for any of it, or nobody sees the pile lie there. What flies up round it is hook-fx.js: letGo */M.falls=(what,d)=>{if(![...T.all].some(q=>q.tow.B===d.body))return falls(what,d);const own=Object.hasOwn(M,'snow'),snow=M.snow;M.snow=()=>{};try{falls(what,d)}finally{if(own)M.snow=snow;else delete M.snow}};
  W.move=b=>{if(b.pull)b.pull(b);move(b)};
  W.step=dt=>{step(dt);for(const q of [...T.all])T.lies(q,dt)}}
 who(g){const q=g?.q;return q&&q.lives&&q.stands&&!q.iced&&!q.tow&&q.state!=='sink'?q:null}
 take(q,way){const M=this.M,W=M.W;if(M.mode==='sleep')M.wake();const x=q.b.points(),v=[way[0]*3.4,1.5,way[1]*3.4],B=W.throw({rig:RIG,points:x,v,spin:[way[1]*2.4,.8,-way[0]*2.4],seed:q.n,id:q.id});B.met=NOBODY;for(const j of B.joints)j.hold=1e9;q.b.fall(x);q.wakes=null;const c=this.middle(B),y=q.y;
  const t=q.tow={B,mode:'strung',t:0,from:c,way,y,at:null,open:0,ends:0};q.state='towed';q.v=0;q.air=false;q.done1=true;this.all.add(q);B.pull=b=>this.pull(q,t,b);
  Object.defineProperty(q.target,'h',{configurable:true,enumerable:true,get:()=>t.mode==='down'?.62*SIZE:1.5*SIZE});Object.defineProperty(q.target,'open',{configurable:true,enumerable:true,writable:true,value:true});return q}
 plain(q){Object.defineProperty(q.target,'h',{configurable:true,enumerable:true,get:()=>q.state==='rise'?1.25*SIZE:1.68*q.size});q.target.open=false}
 middle(B,P=TRUNK){let x=0,y=0,z=0;for(let i=P.at;i<P.at+P.n;i++){x+=B.x[i*3];y+=B.x[i*3+1];z+=B.x[i*3+2]}return[x/P.n,y/P.n,z/P.n]}
 mid(q){return q.tow?this.middle(q.tow.B):[q.x,q.y+1.2*q.size,q.z]}
 low(q){const x=q.tow.B.x;let y=1e9;for(let i=1;i<x.length;i+=3)y=Math.min(y,x[i]);return y}
 haul(q,to,sec,via=null){const t=q.tow;if(!t||t.mode!=='strung')return;const c=this.middle(t.B);Object.assign(t,{mode:'haul',t:0,sec,from:c,to:[to[0],(this.F.arena.y(to[0],to[1])??q.y)+.46*SIZE,to[1]],metres:Math.hypot(to[0]-c[0],to[1]-c[2]),...this.tumbles(q,Math.hypot(to[0]-c[0],to[1]-c[2])),via,turn:via?(a=>a/(a+Math.hypot(to[0]-via[0],to[1]-via[1])))(Math.hypot(via[0]-c[0],via[1]-c[2])):0})}
 tumbles(q,m){const R=k=>dice(q.n+1,k,31),n=Math.max(1,Math.min(HOP.most,Math.round(m/HOP.every))),near=cl((m-.8)/2);return{hops:n,hop:0,up:HOP.up*Math.min(1,.35+m*.13)*(.75+.5*R(1)),roll:(HOP.spin[0]+HOP.spin[1]*R(2))*near*(R(3)<.2?-1:1),yaw:(R(4)*2-1)*HOP.yaw*near,near}}
 // how high he is off the straight line, s of the way along: hop after hop, the last one low
 hops(t,s){const q=cl(s)*t.hops,i=Math.min(t.hops-1,q|0),f=q-i;return t.up*HOP.less**i*4*f*(1-f)}
 // he strikes the ground: every limb is flung
 flings(q,t,b){for(const [k,L] of PARTS.entries()){if(L===TRUNK||L===HIPS||!L.n)continue;const R=j=>dice(q.n+1,k*4+j,t.hop),a=R(0)*6.2832,v=(HOP.fling[0]+HOP.fling[1]*R(1))*t.near*TICK,X=Math.sin(a)*v,Z=Math.cos(a)*v,Y=(.2+R(2)*.8)*v;for(let i=L.at;i<L.at+L.n;i++){b.o[i*3]-=X;b.o[i*3+1]-=Y;b.o[i*3+2]-=Z}}}
 drop(q,open=.5){const t=q.tow;if(!t||t.mode==='down')return;t.mode='down';t.t=0;t.open=open}
 // every small step of thrown.js: his chest goes where the chain has it, everything else of him only hangs on it
 pull(q,t,b){t.t+=TICK;const c=this.middle(b);let P,V,k=.5;
  if(t.mode==='strung'){/* swept along a little, then he hangs over the chain */const e=1-Math.exp(-t.t*7);P=[t.from[0]+t.way[0]*.55*e,t.y+mix(1.25,.92,e)*SIZE,t.from[2]+t.way[1]*.55*e];V=[t.way[0]*3.85*(1-e),0,t.way[1]*3.85*(1-e)];k=.22;if(t.t>1.2)this.drop(q)}
  else if(t.mode==='haul'){const u=t.t/t.sec,s=haul(u),s1=haul(u+TICK/t.sec),on=(i,j,s)=>!t.via?mix(t.from[i],t.to[i],s):s<t.turn?mix(t.from[i],t.via[j],s/t.turn):mix(t.via[j],t.to[i],(s-t.turn)/(1-t.turn)),at=s=>[on(0,0,s),mix(t.from[1],t.to[1],Math.min(1,s*t.hops)**2)+this.hops(t,s),on(2,1,s)];P=at(s);const n=at(s1);V=n.map((v,i)=>(v-P[i])/TICK);const hop=Math.min(t.hops,s*t.hops|0);if(hop>t.hop){t.hop=hop;this.flings(q,t,b)}if(u>=1){/* he is there: what is left of his way he slides out */const x=b.x,o=b.o;for(let i=0;i<b.n*3;i+=3)for(const a of [0,2])o[i+a]=x[i+a]-(x[i+a]-o[i+a])*HOP.left;t.mode='down';t.t=0;t.open=HOOK.open;this.on?.('lands',q);return}}
  else{/* not into the hero */const p=this.F.pos,x=b.x,o=b.o;for(let i=0;i<b.n;i++){const a=i*3,dx=x[a]-p.x,dz=x[a+2]-p.z,d=Math.hypot(dx,dz)||1e-6,R=i>=TRUNK.at&&i<TRUNK.at+TRUNK.n||i>=HIPS.at&&i<HIPS.at+HIPS.n?CLEAR:.62;if(d<R&&x[a+1]<p.y+1){const m=(R-d)*.06;x[a]+=dx/d*m;x[a+2]+=dz/d*m;o[a]+=(x[a]-o[a])*.12;o[a+2]+=(x[a+2]-o[a+2])*.12}}return}
  const x=b.x,o=b.o,set=(R,k)=>{for(let i=R.at;i<R.at+R.n;i++)for(let a=0;a<3;a++){const j=i*3+a,v=(V[a]+(P[a]-c[a])*22)*TICK;o[j]=x[j]-((x[j]-o[j])*(1-k)+v*k)}};set(TRUNK,k);set(HIPS,k*.4);
  if(t.mode==='haul'&&t.roll){/* he turns over and over about his chest, the way he is dragged, and a little about himself */const l=Math.hypot(V[0],V[2])||1,go=cl(l/6)*.09,X=V[2]/l*t.roll,Z=-V[0]/l*t.roll,Y=t.yaw;for(let i=0;i<b.n;i++){const j=i*3,rx=x[j]-c[0],ry=x[j+1]-c[1],rz=x[j+2]-c[2],vx=V[0]+Y*rz-Z*ry,vy=V[1]+Z*rx-X*rz,vz=V[2]+X*ry-Y*rx;o[j]-=(vx*TICK-(x[j]-o[j]))*go;o[j+1]-=(vy*TICK-(x[j+1]-o[j+1]))*go;o[j+2]-=(vz*TICK-(x[j+2]-o[j+2]))*go}}}
 // once a picture, after the bodies have moved
 lies(q,dt){const t=q.tow,B=t.B,b=q.b;if(q.iced){/* ice holds him as he is */B.asleep=true;return}if(t.mode==='down'&&B.asleep&&t.t<t.open)t.t+=dt;else if(B.asleep&&t.mode!=='down')B.asleep=false;
  if(B.gone){this.M.kill(q,launch(.4,[0,1]));return}this.M.W.read(B,this.buf);b.fly(this.buf,0);if(!b.seen){b.seen=true;b.fresh=true}const c=this.middle(B),h=this.middle(B,HIPS),A=this.F.arena;q.x=(c[0]+h[0])/2;q.z=(c[2]+h[2])/2;const y=A.y(q.x,q.z);if(y!==null)q.y=y;
  if(t.mode==='down'&&t.t>=t.open)this.rises(q)}
 // his own way of getting up (his clip begins on the ground, along the way he looks), and he is drawn into it from however he lies
 rises(q){const t=q.tow,B=t.B,M=this.M,A=this.F.arena,h=this.middle(B,HIPS),e=this.middle(B,HEAD);this.all.delete(q);q.tow=null;M.W.drop(B);this.plain(q);const at={x:h[0],z:h[2]};if(!A.on(at.x,at.z,.05))A.keep(at,.34,{x:q.x,z:q.z});const y=A.y(at.x,at.z);if(y!==null){q.x=at.x;q.z=at.z;q.y=y}
  q.face=Math.atan2(e[0]-h[0],e[2]-h[2]);q.wakes={t:0,M:q.b.M.map(m=>m.clone())};q.b.rag=null;q.stands=true;{/* struck on the chain he never staggered (bone-hits.js: bites), and if he was staggering when it took him, his feet are not there any more: only what stays with him goes on */const r=q.reel;if(r){r.T??=0;r.fold??=0;r.feet=null}}if(M.mode==='home'){M.go(q,'sink',{fade:0});q.wakes=null;this.on?.('up',q);return}M.go(q,'rise',{fade:0,from:FROM});q.t=FROM;q.b.speed=1.35;this.on?.('up',q)}
 gathers(q,dt){const w=q.wakes;w.t+=dt;const k=cl(w.t/UP),s=k*k*(3-2*k);q.t+=dt*.35;if(q.state==='rise')q.stands=true;if(q.lives&&k<1)q.b.M.forEach((m,i)=>{w.M[i].decompose(pa,qa,sa);m.decompose(pb,qb,sa);m.compose(pa.lerp(pb,s),qa.slerp(qb,s),sa)});if(k>=1&&q.state!=='rise')q.wakes=null}
 clear(){for(const q of [...this.all])this.drop(q)}
}
