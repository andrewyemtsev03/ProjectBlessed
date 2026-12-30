// THE STING-TAILED BEAST (id: scorpion). Its rules, plain numbers without a renderer: fight-scorpion.js puts them into the fight, tools/vista/scorpion/test.mjs proves them. Seven metres long, on four legs, without eyes, the tail of a scorpion over its back.
// What it does. All of it is warned of for a long time, is answered by a roll in time, and stands still for a moment before it comes:
// It has three phases (phases: below 60 and below 25 of 100 of its health). Into each it goes with a roar, at once, whatever it was about to do; and what is meant for those who crowd it follows right after.
//  snap     its jaws: a short lunge straight ahead. From the second phase on a second one follows
//  rake     a claw across before it, then the other
//  lash     the tail, low, round its root, over rear and hind flanks: for him who stays there
//  sting    the tail comes down where he stands. In stone it sticks and lies open for a while; in sand it is free sooner. What it leaves in him is poison, as the serpent's fire: a roll ends it
//  crouch   the pounce: it leaps to where he stood
//  brace    a short charge. From the second phase on also (stampede) one across the whole arena, that ends in a skid; whoever stands so that it runs into a column has it at his feet for two seconds. In the last phase it comes about and runs once more
//  gape     it creeps close with its jaws wide open and grabs: held, shaken, thrown away. For him who stays before its head
//  coil     (whirl) it throws itself round once in the air, the tail low and long all round it. Second phase
//  sting    second phase also three times running, each where he stands then, and only the last one sticks
//  rear     the tail stands high over it and shakes, then the sting goes into the ground: fissure, a crack runs out of the hole toward him (three in the last phase); quake, rings of bursting stone run outward, two in the last phase. Poison comes up with it
//  dig      it digs up the sand with both forepaws until it stands in a cloud, and what comes next comes out of that
//  crouch   in the second phase it leaps twice, in the last three times
// links: how many blows may follow one another with hardly a pause; after the last of them it stands open for longer. greed: who goes on cutting while it stands open is answered sooner
// Metres, seconds, radians; +y up; face as everywhere: atan2(x,z). ahead: along its face, side: to its left. Its origin is on the ground in the middle between its paws.
export const SHAPE={r:1.15/* its girth in the middle, for bumping into it */,bumps:[{ahead:1.5,r:.85},{ahead:-1.35,r:.9},{ahead:3,r:.5}]/* and before and behind */,
 // where a blow finds it: {ahead, side, up, r, h, takes: how much of a blow counts there}. All of them share one health
 zones:{body:{ahead:1,side:0,up:0,r:1.1,h:2.4,takes:1},haunch:{ahead:-1.1,side:0,up:0,r:1.1,h:2.3,takes:1},head:{ahead:3.05,side:0,up:.55,r:.6,h:1.5,takes:1.2},tail:{ahead:-2.6,side:0,up:1.6/* who steps through it or burns the ground passes below */,r:.6,h:1.8,takes:.8/* chitin */}},
 paw:1.75/* so far ahead its forepaws stand */,nose:3.8,tail:{stuck:1.5/* so much counts a blow on it while the sting is in the ground */,back:.9/* the lowest place of it lies so far before the sting, towards its body */,r:.6,h:1.7}};
export const SCORPION={hp:3500,phases:[{from:1,cool:1.65,wind:1,walk:1,turn:1,link:0,links:0},{from:.6,cool:.95,wind:.92,walk:1.2,turn:1.12,link:.45,links:1},{from:.25,cool:.95,wind:.86,walk:1.35,turn:1.25,link:.85,links:2}],roar:{len:2.1,at:.62/* s in it: from then on it is heard */},linked:{rest:.42/* so much of its rest is left between two blows of a chain */,cool:.10,after:.55/* s longer after the last */},greed:{most:4/* strokes while it stands open */,within:2.6,hurry:.35/* s sooner it strikes again for every stroke it takes between two blows */},see:9.5,walk:3.2,turn:1.75/* rad/s. Who runs round it close by at 4.6 m/s is as fast: when he has kept to its flank for so long (s), it whips round after him */,flank:{off:1.1,after:.9,turn:2.5,lash:.5/* so long by its tail, and that comes */},near:4.7/* so far from him it stops: his blade reaches its head from there */,wake:1.5,
 snap:{to:5.8,off:.55,reach:5.4/* when it lunges as far as it can */,from:1.4,half:.13,go:1.5/* it lunges */,wind:.80,lock:.30,out:.14,rest:1.05,dmg:27,push:1,again:.72},
 rake:{to:5.2,off:.95,ahead:1.5/* its claw turns round its shoulders */,reach:2.85,near:.7,from:1.0,stand:4,step:2.2/* m/s: so near it steps while it lifts the claw */,wind:.95,lock:.38,out:.30,rest:1.15,dmg:23,push:1,wide:.3/* radians of it that hurt at once */,again:.9/* never sooner than he can roll again */},
 lash:{back:2.35/* the root of its tail lies so far behind its middle: the tail turns round that */,reach:5.1,near:1.2,from:1.55/* to either side of straight behind */,wind:1.05,lock:.42,out:.36,rest:1.2,dmg:28,push:1.4,wide:.3},
 sting:{from:2.2,to:7.2,side:.8,off:4.2,step:3.2/* m/s: that far from him it wants to stand */,most:4.9/* farther its tail does not reach */,r:.6/* the ring in which the ground bursts, scorpion-fx.js struck(): not all that cracks */,wind:1.1,lock:.38,out:.1,stuck:1.8,free:.7/* in sand */,pull:.45,dmg:18,push:.45},
 venom:{last:4,every:.5,steps:[2,1]},/* the numbers of the serpent's burn: 12 in 4 seconds */
 pounce:{from:6,to:11.5,off:.6,every:6,wind:1,lock:.42,fly:.44,high:1.5,r:1.6,least:1.5,most:9,rest:1.15,again:.86,hop:.42/* s on the ground before it leaps again */,dmg:30,push:1.6},
 charge:{from:6.3,to:12,off:.35,len:9,half:1.1,front:3.6,wind:1,lock:.42,speed:13,rest:1.15,dmg:28,push:1.7},
 stampede:{from:4.5,off:.5,len:22,least:9,half:1.1,front:3.6,wind:1.2,again:.95,lock:.46,speed:15.5,skid:.62,slide:3.4/* metres it slides on, side on */,rest:1.0,wall:2.2/* s it lies dazed after running into something */,dmg:30,push:1.9,every:11,ring:18.5/* no farther from the middle than that */},
 gape:{to:5.6,off:.6,reach:5.7,from:1.2,half:.16,go:1.9,wind:1.0,lock:.34,step:1.5,out:.18,rest:1.05,dmg:8,bites:3,each:.32,bite:4,toss:10,push:2.2,near:5.3,after:2.4/* s he has stood before its head */,every:9},
 whirl:{to:6.4,wind:1.15,lock:.40,out:.62,rest:1.3,near:3.0,reach:7.0,wide:.34,behind:.12/* radians the tail comes after its hips */,high:.42,dmg:30,push:1.7,every:8},
 triple:{again:.74,lock:.36,pull:.20,from:2.2},
 rear:{wind:1.35,lock:.46,out:.12,far:3.5/* the hole */,stuck:1.7,dmg:22,push:.9},
 fissure:{from:3.2,to:13,off:.6,speed:13,len:14,half:.62,tail:1.1/* so much of it behind its front hurts */,fan:.50/* radians between the three */},
 quake:{to:11,speed:8.6,len:12,band:.55,gap:1.35/* s between two rings */},
 dig:{wind:1.35,last:5.2,r:5.2,walk:1.5,every:16},
 prowl:{till:.75/* s before it may strike again it turns to him */,off:1.2,close:1.5/* radians it turns its flank to him, and nearer than it likes */,speed:.85,out:1.8},/* between two blows it goes round him */
 butt:2.1/* m: so much sooner its middle stops, when its head runs into something */,
 poise:18,firm:16,stagger:.95,leave:30,patience:2.5};
