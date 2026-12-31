// THE TYRANT (id: tyrant), its rules: design/shore/DINOSAURS.md, section 6. Eleven metres, blind on its right side. The words of the table are explained in great-rules.js; numbers are the design's, for a body of LENGTH metres.
import {Great,cl,turn} from './great-rules.js';
export const LENGTH=11;
export const TYRANT={hp:2800,half:.5,r:1.3,walk:3.4,near:5,turn:{left:1.7,right:.9},wakes:8,again:11/* awake it finds him again from so far */,wake:2.4,cool:[1.3,.9],greed:4/* blows into one rest, and it ends it */,
 blind:{a:.60,b:2.40/* radians to its right */,to:9},
 kneel:{blows:20,pause:2.5,sec:1.2,firm:18},
 below:{wind:.9,least:.85,after:.55/* s it stands open longer after the second of two */,slam:7/* s from one flank slam to the next */},
 patience:{blind:2.5,slam:2/* s on the blind flank */},
 zones:{leg_l:{ahead:0,side:1.1,r:.75,h:2.4,takes:1},leg_r:{ahead:0,side:-1.1,r:.75,h:2.4,takes:1},flank:{ahead:.8,side:-1.3,r:.8,h:2.4,takes:1.2},head:{ahead:4.6,side:0,r:.9,h:1.8,takes:1.3},tail:{ahead:-2.6,side:0,r:.7,h:2.4,takes:.8}},
 bumps:[{ahead:0,side:1.1,r:.55},{ahead:0,side:-1.1,r:.55},{ahead:-2.6,side:0,r:.45}],lies:[{ahead:0,side:0,r:1.6},{ahead:2.4,side:0,r:1},{ahead:-2.6,side:0,r:.8}]/* asleep, and dead */,
 moves:{
  bite:{to:6.2,from:2.2,off:.5,wind:1.00,lock:.35,out:.16,rest:1.20,shape:'sector',r:2.6,R:6.4,half:.35,dmg:30,push:1.2,again:.85},
  plough:{from:5,to:9,off:.4,wind:1.20,lock:.42,out:.45,rest:1.30,shape:'lane',len:9.5,nose:5,half:1.2,dmg:26,push:1.6},
  stamp:{under:2.5,to:5.2/* farther off the ring would not reach him */,reach:1.2/* so far it puts the foot out toward him */,wind:.95,lock:.40,out:.12,rest:.90,shape:'spot',r:1.5,ring:{R:3.6,v:8,dmg:10,push:.6},dmg:28,push:1.0},
  tail:{from:1.5,to:6.2,off:.9,wind:1.10,lock:.40,out:.38,rest:1.20,shape:'sector',at:Math.PI,r:1.5,R:6.2,half:1.40,sweep:1,wide:.3,dmg:26,push:1.7},
  run:{from:8,to:22,off:.3,wind:1.30,lock:.45,out:1.00,rest:1.50,shape:'lane',len:16,nose:5,half:1.4,bends:.35,dazed:2,dmg:34,push:2.0},
  /* it throws itself to its right: chest and head come round from the front, the hip goes out sideways, and at the end the tail comes in from behind. `parts` is where each of them is, measured on the body (tools/vista/roam/reach.mjs slam): r, R metres; way: [seconds into the blow, how far round it has come, radians from straight ahead]; what hurts lies behind that, `wide` radians; or a hip: [seconds, how far out it is, metres] */slam:{to:5.6,wind:1.15,lock:.40,out:.34,rest:1.30,shape:'sector',at:-1.45,r:1.2,R:5.6,half:1.25,sweep:1,wide:.35,parts:[{r:1.2,R:3.1,way:[[.07,0],[.10,-.2],[.21,-1.0],[.30,-1.2]]},{r:4.75,R:5.6,way:[[.13,0],[.16,-.2],[.21,-.6],[.26,-.8],[.34,-.92]]},{r:1.2,a:-1.8,b:-.6,out:[[.04,1.4],[.16,2.1]]},{r:1.2,R:5.6,tail:true,way:[[.26,-3.1],[.31,-2.75],[.34,-2.5]]}],dmg:24,push:1.5},
  roar:{wind:.70,lock:0,out:1.50,rest:.40,shape:'none',dmg:0,push:0,stays:true}}};
