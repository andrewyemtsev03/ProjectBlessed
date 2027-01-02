// The Plated One (id: plated), its rules. An elite, alone, on wet ground. Card: design/world/first-green/creatures.md, 20. The words of the table are explained in great-rules.js. No renderer in here: fight-plated.js puts it into the fight.
//   EIGHT METRES THAT FOLLOW THEIR HEAD: where its head went, every ring of it goes after, so its body is a wall that is always moving. `f` is its head
//   THE RING: it runs round him and draws tight. Between head and tail there is a gap, and where the gap will be stands on the ground from the first moment. Then it lies coiled and open
//   PLATES: whoever stands along its side sees them lift there: pale skin for as long as the warning lasts    HEAD DOWN: the front rises and comes down on him
//   ITS PLATES ARE ITS HEALTH: at two thirds and at one third a row of them breaks off for good, where he has struck it most
//
// ==== THE OWNER'S NUMBERS: everything that says how hard it is. Times, places and damage are the card's; where a line says `proposal` the card is silent and nobody has played it. Change them here and nowhere else ====
export const PLATED={
 hp:1600,
 half:1/3,                 // below this share it makes the ring twice, the second the other way round
 wakes:7,                  // so near you come before it uncoils; or at a blow (proposal)
 wake:1.5,                 // so long before anything else (proposal)
 walk:4,                   // metres a second
 circles:10.5,             // and while it runs round him for the ring (proposal)
 turn:{left:3.2,right:3.2},// radians a second (proposal)
 cool:[1.2,.8],            // seconds between two things it does, above and below `half` (proposal)
 greed:99,
 takes:{plates:.4,skin:1.4,head:1.4,open:1.4/* all of it while it lies coiled after the ring (proposal) */},
 breaks:1.3,               // so long it writhes when a row breaks off (proposal)
 moves:{
  // wind: the whole tell   lock: how much of its end is fixed   out: the blow   rest: it is open
  ring: {to:7,        wind:2.00,lock:.50,out:1.20,rest:1.80,shape:'sector',r:2.5,R:4.0,half:3,gap:1.2/* metres between head and tail when it is shut */,dmg:26,push:2.2/* proposal */,again:1.50/* the tell of the second, below a third (proposal) */},
  plates:{to:2.0,     wind:.80,lock:.80,out:.16,rest:.90, shape:'sector',r:.3,R:2.2,half:.95/* proposal */,dmg:14,push:1.1/* proposal */},
  head: {from:2,to:4, wind:1.10,lock:.40,out:.16,rest:1.40,shape:'spot',r:.7,dmg:24,push:1.6/* proposal */}}
};
// ================================================================================================================================================
import {Great,turn,cl,PAD} from './great-rules.js';
export const LENGTH=8,N=40,D=.2,TAU=Math.PI*2;
/* how thick it is there, and how high its middle line lies: the same row stands in tools/vista/world-foes/plated/make.py */const row=(a,i)=>{for(let k=1;k<a.length;k++)if(i<=a[k][0]){const p=a[k-1],q=a[k];return p[1]+(q[1]-p[1])*(i-p[0])/(q[0]-p[0])}return a.at(-1)[1]};
export const THICK=i=>row([[0,.80],[1,.88],[4,1],[30,1],[36,.80],[39,.50]],i),HIGH=i=>row([[0,.47],[4,.52],[30,.52],[36,.43],[39,.33]],i);
/* the three rows that can break off: first and last ring */export const ROWS=[[2,13],[14,26],[27,38]];
const hyp=Math.hypot,ss=x=>{x=cl(x);return x*x*(3-2*x)},mix=(a,b,k)=>a+(b-a)*k,SPAN=(N-1)*D,SHUT=(SPAN+.34+PLATED.moves.ring.gap)/TAU,WIDE=3.3/* how far from him it runs, metres */,FRONT=17/* so many rings rise with the head */,BODY={r:.5,near:0,zones:{head:{ahead:.1,side:0,r:.42,h:1}},bumps:[]};
export class Plated extends Great{
 constructor(H,size=1,home){void size;super(H,{...PLATED,...BODY,turn:{...PLATED.turn}},1,home)}
 // what stays when it gives up: its wounds, its broken rows, and where it lies
 reset(){const k=this.keep_;super.reset();this.lost=k?.lost||[];this.worn=k?.worn||[0,0,0];if(k){this.f.hp=k.hp;if(k.T)this.T_=k.T}if(!k?.T)this.curl();this.lay(0)}
 clear(){super.clear();this.v=0;this.wv=0;this.dir=1;this.gone=0;this.lift=0;this.fall_=0;this.C=null;this.coil=null;this.arc=0;this.long=0;this.round=0;this.curls=null;this.stuck=0;this.soft_=0}
 // asleep: a flat coil, its head in the middle of it
 curl(){const [x,z,a]=this.home,T=[];for(let o=0,l=0;l<SPAN+.6;o+=.06){const r=.34+.135*o;T.push([x+Math.sin(a+o)*r,z+Math.cos(a+o)*r]);l+=r*.06+.006}this.T_=T;this.f.x=T[0][0];this.f.z=T[0][1];this.f.face=a-Math.PI/2}
 /* ---- where every ring is: P [x,z] on the ground, U how high over it. Behind the head along the way it came; drawn together in a circle; its front raised ---- */
 lay(dt){const T=this.T_,f=this.f,P=this.P??=Array.from({length:N},()=>[0,0]),U=this.U??=new Array(N).fill(0);let k=0,l=0,a=[f.x,f.z],b=T[0];/* ring 0 lies a hand behind the head */let want=.24;for(let i=0;i<N;i++){for(;;){const d=hyp(b[0]-a[0],b[1]-a[1]);if(l+d>=want||k>=T.length-1){const q=d>1e-6?Math.min(1.5,(want-l)/d):0;P[i][0]=a[0]+(b[0]-a[0])*q;P[i][1]=a[1]+(b[1]-a[1])*q;break}l+=d;a=b;b=T[++k]}want+=D}
  const q=this.coil;if(q){const e=ss(q.in);for(let i=0;i<N;i++){const o=q.head-q.w*(i*D+.24)/q.r,X=q.x+Math.sin(o)*q.r,Z=q.z+Math.cos(o)*q.r;P[i][0]+=(X-P[i][0])*e;P[i][1]+=(Z-P[i][1])*e}}
  /* the front stands up: each ring steeper than the one behind it, then over; coming down it unrolls */U.fill(0);this.hx=f.x;this.hz=f.z;this.hu=0;this.hp=0;const L=this.lift;if(L>.001){const B=P[FRONT],c=hyp(P[FRONT-3][0]-B[0],P[FRONT-3][1]-B[1])||1,toX=mix((P[FRONT-3][0]-B[0])/c,Math.sin(Math.atan2(f.x-B[0],f.z-B[1])),.7),toZ=mix((P[FRONT-3][1]-B[1])/c,Math.cos(Math.atan2(f.x-B[0],f.z-B[1])),.7),n=hyp(toX,toZ)||1;let x=B[0],z=B[1],u=0;const fa=this.fall_;for(let i=FRONT-1;i>=-1;i--){const t=(FRONT-i)/(FRONT+1),up=(t<.58?1.45*ss(t/.27):mix(1.45,-.50,ss((t-.58)/.36))),p=mix(up,t<.35?.55*Math.sin(t/.35*Math.PI)*(1-fa):-.9*Math.sin((t-.35)/.65*Math.PI)*(1-fa)*.9,fa)*L;u+=Math.sin(p)*D*1.02;const h=Math.cos(p)*D;x+=toX/n*h;z+=toZ/n*h;const e=1-(1-fa*fa*fa)*ss(L/.35);if(i<0){this.hx=mix(x,f.x,e);this.hz=mix(z,f.z,e);this.hu=Math.max(0,u)*(1-e);this.hp=p*(1-e)}else{P[i][0]=mix(x,P[i][0],e);P[i][1]=mix(z,P[i][1],e);U[i]=Math.max(0,u)*(1-e)}}}
  void dt}
 // its head goes on: what it leaves behind is the way for the rest
 goesTo(x,z){const f=this.f,T=this.T_,d=hyp(x-f.x,z-f.z);f.x=x;f.z=z;this.gone+=d;if(!T.length||hyp(T[0][0]-x,T[0][1]-z)>.07)T.unshift([x,z]);if(T.length>220)T.length=190}
 // out of the circle: as it lies, so is its way
 loosen(){const f=this.f;this.T_=this.P.map(p=>[p[0],p[1]]);f.x=this.hx;f.z=this.hz;this.coil=null}
 step(dt){const f=this.f,S=f.state;
  if(S==='hunt'||S==='home')this.goes(dt);
  else{if(S==='wake'){const k=f.st/PLATED.wake;this.lift=.55*ss(k*2.2)*ss((1-k)*2.6+.15);}
   else if(S==='wind'){if(f.move==='ring')this.rounds(dt);else if(f.move==='head')this.rises(dt)}
   
   super.step(dt);if(f.state==='hunt'&&S!=='hunt'&&this.coil)this.loosen();if(['stagger','seized','die'].includes(f.state)&&S!==f.state&&this.coil)this.loosen()}
  /* its front sinks again when nothing holds it up */if(this.lift>0&&!(f.state==='wake'||f.state==='wind'&&f.move==='head'||f.state==='strike')){this.lift=this.fall_>.9?0:Math.max(0,this.lift-dt*4);if(!this.lift)this.fall_=0}
  this.lay(dt);if(f.state!=='sleep')f.y+=((this.H.y(f.x,f.z)??f.y)-f.y)*Math.min(1,dt*12)}
 // which ring is nearest to him, how far it is, and on which side of it he stands (+ its left)
 flank(h=this.H.hero(),from=5){let j=from,m=99;for(let i=from;i<N-2;i++){const d=hyp(h.x-this.P[i][0],h.z-this.P[i][1]);if(d<m){m=d;j=i}}const a=this.P[Math.max(0,j-1)],b=this.P[j+1],l=hyp(a[0]-b[0],a[1]-b[1])||1,tx=(a[0]-b[0])/l,tz=(a[1]-b[1])/l,side=(h.x-this.P[j][0])*tz-(h.z-this.P[j][1])*tx>=0?1:-1;return{j,d:m,side,face:Math.atan2(tz*side,-tx*side)}}
 /* ---- on its feet: always laying a curve, never straight for more than six metres ---- */
 goes(dt){const f=this.f,H=this.H,h=H.hero(),s=this.see(h),was={x:f.x,z:f.z};f.st+=dt;f.cool=Math.max(0,f.cool-dt);f.firm=Math.max(0,f.firm-dt);this.mire=Math.max(0,this.mire-dt);this.wv+=dt;this.long+=dt;let want=null,v=PLATED.walk;
  if(f.state==='home'){if(!this.homing){this.curls=null;this.go('hunt');f.cool=.5}else{const [x,z]=this.home,d=hyp(x-f.x,z-f.z);v=3;if(!this.curls&&d<1.5)this.curls={a:Math.atan2(f.x-x,f.z-z),o:0};const q=this.curls;if(q){/* round and round, until its head lies in the middle */const r=Math.max(.34,1.45-.135*q.o);q.o+=dt*v/Math.max(.45,r);const a=q.a+q.o;this.goesTo(mix(f.x,x+Math.sin(a)*r,Math.min(1,dt*9)),mix(f.z,z+Math.cos(a)*r,Math.min(1,dt*9)));f.face=a+Math.PI/2;f.vx=f.vz=0;if(q.o>8.3){this.curls=null;this.arrived=true}this.homing=false;return}const w=H.route(f.x,f.z,x,z)||[x,z];want=Math.atan2(w[0]-f.x,w[1]-f.z)+Math.sin(this.wv*1.7)*.35}}
  else if(this.homing)this.go('home');
  else if(!h.out&&this.mire<=0){const M=PLATED.moves,q=this.flank(h);if(f.cool<=0){
    if(q.d<M.plates.to+.35&&s.d>1.2&&this.may('plates')&&this.begin('plates',{side:q.side})!==false)return;
    const ring=s.d<=M.ring.to&&this.may('ring')&&this.free(h),head=s.d>=M.head.from&&s.d<=M.head.to&&Math.abs(s.off)<.75&&this.may('head');if(ring&&(this.long>7||this.last!=='ring'&&this.long>1.2&&H.rnd()<dt*1.1)&&this.begin('ring')!==false)return;if(head&&this.begin('head')!==false)return}
   /* toward him in waves; close by it goes past him, and its side comes by */if(Math.sin(this.wv*1.15)*this.dir<-.97)this.dir*=-1;want=s.to+(s.d<2.6?this.dir*1.35:Math.sin(this.wv*1.9)*.75+(s.d<5&&f.cool>.4?this.dir*.9:0))}
  if(want!==null){for(const o of[0,.45,-.45,.9,-.9,1.4,-1.4,2.1,-2.1]){const a=want+o*this.dir;if(H.stands(f.x+Math.sin(a)*1.1,f.z+Math.cos(a)*1.1,.4)&&H.stands(f.x+Math.sin(a)*2.1,f.z+Math.cos(a)*2.1,.4)){want=a;break}}const o=turn(want,f.face),L=PLATED.turn.left,w=cl(o*5,-L,L),m=14*dt;this.w+=cl(w-this.w,-m,m);f.face+=this.w*dt;v*=Math.max(.45,Math.cos(o*.6))}else{v=0;this.w=0}
  this.v+=cl(v-this.v,-9*dt,7*dt);f.vx=Math.sin(f.face)*this.v;f.vz=Math.cos(f.face)*this.v;const q={x:f.x+f.vx*dt,z:f.z+f.vz*dt};H.keep(q,f.r*.8,was);const real=hyp(q.x-was.x,q.z-was.z)/Math.max(dt,1e-4);this.goesTo(q.x,q.z);if(real<this.v*.4){if((this.stuck+=dt)>.4){this.stuck=0;this.dir*=-1}}else this.stuck=0;this.homing=false}
 // is there room to run round him
 free(h){for(let i=0;i<10;i++){const a=i/10*TAU;if(!this.H.stands(h.x+Math.sin(a)*(WIDE+.3),h.z+Math.cos(a)*(WIDE+.3),.35))return false}return true}
 began(n,o){const f=this.f,h=this.H.hero();this.v=0;f.vx=f.vz=0;this.fall_=0;
  if(n==='ring'){if(this.coil)this.loosen();if(!o.linked)this.round=0;/* which way round: as it is going already. The second time the other way */const a=Math.atan2(f.x-h.x,f.z-h.z);this.w_=o.way??(turn(f.face,a)>=0?1:-1);this.long=0;const d=Math.max(1.6,hyp(f.x-h.x,f.z-h.z));/* how far round it comes in that time, and so where its tail will lie and the gap will be: known from the first moment, and it stays there */const turns=PLATED.circles*(this.T-.25)/Math.max(WIDE,(d+WIDE)/2);this.C={x:h.x,z:h.z,a,d,turns};const end=a+this.w_*turns;this.tail=end-this.w_*(SPAN+.24)/WIDE;this.g=this.tail-this.w_*(TAU-(SPAN+.34)/SHUT)/2}
  if(n==='plates'){const q=this.flank(h);this.ring_=q.j;this.side=q.side;this.out_=q.face;this.soft_=1}
  if(n==='head'){this.spot=[h.x,h.z];this.from_=[f.x,f.z]}}
 // round him: its head runs after a place on the circle that runs ahead of it
 rounds(dt){const f=this.f,h=this.H.hero(),C=this.C,k=cl((f.st+dt)/this.T);if(f.st<this.T-this.A.lock){C.x+=(h.x-C.x)*Math.min(1,dt*6);C.z+=(h.z-C.z)*Math.min(1,dt*6)}const a=C.a+this.w_*C.turns*Math.min(1,k*1.04),r=mix(C.d,WIDE,ss(k*2.6)),X=C.x+Math.sin(a+this.w_*.18)*r,Z=C.z+Math.cos(a+this.w_*.18)*r,to=Math.atan2(X-f.x,Z-f.z),o=turn(to,f.face),m=8.5*dt;f.face+=cl(o,-m,m);const d=hyp(X-f.x,Z-f.z),v=Math.min(PLATED.circles*1.25,d*9)*Math.max(.35,Math.cos(o)),q={x:f.x+Math.sin(f.face)*v*dt,z:f.z+Math.cos(f.face)*v*dt},was={x:f.x,z:f.z};this.H.keep(q,.3,was);this.goesTo(q.x,q.z)}
 // the front goes up while the rest walks on under it: when it comes down, its head lies where the ground says
 rises(dt){const f=this.f,k=f.st/this.T;this.lift=Math.max(this.lift,ss(k*1.7));const [X,Z]=this.spot,d=hyp(X-f.x,Z-f.z),left=Math.max(.05,this.T-.25-f.st),m=Math.min(d,Math.max(d/left,0)*dt,7*dt);if(d>.02){const a=Math.atan2(X-f.x,Z-f.z);f.face+=cl(turn(a,f.face),-6*dt,6*dt);this.goesTo(f.x+(X-f.x)/d*m,f.z+(Z-f.z)/d*m)}}
 aims(A,h){if(A===PLATED.moves.head||this.f.move==='head'){const q=this.from_,a=Math.atan2(h.x-q[0],h.z-q[1]),d=cl(hyp(h.x-q[0],h.z-q[1]),1.2,4.4);this.spot=[q[0]+Math.sin(a)*d,q[1]+Math.cos(a)*d]}}
 faces(){return null}
 shape(A,h,s,locked){const n=this.f.move,f=this.f;if(n==='ring'){const e=this.coil?cl(f.st/A.out):0,half=Math.PI-(TAU-(SPAN+.34)/SHUT)/2;return{kind:'sector',x:this.C.x,z:this.C.z,face:this.g+Math.PI,a:-half,b:half,r:mix(A.r,0,ss(e)),R:mix(A.R,SHUT+.5,ss(e)),p:0,locked,move:n,lead:0}}
  if(n==='plates'){const q=this.P[this.ring_];return{kind:'sector',x:q[0],z:q[1],face:this.out_,a:-A.half,b:A.half,r:A.r,R:A.R,p:0,locked,move:n,lead:0}}return super.shape(A,h,s,locked)}
 strikes(h){super.strikes(h);const f=this.f;if(f.move==='ring'){const C=this.C,a=Math.atan2(f.x-C.x,f.z-C.z);this.coil={x:C.x,z:C.z,w:this.w_,r:Math.max(2.2,hyp(f.x-C.x,f.z-C.z)),r0:Math.max(2.2,hyp(f.x-C.x,f.z-C.z)),head:a,in:0};const q=this.coil;/* its tail as near to where it was said to be as one sees no jerk */this.t0=a-q.w*(SPAN+.24)/q.r}}
 blow(dt,h,s){const A=this.A,f=this.f;if(f.move==='head'){this.fall_=cl(f.st/A.out)**2;this.lift=1;return super.blow(dt,h,s)}
  if(f.move==='plates')return this.meets(h,this.hit);
  /* it draws tight: its tail stays, its head comes round to it */const q=this.coil,k=cl(f.st/A.out),e=ss(k);q.in=cl(f.st/.35);q.r=mix(q.r0,SHUT,e);const t=this.t0+turn(this.tail,this.t0)*ss(k*1.5);q.head=t+q.w*(SPAN+.24)/q.r;f.x=q.x+Math.sin(q.head)*q.r;f.z=q.z+Math.cos(q.head)*q.r;f.face=q.head+q.w*Math.PI/2;this.gone+=dt*7*(1-k*.6);this.hit=this.shape(A,h,s,true);this.hit.p=1;this.lay(0);/* only its body hurts, where it is: whoever stands on marked ground it has not reached is not touched */let m=99;for(const p of this.P)m=Math.min(m,hyp(h.x-p[0],h.z-p[1]));if(m<.40+PAD)this.grips_(h)}
 // it has him. It throws him out through the gap, so that nobody is held
 grips_(h){if(this.touched||h.out)return;if(h.dodge>=0){if(!this.passed)this.H.tell('through',{by:'ring'});this.passed=true;return}this.touched=true;const A=this.A;if(this.H.wound(Math.sin(this.g),Math.cos(this.g),{dmg:A.dmg,big:A.push,by:'ring',guard:false,as:'flung'}))this.H.tell('hit',{by:'ring',dmg:A.dmg})}
 ends(h){const n=this.f.move,q=this.coil;if(n==='ring'&&q){/* who is still inside when it is shut */const d=hyp(h.x-q.x,h.z-q.z),o=Math.abs(turn(Math.atan2(h.x-q.x,h.z-q.z),this.g));if(d<SHUT-.3&&!(o<.42&&d>.5))this.grips_(h);this.H.tell('shuts',{x:q.x,z:q.z})}if(n==='head'){this.lift=0;this.fall_=0}if(n==='plates')this.H.tell('claps',{i:this.ring_});super.ends(h)}
 follows(){if(this.f.move==='ring'&&this.low&&!this.round){this.round=1;return{n:'ring',way:-this.w_,wind:PLATED.moves.ring.again}}return null}
 clears(n,o){return!!o?.linked||super.clears(n,o)}
 over(m){super.over(m);this.soft_=0;this.stuck=0}
 /* ---- being hit ---- */
 get open_(){const f=this.f;return f.state==='rest'&&f.move==='ring'}
 pale(i){return this.lost.some(k=>i>=ROWS[k][0]&&i<=ROWS[k][1])}
 zones_(){const T=PLATED.takes,f=this.f,Z=[],wd=f.move==='plates'&&f.state==='wind';if(f.state!=='sleep'||true)Z.push({id:'head',x:this.hx,z:this.hz,r:.40,h:this.hu>.9?.01:1.0,takes:T.head,open:true});for(let i=3;i<N-1;i+=4){if(this.U[i]>.9)continue;const p=this.P[i],bare=this.pale(i),skin=wd&&Math.abs(i-this.ring_)<=5;Z.push({id:i===15?'body':'r'+i,x:p[0],z:p[1],r:.46,h:1,takes:this.open_?T.open:bare||skin?T.skin:T.plates,open:this.open_||bare||skin})}return Z.filter(q=>q.h>.1)}
 bumps(){const B=[],S=this.f.state;if(S==='sleep')return[[this.home[0],this.home[1],1.5]];for(let i=1;i<N-1;i+=2)if(this.U[i]<.9)B.push([this.P[i][0],this.P[i][1],.30*THICK(i)]);/* thrown out, he is not stopped by it */return this.f.state==='rest'&&this.f.move==='ring'&&this.f.st<.7?[]:B}
 // part: where he struck it, as its zones are called
 wears(id,dmg){const i=id==='head'?0:id==='body'||id==='enemy'?15:+id.slice(1),k=ROWS.findIndex(r=>i<=r[1]);this.worn[k<0?2:k]+=dmg}
 hurt(dmg,o){const f=this.f;super.hurt(dmg,o);if(f.dead)return;const due=f.hp<=PLATED.hp/3?2:f.hp<=PLATED.hp*2/3?1:0;while(this.lost.length<due){const k=[0,1,2].filter(k=>!this.lost.includes(k)).sort((a,b)=>this.worn[b]-this.worn[a])[0];this.lost.push(k);this.H.tell('breaks',{row:k});if(f.state!=='strike'&&!this.coil){this.falls('stagger',PLATED.breaks)}}}
 get still(){return this.f.state==='hunt'}
}
