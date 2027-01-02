// The Hermit (id: hermit), his rules. A hermit crab 9 m across the legs that lives in the head of the eastern guardian, on the landing of the Drowned Steps. Card: design/world/first-green/creatures.md. The words of the table are explained in great-rules.js. No renderer in here: fight-hermit.js puts him into the fight, hermit.js moves him.
//   THREE PHASES. 1: the tide is out; he drags the head. Whoever lures the great claw onto a SLAB has it jam there, and the soft back comes out of the stone. 2: the sea breathes in every 20 s: half the slabs go under, in water he is fast, and he throws waves. 3: the face splits from brow to chin, he leaves both halves and fights bare, quick and frightened, with both claws.
//   WHAT HE ASKS OF THE PLACE (fight-hermit.js hands it on as H.slab, H.depth, H.tide): place.slab(x,z) -> true on a slab, false on sand; place.depth(x,z) -> metres of water there now; place.setTide(v), 0 (out) .. 1 (in), called by him
//
// ==== THE OWNER'S NUMBERS: everything that says how hard he is. Times, places and damage are the card's; where a line says `proposal` the card is silent and nobody has played it. Change them here and nowhere else ====
export const HERMIT={
 hp:3400,
 phases:[1,.60,.25],       // below these shares of his health: the sea breathes; the face splits
 takes:{stone:0,legs:.5,back:1.6,front:.5/* the shell between his legs: as the legs (proposal) */},
 walk:{stone:1.5,water:3,bare:4.2/* without the house (proposal) */,wet:.12/* from so much water on he is fast (proposal) */},
 wakes:8.5,wake:3.4,       // metres at which he comes out of the stone, and how long that takes (proposal)
 cool:[1.1,.9,.55],        // seconds between two of his moves, in each phase (proposal)
 greed:99,                 // a rest is a rest: no number of blows ends it
 turn:{left:.9,right:.9},bareTurn:2.1/* (proposal) */,
 jam:2.20,                 // the claw in a slab: so long he hangs there, and the back is out
 tide:{every:20,for:8,comes:2.4/* seconds it takes to rise or to fall, within the eight (proposal) */,first:4/* so long after phase 2 begins (proposal) */},
 yard:10.5,                // his middle stays so near to where he slept: he does not leave the landing (proposal)
 splits:3.6,               // the face splits and he creeps out: so long he is open (proposal)
 stair:.45,                // whoever stands so much higher than he does is out of the wave (proposal)
 moves:{
  // wind: the whole tell   lock: how much of its end is fixed   out: the strike   rest: he is open
  claw:{from:3,to:7,        wind:1.20,lock:.42,out:.18,rest:1.20,shape:'spot',r:.8/* 1.6 m wide */,dmg:34,push:1.7},
  shears:{from:2,to:5,      wind:.90,lock:.32,out:.12,rest:1.00,shape:'lane',len:5.5,half:.5,nose:5.5,dmg:22,push:1.2},
  roll:{to:6.2,             wind:1.40,lock:.48,out:.50,rest:1.60,shape:'sector',at:Math.PI/2,sided:true,r:2,R:6,half:.9,falls:.72/* of the strike has gone when the stone comes down (proposal) */,dmg:36,push:2.0},
  wave:{from:8,             wind:1.50,lock:.50,out:.80,rest:1.00,shape:'lane',len:14,half:3,nose:14,wide:2.4/* metres of it that throw him (proposal) */,again:7/* (proposal) */,dmg:16,push:1.6/* about 3 m */},
  // he lifts the head and runs, 5 m/s for 2 s. It hurts nobody
  heave:{from:8.5,again:8/* both (proposal) */,wind:.70,lock:0,out:2.0,rest:.50,v:5,shape:'none',dmg:0,push:0}}
};
// ================================================================================================================================================
import {Great,cl,turn,PAD,inside} from './great-rules.js';
const hyp=Math.hypot,ss=x=>{x=cl(x);return x*x*(3-2*x)};
export const LENGTH=1;
/* metres. lead: his own middle so far before the middle of his rules while he lives in the stone; neck: the broken edge of the stone so far before it; mid: the middle of the stone; edge: half as wide as it stands */
export const AT={lead:1.6,neck:.60,mid:-1.65,edge:1.72};
const BODY={r:2.0,near:4.6,half:.6};
const CALM=['hunt','wind','rest','stagger'],LEGS=[[2.9,2.7],[3.3,1.5],[3.3,.1],[3.0,-1.1]];
export class Hermit extends Great{
 constructor(H,size=1,home){void size;super(H,{...HERMIT,...BODY,walk:HERMIT.walk.stone,turn:{...HERMIT.turn},cool:[...HERMIT.cool],bumps:[],zones:{}},1,home)}
 reset(){const k=this.keep_;if(!k)this.whole();super.reset();if(k)Object.assign(this.f,k)}
 // laid down anew for a new fight: whole again, and the tide is out
 whole(){this.keep_=null;this.phase=0;this.halves=null;this.lead=AT.lead;this.split=-1;this.low_=0;this.clock=0}
 clear(){super.clear();this.since={};this.jam=false;this.ext=0;this.tilt=0;this.up=0;this.haste=0}
 get bare(){return this.phase>1}
 get soft(){return super.soft||this.f.state==='split'}
 // himself: a little before the middle of his rules as long as the stone hangs behind him
 front(more=0){return this.at({ahead:this.lead+more})}
 sees(h=this.H.hero()){const f=this.f,[x,z]=this.front(),a=h.x-x,b=h.z-z,to=Math.atan2(a,b);return{d:hyp(a,b),to,off:turn(to,f.face),x,z}}
 // the middle of the stone and how the hero stands to that
 stone(h=this.H.hero()){const f=this.f,[x,z]=this.at({ahead:AT.mid}),a=h.x-x,b=h.z-z;return{x,z,d:hyp(a,b),off:turn(Math.atan2(a,b),f.face)}}
 wet(x=this.f.x,z=this.f.z){return(this.H.depth?.(x,z)??0)>HERMIT.walk.wet}
 get tide(){return this.low_||0}

