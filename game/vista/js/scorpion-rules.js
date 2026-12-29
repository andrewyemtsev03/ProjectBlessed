// THE STING-TAILED BEAST (id: scorpion). Its rules, plain numbers without a renderer: fight-scorpion.js puts them into the fight, tools/vista/scorpion/test.mjs proves them. Seven metres long, on four legs, without eyes, the tail of a scorpion over its back.
// What it does. All of it is warned of for a long time, is answered by a roll in time, and stands still for a moment before it comes:
//  snap     its jaws: a short lunge straight ahead. Below half its health a second one follows
//  rake     a claw across before it, then the other
//  lash     the tail, low, round its root, over rear and hind flanks: for him who stays there
//  sting    the tail comes down where he stands. In stone it sticks and lies open for a while; in sand it is free sooner. What it leaves in him is poison, as the serpent's fire: a roll ends it
//  crouch   the pounce: it leaps to where he stood
//  brace    a short charge
// Metres, seconds, radians; +y up; face as everywhere: atan2(x,z). ahead: along its face, side: to its left. Its origin is on the ground in the middle between its paws.
export const SHAPE={r:1.15/* its girth in the middle, for bumping into it */,bumps:[{ahead:1.5,r:.85},{ahead:-1.35,r:.9},{ahead:3,r:.5}]/* and before and behind */,
 // where a blow finds it: {ahead, side, up, r, h, takes: how much of a blow counts there}. All of them share one health
 zones:{body:{ahead:1,side:0,up:0,r:1.1,h:2.4,takes:1},haunch:{ahead:-1.1,side:0,up:0,r:1.1,h:2.3,takes:1},head:{ahead:3.05,side:0,up:.55,r:.6,h:1.5,takes:1.2},tail:{ahead:-2.6,side:0,up:1.6/* who steps through it or burns the ground passes below */,r:.6,h:1.8,takes:.8/* chitin */}},
 paw:1.75/* so far ahead its forepaws stand */,nose:3.8,tail:{stuck:1.5/* so much counts a blow on it while the sting is in the ground */,back:.9/* the lowest place of it lies so far before the sting, towards its body */,r:.6,h:1.7}};
export const SCORPION={hp:1500,see:9.5,walk:3.1,turn:1.75/* rad/s. Who runs round it close by at 4.6 m/s is as fast: when he has kept to its flank for so long (s), it whips round after him */,flank:{off:1.1,after:.9,turn:2.5,lash:.5/* so long by its tail, and that comes */},near:4.7/* so far from him it stops: his blade reaches its head from there */,wake:1.5,cool:1.6,fury:{from:.5,cool:.9,wind:.86,walk:1.2},
 snap:{to:5.8,off:.55,reach:5.4/* when it lunges as far as it can */,from:1.4,half:.13,go:1.5/* it lunges */,wind:.80,lock:.30,out:.14,rest:.85,dmg:22,push:1,again:.72},
 rake:{to:5.2,off:.95,ahead:1.5/* its claw turns round its shoulders */,reach:2.85,near:.7,from:1.0,stand:4,step:2.2/* m/s: so near it steps while it lifts the claw */,wind:.95,lock:.38,out:.30,rest:.95,dmg:18,push:1,wide:.3/* radians of it that hurt at once */,again:.9/* never sooner than he can roll again */},
 lash:{back:2.35/* the root of its tail lies so far behind its middle: the tail turns round that */,reach:5.1,near:1.2,from:1.55/* to either side of straight behind */,wind:1.05,lock:.42,out:.36,rest:1.05,dmg:22,push:1.4,wide:.3},
 sting:{from:2.2,to:7.2,side:.8,off:4.2,step:3.2/* m/s: that far from him it wants to stand */,most:4.9/* farther its tail does not reach */,r:.6/* the ring in which the ground bursts, scorpion-fx.js struck(): not all that cracks */,wind:1.1,lock:.38,out:.1,stuck:1.8,free:.7/* in sand */,pull:.45,dmg:14,push:.45},
 venom:{last:4,every:.5,steps:[2,1]},/* the numbers of the serpent's burn: 12 in 4 seconds */
 pounce:{from:6,to:11.5,off:.6,every:6,wind:1,lock:.42,fly:.44,high:1.5,r:1.6,least:1.5,most:9,rest:1.15,dmg:26,push:1.6},
 charge:{from:6.3,to:12,off:.35,len:9,half:1.1,front:3.6,wind:1,lock:.42,speed:13,rest:1.15,dmg:26,push:1.7},
 prowl:{till:.75/* s before it may strike again it turns to him */,off:1.2,close:1.5/* radians it turns its flank to him, and nearer than it likes */,speed:.85,out:1.8},/* between two blows it goes round him */
 poise:10,firm:9,stagger:.95,leave:30,patience:2.5};
