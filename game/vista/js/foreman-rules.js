// The Foreman (id: foreman), his rules. He stands on a stone sledge that eight Haulers draw on two ropes, in the Carvers' Yard. Card: design/world/first-green/creatures.md. The words of the table are explained in great-rules.js. No renderer in here: fight-foreman.js puts him into the fight.
//   THREE PHASES. On the sledge nobody reaches him: one strikes the eight, who do nothing but pull, or leads the sledge into rock. With three of them left it stops for good, and he comes down on his chain with the staff; who still lives runs with a rope or comes with the shoulder. Below 45 % he draws the sledge himself and swings it; twice against rock, and the chain breaks.
//
// ==== THE OWNER'S NUMBERS: everything that says how hard he is. Times, places and damage are the card's; where a line says `proposal` the card is silent and nobody has played it. Change them here and nowhere else ====
export const FOREMAN={
 hp:2200,
 phases:[1,.45],           // the sledge has no health of his: it ends with the eight. Below this share he draws it himself
 walk:2.5,                 // metres a second on foot
 chain:9,                  // on foot never farther than that from the sledge
 tow:6.5,                  // phase 3: so far behind him he drags it (proposal)
 wakes:13,wake:1.9,        // metres at which he strikes the slab and the eight take up the ropes, and how long that takes (proposal)
 cool:[1.0,1.0,.8],        // seconds between two of his moves, in each phase (proposal)
 greed:99,                 // a rest is a rest: no number of blows ends it
 turn:{left:2.4,right:2.4},// radians a second
 knees:4,                  // the chain breaks: so long he kneels, open
 knocks:2,                 // so many hits of the sledge on rock break it
 reels:1.4,                // the first of them only stops him (proposal)
 sledge:{v:3,run:7,wide:12/* metres it needs to turn round */,stuck:3/* seconds it stands at the rock */,falls:2/* Haulers that fall there */,stops:3/* with so many left it stops for good */,yard:12.5/* its middle stays so near to where it stood at first; the men go 9 m ahead of it */},
 eight:{many:8,hp:45,rope:8/* damage of the ropes in the run */},
 // what is left of the eight when he is on foot: the Haulers' own numbers (roam-hauler.js)
 pair:{stands:6.4,apart:3.7,v:3.5,wind:.90,lock:.30,long:8,sec:1.0,half:2.0,rest:1.10,dmg:10,push:1.0,every:[3.4,4.8]/* seconds between two runs of theirs (proposal) */,down:1.15,single:4},
 alone:{v:2.4,wind:.70,lock:.25,out:.14,rest:.80,long:2.2,half:.4,from:1.8,dmg:8,push:.9,every:[2.2,3.4]/* (proposal) */},
 moves:{
  // wind: the whole tell   lock: how much of its end is fixed   out: the strike   rest: he is open
  run:{from:8,to:19/* metres from him: farther off he comes nearer first (proposal) */,wind:1.50,lock:.50,out:2.0,rest:1.60,shape:'lane',len:16,half:1.8,nose:2.75,dmg:34,push:1.8},
  staff:{to:4.0,           wind:1.00,lock:.36,out:.18,rest:1.10,shape:'sector',r:.8,R:4.2,half:1.0,dmg:24,push:1.3},
  foot:{from:3,to:6,       wind:1.20,lock:.42,out:.14,rest:1.50,shape:'spot',r:.6/* 1.2 m wide */,ring:{R:4,v:9,dmg:10,push:.6},dmg:28,push:1.4},
  round:{from:3.6,to:8.4,  wind:1.50,lock:.50,out:.90,rest:2.00,shape:'sector',r:4,R:8,half:Math.PI,again:6/* seconds between two of them (proposal) */,dmg:34,push:1.9},
  steps:{wind:.50,lock:0,out:.62,rest:.50,shape:'none',dmg:0,push:0},   // he comes down from the sledge (proposal: how long)
  takes:{wind:1.20,lock:0,out:.80,rest:.30,shape:'none',dmg:0,push:0}}  // he takes the chain and pulls the sledge loose (proposal: how long)
};
// ================================================================================================================================================
import {Great,cl,turn,PAD,inside} from './great-rules.js';
const TAU=Math.PI*2,hyp=Math.hypot,ss=x=>{x=cl(x);return x*x*(3-2*x)},mix=(a,b,k)=>a+(b-a)*k;
export const LENGTH=1;
/* the sledge, metres: half as long, half as wide, how high its slab; where on it he stands; the men: the first so far before its nose, and from one to the next, and to either side */
export const SLEDGE={l:2.75,w:1.5,top:1.98,seat:.1,first:1.75,next:1.62,side:.98};
const BODY={r:.62,near:2.5,half:.45,zones:{body:{ahead:0,side:0,r:.55,h:2.45,takes:1}},bumps:[{ahead:0,side:0,r:.42}]};
const CALM=['hunt','wind','rest','stagger'];
export class Foreman extends Great{
 constructor(H,size=1,home){void size;super(H,{...FOREMAN,...BODY},1,home)}
 // what stays through a fight, and when he gives up: his wounds, the dead, the chain, and the sledge where it stood
 reset(){const k=this.keep_;if(!k)this.whole();super.reset();if(k)Object.assign(this.f,k);this.seats()}
 // laid down anew for a new fight: whole again
 whole(){const [x,z,a]=this.home;this.keep_=null;this.phase=0;this.yard=[x,z];this.D={x,z,yaw:a,v:0,k:0,drag:0};this.broken=false;this.knocks=0;this.up=SLEDGE.top;
  this.eight=Array.from({length:FOREMAN.eight.many},(_,i)=>({i,id:'h'+i,row:i>>1,side:i%2?-1:1,hp:FOREMAN.eight.hp,x:0,z:0,y:0,face:a,act:'idle',n:0,t:0,lives:true,iced:false,out:0}));this.P=null;this.loose=null;for(const q of this.eight){const s=this.slot(q);q.x=s[0];q.z=s[1];q.face=s[2];q.y=this.H.y(q.x,q.z)??0}}
 clear(){super.clear();this.since={};this.plan=null;this.free=0;this.go_=0;this.stuck=0;this.from3=null}
 seats(){if(this.phase===0){const D=this.D,f=this.f;f.x=D.x+Math.sin(D.yaw)*SLEDGE.seat;f.z=D.z+Math.cos(D.yaw)*SLEDGE.seat}}
 get alive(){return this.eight.filter(q=>q.lives)}
 // how he has the hero: d from him. The sledge as well: w metres before its middle, u to its left
 on(x,z){const D=this.D,s=Math.sin(D.yaw),c=Math.cos(D.yaw),a=x-D.x,b=z-D.z;return{w:a*s+b*c,u:a*c-b*s}}
 // who walks into the sledge: how far he has to go to be out of it, or null
 beside(x,z,r){const {w,u}=this.on(x,z),D=this.D,W=SLEDGE.l+r-Math.abs(w),U=SLEDGE.w+r-Math.abs(u);if(W<=0||U<=0)return null;const s=Math.sin(D.yaw),c=Math.cos(D.yaw);if(U<=W){const k=u<0?-U:U;return[c*k,-s*k]}const k=w<0?-W:W;return[s*k,c*k]}
 zones_(){return this.phase?Object.entries(this.W.zones).map(([id,q])=>({...q,id})):[]}
 bumps(){return this.phase?super.bumps():[]}

