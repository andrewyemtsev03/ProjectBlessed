// A small fight round the Last Door without a page: the floor of the glassworks, a hero with the numbers of js/fight.js (100 HP, 4.6 m/s, a roll every .75 s, safe .42 s of .44), and the two who play him. For test.mjs
import {LastDoor,DOOR as M,arrives,harms} from '../../../game/vista/js/door-rules.js';
export const hyp=Math.hypot,DT=1/60,turn=(a,b)=>Math.atan2(Math.sin(a-b),Math.cos(a-b)),dice=(s,n=(s=Math.imul(s,2654435761)>>>0))=>()=>(s=(s*1664525+1013904223)>>>0)/2**32;
export const FLOOR=(x,z,r=0)=>Math.abs(x)<8.9-r&&z<10-r&&z>-7.2+r&&Math.abs(x)-z<12.4-r;
const keep=(p,r)=>{const m=8.9-r;p.x=Math.max(-m,Math.min(m,p.x));p.z=Math.max(-7.2+r,Math.min(10-r,p.z));const o=Math.abs(p.x)-p.z-12.4+r;if(o>0){p.x-=Math.sign(p.x)*o/2;p.z+=o/2}};
export class World{
 constructor({seed=1,at=[0,2],awake=true,home}={}){this.p={x:at[0],z:at[1],y:0,vx:0,vz:0};this.hp=100;this.safe=this.cd=this.t=this.lost=this.stun=0;this.roll=-1;this.log=[];const W=this;
  this.m=new LastDoor({rnd:dice(seed),hero:()=>({...W.p,safe:W.safe>0,dodge:W.roll>=0&&W.roll<.42?W.roll:-1,out:W.hp<=0,free:W.roll<0}),y:()=>0,keep,line:()=>true,route:()=>null,roof:(x,z)=>FLOOR(x,z,.3),drag:(x,z)=>{W.p.x+=x;W.p.z+=z;W.tow=true},
   wound:(x,z,w)=>{if(W.safe>0||W.hp<=0)return false;W.hp-=w.dmg;W.lost+=w.dmg;W.safe=1.15;W.stun=.42;W.kb=[x*7.5*w.big,z*7.5*w.big];return true},tell:(k,d)=>W.log.push({t:W.t,k,...(k==='zone'?{q:d,by:d.by}:d),hp:W.hp})},home);if(awake){this.m.go('stalk');this.m.f.cool=.4}}
 step(bot){const p=this.p,m=this.m;this.t+=DT;this.safe=Math.max(0,this.safe-DT);this.cd=Math.max(0,this.cd-DT);const w=bot?.(this)||{};p.vx=p.vz=0;
  if(this.stun>0){const k=Math.max(0,1-(.42-this.stun)/.3);p.vx=this.kb[0]*k;p.vz=this.kb[1]*k;this.stun-=DT;if(w.roll&&this.stun<.22&&this.cd<=0)this.stun=0}
  if(this.stun<=0&&this.roll<0&&w.roll&&this.cd<=0){const l=hyp(...w.roll)||1;this.dd=[w.roll[0]/l,w.roll[1]/l];this.roll=0;this.cd=.75}
  if(this.roll>=0){const t=this.roll/.44,v=9.43*(1-t*t*.75);p.vx=this.dd[0]*v;p.vz=this.dd[1]*v;this.roll+=DT;if(this.roll>.44)this.roll=-1}
  else if(this.stun<=0&&w.go){const l=hyp(...w.go);if(l>.01){const k=Math.min(1,l)/l*4.6;p.vx=w.go[0]*k;p.vz=w.go[1]*k}}
  p.x+=p.vx*DT;p.z+=p.vz*DT;keep(p,.42);
  /* nobody walks through oak, lying or standing */if(!m.f.dead){const [x,z]=m.local(p.x,p.z),lie=m.down>.5,z0=lie?-.3:-.64,z1=lie?6.3:.64,r=.36,qx=Math.max(-2.02,Math.min(2.02,x)),qz=Math.max(z0,Math.min(z1,z)),ox=x-qx,oz=z-qz,d=hyp(ox,oz);if(d<r){let nx,nz;if(d>1e-4){nx=qx+ox/d*r;nz=qz+oz/d*r}else{const L=[2.02+x,2.02-x,z-z0,z1-z],i=L.indexOf(Math.min(...L));nx=x;nz=z;if(i<2)nx=(i?1:-1)*(2.02+r);else nz=i===2?z0-r:z1+r}const [X,Z]=m.out(nx,nz),e=hyp(X-p.x,Z-p.z),k=Math.min(1,14*DT/Math.max(e,1e-6));p.x+=(X-p.x)*k;p.z+=(Z-p.z)*k}}
  this.tow=false;m.step(DT)}
 run(s,bot){for(let i=0;i<s*60;i++)this.step(bot)}
 until(f,s=30,bot){for(let i=0;i<s*60;i++){if(f(this))return true;this.step(bot)}return!!f(this)}
 only(n,phase=null){const m=this.m;if(phase!==null){m.phase=phase;m.f.hp=M.hp*[1,.6,.3][phase]}m.choose=Q=>{if(!['stamp','knock'].includes(n)&&Math.abs(Q.off)>.3)return;if(n==='kick'||n==='clap'||n==='reap')if(Q.d>4.4)return;if(n==='fall'&&Q.d>6)return;m.begin(n,Q)};return this}
 count(k,by){return this.log.filter(l=>l.k===k&&(!by||l.by===by)).length}}
