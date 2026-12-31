// ONE CREATURE of a roaming place: how it goes, looks, strikes, is hurt, thrown, frozen, burnt and dies. What kind it is stands in one small table (the fields are explained in ROAM.md); what it wants is its pack's affair (roam-pack.js). No three.js in here: its body is whatever the kind makes, with place, play, pace and step.
//   order   what the pack wants of it: {x,z,pace:'walk'|'run',stop,look:'hero'|angle|null} go there, or {pose:'idle'|'rest'|'feed'|'watch',look} stay
//   state   stay go | alert strike hurt fly down up | dead. In the first two it is free and does what it is ordered; the others end by themselves
import {step as slid,KNOCKBACK,GROUND} from './hit-force.js';import {attackOf,meets,comes} from './roam-attack.js';import {len as hyp} from './len.js';
const cl=(x,a=0,b=1)=>Math.max(a,Math.min(b,x)),ss=(a,b,x)=>{x=cl((x-a)/(b-a));return x*x*(3-2*x)},turn=(a,b)=>Math.atan2(Math.sin(a-b),Math.cos(a-b));
// words of a table that has none for it: the first of its others
const ELSE={rest:'idle',feed:'idle',watch:'idle',glide:'run',circle:'walk',land:'up',up_:'alert',tipped:'hurt',step:'hurt',alert:'watch',up:'hurt',down:'die',fly:'hurt',run:'walk'};
// made once and used by all, one after the other: twenty-four of them would leave a heap of these behind in every picture
const AT={x:0,z:0},WAS={x:0,z:0},GO=[0,0,null],KEEP={keep:true},FROM={keep:true,from:0};
export const KIND={ // what a table that says nothing about it gets
 r:.32,h:1.6,hp:60,light:false,apart:.9,pace:{walk:1.4,run:4.8,turn:6,quick:12},
 sight:{far:11,arc:1.15,near:3},poise:.18/* a blow that takes this much of its health spoils what it was about to do */,
 lies:6,sinks:1.6,down:.45,fade:.18};
