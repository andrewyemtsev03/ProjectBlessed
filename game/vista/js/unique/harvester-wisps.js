// The streaks of smoke that Death sheds, and out of which he is made: from many places of him (hood, shoulders, sleeves, hem, the head of the scythe) smoke comes away all the time and is then left to the air, so it hangs back, whips and curls when he moves. While he is only coming, those places are still on the hero's three blades and run from there into him; when he goes they run back.
//   const W=new Wisps(g)     W.step(dt,D,from,up)  every picture: D the Death (harvester-spirit.js), from(k,u) a point on the hero's blade k=0..2, u=0..1 along it, or null; up: he is coming or here     W.run(e,eye)  the card moves the points on (gpu/wgsl/harvest-move.wgsl) and lays the pieces from far to near (harvest-order.wgsl); W.S the points, W.I the pieces, W.most how many at the most (harvest-wisp.wgsl)     W.live is there any     W.clear()
// The script only says where the roots are; one picture's worth of that is a slot, and up to four wait if the card is not asked in between.
import * as THREE from 'three';
const LONG=40,R=Math.random,pn=()=>R()*2-1,cl=(x,a=0,b=1)=>Math.max(a,Math.min(b,x)),ss=(a,b,x)=>{x=cl((x-a)/(b-a));return x*x*(3-2*x)};
// where they come from, in his own measure (height 1), which way they leave (metres a second in his own directions), half their width in metres where they begin and where they end, how much they rise, how long they last
const FROM=[];{const add=(n,f)=>{for(let i=0;i<n;i++)FROM.push({...f((i+.5)/n,i),s:FROM.length})};
 /* the peak and the back of the hood */add(9,(u,i)=>{const a=(u-.5)*3.6;return{on:'hood',p:[Math.sin(a)*.085,.17+.09*Math.cos(a*.8)+pn()*.02,-.075-.05*Math.cos(a)],v:[Math.sin(a)*1.6,1.8,-3.4],w:[.15,.62],up:1.0,T:1.0}});
 /* its rim */add(4,u=>({on:'hood',p:[(u-.5)*.17,.20-.9*Math.abs(u-.5)*.13,.085],v:[(u-.5)*.8,1.3,-.5],w:[.07,.26],up:1.1,T:.7}));
 /* over the shoulders */add(16,(u,i)=>{const s=i%2?1:-1,k=.09+.15*(i>>1)/7;return{on:'body',p:[s*k,.80-.35*k+pn()*.02,-.05+pn()*.05],v:[s*2.2,1.2,-2.6],w:[.15,.62],up:.8,T:.95}});
 /* down his back and sides */add(16,u=>{const a=Math.PI+(u-.5)*4.4,y=.24+.44*((u*7.3)%1);return{on:'body',p:[Math.sin(a)*(.15+.05*(1-y)),y,Math.cos(a)*.13],v:[Math.sin(a)*2.9,.3,Math.cos(a)*2.9],w:[.15,.60],up:.4,T:.9}});
 /* hanging from the sleeves */add(16,(u,i)=>({on:i%2?'sl':'sr',u:.15+.85*(i>>1)/7,p:[pn()*.03,-.07-.06*(i>>1)/7,pn()*.03],v:[pn()*.3,-.9,-.3],w:[.11,.46],up:-.5,T:.8}));
 /* out over the ground */add(12,u=>{const a=u*6.283+pn()*.2;return{on:'foot',p:[Math.sin(a)*(.10+R()*.06),.03+R()*.07,Math.cos(a)*(.10+R()*.06)],v:[Math.sin(a)*2.3,-.1,Math.cos(a)*2.3],w:[.18,.70],up:.1,T:1.15}});
 /* and off the head of his scythe, thin */add(8,u=>({on:'edge',u:(u*3.7)%1,k:u,p:[pn()*.01,pn()*.01,pn()*.01],v:[0,.3,0],w:[.05,.26],up:.6,T:.5}))}