 /* ---- the sledge ---- */
 /* a place s metres ahead of its middle along the bend it runs in, and off to the left of it. [x,z,which way] */
 ahead(s,off=0,D=this.D){const k=Math.abs(D.k)<.004?0:D.k,a=D.yaw+k*s,x=D.x+(k?(Math.cos(D.yaw)-Math.cos(a))/k:Math.sin(D.yaw)*s),z=D.z+(k?(Math.sin(a)-Math.sin(D.yaw))/k:Math.cos(D.yaw)*s);return[x+Math.cos(a)*off,z-Math.sin(a)*off,a]}
 reach(row){return SLEDGE.l+SLEDGE.first+SLEDGE.next*row}
 slot(q){return this.ahead(this.reach(q.row),q.side*SLEDGE.side)}
 get lead(){let r=-1;for(const q of this.eight)if(q.lives)r=Math.max(r,q.row);return r}
 // how far it can go straight ahead, the men before it: {go, rock}
 clear_(most){const H=this.H,D=this.D,s=Math.sin(D.yaw),c=Math.cos(D.yaw),L=[[SLEDGE.l+.2,0,.4],[SLEDGE.l,1.25,.3],[SLEDGE.l,-1.25,.3]],r=this.lead;if(r>=0)for(const k of[1,-1])L.push([this.reach(r)+.25,k*SLEDGE.side,.3]);for(let m=.25;m<=most;m+=.25)for(const [w,u,q] of L){const x=D.x+s*(w+m)+c*u,z=D.z+c*(w+m)-s*u;if(!H.stands(x,z,q))return{go:m-.25,rock:!!H.rock(x,z)}}return{go:most,rock:false}}
 // which way he has them pull: the bends it can take, how far each is free, and which of them leads to the hero
 steers(h){const D=this.D,H=this.H,most=2/FOREMAN.sledge.wide,to=Math.atan2(h.x-D.x,h.z-D.z),a=turn(to,D.yaw),d=hyp(h.x-D.x,h.z-D.z),[cx,cz]=this.yard,Y=FOREMAN.sledge.yard,R=1/most;let want=cl(a*.35,-most,most);
  /* inside the bend he cannot be had: straight on until there is room */{const k=a<0?-1:1,ox=D.x+Math.cos(D.yaw)*k*R,oz=D.z-Math.sin(D.yaw)*k*R;if(Math.abs(a)>.3&&hyp(h.x-ox,h.z-oz)<R+.6||d<7&&Math.abs(a)<1.3)want=0}
  let best=null;for(const q of[-1,-.6,-.3,0,.3,.6,1]){const E={x:D.x,z:D.z,yaw:D.yaw,k:q*most};let free=0;for(;free<10;free+=1.25){const P=[[SLEDGE.l+.3+free,1.2],[SLEDGE.l+.3+free,-1.2]];const r=this.lead;if(r>=0)P.push([this.reach(r)+.5+free,1.15],[this.reach(r)+.5+free,-1.15]);let ok=true;for(const [s,u] of P){const [x,z]=this.ahead(s,u,E);if(!H.stands(x,z,.35)){ok=false;break}}if(ok){const [x,z]=this.ahead(free+1.5,0,E),r1=hyp(x-cx,z-cz);if(r1>Y&&r1>hyp(D.x-cx,D.z-cz)+.1)ok=false}if(!ok)break}
   const v=Math.min(free,8.75)-Math.abs(q*most-want)*24;if(!best||v>best.v)best={v,k:q*most,free}}
  return best}
 drives(dt,h){const D=this.D,f=this.f,S=f.state,G=FOREMAN.sledge;if(this.phase)return;if(S==='strike'&&f.move==='run')return;
  let want=0,k=D.k;if(S==='hunt'&&!this.homing&&!h.out&&!this.alive.some(q=>q.iced)){if((this.go_-=dt)<=0){this.go_=.22;this.way=this.steers(h)}const w=this.way;if(w.free<1.3){/* nowhere to go: they haul it round by the nose */const o=turn(Math.atan2(this.yard[0]-D.x,this.yard[1]-D.z),D.yaw);this.round_??=o<0?-1:1;k=0;if(D.v<.3){D.yaw+=this.round_*.34*dt;D.drag=.5}}else{this.round_=undefined;want=G.v;k=w.k}}
  D.v+=cl(want-D.v,-9*dt,2.4*dt);D.k+=cl(k-D.k,-.2*dt,.2*dt);if(D.v>.01){D.yaw+=D.k*D.v*dt;D.x+=Math.sin(D.yaw)*D.v*dt;D.z+=Math.cos(D.yaw)*D.v*dt;D.drag=D.v}}
 // on foot: he comes no farther than the chain, and in the end the sledge comes after him
 hangs(dt,h){void h;const f=this.f,D=this.D,W=FOREMAN;if(!this.phase||f.dead)return;const S=f.state;if(f.move==='round'&&(S==='wind'||S==='strike'))return;
  if(!this.broken){let x=f.x-D.x,z=f.z-D.z,d=hyp(x,z)||1;if(this.phase>1&&d>W.tow){const m=Math.min(d-W.tow,3.2*dt),nx=D.x+x/d*m,nz=D.z+z/d*m,s=Math.sin(D.yaw),c=Math.cos(D.yaw);const ok=[[SLEDGE.l,1.2],[SLEDGE.l,-1.2],[0,1.5],[0,-1.5],[-SLEDGE.l,1.2],[-SLEDGE.l,-1.2]].every(([w,u])=>{const a=nx+s*w+c*u,b=nz+c*w-s*u;return this.H.stands(a,b,.1)||hyp(a-f.x,b-f.z)>hyp(D.x+s*w+c*u-f.x,D.z+c*w-s*u-f.z)});if(ok){D.x=nx;D.z=nz;const o=turn(Math.atan2(x,z),D.yaw),g=Math.min(Math.abs(o),m*.45);D.yaw+=o<0?-g:g;D.drag=m/Math.max(dt,1e-3)}}
   x=f.x-D.x;z=f.z-D.z;d=hyp(x,z)||1;const L=this.phase>1?W.tow+.9:W.chain;if(d>L){f.x=D.x+x/d*L;f.z=D.z+z/d*L}}
  const b=S==='strike'&&f.move==='steps'?null:this.beside(f.x,f.z,.55);if(b){const was={x:f.x,z:f.z},l=hyp(...b),m=Math.min(l,4*dt)/l;f.x+=b[0]*m;f.z+=b[1]*m;/* and along it, not only back */const k=(f.vx*b[1]-f.vz*b[0])>0?1:-1,t=Math.min(1,l)*1.8*dt*k/l;f.x+=b[1]*t;f.z-=b[0]*t;this.H.keep(f,f.r*.8,was)}}

