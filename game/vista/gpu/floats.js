// Candles that swim. They bob, drift on the draught, give way to whoever wades past, ride the rings, and go out when something rushes by too close; when it has been quiet for a while they burn again.
// Everything happens in plain numbers here; the copies are drawn from one table (world.js: copy)
import * as THREE from 'three';import {n3} from '../js/noise.js';
const REST=16;// seconds of quiet until one that went out burns again
export class Floats{
 constructor(w,place,first){this.w=w;const F=place.floats;this.first=first;/* where theirs begin in the list of small flames */this.level=place.water.level;this.l=F.list.map((f,i)=>({...f,x:f.at[0],z:f.at[2],vx:0,vz:0,a:f.turn,va:0,k:1,up:1,out:0,seed:i*7.3,tx:0,tz:0,n:f.flames.length}));this.rafts=F.rafts;this.pool=null;let n=first;for(const f of this.l){f.i=n;n+=f.n}
  this.M=new THREE.Matrix4();this.q=new THREE.Quaternion();this.e=new THREE.Euler();this.v=new THREE.Vector3();this.s=new THREE.Vector3();this.lay();for(const r of this.rafts)r.mesh.geometry.attributes.aPrevM.array.set(r.mesh.instanceMatrix.array);}
 reset(){for(const f of this.l){f.x=f.at[0];f.z=f.at[2];f.vx=f.vz=f.va=0;f.a=f.turn;f.up=1;f.out=0}}
 lay(){for(const r of this.rafts){const A=r.mesh.instanceMatrix.array;r.list.forEach((s,i)=>{const f=this.l.find(q=>q.at===s.at);this.e.set(f.tx,f.a,f.tz,'YXZ');this.M.compose(this.v.set(f.x,this.level+(f.y||0),f.z),this.q.setFromEuler(this.e),this.s.setScalar(f.scale)).toArray(A,i*16)})}}
 // bodies: {x,z,r,vx,vz} whatever wades; rings: the pool's
 step(dt,t,bodies,rings,lamps){if(!(dt>0))return;for(const r of this.rafts)r.mesh.geometry.attributes.aPrevM.array.set(r.mesh.instanceMatrix.array);const L=this.l,W=this.w.wind;
  for(const f of L){const g=W.gust(f.x,f.z);let ax=(n3(t*.07,f.seed,1,3)-.5)*.05+W.x*g*.035,az=(n3(t*.06,f.seed,9,3)-.5)*.05+W.z*g*.035,rush=0;/* back to where they gather */ax+=(f.at[0]-f.x)*.012;az+=(f.at[2]-f.z)*.012;
   for(const b of bodies){const dx=f.x-b.x,dz=f.z-b.z,d=Math.hypot(dx,dz)||1,v=Math.hypot(b.vx||0,b.vz||0),R=b.r+f.r+.10;if(d<R){const k=(R-d)/R;ax+=dx/d*k*26;az+=dz/d*k*26;f.vx+=(b.vx||0)*dt*3*k;f.vz+=(b.vz||0)*dt*3*k}if(d<R+1.5&&v>.4){const k=1-Math.max(0,d-R)/1.5;ax+=(dx/d*.8+(b.vx||0)/v*.4)*k*v*.5;az+=(dz/d*.8+(b.vz||0)/v*.4)*k*v*.5;f.va+=dt*k*v*((b.vx||0)*dz-(b.vz||0)*dx>0?1:-1)*.5;rush=Math.max(rush,k*v)}if(b.hot&&d<b.hot)rush=Math.max(rush,9)}
   for(const r of rings){const dx=f.x-r.x,dz=f.z-r.z,d=Math.hypot(dx,dz)||1,q=Math.abs(d-r.r);if(q<.5&&r.r>r.r0){const k=(1-q*2)*r.k*(1-(r.r-r.r0)/Math.max(r.R-r.r0,.01));ax+=dx/d*k*3.2;az+=dz/d*k*3.2;rush=Math.max(rush,k*4.4*Math.min(1,r.v/8))}}
   for(const o of L)if(o!==f){const dx=f.x-o.x,dz=f.z-o.z,d=Math.hypot(dx,dz)||1,R=f.r+o.r+.03;if(d<R){ax+=dx/d*(R-d)*30;az+=dz/d*(R-d)*30}}
   const drag=Math.exp(-dt*1.5);f.vx=(f.vx+ax*dt)*drag;f.vz=(f.vz+az*dt)*drag;const v=Math.hypot(f.vx,f.vz);if(v>1.7){f.vx*=1.7/v;f.vz*=1.7/v}const x=f.x+f.vx*dt,z=f.z+f.vz*dt,ok=(x,z)=>{for(const [a,b] of [[1,0],[-1,0],[0,1],[0,-1]])if(!this.pool.in(x+a*(f.r+.03),z+b*(f.r+.03)))return false;return true};
   if(ok(x,z)){f.x=x;f.z=z}else if(ok(x,f.z)){f.x=x;f.vz*=-.3}else if(ok(f.x,z)){f.z=z;f.vx*=-.3}else{f.vx*=-.3;f.vz*=-.3;if(!ok(f.x,f.z)){f.x+=(f.at[0]-f.x)*dt;f.z+=(f.at[2]-f.z)*dt}}
   f.va*=Math.exp(-dt*1.2);f.a+=(f.va+(n3(t*.09,f.seed,3,5)-.5)*.16)*dt;const jo=Math.min(1,v*1.4+rush*.12);f.tx+=((n3(t*1.1,f.seed,5,5)-.5)*(.05+.22*jo)-f.tx)*Math.min(1,dt*6);f.tz+=((n3(t*1.0,f.seed,7,5)-.5)*(.05+.22*jo)-f.tz)*Math.min(1,dt*6);f.y=(n3(t*.9,f.seed,11,5)-.5)*(.005+.02*jo);
   // out, and lit again
   if(rush>3.1&&f.up&&t>1){f.up=0;f.out=t;this.gone?.(f)}else if(rush>.6)f.out=Math.max(f.out,t-REST+4);if(!f.up&&t-f.out>REST+f.seed%5)f.up=1;f.k+=((f.up?1:0)-f.k)*(1-Math.exp(-dt*(f.up?1.6:18)));if(f.k<.01&&!f.up)f.k=0;f.rush=rush}
  this.lay();const A=this.w.fires.fa,S=THREE.MathUtils;let j=0;for(const f of L){const c=Math.cos(f.a),s=Math.sin(f.a);f.flames.forEach((q,i)=>{const o=(f.i+i)*8,x=q.pos[0]*f.scale,y=q.pos[1]*f.scale,z=q.pos[2]*f.scale;A[o]=f.x+x*c+z*s+f.tz*-y;A[o+1]=this.level+(f.y||0)+y;A[o+2]=f.z-x*s+z*c+f.tx*y;A[o+3]=q.height*1.75*f.scale*f.k*(1-.35*Math.min(1,f.rush*.3))});const l=lamps[j++];l.p[0]=f.x;l.p[1]=this.level+.13*f.scale;l.p[2]=f.z;l.up=f.k}
  this.w.g.d.queue.writeBuffer(this.w.fires.fb,this.first*32,A,this.first*8,(L.reduce((a,f)=>a+f.n,0))*8);}
}