export const HERO=.42;
// one who flies. height: metres it circles at   reach: above that no weapon meets it   up, down: seconds to take off and to come down   lies: seconds it lies when struck out of the air   dips: how high it goes over the ground in a dive
export const FLY={height:3,reach:1.8,up:.6,down:.7,lies:1.6,pace:8,dips:.6,ring:6.5};
let count=0;
export class Beast{
 constructor(W,kind,id){this.W=W;this.K=kind;this.id=id;this.n=++count;this.x=this.y=this.z=this.face=0;this.v=0;this.size=1+(W.rnd()-.5)*2*(kind.varies??.05);this.max=this.hp=kind.hp;this.lives=true;this.stands=true;this.state='stay';this.t=0;this.cool=W.rnd()*.8;this.waited=0;this.order=null;this.b=null;this.clip='';this.saved=0;this.iced=false;this.caught=0;this.now=null;this.winged=false;this.high=0;this.lame=false;this.absent=false;this.due=null;this.keptX=this.keptZ=this.keptT=NaN;this.ang_=this.dist_=0/* how he has it on the hero, as the pack last looked (roam-pack.js: hunt) */;
  /* all that will ever be written on it is there from the first moment, empty: for animals of one shape the browser needs half the time and a quarter of the memory it needs when each grows in its own way (same.mjs cost) */this.speed=this.asks=this.foot=this.sure=this.kept=0;this.F=this.fly=this.grounded=this.aloft=this.side=this.across=this.way=this.wait=this.up_=this.told=this.landed=this.part=this.spot=this.runs=this.hits=this.came=this.done_=this.blows=this.from_=this.slide=this.till=this.fell=this.tipped=this.went=this.done=this.cut=this.still=this.comes=this.tired=this.seat=this.sat=this.out=this.shift=this.role=this.pack=this.herd=this.voice=this.doom=this.rot=this.meat=this.mate=undefined;this.A=(kind.attacks_??=kind.attacks.map(attackOf));if(kind.fly)this.F={...FLY,...kind.fly};const q=this,K=kind;
  this.target={id,q,get x(){return q.x},get y(){return q.y+q.high},get z(){return q.z},r:K.r,get h(){return(q.lies?.45:1)*K.h*q.size},get hp(){return Math.max(0,q.hp)},max:K.hp,get open(){return q.open},/* the relics lay their own word over a copy of it (weapons-skills.js: bare) */set open(v){Object.defineProperty(this,'open',{value:v,writable:true,configurable:true,enumerable:true})},...K.light?{light:true}:K.boss?{}:{small:true},hurt:b=>q.hurt(b),burn:d=>q.burn(d),parried:s=>q.parried(s),thrown:b=>q.shaken(b)};
  /* a long body is more than one place to be struck, over one health: bodies:[{ahead,r,h}] */this.targets=K.bodies?K.bodies.map((o,i)=>Object.defineProperties(Object.create(this.target),{id:{value:i?id+':'+i:id,enumerable:true},one:{value:id,enumerable:true},x:{get:()=>q.x+Math.sin(q.face)*o.ahead},z:{get:()=>q.z+Math.cos(q.face)*o.ahead},r:{value:o.r},h:{get:()=>(q.lies?.45:1)*o.h*q.size}})):[this.target]}
 // he has a good moment on it: after its blow, and as long as it lies
 get open(){return this.state==='strike'?!!this.now?.opens&&this.t>this.now.wind+this.now.strike:!!this.K.open&&(this.tipped||this.state==='down')}
 // can a weapon come at it: here, and not up in the air
 get there(){return this.lives&&this.stands&&!this.absent&&!(this.high>(this.F?.reach??9))}
 // how high it is just now, thrown or on the wing
 // one that flies is off the ground, also while it is only just going up: whatever strikes it then, it falls from there
 get aloft_(){return this.winged||!!this.F&&this.high>.3}
 get up(){const f=this.state==='fly'&&this.fly;return f?Math.max(0,f.up-(GROUND.mid-GROUND.lies)*cl(1-f.t/.22)):this.high}
 // good ground under it, to come down on
 get firm(){const {W}=this;return W.y(this.x,this.z)!==null&&W.on(this.x,this.z,.3)}
 // a blow of its own that has not come down yet
 get threat(){return this.state==='strike'&&!this.landed}
 get free(){return this.lives&&!this.iced&&!(this.caught>0)&&(this.state==='stay'||this.state==='go')&&!this.absent}
 get striking(){return this.state==='strike'}
 // on the ground, or in the air: nobody stands on him there
 get lies(){return this.state==='fly'||this.state==='down'||this.state==='dead'}
 go(s){this.state=s;this.t=0}
 // the clip for a word of the table, or the first of the others it has. Not begun again when it runs already
 act(word,o={}){const M=this.K.moves||{},c=M[word]??M[ELSE[word]]??M.idle;if(o.keep&&this.clip===c)return;this.clip=c;this.b?.play(c,{fade:this.K.fade,...o})}
 pose(role='idle'){this.go('stay');this.role=role;this.act(role,{from:this.W.rnd()*3,fade:0});this.b?.place(this.x,this.y,this.z,this.face);this.b?.step(0)}

