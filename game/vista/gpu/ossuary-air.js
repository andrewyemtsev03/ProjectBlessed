// The air of the ossuary, in the place of the storm (snow.js): dust in the shafts and round the lamps, dry earth that runs down from the roots, and three moths. What it is made of stands in wgsl/ossuary-mote.wgsl.
// What can be heard of it is told to the sound at the moment it is seen (calls, ear.js)
import * as THREE from 'three';import {frame} from './frame.js';import {n3} from '../js/noise.js';
const MOTHS=3,GRAINS=90,V=()=>new THREE.Vector3();
export class Air{
 constructor(w,place){this.w=w;this.p=place;const g=this.g=w.g;let q=11;const S=new Float32Array(4*12000);for(let i=0;i<S.length;i++){q=(q*1664525+1013904223)>>>0;S[i]=q/2**32}this.s=g.storage('motes',S);this.focus=frame.uFocus;frame.uFlake.value.set(...(place.weather.sky||[.0016,.0015,.0014]));this.calls=[];
  const mk=(label,vs,fs,blend='add')=>g.draw(label,['ossuary-mote'],{vs,fs,targets:['rgba16float'],blend});this.k=[mk('dust in the shafts','vShaft','fs'),mk('dust','vDust','fs'),mk('grit','vGrit','fs'),mk('grit lands','vPuff','fs'),mk('moths','vMoth','fMoth','over')];
  this.th=place.grit.map((d,i)=>({...d,next:1.5+d.T*d.ph}));this.gf=new Float32Array(this.th.length*8).fill(-99);this.gb=g.storage('grit',this.gf);
  // a moth stays with its jar for a while and then tries another
  const J=this.jars=place.jars.map((j,i)=>({...j,i})).filter(j=>/^jar_(great|tall|bell|crown)/.test(j.kind)&&!j.broken&&j.lamps.length);this.moths=[...Array(MOTHS)].map((_,i)=>({i,jar:J[(i*5)%J.length],stay:4+i*3,p:V(),v:V(),f:V().set(1,0,0),a:i*2.1,rest:0,flap:i}));for(const m of this.moths)m.p.copy(this.spot(m,0));this.mf=new Float32Array(MOTHS*8);this.mb=g.storage('moths',this.mf);this.on=true;this.t=1}
 tier(t){this.t=t.snow}
 kick(){}
 splash(){}
 // where a moth wants to be: round the glass, at the height of the flame and above, never the same way twice
 spot(m,t){const j=m.jar,a=m.a,h=j.height,r=.20*j.scale+h*.17+.05+.10*n3(t*1.9,m.i*7,1,2);return m.want=(m.want||V()).set(j.at[0]+Math.cos(a)*r,j.at[1]+h*(.32+.55*n3(t*1.3,m.i*9,4,1)),j.at[2]+Math.sin(a)*r)}
 step(dt,t){if(!(dt>0))return;const G=this.gf;let on=false;this.th.forEach((d,i)=>{if((d.next-=dt)>0)return;d.next=d.T*(.6+.9*Math.random());const k=.35+.65*Math.random(),long=.5+1.1*Math.random();G.set([d.pos[0]+(Math.random()-.5)*.7,d.pos[1],d.pos[2]+(Math.random()-.5)*.7,t+.02,k,long,0,0],i*8);on=true;/* heard when it lands */this.later??=[];this.later.push([t+1.42,['detail','grit',[d.pos[0],.1,d.pos[2]]]])});if(on)this.g.d.queue.writeBuffer(this.gb,0,G);
  if(this.later)this.later=this.later.filter(([at,c])=>{if(at>t)return true;this.calls.push(c);return false});
  for(const m of this.moths){m.stay-=dt;const lit=j=>j.lamps.some(k=>this.w.own.burning[k]>.3)&&this.w.own.glass.state[j.i]==='whole';if(m.stay<0||!lit(m.jar)){const L=this.jars.filter(j=>j!==m.jar&&lit(j)&&!this.moths.some(o=>o.jar===j));if(L.length){L.sort((a,b)=>Math.hypot(a.at[0]-m.p.x,a.at[2]-m.p.z)-Math.hypot(b.at[0]-m.p.x,b.at[2]-m.p.z));m.jar=L[Math.floor(Math.random()*Math.min(5,L.length))]}m.stay=6+14*Math.random()}
   /* round it goes, turns about, and knocks against the glass */m.a+=dt*(2.6+2.2*n3(t*.7,m.i*3,2,8))*(n3(t*.21,m.i*5,6,1)>.5?1:-1);const w=this.spot(m,t),j=9,d=w.clone().sub(m.p),far=d.length();m.v.addScaledVector(d,dt*(far>1?9/far:26)).addScaledVector(V().set(n3(t*j,m.i,1,1)-.5,n3(t*j,m.i,2,2)-.5,n3(t*j,m.i,3,3)-.5),dt*34).multiplyScalar(Math.exp(-dt*4.6));if(m.v.length()>2.1)m.v.setLength(2.1);m.p.addScaledVector(m.v,dt);
   m.knock=(m.knock??2)-dt;if(far<.14&&m.knock<0){m.knock=1.2+4*Math.random();m.v.multiplyScalar(-.5);this.calls.push(['detail','moth',m.p.toArray()])}
   if(m.v.lengthSq()>.01)m.f.lerp(V().copy(m.v).setY(m.v.y*.4).normalize(),1-Math.exp(-dt*7)).normalize();m.flap+=dt*(70+25*n3(t,m.i,5,5));this.mf.set([m.p.x,m.p.y,m.p.z,.35+.95*Math.sin(m.flap),m.f.x,m.f.y,m.f.z,.036+.006*m.i],m.i*8)}
  this.g.d.queue.writeBuffer(this.mb,0,this.mf)}
 draw(pass,tD){const [a,b,c,d,e]=this.k,r={tD,S:this.s,D:this.gb},N=this.th.length;a.use(pass,r);pass.draw(6,Math.round(2600*this.t));b.use(pass,r);pass.draw(6,Math.round(2600*this.t));c.use(pass,r);pass.draw(6,N*GRAINS);d.use(pass,r);pass.draw(6,N*6);e.use(pass,{tD,S:this.s,D:this.mb});pass.draw(18,MOTHS)}
}