const TAU=Math.PI*2,CALM=new Set(['stalk','snap','rake','lash','sting','prick','stuck','rear','gape','coil','crouch','brace','dig','snapped','raked','lashed','landed','spent','dazed','missed','tossed','whirled','stagger']),ease=k=>k/* quickest in the middle */-.09*Math.sin(TAU*k)/1;
const W=SCORPION,hyp=Math.hypot,cl=(x,a=0,b=1)=>Math.max(a,Math.min(b,x)),turn=(a,b)=>Math.atan2(Math.sin(a-b),Math.cos(a-b));

// a piece of a ring, and .2 m of himself
const inside=(q,X,Z)=>{const x=X-q.x,z=Z-q.z,d=hyp(x,z),o=turn(Math.atan2(x,z),q.face),pad=.2/Math.max(d,.5);return d<=q.R+.2&&d>=q.r-.2&&o>=q.a-pad&&o<=q.b+pad};
export class Scorpion{
 // H, the fight: hero() {x,y,z,face,vx,vz,dodge (seconds in a roll that saves him, else -1),out: lies dead or it is over}, y(x,z) height or null, stands(x,z,r) room for something so wide, stone(x,z) pavement, not sand, keep(p,r,was), route(x,z,X,Z) [x,z] the next way point,
 //  grab() true if it has him now and he hangs in its jaws, frees() lets go of him, both may be left out; safe in hero(): just hurt, nothing else can hurt him yet
 //  wound(x,z,{dmg,big,as,by}) true if it took, harm(n) a little of his health and nothing else, tell(what,data), rnd()
 constructor(H,home=[0,-2,0]){this.H=H;this.home=home;this.f={};this.reset()}
 reset(){const [x,z,face]=this.home;Object.assign(this.f,{x,z,y:this.H.y(x,z)??0,face,hp:W.hp,state:'sleep',st:0,dead:false,r:SHAPE.r,cool:0,poise:0,pcool:0,firm:0,vx:0,vz:0,kx:0,kz:0,pt:0,to:null,out:0,gone:false,air:0});this.clear()}
 clear(){this.off();this.last='';this.hung=this.rear=this.w=0;this.times=0;this.leapt=W.pounce.every;this.pulled=null;this.mire=0;this.len=1;this.venom=0;this.beat=0;this.next=0;this.side=this.way=1;this.phase=0;this.waves=[];this.veil=null;this.links=0;this.ran=this.dug=this.spun=this.grabbed=99;this.front=0;this.greed=0;this.hops=this.stabs=this.laps=0;this.kind='';this.then=null;this.called=false}
 // what warns of a blow. sector {x,z,face,a,b,r,R,lead,p,locked}, lane {x,z,face,half,R,p,locked}, spot {x,z,r,p,locked}: the sting's; land the same: where it will come down; stuck {x,z,stone}: the sting is in the ground
 off(){if(this.has){this.has=false;this.H.frees?.()}this.sector=this.lane=this.spot=this.land=this.stuck=null;this.f.air=0;this.more=this.second=false;this.touched=this.passed=false}
 get fury(){return this.phase>0}
 get P(){return W.phases[this.phase]}
 get wind(){return this.P.wind}
 // the phase its health asks for
 get due(){const k=this.f.hp/W.hp;return k<W.phases[2].from?2:k<W.phases[1].from?1:0}
 get asleep(){return this.f.state==='sleep'}
 get soft(){return['snapped','raked','lashed','stuck','spent','landed','stagger','seized','whirled','missed','tossed','dazed'].includes(this.f.state)}
 go(s,d){const f=this.f;f.state=s;f.st=0;f.to=null;this.H.tell('state',{s,...d})}
 at(z,f=this.f){const s=Math.sin(f.face),c=Math.cos(f.face),b=z.side||0;return[f.x+s*z.ahead+c*b,f.z+c*z.ahead-s*b]}
 // where blows find it now: [{id,x,y,z,r,h,takes,open}]. The body first
 zones(){const f=this.f,Z=SHAPE.zones,T=SHAPE.tail,L=[];if(f.dead)return L;for(const k in Z){let q=Z[k],[x,z]=this.at(q),{r,h,takes}=q,y=f.y+(f.air||0)+q.up,open=this.soft;const S=k==='tail'&&this.stuck;if(S){const a=f.x-S.x,b=f.z-S.z,l=hyp(a,b)||1,m=Math.min(T.back,l*.4);x=S.x+a/l*m;z=S.z+b/l*m;y=this.H.y(x,z)??f.y;({r,h}=T);takes=T.stuck;open=true}L.push({id:k,x,y,z,r,h,takes,open})}return L}
 // the parts of it nobody walks through: [x,z,r], besides the middle
 bumps(){return SHAPE.bumps.map(b=>[...this.at(b),b.r])}