 /* ---- where a blow finds him. fight-hermit.js puts each where the body has it this moment ---- */
 zones_(){const T=HERMIT.takes,L=[],S=this.f.state;if(this.stands_)L.push({id:'stone',ahead:AT.mid+.35,r:2.1,h:4.3,takes:T.stone,open:false},{id:'stone2',ahead:AT.mid-1.1,r:1.5,h:3.6,takes:T.stone,open:false});if(S==='sleep'||S==='wake'&&this.f.st<1)return L;
  L.push({id:'body',ahead:this.lead+this.ext,r:.95,h:2.1,takes:T.front});for(let i=0;i<4;i++)for(const k of[1,-1])L.push({id:(k>0?'l':'r')+i,ahead:LEGS[i][1],side:LEGS[i][0]*k,r:.34,h:1.9,takes:T.legs});
  L.push({id:'claw',ahead:this.lead+2.6,side:-1,r:.62,h:1.9,takes:T.legs},{id:'shears',ahead:this.lead+2.6,side:1.3,r:.42,h:1.8,takes:T.legs});
  if(this.exposed)L.push({id:'back',ahead:this.lead+this.ext-1,r:.58,h:1.7,takes:T.back,open:true},{id:'back2',ahead:this.lead+this.ext-1.9,r:.5,h:1.5,takes:T.back,open:true});return L}
 get stands_(){return!this.bare&&!(this.split>=1)}
 get exposed(){return this.bare||this.split>=1||this.ext>.8}
 // nobody walks through the stone, wherever it is just now, nor through him
 bumps(){const f=this.f,L=[];if(this.f.state==='sleep'||this.stands_){const u=this.tilt*this.side*3.6;L.push([...this.at({ahead:AT.mid+.75,side:u}),1.85],[...this.at({ahead:AT.mid-.95,side:u*.94}),1.65])}if(f.state!=='sleep')L.push([...this.front(this.ext),.95]);if(this.halves)L.push(...this.rocks());return L}
 // the two halves of the face, as they lie when it is over: [x,z,r]
 rocks(){const q=this.halves;if(!q||this.split>=0&&this.split<2)return[];const s=Math.sin(q.yaw),c=Math.cos(q.yaw),L=[];for(const k of[1,-1])for(const w of[AT.mid+1.1,AT.mid-1.0])for(const u of[3.0,5.0])L.push([q.x+s*w+c*k*u,q.z+c*w-s*k*u,1.25]);return L}

 /* ---- the sea ---- */
 breathes(dt){const T=HERMIT.tide,f=this.f;let want=0;if(this.phase>0&&!f.dead&&f.state!=='sleep'&&f.state!=='home'){this.clock+=dt;const t=this.clock-T.first;if(t>=0){const u=t%T.every;if(u<T.for-T.comes)want=1;if(u<dt+1e-6)this.H.tell('tide',{in:true})}}const was=this.low_;this.low_+=cl(want-this.low_,-dt/T.comes,dt/T.comes);if(was>=1&&this.low_<1)this.H.tell('tide',{in:false});if(was!==this.low_)this.H.tide?.(ss(this.low_))}

