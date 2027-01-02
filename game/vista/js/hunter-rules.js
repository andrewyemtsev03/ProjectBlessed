// The Night Hunter (id: nighthunter), his rules. The quietest of the Watch, alone, in a glade with five ferns, of which one is him. Card: design/world/first-green/creatures.md. The words of the table are explained in great-rules.js. No renderer in here: fight-hunter.js puts him into the fight.
//   THE GLADE IS HIS COAT, AND ONE CAN TAKE IT FROM HIM FERN BY FERN. In a fern nobody sees him; out of it he is a thin man with a stick. Each of the five can be cut down. Who cuts the right one has him on the ground before him; who cuts them all has him in the open for good.
//   HE HAS ONE SPEAR, AND WHAT HE THROWS HE MUST FETCH. He runs over the open ground for it, and every blow counts half as much again. Who waits by the spear has him come: he waits a little, but without it he is nothing.
//   NOTHING OF HIS IS SECRET FOR EVER: before he throws, his fern turns against the wind; where he has run to, the fern goes on moving a while.
//   WHAT HE ASKS OF THE PLACE: level open ground 22 m across. H.ferns(home) -> [{x,z,yaw}] where his five stand (fight-hunter.js lays them round his spot, or the place says: place.hunterFerns)
//
// ==== THE OWNER'S NUMBERS: everything that says how hard he is. Times, places and damage are the card's; where a line says `proposal` the card is silent and nobody has played it. Change them here and nowhere else ====
export const HUNTER={
 hp:900,
 half:.50,                 // below this share he has a second spear, and throws both
 open:4,                   // metres a second in the open
 hidden:6,                 // from fern to fern
 stays:4,                  // longer than that he does not stay in the open while a fern is left. He counts beforehand: what would take longer he begins from a nearer fern
 turn:{left:6,right:6},    // radians a second (proposal)
 follows:.55,              // how fast he turns after you from one thrust to the next, radians a second: go round his front hand (proposal)
 cool:[1.1,.8],            // seconds between two things he does, above half and below (proposal)
 wakes:9,                  // so near you come before he begins (proposal)
 wake:1.4,                 // a leaf over a leaf: so long before anything else (proposal)
 greed:99,                 // in a rest: no number of blows ends it
 fetch:{takes:1.5,sec:.75/* he pulls it out of the earth (proposal) */,waits:3/* so long he waits in his fern while you stand by it (proposal) */,near:2.8},
 ferns:{hp:60/* two strokes of a longsword (proposal) */,reels:1.25/* cut out of it he reels so long (proposal) */,moves:3.2/* so long the fern he has run into goes on moving (proposal) */,best:7.5/* so far from you he likes to sit (proposal) */},
 moves:{
  // wind: the whole tell   lock: how much of its end is fixed   out: the strike   rest: he is open
  spear:{from:6,to:10.5,wind:1.00,again:.80/* the second one below half */,lock:.35,out:.25,rest:1.30,shape:'lane',len:10,half:.40,dmg:26,push:1.3},
  three:{to:3.4,           wind:.80, lock:.28,out:.10,rest:1.20,shape:'lane',len:3.6,half:.35,dmg:14,push:.7},
  change:{                 wind:.60, lock:0,  out:.50,rest:0,   shape:'none'}}
};
// ================================================================================================================================================
import {Great,cl,turn} from './great-rules.js';
const hyp=Math.hypot;
export const LENGTH=1;
const BODY={r:.40,near:2.6,walk:HUNTER.open,zones:{body:{ahead:0,side:0,r:.42,h:1.95}},bumps:[{ahead:0,side:0,r:.34}]};
export class Hunter extends Great{
 constructor(H,size=1,home){void size;/* where he runs: to the hero, to a fern, to his spear */const own=Object.create(H);super(own,{...HUNTER,...BODY},1,home);own.route=(x,z,X,Z)=>this.goal?H.route(x,z,...this.goal):H.route(x,z,X,Z)}
 // what stays when he gives up: his wounds and the ferns that are down
 reset(){const k=this.keep_;if(!k)this.whole();super.reset();if(k)Object.assign(this.f,k)}
 whole(){this.keep_=null;this.ferns=(this.H.ferns?.(this.home)||[]).map((b,i)=>({i,x:b.x,z:b.z,yaw:b.yaw||0,hp:HUNTER.ferns.hp,cut:false,moves:0}));this.two=false}
 // spears: in his hand `held`, over his shoulder `back`, `flies`, stands in the earth `stuck`, `lies` where he fell, or he has none yet `none`
 clear(){super.clear();this.goal=null;this.to=-1;this.nearer=-1;this.out_=0;this.hurt_=false;this.fetches=false;this.waited=0;this.itch=0;this.count=0;this.spears=[{mode:'held'},{mode:this.two?'back':'none'}];let b=-1,d=1.2;for(const q of this.ferns||[]){const r=hyp(q.x-this.f.x,q.z-this.f.z);if(!q.cut&&r<d){d=r;b=q.i}}this.hid=b}
 get soft(){return super.soft||this.f.state==='fetch'}
 get bare(){return!this.ferns.some(q=>!q.cut)}
 get hand(){return this.spears.find(s=>s.mode==='held')}
 get lost(){return this.spears.filter(s=>s.mode==='stuck')}
 // after his spear, over open ground
 get runs(){return this.hid<0&&(this.f.state==='fetch'||this.f.state==='hunt'&&this.fetches)}
 zones_(){const q=this.W.zones.body;return[{...q,id:'body',h:this.hid<0||/wind|strike/.test(this.f.state)?q.h:1.1,takes:this.runs?HUNTER.fetch.takes:1}]}
 bumps(){return this.hid<0?super.bumps():[]}