 /* ---- himself ---- */
 senses(dt,h,s){void h;void s;for(const n in this.since)this.since[n]+=dt;const f=this.f,S=f.state;this.W.walk=this.phase?FOREMAN.walk:0;this.W.near=this.phase?2.5:1e9;if(S==='sleep'||S==='home')return;
  if(!this.phase&&this.alive.length<=FOREMAN.sledge.stops&&CALM.includes(S)){this.phase=1;this.rings=[];this.D.v=0;this.H.tell('stops');this.begins('steps')}
  else if(this.phase===1&&f.hp<=this.W.hp*FOREMAN.phases[1]&&CALM.includes(S)){this.phase=2;this.rings=[];this.H.tell('draws');this.begins('takes')}}
 begins(n){this.off();this.begin(n)}
 decide(h,s){const f=this.f;if(f.cool>0)return;const M=this.W.moves,off=Math.abs(s.off);
  if(!this.phase){if(s.d<=M.staff.to){if(off<1.2)this.begin('staff');return}const q=this.on(h.x,h.z);if(this.alive.some(q=>q.iced)||Math.abs(q.u)>1.2+q.w*.05||q.w<M.run.from||q.w>M.run.to)return;const c=this.clear_(M.run.len-M.run.nose);if(c.go>=4)this.begin('run');return}
  const L=[],add=(n,w)=>{if(this.may(n))L.push([n,w*Math.min(1,.15+(this.since[n]??99)/8)])};if(s.d<=M.staff.to&&off<.9)add('staff',3);if(s.d>=M.foot.from&&s.d<=M.foot.to&&off<.9)add('foot',s.d>M.staff.to?4:2);
  if(this.phase>1&&!this.broken&&s.d>=M.round.from&&s.d<=M.round.to&&(this.since.round??99)>M.round.again)add('round',9);
  if(!L.length)return;let r=this.H.rnd()*L.reduce((a,l)=>a+l[1],0),n=L[0][0];for(const [k,w] of L){n=k;if((r-=w)<=0)break}this.begin(n)}
 may(n){return n==='staff'||super.may(n)}
 began(n){this.since[n]=0;this.spot=null;this.plan=null;this.planned=0;const f=this.f,D=this.D;
  if(n==='round'){this.a0=Math.atan2(D.x-f.x,D.z-f.z);this.r0=hyp(D.x-f.x,D.z-f.z);this.yaw0=D.yaw;const o=turn(this.see().to,this.a0);this.side=o>=0?-1:1;this.plan=this.swing(this.side);if(this.plan.to<1){const q=this.swing(-this.side);if(q.to>this.plan.to){this.side=-this.side;this.plan=q}}}
  if(n==='steps'){const h=this.H.hero(),u=this.on(h.x,h.z).u,k=u<0?-1:1,at=k=>[D.x+Math.cos(D.yaw)*k*2.75,D.z-Math.sin(D.yaw)*k*2.75];this.down=[k,-k].map(at).find(p=>this.H.stands(...p,.6))||at(k)}}
 // how far round the sledge can go at the end of the chain before it meets something: {to: radians, rock}
 swing(side){const f=this.f;for(let p=0;p<TAU-.1;p+=.07){const a=this.a0+side*(p+.44);for(const r of[4.7,6,7.3]){const x=f.x+Math.sin(a)*r,z=f.z+Math.cos(a)*r;if(!this.H.stands(x,z,.25))return{to:p,rock:!!this.H.rock(x,z),x,z}}}return{to:TAU,rock:false}}
 faces(A,s){const n=this.f.move;if(n==='run')return this.D.yaw;if(n==='round'||n==='takes')return Math.atan2(this.D.x-this.f.x,this.D.z-this.f.z);if(n==='foot'||n==='steps')return s.to;return super.faces(A,s)}
 aims(A,h,s){const f=this.f,n=f.move;if(n==='run'){const D=this.D,a=turn(Math.atan2(h.x-D.x,h.z-D.z),D.yaw),m=.24*this.dt_;D.yaw+=cl(a,-m,m);D.k*=.95}else if(n==='foot'){const d=cl(s.d,A.from,A.to),a=s.to;this.spot=[f.x+Math.sin(a)*d,f.z+Math.cos(a)*d]}}
 shape(A,h,s,locked){const f=this.f,D=this.D,n=f.move,q={p:0,locked,move:n};
  if(n==='run'){if(!this.plan||!locked&&f.st-this.planned>.12){this.planned=f.st;this.plan=this.clear_(A.len-A.nose)}return{...q,kind:'lane',x:D.x,z:D.z,face:D.yaw,half:A.half,r:SLEDGE.l,R:SLEDGE.l+this.plan.go}}
  if(n==='round'){const E=this.plan.to,k=this.side;if(E>=TAU-.01)return{...q,kind:'sector',x:f.x,z:f.z,face:this.a0+Math.PI,a:-Math.PI,b:Math.PI,r:A.r,R:A.R,lead:k>0?-Math.PI:Math.PI};/* from where it lies to where the rock stops it */const w=(E+.88)/2;return{...q,kind:'sector',x:f.x,z:f.z,face:this.a0+k*E/2,a:-w,b:w,r:A.r,R:A.R,lead:-k*w}}
  return super.shape(A,h,s,locked)}
 strikes(h){super.strikes(h);const f=this.f,n=f.move;this.roped=false;if(n==='run'){this.out=1e9;this.start={x:this.D.x,z:this.D.z};this.gone=0;this.D.k=0}else if(n==='round')this.out=Math.max(.12,this.A.out*this.plan.to/TAU);else if(n==='steps')this.from3={x:f.x,z:f.z}}
 blow(dt,h){const A=this.A,f=this.f,D=this.D,n=f.move,q=this.hit;
  if(n==='run'){const left=this.plan.go-this.gone,v=Math.min(FOREMAN.sledge.run,this.plan.rock?99:Math.sqrt(2*16*Math.max(0,left))+.4);D.v+=cl(v-D.v,-40*dt,16*dt);const m=Math.min(D.v*dt,left);D.x+=Math.sin(D.yaw)*m;D.z+=Math.cos(D.yaw)*m;this.gone+=m;D.drag=D.v;
   const o=this.on(h.x,h.z),end=this.gone+SLEDGE.l;if(!h.out&&Math.abs(h.y-f.y)<1.2){if(!this.touched&&Math.abs(o.u)<=A.half+PAD&&o.w>SLEDGE.l-.9&&o.w<=SLEDGE.l+PAD+Math.min(.25,left)){if(h.dodge>=0){if(!this.passed)this.H.tell('through',{by:n});this.passed=true}else{this.touched=true;const k=o.u<0?-1:1,s=Math.sin(D.yaw),c=Math.cos(D.yaw),X=s+c*k*.9,Z=c-s*k*.9,l=hyp(X,Z);if(this.H.wound(X/l,Z/l,{dmg:A.dmg,big:A.push,by:n,guard:false,as:'flung'}))this.H.tell('hit',{by:n,dmg:A.dmg})}}
    /* the two ropes, with the men in them: they sweep his feet aside. Not beyond the lane that is marked */else if(!this.roped&&!this.touched&&this.lead>=0&&o.w>SLEDGE.l+.6&&o.w<this.reach(this.lead)&&end+o.w-SLEDGE.l<=this.plan.go+SLEDGE.l+PAD)for(const k of[1,-1])if(Math.abs(o.u-k*SLEDGE.side)<.36){this.roped=true;if(h.dodge>=0){this.H.tell('through',{by:'ropes'});break}const K=Math.abs(o.u)>.55?(o.u<0?-1:1):k,s=Math.sin(D.yaw),c=Math.cos(D.yaw);if(this.H.wound(c*K+s*.25,-s*K+c*.25,{dmg:FOREMAN.eight.rope,big:.7,by:'ropes',guard:false,again:true}))this.H.tell('hit',{by:'ropes',dmg:FOREMAN.eight.rope});break}}
   if(this.gone>=this.plan.go-1e-3)this.out=0;return}
  if(n==='round'){const k=cl(f.st/this.out),p=this.plan.to*k,a=this.a0+this.side*p;this.carry(a,6,a+this.side*Math.PI/2);f.face=a;D.drag=14;const full=this.plan.to>=TAU-.01,w=(this.plan.to+.88)/2;q.lead=full?this.side*(-Math.PI+p):this.side*(-w+.44+p);const d=this.see(h);if(!this.touched&&!h.out&&d.d>=A.r-PAD&&d.d<=A.R+PAD&&Math.abs(turn(d.to,a))<.40+PAD/d.d){if(h.dodge>=0){if(!this.passed)this.H.tell('through',{by:n});this.passed=true}else{this.touched=true;const X=Math.sin(d.to)*.5+Math.cos(d.to)*this.side,Z=Math.cos(d.to)*.5-Math.sin(d.to)*this.side,l=hyp(X,Z);if(this.H.wound(X/l,Z/l,{dmg:A.dmg,big:A.push,by:n,guard:false,as:'flung'}))this.H.tell('hit',{by:n,dmg:A.dmg})}}return}
  if(n==='steps'){const k=cl(f.st/this.out),o=this.from3;f.x=mix(o.x,this.down[0],ss(k));f.z=mix(o.z,this.down[1],ss(k));this.up=SLEDGE.top*(1-k*k)+.45*Math.sin(Math.PI*k)*(1-k*.5);return}
  super.blow(dt,h)}
 carry(a,r,yaw){const D=this.D,f=this.f;D.x=f.x+Math.sin(a)*r;D.z=f.z+Math.cos(a)*r;D.yaw=yaw}
 ends(h){const f=this.f,n=f.move,D=this.D,W=FOREMAN;
  if(n==='run'){D.v=0;if(this.plan.rock){const r=this.lead,at=this.ahead(this.reach(Math.max(0,r)),0);this.H.tell('crash',{x:at[0],z:at[1]});/* the first two run against it */for(const q of this.alive.sort((a,b)=>b.row-a.row).slice(0,W.sledge.falls))this.dies_(q,'rock');for(const q of this.alive)this.does(q,'reel');return this.falls('dazed',W.sledge.stuck)}return this.rests(this.A.rest)}
  if(n==='round'){if(this.plan.rock){this.knocks++;this.H.tell('knock',{x:this.plan.x,z:this.plan.z,n:this.knocks});if(this.knocks>=W.knocks){this.broken=true;this.H.tell('parts',{x:(f.x+D.x)/2,z:(f.z+D.z)/2});return this.falls('kneel',W.knees)}return this.falls('dazed',W.reels)}return this.rests(this.A.rest)}
  if(n==='steps'){this.up=0;this.H.tell('down',{x:f.x,z:f.z})}super.ends(h)}
 over(more=0){super.over(more);this.f.cool=Math.max(more,this.W.cool[this.phase])}
 // another's word for the same: nobody moves a boss by a blow
 seized(){return false}
 step(dt){const f=this.f,h=this.H.hero();this.dt_=dt;/* before all else: the blows say in super.step() how hard it grinds */this.D.drag=0;super.step(dt);if(f.dead){this.crew(dt,h);return}
  if(f.state==='wind'){if(f.move==='round'){/* the chain comes tight, the sledge turns on the spot until it lies across it */const k=f.st/this.T,r=mix(this.r0,6,ss((k-.22)/.6)),y=this.a0+this.side*Math.PI/2;this.carry(this.a0,r,this.yaw0+turn(y,this.yaw0)*ss((k-.18)/.62));this.D.drag=k>.18&&k<.84?2.2:0}
   /* from far off he comes down upon the spot: two steps and the staff */if(f.move==='foot'&&this.spot&&f.st>this.T-.26)this.lunges(dt)}else if(f.state==='strike'&&f.move==='foot')this.lunges(dt);/* and into the staff he steps, as far as it is long */else if(f.state==='strike'&&f.move==='staff'&&this.phase){const was={x:f.x,z:f.z};f.x+=Math.sin(f.face)*3.8*dt;f.z+=Math.cos(f.face)*3.8*dt;this.H.keep(f,f.r*.8,was)}
  this.drives(dt,h);if(f.move==='takes'&&f.state==='strike'&&f.st>.25&&f.st<.6){const D=this.D,a=Math.atan2(f.x-D.x,f.z-D.z);if(hyp(f.x-D.x,f.z-D.z)>4.2){D.x+=Math.sin(a)*1.6*dt;D.z+=Math.cos(a)*1.6*dt}D.drag=1.6}
  this.hangs(dt,h);if(!this.phase)this.seats();this.crew(dt,h)}
 lunges(dt){const f=this.f,x=this.spot[0]-f.x,z=this.spot[1]-f.z,d=hyp(x,z);if(d<=3.15)return;const m=Math.min(d-3.15,8.5*dt),was={x:f.x,z:f.z};f.x+=x/d*m;f.z+=z/d*m;this.H.keep(f,f.r*.8,was)}
 dies(){super.dies();this.D.v=0;this.P=null}

