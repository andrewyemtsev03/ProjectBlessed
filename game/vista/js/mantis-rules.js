// The Green Mantis (id: mantis), her rules. Alone at the edge of a wall of reeds, and one of them until somebody is five metres away. Card: design/world/first-green/creatures.md, 19. The words of the table are explained in great-rules.js. No renderer in here: fight-mantis.js puts her into the fight.
//   SHE SWAYS LIKE THE REEDS, AND THAT SHE STOPS IS THE WARNING. Her two feelers are plumes as theirs are: when all others still sway and hers stand, a cut comes
//   TWO CUTS LIKE SCISSORS: two lanes that cross before her. Away from them, or forward under her, between her legs. Then she stands there, both arms out, open
//   UNDER HER it is quiet for two seconds. Then a leg goes up
//   AT HALF SHE LOSES AN ARM. From then on single cuts, and sooner
//
// ==== THE OWNER'S NUMBERS: everything that says how hard she is. Times, places and damage are the card's; where a line says `proposal` the card is silent and nobody has played it. Change them here and nowhere else ====
export const MANTIS={
 hp:1100,
 half:.50,                 // below this share she has one arm
 wakes:5,                  // so near you come before she begins
 wake:1.1,                 // she unfolds: so long before anything else (proposal)
 walk:1,                   // metres a second
 near:3.2,                 // so close she comes (proposal)
 turn:{left:.95,right:.95},// radians a second; her head is always there first (proposal)
 under:{turn:.25/* how fast she turns while you are under her (proposal) */,r:1.35/* metres from her middle that count as under her (proposal) */,sec:2},
 cool:[1.0,.6],            // seconds between two things she does, with two arms and with one (proposal)
 greed:99,                 // a rest is a rest: no number of blows ends it
 reels:1.6,                // seconds she reels when the arm falls (proposal)
 takes:{legs:.7,belly:1.3,body:1,arms:1/* stretched out after a cut, and her head above them (proposal) */},
 moves:{
  // wind: the whole tell   lock: how much of its end is fixed   out: the blow   rest: she is open
  cut:{to:4.2, wind:.90,lock:.32,out:.10,rest:0,   shape:'lane',len:4.4,half:.5,dmg:26,push:1.1/* proposal */},
  cut2:{       wind:.60,lock:.60,out:.10,rest:1.90,shape:'lane',len:4.4,half:.5,dmg:26,push:1.1},  // the other arm; who was met by the first is not met again
  single:{to:4.2,wind:.80,lock:.30,out:.10,rest:1.30,shape:'lane',len:4.4,half:.5,dmg:26,push:1.1},// with one arm (proposal: the card says "single cuts, faster")
  leaf:{from:4,to:8,wind:1.20,lock:.42,out:.40,rest:1.30,shape:'spot',r:.9,dmg:28,push:1.3/* proposal */,leap:5/* metres her body moves at most */},
  kick:{       wind:.90,lock:.32,out:.12,rest:.80, shape:'spot',r:.45,dmg:14,push:.7/* proposal */}}
};
// ================================================================================================================================================
import {Great,cl,turn} from './great-rules.js';
const hyp=Math.hypot;
export const LENGTH=1;
/* where her feet stand: to her left, ahead. Her middle is free: one can walk through there */export const FEET=[['l0',.98,1.40],['r0',-.98,1.40],['l1',1.16,-1.30],['r1',-1.16,-1.30]];
/* where an arm begins and how far its lane leans inwards */const ARM={side:.72,ahead:.75,in:.32};
const BODY={r:.55,zones:{head:{ahead:1.0,side:0,r:.4,h:3.4}},bumps:FEET.map(([,side,ahead])=>({ahead,side,r:.13}))};
export class Mantis extends Great{
 constructor(H,size=1,home){void size;super(H,{...MANTIS,...BODY,turn:{...MANTIS.turn}},1,home)}
 // what stays when she gives up: her wounds and the arm that is gone
 reset(){const k=this.keep_;this.one=k?k.one:0;super.reset();if(k)this.f.hp=k.hp}
 clear(){super.clear();this.pair=null;this.met_=false;this.under_=0;this.leg=-1;this.from_=null}
 zones_(){const T=MANTIS.takes,S=this.f.state,out=S==='rest'&&/cut|single/.test(this.f.move)||S==='stagger',L=FEET.map(([id,side,ahead])=>({id,side,ahead,r:.24,h:1.5,takes:T.legs}));L.push({id:'belly',side:0,ahead:-1.15,r:.60,h:1.3,up:1.0,takes:T.belly},{id:'body',side:0,ahead:.15,r:.42,h:1.4,up:1.0,takes:T.body});if(out)L.push({id:'arms',side:0,ahead:2.1,r:.55,h:1.8,takes:T.arms});return L}
 zones(){const Z=this.zones_(),L=super.zones();return L.map((q,i)=>({...q,y:q.y+(Z[i]?.up||0)}))}
 // the arm falls
 struck(){if(this.one||!this.low)return;this.one=this.H.rnd()<.5?1:-1/* which arm is gone: + her left */;this.H.tell('arm',{side:this.one});this.falls('stagger',MANTIS.reels)}
 get beneath(){const s=this.see();return s.d<MANTIS.under.r}
 senses(dt,h,s){const in_=!h.out&&s.d<MANTIS.under.r;this.under_=in_?this.under_+dt:Math.max(0,this.under_-dt*3);const T=this.W.turn,f=this.f;T.left=T.right=in_?MANTIS.under.turn:MANTIS.turn.left;if(f.state==='wind'&&f.move==='kick')T.left=T.right=0}
 decide(h,s){const f=this.f,M=MANTIS.moves,off=Math.abs(s.off);if(s.d<MANTIS.under.r){if(this.under_>=MANTIS.under.sec)this.begin('kick');return}if(f.cool>0)return;
  if(s.d<=M.cut.to){if(off<.32)this.begin(this.one?'single':'cut');return}
  if(s.d>=M.leaf.from&&s.d<=M.leaf.to&&off<.5&&this.may('leaf')&&this.room(s.to,s.d-1.2)>s.d-1.8&&this.H.rnd()<.04)this.begin('leaf')}
 began(n){this.pair=null;if(n==='cut'||n==='single')this.met_=false;if(n==='cut2')this.pair=this.kept;if(n==='kick')this.leg=-1}
 faces(A,s){return this.f.move==='kick'||this.f.move==='cut2'?null:s.to}
 // the lane of one arm. k: 1 her left
 lane(k,A){const f=this.f,s=Math.sin(f.face),c=Math.cos(f.face);return{kind:'lane',x:f.x+s*ARM.ahead+c*ARM.side*k,z:f.z+c*ARM.ahead-s*ARM.side*k,face:f.face-ARM.in*k,half:A.half,r:0,R:A.len,p:0,move:f.move}}
 aims(A,h){if(A.shape==='spot')this.spot=[h.x,h.z]}
 shape(A,h,s,locked){const f=this.f,n=f.move;if(n==='cut'){if(!this.pair||!locked)this.pair=[this.lane(1,A),this.lane(-1,A)];this.first=this.side;return{...this.pair[this.first>0?0:1],move:n}}if(n==='cut2')return{...this.pair[this.first>0?1:0],move:n};if(n==='single'){if(!this.pair||!locked){const k=-this.one,q=this.lane(k,A);/* one arm aims straight at him */const t=this.see(h);if(!locked)q.face=f.face-Math.atan2(ARM.side*k,Math.max(1.6,t.d-ARM.ahead));this.pair=[q]}return{...this.pair[0],move:n}}
  if(!this.spot)this.spot=[h.x,h.z];return super.shape(A,h,s,locked)}
 strikes(h){super.strikes(h);if(this.f.move==='leaf'){const f=this.f,[x,z]=this.spot,d=hyp(x-f.x,z-f.z)||1,m=Math.min(MANTIS.moves.leaf.leap,Math.max(0,d-1.7));this.from_={x:f.x,z:f.z,X:f.x+(x-f.x)/d*m,Z:f.z+(z-f.z)/d*m}}}
 blow(dt,h){const A=this.A,f=this.f,n=f.move;if(A.shape==='lane'){if(n==='cut2'&&this.met_)return;this.meets(h,this.hit);if(this.touched)this.met_=true;return}
  if(n==='leaf'&&this.from_){const q=this.from_,k=cl(f.st/A.out),was={x:f.x,z:f.z};f.x=q.x+(q.X-q.x)*k;f.z=q.z+(q.Z-q.z)*k;this.H.keep(f,f.r*.8,was)}}
 ends(h){if(this.f.move==='cut')this.kept=this.pair;super.ends(h)}
 follows(){return this.f.move==='cut'?{n:'cut2'}:null}
 clears(n,o){return n==='cut2'||super.clears(n,o)}
 // the second cut belongs to the first: the clock is told of both at once
 window(n,o){const w=super.window(n,o);return n==='cut'?[w[0],w[1]+MANTIS.moves.cut2.wind+MANTIS.moves.cut2.out]:w}
 get still(){return this.f.state==='hunt'&&this.f.cool<.8}
}