const N=FROM.length,SLOTS=4;
export class Wisps{
 constructor(g){this.g=g;const U=GPUBufferUsage.UNIFORM,n=N*LONG,k=new Float32Array(N*8);FROM.forEach((e,i)=>k.set([e.up,e.T,e.w[0],e.w[1],e.s],i*8));this.most=N*(LONG-1);this.K=g.storage('harvest kinds',k);this.P=g.storage('harvest points',n*32);this.H=g.storage('harvest thick',n*16);this.C=g.storage('harvest counts',N*16);this.S=g.storage('harvest wisps',n*32);this.D=g.storage('harvest far',n*4);this.I=g.storage('harvest order',n*8);this.B=g.storage('harvest blocks',n*2);this.E=g.buf('harvest eye',16,U);
  this.slots=Array.from({length:SLOTS},(_,i)=>({r:new Float32Array(N*8),a:new Float32Array(8),R:g.storage('harvest roots '+i,N*32),A:g.buf('harvest step '+i,32,U)}));this.first=this.wait=0;this.mv=g.kernel('harvest move',['harvest-move']);this.fr=g.kernel('harvest far',['harvest-order'],'far');this.bl=g.kernel('harvest blocks',['harvest-order'],'block');this.or=g.kernel('harvest order',['harvest-order']);
  this.L=FROM.map(()=>({x:0,y:0,z:0,was:false,run:R()*9}));this.t=0;this.rest=0;this.eye=new Float32Array(4);this.a=new THREE.Vector3();this.b=new THREE.Vector3()}
 get live(){return this.rest>0}
 clear(){this.rest=0;this.wait=0;for(const l of this.L)l.was=false;this.g.d.queue.writeBuffer(this.C,0,new Float32Array(N*4))}
 // the place where one of them begins just now
 at(e,D){const v=this.a.set(...e.p),{org,Q,S}=D.where;if(e.on==='body')return v.applyQuaternion(Q).multiplyScalar(S).add(org);
  if(e.on==='hood'){const c=Math.cos(-D.raise),s=Math.sin(-D.raise),y=v.y*c-v.z*s,z=v.y*s+v.z*c,a=D.nod,C=Math.cos(a),N=Math.sin(a);return v.set(v.x*C+z*N,y+.80+D.neck,-v.x*N+z*C+D.neck*.5).applyQuaternion(Q).multiplyScalar(S).add(org)}
  if(e.on==='foot')return v.multiplyScalar(S).add(D.foot).setY(D.foot.y+e.p[1]*S);
  if(e.on==='edge'){const k=D.blade;return v.set(k.inner[0]+(k.outer[0]-k.inner[0])*e.u+D.back.x*(e.k-.5)*.9,k.inner[1]+(k.outer[1]-k.inner[1])*e.u+D.back.y*(e.k-.5)*.9,k.inner[2]+(k.outer[2]-k.inner[2])*e.u+D.back.z*(e.k-.5)*.9)}
  const g=e.on[1],w=D.at,A=w['e'+g],B=w['h'+g];v.multiplyScalar(S);const x=v.x,y=v.y,z=v.z;return v.lerpVectors(A,B,e.u).add(this.b.set(x,y,z))}
 step(dt,D,from,up){this.t+=dt;const on=D.form>.01&&!!D.where,f=D.form,fast=up?1:3.2;if(on)this.rest=1.3;else{if(this.rest<=0)return;this.rest-=dt*fast;for(const l of this.L)l.was=false}
  if(this.wait===SLOTS){this.first=(this.first+1)%SLOTS;this.wait--}const s=this.slots[(this.first+this.wait++)%SLOTS],o=s.r,A=s.a;A[0]=this.t;A[1]=dt;A[2]=fast;A[3]=D.foot.y+.05;A[4]=on?1:0;if(!on)return;const W=this.b,Q=D.where.Q;
  for(let n=0;n<N;n++){const l=this.L[n],e=FROM[n],/* each on its own way there: those that go to the hood last */a=this.at(e,D),j=(n*.618)%1,k=ss(.02+.36*j,.42+.58*j,f),h=k<1?from(n%3,.15+.85*((n*.381)%1)):null;if(h){const m=Math.sin(k*Math.PI)*.55,x=h[0]+(a.x-h[0])*k+Math.sin(n*2.4+k*5)*m,y=h[1]+(a.y-h[1])*k+m*.5,z=h[2]+(a.z-h[2])*k+Math.cos(n*2.4+k*5)*m;a.set(x,y,z)}
   const go=l.was&&dt>0,vx=go?(a.x-l.x)/dt:0,vy=go?(a.y-l.y)/dt:0,vz=go?(a.z-l.z)/dt:0,v2=vx*vx+vy*vy+vz*vz,jump=v2>3600,v=Math.sqrt(v2);if(l.was&&!jump)l.run+=v*dt*.8+dt*.9;l.x=a.x;l.y=a.y;l.z=a.z;l.was=true;
   /* a third of what he moves at is left in it */const K=.26,c=K*cl(9/(v*K+1e-3)),i=n*8;W.set(e.v[0],e.v[1],e.v[2]).applyQuaternion(Q);o[i]=a.x;o[i+1]=a.y;o[i+2]=a.z;o[i+3]=l.run;o[i+4]=W.x+vx*c;o[i+5]=(e.on==='foot'?e.v[1]:W.y)+vy*c;o[i+6]=W.z+vz*c;o[i+7]=(e.on==='foot'?.55:e.on==='body'?.8:1)*(k<1?.15+.85*ss(0,.6,k):1)*(up?1:.9)+(jump?10:0)}}
 run(e,eye){if(!this.mv.p||!this.fr.p||!this.bl.p||!this.or.p)return;const Q=this.g.d.queue;for(;this.wait;this.wait--,this.first=(this.first+1)%SLOTS){const s=this.slots[this.first];Q.writeBuffer(s.A,0,s.a);if(s.a[4])Q.writeBuffer(s.R,0,s.r);this.mv.run(e,{A:s.A,K:this.K,R:s.R,P:this.P,T:this.H,N:this.C,S:this.S},N)}
  const v=this.eye;v[0]=eye.x;v[1]=eye.y;v[2]=eye.z;v[3]=N*LONG;Q.writeBuffer(this.E,0,v);const r=this.all??={E:this.E,S:this.S,D:this.D,I:this.I,B:this.B};this.fr.run(e,r,N*LONG/64);this.bl.run(e,r,N*LONG/8/64);this.or.run(e,r,N*LONG/64)}
}
