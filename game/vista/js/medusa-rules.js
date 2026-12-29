// THE FROG MEDUSA'S RULES, plain numbers and nothing else: no three.js, no page, no picture (tools/vista/medusa/test.mjs asks all of it in Node). What it looks like, sounds like and does to the fight is fight-medusa.js.
//  tongue   her throat fills, she follows him, then the lane stands still and the tongue comes down it. Beside it or through it with a roll. Then it lies on the stone for a while, and it can be struck as well as she can
//  leap     she sinks on her haunches; the moment she leaves the ground the circle stands still. Outside it, or a roll as she lands. Then she lies spent. Whoever hugs her is leapt upon in place. Below half her health she leaps twice
//  gaze     the vipers rise and show where the look will begin; then it sweeps, slowly, the way he was going. It turns to stone whoever looks back at her out of the light: turned away he may stand in it as long as he likes, and stone that stands between them stops it
//  stone    the look has him for at most `lock` seconds; every key he presses breaks some of it off. She is spent just then, nothing touches him until it is off and a moment longer, and she cannot do it again for `immune` seconds
// She follows him wherever he goes. Who is out of the arena and well ahead of her for a while has left the fight: she goes home and is whole again only when she sleeps. A fight one stays in never heals her.
const TAU=Math.PI*2,cl=(x,a=0,b=1)=>Math.max(a,Math.min(b,x)),hyp=Math.hypot,turn=(a,b)=>Math.atan2(Math.sin(a-b),Math.cos(a-b));
export const MEDUSA={hp:1500,r:1.45,h:2.7,see:9.5,walk:1.75,turn:1.5,wake:1.4,mouth:1.5/* metres before her middle: tongue and eyes */,
 cool:.95,fury:{from:.5,cool:.5,wind:.86,walk:1.25},
 tongue:{from:2.6,to:8.6,reach:8.8,half:.55,wind:.85,lock:.27/* seconds the lane stands still before it comes */,out:.13,rest:1.15,dmg:22,push:.85,soft:1.25/* a blow on the tongue counts for so much */},
 leap:{from:0,to:12.5,far:11,wind:1.0,fly:.85,r:2.6,dmg:30,push:1.6,rest:1.55,high:[1.5,3.1],lead:.3,again:.62/* the second one's crouch */},
 gaze:{to:9.5,range:11,half:.61,wind:1.15,lock:.6,live:1.5,sweep:.95/* radians in all */,fill:.5/* seconds of looking until he is stone */,fade:1.1,away:1.4/* radians: so far turned from her he does not see her eyes */,rest:1.25,every:9},
 stone:{lock:1.3,key:.16,gap:.05,dmg:12,after:.8,immune:12},
 poise:9,firm:9,stagger:.95,leave:30,patience:2.5};
const M=MEDUSA;

export class Medusa{
 // H, the fight: hero() {x,y,z,face,vx,vz,dodge (seconds in a roll that saves him, else -1),out: lies dead or it is over}, y(x,z) height or null, stands(x,z,r) room for something so wide, clear(x,z,yaw,most) metres until stone stops a look, keep(p,r,was), route(x,z,X,Z) [x,z] the next way point,
 //  wound(x,z,{dmg,big,as}) true if it took, petrify(dmg) true if he can be held now, tell(what,data), rnd()
 constructor(H,home=[0,-2,0]){this.H=H;this.home=home;this.f={};this.reset()}
 reset(){const [x,z,face]=this.home;Object.assign(this.f,{x,z,y:this.H.y(x,z)??0,face,hp:M.hp,state:'sleep',st:0,dead:false,r:M.r,up:0,cool:0,poise:0,pcool:0,firm:0,vx:0,vz:0,kx:0,kz:0,look:0,pt:0,to:null,out:0,open:false});this.clear()}
 clear(){this.lane=this.jump=this.eye=null;this.tip=null;this.seen=0;this.lock=0;this.max=0;this.immune=0;this.spare=0;this.beat=0;this.since=9;this.last='';this.times=0;this.pulled=null;this.mire=0;this.touched=false;this.twice=false;this.len=1}
 get fury(){return this.f.hp<M.hp*M.fury.from}
 get wind(){return this.fury?M.fury.wind:1}
 get asleep(){return this.f.state==='sleep'}
 go(s,d){const f=this.f;f.state=s;f.st=0;f.to=null;this.H.tell('state',{s,...d})}
 // where a point before her lies
 ahead(m,a=this.f.face){return[this.f.x+Math.sin(a)*m,this.f.z+Math.cos(a)*m]}
 // is she spent: then more blows find the soft places
 get soft(){const f=this.f;return['rest','landed','blink','stagger','seized'].includes(f.state)}

