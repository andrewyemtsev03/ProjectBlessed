// The rain of the glassworks, in the place of the storm (snow.js). What it is made of and how it moves stands in wgsl/glassworks-rain.wgsl; rings in the puddles belong to the floor (js/place-glassworks.js).
// What can be heard of it is told to the sound at the moment it is seen (calls, ear.js)
import {frame} from './frame.js';
export class Rain{
 constructor(w,place){this.w=w;this.p=place;const g=this.g=w.g;let q=11;const S=new Float32Array(4*12000);for(let i=0;i<S.length;i++){q=(q*1664525+1013904223)>>>0;S[i]=q/2**32}this.s=g.storage('rain',S);this.focus=frame.uFocus;this.calls=[];this.drops=[];const d=this.d=place.drips,U=GPUBufferUsage.UNIFORM;
  this.db=g.storage('drips',new Float32Array(d.flatMap(o=>[...o.pos,o.y,o.T,o.ph,o.string?1:0,0])));this.kf=new Float32Array(48).fill(-99);this.kb=g.buf('boots',this.kf,U);this.af=new Float32Array([1,0,0,0]);this.ab=g.buf('how it rains',this.af,U);
  const mk=(label,vs,fs)=>g.draw(label,['glassworks-rain'],{vs,fs,targets:['rgba16float'],blend:'add'});this.k={rain:mk('rain','vRain','fs'),near:mk('rain near','vNear','fs'),splash:mk('splashes','vSplash','fSplash'),drip:mk('drips','vDrip','fs'),fall:mk('drips land','vFall','fSplash'),ring:mk('rings','vRing','fRing'),kick:mk('boot in a puddle','vKick','fs')};this.on=true;this.t=1;this.fi=0;this.hiss=3;
  /* one hears those that fall by themselves, and of the strings only a drop now and then */this.heard=d.map((o,i)=>({o,i,fall:Math.min(.45,o.T*.3)*(o.string?0:1)+Math.sqrt(Math.max(o.pos[1]-o.y,.01)/4.9)}))}
 tier(t){this.t=t.snow}
 kick(x,y,z){this.kf.set([x,y+.01,z,frame.uTime.value],this.fi*4);this.fi=(this.fi+1)%12;this.g.d.queue.writeBuffer(this.kb,0,this.kf)}
 splash(x,y,z){this.kick(x,y??0,z)}
 step(dt,t){if(!(dt>0))return;const s=this.w.subject;for(const h of this.heard){const o=h.o,a=((t/o.T+o.ph)%1)*o.T-h.fall;if(a>=0&&a<dt&&(!o.string||Math.random()<.3)&&(!s||Math.hypot(o.pos[0]-s.p.x,o.pos[2]-s.p.z)<11))this.calls.push(['drip',[o.pos[0],o.y,o.pos[2]],{onto:o.y>.25?'glass':'brick',height:o.pos[1]-o.y}])}
  if((this.hiss-=dt)<0){this.hiss=1.6+4*Math.random();const H=this.p.hiss;this.calls.push(['detail','sizzle',H[Math.floor(Math.random()*H.length)].slice()])}
  /* boots: a step in standing water throws it up */if(s){const p=s.p,q=this.at??={x:p.x,z:p.z,l:0};q.l+=Math.hypot(p.x-q.x,p.z-q.z);q.x=p.x;q.z=p.z;if(q.l>.72){q.l=0;if(this.p.under(p.x,p.z)==='puddle')this.kick(p.x,-.015,p.z)}}}
 draw(pass,tD){const r={tD,S:this.s,D:this.db,K:this.kb,A:this.ab},k=this.k,N=this.d.length,go=(q,n)=>{q.use(pass,r);pass.draw(6,Math.round(n))};go(k.rain,8200*this.t);go(k.near,150*this.t);go(k.splash,2600*this.t);go(k.drip,N*3);go(k.fall,N);go(k.ring,N);go(k.kick,168)}
}