const CALM=['hunt','wind','rest','dazed','kneel','stagger'];
export class Tyrant extends Great{
 constructor(H,size=1,home){super(H,TYRANT,size,home)}
 clear(){super.clear();this.hung=0;this.idle=0/* s it has been ready to strike and nothing came of it */;this.slammed=99;this.phase=0}
 // never the same three times running: but after such a wait it is no longer running, or he would only have to stay where nothing else reaches him. Not the plough and not the tail: where they are barred another move comes (decide)
 may(n){return super.may(n)||this.idle>=this.W.patience.blind&&n!=='plough'&&n!=='tail'}
 // is that bearing on its blind side
 blind(s){const B=this.W.blind;return-s.off>B.a&&-s.off<B.b&&s.d<B.to}
 wind(t){const B=this.W.below;return this.phase&&this.A.shape!=='none'?Math.max(B.least,t*B.wind):t}
 bumps(){const f=this.f;return(this.asleep||f.dead?this.W.lies:this.W.bumps).map(b=>[...this.at(b),b.r])}
 zones_(s){const f=this.f,Z=this.W.zones,open=this.soft||this.blind(s),S=f.state,down=['kneel','dazed','stagger','seized'].includes(S)||['strike','rest'].includes(S)&&['bite','plough'].includes(f.move)||this.asleep;return Object.entries(Z).filter(([n])=>n!=='head'||down).map(([id,q])=>({...q,id,open}))}
 struck(){const f=this.f,K=this.W.kneel;this.blows++;this.pause=K.pause;if(this.blows>=K.blows&&f.firm<=0&&['hunt','wind','rest'].includes(f.state)){f.firm=K.firm+K.sec;this.H.tell('kneels');this.falls('kneel',K.sec)}}
 senses(dt,h,s){this.slammed+=dt;this.idle=this.f.state==='hunt'&&this.f.cool<=0?this.idle+dt:0;this.hung=!h.out&&this.blind(s)&&s.d<this.W.moves.slam.to+.4?this.hung+dt:Math.max(0,this.hung-dt*2);
  if(!this.phase&&this.low&&CALM.includes(this.f.state)){/* at half: whatever it is about to do */this.phase=1;this.then=[];this.hung=0;this.H.tell('half');this.begin('roar')}}
 decide(h,s){if(this.f.cool>0)return;const M=this.W.moves,L=[];let barred=false;const add=n=>{if(this.may(n))L.push(n);else barred=true},P=this.W.patience;
  /* the blind flank, and who stands under it */if(this.phase&&this.hung>=P.slam&&this.slammed>=this.W.below.slam&&s.d<M.slam.to)add('slam');if(!L.length&&(this.hung>=P.blind&&s.d<M.stamp.to||s.d<M.stamp.under))add('stamp');
  if(!L.length){if(Math.abs(s.back)<M.tail.off&&s.d>M.tail.from&&s.d<M.tail.to)add('tail');for(const n of ['bite','plough'])if(Math.abs(s.off)<M[n].off&&s.d>M[n].from&&s.d<=M[n].to)add(n);if(Math.abs(s.off)<M.run.off&&s.d>=M.run.from&&s.d<M.run.to&&this.room(s.to,7*this.size)>=7*this.size)add('run')}
  /* twice the same, and nothing else fits where he stands: then the foot. It never just waits to be struck */if(!L.length&&barred&&s.d<M.stamp.to&&this.may('stamp'))L.push('stamp');
  /* and where the foot does not reach either, but he stands before it: it runs at him from nearer than it otherwise would */if(!L.length&&barred&&s.d>=M.stamp.to&&s.d<M.run.from&&Math.abs(s.off)<M.run.off&&this.may('run')&&this.room(s.to,7*this.size)>=7*this.size)L.push('run');
  if(L.length)this.begin(L[this.H.rnd()*L.length|0])}
 began(n){if(n==='slam'){this.slammed=0;this.side=1/* from the front to behind */}if(n==='stamp'){this.spot=null;this.hung=0}}
 // where the parts of it are in the slam, now: pieces of the ground it marks. Beyond the hip its right side is never reached
 now(){const A=this.A,q=super.now();if(!q||!A.parts)return q;const t=this.f.st,B=v=>v-A.at,M=this.hit,L=[];for(const p of A.parts){if(t<(p.way||p.out)[0][0])continue;if(p.out){L.push({a:Math.max(M.a,B(p.a)),b:Math.min(M.b,B(p.b)),r:p.r,R:along(p.out,t)});continue}const v=B(along(p.way,t)),a=Math.max(M.a,p.tail?v-A.wide:v),b=Math.min(M.b,p.tail?v:v+A.wide);if(b>=a)L.push({a,b,r:p.r,R:p.R})}return{...q,parts:L}}
 leads(A,k){return A.parts?cl(along(A.parts[1].way,k*A.out)-A.at,-A.half,A.half):super.leads(A,k)}
 // the foot goes out toward him, no farther than the leg allows
 aims(A,h,s){if(this.f.move!=='stamp')return;if(!this.spot)this.side=s.off>=0?1:-1;const [x,z]=this.at(this.side>0?this.W.zones.leg_l:this.W.zones.leg_r),dx=h.x-x,dz=h.z-z,d=Math.hypot(dx,dz)||1,m=Math.min(d,A.reach);this.spot=[x+dx/d*m,z+dz/d*m]}
 // only to its left
 bend(A,h,dt){const o=this.see(h).off;return o>0&&o<1.2?Math.min(o,A.bends*dt):0}
 // two in a row, below half
 follows(h,s){if(this.linked){this.linked=false;this.extra=this.W.below.after;return null}if(!this.phase||h.out)return null;const n=this.f.move;if(n==='bite'&&Math.abs(s.off)<1.2&&s.d<this.W.moves.bite.to+1){this.linked=true;return{n:'bite',wind:this.W.moves.bite.again,side:-this.side}}if(n==='plough'&&s.d<this.W.moves.stamp.to){this.linked=true;return{n:'stamp'}}return null}
 over(m){this.linked=false;super.over(m)}
 falls(...a){this.linked=false;return super.falls(...a)}
 // does it find him again on its way home
 finds(h){return!h.out&&this.see(h).d<this.W.again}
}
const along=(L,t)=>{let i=0;while(i<L.length-2&&t>L[i+1][0])i++;const [a,b]=[L[i],L[i+1]];return a[1]+(b[1]-a[1])*cl((t-a[0])/(b[0]-a[0]))};
void turn;