 /* ---- being hit ---- */
 // gives back true if that was the last of her
 hurt(dmg,x=0,z=0,cold=false){const f=this.f;if(f.dead)return false;const was=this.fury;f.hp-=dmg;if(f.hp<=0){f.hp=0;this.dies();return true}if(!was&&this.fury)this.H.tell('fury');if(cold)return false;f.poise++;f.pcool=2.2;f.kx+=x*.35;f.kz+=z*.35;
  if(f.state==='sleep')this.wakes(.5);else if(f.state==='home')this.go('stalk');else if(f.poise>=M.poise&&f.firm<=0&&(f.state==='stalk'||this.soft&&f.state!=='seized'&&f.state!=='stagger'))this.reels(M.stagger);return false}
 burn(dmg){const f=this.f,was=this.fury;if(f.dead||this.asleep)return;f.hp=Math.max(1,f.hp-dmg);if(!was&&this.fury)this.H.tell('fury')}
 wakes(at=0){this.go('wake');this.f.st=at;this.H.tell('wake')}
 off(){this.lane=this.jump=this.eye=null;this.tip=null;this.twice=false}
 dies(){const f=this.f;f.dead=true;this.off();this.seen=0;this.lock=0;this.max=0;f.vx=f.vz=0;this.go('die');this.H.tell('dies')}
 reels(sec){const f=this.f;if(f.dead||f.up>0||f.state==='leap')return false;this.off();f.poise=0;f.firm=M.firm;this.len=sec;this.go('stagger',{sec});return true}
 // the ground was struck away under her
 shaken(x,z,k){const f=this.f;if(f.dead||f.up>0)return;if(this.asleep)this.H.tell('wake');if(this.reels(.9+.9*k)){f.kx+=x*3.2*k;f.kz+=z*3.2*k}}
 // his guard turned the tongue aside
 parried(sec){this.reels(Math.max(1.1,sec||0))}
 // out of the ice: what she was about to do is off
 thaws(){const f=this.f;if(f.dead)return;f.vx=f.vz=f.kx=f.kz=0;f.up=0;if(['tongue','lash','crouch','leap','raise','stare'].includes(f.state)){this.off();this.go('stalk')}f.cool=Math.max(f.cool,.6)}
 // drawn down by something greater. to {x,z}, k 0..1
 seized(to,k){const f=this.f;if(f.dead||f.up>.3||f.state==='leap')return false;if(f.state!=='seized'){this.off();this.pulled={x:f.x,z:f.z};this.go('seized')}Object.assign(this.pulled,{X:to.x,Z:to.z,k,left:.12});return true}

 /* ---- the hero as stone ---- */
 // a key: some of it breaks off
 struggle(){if(!(this.lock>0)||this.beat>0)return false;this.beat=M.stone.gap;this.lock=Math.max(0,this.lock-M.stone.key);this.H.tell('crack',{left:this.lock});if(this.lock<=0)this.breaks();return true}
 breaks(){this.lock=0;this.spare=M.stone.after;this.immune=M.stone.immune;this.H.tell('free')}
 stone(dt){this.beat=Math.max(0,this.beat-dt);this.immune=Math.max(0,this.immune-dt);if(this.lock>0){this.lock-=dt;if(this.lock<=0)this.breaks()}else this.spare=Math.max(0,this.spare-dt)}
 // does the look fall on that place, and is nothing before it? (the picture draws the same numbers: eye)
 lit(x,z,r=.3){const e=this.eye;if(!e)return false;const dx=x-e.x,dz=z-e.z,d=hyp(dx,dz);if(d>e.range)return false;const a=Math.atan2(dx,dz),o=Math.abs(turn(a,e.yaw));if(o>e.half+(d>r?Math.asin(Math.min(1,r*.4/d)):TAU))return false;return this.H.clear(e.x,e.z,a,d)>=d-.35}

