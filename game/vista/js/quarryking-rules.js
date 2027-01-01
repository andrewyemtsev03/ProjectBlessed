// THE QUARRY KING (id: quarryking), his rules. A silver ape who holds the court on the Carved Road with a mason's block on a rope. Card: design/world/first-green/creatures.md. The words of the table are explained in great-rules.js. No renderer in here: fight-quarryking.js puts him into the fight.
//   THREE PHASES. The block goes round him, or comes down and sticks. Then the rope frays: he holds it shorter, the block goes round twice, and he throws slabs out of the floor. Then it breaks: bare hands, fists and a run that ends at a guardian if one stands there.
//
// ==== THE OWNER'S NUMBERS: everything that says how hard he is. Times, places and damage are the card's; where a line says `proposal` the card is silent and nobody has played it. Change them here and nowhere else ====
export const KING={
 hp:3000,
 phases:[.65,.30],         // at these shares of his health he changes
 walk:2.5,                 // metres a second on his knuckles
 dash:{v:7,sec:2,from:11,again:7},   // the run that only brings him nearer: how fast, how long, from how far off; seconds between two (proposal)
 wakes:10,wake:2.2,        // metres at which he rises, and how long that takes (proposal)
 cool:[1.1,.9,.35],        // seconds between two of his moves, in each phase (proposal)
 greed:99,                 // a rest is a rest: no number of blows ends it
 turn:{left:2.0,right:2.0},// radians a second
 court:{r:13.2,ahead:3.5},  // his floor is round: so many metres, its middle so far before his seat. His run ends at its edge
 holes:8,                  // so many slabs he can tear out. After that he has the block alone (proposal)
 moves:{
  // wind: the whole tell   lock: how much of its end is fixed   out: the strike   rest: he is open
  round:{from:4,to:7,      wind:1.30,lock:.45,out:.60,rest:1.20,shape:'sector',r:3.5,R:7.0,half:Math.PI,sweep:1,wide:.20,turns:1,dmg:30,push:1.7},
  short:{from:2.6,to:5.4,  wind:1.30,lock:.45,out:1.20/* twice .60 */,rest:1.20,shape:'sector',r:2.5,R:5.0,half:Math.PI,sweep:1,wide:.24,turns:2,dmg:30,push:1.5},
  down:{from:5,to:8,       wind:1.20,lock:.42,out:.16,rest:1.90/* it sticks: the opening */,shape:'spot',r:1.5,ring:{R:3.2,v:8,dmg:10,push:.6},dmg:36,push:1.4},
  fists:{to:3.5,           wind:1.00,lock:.35,out:.14,rest:1.00,shape:'spot',r:1.2,ahead:2.3,side:1.75/* each fist so far beside the middle: between them nothing is hit */,dmg:26,push:1.2},
  slab:{from:8,to:11.4,    wind:1.30,lock:.45,out:.50,rest:1.20,shape:'throw',len:11,half:1.0,tears:1.9/* metres before him: there the hole is */,dmg:24,push:1.3},
  run:{from:5,to:15,       wind:1.00,lock:.35,out:2.00,rest:.90,shape:'lane',len:15.6,nose:1.6,half:1.1,bends:.25,dazed:2.0,dmg:22,push:1.8}, // the blow of the run: a proposal, the card only says `fists, run, fists`
  look:{wind:.50,lock:0,out:1.70,rest:.30,shape:'none',dmg:0,push:0},   // the rope frays: he stands up and looks at the block. Nobody is hurt (proposal: how long)
  breaks:{wind:1.10,lock:0,out:1.90,rest:.30,shape:'none',dmg:0,push:0}}// the rope breaks: he pulls, it parts, he roars
};
// ================================================================================================================================================
import {Great,cl,turn} from './great-rules.js';
export const LENGTH=4.6;// metres, upright
const BODY={r:1.2,near:5,half:.3,
 zones:{head:{ahead:1.75,side:0,r:.60,h:3.2,takes:1.25},body:{ahead:.95,side:0,r:.85,h:3.0,takes:1},rump:{ahead:-.75,side:0,r:.85,h:2.2,takes:1},arm_l:{ahead:1.35,side:.95,r:.45,h:2.2,takes:.9},arm_r:{ahead:1.35,side:-.95,r:.45,h:2.2,takes:.9}},
 bumps:[{ahead:1.2,side:0,r:.75},{ahead:.1,side:0,r:.85},{ahead:-.85,side:0,r:.75}]};