 /* ---- one moment ---- */
 step(dt){this.breathes(dt);if(this.f.dead&&this.ext>0)this.ext=Math.max(0,this.ext);super.step(dt);this.stays()}
 // he does not leave the landing
 stays(){const f=this.f,[x,z]=this.home,R=this.W.yard,a=f.x-x,b=f.z-z,d=hyp(a,b);if(d>R&&!f.dead){f.x=x+a/d*R;f.z=z+b/d*R}if(this.halves&&!(this.split>=0&&this.split<2.6))for(const [x,z,r] of this.rocks()){const a=f.x-x,b=f.z-z,d=hyp(a,b)||.01,o=r+1.0-d;if(o>0){f.x+=a/d*Math.min(o,.12);f.z+=b/d*Math.min(o,.12)}}}
 senses(dt,h){const f=this.f,S=f.state,W=this.W;this.dt_=dt;for(const n in this.since)this.since[n]+=dt;
  W.walk=this.bare?HERMIT.walk.bare:this.wet()?HERMIT.walk.water:HERMIT.walk.stone;W.turn.left=W.turn.right=this.bare?HERMIT.bareTurn:HERMIT.turn.left;W.near=this.bare?3.6:BODY.near;
  /* the back: how far he hangs out of the stone */const jam=S==='rest'&&this.jam,k=jam?ss(f.st/.30)*ss((this.len-f.st)/.45):0;this.ext=jam?this.far_*k:S==='split'?this.ext:Math.max(0,this.ext-dt*6);
  /* the stone on its side */const A=this.A;if(f.move==='roll'&&A){if(S==='wind')this.tilt=.13*ss(f.st/this.T);else if(S==='strike')this.tilt=.13+.87*Math.pow(cl(f.st/(this.out*A.falls)),1.9);else if(S==='rest')this.tilt=1-ss((f.st-.55)/(this.len-.60))}else this.tilt=Math.max(0,this.tilt-dt*1.1);
  /* and off the ground */this.up=Math.max(0,Math.min(1,this.up+(f.move==='heave'&&(S==='strike'||S==='wind'&&f.st>.25)?dt*2.4:-dt*3.4)));
  if(S==='split'){this.splits_(dt);return}if(S==='sleep'||S==='home')return;
  if(CALM.includes(S)&&!(S==='rest'&&this.jam&&f.st<this.len*.5)){if(!this.phase&&f.hp<=W.hp*HERMIT.phases[1]){this.phase=1;this.clock=0;this.H.tell('phase',{n:2})}if(this.phase===1&&f.hp<=W.hp*HERMIT.phases[2])return this.bursts()}
  if(this.bare&&S==='hunt')this.scuttles(dt,h)}
 get low(){return this.phase>1}
 over(more=0){super.over(more);if(this.phase===1)this.f.cool=Math.max(this.f.cool,HERMIT.cool[1]);else if(this.bare&&!more)this.f.cool=HERMIT.cool[2]}

 /* ---- the face splits ---- */
 bursts(){const f=this.f;this.jam=false;this.tilt=0;this.halves={x:f.x,z:f.z,yaw:f.face};this.split=0;this.falls('split',HERMIT.splits);this.H.tell('split',this.halves)}
 // [0 the crack, 1 the left half falls and then the right one, 2 both lie, 3 he is out]
 splits_(dt){const f=this.f,t=f.st,was=this.split;this.split=t<.95?0:t<1.75?1:t<2.0?2:3;if(was<1&&this.split>=1){this.H.tell('falls',{side:1});/* from here on the middle of his rules is his own, and not that of the house */const [x,z]=this.front(this.ext);f.x=x;f.z=z;this.lead=0;this.ext=0}if(t>=1.35&&t-dt<1.35)this.H.tell('falls',{side:-1});
  if(t>1.75&&t<3.0){const s=Math.sin(f.face),c=Math.cos(f.face),v=2.5*Math.sin(Math.PI*cl((t-1.75)/1.25));this.moves(s*v*dt,c*v*dt)}if(t>=2&&this.phase<2){this.phase=2;this.H.tell('bare')}}
 moves(x,z){const f=this.f,was={x:f.x,z:f.z};f.x+=x;f.z+=z;this.H.keep(f,.9,was)}
 // without the house: between two blows he backs off and runs round him sideways
 scuttles(dt,h){const f=this.f;if(h.out)return;const s=this.sees(h);this.haste=Math.max(0,(this.haste||0)-dt);if(!(this.haste>0)){this.haste=.9+this.H.rnd()*.9;this.way=this.H.rnd()<.5?1:-1}if(f.cool<=.12&&s.d<6.5)return;const s0=Math.sin(s.to),c0=Math.cos(s.to),v=2.9*this.way,b=s.d<4.2?-2.6:0;this.moves((c0*v+s0*b)*dt,(-s0*v+c0*b)*dt)}