const W=SCORPION,hyp=Math.hypot,cl=(x,a=0,b=1)=>Math.max(a,Math.min(b,x)),turn=(a,b)=>Math.atan2(Math.sin(a-b),Math.cos(a-b));

// a piece of a ring, and .2 m of himself
const inside=(q,X,Z)=>{const x=X-q.x,z=Z-q.z,d=hyp(x,z),o=turn(Math.atan2(x,z),q.face),pad=.2/Math.max(d,.5);return d<=q.R+.2&&d>=q.r-.2&&o>=q.a-pad&&o<=q.b+pad};
export class Scorpion{
 // H, the fight: hero() {x,y,z,face,vx,vz,dodge (seconds in a roll that saves him, else -1),out: lies dead or it is over}, y(x,z) height or null, stands(x,z,r) room for something so wide, stone(x,z) pavement, not sand, keep(p,r,was), route(x,z,X,Z) [x,z] the next way point,
 //  wound(x,z,{dmg,big,as,by}) true if it took, harm(n) a little of his health and nothing else, tell(what,data), rnd()
 constructor(H,home=[0,-2,0]){this.H=H;this.home=home;this.f={};this.reset()}
 reset(){const [x,z,face]=this.home;Object.assign(this.f,{x,z,y:this.H.y(x,z)??0,face,hp:W.hp,state:'sleep',st:0,dead:false,r:SHAPE.r,cool:0,poise:0,pcool:0,firm:0,vx:0,vz:0,kx:0,kz:0,pt:0,to:null,out:0,gone:false,air:0});this.clear()}
 clear(){this.off();this.last='';this.hung=this.rear=this.w=0;this.times=0;this.leapt=W.pounce.every;this.pulled=null;this.mire=0;this.len=1;this.venom=0;this.beat=0;this.next=0;this.side=this.way=1}
 // what warns of a blow. sector {x,z,face,a,b,r,R,lead,p,locked}, lane {x,z,face,half,R,p,locked}, spot {x,z,r,p,locked}: the sting's; land the same: where it will come down; stuck {x,z,stone}: the sting is in the ground
 off(){this.sector=this.lane=this.spot=this.land=this.stuck=null;this.f.air=0;this.more=this.second=false;this.touched=this.passed=false}
 get fury(){return this.f.hp<W.hp*W.fury.from}
 get wind(){return this.fury?W.fury.wind:1}
 get asleep(){return this.f.state==='sleep'}
 get soft(){return['snapped','raked','lashed','stuck','spent','landed','stagger','seized'].includes(this.f.state)}
 go(s,d){const f=this.f;f.state=s;f.st=0;f.to=null;this.H.tell('state',{s,...d})}
 at(z,f=this.f){const s=Math.sin(f.face),c=Math.cos(f.face),b=z.side||0;return[f.x+s*z.ahead+c*b,f.z+c*z.ahead-s*b]}
 // where blows find it now: [{id,x,y,z,r,h,takes,open}]. The body first
 zones(){const f=this.f,Z=SHAPE.zones,T=SHAPE.tail,L=[];if(f.dead)return L;for(const k in Z){let q=Z[k],[x,z]=this.at(q),{r,h,takes}=q,y=f.y+(f.air||0)+q.up,open=this.soft;const S=k==='tail'&&this.stuck;if(S){const a=f.x-S.x,b=f.z-S.z,l=hyp(a,b)||1,m=Math.min(T.back,l*.4);x=S.x+a/l*m;z=S.z+b/l*m;y=this.H.y(x,z)??f.y;({r,h}=T);takes=T.stuck;open=true}L.push({id:k,x,y,z,r,h,takes,open})}return L}
 // the parts of it nobody walks through: [x,z,r], besides the middle
 bumps(){return SHAPE.bumps.map(b=>[...this.at(b),b.r])}