 /* ---- being hit ---- */
 hurt(dmg,x=0,z=0,cold=false){const f=this.f;if(f.dead)return false;f.hp-=dmg;if(f.hp<=0){f.hp=0;this.dies();return true}if(cold)return false;f.poise++;f.pcool=2.2;if(f.state==='stalk')f.cool=Math.max(0,f.cool-W.greed.hurry);if(this.soft&&!['stuck','dazed','stagger','seized'].includes(f.state)){this.greed++;this.sated=W.greed.within;if(this.greed>=W.greed.most&&f.st>.45){this.greed=0;this.links=0;this.over();f.cool=0;this.angry=1.2;return false}}f.kx+=x*.2;f.kz+=z*.2;
  if(f.state==='sleep')this.wakes(.5);else if(f.state==='home')this.go('stalk');else if(f.poise>=W.poise&&f.firm<=0&&(f.state==='stalk'||this.soft&&!['seized','stagger'].includes(f.state)))this.reels(W.stagger);return false}
 burn(dmg){const f=this.f;if(f.dead||this.asleep)return;f.hp=Math.max(1,f.hp-dmg)}
 // the next phase: it lets go of everything and roars
 roars(){const f=this.f;this.off();this.phase=this.due;this.waves.length=0;this.links=0;f.poise=0;f.firm=W.firm;this.called=false;this.go('roar',{phase:this.phase});this.H.tell('fury',{phase:this.phase})}
 wakes(at=0){this.go('wake');this.f.st=at;this.H.tell('wake')}
 dies(){const f=this.f;f.dead=true;this.off();this.venom=0;this.waves.length=0;this.veil=null;f.vx=f.vz=0;this.go('die');this.H.tell('dies')}
 reels(sec){const f=this.f;if(f.dead)return false;this.off();f.poise=0;f.firm=W.firm;this.len=sec;this.go('stagger',{sec});return true}
 // the ground was struck away under it. It is a boss: it reels, and is not thrown. In the air there is no ground under it
 shaken(k){if(['leap','whirl','roar'].includes(this.f.state))return;if(this.asleep)this.H.tell('wake');this.reels(.8+.8*k)}
 parried(sec){if(!['roar','whirl','rush','leap'].includes(this.f.state))this.reels(Math.max(1.1,sec||0))}
 // out of the ice: what it was about to do is off
 thaws(){const f=this.f;if(f.dead)return;f.vx=f.vz=f.kx=f.kz=0;if(!['sleep','wake','home','stalk'].includes(f.state)){this.off();this.go('stalk')}f.cool=Math.max(f.cool,.6)}
 seized(to,k){const f=this.f;if(f.dead||['rush','leap','whirl','skid','roar','worry'].includes(f.state))return false;if(f.state!=='seized'){this.off();this.pulled={x:f.x,z:f.z};this.go('seized')}Object.assign(this.pulled,{X:to.x,Z:to.z,k,left:.12});return true}

 /* ---- the poison in him. Goes on by itself, also while it is frozen; not once either of them is dead ---- */
 poison(dt){if(!(this.venom>0))return;const V=W.venom,h=this.H.hero();if(h.out||h.dodge>=0){this.venom=0;this.H.tell('clean',{rolled:h.dodge>=0});return}this.next-=dt;while(this.next<=1e-6&&this.venom>0){this.next+=V.every;this.H.harm(V.steps[this.beat++%V.steps.length])}this.venom=Math.max(0,this.venom-dt)}
 // the sting met him. A second one begins it anew and does not add to it
 poisons(){this.venom=W.venom.last;this.beat=0;this.next=W.venom.every;this.H.tell('venom')}

