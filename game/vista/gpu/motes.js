// The air of the crypt, in the place of the storm (snow.js): snow that comes in through the broken window, dust, drips from the vault, and drops off the water. What it is made of stands in wgsl/mote.wgsl.
import {frame} from './frame.js';
const DROPS=1400;
export class Motes{
 constructor(w,place){this.w=w;const g=this.g=w.g;let q=11;const S=new Float32Array(4*16000);for(let i=0;i<S.length;i++){q=(q*1664525+1013904223)>>>0;S[i]=q/2**32;}this.s=g.storage('motes',S);this.none=g.storage('none',new Float32Array(32));this.focus=frame.uFocus;frame.uFlake.value.set(...(place.weather.sky||[.0010,.0014,.0020]));
  const mk=(label,file,vs,fs)=>g.draw(label,[file],{vs,fs,targets:['rgba16float'],blend:'add'});this.d=new Float32Array(DROPS*8).fill(-99);this.db=g.storage('water drops',this.d);this.di=0;this.lo=DROPS;this.hi=0;this.live=-9;this.boots=g.buf('boots',new Float32Array(48).fill(-99),GPUBufferUsage.UNIFORM);
  this.k=[mk('snow in the shaft','mote','vSnow','fs'),mk('dust','mote','vDust','fs'),mk('water drops','mote','vDrop','fs'),mk('drips','snow','vDrip','fLine')];
  // every drip where the artists put it (Snow.drips spreads them along an eave)
  const A=[];this.drops=place.drips.map((d,i)=>{const ph=(i*.618)%1;for(let k=0;k<6;k++)A.push(...d.a,0,d.T,ph,d.y,0);return{T:d.T,ph,pos:[d.b[0],d.y,d.b[2]],fall:Math.sqrt(Math.max(d.a[1]-d.y,.01)/4.9)}});this.dr=g.storage('drips',new Float32Array(A));this.on=true;this.t=1;}
 tier(t){this.t=t.snow}
 // a boot comes down
 kick(x,y,z){const P=this.w.own?.pool;if(!P?.in(x,z)||y>P.level+.25)return;P.ring({x,z,r:.10,R:1.5,v:1.5,k:.34});const v=this.w.own.speed||0;this.splash({x,z,n:4+Math.round(v*2.4),v:.45+v*.22,up:.7+v*.28,k:.8,dx:this.w.own.vx*.35,dz:this.w.own.vz*.35})}
 // n drops thrown off the water: v outward, up upward, all of them carried along dx,dz
 splash({x,z,dx=0,dz=0,n=8,v=1,up=1.5,k=1}){const T=frame.uTime.value,y=this.w.own.pool.level;n=Math.min(n,90);for(let i=0;i<n;i++){const a=Math.random()*6.283,r=Math.random(),s=v*(.35+.9*Math.random());this.d.set([x+Math.sin(a)*.12*(1+v*.3),y+.01,z+Math.cos(a)*.12*(1+v*.3),T-r*.03,Math.sin(a)*s+dx*(.4+.8*r),up*(.35+.85*Math.random()),Math.cos(a)*s+dz*(.4+.8*r),(.0030+.0075*Math.random()**3)*Math.sqrt(k)],this.di*8);this.lo=Math.min(this.lo,this.di);this.hi=Math.max(this.hi,this.di+1);this.di=(this.di+1)%DROPS;}this.live=T}
 step(dt,t){for(const d of this.drops){const a=(t/d.T+d.ph)%1*d.T;if(a>=d.fall&&a-dt<d.fall)this.w.own.pool.ring({x:d.pos[0],z:d.pos[2],r:.03,R:.9,v:.62,k:.30});}if(this.hi>this.lo){this.g.d.queue.writeBuffer(this.db,this.lo*32,this.d,this.lo*8,(this.hi-this.lo)*8);this.lo=DROPS;this.hi=0;}}
 draw(pass,tD,tHeat){const [a,b,c,d]=this.k,r={tD,S:this.s,D:this.db};a.use(pass,r);pass.draw(6,Math.round(2600*this.t));b.use(pass,r);pass.draw(6,Math.round(1800*this.t));if(frame.uTime.value-this.live<2){c.use(pass,r);pass.draw(6,DROPS);}d.use(pass,{tD,tHeat,S:this.s,A:this.dr,Ft:this.boots});pass.draw(6,this.drops.length*6);}
}
