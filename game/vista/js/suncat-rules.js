// The Sun Cat (id: suncat), its rules. Alone, asleep on a warm stone. Card: design/world/first-green/creatures.md, 18. The words of the table are explained in great-rules.js. No renderer in here: fight-suncat.js puts it into the fight.
//   IT IS WHERE HE IS NOT LOOKING. It goes round him at nine to eleven metres, and when he turns to it, it runs on into his back. Never longer than six seconds: then it leaps
//   LEAP: a lane with a spot at its end; it lands, slides, and lies open. TWO PAWS: one from each side. TURN AWAY: struck three times it is gone
//   NINE METRES A SECOND, BUT ONLY FOR THREE SECONDS: then it has to walk, and one sees it breathe
//   ITS BED: it lies on a flat stone (`bed`) that is solid to everybody else. It jumps down from it, and up again when it gives up
//
// ==== THE OWNER'S NUMBERS: everything that says how hard it is. Times, places and damage are the card's; where a line says `proposal` the card is silent and nobody has played it. Change them here and nowhere else ====
export const SUNCAT={
 hp:1200,
 half:.50,                 // below this share it leaps twice running
 looks:14,                 // so near you come before it lifts its head and coughs, once (proposal)
 wakes:8,                  // and so near before it comes down; or at a blow (proposal)
 wake:1.25,                // it gets up and leaps off its stone: so long before anything else (proposal)
 walk:2,run:9,lasts:3,     // metres a second, and how many seconds it can run
 rests:.6,                 // for each second it walks it can run so many again (proposal)
 circle:{r:[9,11],sec:6,least:1.6/* not before (proposal) */},
 turn:{left:5,right:5},    // radians a second (proposal)
 cool:[1.1,.8],            // seconds between two things it does, above and below `half` (proposal)
 greed:99,                 // a rest is a rest; but see `flees`
 flees:3,                  // struck so many times it turns away
 stays:.40,                // how often it comes in on foot for its paws when you are near, instead of running out again (proposal)
 takes:{open:1.5,body:1},
 bed:{h:.65,long:3.15,wide:2.2}, // its stone: how high, half as long as it lies, half as wide
 moves:{
  // wind: the whole tell   lock: how much of its end is fixed   out: the blow   rest: it is open
  leap:{from:6,to:10, wind:1.00,lock:.35,out:.50,rest:1.40,shape:'lane',len:9,nose:1.7,half:.9,dmg:30,push:2.2/* proposal */,end:{r:1.2/* the spot at its end (proposal) */},again:.90/* the tell of the second, below half (proposal) */,slides:1.1/* metres it slides on, lying (proposal) */},
  paw: {to:2.6,       wind:.80,lock:.28,out:.12,rest:0,  shape:'sector',r:.5,R:2.8,half:.7,sweep:1,wide:.5/* proposal */,dmg:16,push:.9/* proposal */},
  paw2:{              wind:.45,lock:.28,out:.12,rest:1.00,shape:'sector',r:.5,R:2.8,half:.7,sweep:1,wide:.5,dmg:16,push:1.1},// from the other side
  back:{              wind:.60,lock:0,  out:.40,rest:0,  shape:'none',far:6,dmg:0,push:0}}
};
// ================================================================================================================================================
import {Great,turn,cl} from './great-rules.js';
export const LENGTH=3;
const hyp=Math.hypot,BODY={r:.55,near:0,zones:{head:{ahead:1.45,side:0,r:.34,h:1.5}},bumps:[{ahead:.55,side:0,r:.40},{ahead:-.55,side:0,r:.40}]};
export class SunCat extends Great{
 constructor(H,size=1,home){void size;super(H,{...SUNCAT,...BODY,turn:{...SUNCAT.turn}},1,home)}
 // what stays when it gives up: its wounds
 reset(){const k=this.keep_;super.reset();if(k)this.f.hp=k.hp;this.on=true;this.f.y=this.low_(this.f.x,this.f.z)+SUNCAT.bed.h}
 clear(){super.clear();this.mood='circle';this.dir=1;this.circ=0;this.breath=SUNCAT.lasts;this.tired=false;this.hits=0;this.twice_=false;this.end=null;this.heard_=false;this.v=0;this.jump=null}
 low_(x,z){return this.H.y(x,z)??this.f.y}
 zones_(){const T=SUNCAT.takes,S=this.f.state,open=S==='rest'&&this.f.move==='leap'?T.open:T.body,h=this.lies?1:1.45;return[{id:'body',ahead:-.55,side:0,r:.52,h,takes:open},{id:'chest',ahead:.45,side:0,r:.52,h,takes:open},{id:'head',ahead:1.55,side:0,r:.42,h,takes:open}]}
 get lies(){const f=this.f;return f.state==='sleep'||f.state==='rest'&&f.move==='leap'}
 struck(){this.hits++;const S=this.f.state;if(this.hits>=SUNCAT.flees&&(S==='hunt'||S==='rest')){this.off();this.f.move='';this.begin('back')}}
 get still(){return this.f.state==='hunt'}
 // where its stone ends that way, metres from the middle of it
 rim(a){const o=a-this.home[2],b=SUNCAT.bed;return 1/hyp(Math.cos(o)/b.long,Math.sin(o)/b.wide)}
 // a place beside its stone, as near to that way as the ground allows
 beside(a,more){const [x,z]=this.home;for(const o of[0,.5,-.5,1,-1,1.6,-1.6,2.3,-2.3,3.1]){const r=this.rim(a+o)+more,X=x+Math.sin(a+o)*r,Z=z+Math.cos(a+o)*r;if(this.H.stands(X,Z,.45))return[X,Z]}return[x+Math.sin(a)*(this.rim(a)+more),z+Math.cos(a)*(this.rim(a)+more)]}
 // from here to there through the air
 flies(k,top){const j=this.jump,f=this.f;k=cl(k);f.x=j.x+(j.X-j.x)*k;f.z=j.z+(j.Z-j.z)*k;f.y=j.y+(j.Y-j.y)*k+top*4*k*(1-k)}
 rouse(w){const f=this.f;if(f.dead)return;if(!this.on){super.rouse(w);return}const h=this.H.hero(),a=Math.atan2(h.x-f.x,h.z-f.z),[X,Z]=this.beside(a,1.35);this.jump={x:f.x,z:f.z,y:f.y,X,Z,Y:this.low_(X,Z)};super.rouse(w)}
 step(dt){const f=this.f,S=f.state;
  if(S==='hunt'||S==='home')return this.goes(dt);
  if(S==='wake'){f.st+=dt;const j=this.jump,a=j?Math.atan2(j.X-j.x,j.Z-j.z):f.face,o=turn(a,f.face),w=9*dt;f.face+=Math.abs(o)<w?o:Math.sign(o)*w;if(j){const k=(f.st/SUNCAT.wake-.36)/.46;this.flies(k,.45);if(k>=1&&this.on){this.on=false;this.H.tell('lands_',{x:f.x,z:f.z})}}if(f.st>=SUNCAT.wake){this.on=false;this.jump=null;this.go('hunt');f.cool=.3;this.circ=0;this.turns()}this.homing=false;return}
  if(S==='climb'){f.st+=dt;const j=this.jump,k=(f.st-.22)/.5;this.flies(k,.35);const o=turn(k<.6?Math.atan2(j.X-j.x,j.Z-j.z):this.home[2],f.face);f.face+=o*Math.min(1,dt*7);if(k>=1){this.on=true;if(Math.abs(o)<.12||f.st>2.2)this.arrived=true}this.homing=false;return}
  const was=S==='rest'&&f.move==='leap'?f.st:-1;super.step(dt);
  /* it slides on, lying */if(was>=0&&was<.45&&f.state==='rest'){const q={x:f.x,z:f.z},m=SUNCAT.moves.leap.slides*dt/.45*2*(1-was/.45);f.x+=Math.sin(f.face)*m;f.z+=Math.cos(f.face)*m;this.H.keep(f,f.r*.8,q)}
  if(this.on&&!f.dead)f.y=this.low_(f.x,f.z)+SUNCAT.bed.h;else if(f.dead&&this.on)f.y=this.low_(this.home[0],this.home[1])+SUNCAT.bed.h;
  if(S==='sleep'){const h=this.H.hero(),d=this.see(h).d;this.up=!h.out&&d<SUNCAT.looks;if(this.up&&!this.heard_){this.heard_=true;this.H.tell('coughs',{})}else if(d>SUNCAT.looks+4)this.heard_=false}}
 // which way round: into his back
 turns(){const h=this.H.hero(),f=this.f,b=turn(Math.atan2(f.x-h.x,f.z-h.z),this.looks?.()??0);this.dir=b>=0?1:-1}
 /* ---- on its feet: it always goes where its nose points ---- */
 goes(dt){const f=this.f,H=this.H,C=SUNCAT,h=H.hero(),s=this.see(h),was={x:f.x,z:f.z};f.st+=dt;f.cool=Math.max(0,f.cool-dt);f.firm=Math.max(0,f.firm-dt);this.mire=Math.max(0,this.mire-dt);this.spreads(dt,h);
  let want=null,v=C.walk;const th=Math.atan2(f.x-h.x,f.z-h.z),b=turn(th,this.looks?.()??th);this.back_=Math.abs(b);
  if(f.state==='home'){if(!this.homing){this.go('hunt');f.cool=.5}else{const [x,z]=this.home,a=Math.atan2(f.x-x,f.z-z),[X,Z]=this.beside(a,1.0),d=hyp(X-f.x,Z-f.z);want=Math.atan2(X-f.x,Z-f.z);v=Math.min(2.6,.8+d*2);if(d<.45){this.jump={x:f.x,z:f.z,y:f.y,X:x,Z:z,Y:this.low_(x,z)+C.bed.h};this.homing=false;f.vx=f.vz=0;this.go('climb');return}if(f.st>1.2){/* something in its way: round it */const q=H.route(f.x,f.z,X,Z);if(q)want=Math.atan2(q[0]-f.x,q[1]-f.z)}}}
  else if(this.homing){this.go('home')}
  else if(!h.out&&this.mire<=0){if(this.hits>=C.flees&&this.begin('back')!==false)return;const M=C.moves;
   if(this.mood==='close'){want=s.to;v=s.d>3.4?5.5:2.6;if(s.d<=M.paw.to-.25&&Math.abs(s.off)<.6&&f.cool<=0&&this.begin('paw')!==false)return;if(f.st>3.2){this.mood='away';f.st=0}}
   else if(this.mood==='away'){want=th+this.dir*.5;v=C.run;if(s.d>C.circle.r[0]-.6||f.st>2.2){this.mood='circle';this.circ=0;this.turns()}}
   else{this.circ+=dt;const mid=(C.circle.r[0]+C.circle.r[1])/2,in_=cl((s.d-mid)/2.4,-1,1);want=th+this.dir*(Math.PI/2+in_*.95);/* seen, it runs on into his back; there it goes slowly */const seen=this.back_<1.5;v=seen?C.run:this.back_>2.5?1.5:C.walk*1.25;if(s.d>C.circle.r[1]+3)v=C.run;if(this.back_>2.9&&b*this.dir>0){/* it does not come out on the other side */v=.9}
    if(s.d<4.6&&f.cool<=0){this.mood=H.rnd()<C.stays?'close':'away';f.st=0}
    else if(f.cool<=0&&s.d>=M.leap.from&&s.d<=M.leap.to+.5&&(this.circ>C.circle.least&&this.back_>1.9||this.circ>C.circle.sec-.8)&&this.clear_(s.to,s.d)){if(this.begin('leap')!==false)return}
    if(this.circ>C.circle.sec+2.5){this.circ=C.circle.least;this.dir*=-1}}}
  /* three seconds of it, then it has to walk */if(v>4.5){if(this.tired)v=C.walk}if(this.v>4.5){this.breath-=dt;if(this.breath<=0)this.tired=true}else{this.breath=Math.min(C.lasts,this.breath+dt*C.rests);if(this.breath>C.lasts*.6)this.tired=false}
  if(want!==null){/* round what stands there */for(const o of[0,.45,-.45,.9,-.9,1.4,-1.4,2.1,-2.1]){const a=want+o*this.dir*-1;if(H.stands(f.x+Math.sin(a)*1.5,f.z+Math.cos(a)*1.5,.4)&&H.stands(f.x+Math.sin(a)*2.9,f.z+Math.cos(a)*2.9,.4)){want=a;break}}
   const o=turn(want,f.face),L=this.v>4.5?3.4:C.turn.left,w=cl(o*6,-L,L),m=18*dt;this.w+=cl(w-this.w,-m,m);const g=this.w*dt;f.face+=Math.abs(g)>Math.abs(o)&&g*o>0?o:g;v*=Math.max(.22,Math.cos(o*.8))}else{v=0;this.w=0}
  this.v+=cl(v-this.v,-16*dt,13*dt);f.vx=Math.sin(f.face)*this.v;f.vz=Math.cos(f.face)*this.v;f.x+=f.vx*dt;f.z+=f.vz*dt;H.keep(f,f.r*.8,was);const real=hyp(f.x-was.x,f.z-was.z)/Math.max(dt,1e-4);if(real<this.v*.4){this.stuck=(this.stuck||0)+dt;if(this.stuck>.5){this.stuck=0;this.dir*=-1}}else this.stuck=0;f.y+=(this.low_(f.x,f.z)-f.y)*Math.min(1,dt*12);this.homing=false}
 // may it leap that way: nothing stands between
 clear_(a,d){const f=this.f;for(let m=1;m<Math.min(d,8);m+=.7)if(!this.H.stands(f.x+Math.sin(a)*m,f.z+Math.cos(a)*m,.35))return false;return true}
 began(n,o){this.v=0;this.f.vx=this.f.vz=0;this.end=null;if(n==='leap'&&!o.linked)this.twice_=false;if(n==='paw2')this.side=-(o.was||1);if(n==='back')this.hits=0}
 faces(A,s){return A.shape==='none'?s.to:s.to}
 shape(A,h,s,locked){const q=super.shape(A,h,s,locked);if(A.shape==='lane'){let R=A.len;for(let m=1;m<=A.len;m+=.4)if(!this.H.stands(q.x+Math.sin(q.face)*m,q.z+Math.cos(q.face)*m,.35)){R=Math.max(2,m);break}q.R=R;const e=R-.9;this.end={kind:'spot',x:q.x+Math.sin(q.face)*e,z:q.z+Math.cos(q.face)*e,face:0,r:0,R:A.end.r,p:0,move:'leap'}}return q}
 blow(dt,h){const A=this.A,f=this.f;if(f.move!=='back')return super.blow(dt,h);/* away from him, six metres, his blade meets air */const was={x:f.x,z:f.z},k=cl(f.st/A.out),m=A.far/A.out*dt;if(k<1&&this.H.stands(f.x-Math.sin(f.face)*1.6,f.z-Math.cos(f.face)*1.6,.35)){f.x-=Math.sin(f.face)*m;f.z-=Math.cos(f.face)*m;this.H.keep(f,f.r*.8,was)}}
 ends(h){const n=this.f.move;if(n==='leap'&&this.end){this.meets(h,{...this.end});this.H.tell('lands_',{x:this.f.x,z:this.f.z,hard:true})}super.ends(h)}
 follows(){const n=this.f.move,f=this.f;if(n==='paw')return{n:'paw2',was:this.side};if(n==='leap'&&this.low&&!this.twice_){this.twice_=true;return{n:'leap',wind:SUNCAT.moves.leap.again}}return null}
 clears(n,o){return n==='paw2'||n==='back'||!!o?.linked||super.clears(n,o)}
 // the second paw belongs to the first: the clock is told of both at once
 window(n,o){const w=super.window(n,o),M=SUNCAT.moves;return n==='paw'?[w[0],w[1]+M.paw2.wind+M.paw2.out]:w}
 over(m){const n=this.f.move;super.over(m);this.circ=0;this.turns();const d=this.see().d;this.mood=n==='back'?'circle':d<5&&this.H.rnd()<SUNCAT.stays?'close':'away'}
}