 /* ---- one moment ---- */
 step(dt){const f=this.f,H=this.H,h=H.hero(),dx=h.x-f.x,dz=h.z-f.z,d=hyp(dx,dz),to=Math.atan2(dx,dz),w=this.wind;f.st+=dt;f.cool=Math.max(0,f.cool-dt);f.firm=Math.max(0,f.firm-dt);if(f.pcool>0&&(f.pcool-=dt)<=0)f.poise=0;this.leapt+=dt;this.mire=Math.max(0,this.mire-dt);this.ran+=dt;this.dug+=dt;this.spun+=dt;this.grabbed+=dt;this.angry=Math.max(0,(this.angry||0)-dt);if(this.greed>0&&(this.sated-=dt)<=0)this.greed=0;if(this.veil&&(this.veil.t-=dt)<=0)this.veil=null;this.runs(dt,h);
  if(this.due>this.phase&&CALM.has(f.state)&&!f.dead)this.roars();const off=turn(to,f.face);this.front=!h.out&&d<W.gape.near&&Math.abs(off)<W.gape.off?this.front+dt:Math.max(0,this.front-dt*2);
  let face=null,rate=W.turn*this.P.turn,go=null,sp=W.walk*this.P.walk*(this.veil?W.dig.walk:1);const S=f.state;
  if(S==='sleep'){if(!h.out&&d<W.see)this.wakes()}
  else if(S==='wake'){face=to;rate=1.2;if(f.st>=W.wake){this.go('stalk');f.cool=.3}}
  else if(S==='stalk'){if(h.out||this.left(dt,h,d))this.go('home');else{face=to;const P=W.prowl;if(f.cool>P.till&&d<W.near+P.out){/* round him, its flank toward him; the other way round where there is no room */const a=to-this.way*(d<W.near?P.close:P.off),x=Math.sin(a),z=Math.cos(a);if(!H.stands(f.x+x*2.2,f.z+z*2.2,SHAPE.r*.75))this.way=-this.way;go=[f.x+x*3,f.z+z*3];f.pt=0;this.round=true;face=a;rate=1.9;sp*=P.speed}else{if(this.round){this.round=false;f.to=null}if(f.cool>0)rate=1.95;if(d>W.near)go=[h.x,h.z]}/* he hangs on its flank */const K=W.flank;this.hung=d<6&&Math.abs(turn(to,f.face))>K.off?(this.hung||0)+dt:Math.max(0,(this.hung||0)-dt*2);if(this.hung>K.after&&!this.round)rate=K.turn;/* and who stays by its tail does not wait for its next blow */this.rear=this.tails(h,to)?this.rear+dt:0;if(f.cool>0&&this.rear>K.lash&&f.st>K.lash)this.choose(h,d,to,true);if(f.state!=='stalk')return;if(f.cool<=0&&this.mire<=0)this.choose(h,d,to)}}
  else if(S==='roar'){const A=W.roar;if(f.st<A.at){face=to;rate=1.6}if(!this.called&&f.st>=A.at){this.called=true;H.tell('roars',{phase:this.phase})}if(f.st>=A.len){this.go('stalk');f.cool=0;if(!h.out)this.begin(this.phase>1?'quake':d<W.whirl.to?'whirl':'stampede')}}
  else if(S==='home'){const [x,z,a]=this.home,r=hyp(x-f.x,z-f.z);if(!h.out&&!this.away(h)&&d<W.see*1.25){f.gone=false;this.go('stalk');f.cool=.5}else if(r>.5){go=[x,z];face=Math.atan2(x-f.x,z-f.z)}else{face=a;if(f.st>1&&Math.abs(turn(a,f.face))<.1){f.hp=W.hp;f.gone=false;f.poise=0;this.clear();this.go('sleep');H.tell('healed')}}}
  /* the jaws: straight ahead, and it goes with them */
  else if(S==='snap'){const A=W.snap,T=(this.second?A.again:A.wind)*w,locked=f.st>=T-A.lock;if(!locked){face=to;rate=2.1}this.sector={x:f.x,z:f.z,face:f.face,a:-A.half,b:A.half,r:A.from,R:A.reach,lead:0,p:cl(f.st/T),locked};if(f.st>=T){f.X=f.x;f.Z=f.z;this.far=this.room(f.face,cl(d-SHAPE.nose+.4,.3,this.second?1.1:A.go));this.sector.R=A.reach-A.go+this.far;this.strikes('snapping')}}
  else if(S==='snapping'){const A=W.snap,k=cl(f.st/A.out),m=this.far*k;f.x=f.X+Math.sin(f.face)*m;f.z=f.Z+Math.cos(f.face)*m;this.meets(h,this.sector,A,'snap');if(k>=1)this.again('snap','snapped')}
  else if(S==='snapped'){if(f.st>=this.rested(W.snap.rest))this.over()}
  /* a claw goes across, and then the other */
  else if(S==='rake'){const A=W.rake,T=(this.second?A.again:A.wind)*w,locked=f.st>=T-A.lock;if(!locked){face=to;rate=2.1;const o=d-A.stand;if(o>.05){const was={x:f.x,z:f.z},s=cl(o*4,0,1)*A.step*dt;f.x+=dx/(d||1)*s;f.z+=dz/(d||1)*s;H.keep(f,f.r,was)}}const [x,z]=this.at({ahead:A.ahead});this.sector={x,z,face:f.face,a:-A.from,b:A.from,r:A.near,R:A.reach,lead:this.side*A.from,p:cl(f.st/T),locked};if(f.st>=T)this.strikes('raking')}
  else if(S==='raking'){this.across(h,W.rake,'rake');if(f.st>=W.rake.out)this.again('rake','raked')}
  else if(S==='raked'){if(f.st>=this.rested(W.rake.rest))this.over()}
  /* the tail, behind it and beside it */
  else if(S==='lash'){const A=W.lash,T=A.wind*w,locked=f.st>=T-A.lock;/* it puts its hips toward him first */if(!locked){const o=this.behind(h);if(Math.abs(o)>1.1){face=f.face+o-Math.sign(o)*1.1;rate=1.9}}const [x,z]=this.tail();this.sector={x,z,face:turn(f.face+Math.PI,0),a:-A.from,b:A.from,r:A.near,R:A.reach,lead:this.side*A.from,p:cl(f.st/T),locked};if(f.st>=T)this.strikes('lashing')}
  else if(S==='lashing'){this.across(h,W.lash,'lash');if(f.st>=W.lash.out){this.off();this.go('lashed')}}
  else if(S==='lashed'){if(f.st>=this.rested(W.lash.rest))this.over()}
  /* the sting */
  else if(S==='sting'){const A=W.sting,T=(this.second?W.triple.again:A.wind)*w,locked=f.st>=T-(this.second?W.triple.lock:A.lock);if(!locked){face=to;rate=1.8;const m=cl(d,A.from,A.most),a=f.face+cl(turn(to,f.face),-A.side,A.side);this.spot={x:f.x+Math.sin(a)*m,z:f.z+Math.cos(a)*m,r:A.r};/* it steps to where its tail reaches him over its own head */const o=d-A.off;if(Math.abs(o)>.1){const was={x:f.x,z:f.z},s=cl(o,-1,1)*A.step*dt;f.x+=dx/(d||1)*s;f.z+=dz/(d||1)*s;H.keep(f,f.r,was)}}Object.assign(this.spot,{p:cl(f.st/T),locked});if(f.st>=T)this.strikes('stab')}
  else if(S==='stab'){const A=W.sting,P=this.spot;if(f.st>=A.out){const stone=H.stone(P.x,P.z);if(!h.out&&hyp(h.x-P.x,h.z-P.z)<P.r+.2){if(h.dodge>=0)H.tell('through',{by:'sting'});else{const l=hyp(h.x-f.x,h.z-f.z)||1;if(H.wound((h.x-f.x)/l,(h.z-f.z)/l,{dmg:A.dmg,big:A.push,by:'sting',guard:false})){H.tell('hit',{by:'sting'});if(!H.hero().out)this.poisons()}}}this.spot=null;if(this.stabs>0){/* out again at once, and once more */this.stabs--;H.tell('struck',{x:P.x,z:P.z,stone,quick:true});this.stuck={x:P.x,z:P.z,stone};this.go('prick');return}this.stuck={x:P.x,z:P.z,stone};this.len=stone?A.stuck:A.free;H.tell('struck',{x:P.x,z:P.z,stone});this.go('stuck',{stone})}}
  else if(S==='prick'){if(f.st>=W.triple.pull){this.off();this.second=true;this.go('sting',{again:true})}}
  else if(S==='stuck'){if(this.stuck&&f.st>=this.len)this.stuck=null;if(f.st>=this.len+W.sting.pull)this.over()}
  /* the tail stands high, and goes into the ground before it */
  else if(S==='rear'){const A=W.rear,T=A.wind*w,locked=f.st>=T-A.lock;if(!locked){face=to;rate=1.8;this.spot={x:f.x+Math.sin(f.face)*A.far,z:f.z+Math.cos(f.face)*A.far,r:W.sting.r};if(this.kind==='fissure'){const L=W.fissure;this.lane={x:this.spot.x,z:this.spot.z,face:f.face,half:L.half,r:0,R:L.len,fan:this.phase>1?L.fan:0}}}Object.assign(this.spot,{p:cl(f.st/T),locked,high:true});if(this.lane)Object.assign(this.lane,{p:cl(f.st/T),locked});if(f.st>=T)this.strikes('slam')}
  else if(S==='slam'){const A=W.rear,P=this.spot;if(f.st>=A.out){const stone=H.stone(P.x,P.z),L=this.lane;this.spot=this.lane=null;this.stuck={x:P.x,z:P.z,stone};this.len=A.stuck;if(this.kind==='fissure')for(const o of L.fan?[-L.fan,0,L.fan]:[0])this.waves.push({kind:'fissure',x:P.x,z:P.z,face:L.face+o,at:0,t:0,R:W.fissure.len});else for(let i=0;i<(this.phase>1?2:1);i++)this.waves.push({kind:'quake',x:P.x,z:P.z,at:0,t:-i*W.quake.gap,R:W.quake.len});this.wave=(this.wave||0)+1;for(const v of this.waves)v.id??=this.kind==='fissure'?this.wave:this.wave+=.01;H.tell('struck',{x:P.x,z:P.z,stone,great:true});H.tell('bursts',{kind:this.kind,x:P.x,z:P.z,stone,face:L?.face,fan:L?.fan});this.go('stuck',{stone});this.hurls(h,0)}}
  /* the jaws wide open: it creeps up to him, takes him, shakes him and throws him away */
  else if(S==='gape'){const A=W.gape,T=A.wind*w,locked=f.st>=T-A.lock;if(!locked){face=to;rate=2;const o=d-4.6;if(o>.05){const was={x:f.x,z:f.z},s=cl(o*4,0,1)*A.step*dt;f.x+=dx/(d||1)*s;f.z+=dz/(d||1)*s;H.keep(f,f.r,was)}}this.sector={x:f.x,z:f.z,face:f.face,a:-A.half,b:A.half,r:A.from,R:A.reach,lead:0,p:cl(f.st/T),locked};if(f.st>=T){f.X=f.x;f.Z=f.z;this.far=this.room(f.face,cl(d-SHAPE.nose+.5,.4,A.go));this.sector.R=A.reach-A.go+this.far;this.strikes('grab')}}
  else if(S==='grab'){const A=W.gape,k=cl(f.st/A.out),m=this.far*k;f.x=f.X+Math.sin(f.face)*m;f.z=f.Z+Math.cos(f.face)*m;if(!this.touched&&!h.out&&!h.safe&&inside(this.sector,h.x,h.z)){if(h.dodge>=0){if(!this.passed)H.tell('through',{by:'grab'});this.passed=true}else{this.touched=true;const s=Math.sin(f.face),c=Math.cos(f.face);if(H.wound(s,c,{dmg:A.dmg,big:.1,by:'grab',guard:false})){H.tell('hit',{by:'grab'});if(!H.hero().out&&H.grab?.()){this.off();this.has=true;this.bit=0;this.go('worry');return}}}}if(k>=1){this.off();this.go('missed')}}
  else if(S==='worry'){const A=W.gape;if(h.out||!this.has){this.off();this.go('missed')}else if(this.bit<A.bites){if(f.st>=A.each*(this.bit+1)){this.bit++;H.harm(A.bite);H.tell('shakes',{n:this.bit})}}else if(f.st>=A.each*(A.bites+1)){const a=f.face+this.side*.5;this.has=false;H.frees?.();H.wound(Math.sin(a),Math.cos(a),{dmg:A.toss,big:A.push,as:'flung',by:'toss',again:true,guard:false});H.tell('hit',{by:'toss'});this.go('tossed')}}
  else if(S==='missed'||S==='tossed'){if(f.st>=this.rested(W.gape.rest))this.over()}
  /* once round in the air. It turns the other way first, all of it wound up */
  else if(S==='coil'){const A=W.whirl,T=A.wind*w,locked=f.st>=T-A.lock;if(!locked){face=to;rate=1.4}this.sector={x:f.x,z:f.z,face:f.face,a:-Math.PI,b:Math.PI,r:A.near,R:A.reach,lead:Math.PI,p:cl(f.st/T),locked};if(f.st>=T){this.from=f.face;this.strikes('whirl')}}
  else if(S==='whirl'){const A=W.whirl,k=cl(f.st/A.out);f.face=this.from+this.side*TAU*ease(k);f.air=A.high*4*k*(1-k);const q=this.sector;q.lead=turn(f.face+Math.PI-this.side*A.behind*Math.sin(Math.PI*k),q.face);if(k>.06)this.meets(h,this.sweeps(A),A,'whirl');if(k>=1){f.air=0;f.face=turn(f.face,0);this.off();this.go('whirled');H.tell('settles',{x:f.x,z:f.z})}}
  else if(S==='whirled'){if(f.st>=this.rested(W.whirl.rest))this.over()}
  /* it digs, and the cloud stands over it */
  else if(S==='dig'){const A=W.dig;face=to;rate=1.1;if(f.st>.35&&!this.veil){this.veil={x:f.x,z:f.z,r:A.r,t:A.last+A.wind};H.tell('digs',{x:f.x,z:f.z,r:A.r})}if(f.st>=A.wind){this.veil&&Object.assign(this.veil,{t:A.last});this.go('stalk');f.cool=.75;this.way=H.rnd()<.5?1:-1;this.then=d>5?(H.rnd()<.55?'crouch':'stampede'):H.rnd()<.6?'whirl':'triple'}}
  /* the pounce: its forepaws come down on the place */
  else if(S==='crouch'){const A=W.pounce,T=(this.second?A.again:A.wind)*w,locked=f.st>=T-A.lock;if(!locked){face=to;rate=this.second?3:2;const m=this.room(f.face,cl(d-SHAPE.paw,A.least,A.most));this.far=m;this.land={x:f.x+Math.sin(f.face)*(m+SHAPE.paw),z:f.z+Math.cos(f.face)*(m+SHAPE.paw),r:A.r}}Object.assign(this.land,{p:cl(f.st/T),locked});if(f.st>=T){f.X=f.x;f.Z=f.z;this.strikes('leap')}}
  else if(S==='leap'){const A=W.pounce,k=cl(f.st/A.fly),P=this.land;f.x=f.X+Math.sin(f.face)*this.far*k;f.z=f.Z+Math.cos(f.face)*this.far*k;f.air=A.high*4*k*(1-k);if(k>=1){f.air=0;const m=hyp(h.x-P.x,h.z-P.z),stone=H.stone(P.x,P.z);this.off();this.came=P;this.go('landed');H.tell('land',{x:P.x,z:P.z,r:P.r,stone});if(!h.out&&m<P.r+.1){if(h.dodge>=0)H.tell('through',{by:'pounce'});else{const a=h.x-f.x,b=h.z-f.z,l=hyp(a,b)||1;if(H.wound(a/l,b/l,{dmg:A.dmg,big:A.push,as:'flung',by:'pounce',guard:false}))H.tell('hit',{by:'pounce'})}}}}
  else if(S==='landed'){if(this.hops>0&&f.st>.12){face=to;rate=2.4}if(this.hops>0&&f.st>=W.pounce.hop){this.hops--;if(!h.out&&Math.abs(off)<1.25&&d<W.pounce.to){this.off();this.second=true;this.go('crouch',{again:true})}else this.hops=0}else if(f.st>=this.rested(W.pounce.rest))this.over()}
  /* and all of it */
  else if(S==='brace'){const A=this.run,T=(this.second?A.again:A.wind)*w,locked=f.st>=T-A.lock;if(!locked){face=to;rate=this.second?3.2:2;this.far=this.reaches(f.face,A)}this.lane={x:f.x,z:f.z,face:f.face,half:A.half,r:0,R:this.far+A.front,p:cl(f.st/T),locked};if(f.st>=T){f.X=f.x;f.Z=f.z;this.strikes('rush')}}
  else if(S==='rush'){const A=this.run,by=A===W.stampede?'stampede':'charge',L=this.lane,far=L.R-A.front,m=Math.min(far,A.speed*f.st),s=Math.sin(L.face),c=Math.cos(L.face);f.x=f.X+s*m;f.z=f.Z+c*m;const x=h.x-f.x,z=h.z-f.z,v=x*c-z*s;if(!this.touched&&!h.out&&this.under(h.x,h.z)){if(h.dodge>=0){if(!this.passed)H.tell('through',{by});this.passed=true}else{this.touched=true;const e=v<0?-1:1,X=s+c*e*.7,Z=c-s*e*.7,l=hyp(X,Z);if(H.wound(X/l,Z/l,{dmg:A.dmg,big:A.push,as:'flung',by,guard:false}))H.tell('hit',{by})}}if(m>=far){const wall=this.walled;this.off();if(A===W.stampede){this.slip={x:f.x,z:f.z,face:f.face,m:wall?0:this.room(f.face,A.slide)};if(wall){this.laps=this.links=0;this.len=A.wall;this.go('dazed',{wall})}else this.go('skid')}else{this.len=A.rest*(wall?1.35:1);this.go('spent',{wall})}}}
  /* its paws plough on, its rear comes round */
  else if(S==='skid'){const A=W.stampede,k=cl(f.st/A.skid),e=1-(1-k)**2,q=this.slip;f.x=q.x+Math.sin(q.face)*q.m*e;f.z=q.z+Math.cos(q.face)*q.m*e;f.face=q.face+this.side*.95*k*k*(3-2*k);if(k>=1){f.face=turn(f.face,0);if(this.laps>0&&!h.out&&this.room(to,6.5)>=6.5/* never straight into what stands before its nose */){this.laps--;this.off();this.second=true;this.go('brace',{again:true})}else{this.len=this.rested(A.rest);this.go('spent',{})}}}
  else if(S==='spent'||S==='dazed'){if(f.st>=this.len)this.over()}
  else if(S==='stagger'){if(f.st>=this.len)this.over(.3)}
  else if(S==='seized'){const p=this.pulled;p.left-=dt;f.x=p.x+(p.X-p.x)*p.k;f.z=p.z+(p.Z-p.z)*p.k;if(p.left<0){this.pulled=null;this.over(.9)}}
  // its legs
  let vx=0,vz=0,a=0;if(go){f.pt-=dt;if(f.pt<=0||!f.to){f.pt=.4;f.to=H.route(f.x,f.z,go[0],go[1])||go}a=Math.atan2(f.to[0]-f.x,f.to[1]-f.z);/* round something: it looks where it goes */if(S==='home'||Math.abs(turn(a,to))>.5)face=a}
  /* it has weight: it gathers way in a turn and slows down before it is there */if(face!==null){const o=turn(face,f.face),calm=S==='stalk'||S==='home',w=cl(o*(calm?8:20),-rate,rate),m=16*dt;this.w+=cl(w-this.w,-m,m);const g=this.w*dt;f.face+=Math.abs(g)>Math.abs(o)&&g*o>0?o:g}else this.w=0
  if(go){const al=Math.max(0,Math.cos(turn(a,f.face)));vx=Math.sin(f.face)*sp*al;vz=Math.cos(f.face)*sp*al}
  const ac=Math.min(1,dt*6),kd=Math.exp(-dt*6);f.vx+=(vx-f.vx)*ac;f.vz+=(vz-f.vz)*ac;f.kx*=kd;f.kz*=kd;
  if(!['rush','leap','snapping','grab','whirl','skid','die','sleep'].includes(f.state)){const was={x:f.x,z:f.z},gait=['stalk','home'].includes(f.state)?1:0;f.x+=(f.vx*gait+f.kx)*dt;f.z+=(f.vz*gait+f.kz)*dt;if(hyp(f.x-was.x,f.z-was.z)>1e-7||f.state==='seized')H.keep(f,f.r,was)}
  const y=H.y(f.x,f.z)??f.y;f.y+=(y-f.y)*Math.min(1,dt*12)}
 strikes(s){this.touched=this.passed=false;this.go(s,{side:this.side})}
 // once more, or enough
 again(n,rest){const more=this.more;this.off();if(more){this.side=-this.side;this.second=true;this.go(n,{again:true})}else this.go(rest)}
 over(more=0){this.off();this.way=this.H.rnd()<.5?1:-1;const on=this.links>0,last=this.linked&&!on;if(on)this.links--;this.linked=on;this.hops=this.stabs=this.laps=0;this.go(this.f.gone?'home':'stalk');this.f.cool=Math.max(this.f.cool,(on?W.linked.cool:this.P.cool+(last?W.linked.after:0))+more)}
 rested(s){return this.links>0?s*W.linked.rest:s}
 // a claw or the tail runs from one end of its sector to the other
 across(h,A,by){const c=this.side*A.from*(1-2*cl(this.f.st/A.out));this.sector.lead=c;this.meets(h,this.now(A),A,by)}
 now(A){const c=this.sector.lead;return{...this.sector,a:Math.max(-A.from,c-A.wide),b:Math.min(A.from,c+A.wide)}}
 // the tail in the whirl
 sweeps(A){const q=this.sector,c=q.lead;return{x:q.x,z:q.z,face:q.face+c,r:q.r,R:q.R,a:-A.wide,b:A.wide}}
 /* ---- what runs through the ground ---- */
 runs(dt,h){if(!this.waves.length)return;for(const v of this.waves){v.t+=dt;v.was=v.at;v.at=Math.min(v.R,Math.max(0,v.t)*W[v.kind].speed)}this.hurls(h,dt);this.waves=this.waves.filter(v=>v.at<v.R)}
 // is that place in the burst of one of them now. A crack is as wide as he sees it, a ring as thick
 burst(v,x,z){const X=x-v.x,Z=z-v.z,A=W[v.kind];if(v.t<=0||v.at>=v.R)return false;if(v.kind==='quake')return Math.abs(hyp(X,Z)-v.at)<A.band;const s=Math.sin(v.face),c=Math.cos(v.face),u=X*s+Z*c;return u>-.3&&u<v.at+.2&&u>v.at-A.tail&&Math.abs(X*c-Z*s)<A.half+.2}
 hurls(h){for(const v of this.waves){if(this.met===v.id||h.out||!this.burst(v,h.x,h.z))continue;if(h.dodge>=0){if(this.slid!==v.id)this.H.tell('through',{by:v.kind});this.slid=v.id;continue}this.met=v.id;const a=v.kind==='quake'?Math.atan2(h.x-v.x,h.z-v.z):v.face,A=W.rear;if(this.H.wound(Math.sin(a),Math.cos(a),{dmg:A.dmg,big:A.push,as:'flung',by:v.kind,guard:false})){this.H.tell('hit',{by:v.kind});if(!this.H.hero().out)this.poisons()}}}
 // how far it runs: to where something stands, or to the end of the arena. walled: something stands there
 reaches(a,A){const free=this.room(a,A.len);this.walled=free<A.len-.5;/* it is its nose that meets the stone, not its middle */let m=this.walled?Math.min(free,Math.max(.3,free-W.butt)):free;if(A.ring){const [X,Z]=this.home,f=this.f;let e=A.least;while(e<m&&hyp(f.x+Math.sin(a)*(e+A.slide)-X,f.z+Math.cos(a)*(e+A.slide)-Z)<A.ring)e+=.3;if(e<m){m=e;this.walled=false}}return m}
 // does it hurt who stands there, at this very moment
 hurts(x,z){const f=this.f,S=f.state;if(S==='grab')return!!this.sector&&inside(this.sector,x,z);if(S==='whirl')return!!this.sector&&f.st>W.whirl.out*.06&&inside(this.sweeps(W.whirl),x,z);if(this.waves.some(v=>this.burst(v,x,z)))return true;if(S==='snapping')return!!this.sector&&inside(this.sector,x,z);if(S==='raking'||S==='lashing')return!!this.sector&&inside(this.now(W[S==='raking'?'rake':'lash']),x,z);if(S==='rush')return this.under(x,z);if(S==='stuck')return f.st<1e-6&&!!this.stuck&&hyp(x-this.stuck.x,z-this.stuck.z)<W.sting.r+.2;if(S==='landed')return f.st<1e-6&&!!this.came&&hyp(x-this.came.x,z-this.came.z)<W.pounce.r+.1;return false}
 // before the charge: as wide as its shoulders, and narrower toward the nose
 under(x,z){const A=W.charge,f=this.f,a=this.lane?.face??f.face,X=x-f.x,Z=z-f.z,s=Math.sin(a),c=Math.cos(a),u=X*s+Z*c,v=X*c-Z*s;return u>.6&&u<A.front+.2&&Math.abs(v)<A.half*(1-.75*cl((u-1.6)/(A.front-1.6)))+.2}
 // does a sector meet him now
 meets(h,q,A,by){if(this.touched||h.out)return;const x=h.x-q.x,z=h.z-q.z,d=hyp(x,z);if(!inside(q,h.x,h.z))return;if(h.dodge>=0){if(!this.passed)this.H.tell('through',{by});this.passed=true;return}
  this.touched=true;/* jaws drive him off, claws and tail take him along */const s=by==='snap'?0:by==='whirl'?this.side:-this.side,r=d||1,X=x/r+z/r*s*.9,Z=z/r-x/r*s*.9,l=hyp(X,Z)||1;if(this.H.wound(X/l,Z/l,{dmg:A.dmg,big:A.push,by}))this.H.tell('hit',{by});else this.more=false}
 tail(){return this.at({ahead:-W.lash.back})}
 // how far round from straight behind he stands, seen from the root of the tail; and whether that can reach him, its hips turned a little
 behind(h){const [x,z]=this.tail();return turn(Math.atan2(h.x-x,h.z-z),this.f.face+Math.PI)}
 tails(h,to){const [x,z]=this.tail();return!h.out&&Math.abs(turn(to,this.f.face))>W.flank.off&&hyp(h.x-x,h.z-z)<W.lash.reach-.2&&Math.abs(this.behind(h))<W.lash.from+.6}
 room(a,most){for(let m=.4;m<=most;m+=.3)if(!this.H.stands(this.f.x+Math.sin(a)*m,this.f.z+Math.cos(a)*m,SHAPE.r*.75))return Math.max(0,m-.4);return most}
 away(h){return hyp(h.x-this.home[0],h.z-this.home[1])>W.leave}
 left(dt,h,d){const f=this.f;f.out=this.away(h)&&d>7?f.out+dt:0;if(f.out<W.patience)return false;f.out=0;f.gone=true;this.H.tell('gives up',{far:d});return true}
 // what it does next: by how far he is and where, never the same three times running
 choose(h,d,to,tail){const f=this.f,off=Math.abs(turn(to,f.face)),L=[],n=this.phase,may=(n,w)=>{if(!(this.last===n&&this.times>=(['snap','rake','lash'].includes(n)?2:1)))L.push([n,w])},P=W.pounce,C=W.charge,G=W.stampede,free=q=>this.room(to,d-q)>=d-q-.5;
  if(this.tails(h,to))may('lash',4);if(n&&this.spun>W.whirl.every&&d<W.whirl.to&&(off>.9||this.angry>0||d<4.6))may('whirl',off>.9||this.angry>0?4:1.6);if(tail){if(L.length)this.begin(L[this.H.rnd()*L.length|0][0]);return}
  if(this.then){/* out of the cloud */const t=this.then;if(t==='stampede'&&this.room(to,6.5)<6.5){this.then=null;return}if(t==='whirl'?d<W.whirl.to:off<.5&&d>(t==='crouch'?4:2)){this.then=null;return this.begin(t)}if(!this.veil||this.veil.t<2)this.then=null;else return}
  if(this.grabbed>W.gape.every&&d<W.gape.to&&off<W.gape.off&&this.front>W.gape.after)may('gape',5);
  if(d<W.snap.to&&off<W.snap.off)may('snap',2.6);if(d<W.rake.to&&off<W.rake.off)may('rake',2.4);if(d>W.sting.from&&d<W.sting.to&&off<W.sting.side){may('sting',n?1.1:2.4);if(n)may('triple',2.2)}
  if(n&&d>W.fissure.from&&d<W.fissure.to&&off<W.fissure.off)may('fissure',d>6?3:1.5);if(n>1&&d<W.quake.to)may('quake',2);
  if(n&&this.dug>W.dig.every&&d>4.2&&d<10)may('dig',2.4);
  if(this.leapt>P.every&&d>P.from&&d<P.to&&off<P.off&&free(SHAPE.paw))may('crouch',3);if(d>C.from&&d<C.to&&off<C.off&&free(SHAPE.nose))may('brace',n?1:2.2);if(n&&this.ran>G.every&&d>G.from&&off<G.off&&free(SHAPE.nose)&&this.room(to,6.5)>=6.5)may('stampede',3);
  if(!L.length)return;let r=this.H.rnd()*L.reduce((s,q)=>s+q[1],0),b=L[0][0];for(const q of L){b=q[0];if((r-=q[1])<0)break}this.begin(b)}
 begin(n){this.times=this.last===n?this.times+1:1;this.last=n;this.off();const f=this.f,h=this.H.hero(),p=this.phase,o=turn(Math.atan2(h.x-f.x,h.z-f.z),f.face),any=()=>this.H.rnd()<.5?1:-1;this.hops=this.stabs=this.laps=0;/* the first of a chain settles how long it is */if(!this.linked&&this.links<=0&&this.H.rnd()<this.P.link)this.links=this.P.links;
  if(n==='rake'){/* the paw on his side first */this.side=Math.abs(o)>.2?Math.sign(o):any();this.more=true}if(n==='lash'||n==='whirl')this.side=any();if(n==='snap')this.more=this.fury;if(n==='crouch'){this.leapt=0;this.hops=p}if(n==='triple')this.stabs=2;
  if(n==='brace')this.run=W.charge;if(n==='stampede'){this.run=W.stampede;this.ran=0;this.laps=p>1?1:0;this.side=any()}if(n==='whirl')this.spun=0;if(n==='gape'){this.grabbed=0;this.side=any()}if(n==='dig')this.dug=0;if(n==='fissure'||n==='quake')this.kind=n;
  this.go({triple:'sting',whirl:'coil',stampede:'brace',fissure:'rear',quake:'rear'}[n]||n,{kind:n})}
}
