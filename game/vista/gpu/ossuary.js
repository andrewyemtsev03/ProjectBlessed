// What the hall of jars (js/place-ossuary.js) has and no other place: a hundred and thirty flames, each lighting what is close to it, each with a life of its own (Lamps), a roof with holes (wgsl/ossuary-thru.wgsl, ossuary-shaft.wgsl), old glass and cobwebs (ossuary-glass.js) and dry air (ossuary-air.js).
// main.js loads this file for the ossuary alone and hands it to the world, as crypt.js for the crypt: prepare(g) before the first shader, then the world calls start, step and before, the renderer tiles.
// For the fight, world.own:  lamp(i,on) a flame goes out or is lit again    jar(i,'whole' | 'broken' | 'gone') one vessel, with its lamps    near(x,z,r) the vessels and lamps round a spot    body({id,x,z,r,top}) who stands in the light, every frame    gust(x,z,k) a rush of air that makes flames duck    burning: how each flame burns just now, 0..1
import * as THREE from 'three';import {frame} from './frame.js';import {n3} from '../js/noise.js';import {Glass} from './ossuary-glass.js';import {Air} from './ossuary-air.js';import {HOURS} from './look.js';
export const FILES=['ossuary-thru','wax-list','ossuary-wax','wax-tiles','ossuary-see','wax-room','ossuary-shaft','ossuary-mote','ossuary-glass','ossuary-web'];
export const prepare=async g=>{g.alias={thru:'ossuary-thru','wax-none':'ossuary-wax','shaft-none':'ossuary-shaft'};await g.load(FILES)};
// The clock. Nobody fills these lamps: they are lit at dusk, all of them, and one after the other they burn down until morning. The holes in the roof tell the rest: at night they let in a little blue, in the deepest hour nearly nothing, by day the pale grey of the storm above.
//  h: [how bright the shafts, how grey, how many of the lamps burn, how strongly those that do]
const DAY={.75:[.60,.05,.86,1.03],3:[.17,.1,.62,1.08],5:[.34,.2,.50,1.0],6.4:[.85,.55,.44,.95],7.6:[1.6,.85,.40,.88],9:[2.2,.92,.38,.82],15.4:[2.1,.9,.38,.82],17:[1.5,.7,.52,.88],19:[1.15,.3,.94,.95],20.8:[1.05,.08,1,1],22.5:[1,0,1,1]},SAME={sky:1,fog:1,dens:1,snow:1,exp:1,black:1,fire:1,reach:1,soft:1};
const TABLE=HOURS.map(q=>{const [moon,grey,,fire]=DAY[q.h]||[1,0,1,1];return{...SAME,h:q.h,name:q.name,dark:q.dark,moon,grey,fire,sky:Math.max(.5,moon**1.2),fog:Math.max(.7,moon**.6),soft:1+grey*2,exp:q.h===3?1.04:1-.10*grey,black:1-.35*grey}});
const share=h=>{const T=TABLE;let i=T.findLastIndex(q=>q.h<=h);const a=T[(i+T.length)%T.length],b=T[(i+1)%T.length],d=(b.h-a.h+24)%24,u=((h-a.h+24)%24)/d;return DAY[a.h][2]+(DAY[b.h][2]-DAY[a.h][2])*u*u*(3-2*u)};
const HEAD=36,CELL=.28,REACH=2.4,EACH=.92,SOFT=.045,HAZE=.0010;// numbers before the lamps; metres between two points of the light in the air; how far a flame reaches; its light; how near a thing may come before it is no longer brighter; how thick the air is round the lamps
const ss=(a,b,x)=>{x=Math.max(0,Math.min(1,(x-a)/(b-a)));return x*x*(3-2*x)};
class Lamps{
 constructor(w,place){this.w=w;const g=w.g,c=this.c=place.lampColor||[1,.53,.24];let R=3;const rnd=()=>(R=R*48271%2147483647)/2147483647;
  /* last: which part of the night it burns through. live: how it burns now, want: whether it should */this.list=place.lamps.map((l,i)=>({...l,i,r:REACH*Math.min(1.25,.80+.24*l.k),e:EACH*l.k*(place.each??1),seed:i*13.7,last:l.keep?0:.04+.96*rnd(),want:true,held:null,live:l.out?0:1,was:-1,duck:0,sput:rnd()*9})).slice(0,256);const L=this.list;
  this.f=new Float32Array(HEAD+L.length*8);this.f[0]=L.length;this.f[2]=SOFT;this.f[3]=place.mirror??.29;L.forEach((l,i)=>this.f.set([...l.pos,l.r,...c.map(v=>v*l.e*l.live),1],HEAD+i*8));this.b=g.storage('lamps of the ossuary',this.f);const b=place.room,s=[0,1,2].map(i=>b.max[i]-b.min[i]),n=this.n=s.map(v=>Math.ceil(v/CELL/4)*4);
  this.see=g.tex('lamp sees',512,512,'rgba16float');[this.room,this.room2]=['lamp room','lamp room, next'].map(l=>g.tex(l,n[0],n[1],'rgba16float',{dim:'3d',d:n[2]}));this.K={see:g.kernel('lamp sees',['ossuary-see']),room:g.kernel('lamp room',['wax-room']),tiles:g.kernel('lamp tiles',['wax-tiles'])};
  frame.uWaxO.value.set(...b.min,0);frame.uWaxS.value.set(1/s[0],1/s[1],1/s[2],0);frame.uWaxC.value.set(1,c[1]/c[0],c[2]/c[0],HAZE);frame.uDraftV.value.set(0,0,1,.030);this.burning=L.map(l=>l.live);this.next=0;this.h=-1}
 // what a flame would give if it stood still: that is what the light in the air is made of
 still(){const f=this.f.slice();this.list.forEach((l,i)=>f.set(this.c.map(v=>v*l.e*(l.live>.5?1:0)),HEAD+i*8+4));return f}
 rays(e){const r=this.w.probes.res;this.K.see.run(e,{...r,wx:this.b,oC:this.see},64,64)}
 fill(e){this.w.g.d.queue.writeBuffer(this.b2??=this.w.g.storage('lamps, still',this.f),0,this.still());this.K.room.run(e,{wx:this.b2,tSee:this.see,oC:this.room2},...this.n.map(v=>v/4));/* every shader reads the first: it is laid out in the second */e.copyTextureToTexture({texture:this.room2},{texture:this.room},this.n)}
 start(){const g=this.w.g,e=g.d.createCommandEncoder();this.hour();for(const l of this.list)l.live=l.want?1:0;g.d.queue.writeBuffer(this.b,0,this.f);this.rays(e);this.fill(e);g.d.queue.submit([e.finish()]);g.share({wax:this.room});this.done=this.key()}
 key(){let k=0;for(const l of this.list)k=k*31+(l.live>.5?1:0)*(l.i+1)|0;return k}
 hour(){const h=this.w.clock.hours;if(Math.abs(h-this.h)<.004)return;this.h=h;const s=share(h);for(const l of this.list)l.want=l.held??(!l.out&&l.last<=s)}
 // every flame has its own mind: a slow swell, a quick tremble, now and then a tick when the wick spits. Whoever rushes by makes them all duck
 step(dt,t,bodies,gusts){this.hour();const f=this.f,W=this.w.wind,D=frame.uDraft.value,fire=this.w.hours.now.fire??1,F=this.w.fires,fa=F.fa;let lo=1e9,hi=-1;
  for(const l of this.list){const o=HEAD+l.i*8,s=l.seed;/* it goes out in a second, guttering; it catches in three quarters of one */if(l.live!==(l.want?1:0)&&dt>0)l.live=l.want?Math.min(1,l.live+dt*1.35):Math.max(0,l.live-dt*(l.fast?6:.8));
   if((l.sput-=dt)<0){l.sput=1.2+9*Math.random()**2;l.tick=.35+.65*Math.random();}l.tick=(l.tick||0)*Math.exp(-dt*13);let q=Math.min(1,D.z*Math.exp(-((l.pos[0]-D.x)**2+(l.pos[2]-D.y)**2)/D.w));for(const g of gusts)q=Math.max(q,Math.min(1,g.k*Math.exp(-((l.pos[0]-g.x)**2+(l.pos[2]-g.z)**2)/(g.r*g.r))));l.duck=Math.max(q,l.duck*Math.exp(-dt*3.2));
   const u=W.gust(l.pos[0],l.pos[2]),g=l.live>=1?1:l.live*(.55+.9*n3(t*9,s,1,2));let k=1+(n3(t*.55,s,0,3)-.5)*.34+(n3(t*2.3,s,4,5)-.5)*.20+(n3(t*7.1,s,8,1)-.5)*.13*(1+1.5*u)-.34*l.tick-.10*u*n3(t*6,s,12,7)-.55*l.duck*(.6+.6*n3(t*13,s,3,9));k=Math.max(.05,k)*g*fire;const v=Math.min(1.2,k);this.burning[l.i]=Math.min(1,l.live*k);
   f[o+4]=this.c[0]*l.e*k;f[o+5]=this.c[1]*l.e*k*(.86+.14*v);f[o+6]=this.c[2]*l.e*k*(.74+.26*v);
   /* the flame itself (candle.wgsl) */const h=l.live<=0?0:l.height*(.35+.65*l.live)*(.80+.20*k/Math.max(fire,.01))*(1-.3*l.duck);if(Math.abs(h-l.was)>4e-4){l.was=h;fa[l.i*8+3]=h;lo=Math.min(lo,l.i);hi=Math.max(hi,l.i)}}
  if(hi>=0)this.w.g.d.queue.writeBuffer(F.fb,lo*32,fa,lo*8,(hi-lo+1)*8);f[1]=Math.min(8,bodies.length);for(let i=0;i<f[1];i++){const b=bodies[i];f.set([b.x,b.z,b.r,b.top],4+i*4)}this.w.g.d.queue.writeBuffer(this.b,0,f)}
 before(e,dt){this.next-=dt;if(this.next<0){const k=this.key();if(k!==this.done){this.done=k;this.fill(e);this.next=.35}}}
 resize(w,h){this.t?.forEach(t=>t.destroy());this.t=[0,1].map(i=>this.w.g.tex('lamp tile '+i,Math.ceil(w/16),Math.ceil(h/16),'rgba32uint'))}
 get res(){return{wx:this.b,tW0:this.t[0],tW1:this.t[1],tSee:this.see}}
 tiles(e,hz,w,h){this.K.tiles.run(e,{hz,wx:this.b,oA:this.t[0],oB:this.t[1]},Math.ceil(w/16),Math.ceil(h/16))}
}
export class Ossuary{
 static weather(w){return new Air(w,w.place)}
 constructor(world){this.w=world;const p=this.p=world.place;this.hours=TABLE;this.lamps=new Lamps(world,p);this.glass=new Glass(world,p,this.lamps);world.lays.push(s=>this.glass.draw(s));this.bodies=[];this.more=new Map();this.gusts=[];this.vx=this.vz=this.speed=0;
  /* the big lamps stand for the flames of their bays: as those burn down, so do they */for(const l of world.lamps)if(l.of)l.mine=this.lamps.list.filter(q=>l.of.some(b=>q.group===b||b.startsWith(q.group+'_')&&Math.sign(p.anchors&&q.pos[0])===Math.sign(l.pos[0]||1)))}
 get burning(){return this.lamps.burning}
 lamp(i,on,fast){const l=this.lamps.list[i];if(l){l.held=on;l.want=on;l.fast=fast}}
 jar(i,state='gone'){const j=this.p.jars[i];if(!j)return;for(const k of j.lamps)this.lamp(k,state==='whole'?!this.lamps.list[k].out:false,true);if(state==='whole')for(const k of j.lamps)this.lamps.list[k].held=null,this.lamps.h=-1;if(state==='broken'&&this.glass.state[i]!=='broken')this.w.weather.calls.push(['shatter','belljar',{pos:[j.at[0],j.at[1],j.at[2]],weight:Math.min(1.5,.6+j.height)}]);this.glass.set(i,state)}
 near(x,z,r){return{jars:this.p.jars.map((j,i)=>i).filter(i=>Math.hypot(this.p.jars[i].at[0]-x,this.p.jars[i].at[2]-z)<r&&this.glass.state[i]==='whole'),lamps:this.lamps.list.filter(l=>Math.hypot(l.pos[0]-x,l.pos[2]-z)<r).map(l=>l.i)}}
 body(o){this.more.set(o.id,{...o,n:this.n0||0})}
 gust(x,z,k=1,r=3){this.gusts.push({x,z,k,r,t:0})}
 start(){this.lamps.start()}
 resize(w,h){this.lamps.resize(w,h)}
 step(dt,t){this.n0=(this.n0||0)+1;const s=this.w.subject,B=this.bodies;B.length=0;if(s){const q=this.was??={x:s.p.x,z:s.p.z};if(dt>0){let vx=(s.p.x-q.x)/dt,vz=(s.p.z-q.z)/dt;if(Math.hypot(vx,vz)>14)vx=vz=0;const k=1-Math.exp(-dt*18);this.vx+=(vx-this.vx)*k;this.vz+=(vz-this.vz)*k;this.speed=Math.hypot(this.vx,this.vz);q.x=s.p.x;q.z=s.p.z}B.push({x:s.p.x,z:s.p.z,r:.24,top:s.p.y+1.75,vx:this.vx,vz:this.vz})}
  // who is fought here (fight-fx.js puts him in the world), and every wave he sends over the floor: flames near it duck
  const e=this.w.foe;if(e&&dt>0){const p=e.position,q=this.eWas??=p.clone(),b=this.eV??=[0,0],k=1-Math.exp(-dt*14);let vx=(p.x-q.x)/dt,vz=(p.z-q.z)/dt;if(Math.hypot(vx,vz)>30)vx=vz=0;b[0]+=(vx-b[0])*k;b[1]+=(vz-b[1])*k;q.copy(p);if(p.y>-3)this.body({id:'foe',x:p.x,z:p.z,r:.55,top:p.y+1.25,vx:b[0],vz:b[1]});const K=frame.uRingK.value.elements,E=frame.uRing.value.elements;for(let i=0;i<4;i++){const on=K[i*4]>0,h=E[i*4]*7+E[i*4+2]*13;if(on&&this.rung?.[i]!==h)this.gust(E[i*4],E[i*4+2],.55,3.4);(this.rung??=[])[i]=on?h:null}}
  for(const [id,o] of this.more){if(this.n0-o.n>3){this.more.delete(id);continue}B.push(o)}
  // whoever is fastest makes the draught
  let f=null,v=1.2;for(const b of B){const u=Math.hypot(b.vx||0,b.vz||0);if(u>v){v=u;f=b}}const D=frame.uDraft.value,E=frame.uDraftV.value,k=dt>0?1-Math.exp(-dt*7):0;if(f){D.x=f.x;D.y=f.z;D.w=(1+f.r*1.3)**2;D.z+=(Math.min(1.6,v*.20)-D.z)*k;E.x+=(f.vx/v-E.x)*k;E.y+=(f.vz/v-E.y)*k}else D.z-=D.z*k*.6;
  for(const g of this.gusts){g.t+=dt;g.k*=Math.exp(-dt*3)}this.gusts=this.gusts.filter(g=>g.k>.02);
  this.lamps.step(dt,t,B,this.gusts);for(const l of this.w.lamps)if(l.mine?.length){let a=0,b=0;for(const q of l.mine){a+=q.e*this.lamps.burning[q.i];b+=q.e*(q.out?0:1)}l.up=Math.max(.0,a/Math.max(b,1e-6))}
  this.w.weather.step(dt,t);this.glass.step(dt,t)}
 before(e,dt){this.lamps.before(e,dt)}
 get res(){return this.lamps.res}
 tiles(e,t,w,h){this.lamps.tiles(e,t.hz,w,h)}
}