/* how he sees it: until what is on the floor reaches him, and which way is out. A roll carries him 3.1 metres and saves him for .42 s */
export const threat=(W,x=W.p.x,z=W.p.z,skip=0)=>{let t=null;for(const q of W.m.zones){if(!q.dmg||q.met)continue;let e=arrives(q,x,z,W.m.t);if(skip&&e!==null&&e<skip){e=null;for(let u=skip;u<1.8&&W.m.t+u<=q.at+q.last;u+=1/30)if(harms(q,x,z,W.m.t+u)){e=u;break}}if(e!==null&&e>=skip&&(t===null||e<t))t=e}return t};
export const way=(W,l=3.1,after=.42)=>{const p=W.p,f=W.m.f;let best=null,v=-1e9;for(let i=0;i<16;i++){const a=i*Math.PI/8,x=p.x+Math.sin(a)*l,z=p.z+Math.cos(a)*l;const [u,w]=W.m.local(x,z),q=threat(W,x,z,after),off=FLOOR(x,z,.4)?0:-2.5,in1=Math.abs(u)<2.4&&Math.abs(w)<1?-1:0,s=(q===null?2:Math.min(2,q))+off+in1-Math.abs(hyp(x-f.x,z-f.z)-3.6)*.06;if(s>v){v=s;best=[Math.sin(a),Math.cos(a)]}}return best};
/* fair: new to it, answers so many of the blows (reads), a little late, and cuts at whatever is near as long as nothing comes. careful: answers nearly all, walks out of what he can walk out of, and strikes only while the Door stands open or has just struck, so many times */
export const player=(W,o,rnd)=>{let mark='',late=0,n=0,was='',seen=new Map();return()=>{const m=W.m,f=m.f,p=W.p,to=[f.x-p.x,f.z-p.z],d=hyp(...to);
  /* every new thing on the floor: does he read it */for(const q of m.zones)if(q.dmg&&!seen.has(q.group||q.id))seen.set(q.group||q.id,rnd()<o.reads?.04+rnd()*o.late:-1);
  let t=null,l=0;for(const q of m.zones){if(!q.dmg||q.met)continue;const e=arrives(q,p.x,p.z,m.t);if(e!==null&&(t===null||e<t)){t=e;l=seen.get(q.group||q.id)}}
  if(t!==null&&l>0){if(t<.05+l&&t<.36)return{roll:way(W)};if(o.careful&&t<1){const w=way(W,Math.min(3.4,Math.max(.8,t*4)),0);const e=threat(W,p.x+w[0]*t*4,p.z+w[1]*t*4);if(e===null||e>t+.3)return{go:w}}}
  if(W.stun>0||W.roll>=0)return{};
  const P=m.parts().map(q=>({x:q.x-p.x,z:q.z-p.z,r:q.r})).map(q=>({...q,e:hyp(q.x,q.z)-q.r})).sort((a,b)=>a.e-b.e)[0];if(!P)return{};const near=P.e<1.75,key=m.move+f.part;if(key!==was){was=key;n=0}
  const strike=()=>{if(W.t-(W.struck||-9)>.7)W.hit=.28;W.struck=W.t;W.hit+=DT;if(W.hit>.5){W.hit=0;n++;W.cuts=(W.cuts||0)+1;m.hurt(31+rnd()*11)}return{}};
  if(o.careful){const long=f.state==='reel'||f.state==='fall'&&f.part==='rest'&&f.st<M.fall.lies||f.state==='brace'&&f.part==='rest',open=long||m.soft||f.part==='rest'||f.state==='tear'||f.state==='rage'||f.state==='answer'||f.state==='wake'||f.state==='sleep'||f.state==='stalk'&&f.cool>.55;if(open&&(long||n<o.most)&&(t===null||t>.75)){if(!near)return{go:[P.x,P.z]};return strike()}
   const s=[to[1],-to[0]],l=d||1,far=(d-o.keep)*.8;const g=[s[0]/l*.7+to[0]/l*far,s[1]/l*.7+to[1]/l*far],v=hyp(...g)||1,e=t===null?threat(W,p.x+g[0]/v*.7,p.z+g[1]/v*.7):null;/* where he stands nothing comes: he does not stroll into the fire beside him */return e!==null&&e<.5?{}:{go:g}}
  if(t!==null&&l>0&&t<.5)return{};if(!near)return{go:[P.x,P.z]};return strike()}};