 /* ---- one moment ---- */
 // the near ones every picture, the others more seldom and then all of it at once. far: metres from the hero
 tick(dt,far){if(this.absent)return false;this.saved+=dt;const e=this.lives&&this.free?far<21?0:far<32?.05:far<48?.16:.5:far<32?0:.1;if(this.saved<e)return false;dt=Math.min(this.saved,.5);this.saved=0;this.step(dt);return true}
 step(dt){const {W,K,b}=this,own=K.own;this.waited+=dt;this.t+=dt;this.cool=Math.max(0,this.cool-dt);if(this.iced){if(this.fly&&!this.still)this.flies(dt);return}if(this.caught>0){this.caught-=dt;b?.step(dt*.25);if(this.caught<=0&&this.lives)this.free_();return}
  if(!this.lives)return own?.dies?undefined:this.lain(dt);
  let vx=0,vz=0,look=null;const S=this.state,h=W.hero,dx=h.x-this.x,dz=h.z-this.z,d=hyp(dx,dz)||.01,to=Math.atan2(dx,dz),held=own?.held?.(this,dt);
  if(held){vx=held[0]/Math.max(dt,1e-4);vz=held[1]/Math.max(dt,1e-4)}
  else if(S==='alert'){if(this.t<this.wait){/* he has not taken it up yet */}else{if(!this.up_){this.up_=true;this.act('alert');W.say?.('alert',this)}look=to;if(this.t>this.wait+(this.K.alert??.45))this.free_()}}
  else if(S==='strike'&&this.now.times){const A=this.now,E=A.wind+A.strike;/* the lock: from here on the place is fixed */if(this.t<A.wind-A.lock)look=to-(A.turned||0);else if(!this.spot){this.spot=[h.x,h.z];if(this.winged&&A.shape==='lane')this.runs=this.room(A)}const n=this.t<A.wind?0:this.t<E?1:2;if(this.part!==n){this.part=n;const c=A.clips?.[n];if(c)this.b?.play(c,{fade:n?.05:K.fade})}if(!this.told&&this.t>A.wind-.12){this.told=true;W.say?.('swipes',this)}
   const u=Math.min(this.t,E)-Math.max(this.t-dt,A.wind);/* so much of this moment is strike */if(u>0){if(A.shape==='lane'){const v=Math.min((A.length-(A.nose??.5))/A.strike*u,this.winged?this.runs:9e9)/dt;this.runs-=v*dt;vx=Math.sin(this.face)*v;vz=Math.cos(this.face)*v}else if(A.shape==='spot'){const left=Math.max(E-(this.t-dt),dt),q=u/dt;vx=(this.spot[0]-this.x)/left*q;vz=(this.spot[1]-this.z)/left*q}else if(A.step){const v=A.step/A.strike*u/dt;vx=Math.sin(this.face)*v;vz=Math.cos(this.face)*v}}else if(A.slides&&this.t>E&&this.t<E+.35){vx=Math.sin(this.face)*A.slides/.35;vz=Math.cos(this.face)*A.slides/.35}
   const k=cl((this.t-A.wind)/A.strike);if(this.winged){/* it comes down out of the air, and stays down */if(this.t>A.wind)this.high=this.t<E||!this.firm?this.from_+(this.F.dips-this.from_)*ss(0,.42,k):Math.max(0,this.high-dt*2);else this.from_=this.high;if(this.t>E&&this.high<=0)this.winged=false}else if(A.high)this.high=k>0&&k<1?4*A.high*k*(1-k):0;
   this.blows=A}
  else if(S==='strike'){const A=this.now,H=A.hits??=[].concat(A.hit),i=this.hits,at=H[i]??1e9,first=H[0],lock=A.lock??.16;if(this.t<at-lock)look=to;/* he comes along with it */const w=A.over??.20,k=ss(first-w,first,this.t);if(A.step&&k>this.came){const go=Math.min(A.step*(k-this.came),Math.max(0,d-K.r-HERO*.7));vx=Math.sin(this.face)*go/dt;vz=Math.cos(this.face)*go/dt;this.came=k}
   if(!this.told&&this.t>first-.12){this.told=true;W.say?.('swipes',this)}while(this.t>=(H[this.hits]??1e9)){this.hits++;if(this.hits>=H.length)this.landed=true;this.bites(A,to,d)}if(this.t>=A.len){const r=A.rest||[1,2];this.cool=r[0]+(r[1]-r[0])*W.rnd();this.now=null;this.free_()}}
  else if(S==='hurt'){const s=this.slide;if(s){const k=slid(this.t)-slid(this.t-dt);vx=s[0]*k/dt;vz=s[1]*k/dt;if(this.t>KNOCKBACK.step)this.slide=null}if(this.t>=this.till)this.free_()}
  else if(S==='fly')return this.flies(dt);
  else if(S==='rise'){look=to;this.high=ss(this.F.up*.4,this.F.up,this.t)*.9;if(this.t>=this.F.up){this.winged=true;this.aloft=0;this.go('go')}}
  else if(S==='land'){this.high=this.from_*(1-ss(0,this.F.down,this.t));if(this.t>=this.F.down){this.high=0;this.winged=false;this.grounded=0;this.free_()}}
  else if(S==='down'){if(this.t>=(this.till||K.down)){this.go('up');this.act('up');this.till=K.rises??.55}}
  else if(S==='up'){if(this.t>=this.till)this.free_()}
  else{const g=this.obeys(dt,to);vx=g[0];vz=g[1];look=g[2]}
  if(this.winged){this.aloft+=dt;if(this.state==='stay'||this.state==='go')this.high+=cl(this.F.height-this.high,-5*dt,5*dt)}else this.grounded=(this.grounded||0)+dt;const D=K.pace.dry,T=D&&W.water?.(this.x,this.z)>D.beyond?D.turn:K.pace.turn;if(look!==null)this.face+=cl(turn(look,this.face),-T*dt,T*dt);this.v=hyp(vx,vz);this.moves(vx,vz,dt);if(this.blows){this.strikes_(this.blows,dt);this.blows=null}
  b?.place(this.x,this.y+this.high,this.z,this.face);b?.step(dt);own?.step?.(this,dt)}
 // how far a dive may carry it: not beyond the last good ground on its way
 room(A){const l=A.length-(A.nose??.5),S=Math.sin(this.face),C=Math.cos(this.face),{W}=this,good=s=>W.y(this.x+S*s,this.z+C*s)!==null&&W.on(this.x+S*s,this.z+C*s,.3);for(let s=l;s>0;s-=.4)if(good(s))return s;return l}
 free_(){this.go('stay');this.act(this.pack?.mode==='calm'?this.role||'idle':'idle',{fade:.2});this.speed=0;this.up_=false;this.tipped=false}
 // where it goes to do as it was told: always the way it looks, round what stands there
 obeys(dt,to){const o=this.order,{W,K}=this,P=K.pace;let want=0,look=null,side=false;if(o&&o.x!==undefined){const ex=o.x-this.x,ez=o.z-this.z,e=hyp(ex,ez);if(e>o.stop+(this.state==='go'?0:.25)){const run=o.pace==='run',full=(this.winged?this.F.pace:run?W.water?.(this.x,this.z)<0?P.wade??P.run:P.run:P.walk)*this.size;want=full*cl(e/(run?1.1:.6),.4,1);if((this.asks=(this.asks||0)-dt)<=0){const w=W.line(this.x,this.z,o.x,o.z)?null:W.path(this.x,this.z,o.x,o.z);if(w!==undefined){this.way=w;this.asks=.35+W.rnd()*.25}}if(this.winged)this.way=null;const w=this.way,a=w?Math.atan2(w[0]-this.x,w[1]-this.z):Math.atan2(ex,ez);side=!!o.side&&!!K.moves?.circle&&!this.winged&&e<5;if(side){/* sideways round him, its eyes on him */look=to;this.across=a}else{look=a;want*=Math.max(.12,Math.cos(turn(a,this.face)))}}else if(o.look==='hero')look=to;else if(o.look!==null&&o.look!==undefined)look=o.look}
  else if(o)look=o.look??null;
  this.speed=(this.speed||0)+cl(want-(this.speed||0),-P.quick*dt,P.quick*dt);const s=this.speed,goes=s>.12;if(goes){this.state='go';const run=s>(P.walk+P.run)/2&&!!K.moves?.run;this.act(this.winged?'glide':side?'circle':run?'run':this.lame&&K.moves?.lame?'lame':'walk',KEEP);this.b?.pace?.(cl(s/((run?K.stride?.run:K.stride?.walk)??s)/this.size,.4,3));if((this.foot=(this.foot||0)+s*dt)>(K.steps??1.1)){this.foot=0;W.say?.('steps',this,{run})}}
  else{const pose=o?.pose??(this.winged?'glide':this.pack?.mode==='calm'?this.role:o?.look==='hero'?'ready':'idle'),w=K.moves?.[pose]?pose:'idle';if(this.state!=='stay'){this.state='stay';this.b?.pace?.(1)}FROM.from=W.rnd();this.act(w,FROM)}
  const a=side?this.across:this.face;GO[0]=Math.sin(a)*s;GO[1]=Math.cos(a)*s;GO[2]=look;return GO}
 // the others and the hero stand in the way, and the ground ends somewhere
 moves(vx,vz,dt){const {W,K}=this;if(this.winged){/* nothing stands in its way up there */this.x+=vx*dt;this.z+=vz*dt;const y=W.y(this.x,this.z);if(y!==null)this.y+=(y-this.y)*(1-Math.exp(-dt*4));return}for(const o of W.near(this)){const x=this.x-o.x,z=this.z-o.z,l=hyp(x,z),m=(K.apart+o.K.apart)/2;if(l<m&&l>1e-3&&!o.lies){const k=(m-l)*7+(l<m*.62?(m*.62-l)*.7/Math.max(dt,.008):0);/* nobody goes through another */vx+=x/l*k;vz+=z/l*k}}
  /* it stands, and nothing pushed it from there just before: the walls are not asked again (once a second they are, should somebody have moved one) */const still=vx===0&&vz===0;if(!(still&&this.x===this.keptX&&this.z===this.keptZ&&W.t<this.keptT)){
  const n=Math.max(1,Math.ceil(hyp(vx,vz)*dt/.3)),at=AT,w=WAS;at.x=this.x;at.z=this.z;for(let i=0;i<n;i++){w.x=at.x;w.z=at.z;at.x+=vx*dt/n;at.z+=vz*dt/n;W.keep(at,K.r+.06,w);const y=W.y(at.x,at.z);if(y===null||Math.abs(y-this.y)>.6){at.x=w.x;at.z=w.z;break}}if(still&&at.x===this.x&&at.z===this.z){this.keptX=at.x;this.keptZ=at.z;this.keptT=W.t+1}this.x=at.x;this.z=at.z}const y=W.y(this.x,this.z)??this.y;this.y+=(y-this.y)*(1-Math.exp(-dt*14))}
 // he walks into it: it gives way, a heavy one less than he does
 pushed(dt){const {W,K}=this,h=W.hero;if(h.held||this.lies||this.high>1||this.absent||!this.lives||this.state==='strike'&&this.K.heavy)return;const x=this.x-h.x,z=this.z-h.z,l=hyp(x,z)||.01,o=HERO+K.r*.8-l;if(o<=0||Math.abs(this.y-h.y)>1.2)return;const roll=h.rolls;if(this.iced||K.heavy){if(!roll)W.shove(-x/l*Math.min(o,dt*5),-z/l*Math.min(o,dt*5));return}const k=Math.min(1,dt*(roll?6:14)),w=WAS,at=AT;w.x=this.x;w.z=this.z;at.x=this.x+x/l*o*k;at.z=this.z+z/l*o*k;W.keep(at,K.r,w);this.x=at.x;this.z=at.z;if(h.free)W.shove(-x/l*o*k*.15,-z/l*o*k*.15)}

