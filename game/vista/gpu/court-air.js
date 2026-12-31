// What flies in the court: sand that runs off the ledges, sand the gusts drive over the ground, fine dust in the sun, and what feet and wheels throw up. How it moves and how it is lit stands in wgsl/court-sand.wgsl; the haze it leaves in wgsl/court-medium.wgsl.
//  kick(x,y,z)       a foot comes down (js/hero.js calls it on whatever weather there is)
//  roll(d, dt)       a wheel is on the sand: d is its dust, as js/brokenwheel-small.js describes it. Every frame
//  burst({x,y,z,r,k,dx,dz,up})   something falls or strikes: k 1 is a wheel that tips over
import {frame} from './frame.js';import {n3} from '../js/noise.js';
export const FILES=['court-sand','sundial-lit','wisp'];
const GR=2048,PU=640,R=Math.random,pn=()=>R()+R()-1;
export class Air{
 constructor(w,place){this.w=w;const g=this.g=w.g;let q=11;const rnd=()=>(q=(q*1664525+1013904223)>>>0)/2**32,S=new Float32Array(4*40000);for(let i=0;i<S.length;i++)S[i]=rnd();this.s=g.storage('sand random',S);
  const F=this.falls=place.falls.slice(0,8);this.f=new Float32Array(64);F.forEach((q,i)=>this.f.set([...q.top,q.width/2,...q.to,1],i*8));this.q=g.buf('sand falls',this.f,GPUBufferUsage.UNIFORM);this.res={Q:this.q};
  // thrown grains first, then which ledge every falling one belongs to
  const M=this.many=9000,W=F.map(q=>q.width**.8*Math.sqrt(q.top[1]-q.to[1])),T=W.reduce((a,b)=>a+b);this.d=new Float32Array((GR*2+M)*4);this.d.fill(-99,0,GR*8);for(let i=0;i<GR;i++)this.d[i*8+7]=0;for(let i=0;i<M;i++){let k=0,c=rnd()*T;while(k<W.length-1&&c>W[k])c-=W[k++];this.d.set([k,rnd(),rnd(),rnd()],(GR*2+i)*4)}this.db=g.storage('sand grains',this.d);this.u=new Float32Array(PU*12);this.ub=g.storage('sand puffs',this.u);this.gi=this.pi=0;this.lo=[GR,PU];this.hi=[0,0];this.live=-9;
  const mk=(l,vs,fs)=>g.draw(l,['court-sand'],{vs,fs,targets:['rgba16float'],blend:'over'});this.k={veil:mk('sand veils','vVeil','fVeil'),fall:mk('sand falls','vFall','fs'),blow:mk('sand in the wind','vBlow','fs'),mote:mk('dust in the sun','vMote','fs'),grain:mk('thrown sand','vGrain','fs'),puff:mk('dust puffs','vPuff','fPuff')};this.on=true;this.t=1;this.acc=new WeakMap()}
 tier(t){this.t=t.snow}
 grain(x,y,z,vx,vy,vz,s){const i=this.gi++%GR;this.d.set([x,y,z,frame.uTime.value-R()*.02,vx,vy,vz,s],i*8);this.lo[0]=Math.min(this.lo[0],i);this.hi[0]=Math.max(this.hi[0],i+1);this.live=frame.uTime.value}
 // a glowing splinter of iron (court-iron.js): it covers what is behind it, so that it stays orange before stone in the sun, where light laid over light only turns white
 ember(x,y,z,vx,vy,vz,s){this.grain(x,y,z,vx,vy,vz,s+8)}
 /* w 1: not a ball but a low torn sheet (wgsl/wisp.wgsl) */puff(x,y,z,vx,vy,vz,s,T,k,w=0){const i=this.pi++%PU;this.u.set([x,y,z,frame.uTime.value-R()*.02,vx,vy,vz,s,T,k,R(),w],i*12);this.lo[1]=Math.min(this.lo[1],i);this.hi[1]=Math.max(this.hi[1],i+1);this.live=frame.uTime.value}
 kick(x,y,z){const o=this.w.own,v=Math.min(1.6,(o?.speed||0)/3),dx=(o?.vx||0)*.22,dz=(o?.vz||0)*.22,/* a foot that comes down in a leap (js/hero-chain.js): its dust lay on one point and hung there as a pale disc before the fire */m=Math.max(0,v-1),w=.08+.5*m,q=.45+1.6*m;y-=.03;for(let i=0;i<2+3*v;i++)this.puff(x+pn()*w,y,z+pn()*w,dx+pn()*q,.05+R()*.15*v,dz+pn()*q,.12+.09*R()+.05*v,.40+R()*.35,.36+.22*v-.30*m,1);for(let i=0;i<4+22*v;i++)this.grain(x+pn()*.07,y+.02,z+pn()*.07,-dx*.8+pn()*.7,.3+R()*1.5*(.4+v),-dz*.8+pn()*.7,.0028+.0034*R())}
 roll(w,d,dt){if(!d.on||!(dt>0))return;const e=Math.min(1,d.speed/6)+Math.min(1.3,d.slip/4),n=(this.acc.get(w)||0)+dt*(6+38*e),W=d.width*.5,sx=d.dz,sz=-d.dx;let k=n|0;this.acc.set(w,n-k);while(k-->0){const s=pn()*W,x=d.x+sx*s,z=d.z+sz*s,f=.5+d.slip*.45+d.speed*.16;if(R()<.42)this.puff(x+pn()*.06,d.y+.06,z+pn()*.06,d.dx*f*(.4+R()*.7)+pn()*.35,.08+R()*(.22+.28*d.slip),d.dz*f*(.4+R()*.7)+pn()*.35,.15+.17*R()+.08*e,.9+R()*1.0,.08+.17*Math.min(1,e));
   for(let i=0;i<3;i++)this.grain(x,d.y+.03,z,d.dx*f*(.6+R()*1.2)+pn()*.4,.4+R()*(.9+.65*d.slip+.12*d.speed),d.dz*f*(.6+R()*1.2)+pn()*.4,.0030+.0042*R())}}
 burst({x,y,z,r=.5,k=1,dx=0,dz=0,up=1}){for(let i=0;i<16*k;i++){const a=R()*6.283,q=r*(.5+.6*R());this.puff(x+Math.sin(a)*q,y,z+Math.cos(a)*q,Math.sin(a)*(1.4+1.6*R())*k+dx,.10+R()*.25*up,Math.cos(a)*(1.4+1.6*R())*k+dz,.20+.16*R(),.45+R()*.45,.58,1)}for(let i=0;i<90*k;i++){const a=R()*6.283,q=r*(.4+.6*R()),v=.8+2.4*R();this.grain(x+Math.sin(a)*q,y+.04,z+Math.cos(a)*q,Math.sin(a)*v+dx,(.6+R()*2.6)*up,Math.cos(a)*v+dz,.0032+.0048*R())}}
 step(dt,t){// a ledge gives now more, now less
  this.falls.forEach((q,i)=>{this.f[i*8+7]=.25+.9*Math.max(0,n3(t*.13,i*7.7,3,1)-.18)});const Q=this.g.d.queue;Q.writeBuffer(this.q,0,this.f);for(const [i,b,f,n] of [[0,this.db,this.d,8],[1,this.ub,this.u,12]])if(this.hi[i]>this.lo[i]){Q.writeBuffer(b,this.lo[i]*n*4,f,this.lo[i]*n,(this.hi[i]-this.lo[i])*n);this.lo[i]=1e9;this.hi[i]=0}}
 draw(pass,tD){const k=this.k,r={tD,S:this.s,D:this.db,U:this.ub,Q:this.q},go=(p,n)=>{p.use(pass,r);pass.draw(6,Math.round(n))};go(k.veil,this.falls.length);go(k.fall,this.many*Math.min(1,this.t));go(k.mote,2600*this.t);go(k.blow,13000*this.t);if(frame.uTime.value-this.live<3.2){go(k.puff,PU);go(k.grain,GR)}}
}
