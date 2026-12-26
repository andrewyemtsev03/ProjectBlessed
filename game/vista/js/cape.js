// The hero's cape: a sheet of points hung from his shoulders, pushed by the wind, held off by his back, his legs and the ground. No drawing in here:
// hero.js bends the sculpted cape along it every frame, and tools/vista/hero/build.mjs records it into the clips of hero.glb.
import * as THREE from 'three';
const cl=(x,a=0,b=1)=>Math.max(a,Math.min(b,x)),V=()=>new THREE.Vector3();
export const LIMBS=['LeftLeg','LeftFoot','LeftToe_End','RightLeg','RightFoot','RightToe_End'];
export class Cape{
 // C columns round his back, R rows down, rest: where the points hang in the bind pose, metres
 constructor({C,R,rest}){this.C=C;this.R=R;this.rest=Float32Array.from(rest);const n=C*R*3;for(const k of ['p','q','g','T','N'])this[k]=new Float32Array(n);this.on=false;this.A=V();this.B=V();this.limb=LIMBS.map(V);this.M=new THREE.Matrix4();this.H=new THREE.Matrix4();this.hold=new Float32Array(C*R).fill(-9);this.v=V();this.w=V();
  const S=this.S=[],r0=this.rest,d=(a,b)=>Math.hypot(r0[a]-r0[b],r0[a+1]-r0[b+1],r0[a+2]-r0[b+2]);for(let r=0;r<R;r++)for(let c=0;c<C;c++){const o=(r*C+c)*3;if(r)S.push([o-C*3,o,d(o-C*3,o),1]);if(c&&r)S.push([o-3,o,d(o-3,o),1]);if(r>1)S.push([o-C*6,o,d(o-C*6,o),.25]);if(c>1&&r)S.push([o-6,o,d(o-6,o),.2]);}
  this.p.set(this.rest);this.frames();this.T0=this.T.slice();this.N0=this.N.slice();}
 // before step: M and H = how the upper back and the hips have moved from the bind pose, A and B = where hips and upper back are, limb = LIMBS, all in the world.
 // wind: metres per second at him, gust 0..1, yaw: where he faces, ground(x,z): height or null
 step(dt,{wx=0,wz=0,gust=0,yaw=0,ground=null,t=0}){const n=Math.max(1,Math.min(3,Math.round(dt*60)));dt=Math.min(dt,.05);if(!(dt>0))return;for(let i=0;i<n;i++)this.one(dt/n,t-dt+(i+1)*dt/n,wx,wz,gust,yaw,ground);this.frames();}
 one(dt,t,wx,wz,gust,yaw,ground){const {C,R,p,q,g,rest,v,w,A,B,T,N,hold,limb}=this,n=p.length,K=.79;
  for(let r=0;r<R;r++){const k=Math.min(1,r/6)*.5;for(let c=0;c<C;c++){const o=(r*C+c)*3;v.set(rest[o],rest[o+1],rest[o+2]);w.copy(v).applyMatrix4(this.H);v.applyMatrix4(this.M).lerp(w,k);g[o]=v.x;g[o+1]=v.y;g[o+2]=v.z;}}
  if(!this.on||Math.hypot(p[0]-g[0],p[1]-g[1],p[2]-g[2])>1.2){p.set(g);q.set(g);this.on=true;hold.fill(-9);}
  const damp=Math.pow(.955,dt*60),d2=dt*dt;
  for(let r=1;r<R;r++)for(let c=0;c<C;c++){const o=(r*C+c)*3,f=r/(R-1);
   // the air pushes on the face of the cloth, in gusts that run down it as waves
   const a=t*(5.2+2.5*gust)-r*.62,tb=.62+.38*Math.sin(a+c*.55)+.30*Math.sin(a*1.9+c*1.1+1.3),sd=(.20+.34*gust)*Math.sin(t*4.1-r*.45+c*.35);
   const vx=(p[o]-q[o])/dt,vy=(p[o+1]-q[o+1])/dt,vz=(p[o+2]-q[o+2])/dt,W=1.05*tb*(.45+.75*f),ux=(wx-wz*sd)*W-vx,uz=(wz+wx*sd)*W-vz,uy=-vy,Nx=N[o],Ny=N[o+1],Nz=N[o+2],un=ux*Nx+uy*Ny+uz*Nz,F=1.75*(1+.10*Math.abs(un));
   const ac=[Nx*un*F+ux*.55,Ny*un*F+uy*.3-10,Nz*un*F+uz*.55],k=1-Math.exp(-dt*(16*(1-f)**2+.55));
   for(let a=0;a<3;a++){const x=p[o+a],vel=(x-q[o+a])*damp;q[o+a]=x;p[o+a]=x+vel+ac[a]*d2;}for(let a=0;a<3;a++)p[o+a]+=(g[o+a]-p[o+a])*k;}
  const ax=B.x-A.x,ay=B.y-A.y,az=B.z-A.z,al=ax*ax+ay*ay+az*az||1,up=B.y>A.y+.12,fs=Math.sin(yaw),fc=Math.cos(yaw);
  // each shin and boot holds the sheet off its back, tenting it to either side. Once lifted it sinks slowly, so it streams instead of pumping
  for(let i=0;i<hold.length;i++)hold[i]=Math.max(-9,hold[i]-dt*(hold[i]<-.25?99:.8));if(!up)hold.fill(-9);
  const L=[[0,1,.15],[1,2,.155],[3,4,.15],[4,5,.155]].map(([i,j,rad])=>{const P=limb[i],Q=limb[j];return[(P.x-A.x)*fc-(P.z-A.z)*fs,-((P.x-A.x)*fs+(P.z-A.z)*fc),P.y,(Q.x-A.x)*fc-(Q.z-A.z)*fs,-((Q.x-A.x)*fs+(Q.z-A.z)*fc),Q.y,rad]});
  const over=()=>{if(!up)return;for(let r=4;r<R;r++)for(let c=1;c<C-1;c++){const o=(r*C+c)*3,px=p[o]-A.x,pz=p[o+2]-A.z,x=px*fc-pz*fs,y=p[o+1],b=-(px*fs+pz*fc);let need=b;for(const [x0,b0,y0,x1,b1,y1,rad] of L)for(let k=0;k<=4;k++){const s=k/4,dx=x-x0-(x1-x0)*s,dy=y-y0-(y1-y0)*s,d=(dx*dx)/.062+(dy*dy)/(dy>0?.137:.075);if(d<1){const bb=b0+(b1-b0)*s;if(bb>-.095)need=Math.max(need,-.095+(bb+rad+.095)*(1-d*d));}}
    const h=r*C+c;if(need>b)hold[h]=Math.max(hold[h],need);need=Math.max(need,Math.min(hold[h],b+.4));const m=need-b;if(m>0){p[o]-=fs*m;p[o+2]-=fc*m;q[o]-=fs*m*.8;q[o+2]-=fc*m*.8;}}};
  const ball=(o,x,y,z,rad)=>{const dx=p[o]-x,dy=p[o+1]-y,dz=p[o+2]-z,d=Math.hypot(dx,dy,dz)||1e-4;if(d<rad){const e=rad/d;p[o]=x+dx*e;p[o+1]=y+dy*e;p[o+2]=z+dz*e;}};
  for(let it=0;it<7;it++){for(let i=0;i<C*3;i++)p[i]=g[i];
   for(const [a,b,l,s] of this.S){const dx=p[b]-p[a],dy=p[b+1]-p[a+1],dz=p[b+2]-p[a+2],d=Math.hypot(dx,dy,dz)||1e-4,k=(d-l)/d*s,wa=a<C*3?0:b<C*3?1:.5,wb=b<C*3?0:1-wa;p[a]+=dx*k*wa;p[a+1]+=dy*k*wa;p[a+2]+=dz*k*wa;p[b]-=dx*k*wb;p[b+1]-=dy*k*wb;p[b+2]-=dz*k*wb;}
   for(let o=C*3;o<n;o+=3){const k=((p[o]-A.x)*ax+(p[o+1]-A.y)*ay+(p[o+2]-A.z)*az)/al,kk=cl(k);ball(o,A.x+ax*kk,A.y+ay*kk,A.z+az*kk,.20*K);
    if(k<.1)for(const i of [0,3]){const P=limb[i],lx=P.x-A.x,ly=P.y-A.y,lz=P.z-A.z,e=cl(((p[o]-A.x)*lx+(p[o+1]-A.y)*ly+(p[o+2]-A.z)*lz)/(lx*lx+ly*ly+lz*lz||1),0,1.15);ball(o,A.x+lx*e,A.y+ly*e,A.z+lz*e,.17*K);}
    if(ground){const h=ground(p[o],p[o+2]);if(h!==null&&p[o+1]<h+.04){p[o+1]=h+.04;q[o]+=(p[o]-q[o])*.4;q[o+2]+=(p[o+2]-q[o+2])*.4;}}}
   if(it>2)over();}
  this.frames();}
 // across the cloth (T) and out of it (N) at every point
 frames(){const {C,R,p,T,N}=this;for(let r=0;r<R;r++)for(let c=0;c<C;c++){const o=(r*C+c)*3,a=(r*C+Math.max(0,c-1))*3,b=(r*C+Math.min(C-1,c+1))*3,e=(Math.max(0,r-1)*C+c)*3,f=(Math.min(R-1,r+1)*C+c)*3;let tx=p[b]-p[a],ty=p[b+1]-p[a+1],tz=p[b+2]-p[a+2],l=Math.hypot(tx,ty,tz)||1;tx/=l;ty/=l;tz/=l;const dx=p[f]-p[e],dy=p[f+1]-p[e+1],dz=p[f+2]-p[e+2];let nx=dy*tz-dz*ty,ny=dz*tx-dx*tz,nz=dx*ty-dy*tx;l=Math.hypot(nx,ny,nz)||1;T[o]=tx;T[o+1]=ty;T[o+2]=tz;N[o]=nx/l;N[o+1]=ny/l;N[o+2]=nz/l;}}
 // the frame of one point as a matrix: x across, y up the cloth, z out of it
 at(c,r,m,bind){const o=(r*this.C+c)*3,P=bind?this.rest:this.p,T=bind?this.T0:this.T,N=bind?this.N0:this.N,tx=T[o],ty=T[o+1],tz=T[o+2],nx=N[o],ny=N[o+1],nz=N[o+2];return m.set(tx,ny*tz-nz*ty,nx,P[o],ty,nz*tx-nx*tz,ny,P[o+1],tz,nx*ty-ny*tx,nz,P[o+2],0,0,0,1);}
}