 /* ---- its blow ---- */
 // which of its attacks fits where he stands now
 pick(){const {W}=this,h=W.hero,dx=h.x-this.x,dz=h.z-this.z,d=hyp(dx,dz),off=Math.abs(turn(Math.atan2(dx,dz),this.face));if(Math.abs(h.y-this.y)>.9||this.winged&&this.high<this.F.height*.7)return null;const wet=this.W.water?.(this.x,this.z)??0,L=this.A.filter(A=>!!A.air===this.winged&&d<=(A.from??A.reach)&&d>=(A.near??0)&&(A.turned?Math.abs(turn(Math.atan2(dx,dz),this.face+A.turned))<(A.aim??.6):off<comes(A,this.K.pace.turn))&&(!A.air||!W.seen||W.seen(this.x,this.y+this.high+this.K.h/2,this.z,.1))&&!(A.wet!==undefined&&wet>A.wet)&&!(A.lame===false&&this.lame));return L.length?L[L.length*this.W.rnd()|0]:null}
 strikes(A){this.landed=false;this.spot=null;this.part=-1;this.done_=false;this.now=A;this.hits=0;this.came=0;this.told=false;this.speed=0;this.go('strike');this.clip='';if(!A.clips)this.b?.play(A.clip,{fade:A.fade??.14,speed:A.speed??1});this.b?.pace?.(A.speed??1);this.W.say?.('draws',this,{attack:A})}
 // a blow of the move tables: asked at every moment it can meet him
 strikes_(A){const h=this.W.hero,E=A.wind+A.strike;if(!this.done_&&(A.shape==='lane'?this.t>A.wind&&this.t<=E+.02&&this.high<1.6:this.t>=A.lands)){const yes=!h.down&&Math.abs(h.y-this.y)<=1&&meets(A,this,h,this.spot);if(yes||A.shape!=='lane'){this.done_=this.landed=true;this.W.note?.('lands',{id:this.id,yes});if(yes){const to=Math.atan2(h.x-this.x,h.z-this.z);this.wounds(A,A.shape==='lane'?this.face:to)}}}
  if(this.t>E)this.landed=true;if(this.t>=A.len){const r=A.cool||[.4,1.2];this.cool=r[0]+(r[1]-r[0])*this.W.rnd();this.now=null;this.high=this.winged?this.high:0;this.free_()}}
 wounds(A,to){const {W}=this,h=W.hero;if(h.safe){W.note?.('through',{id:this.id});return}if(W.wound(Math.sin(to),Math.cos(to),{big:A.big??.4,dmg:A.dmg,from:this.id,again:false,as:A.as,...A.parry===false&&{guard:false}},A))W.say?.('wounds',this)}
 bites(A,to,d){this.W.note?.('lands',{id:this.id});const {W}=this,h=W.hero;if(h.down||d>A.reach+HERO*.5||Math.abs(h.y-this.y)>1||Math.abs(turn(to,this.face))>(A.arc??.75))return;this.wounds(A,to)}
 stops(){this.now=null;this.due=null;if(!this.winged)this.high=0}
 // up, if it can still fly, and down again
 takesOff(){if(!this.F||this.lame||this.winged||!this.free)return false;this.go('rise');this.act('up_',{fade:.1});this.W.say?.('takes off',this);return true}
 lands(){if(!this.winged||!this.free||!this.firm)return false;this.from_=this.high;this.go('land');this.act('land',{fade:.1});return true}
 parried(){if(!this.lives||this.state==='fly')return;this.stops();this.cool=1.6;this.staggers(.5)}