 /* ---- being hit ---- */
 hurt(dmg,x=0,z=0,cold=false){const f=this.f;if(f.dead)return false;const was=this.fury;f.hp-=dmg;if(f.hp<=0){f.hp=0;this.dies();return true}if(!was&&this.fury)this.H.tell('fury');if(cold)return false;f.poise++;f.pcool=2.2;f.kx+=x*.2;f.kz+=z*.2;
  if(f.state==='sleep')this.wakes(.5);else if(f.state==='home')this.go('stalk');else if(f.poise>=W.poise&&f.firm<=0&&(f.state==='stalk'||this.soft&&!['seized','stagger'].includes(f.state)))this.reels(W.stagger);return false}
 burn(dmg){const f=this.f,was=this.fury;if(f.dead||this.asleep)return;f.hp=Math.max(1,f.hp-dmg);if(!was&&this.fury)this.H.tell('fury')}
 wakes(at=0){this.go('wake');this.f.st=at;this.H.tell('wake')}
 dies(){const f=this.f;f.dead=true;this.off();this.venom=0;f.vx=f.vz=0;this.go('die');this.H.tell('dies')}
 reels(sec){const f=this.f;if(f.dead)return false;this.off();f.poise=0;f.firm=W.firm;this.len=sec;this.go('stagger',{sec});return true}
 // the ground was struck away under it. It is a boss: it reels, and is not thrown. In the air there is no ground under it
 shaken(k){if(this.f.state==='leap')return;if(this.asleep)this.H.tell('wake');this.reels(.8+.8*k)}
 parried(sec){this.reels(Math.max(1.1,sec||0))}
 // out of the ice: what it was about to do is off
 thaws(){const f=this.f;if(f.dead)return;f.vx=f.vz=f.kx=f.kz=0;if(!['sleep','wake','home','stalk'].includes(f.state)){this.off();this.go('stalk')}f.cool=Math.max(f.cool,.6)}
 seized(to,k){const f=this.f;if(f.dead||['rush','leap'].includes(f.state))return false;if(f.state!=='seized'){this.off();this.pulled={x:f.x,z:f.z};this.go('seized')}Object.assign(this.pulled,{X:to.x,Z:to.z,k,left:.12});return true}

 /* ---- the poison in him. Goes on by itself, also while it is frozen; not once either of them is dead ---- */
 poison(dt){if(!(this.venom>0))return;const V=W.venom,h=this.H.hero();if(h.out||h.dodge>=0){this.venom=0;this.H.tell('clean',{rolled:h.dodge>=0});return}this.next-=dt;while(this.next<=1e-6&&this.venom>0){this.next+=V.every;this.H.harm(V.steps[this.beat++%V.steps.length])}this.venom=Math.max(0,this.venom-dt)}
 // the sting met him. A second one begins it anew and does not add to it
 poisons(){this.venom=W.venom.last;this.beat=0;this.next=W.venom.every;this.H.tell('venom')}