 /* ---- the ferns ---- */
 struck(){this.hurt_=true}
 cutFern(i,dmg){const q=this.ferns[i],f=this.f;if(!q||q.cut)return;q.hp-=dmg;q.moves=Math.max(q.moves,.5);this.H.tell('leaf',{i,x:q.x,z:q.z});if(q.hp>0)return;q.cut=true;q.hp=0;const him=this.hid===i;this.H.tell('fells',{i,x:q.x,z:q.z,him,left:this.ferns.filter(q=>!q.cut).length});if(this.to===i)this.to=this.pick(this.H.hero());if(!him||f.dead)return;this.hid=-1;if(f.state==='sleep')this.H.tell('wake',{why:'cut'});this.hurt_=true;this.falls('stagger',HUNTER.ferns.reels)}
 // how long he would be out: over the ground to a spear, pulling it out, and into the nearest fern. i: from fern i, else from where he is
 trip(p,i=-1){const q=i<0?this.f:this.ferns[i];return Math.max(0,hyp(p.x-q.x,p.z-q.z)-.85)/HUNTER.open+HUNTER.fetch.sec+this.home_(p.x,p.z)+/* setting off, twice */.75}
 home_(x,z){let d=99;for(const q of this.ferns)if(!q.cut)d=Math.min(d,hyp(q.x-x,q.z-z));return Math.max(0,d-.45)/HUNTER.hidden+.35}
 close_(){const f=this.f;let b=-1,d=99;for(const q of this.ferns){const e=hyp(q.x-f.x,q.z-f.z);if(!q.cut&&q.i!==this.hid&&e<d){d=e;b=q.i}}return b}
 // where he goes next: a fern that stands, not beside the hero, and not always the same
 pick(h){const f=this.f,C=HUNTER.ferns,n=this.nearer,left=HUNTER.stays-(this.hid<0?this.out_:0)-.6;this.nearer=-1;if(n>=0&&!this.ferns[n].cut&&n!==this.hid)return n;let b=-1,v0=1e9;for(const q of this.ferns){if(q.cut||q.i===this.hid)continue;const d=hyp(q.x-h.x,q.z-h.z),e=hyp(q.x-f.x,q.z-f.z);if(e/HUNTER.hidden>left)continue;const a=Math.abs(turn(Math.atan2(q.x-f.x,q.z-f.z),Math.atan2(h.x-f.x,h.z-f.z)));const v=Math.abs(d-C.best)+(d<4?6:0)+e*.12+(a<.5&&e>hyp(h.x-f.x,h.z-f.z)?4:0)+(q.i===this.before?2:0)+this.H.rnd()*2.6;if(v<v0){v0=v;b=q.i}}return b<0?this.close_():b}
 hides(i){const f=this.f;this.hid=i;this.before=i;this.to=-1;this.out_=0;this.hurt_=false;this.itch=0;this.fetches=false;this.waited=0;f.vx=f.vz=0;this.ferns[i].moves=HUNTER.ferns.moves;f.cool=Math.max(f.cool,.9+.7*this.H.rnd());if(this.low&&!this.two){this.two=true;this.spears[1].mode='back'}this.H.tell('hides',{i})}