 /* ---- the others hear it ---- */
 alerted(wait,first){if(!this.lives||this.iced)return;if(['fly','down','up','strike','rise','land'].includes(this.state)||!this.free)return;this.wait=first?0:wait;this.up_=false;this.go('alert')}

 /* ---- it is hurt ---- */
 // b: a blow of the weapons, measured (hit-force.js: b.push)
 hurt(b){if(!this.lives)return;/* one stroke that goes through both halves of a long body costs it once (steel meets every part by itself: weapons.js) */if(this.K.bodies){const c=this.cut;if(c&&b.strike&&(c.strike===b.strike||b.strike.id!==undefined&&c.strike?.id===b.strike.id&&(c.strike.does==='arc')===(b.strike.does==='arc'))/* the scythe strikes each with a copy of it; the hammer's lightning is no part of its iron */&&c.target!==b.target&&this.W.t-c.t<.5)return;this.cut={strike:b.strike,target:b.target,t:this.W.t}}const own=this.K.own;this.pack?.struck(this);if(own?.hurt)return own.hurt(this,b);const {K}=this,P=b.push,by=b.dmg;this.loses(by);if(this.iced&&(K.shatters??!!K.light)||this.caught>0&&K.light)this.hp=0;const dies=this.hp<=0;this.W.note?.('struck',{id:this.id,dmg:by,hp:Math.max(0,this.hp),share:+(P?.share??0).toFixed(2),metres:+(P?.metres??0).toFixed(1),dies});this.W.say?.('struck',this,{b,dies,p:b.p});if(dies)return this.dies(b);if(this.iced||this.caught>0)return;if(this.aloft_)return this.drops(P?.way||[0,1]);/* on its way through the air: it falls on, and a hard blow throws a heavy one anew */if(this.state==='fly'){if(P?.kind==='thrown'&&!K.light){const up=this.up;this.throws(P);this.fly.up+=up}return}/* it lies: only what throws it takes it from there */if(this.state==='down'&&(K.light||P?.kind!=='thrown'))return;/* one of the light, if it lives, only goes back over its heels (bone-hits.js does so for the dead) */if(K.light&&P?.metres>0){this.stops();this.tipped=!!K.tips;return this.staggers(K.tips||.5,[P.way[0]*Math.min(P.metres,K.back??1.4),P.way[1]*Math.min(P.metres,K.back??1.4)])}/* driven back, and it bites all the same */if(this.now?.firm&&this.t>this.now.wind-this.now.lock&&P?.kind!=='thrown')return;if(P?.kind==='thrown')return this.throws(P);if(P?.metres>0||by/this.K.hp>=this.K.poise){this.stops();this.staggers(.42,P?.metres>0?[P.way[0]*P.metres,P.way[1]*P.metres]:null)}}
 // health lost, by whatever: at half of it one who flies is lame for good
 loses(d){this.hp-=d;if(this.F&&this.hp<=this.K.hp*(this.F.lame??.5))this.lame=true}
 staggers(sec,slide=null){this.fly=null;this.fell=false;this.go('hurt');this.slide=slide;this.till=Math.max(sec,this.K.reels??0);this.act(this.tipped?'tipped':'hurt',{fade:.05});this.cool=Math.max(this.cool,.6)}
 // struck, or frozen, out of the air
 drops(way=[0,0],v=3.2){const up=this.high;this.stops();this.winged=false;this.high=0;this.fell=true;this.go('fly');this.act('fly',{fade:.05});this.fly={v:[way[0]*v,0,way[1]*v],up,t:9,on:false,met:new Set([this.id]),from:[this.x,this.z]};/* over the edge of the ground: it comes down on the nearest that will bear it */if(!this.firm&&this.pack){const q=this.pack.place(this.x,this.z),t=Math.max(.3,Math.sqrt(2*up/GROUND.g));this.fly.to=q;this.fly.v=[(q[0]-this.x)/t,0,(q[1]-this.z)/t]}}
 // one of its own fell against it, or its neighbour died beside it
 bumped(dmg,way){this.loses(dmg);if(this.hp<=0)return this.dies({way});if(this.aloft_)return this.drops(way);this.stops();this.staggers(.6,[way[0]*1.1,way[1]*1.1])}
 flinches({sec=.4,back=.6}={},from){if(!this.free&&this.state!=='alert'||this.winged)return;const x=this.x-from.x,z=this.z-from.z,l=hyp(x,z)||1,c=this.cool;this.stops();this.go('hurt');this.slide=[x/l*back,z/l*back];this.till=sec;this.act('step',{fade:.05});this.cool=Math.max(c,sec)}
 burn(d){if(!this.lives)return;if(this.K.own?.burn){this.pack?.struck(this);return this.K.own.burn(this,d)}this.pack?.struck(this);this.loses(d);if(this.hp<=0)this.dies({way:[0,0],burnt:true})}
 // the ground is stamped away under it (relic-stomp.js). Its harm comes by itself, as a blow
 shaken({k=1}={}){if(this.free||this.state==='strike'){this.stops();this.staggers(.3+.6*k)}}
 // off its feet, as far as the blow was worth; on the way it knocks down whom it meets
 throws(P){this.stops();this.go('fly');this.act('fly',{fade:.05});this.fly={v:[...P.v],up:GROUND.mid-GROUND.lies/* the middle of it falls so far: hit-force.js reckons with that */,t:0,on:false,met:new Set([this.id]),from:[this.x,this.z]};this.face=Math.atan2(-P.way[0],-P.way[1]);this.b?.place(this.x,this.y,this.z,this.face)}
 flies(dt){const {W,K}=this,f=this.fly,n=Math.max(1,Math.ceil(Math.hypot(f.v[0],f.v[1],f.v[2])*dt/.25)),h=dt/n,slow=v=>{const l=hyp(f.v[0],f.v[2]),k=l>0?Math.max(0,l-v)/l:0;f.v[0]*=k;f.v[2]*=k};f.t+=dt;for(let i=0;i<n;i++){const w={x:this.x,z:this.z},at={x:w.x+f.v[0]*h,z:w.z+f.v[2]*h};if(!f.on)f.v[1]-=GROUND.g*h;f.up=Math.max(0,f.up+f.v[1]*h);const y=W.y(at.x,at.z);if(f.to){/* where it comes down is settled */if(hyp(f.to[0]-w.x,f.to[1]-w.z)<=hyp(at.x-w.x,at.z-w.z)+1e-6||f.up<=0){this.x=f.to[0];this.z=f.to[1];this.y=W.y(this.x,this.z)??this.y;f.to=null;f.v[0]=f.v[2]=0}else{this.x=at.x;this.z=at.z}}else if(y===null||y>this.y+f.up+.6||!W.on(at.x,at.z,.1)&&f.up<1.6){/* a wall, or where the ground ends: there it drops */f.v[0]*=-.2;f.v[2]*=-.2;W.say?.('wall',this,{v:hyp(f.v[0],f.v[2])})}else{this.x=at.x;this.z=at.z;f.up=Math.max(0,f.up+this.y-y);this.y=y}
   if(f.up<=0&&f.v[1]<=0){if(!f.on){f.on=true;W.say?.('lands',this,{v:-f.v[1]});if(this.lives)this.act('down',{fade:.08});slow(-GROUND.drag*(1+GROUND.bounce)*f.v[1])}f.v[1]=0;slow(GROUND.drag*GROUND.g*h)}
   if(!f.on||hyp(f.v[0],f.v[2])>3)for(const o of W.near(this))if(!f.met.has(o.id)&&o.lives&&!o.lies&&!o.iced&&hyp(o.x-this.x,o.z-this.z)<K.r+o.K.r+.15&&f.up<1.1){f.met.add(o.id);const l=hyp(f.v[0],f.v[2])||1;o.pack?.struck(o);if(o.K.own?.bowled)o.K.own.bowled(o,[f.v[0]/l,f.v[2]/l],this);else o.bumped(K.bowls||0,[f.v[0]/l,f.v[2]/l]);W.note?.('bowled',{id:o.id,by:this.id})}}
  this.b?.place(this.x,this.y+Math.max(0,f.up-(GROUND.mid-GROUND.lies)*cl(1-f.t/.22)),this.z,this.face);this.b?.step(this.iced?0:dt);if(f.on&&hyp(f.v[0],f.v[2])<.5){this.went=hyp(this.x-f.from[0],this.z-f.from[1]);this.fly=null;if(this.iced&&this.fell&&this.lives){/* frozen in the air, and broken on the ground */this.fell=false;return this.dies({way:[0,0],burnt:true})}if(this.lives){this.go('down');this.till=this.fell&&this.F?this.F.lies:K.down;this.fell=false}else{this.go('dead')}}}
 // it dies: thrown by the last blow, or where it stands
 dies(b){const {W}=this,up=this.up;this.due=null;this.hp=0;this.lives=this.stands=false;this.iced=false;this.caught=0;this.stops();W.note?.('kill',{id:this.id,burnt:!!b.burnt});W.say?.('dies',this,{b});W.killed?.(this);if(this.K.own?.dies)return this.K.own.dies(this,b);if(up>.3&&!(b.push?.metres>.5))this.drops(b.way?[...b.way]:[0,0],2);else if(b.push?.v&&b.push.metres>.5&&!b.burnt){this.throws(b.push);this.fly.up+=up}else this.go('dead');this.winged=false;this.high=0;this.act('die',{fade:.08})}
 lain(dt){if(this.state==='fly')return this.flies(dt);const K=this.K,t=this.t-K.lies;if(t>0){/* the ground takes it */const k=cl(t/K.sinks);this.b?.place(this.x,this.y-k*k*K.h*.9,this.z,this.face);if(k>=1){this.done=true;this.b?.hide?.();return}}else this.b?.place(this.x,this.y,this.z,this.face);if(this.t<3||t>0)this.b?.step(dt)}
 // whole again, only ever at home (roam-pack.js: calm)
 mends(){this.hp=this.max;this.lame=false;this.K.own?.mends?.(this)}

