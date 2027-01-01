// HE GOES ONE WAY AND FACES ANOTHER. His chest, arms and what they carry stay on the cursor (his yaw); here is what is under them: which way his hips stand, and the stride they have for the way he goes.
//   Clips: assets/hero/strafe.json (tools/vista/hero/strafe-make.mjs): hips and legs only, by what he carries (one, two, giant), at a run and at the slow walk he has under a blow (ATTACK_WALK), for 45, 90, 135 and 180 degrees off his HIPS, both sides. Straight ahead is the walk, run or sprint he always had, to the last bone: then nothing here runs.
//   yaw    which way his hips and legs face, in the world. They turn part of the way to where he goes (so a run to the side is a run over crossing feet, not a hop), or, when that is behind him, part of the way to where he comes from, and he runs backward. Never farther from his chest than N.most
//   phi    where he goes, seen from his hips: between the clips of both neighbours
//   Under a blow (sword-footwork.js) the same hips and legs go on under it.
// hero.js asks: turns() once a step before the stride goes on, lays() when the pose stands, path() for where a boot comes down, on() for how long it stays. Without it (?strafe=0) everything is as it was.
import * as THREE from 'three';
const V=()=>new THREE.Vector3(),Qn=()=>new THREE.Quaternion(),cl=(x,a=0,b=1)=>Math.max(a,Math.min(b,x)),ss=(a,b,x)=>{x=cl((x-a)/(b-a));return x*x*(3-2*x)},PI=Math.PI,turn=a=>Math.atan2(Math.sin(a),Math.cos(a)),UP=new THREE.Vector3(0,1,0),A=V(),B=V(),q=Qn(),r=Qn(),D=PI/180;
/* ---- the numbers to try ---- */
export const STRAFE={
 /* so much of the way to where he goes his hips turn, [slow, running], and how far at most */hips:[.42,.62],most:[.70,1.10],
 /* from here on he runs backward, and below this forward again: radians off where he faces */behind:[1.9,1.6],
 /* how fast his hips come round, and how fast the stride changes over: how eagerly (a second), radians a second at most */comes:[13,13],goes:[22,17],sway:20,heavy:.62,/* held back by a wall: from how much on (a part of his speed), how soon his stride follows what is left of it, how soon that is over (a second), and below what he only stands, metres a second */held:{from:.12,soon:10,lets:6,stands:[.3,.8]},
 /* his chest: running forward it hangs over his knees; to the side and backward he stands up out of that and leans into where he goes. Radians */up:[.10,.36],side:.15,
 /* how soon */leans:9};