 /* ---- himself ---- */
 senses(dt,h,s){const f=this.f,S=f.state,F=HUNTER.fetch;for(const q of this.ferns)q.moves=Math.max(0,q.moves-dt);if(this.hid<0)this.out_+=dt;else this.out_=0;
  if(this.hid>=0){const q=this.ferns[this.hid],k=1-Math.exp(-dt*9);f.x+=(q.x-f.x)*k;f.z+=(q.z-f.z)*k}
  if(S==='fetch'&&f.st>F.sec*.55&&this.plucks){const p=this.plucks;this.plucks=null;p.mode=this.hand?'back':'held';this.H.tell('plucks',{x:p.x,z:p.z})}
  if(S!=='hunt'){this.goal=null;return}
  /* one over his shoulder comes into his hand */if(!this.hand){const b=this.spears.find(s=>s.mode==='back');if(b)b.mode='held'}
  this.goal=null;this.W.near=99;this.W.walk=HUNTER.open;const go=(x,z,v=HUNTER.open)=>{this.goal=[x,z];this.W.near=0;this.W.walk=v};
  if(this.to>=0){const q=this.ferns[this.to];if(hyp(q.x-f.x,q.z-f.z)<.45)this.hides(this.to);else go(q.x,q.z,HUNTER.hidden);return}
  if(!this.hand&&this.lost.length&&!(this.hid>=0&&this.hurt_&&this.ferns.some(q=>!q.cut&&q.i!==this.hid)))this.fetches=true;
  if(this.hid>=0){if(!this.fetches)return;/* he waits for you to go away from it */const p=this.next();this.waited+=dt;if(!h.out&&hyp(h.x-p.x,h.z-p.z)<F.near&&this.waited<F.waits||this.waited<.35)return;/* too far for one run: first through the ferns to one that is nearer to it */if(p){let b=this.hid,t=this.trip(p,b);if(t>HUNTER.stays)for(const q of this.ferns)if(!q.cut&&this.trip(p,q.i)<t-.2){b=q.i;t=this.trip(p,b)}if(b!==this.hid){this.nearer=b;return}}this.H.tell('leaves',{i:this.hid});this.ferns[this.hid].moves=1;this.hid=-1;this.out_=0}
  if(this.fetches){const p=this.next();if(!p||this.hand&&!this.bare&&this.out_+this.trip(p)>HUNTER.stays){this.fetches=false;return}if(hyp(p.x-f.x,p.z-f.z)<.85){this.plucks=p;f.face+=turn(Math.atan2(p.x-f.x,p.z-f.z),f.face)*.5;this.falls('fetch',F.sec)}else go(p.x,p.z);return}
  /* armed, and no fern left: he goes for you */if(!h.out&&this.bare)this.W.near=BODY.near}
 next(){const f=this.f;return this.lost.sort((a,b)=>hyp(a.x-f.x,a.z-f.z)-hyp(b.x-f.x,b.z-f.z))[0]}
 free_(){const i=this.hid;return this.ferns.some(q=>!q.cut&&q.i!==i)}
 decide(h,s,dt){const f=this.f,M=HUNTER.moves,off=Math.abs(s.off),in_=this.hid>=0;if(this.to>=0)return;if(this.nearer>=0){this.begin('change');return}
  /* hurt, or out of his coat: away. Not without his spear. With a handful of chaff if there is time for it, else he runs at once */if(!this.fetches&&this.free_()&&(this.hurt_||!in_)){const i=this.close_(),q=this.ferns[i];if(!in_&&this.out_+M.change.wind+.35+hyp(q.x-f.x,q.z-f.z)/HUNTER.hidden>HUNTER.stays){this.to=i;this.hurt_=false;return}this.begin('change');return}
  if(f.cool>0||!this.hand)return;if(s.d<=M.three.to){if(off<.3&&this.begin('three')!==false)this.count=1;return}if(this.fetches)return;
  if(s.d>=M.spear.from&&s.d<=M.spear.to&&(in_||this.bare)){if(off<.5&&this.sees(h))this.begin('spear');else this.itch+=dt}else if(in_)this.itch+=dt;
  /* neither near nor far enough, or something stands between: he looks for a better place, if there is one */if(in_&&this.itch>1.1){this.itch=0;const d0=Math.abs(s.d-HUNTER.ferns.best);if(s.d<M.spear.from||this.ferns.some(q=>!q.cut&&q.i!==this.hid&&Math.abs(hyp(q.x-h.x,q.z-h.z)-HUNTER.ferns.best)<d0-1))this.begin('change')}}
 // is the way to him free of what stands there
 sees(h){const f=this.f,d=hyp(h.x-f.x,h.z-f.z);for(let m=.8;m<d-.5;m+=.6)if(!this.H.stands(f.x+(h.x-f.x)/d*m,f.z+(h.z-f.z)/d*m,.15))return false;return true}
 began(n){this.goal=null;if(n==='spear'){const s=this.hand||this.spears.find(s=>s.mode==='back');s.mode='held';this.flies=s}if(n==='three'){if(this.hid>=0)this.ferns[this.hid].moves=1}if(n==='change')this.H.tell('chaff',{})}
 faces(A,s){return A.shape==='none'?null:s.to}
 // the three go after him, but slowly
 step(dt){const f=this.f,L=this.W.turn,slow=f.state==='wind'&&f.move==='three'&&this.count>1;L.left=L.right=slow?HUNTER.follows:HUNTER.turn.left;super.step(dt)}
 shape(A,h,s,locked){const q=super.shape(A,h,s,locked);if(q&&f_(this)==='spear'){/* as far as it can fly */let R=A.len;for(let m=.8;m<=A.len;m+=.4)if(!this.H.stands(q.x+Math.sin(q.face)*m,q.z+Math.cos(q.face)*m,.2)){R=Math.max(1.2,m-.3);break}q.R=R}return q}
 strikes(h){super.strikes(h);const f=this.f,n=f.move;if(n==='spear'){const s=this.flies;Object.assign(s,{mode:'flies',x:f.x,z:f.z,a:f.face,R:this.hit.R,k:0});this.H.tell('throws',{})}else if(n==='change'){const was=this.hid;this.to=this.pick(h);if(was>=0){this.ferns[was].moves=1.2;this.H.tell('leaves',{i:was})}this.hid=-1;this.out_=0;this.hurt_=false}}
 // the spear is where it is; a thrust is there at once; and while the chaff flies he is off
 blow(dt,h){const A=this.A,f=this.f,q=this.hit,n=f.move;if(n==='spear'){const s=this.flies,u=q.R*cl(f.st/A.out);s.k=u;this.meets(h,{...q,r:Math.max(0,u-q.R*dt/A.out-1.2),R:u});return}if(n==='three'){this.meets(h,q);return}
  if(n==='change'&&this.to>=0){const g=this.ferns[this.to],a=Math.atan2(g.x-f.x,g.z-f.z),was={x:f.x,z:f.z},v=HUNTER.hidden*cl(f.st/.3);f.face+=turn(a,f.face)*Math.min(1,dt*12);/* its last picture is already his first as a runner, and the step itself moves him in it: moved here as well he went two lengths in one, 11.6 m/s */if(f.st<A.out){f.x+=Math.sin(a)*v*dt;f.z+=Math.cos(a)*v*dt}f.vx=Math.sin(a)*v;f.vz=Math.cos(a)*v;this.H.keep(f,f.r*.8,was)}}
 ends(h){const f=this.f,n=f.move,q=this.hit;if(n==='spear'){const s=this.flies,R=q.R-.15;Object.assign(s,{mode:'stuck',x:q.x+Math.sin(q.face)*R,z:q.z+Math.cos(q.face)*R,a:q.face});this.H.tell('sticks',{x:s.x,z:s.z})}const vx=f.vx,vz=f.vz;super.ends(h);if(n==='change'&&f.state==='hunt'){f.vx=vx;f.vz=vz}}
 follows(h){const n=this.f.move;if(n==='three'&&this.count<3){this.count++;return{n,wind:HUNTER.moves.three.wind}}if(n==='spear'&&this.low&&this.spears.some(s=>s.mode==='back')&&!h.out)return{n,wind:HUNTER.moves.spear.again};return null}
 rests(sec){const n=this.f.move;/* he has shown himself: after the thrusts he goes */if(n==='three'){this.hurt_=true;if(this.hid>=0){this.ferns[this.hid].moves=1;this.hid=-1;this.out_=0}}super.rests(sec)}
 over(m){const was=this.f.state;super.over(m);if(was==='fetch')this.f.cool=Math.min(this.f.cool,.25)}
 seized(...a){const r=super.seized(...a);if(r&&this.hid>=0){this.ferns[this.hid].moves=1;this.hid=-1}return r}
 dies(){const s=this.hand,f=this.f;if(s)Object.assign(s,{mode:'lies'});for(const q of this.spears)if(q.mode==='flies')Object.assign(q,{mode:'stuck',x:q.x+Math.sin(q.a)*q.k,z:q.z+Math.cos(q.a)*q.k});super.dies();this.hid=-1}
 // he may leave off: in his coat, with what is his. Then he is at home where he sits
 get still(){return this.f.state==='hunt'&&this.to<0&&!this.lost.length&&(this.hid>=0||this.bare)}
}
const f_=m=>m.f.move;