const CALM=['hunt','wind','rest','dazed','stagger'];
export class QuarryKing extends Great{
 constructor(H,size=1,home){super(H,{...KING,...BODY},size,home)}
 // what stays through a fight, and when he goes home and comes back: his wounds, the rope, the holes
 reset(){const k=this.keep_;super.reset();if(k)Object.assign(this.f,k);else{this.phase=0;this.holes=[]}}
 // laid down anew for a new fight: whole again
 whole(){this.keep_=null;this.phase=0;this.holes=[]}
 clear(){super.clear();this.dash=0;this.dashed=9;this.since={};this.links=0;this.block=null/* fight-quarryking.js: where it lies, {x,z} */;this.from3=null}
 // nobody walks through the block where it lies
 bumps(){const B=this.block,L=super.bumps();return B&&!B.air?[...L,[B.x+(this.f.x-B.x)*.04,B.z+(this.f.z-B.z)*.04,.50]]:L}
 zones_(){return Object.entries(this.W.zones).map(([id,q])=>({...q,id}))}
 senses(dt,h,s){for(const n in this.since)this.since[n]+=dt;this.dashed+=dt;
  /* the run that only brings him nearer */const D=this.W.dash,S=this.f.state;if(this.dash>0){this.dash-=dt;if(S!=='hunt'||s.d<(this.phase>1?4.2:6.5))this.dash=0}else if(S==='hunt'&&!h.out&&s.d>D.from&&Math.abs(s.off)<.5&&this.dashed>D.again){this.dash=D.sec;this.dashed=0}
  this.W.walk=this.dash>0?D.v:KING.walk*this.size;this.W.near=(this.phase>1?2.5:this.phase?3.6:5)*this.size;
  const P=this.W.phases,next=this.f.hp<=this.W.hp*P[1]?2:this.f.hp<=this.W.hp*P[0]?1:0;
  if(next>this.phase&&CALM.includes(S)&&!(S==='rest'&&this.f.move==='down')/* the block is stuck: he frees it first, that time is the player's */){this.then=[];this.links=0;this.rings=[];/* one at a time, also when a great blow goes past both */this.phase++;this.H.tell(this.phase===1?'frays':'parts');this.begin(this.phase===1?'look':'breaks')}}
 decide(h,s){const f=this.f;if(f.cool>0||this.dash>0)return;const M=this.W.moves,off=Math.abs(s.off),L=[],add=(n,w)=>{if(this.may(n))L.push([n,w*Math.min(1,.15+(this.since[n]??99)/8)])};
  if(s.d<=M.fists.to)add('fists',3);
  if(this.phase===0){if(s.d>=M.round.from&&s.d<=M.round.to)add('round',3);if(off<.9&&s.d>=M.down.from&&s.d<=M.down.to)add('down',3)}
  else if(this.phase===1){if(s.d>=M.short.from&&s.d<=M.short.to)add('short',3);if(off<.9&&s.d>=M.down.from&&s.d<=M.down.to-1)add('down',2);if(off<.7&&s.d>=M.slab.from&&s.d<=M.slab.to&&this.holes.length<this.W.holes&&this.room(s.to,6)>=6)add('slab',4)}
  else if(off<.6&&s.d>=M.run.from&&s.d<=M.run.to&&this.room(s.to,5)>=5&&this.edge(s.to)>=6)add('run',4);
  if(!L.length)return;let r=this.H.rnd()*L.reduce((a,l)=>a+l[1],0),n=L[0][0];for(const [k,w] of L){n=k;if((r-=w)<=0)break}this.begin(n)}
 may(n){return n==='fists'&&this.phase>1||super.may(n)}
 began(n){this.since[n]=0;if(n==='fists')this.side=null;this.spot=null;this.second=false;
  /* the block comes from where it lies, and goes round the way that is longer to him */if(n==='round'||n==='short'){const B=this.block,a=B?Math.atan2(B.x-this.f.x,B.z-this.f.z):this.f.face+Math.PI;this.start=a;const o=turn(this.see().to,a);this.side=o>=0?-1:1}}
 // fists: one of them is for him. Who steps between them is safe
 faces(A,s){if(this.f.move==='fists'){this.side??=s.off>=0?1:-1;return s.to-this.side*Math.atan2(A.side,A.ahead)}if(A.shape==='none')return this.block?Math.atan2(this.block.x-this.f.x,this.block.z-this.f.z):null;if(this.f.move==='down'||A.shape==='throw')return s.to;if(this.f.move==='round'||this.f.move==='short')return s.to;return super.faces(A,s)}
 aims(A,h,s){if(this.f.move!=='down')return;const d=cl(s.d,A.from-.4,A.to-(this.phase?1:0)),a=s.to;this.spot=[this.f.x+Math.sin(a)*d,this.f.z+Math.cos(a)*d]}
 shape(A,h,s,locked){const f=this.f,n=f.move;if(n==='fists'){const P=[1,-1].map(k=>this.at({ahead:A.ahead,side:k*A.side})),[x,z]=this.at({ahead:A.ahead});return{kind:'spot',x,z,face:f.face,r:0,R:A.r,p:0,locked:false,move:n,parts:P.map(([x,z])=>({x,z,R:A.r}))}}
  if(A.shape==='throw')return{kind:'lane',x:f.x,z:f.z,face:f.face,half:A.half,r:0,R:A.len,p:0,locked:false,move:n};
  const q=super.shape(A,h,s,locked);if(n==='run')q.R=cl(this.edge(f.face),A.nose+1,A.len);if(n==='round'||n==='short'){/* all round: `face` is only where the sweep is counted from */q.face=this.start+Math.PI;q.lead=this.leads(A,0)}return q}
 // how far it is that way from where he stands to the edge of his floor, metres. Less than nothing: he is off it, and looks away from it
 edge(a){const [x,z,y]=this.home,c=this.W.court,k=c.ahead,X=this.f.x-x-Math.sin(y)*k,Z=this.f.z-z-Math.cos(y)*k,s=Math.sin(a),o=Math.cos(a),b=X*s+Z*o,q=b*b-X*X-Z*Z+c.r**2;return q<0?-1:Math.sqrt(q)-b}
 // where the block is on its way round, radians from hit.face
 leads(A,k){return this.side*A.half*(1-2*((Math.min(.9999,k)*(A.turns||1))%1))}
 strikes(h){/* as fast as ever, and only as far as the strip on the ground goes */if(this.f.move==='run'){const A=this.A,R=this.hit.R;this.A={...A,len:R,out:A.out*(R-A.nose)/(A.len-A.nose)}}super.strikes(h);if(this.f.move==='slab'){const [x,z]=this.at({ahead:this.A.tears});this.H.tell('slab',{x,z,face:this.f.face,sec:this.A.out,len:this.A.len})}}
 blow(dt,h){const A=this.A,f=this.f,q=this.hit;if(A.shape==='throw'){const d=A.tears+(A.len-A.tears)*cl(f.st/A.out);q.lead=d;this.meets(h,{...q,r:Math.max(0,d-1.1),R:d+.2});return}
  if(A.turns>1){const k=f.st/A.out*A.turns;if(k>=1&&!this.second&&k<A.turns){this.second=true;this.touched=this.passed=false}}super.blow(dt,h)}
 ends(h){const A=this.A,f=this.f,q=this.hit;if(f.move==='fists'){for(const p of q.parts)this.H.tell('land',{x:p.x,z:p.z,r:q.R,move:'fists'});this.meets(h,q);this.spot=null;return this.goes(h)}if(f.move==='down')this.H.tell('sticks',{x:q.x,z:q.z});if(f.move==='run'&&!this.wall)return this.goes(h);super.ends(h)}
 // bare hands: fists, run, fists, and only then he stands open
 goes(h){const A=this.A,s=this.see(h);if(this.phase>1&&!h.out&&this.links<2){const M=this.W.moves,n=this.f.move==='fists'?s.d>=M.run.from&&s.d<=M.run.to&&this.room(s.to,4)>=4&&this.edge(s.to)>=6?'run':null:s.d<=M.fists.to+1?'fists':null;if(n&&this.clears(n,{})){this.links++;return this.begin(n,{linked:true})}}this.links=0;this.wall=false;this.rests(A.rest+(this.phase>1?.3:0))}
 falls(...a){this.links=0;return super.falls(...a)}
 over(more=0){super.over(more);this.f.cool=Math.max(more,this.W.cool[this.phase])}
 // a slab is out of the floor: there he walks round it
 tears(){const [x,z]=this.at({ahead:this.A.tears});const o={x,z,r:1.0,face:this.f.face};this.holes.push(o);this.H.tell('tears',o)}
 step(dt){const f=this.f;super.step(dt);
  /* he turns to the block and looks at it */if(this.block&&(f.move==='look'||f.move==='breaks')&&f.state==='wind'){const o=turn(Math.atan2(this.block.x-f.x,this.block.z-f.z),f.face);f.face+=cl(o,-3.4*dt,3.4*dt)}
  if(f.state==='wind'&&f.move==='slab'&&!this.torn&&f.st>=this.T-this.A.lock){this.torn=true;this.tears()}if(f.move!=='slab')this.torn=false;
  if(!f.dead&&f.state!=='strike'&&f.state!=='wind')for(const o of this.holes){const x=f.x-o.x,z=f.z-o.z,d=Math.hypot(x,z)||.01,m=o.r+.9-d;if(m>0){const was={x:f.x,z:f.z},v=Math.min(m,dt*4),/* and past it, not only back */k=(f.vx*z-f.vz*x)>0?1:-1;f.x+=(x/d+z/d*k*.8)*v;f.z+=(z/d-x/d*k*.8)*v;this.H.keep(f,f.r*.8,was)}}}
 finds(h){return!h.out&&this.see(h).d<this.W.wakes+1}
}