export class Strafe{
 constructor(h,J){this.h=h;this.J=J;this.N=STRAFE;this.yaw=null;this.o=0;this.phi=0;this.back=false;this.w=0;this.tier=0;this.lx=this.lz=0;this.nodes=[];this.S=1;this.legs=J.bones.map(n=>h.b[n]);this.D=J.bones.map(Qn);this.hip=V();this.cut={};
  for(const k in J.clips){const c=J.clips[k];c.q=Float32Array.from(new Int16Array(Uint8Array.from(atob(c.rot),x=>x.charCodeAt(0)).buffer),v=>v/32767)}
  /* his own stride ahead, for the mixing of ways */this.set_=''}
 get kind(){const h=this.h;return h.both?'two':h.giant_?'giant':'one'}
 // is anything of it to be seen
 get live(){return this.w>.002||Math.abs(this.o)>.002}
 clear(){this.yaw=null;this.dx=this.dz=this.o=this.w=this.phi=this.lx=this.lz=0;this.back=false;this.nodes=[]}
 // what the rules move him by is the truth, but along a wall or a ledge it leaps about from picture to picture, and where he is stuck it points every way in turn. Held back like that (D.asks: how fast he would go) his stride goes by what comes of it: steps along the wall, or he stands. As soon as he is free it is the truth again. Not in a throw or a roll; those have legs of their own
 evens(dt,D){const h=this.h,a=h.act,v=h.v;if(!D?.asks||!h.on||a&&!a.only&&!h.walkSword){this.held=0;return}const q=D.asks,e=Math.hypot(v.x-q[0],v.z-q[1])/Math.max(1,Math.hypot(...q)),N=this.N.held;if(!this.held){this.vx=v.x;this.vz=v.z;this.owed=0}
  this.held=Math.max(e,(this.held||0)*Math.exp(-dt*N.lets));if(this.held<N.from){this.held=0;return}const k=1-Math.exp(-dt*N.soon);this.vx+=(v.x-this.vx)*k;this.vz+=(v.z-this.vz)*k;const l=Math.hypot(this.vx,this.vz),m=ss(N.stands[0],N.stands[1],l);this.ex=l>1e-4?this.vx/l:0;this.ez=l>1e-4?this.vz/l:0;v.x=this.vx*m;v.z=this.vz*m}
 // the ground he has really won since, to and fro taken together
 goes_(x,z){const l=this.owed+x*this.ex+z*this.ez;this.owed=Math.max(-.12,Math.min(0,l));return Math.max(0,l)}
 // once a step: where he goes, against where he faces. Gives back how long his stride is
 turns(dt,want,stride,warp,jump){const h=this.h,N=this.N,face=h.yaw;if(jump||this.yaw===null){this.clear();this.yaw=face}const goes=want>.3;/* the way he goes, a little smoothed: along a rock it flickers from picture to picture; and turned right about his stride grows short and long again the other way */if(goes){const l=1/Math.hypot(h.v.x,h.v.z),x=h.v.x*l,z=h.v.z*l,e=h.go<.05||!this.goes&&!this.dx&&!this.dz?1:1-Math.exp(-dt*N.sway);this.dx+=(x-this.dx)*e;this.dz+=(z-this.dz)*e}const to=goes&&this.dx**2+this.dz**2>.01?Math.atan2(this.dx,this.dz):this.to??face,th=turn(to-face),m=this.tier=cl((want-1.4)/3.2),heavy=h.both||h.giant_?N.heavy:1;this.to=to;this.goes=goes;
  const a=Math.abs(th),says=goes&&h.strafes?h.strafes(th,{back:this.back?-1:1}):null;/* whether that is forward or backward the one place says (hero-faces.js: legs); under a blow, and where there is no cursor, the same borders are here */if(!goes)this.back=false;else if(says)this.back=says.back<0;else if(a>N.behind[0])this.back=true;else if(a<N.behind[1])this.back=false;
  /* his hips. What his chest turned in this step they have not turned yet; never round behind him */const most=N.most[0]+(N.most[1]-N.most[0])*m,f=N.hips[0]+(N.hips[1]-N.hips[0])*m,b=this.back?turn(th-PI):th,aim=goes?cl(b*f,-most,most):0;let o=cl(turn(this.yaw-face),-1.3,1.3);o+=cl((aim-o)*(1-Math.exp(-dt*N.comes[0]*heavy)),-N.comes[1]*heavy*dt,N.comes[1]*heavy*dt);if(!goes&&Math.abs(o)<.004)o=0;this.o=o;this.yaw=face+o;
  /* and where he goes, seen from them */if(goes){const p=turn(to-this.yaw),d=turn(p-this.phi);this.phi=h.go<.05?p:turn(this.phi+cl(d*(1-Math.exp(-dt*N.goes[0])),-N.goes[1]*dt,N.goes[1]*dt))}
  /* between which clips */const x=this.phi/(PI/4),i=Math.floor(x),t=x-i,K=this.kind,L=this.nodes;L.length=0;let w0=0;/* sprinting he goes where he faces */const run=1-cl(h.dash||0);for(let [n,w] of [[i,1-t],[i+1,t]]){if(w<1e-4)continue;let g=((n+4)%8+8)%8-4;if(g===0){w0+=w;continue}w*=run;if(g===-4)g=4;const s=this.J.clips[`${K}_slow_${g*45}`],u=this.J.clips[`${K}_run_${g*45}`];L.push({w,a:g*PI/4,s,u})}
  this.w=L.reduce((s,n)=>s+n.w,0);w0=1-this.w;if(!this.w){this.S=stride;this.wide=1}else{const vs=this.J.speed[K+'_slow'],vr=this.J.speed[K+'_run'],mm=this.mix=cl((want-vs)/(vr-vs));let S=0;for(const n of L)S+=n.w*(vs*n.s.T+(vr*n.u.T-vs*n.s.T)*mm);/* slower or faster than they were made for */const k=(want<vs?Math.max(.35,want/vs)**.62:want>vr?Math.min(1.25,want/vr)**.6:1)*(warp<1&&want>vs?h.taken.stride:1)*(h.wade?.long??1);this.S=w0*stride+S*k;/* the way his boot has in the pose as it stands: in his hips' own sight */let px=0,pz=w0*stride/warp;for(const n of L){const l=n.w*(vs*n.s.T+(vr*n.u.T-vs*n.s.T)*mm);px+=Math.sin(n.a)*l;pz+=Math.cos(n.a)*l}this.px=px;this.pz=pz}
  /* his chest */const e=1-Math.exp(-dt*N.leans);this.lx+=((goes?Math.sin(th)*(.35+.65*m):0)-this.lx)*e;this.lz+=((goes?(1-Math.cos(th))/2:0)-this.lz)*e;return this.S}
 on(e,i){let x=(1-this.w)*e;for(const n of this.nodes)x+=n.w*(n.s.on+(n.u.on-n.s.on)*this.mix);void i;return x}
 // the clips' legs at this moment, mixed: this.D, this.hip
 at(){const F=this.J.F,x=this.h.phase*F,i=Math.floor(x)%F,j=(i+1)%F,f=x-Math.floor(x),n=this.J.bones.length;let sum=0;const one=(c,w)=>{if(w<1e-4)return;sum+=w;const k=w/sum;for(let b=0;b<n;b++){q.fromArray(c.q,(b*F+i)*4).slerp(r.fromArray(c.q,(b*F+j)*4),f);if(sum===w)this.D[b].copy(q);else this.D[b].slerp(q,k)}A.fromArray(c.hip,i*3).lerp(B.fromArray(c.hip,j*3),f);if(sum===w)this.hip.copy(A);else this.hip.lerp(A,k)};for(const c of this.nodes){one(c.s,c.w*(1-this.mix));one(c.u,c.w*this.mix)}}
 // legs (and, all: hips) over the pose that stands, k of the way
 legs_(k,all){if(!this.w||k<=0)return false;this.at();const w=this.w*(1-(1-k)**2);this.legs.forEach((b,i)=>{if(i||all)b.quaternion.slerp(this.D[i],w)});if(all)this.h.b.Hips.position.lerp(this.hip,w);return true}
 // the whole of it, calm: how much of him goes by himself. Chest, arms and blade stay on the cursor
 lays(calm,go){const h=this.h,b=h.b,lean=Math.abs(this.lx)+this.lz;if(calm<=.001||!this.live&&lean<.003)return;const H=b.Hips,S=[b.Spine,b.Spine1,b.Spine2],was=S.map(x=>x.getWorldQuaternion(Qn())),hq=H.getWorldQuaternion(Qn()),hp=H.position.clone(),h0=H.quaternion.clone(),head=b.Head.getWorldQuaternion(Qn());
  if(h.under.on){/* his legs are the stride's already: hips and back go over to it with the rest */this.at2();this.w&&(H.quaternion.slerp(this.D[0],this.w*(1-(1-go)**2)),H.position.lerp(this.hip,this.w*(1-(1-go)**2)))}else this.legs_(go,true);
  H.quaternion.copy(h0.slerp(H.quaternion,calm));H.position.copy(hp.lerp(H.position,calm));H.quaternion.premultiply(q.setFromAxisAngle(UP,this.o*calm));H.updateWorldMatrix(false,true);
  const N=this.N,m=this.tier,c=Math.cos(h.yaw),s=Math.sin(h.yaw),up=(N.up[0]+(N.up[1]-N.up[0])*m)*this.lz*calm*go,to=N.side*this.lx*calm*go,L=Qn().setFromAxisAngle(A.set(c,0,-s),-up).premultiply(q.setFromAxisAngle(A.set(s,0,c),-to)),d=H.getWorldQuaternion(Qn()).multiply(hq.invert());/* his back shares out the way between hips and chest */S.forEach((x,i)=>{const hi=L.clone().multiply(was[i]),lo=d.clone().multiply(was[i]);this.face(x,lo.slerp(hi,[.35,.72,1][i]))});
  /* his eyes stay level */this.face(b.Neck,b.Neck.getWorldQuaternion(Qn()).premultiply(q.copy(L).invert().slerp(r.identity(),.5)));this.face(b.Head,head)}
 at2(){if(this.w)this.at()}
 face(b,w){b.parent.getWorldQuaternion(r).invert();b.quaternion.copy(r.multiply(w));b.updateWorldMatrix(false,true)}
 // where his boot is in the pose goes over to where it has to be for the way he really goes
 path(ball,ank,hip,go){const l0=Math.hypot(this.px,this.pz)||1,c=Math.cos(this.yaw),s=Math.sin(this.yaw),mx=(this.px*c+this.pz*s)/l0,mz=(-this.px*s+this.pz*c)/l0,k=this.S/l0,l=((ball.x-hip.x)*mx+(ball.z-hip.z)*mz)*go,x=(this.dx*k-mx)*l,z=(this.dz*k-mz)*l;ball.x+=x;ball.z+=z;ank.x+=x;ank.z+=z}
}
export async function strafes(hero){if(new URLSearchParams(globalThis.location?.search||'').get('strafe')==='0')return null;const J=await fetch(new URL('../assets/hero/strafe.json',import.meta.url)).then(r=>r.json());return hero.paces=new Strafe(hero,J)}
