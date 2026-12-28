// Small things that fly off the serpent: throw(kind, ...) and forget them, the card does the rest (wgsl/serpent-bits.wgsl). A ring of six thousand; the oldest make room
import {frame} from '../frame.js';
export const FILES=['serpent-bits'],SPARK=0,ICE=1,EARTH=2,DROP=3,RIME=4,ASH=5,LICK=6;
const N=6144,R=Math.random;
export class Bits{
 constructor(w){this.w=w;const g=this.g=w.g;this.f=new Float32Array(N*12);for(let i=0;i<N;i++)this.f[i*12+7]=0;this.b=g.storage('serpent bits',this.f);this.k=g.draw('serpent bits',FILES,{targets:['rgba16float'],blend:'over'});this.i=0;this.from=0;this.new=0;this.end=0}
 throw(kind,x,y,z,vx,vy,vz,life,size,ground=-9){const o=this.i*12,t=frame.uTime.value;this.f.set([x,y,z,t,vx,vy,vz,life,kind,size,R(),ground],o);this.i=(this.i+1)%N;this.new=Math.min(N,this.new+1);this.end=Math.max(this.end,t+life)}
 // n of them out of a ball r metres wide, flying apart at up to v metres a second, and all of them toward dx,dy,dz besides
 burst(kind,n,x,y,z,r,v,dx=0,dy=0,dz=0,life=1.2,size=.006,ground=-9){for(let i=0;i<n;i++){const u=R()*2-1,a=R()*6.283,s=Math.sqrt(1-u*u),X=s*Math.cos(a),Z=s*Math.sin(a),q=Math.cbrt(R())*r,V=v*(.25+.75*R());this.throw(kind,x+X*q,y+u*q,z+Z*q,X*V+dx*(.6+.6*R()),Math.abs(u)*V*.8+dy*(.5+.8*R()),Z*V+dz*(.6+.6*R()),life*(.45+.8*R()),size*(.5+1.1*R()*R()),ground)}}
 flush(){if(!this.new)return;const Q=this.g.d.queue,n=this.new,a=(this.i-n+N)%N,w=(i,c)=>Q.writeBuffer(this.b,i*48,this.f,i*12,c*12);if(a+n<=N)w(a,n);else{w(a,N-a);w(0,a+n-N)}this.new=0}
 draw(p,tD){if(frame.uTime.value>this.end||!this.k.p)return;this.k.use(p,{B:this.b,tD});p.draw(6,N)}
}