 /* ---- the eight ---- */
 does(q,w,sec=0){q.act=w;q.n++;q.t=0;q.sec=sec}
 struck_(q,dmg,x=0,z=0){if(!q.lives)return;q.hp-=dmg;if(this.asleep||this.f.state==='warn')this.rouse('struck');if(this.f.state==='home')this.homing=false;if(q.hp<=0)return this.dies_(q,'struck',x,z);this.H.tell('flinch',{q,x,z});if(this.phase&&q.mode!=='run'&&q.mode!=='down'){if(q.mode==='wind')this.leaves(q);q.mode='reels';q.t=0;this.does(q,'reel')}}
 dies_(q,why,x=0,z=0){if(!q.lives)return;q.lives=false;q.hp=0;q.away=.75;if(x||z)q.push=[x,z];this.does(q,'die');this.H.tell('fell',{q,why,left:this.alive.length});if(this.P&&(this.P.a===q||this.P.b===q))this.cuts(false)}
 crew(dt,h){const f=this.f;for(const q of this.eight){q.t+=dt;if(!q.lives){/* out of the way of what comes behind him */if(q.away>0&&!this.phase){q.away-=dt;const D=this.D,m=1.9*dt,X=q.x+Math.cos(D.yaw)*q.side*m,Z=q.z-Math.sin(D.yaw)*q.side*m;if(this.H.stands(X,Z,.2)){q.x=X;q.z=Z}}continue}}
  if(!this.phase){const S=f.state,run=f.move==='run';for(const q of this.eight){if(!q.lives||q.iced)continue;const [x,z,a]=this.slot(q),dx=x-q.x,dz=z-q.z,d=hyp(dx,dz),m=Math.min(d,(run&&S==='strike'?12:5)*dt),was={x:q.x,z:q.z};if(d>1e-4){q.x+=dx/d*m;q.z+=dz/d*m;if(!(run&&S==='strike')&&!this.H.stands(q.x,q.z,.28))this.H.keep(q,.3,was)}q.face+=cl(turn(a,q.face),-4*dt,4*dt);q.v=m/Math.max(dt,1e-4);
    const w=S==='sleep'||S==='home'||S==='die'?'idle':run&&S==='wind'?(f.st>.42?'rope_wind':'haul'):run&&S==='strike'?'rope_run':run&&S==='rest'?'rope_rest':q.act==='reel'&&q.t<.6?'reel':'haul';if(q.act!==w&&!(q.act==='flinch'&&q.t<.4))this.does(q,w,w==='rope_wind'?1.06:0);q.y=this.H.y(q.x,q.z)??q.y}return}
  this.loose_(dt,h)}
 // the sledge stands for good: two with a rope, and who is left over comes with his shoulder
 loose_(dt,h){const L=this.alive,W=FOREMAN,H=this.H,N=W.pair,O=W.alone,f=this.f,rnd=([a,b])=>a+(b-a)*H.rnd(),calm=f.dead||this.asleep||f.state==='home'||h.out;if(!this.loose){this.loose=true;this.tie=1.1;for(const q of L){q.mode='free';q.cool=1+q.i*.4;q.face0=q.face}}
  /* they find each other */if(!this.P&&(this.tie-=dt)<0&&!calm){const q=L.filter(q=>q.mode==='free');if(q.length>1){const [a,b]=q;this.P={a,b,C:[(a.x+b.x)/2,(a.z+b.z)/2],face:Math.atan2(h.x-(a.x+b.x)/2,h.z-(a.z+b.z)/2),v:0,st:'go',t:0,cool:1.6,s:1};const P=this.P;P.s=(a.x-b.x)*Math.cos(P.face)-(a.z-b.z)*Math.sin(P.face)>=0?1:-1;for(const q of[a,b]){q.mode='pair';this.does(q,'picks')}H.tell('tied',{x:P.C[0],z:P.C[1]})}}
  const go=(q,x,z,v)=>{const dx=x-q.x,dz=z-q.z,d=hyp(dx,dz),m=Math.min(d,v*dt),was={x:q.x,z:q.z};if(d>1e-4&&m>0){q.x+=dx/d*m;q.z+=dz/d*m;const b=this.beside(q.x,q.z,.4);if(b){q.x+=b[0]*.3;q.z+=b[1]*.3}H.keep(q,.35,was)}return d},P=this.P;
  if(P)this.pair(P,dt,h,go,calm);
  for(const q of L){q.y=H.y(q.x,q.z)??q.y;if(q.iced||q.mode==='pair'||q.mode==='run'||q.mode==='wind'&&P&&(P.a===q||P.b===q))continue;q.cool-=dt;
   if(q.mode==='down'){if(q.t>N.down+.95){q.mode='free'}else if(q.t>N.down&&q.act!=='up')this.does(q,'up'),q.t=N.down}
   else if(q.mode==='reels'){if(q.t>.55)q.mode='free'}
   else if(q.mode==='shoulder'){const t=q.t;if(t<O.wind-O.lock)q.face+=cl(turn(Math.atan2(h.x-q.x,h.z-q.z),q.face),-3*dt,3*dt);q.strip={x:q.sx,z:q.sz,face:q.face,half:O.half,r:.35,R:O.long,p:cl(t/O.wind)};if(t>=O.wind&&t<O.wind+O.out){if(q.act!=='shoulder')this.does(q,'shoulder'),q.t=t;go(q,q.sx+Math.sin(q.face)*(O.long-.6),q.sz+Math.cos(q.face)*(O.long-.6),14);if(!q.met&&!h.out&&inside({kind:'lane',x:q.sx,z:q.sz,face:q.face,half:O.half,r:.2,R:O.long},h.x,h.z)&&h.dodge<0){q.met=true;if(H.wound(Math.sin(q.face),Math.cos(q.face),{dmg:O.dmg,big:O.push,by:'shoulder'}))H.tell('hit',{by:'shoulder',dmg:O.dmg})}}
     else if(t>=O.wind+O.out){q.strip=null;if(q.act!=='shoulder_rest')this.does(q,'shoulder_rest'),q.t=t;if(t>O.wind+O.out+O.rest){q.mode='free';q.cool=rnd(O.every)}}}
   else{/* free */const d=hyp(h.x-q.x,h.z-q.z),to=Math.atan2(h.x-q.x,h.z-q.z);if(calm){this.word(q,'idle',0);continue}q.face+=cl(turn(to,q.face),-3*dt,3*dt);const one=!P||L.length<3,near=one?O.from-.3:4.6;/* beside the pair he waits his turn a little farther off */
    if(q.cool<0&&d<O.long+.1&&Math.abs(turn(to,q.face))<.3&&(!H.fits||H.fits(O.wind))){H.says?.(O.wind+O.out);q.mode='shoulder';q.sx=q.x;q.sz=q.z;q.met=false;this.does(q,'shoulder_wind');H.tell('shoulder',{q});continue}
    const want=q.cool<.8?O.from-.3:near;let v=0;if(d>want+.15){v=O.v;go(q,h.x,h.z,O.v)}this.word(q,v?'walk':'ready',v)}}}
 word(q,w,v){q.v=v;if(q.act!==w)this.does(q,w)}
 slot2(P,q){const e=(q===P.a?1:-1)*P.s*FOREMAN.pair.apart/2;return[P.C[0]+Math.cos(P.face)*e,P.C[1]-Math.sin(P.face)*e]}
 // the rope run of two, as the Haulers have it: they stand off, stamp together, and the strip between them breaks up exactly as wide and as long as they will run it
 pair(P,dt,h,go,calm){const N=FOREMAN.pair,H=this.H,both=[P.a,P.b];P.t+=dt;P.cool-=dt;if(both.some(q=>q.iced)){if(P.st!=='go'){P.st='go';P.t=0;P.cool=1;for(const q of both)q.mode='pair'}return}const late=()=>Math.max(...both.map(q=>{const s=this.slot2(P,q);return hyp(s[0]-q.x,s[1]-q.z)})),to=Math.atan2(h.x-P.C[0],h.z-P.C[1]);
  const hold=(v,w)=>{for(const q of both){const s=this.slot2(P,q);const d=go(q,s[0],s[1],v);q.face+=cl(turn(P.face,q.face),-5*dt,5*dt);if(w===null)this.word(q,d>.12?'haul':'ready2',d>.12?v:0)}};
  if(P.st==='go'){if(calm){hold(0,null);return}const x=P.C[0]-h.x,z=P.C[1]-h.z,d=hyp(x,z)||1,a=Math.atan2(x,z);let k=Math.abs(d-N.stands)<.9?d:N.stands,gx=h.x+Math.sin(a)*k,gz=h.z+Math.cos(a)*k;if(!H.stands(gx,gz,.5)||this.beside(gx,gz,2)){const b=a+(P.turn??=H.rnd()<.5?1:-1)*.5;gx=h.x+Math.sin(b)*k;gz=h.z+Math.cos(b)*k}const X=gx-P.C[0],Z=gz-P.C[1],D=hyp(X,Z),v=late()>1.3?.3:Math.min(N.v,D*2.5);P.C[0]+=X/(D||1)*Math.min(v*dt,D);P.C[1]+=Z/(D||1)*Math.min(v*dt,D);P.face+=cl(turn(to,P.face),-1.5*dt,1.5*dt);hold(N.v+1,null);
   if(P.cool<0&&d>4&&d<9&&late()<.5&&Math.abs(turn(to,P.face))<.35&&P.t>1.2&&both.every(q=>q.mode==='pair')&&(!H.fits||H.fits(N.wind))){const L=this.strip(P);if(L>=Math.min(4.5,d+.5)){H.says?.(N.wind+N.sec);P.st='wind';P.t=0;P.len=L;P.hit=false;for(const q of both){q.mode='wind';this.does(q,'rope_wind')}H.tell('pair',{s:'wind',x:P.C[0],z:P.C[1]})}}return}
  if(P.st==='wind'){if(P.t<N.wind-N.lock){P.face+=cl(turn(to,P.face),-1.3*dt,1.3*dt);P.len=this.strip(P)}P.strip={x:P.C[0],z:P.C[1],face:P.face,half:N.half,r:.25,R:Math.max(1,P.len),p:cl(P.t/N.wind)};hold(2.2,'');if(P.t>=N.wind){P.st='run';P.t=0;P.at=0;P.o=[...P.C];for(const q of both){q.mode='run';this.does(q,'rope_run')}}return}
  if(P.st==='run'){const s=Math.sin(P.face),c=Math.cos(P.face),was=P.at;P.at=Math.min(P.len,P.at+N.long/N.sec*1.06*(1-.7*Math.exp(-P.t/.06))*dt);P.C[0]=P.o[0]+s*P.at;P.C[1]=P.o[1]+c*P.at;const w=(h.x-P.o[0])*s+(h.z-P.o[1])*c,u=Math.abs((h.x-P.o[0])*c-(h.z-P.o[1])*s);if(!P.hit&&!h.out&&u<=N.half+PAD&&w>was-.25&&w<=P.at+PAD){if(h.dodge>=0){if(!P.through)H.tell('through',{by:'rope'});P.through=true}else if(!P.through){P.hit=true;if(H.wound(s,c,{dmg:N.dmg,big:N.push,by:'rope',as:'flung',guard:false}))H.tell('hit',{by:'rope',dmg:N.dmg})}}hold(14,'');if(P.at>=P.len-1e-3){P.st='rest';P.t=0;P.strip=null;P.through=false;for(const q of both){q.mode='pair';this.does(q,'rope_rest')}}return}
  P.strip=null;if(P.t>N.rest){P.st='go';P.t=0;P.cool=N.every[0]+(N.every[1]-N.every[0])*H.rnd()}}
 strip(P){const s=Math.sin(P.face),c=Math.cos(P.face),N=FOREMAN.pair;let L=N.long;for(const q of[P.a,P.b]){const o=this.slot2(P,q);for(let d=.3;d<=L;d+=.25){const x=o[0]+s*d,z=o[1]+c*d;if(!this.H.stands(x,z,.3)||this.beside(x,z,.35)){L=Math.max(0,d-.4);break}}}return L}
 // the rope between them is struck, or one of them is no more: who lives pitches forward over nothing
 cuts(all=true){const P=this.P;if(!P)return;this.P=null;this.tie=FOREMAN.pair.single;this.H.tell('cut',{x:P.C[0],z:P.C[1],all});for(const q of[P.a,P.b])if(q.lives){q.strip=null;if(all||P.st==='run'){q.mode='down';this.does(q,'fall_cut')}else{q.mode='free'}q.cool=1.4}}
 leaves(q){const P=this.P;if(P&&(P.a===q||P.b===q)){P.st='go';P.t=0;P.strip=null;P.cool=1.5;for(const o of[P.a,P.b])o.mode='pair'}else q.strip=null}
}