 /* ---- one moment. stone(dt) goes on by itself, also while she is frozen ---- */
 step(dt){const f=this.f,H=this.H,h=H.hero(),dx=h.x-f.x,dz=h.z-f.z,d=hyp(dx,dz),to=Math.atan2(dx,dz),q=this.fury;f.st+=dt;f.cool=Math.max(0,f.cool-dt);f.firm=Math.max(0,f.firm-dt);if(f.pcool>0&&(f.pcool-=dt)<=0)f.poise=0;this.since+=dt;this.mire=Math.max(0,this.mire-dt);
  let face=null,rate=M.turn*(q?1.2:1),go=null,sp=M.walk*(q?M.fury.walk:1);const S=f.state;
  if(S==='sleep'){if(!h.out&&d<M.see)this.wakes()}
  else if(S==='wake'){face=to;rate=1;if(f.st>=M.wake){this.go('stalk');f.cool=.35}}
  else if(S==='stalk'){if(h.out||this.left(dt,h,d))this.go('home');else{face=to;if(d>3.1||!H.stands((f.x+h.x)/2,(f.z+h.z)/2,.3))go=[h.x,h.z];if(f.cool<=0&&this.mire<=0&&this.lock<=0&&this.spare<=0)this.choose(h,d,to)}}
  else if(S==='home'){const [x,z,a]=this.home,r=hyp(x-f.x,z-f.z);if(!h.out&&!this.away(h)&&d<M.see*1.25){f.gone=false;this.go('stalk');f.cool=.5}else if(r>.5){go=[x,z];face=Math.atan2(x-f.x,z-f.z)}else{face=a;if(f.st>1&&Math.abs(turn(a,f.face))<.1){f.hp=M.hp;f.gone=false;f.poise=0;this.clear();this.go('sleep');H.tell('healed')}}}
  else if(S==='tongue'){const T=M.tongue,w=T.wind*this.wind;if(f.st<w-T.lock){face=to;rate=2.1}const [x,z]=this.ahead(M.mouth);this.lane={x,z,face:f.face,half:T.half,r:0,R:H.clear(x,z,f.face,T.reach),p:cl(f.st/w),locked:f.st>=w-T.lock};if(f.st>=w){this.touched=this.passed=false;this.go('lash',{R:this.lane.R});this.tip={x,z,k:0}}}
  else if(S==='lash'){const T=M.tongue,L=this.lane,k=cl(f.st/T.out),R=L.R*k;L.p=1;this.tip={x:L.x+Math.sin(L.face)*R,z:L.z+Math.cos(L.face)*R,k};this.licks(h,L,R);if(f.st>=T.out+.05){this.lane=null;this.long=L;this.go('rest')}}
  else if(S==='rest'){const T=M.tongue,L=this.long,k=f.st<T.rest-.35?1:1-cl((f.st-T.rest+.35)/.35);this.tip=k>0?{x:L.x+Math.sin(L.face)*L.R*k,z:L.z+Math.cos(L.face)*L.R*k,k}:null;if(f.st>=T.rest)this.over()}
  else if(S==='crouch'){const w=(this.twice===true?M.leap.again:M.leap.wind)*this.wind;if(f.st<w*.75){face=to;rate=2.2}this.jump={...this.land(h),r:M.leap.r,p:cl(f.st/w)*.5,air:false,fx:f.x,fz:f.z};if(f.st>=w){f.X=f.x;f.Z=f.z;this.go('leap',{x:this.jump.x,z:this.jump.z})}}
  else if(S==='leap'){const J=this.jump,k=cl(f.st/M.leap.fly),L=hyp(J.x-f.X,J.z-f.Z),high=M.leap.high[0]+(M.leap.high[1]-M.leap.high[0])*cl(L/M.leap.far);f.x=f.X+(J.x-f.X)*k;f.z=f.Z+(J.z-f.Z)*k;f.up=4*high*k*(1-k);J.p=.5+.5*k;J.air=true;if(k>=1)this.lands(h)}
  else if(S==='landed'){if(this.twice==='due'&&f.st>=.45){this.twice=true;this.go('crouch',{again:true})}else if(f.st>=M.leap.rest)this.over()}
  else if(S==='raise'){const G=M.gaze,w=G.wind*this.wind;if(f.st<w-G.lock){face=to;rate=2.4;const s=h.vx*Math.cos(to)-h.vz*Math.sin(to);this.way=Math.abs(s)>.4?Math.sign(s):this.way||1}else this.locked=true;this.stares(f.face-this.way*G.sweep/2,cl(f.st/w),0);if(f.st>=w){this.from=this.eye.yaw;this.go('stare')}}
  else if(S==='stare'){const G=M.gaze,k=cl(f.st/G.live);this.stares(this.from+this.way*G.sweep*k,1,1);if(k>=1&&!(this.lock>0))this.blinks()}
  else if(S==='blink'){if(f.st>=M.gaze.rest)this.over()}
  else if(S==='stagger'){if(f.st>=this.len)this.over(.3)}
  else if(S==='seized'){const p=this.pulled;p.left-=dt;f.x=p.x+(p.X-p.x)*p.k;f.z=p.z+(p.Z-p.z)*p.k;if(p.left<0){this.pulled=null;this.over(.9)}}
  // looking back at her out of the light he turns to stone. Not while he rolls, not while he is spared
  const there=this.eye?.live>0&&!h.out&&this.lock<=0&&this.lit(h.x,h.z),eyes=there&&Math.abs(turn(Math.atan2(this.eye.x-h.x,this.eye.z-h.z),h.face))<M.gaze.away;this.bathed=there;
  if(eyes&&h.dodge<0&&this.immune<=0&&this.spare<=0){this.seen+=dt/M.gaze.fill;if(this.seen>=1&&H.petrify(M.stone.dmg)){this.seen=0;this.lock=this.max=M.stone.lock;H.tell('stone');this.blinks()}}else this.seen=Math.max(0,this.seen-dt/M.gaze.fade);
  // her legs
  let vx=0,vz=0,a=0;if(go){f.pt-=dt;if(f.pt<=0||!f.to){f.pt=.4;f.to=H.route(f.x,f.z,go[0],go[1])||go}a=Math.atan2(f.to[0]-f.x,f.to[1]-f.z);/* round something: she looks where she goes */if(S==='home'||Math.abs(turn(a,to))>.5)face=a}
  if(face!==null){const m=rate*dt;f.face+=cl(turn(face,f.face),-m,m)}
  if(go){const al=Math.max(0,Math.cos(turn(a,f.face)));vx=Math.sin(f.face)*sp*al;vz=Math.cos(f.face)*sp*al}
  const ac=Math.min(1,dt*5),kd=Math.exp(-dt*6);f.vx+=(vx-f.vx)*ac;f.vz+=(vz-f.vz)*ac;f.kx*=kd;f.kz*=kd;
  if(f.state==='leap')return;/* over whatever lies there */
  if(f.state!=='die'&&f.state!=='sleep'){const was={x:f.x,z:f.z},gait=['stalk','home'].includes(f.state)?1:0;f.x+=(f.vx*gait+f.kx)*dt;f.z+=(f.vz*gait+f.kz)*dt;if(hyp(f.x-was.x,f.z-was.z)>1e-7||f.state==='seized')H.keep(f,f.r,was)}
  const y=H.y(f.x,f.z)??f.y;f.y+=(y-f.y)*Math.min(1,dt*12)}
 over(more=0){this.off();this.go('stalk');this.f.cool=Math.max(this.f.cool,(this.fury?M.fury.cool:M.cool)+more)}
 away(h){return hyp(h.x-this.home[0],h.z-this.home[1])>M.leave}
 left(dt,h,d){const f=this.f;f.out=this.away(h)&&d>7?f.out+dt:0;if(f.out<M.patience)return false;f.out=0;f.gone=true;this.H.tell('gives up',{far:d});return true}
 // what she does next: by how far he is, never the same three times running
 choose(h,d,to){const f=this.f,off=Math.abs(turn(to,f.face)),T=M.tongue,[mx,mz]=this.ahead(M.mouth),sight=this.H.clear(mx,mz,Math.atan2(h.x-mx,h.z-mz),hyp(h.x-mx,h.z-mz))>=hyp(h.x-mx,h.z-mz)-.5,L=[];const may=(n,w)=>{if(w>0&&!(this.last===n&&this.times>=2))L.push([n,w])};
  if(sight&&d>T.from&&d<T.to&&off<.6)may('tongue',3);if(d<M.leap.to)may('crouch',d<3.4?2.2:d>T.to?3:1.6);if(sight&&d<M.gaze.to&&off<.7&&this.immune<=0&&this.since>M.gaze.every*(this.fury?.75:1))may('raise',this.eyes?2.4:4);if(!L.length)return;
  let r=this.H.rnd()*L.reduce((s,q)=>s+q[1],0),n=L[0][0];for(const q of L){n=q[0];if((r-=q[1])<0)break}this.begin(n)}
 begin(n){this.times=this.last===n?this.times+1:1;this.last=n;this.off();if(n==='crouch')this.twice=this.fury?'may':false;if(n==='raise'){this.since=0;this.eyes=true;this.locked=false;this.way=this.H.rnd()<.5?1:-1;this.seen=0}this.go(n)}
 // where she will come down: before him if he runs, never where she would not find room, never farther than she can
 land(h){const f=this.f,A=M.leap,x=h.x+h.vx*A.lead,z=h.z+h.vz*A.lead,l=hyp(x-f.x,z-f.z),a=Math.atan2(x-f.x,z-f.z);for(let m=Math.min(l,A.far);m>0;m-=.4){const X=f.x+Math.sin(a)*m,Z=f.z+Math.cos(a)*m;if(this.H.stands(X,Z,M.r*.8))return{x:X,z:Z}}return{x:f.x,z:f.z}}
 licks(h,L,R){if(this.touched||h.out)return;const x=h.x-L.x,z=h.z-L.z,s=Math.sin(L.face),c=Math.cos(L.face),u=x*s+z*c,w=Math.abs(x*c-z*s);if(w>L.half+.22||u<-.9||u>R+.2)return;if(h.dodge>=0){if(!this.passed)this.H.tell('through',{by:'tongue'});this.passed=true;return}this.touched=true;if(this.H.wound(s,c,{dmg:M.tongue.dmg,big:M.tongue.push,by:'tongue'}))this.H.tell('hit',{by:'tongue'})}
 lands(h){const f=this.f,J=this.jump,x=h.x-f.x,z=h.z-f.z,d=hyp(x,z);f.up=0;f.y=this.H.y(f.x,f.z)??f.y;const more=this.twice==='may';this.jump=null;this.go('landed');this.H.tell('land',{x:J.x,z:J.z,r:J.r});if(more)this.twice='due';if(!h.out&&d<J.r+.1){if(h.dodge>=0)this.H.tell('through',{by:'leap'});else if(this.H.wound(d>.05?x/d:Math.sin(f.face),d>.05?z/d:Math.cos(f.face),{dmg:M.leap.dmg,big:M.leap.push,as:'flung',by:'leap',guard:false}))this.H.tell('hit',{by:'leap'})}}
 stares(yaw,warn,live){const [x,z]=this.ahead(M.mouth),G=M.gaze,f=this.f,mid=this.way*G.sweep/2;this.eye={x,z,yaw,half:G.half,near:0,range:G.range,warn,live,from:f.face-mid,to:f.face+mid}}
 blinks(){this.eye=null;this.go('blink')}
}