 /* ---- frozen, held (fight-foe.js) ---- */
 ices(){if(this.high>.3)this.drops([0,0],0);else this.stops();this.landed=true;/* its turn is free again */this.iced=true;this.v=this.speed=0;if(this.fly)this.fly.v=[0,Math.min(0,this.fly.v[1]),0];this.K.own?.ices?.(this)}
 // stopped where it is, in the air as well: Fate takes it from there (fate-execute.js)
 stills(){this.stops();this.landed=this.iced=this.still=true;this.v=this.speed=0;this.K.own?.ices?.(this)}
 melts(){this.iced=this.still=false;if(this.lives&&this.state==='strike'&&!this.now)this.free_()}
 thaws(){this.iced=this.still=false;if(this.fly)return;if(this.lives){this.stops();this.cool=Math.max(this.cool,.7);if(!['down','up'].includes(this.state))this.free_()}}
 // the Hanged Man's Hand: as long as the fingers are shut it is said again every moment
 seized(){if(!this.lives||this.state==='fly')return false;if(this.high>.3){/* pulled out of the air: it falls, and is held where it lies */this.drops([0,0],0);return false}if(!(this.caught>0)){this.stops();this.landed=true;if(this.winged){this.winged=false;this.high=0}this.act('hurt',{fade:.1})}this.caught=.12;return .6}
 reels(k){if(this.free||this.striking)this.staggers(Math.min(1.4,k||.6))}
}
