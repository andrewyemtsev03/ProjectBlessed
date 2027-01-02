// The Moss Sloth (id: sloth), its rules. Alone, asleep in a ring of grey stones, and one of them. Card: design/world/first-green/creatures.md, 17. The words of the table are explained in great-rules.js. No renderer in here: fight-sloth.js puts it into the fight.
//   IT SLEEPS AND LETS HIM PASS. At eight metres it holds its breath: the stone that no longer breathes is the warning
//   EVERYTHING IT DOES BEGINS IN THE HIPS AND ARRIVES A SECOND LATER. Nobody in the First Green warns longer, or strikes harder
//   MOW: in under the arm or behind it. PULL DOWN: between its two hands, and they stay in the ground. SIT: who stands behind it too long
//   ITS MOSS IS ITS HEALTH: fourteen cushions grow on its back, and one comes off for every fourteenth it has lost (js/sloth.js)
//
// ==== THE OWNER'S NUMBERS: everything that says how hard it is. Times, places and damage are the card's; where a line says `proposal` the card is silent and nobody has played it. Change them here and nowhere else ====
export const SLOTH={
 hp:1700,
 half:.40,                 // below this share it mows twice
 holds:8,                  // so near you come before it holds its breath
 wakes:4.5,                // and so near before it gets up; or at a blow
 wake:2.5,                 // it gets up: so long before anything else
 walk:1.5,hurries:[2.6,7], // metres a second; and so fast when you are farther than so many metres (proposal; the card: never more than 3)
 near:3.4,                 // so close it comes (proposal)
 turn:{left:.8,right:.8},  // radians a second
 cool:[1.2,.9],            // seconds between two things it does, above and below `half` (proposal)
 greed:99,                 // a rest is a rest: no number of blows ends it
 behind:{sec:2,r:3.1/* metres from its middle (proposal) */,arc:1.05/* radians to each side of straight behind (proposal) */},
 takes:{behind:1.3,arms:.5,body:1,head:1},
 moves:{
  // wind: the whole tell   lock: how much of its end is fixed   out: the blow   rest: it is open
  mow: {to:4.5,       wind:1.20,lock:.40,out:.30,rest:1.30,shape:'sector',r:1.0,R:4.8,half:1.3,sweep:1,wide:.42/* so much of the arc hurts at once, so that the far side is struck .25 s later (proposal) */,dmg:28,push:1.6/* proposal */},
  mow2:{              wind:.90/* proposal */,lock:.40,out:.30,rest:1.30,shape:'sector',r:1.0,R:4.8,half:1.3,sweep:1,wide:.42,dmg:28,push:1.6},// the other way
  pull:{from:2,to:6,  wind:1.40,lock:.45,out:.16,rest:1.80,shape:'spot',r:.7,ahead:3,side:1.15/* each so far from the middle: .9 m of free ground between them (proposal) */,leans:1.7/* so far it comes nearer while its arms are up, metres a second (proposal) */,dmg:34,push:1.2/* proposal */},
  sit: {              wind:1.10,lock:.40,out:.20,rest:1.20,shape:'spot',r:1.1,ahead:-1.9/* under its back (proposal) */,dmg:24,push:3}}
};
// ================================================================================================================================================
import {Great} from './great-rules.js';
export const LENGTH=1,CUSHIONS=14;
const BODY={r:.95,zones:{head:{ahead:2.3,side:0,r:.45,h:2.2}},bumps:[{ahead:-1.25,side:0,r:1.0},{ahead:-.3,side:0,r:1.0},{ahead:.65,side:0,r:.72}]};
export class Sloth extends Great{
 constructor(H,size=1,home){void size;super(H,{...SLOTH,...BODY,turn:{...SLOTH.turn}},1,home)}
 // what stays when it gives up: its wounds, and the moss that lies on the ground
 reset(){const k=this.keep_;super.reset();if(k)this.f.hp=k.hp}
 clear(){super.clear();this.behind_=0;this.two=null;this.twice_=false;this.held_=false}
 get cushions(){return this.f.dead?0:Math.ceil(CUSHIONS*this.f.hp/SLOTH.hp-1e-6)}
 zones_(s){const T=SLOTH.takes,f=this.f,S=f.state,up=S==='sleep'?0:1,back=Math.abs(s.back)<1.25,L=[{id:'body',side:0,ahead:-.35,r:1.02,h:2.1,takes:back?T.behind:T.body},{id:'rear',side:0,ahead:-1.35,r:1.02,h:1.9,takes:back?T.behind:T.body},{id:'chest',side:0,ahead:.7,r:.72,h:2.1,takes:back?T.behind:T.body}];
  if(up){const low=S==='rest'&&f.move==='pull';L.push({id:'head',side:low?(this.aside||1)*.7:0,ahead:low?2.35:2.2,r:.42,h:low?2.0:2.4,takes:T.head});for(const k of[1,-1])L.push({id:k>0?'arm_l':'arm_r',side:k*(low?SLOTH.moves.pull.side:.95),ahead:low?2.6:1.5,r:.34,h:1.7,takes:T.arms})}return L}
 // it lets him pass, but it knows that he is there
 senses(dt,h,s){const f=this.f,B=SLOTH.behind,in_=!h.out&&s.d<B.r&&Math.abs(s.back)<B.arc;this.behind_=in_?this.behind_+dt:Math.max(0,this.behind_-dt*2);this.held_=f.state==='sleep'&&!h.out&&s.d<SLOTH.holds;this.W.walk=s.d>SLOTH.hurries[1]?SLOTH.hurries[0]:SLOTH.walk;
  /* with both arms up it lets itself fall towards him: nearer, as long as it still aims */if(f.state==='wind'&&f.move==='pull'&&f.st>.3&&f.st<this.T-this.A.lock){const d=s.d-SLOTH.moves.pull.ahead;if(d>.1){const m=Math.min(d,SLOTH.moves.pull.leans*dt),was={x:f.x,z:f.z};f.x+=Math.sin(f.face)*m;f.z+=Math.cos(f.face)*m;this.H.keep(f,f.r*.8,was)}}}
 decide(h,s){const f=this.f,M=SLOTH.moves,off=Math.abs(s.off);if(this.behind_>=SLOTH.behind.sec){if(this.begin('sit')!==false)this.behind_=0;return}if(f.cool>0)return;
  const mow=s.d<=M.mow.to&&off<1.1&&this.may('mow'),pull=s.d>=M.pull.from&&s.d<=M.pull.to&&off<.30&&this.may('pull');if(mow&&(!pull||this.H.rnd()<.55))this.begin('mow');else if(pull)this.begin('pull')}
 began(n,o){this.two=null;if(n==='mow')this.twice_=false;if(n==='mow2')this.side=-(o.was||this.side)}
 faces(A,s){const n=this.f.move;return n==='sit'||n==='mow2'?null:s.to}
 shape(A,h,s,locked){const n=this.f.move;if(A.shape!=='spot')return super.shape(A,h,s,locked);if(n==='sit'){const [x,z]=this.at(A);return{kind:'spot',x,z,face:0,r:0,R:A.r,p:0,move:n}}
  this.two=[1,-1].map(k=>{const [x,z]=this.at({ahead:A.ahead,side:k*A.side});return{kind:'spot',x,z,face:0,r:0,R:A.r,p:0,move:n}});return this.two[0]}
 // stuck by both hands it holds its head to the side he is not on, and its breast stops him: he stands before it, not in it
 bumps(){const f=this.f,L=super.bumps();if(f.state==='rest'&&f.move==='pull')L.push([...this.at({ahead:1.65,side:0}),.72]);return L}
 ends(h){const n=this.f.move;if(n==='pull')this.aside=Math.sin(Math.atan2(h.x-this.f.x,h.z-this.f.z)-this.f.face)>0?-1:1;if(n==='pull'&&this.two){const q=this.two[1];this.meets(h,q);this.H.tell('land',{x:q.x,z:q.z,r:q.R,move:n})}super.ends(h)}
 follows(){if(this.f.move==='mow'&&this.low)return{n:'mow2',was:this.side};return null}
 clears(n,o){return n==='mow2'||super.clears(n,o)}
 // below `half` the second belongs to the first: the clock is told of both at once
 window(n,o){const w=super.window(n,o);return n==='mow'&&this.low?[w[0],w[1]+SLOTH.moves.mow2.wind+SLOTH.moves.mow2.out]:w}
 get still(){return this.f.state==='hunt'&&this.f.cool<.8}
}