 /* ---- one moment ---- */
 step(dt){const f=this.f,H=this.H,h=H.hero(),dx=h.x-f.x,dz=h.z-f.z,d=hyp(dx,dz),to=Math.atan2(dx,dz),q=this.fury,w=this.wind;f.st+=dt;f.cool=Math.max(0,f.cool-dt);f.firm=Math.max(0,f.firm-dt);if(f.pcool>0&&(f.pcool-=dt)<=0)f.poise=0;this.leapt+=dt;this.mire=Math.max(0,this.mire-dt);
  let face=null,rate=W.turn*(q?1.15:1),go=null,sp=W.walk*(q?W.fury.walk:1);const S=f.state;
  if(S==='sleep'){if(!h.out&&d<W.see)this.wakes()}
  else if(S==='wake'){face=to;rate=1.2;if(f.st>=W.wake){this.go('stalk');f.cool=.3}}
  else if(S==='stalk'){if(h.out||this.left(dt,h,d))this.go('home');else{face=to;const P=W.prowl;if(f.cool>P.till&&d<W.near+P.out){/* round him, its flank toward him; the other way round where there is no room */const a=to-this.way*(d<W.near?P.close:P.off),x=Math.sin(a),z=Math.cos(a);if(!H.stands(f.x+x*2.2,f.z+z*2.2,SHAPE.r*.75))this.way=-this.way;go=[f.x+x*3,f.z+z*3];f.pt=0;this.round=true;face=a;rate=1.9;sp*=P.speed}else{if(this.round){this.round=false;f.to=null}if(f.cool>0)rate=1.95;if(d>W.near)go=[h.x,h.z]}/* he hangs on its flank */const K=W.flank;this.hung=d<6&&Math.abs(turn(to,f.face))>K.off?(this.hung||0)+dt:Math.max(0,(this.hung||0)-dt*2);if(this.hung>K.after&&!this.round)rate=K.turn;/* and who stays by its tail does not wait for its next blow */this.rear=this.tails(h,to)?this.rear+dt:0;if(f.cool>0&&this.rear>K.lash&&f.st>K.lash)this.choose(h,d,to,true);if(f.state!=='stalk')return;if(f.cool<=0&&this.mire<=0)this.choose(h,d,to)}}
  else if(S==='home'){const [x,z,a]=this.home,r=hyp(x-f.x,z-f.z);if(!h.out&&!this.away(h)&&d<W.see*1.25){f.gone=false;this.go('stalk');f.cool=.5}else if(r>.5){go=[x,z];face=Math.atan2(x-f.x,z-f.z)}else{face=a;if(f.st>1&&Math.abs(turn(a,f.face))<.1){f.hp=W.hp;f.gone=false;f.poise=0;this.clear();this.go('sleep');H.tell('healed')}}}
  /* the jaws: straight ahead, and it goes with them */
  else if(S==='snap'){const A=W.snap,T=(this.second?A.again:A.wind)*w,locked=f.st>=T-A.lock;if(!locked){face=to;rate=2.1}this.sector={x:f.x,z:f.z,face:f.face,a:-A.half,b:A.half,r:A.from,R:A.reach,lead:0,p:cl(f.st/T),locked};if(f.st>=T){f.X=f.x;f.Z=f.z;this.far=this.room(f.face,cl(d-SHAPE.nose+.4,.3,A.go));this.sector.R=A.reach-A.go+this.far;this.strikes('snapping')}}
  else if(S==='snapping'){const A=W.snap,k=cl(f.st/A.out),m=this.far*k;f.x=f.X+Math.sin(f.face)*m;f.z=f.Z+Math.cos(f.face)*m;this.meets(h,this.sector,A,'snap');if(k>=1)this.again('snap','snapped')}
  else if(S==='snapped'){if(f.st>=W.snap.rest)this.over()}
  /* a claw goes across, and then the other */
  else if(S==='rake'){const A=W.rake,T=(this.second?A.again:A.wind)*w,locked=f.st>=T-A.lock;if(!locked){face=to;rate=2.1;const o=d-A.stand;if(o>.05){const was={x:f.x,z:f.z},s=cl(o*4,0,1)*A.step*dt;f.x+=dx/(d||1)*s;f.z+=dz/(d||1)*s;H.keep(f,f.r,was)}}const [x,z]=this.at({ahead:A.ahead});this.sector={x,z,face:f.face,a:-A.from,b:A.from,r:A.near,R:A.reach,lead:this.side*A.from,p:cl(f.st/T),locked};if(f.st>=T)this.strikes('raking')}
  else if(S==='raking'){this.across(h,W.rake,'rake');if(f.st>=W.rake.out)this.again('rake','raked')}
  else if(S==='raked'){if(f.st>=W.rake.rest)this.over()}
  /* the tail, behind it and beside it */
  else if(S==='lash'){const A=W.lash,T=A.wind*w,locked=f.st>=T-A.lock;/* it puts its hips toward him first */if(!locked){const o=this.behind(h);if(Math.abs(o)>1.1){face=f.face+o-Math.sign(o)*1.1;rate=1.9}}const [x,z]=this.tail();this.sector={x,z,face:turn(f.face+Math.PI,0),a:-A.from,b:A.from,r:A.near,R:A.reach,lead:this.side*A.from,p:cl(f.st/T),locked};if(f.st>=T)this.strikes('lashing')}
  else if(S==='lashing'){this.across(h,W.lash,'lash');if(f.st>=W.lash.out){this.off();this.go('lashed')}}
  else if(S==='lashed'){if(f.st>=W.lash.rest)this.over()}
  /* the sting */
  else if(S==='sting'){const A=W.sting,T=A.wind*w,locked=f.st>=T-A.lock;if(!locked){face=to;rate=1.8;const m=cl(d,A.from,A.most),a=f.face+cl(turn(to,f.face),-A.side,A.side);this.spot={x:f.x+Math.sin(a)*m,z:f.z+Math.cos(a)*m,r:A.r};/* it steps to where its tail reaches him over its own head */const o=d-A.off;if(Math.abs(o)>.1){const was={x:f.x,z:f.z},s=cl(o,-1,1)*A.step*dt;f.x+=dx/(d||1)*s;f.z+=dz/(d||1)*s;H.keep(f,f.r,was)}}Object.assign(this.spot,{p:cl(f.st/T),locked});if(f.st>=T)this.strikes('stab')}
  else if(S==='stab'){const A=W.sting,P=this.spot;if(f.st>=A.out){const stone=H.stone(P.x,P.z);if(!h.out&&hyp(h.x-P.x,h.z-P.z)<P.r+.2){if(h.dodge>=0)H.tell('through',{by:'sting'});else{const l=hyp(h.x-f.x,h.z-f.z)||1;if(H.wound((h.x-f.x)/l,(h.z-f.z)/l,{dmg:A.dmg,big:A.push,by:'sting',guard:false})){H.tell('hit',{by:'sting'});if(!H.hero().out)this.poisons()}}}this.spot=null;this.stuck={x:P.x,z:P.z,stone};this.len=stone?A.stuck:A.free;H.tell('struck',{x:P.x,z:P.z,stone});this.go('stuck',{stone})}}
  else if(S==='stuck'){if(this.stuck&&f.st>=this.len)this.stuck=null;if(f.st>=this.len+W.sting.pull)this.over()}
  /* the pounce: its forepaws come down on the place */
  else if(S==='crouch'){const A=W.pounce,T=A.wind*w,locked=f.st>=T-A.lock;if(!locked){face=to;rate=2;const m=this.room(f.face,cl(d-SHAPE.paw,A.least,A.most));this.far=m;this.land={x:f.x+Math.sin(f.face)*(m+SHAPE.paw),z:f.z+Math.cos(f.face)*(m+SHAPE.paw),r:A.r}}Object.assign(this.land,{p:cl(f.st/T),locked});if(f.st>=T){f.X=f.x;f.Z=f.z;this.strikes('leap')}}
  else if(S==='leap'){const A=W.pounce,k=cl(f.st/A.fly),P=this.land;f.x=f.X+Math.sin(f.face)*this.far*k;f.z=f.Z+Math.cos(f.face)*this.far*k;f.air=A.high*4*k*(1-k);if(k>=1){f.air=0;const m=hyp(h.x-P.x,h.z-P.z),stone=H.stone(P.x,P.z);this.off();this.came=P;this.go('landed');H.tell('land',{x:P.x,z:P.z,r:P.r,stone});if(!h.out&&m<P.r+.1){if(h.dodge>=0)H.tell('through',{by:'pounce'});else{const a=h.x-f.x,b=h.z-f.z,l=hyp(a,b)||1;if(H.wound(a/l,b/l,{dmg:A.dmg,big:A.push,as:'flung',by:'pounce',guard:false}))H.tell('hit',{by:'pounce'})}}}}
  else if(S==='landed'){if(f.st>=W.pounce.rest)this.over()}
  /* and all of it */
  else if(S==='brace'){const A=W.charge,T=A.wind*w,locked=f.st>=T-A.lock;if(!locked){face=to;rate=2}this.lane={x:f.x,z:f.z,face:f.face,half:A.half,r:0,R:this.room(f.face,A.len)+A.front,p:cl(f.st/T),locked};if(f.st>=T){f.X=f.x;f.Z=f.z;this.strikes('rush')}}
  else if(S==='rush'){const A=W.charge,L=this.lane,far=L.R-A.front,m=Math.min(far,A.speed*f.st),s=Math.sin(L.face),c=Math.cos(L.face);f.x=f.X+s*m;f.z=f.Z+c*m;const x=h.x-f.x,z=h.z-f.z,v=x*c-z*s;if(!this.touched&&!h.out&&this.under(h.x,h.z)){if(h.dodge>=0){if(!this.passed)H.tell('through',{by:'charge'});this.passed=true}else{this.touched=true;const e=v<0?-1:1,X=s+c*e*.7,Z=c-s*e*.7,l=hyp(X,Z);if(H.wound(X/l,Z/l,{dmg:A.dmg,big:A.push,as:'flung',by:'charge',guard:false}))H.tell('hit',{by:'charge'})}}if(m>=far){const wall=far<A.len-.5;this.off();this.len=A.rest*(wall?1.35:1);this.go('spent',{wall})}}
  else if(S==='spent'){if(f.st>=this.len)this.over()}
  else if(S==='stagger'){if(f.st>=this.len)this.over(.3)}
  else if(S==='seized'){const p=this.pulled;p.left-=dt;f.x=p.x+(p.X-p.x)*p.k;f.z=p.z+(p.Z-p.z)*p.k;if(p.left<0){this.pulled=null;this.over(.9)}}
  // its legs
  let vx=0,vz=0,a=0;if(go){f.pt-=dt;if(f.pt<=0||!f.to){f.pt=.4;f.to=H.route(f.x,f.z,go[0],go[1])||go}a=Math.atan2(f.to[0]-f.x,f.to[1]-f.z);/* round something: it looks where it goes */if(S==='home'||Math.abs(turn(a,to))>.5)face=a}
  /* it has weight: it gathers way in a turn and slows down before it is there */if(face!==null){const o=turn(face,f.face),calm=S==='stalk'||S==='home',w=cl(o*(calm?8:20),-rate,rate),m=16*dt;this.w+=cl(w-this.w,-m,m);const g=this.w*dt;f.face+=Math.abs(g)>Math.abs(o)&&g*o>0?o:g}else this.w=0
  if(go){const al=Math.max(0,Math.cos(turn(a,f.face)));vx=Math.sin(f.face)*sp*al;vz=Math.cos(f.face)*sp*al}
  const ac=Math.min(1,dt*6),kd=Math.exp(-dt*6);f.vx+=(vx-f.vx)*ac;f.vz+=(vz-f.vz)*ac;f.kx*=kd;f.kz*=kd;
  if(!['rush','leap','snapping','die','sleep'].includes(f.state)){const was={x:f.x,z:f.z},gait=['stalk','home'].includes(f.state)?1:0;f.x+=(f.vx*gait+f.kx)*dt;f.z+=(f.vz*gait+f.kz)*dt;if(hyp(f.x-was.x,f.z-was.z)>1e-7||f.state==='seized')H.keep(f,f.r,was)}
  const y=H.y(f.x,f.z)??f.y;f.y+=(y-f.y)*Math.min(1,dt*12)}
 strikes(s){this.touched=this.passed=false;this.go(s,{side:this.side})}
 // once more, or enough
 again(n,rest){const more=this.more;this.off();if(more){this.side=-this.side;this.second=true;this.go(n,{again:true})}else this.go(rest)}
 over(more=0){this.off();this.way=this.H.rnd()<.5?1:-1;this.go(this.f.gone?'home':'stalk');this.f.cool=Math.max(this.f.cool,(this.fury?W.fury.cool:W.cool)+more)}
 // a claw or the tail runs from one end of its sector to the other
 across(h,A,by){const c=this.side*A.from*(1-2*cl(this.f.st/A.out));this.sector.lead=c;this.meets(h,this.now(A),A,by)}
 now(A){const c=this.sector.lead;return{...this.sector,a:Math.max(-A.from,c-A.wide),b:Math.min(A.from,c+A.wide)}}
 // does it hurt who stands there, at this very moment
 hurts(x,z){const f=this.f,S=f.state;if(S==='snapping')return!!this.sector&&inside(this.sector,x,z);if(S==='raking'||S==='lashing')return!!this.sector&&inside(this.now(W[S==='raking'?'rake':'lash']),x,z);if(S==='rush')return this.under(x,z);if(S==='stuck')return f.st<1e-6&&!!this.stuck&&hyp(x-this.stuck.x,z-this.stuck.z)<W.sting.r+.2;if(S==='landed')return f.st<1e-6&&!!this.came&&hyp(x-this.came.x,z-this.came.z)<W.pounce.r+.1;return false}
 // before the charge: as wide as its shoulders, and narrower toward the nose
 under(x,z){const A=W.charge,f=this.f,a=this.lane?.face??f.face,X=x-f.x,Z=z-f.z,s=Math.sin(a),c=Math.cos(a),u=X*s+Z*c,v=X*c-Z*s;return u>.6&&u<A.front+.2&&Math.abs(v)<A.half*(1-.75*cl((u-1.6)/(A.front-1.6)))+.2}
 // does a sector meet him now
 meets(h,q,A,by){if(this.touched||h.out)return;const x=h.x-q.x,z=h.z-q.z,d=hyp(x,z);if(!inside(q,h.x,h.z))return;if(h.dodge>=0){if(!this.passed)this.H.tell('through',{by});this.passed=true;return}
  this.touched=true;/* jaws drive him off, claws and tail take him along */const s=by==='snap'?0:-this.side,r=d||1,X=x/r+z/r*s*.9,Z=z/r-x/r*s*.9,l=hyp(X,Z)||1;if(this.H.wound(X/l,Z/l,{dmg:A.dmg,big:A.push,by}))this.H.tell('hit',{by});else this.more=false}
 tail(){return this.at({ahead:-W.lash.back})}
 // how far round from straight behind he stands, seen from the root of the tail; and whether that can reach him, its hips turned a little
 behind(h){const [x,z]=this.tail();return turn(Math.atan2(h.x-x,h.z-z),this.f.face+Math.PI)}
 tails(h,to){const [x,z]=this.tail();return!h.out&&Math.abs(turn(to,this.f.face))>W.flank.off&&hyp(h.x-x,h.z-z)<W.lash.reach-.2&&Math.abs(this.behind(h))<W.lash.from+.6}
 room(a,most){for(let m=.4;m<=most;m+=.3)if(!this.H.stands(this.f.x+Math.sin(a)*m,this.f.z+Math.cos(a)*m,SHAPE.r*.75))return Math.max(0,m-.4);return most}
 away(h){return hyp(h.x-this.home[0],h.z-this.home[1])>W.leave}
 left(dt,h,d){const f=this.f;f.out=this.away(h)&&d>7?f.out+dt:0;if(f.out<W.patience)return false;f.out=0;f.gone=true;this.H.tell('gives up',{far:d});return true}
 // what it does next: by how far he is and where, never the same three times running
 choose(h,d,to,tail){const f=this.f,off=Math.abs(turn(to,f.face)),L=[],may=(n,w)=>{if(!(this.last===n&&this.times>=2))L.push([n,w])},P=W.pounce,C=W.charge;
  if(this.tails(h,to))may('lash',4);if(tail){if(L.length)this.begin('lash');return}if(d<W.snap.to&&off<W.snap.off)may('snap',3);if(d<W.rake.to&&off<W.rake.off)may('rake',2.4);if(d>W.sting.from&&d<W.sting.to&&off<W.sting.side)may('sting',2.4);
  if(this.leapt>P.every&&d>P.from&&d<P.to&&off<P.off&&this.room(to,d-SHAPE.paw)>=d-SHAPE.paw-.5)may('crouch',3);if(d>C.from&&d<C.to&&off<C.off&&this.room(to,d-SHAPE.nose)>=d-SHAPE.nose-.5)may('brace',2.2);
  if(!L.length)return;let r=this.H.rnd()*L.reduce((s,q)=>s+q[1],0),n=L[0][0];for(const q of L){n=q[0];if((r-=q[1])<0)break}this.begin(n)}
 begin(n){this.times=this.last===n?this.times+1:1;this.last=n;this.off();const f=this.f,h=this.H.hero(),o=turn(Math.atan2(h.x-f.x,h.z-f.z),f.face);if(n==='rake'){/* the paw on his side first */this.side=Math.abs(o)>.2?Math.sign(o):this.H.rnd()<.5?1:-1;this.more=true}if(n==='lash')this.side=this.H.rnd()<.5?1:-1;if(n==='snap')this.more=this.fury;if(n==='crouch')this.leapt=0;this.go(n)}
}
