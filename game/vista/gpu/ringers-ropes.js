// The ten ropes of the ringers' gallery and the dead on them. Every one is two weights on threads: from the hole in the ceiling to the knot, from the knot to his middle; whoever walks into him pushes him aside and he swings back, slower and slower. Nothing here stops anybody.
// The rope itself trembles like a string when it is struck (three waves), head, arms and legs hang loose on the body (js/ringers-limbs.js).
//   strike(x, z, dx, dz, k, y)  a blow at x z in the direction dx dz, k metres a second for whoever hangs there: the hero's sword, the chains of the Bellwraith. Returns how many it met
import * as THREE from 'three';import {Limbs} from '../js/ringers-limbs.js';
const G=9.81,SUB=1/240,MID=.86,MK=6,MB=48,MOST=1.9/* metres a second: a swing of a metre and a half */,V=(...a)=>new THREE.Vector3(...a);
export class Ropes{
 constructor(hung,rope,calls,A){this.walls=A.hall.walls.map(w=>[...w.middle,...w.normal]);this.boxes=A.blockers.boxes.filter(b=>b.id==='clock').map(b=>b.box);this.calls=calls;this.rope=rope;this.acc=0;this.t=0;this.q=[V(),V(),V(),V()];
  this.L=hung.map((h,i)=>{const o=h.rope,k=h.knot;return{h,o,R:o[1]-k[1],K:V(k[0],k[1],k[2]),B:V(k[0],k[1]-MID,k[2]),vk:V(),vb:V(),tw:0,wt:0,yaw:h.yaw,limbs:new Limbs(h.who,i),a:[[0,0],[0,0],[0,0]],av:[[0,0],[0,0],[0,0]],ph:i*2.4,was:0,quiet:0,still:0,n:0}});
  let n=0;this.seg=.24;for(const r of this.L){r.at=n;r.n=Math.ceil((r.R-.16)/this.seg);n+=r.n}this.n=n;this.last=new Map();this.pose(0);this.pose(0)}
 strike(x,z,dx,dz,k=2,y=1.2){let n=0;const l=Math.hypot(dx,dz)||1;dx/=l;dz/=l;for(const r of this.L){const X=r.B.x-x,Z=r.B.z-z,d=Math.hypot(X,Z);if(d>1.15)continue;const w=k*(1-Math.max(0,d-.35)/.8);if(w<=0)continue;n++;r.vb.x+=dx*w;r.vb.z+=dz*w;/* he is heavy: many blows do not add up without end */const v=Math.hypot(r.vb.x,r.vb.z);if(v>MOST){r.vb.x*=MOST/v;r.vb.z*=MOST/v}r.wt+=(X*dz-Z*dx)*w*2.2;this.pluck(r,dx,dz,w*.05);this.say(r,'body_struck',.2)}return n}
 pluck(r,dx,dz,k){const s=.8;for(let i=0;i<3;i++){const w=k*Math.sin((i+1)*Math.PI*s)/(i+1)*30;r.av[i][0]+=dx*w;r.av[i][1]+=dz*w}}
 /* a knock is always heard, whatever his rope has just said */say(r,name,gap){const q=name==='body_knocks'?'still':'quiet';if(r[q]>0)return;r[q]=gap;this.calls.push(['detail',name,name==='rope_creak'?r.o.slice():[r.B.x,r.B.y,r.B.z]])}
 /* somebody stands here or walks through: at p, r wide, as tall as h, with his own speed. Nobody carries a hanging man along: whoever runs into him turns him aside, off the line he is going, and gives him only a slow swing. What stays behind falls back over that place by itself */
 shove(r,p,rad,vx,vz,h){const dx=r.B.x-p.x,dz=r.B.z-p.z,d=Math.hypot(dx,dz)||1e-4,m=rad+.20;if(d>=m||p.y+h<r.B.y-.7)return;const nx=dx/d,nz=dz/d,e=m-d,sp=Math.hypot(vx,vz),go=Math.min(1,sp/2);let x=nx,z=nz;
  if(sp>.4){const a=vx/sp,b=vz/sp,f=nx*a+nz*b,k=nx*-b+nz*a>=0?1:-1;if(f>0){const q=f*.9*go;x=nx*(1-q)-b*k*q;z=nz*(1-q)+a*k*q;const l=Math.hypot(x,z)||1;x/=l;z/=l}}
  const s=Math.min(e*.35,(1+go*1.5)*SUB);r.B.x+=x*s;r.B.z+=z*s;const most=.35+.75*go,v=r.vb.x*x+r.vb.z*z;if(v<most){const g=Math.min(most-v,e*.16+.012);r.vb.x+=x*g;r.vb.z+=z*g}
  /* and whoever is as tall as that meets the legs first */if(p.y+h>r.K.y-1.65)r.limbs.kick(x,z,r.yaw+r.tw,1.1+1.7*go);
  const into=(vx-r.vb.x)*nx+(vz-r.vb.z)*nz;if(into>0){r.wt+=(vx*nz-vz*nx)*-.35*SUB*24;if(into>1.2){this.pluck(r,nx,nz,into*.018);this.say(r,'body_brushed',.6)}}}
 // the front of a blow that runs out over the floor (the toll of a bell): all who hang in the ring between r0 and r1 are pushed outward, and their ropes tremble
 front(x,z,r0,r1,k){for(const r of this.L){const X=r.B.x-x,Z=r.B.z-z,d=Math.hypot(X,Z)||1e-3;if(d<r0||d>=r1)continue;const v=(r.vb.x*X+r.vb.z*Z)/d,g=Math.max(0,Math.min(k,MOST-v));r.vb.x+=X/d*g;r.vb.z+=Z/d*g;r.wt+=(r.ph%2-1)*k*.5;this.pluck(r,X/d,Z/d,k*.05);if(k>.35)this.say(r,'rope_creak',1.6)}}
 // walls, and the frame of the clock, stop him with a dull knock
 wall(r){const B=r.B,v=r.vb,hit=(nx,nz,e)=>{B.x+=nx*e;B.z+=nz*e;const k=v.x*nx+v.z*nz;if(k<0){v.x-=nx*k*1.25;v.z-=nz*k*1.25;r.wt+=k*.4;if(k<-.5)this.say(r,'body_knocks',.5)}};for(const w of this.walls){const e=.34-(B.x-w[0])*w[2]-(B.z-w[1])*w[3];if(e>0)hit(w[2],w[3],e)}
  for(const [x,z,a,b] of this.boxes){const X=B.x-x,Z=B.z-z,p=a+.24-Math.abs(X),q=b+.24-Math.abs(Z);if(p>0&&q>0)p<q?hit(Math.sign(X),0,p):hit(0,Math.sign(Z),q)}}
 one(h){const [a,b]=this.q;for(const r of this.L){const {K,B,vk,vb}=r,o=r.o;/* what little air there is */const t=this.t*.42+r.ph,ax=.030*Math.sin(t)+.018*Math.sin(t*2.3+1),az=.030*Math.cos(t*.83)+.016*Math.sin(t*1.9);vk.y-=G*h;vb.y-=G*h;vb.x+=(ax-vb.x*.085)*h;vb.z+=(az-vb.z*.085)*h;vb.y-=vb.y*.085*h;vk.multiplyScalar(1-1.2*h);a.copy(K);b.copy(B);K.addScaledVector(vk,h);B.addScaledVector(vb,h);
   for(let i=0;i<6;i++){let X=K.x-o[0],Y=K.y-o[1],Z=K.z-o[2],l=Math.hypot(X,Y,Z);if(l>r.R){const e=r.R/l;K.set(o[0]+X*e,o[1]+Y*e,o[2]+Z*e)}X=B.x-K.x;Y=B.y-K.y;Z=B.z-K.z;l=Math.hypot(X,Y,Z);const e=(l-MID)/l,w=MB/(MB+MK);K.x+=X*e*w;K.y+=Y*e*w;K.z+=Z*e*w;B.x-=X*e*(1-w);B.y-=Y*e*(1-w);B.z-=Z*e*(1-w)}
   vk.subVectors(K,a).divideScalar(h);vb.subVectors(B,b).divideScalar(h);
   // the rope winds itself back
   /* and is never quite done with it */r.wt+=(-r.tw*1.1-r.wt*.30+(.15+.05*Math.sin(r.ph))*Math.sin(t*.55+r.ph*3))*h;r.tw+=r.wt*h;
   /* what hangs loose on him */r.limbs.step(vb,a.subVectors(K,B).normalize(),r.yaw+r.tw,r.wt,h);
   for(let i=0;i<3;i++)for(let j=0;j<2;j++){const f=[13.5,27,41][i];r.av[i][j]+=(-r.a[i][j]*f*f-r.av[i][j]*(2.2+i*1.6))*h;r.a[i][j]+=r.av[i][j]*h}}}
 // who: [{p, r, h}], the hero and whoever fights him
 step(dt,t,who){if(dt>0){this.t=t;const S=[];for(const w of who){const q=this.last.get(w.id)??w.p.clone();let vx=(w.p.x-q.x)/dt,vz=(w.p.z-q.z)/dt;const v=Math.hypot(vx,vz);if(v>14){const k=v>40?0:14/v;vx*=k;vz*=k}S.push({...w,vx,vz});this.last.set(w.id,w.p.clone())}
   this.acc=Math.min(this.acc+dt,.05);while(this.acc>=SUB){this.acc-=SUB;for(const r of this.L)for(const w of S)this.shove(r,w.p,w.r,w.vx,w.vz,w.h);for(const r of this.L)this.wall(r);this.one(SUB)}
   for(const r of this.L){r.quiet-=dt;r.still-=dt;/* at the end of a wide swing the rope works in its hole */const X=r.K.x-r.o[0],Z=r.K.z-r.o[2],d=Math.hypot(X,Z),v=(X*r.vk.x+Z*r.vk.z);if(r.was>0&&v<=0&&d>.16)this.say(r,'rope_creak',2.2);r.was=v}}this.pose(dt)}
 pose(dt){const [u,x,z,p]=this.q,m=new THREE.Matrix4(),M=this.rope,A=M.instanceMatrix.array,Q=M.geometry.attributes.aPrevM;Q.array.set(A);Q.needsUpdate=true;M.instanceMatrix.needsUpdate=true;let k=0;
  for(const r of this.L){const g=r.h.body,c=r.yaw+r.tw;g.position.copy(r.K);u.subVectors(r.K,r.B).normalize();x.set(Math.cos(c),0,-Math.sin(c));z.crossVectors(x,u).normalize();x.crossVectors(u,z);m.makeBasis(x,u,z);g.quaternion.setFromRotationMatrix(m);r.h.limbs.set(r.limbs.show());
   // the rope: from the knot up through its hole, a little farther than one sees
   const H=r.o,n=r.n,P=[];const L=r.R-.17;for(let i=0;i<=n;i++){const s=Math.max(0,1-(i*this.seg+.16)/r.R),y=V(r.K.x+(H[0]-r.K.x)*(1-s),r.K.y+(H[1]-r.K.y)*(1-s),r.K.z+(H[2]-r.K.z)*(1-s));for(let j=0;j<3;j++){const w=Math.sin((j+1)*Math.PI*s);y.x+=r.a[j][0]*w;y.z+=r.a[j][1]*w}/* the first piece leaves the knot the way he hangs */const e=Math.exp(-i*1.1)*.5;if(e>.02){const l=i*this.seg+.16;y.lerp(p.copy(r.K).addScaledVector(u,l),e)}P.push(y)}
   for(let i=0;i<n;i++,k+=16){const a=P[i],b=P[i+1];p.subVectors(b,a);const l=p.length()/this.seg;p.normalize();x.set(Math.cos(c),0,-Math.sin(c));const f=x.dot(p);x.addScaledVector(p,-f).normalize();const Z=this.q[2].crossVectors(x,p);A.set([x.x,x.y,x.z,0,p.x*l,p.y*l,p.z*l,0,Z.x,Z.y,Z.z,0,a.x,a.y,a.z,1],k)}}}
}