 /* ---- what he does ---- */
 decide(h){const f=this.f;if(f.cool>0)return;const M=HERMIT.moves,s=this.sees(h),off=Math.abs(s.off),L=[],add=(n,w,o)=>{if(this.may(n))L.push([n,w*Math.min(1,.2+(this.since[n]??99)/8),o])};
  if(!this.bare){const q=this.stone(h);/* beside the stone, or behind it */if(q.d<M.roll.to&&off>.75)add('roll',9,{side:q.off<0?-1:1})}
  if(s.d>=M.claw.from&&s.d<=M.claw.to&&off<.62)add('claw',5);if(s.d>=M.shears.from-.4&&s.d<=M.shears.to&&off<.5)add('shears',4);
  if(this.phase>0&&s.d>=M.wave.from&&off<.35&&(this.since.wave??99)>M.wave.again&&(this.wet(s.x,s.z)||this.tide>.5))add('wave',9);
  if(!this.bare&&s.d>=M.heave.from&&off<.3&&(this.since.heave??99)>M.heave.again)add('heave',this.phase?4:6);
  if(!L.length)return;let r=this.H.rnd()*L.reduce((a,l)=>a+l[1],0),n=L[0];for(const l of L){n=l;if((r-=l[1])<=0)break}this.begin(n[0],n[2])}
 began(n){this.since[n]=0;this.jam=false;this.spot=null}
 // both claws, one after the other, when he has nothing left to hide in
 follows(h){if(!this.bare||this.linked)return this.linked=false,null;const s=this.sees(h),n=this.f.move;if(n==='shears'&&s.d>=2.6&&s.d<=6.5&&Math.abs(s.off)<.7&&this.H.rnd()<.6)return this.linked=true,{n:'claw',wind:.95};if(n==='claw'&&!this.onSlab&&s.d>=1.6&&s.d<=5&&Math.abs(s.off)<.6&&this.H.rnd()<.45)return this.linked=true,{n:'shears'};return null}
 faces(A,s){void s;const n=this.f.move;return n==='roll'?null:this.sees().to}
 aims(A,h){if(this.f.move!=='claw')return;const f=this.f,s=this.sees(h),d=cl(s.d,A.from,A.to),a=f.face+cl(s.off,-.62,.62);this.spot=[s.x+Math.sin(a)*d,s.z+Math.cos(a)*d]}
 shape(A,h,s,locked){const f=this.f,q={p:0,locked,move:f.move,face:f.face};if(A.shape==='lane'){const [x,z]=this.front();return{...q,kind:'lane',x,z,half:A.half,r:f.move==='wave'?1.2:0,R:A.len}}if(A.shape==='sector'){const o=this.stone(h);return{...q,kind:'sector',x:o.x,z:o.z,face:f.face+this.side*A.at,a:-A.half,b:A.half,r:A.r,R:A.R,lead:0}}if(A.shape==='spot'&&!this.spot)this.aims(A,h);return super.shape(A,h,s,locked)}
 strikes(h){super.strikes(h);const n=this.f.move,q=this.hit;this.down=false;if(n==='claw'){const s=this.sees({x:q.x,z:q.z});this.onSlab=!!this.H.slab?.(q.x,q.z);this.far_=cl(s.d-2.0,1.7,2.8)}}
 blow(dt,h,s){const A=this.A,f=this.f,n=f.move,q=this.hit;
  if(n==='roll'){const k=f.st/this.out;if(!this.down&&k>=A.falls){this.down=true;this.H.tell('slam',{x:q.x+Math.sin(q.face)*3.6,z:q.z+Math.cos(q.face)*3.6,side:this.side})}if(this.down)this.meets(h,q);return}
  if(n==='shears')return this.meets(h,q);
  if(n==='wave'){const u=A.len*cl(f.st/this.out);q.lead=u;this.H.tell('surge',{x:q.x+Math.sin(q.face)*u,z:q.z+Math.cos(q.face)*u,face:q.face,half:A.half,u,dt});if(h.y-f.y-(this.H.depth?.(f.x,f.z)??0)<this.W.stair)this.meets(h,{...q,r:Math.max(q.r,u-A.wide),R:u});return}
  if(n==='heave'){const o=this.sees(h),w=.9*dt;f.face+=cl(o.off,-w,w);const k=Math.sin(Math.PI*cl(f.st/this.out*.94+.06));if(o.d>3.6)this.moves(Math.sin(f.face)*A.v*Math.min(1,k*1.8)*dt,Math.cos(f.face)*A.v*Math.min(1,k*1.8)*dt);else this.out=Math.min(this.out,f.st+.02);return}
  super.blow(dt,h,s)}
 rests(sec){const n=this.f.move;if(n==='claw'){this.jam=this.onSlab;if(this.jam){sec=HERMIT.jam;const q=this.hit;this.H.tell('jams',{x:q.x,z:q.z})}}if(n==='heave')this.H.tell('sets');this.held=this.hit&&{x:this.hit.x,z:this.hit.z};super.rests(sec)}
 dies(){super.dies();this.jam=false}
}
export {inside,PAD};
