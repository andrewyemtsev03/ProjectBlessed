// THE LAST DOOR (id: door). His rules, plain numbers without a renderer: fight-door.js puts them into the fight, tools/vista/door/test.mjs proves them. A church gate six metres high that spends its life holding itself shut, because of what burns behind it. Everything he does is a door.
//  pull    ADMIT ONE            he opens, the draught takes whoever stands in the lane, and he slams shut on him. From the second phase on it also tears loose glass out of the works, along lines that shine before
//  kick    HINGE KICK           one leaf goes out like a boot, the other side is safe. Later twice and three times
//  stamp   THRESHOLD            the whole gate comes off the ground and lands. Glass falls from the roof after it, in marked places; in the last phase the floor jumps in a ring as well
//  clap    BOTH LEAVES          both leaves fly wide and meet before him, and what they press out between them runs on along the floor
//  fall    THE DRAWBRIDGE       he lets himself fall flat on his face. Then he lies there, and his back is open
//  beam    LAST LIGHT           he lets the light out and draws it across the floor. Second phase: there and back. Last phase: half the hall
//  reap    THE LEAF             second phase: the leaf that hangs torn from its hinge, swept low like a blade. Often once more, back again
//  knock   THREE KNOCKS         second phase: he beats on the floor, and with every blow more of the roof comes down where it shone
//  brace   THROUGH THE CRACKS   last phase: he jams himself shut and the fire goes out under him in jets along the floor. Between them is room; then they come where there was room. After it his arms are spent and he hangs open
//  reel    his grip is broken: so many blows without a pause. Both leaves stand wide, for a long time
// Three phases (from): into the second he goes by tearing (tear: the west leaf loses its hinge), into the third by burning (rage). He never gets anything back as long as somebody fights him.
// WHAT HURTS is one list, this.zones, whatever it comes from. Each is a shape on the floor with an hour: {id,by,kind,x,z,face, sector a,b,r,R | lane half,r,R | spot r,R, at: when it begins to hurt, last: for how long, dmg,push,as, locked: it will not move any more}.
//  sweep [from,to]: only the blade in it hurts, that goes across in `last`; run m/s: only its front hurts, that runs out. harms() says whether it hurts there and now, arrives() when it will. What is drawn, what hurts and what the tests ask are the same shapes.
// Metres, seconds, radians, +y up; face as everywhere atan2(x,z); angles grow toward his east side (+x of his own).
export const SIZE=1.6;
export const SHAPE={half:2.02,deep:.64/* the frame: half its width and depth */,high:6.4,girth:.95,parts:[-1.25,0,1.25]/* where blows find him, across */,r:.85,h:5.4,lies:6.3/* so far his head comes when he lies on his face */};
export const DOOR={hp:5200,phases:[{from:1,cool:1.1,wind:1,walk:3.0,turn:2.0,link:0,kicks:1},{from:.66,cool:.85,wind:.95,walk:3.7,turn:2.25,link:.55,kicks:2},{from:.33,cool:.6,wind:.90,walk:4.3,turn:2.45,link:.85,kicks:3}],
 shut:.75/* oak and iron: so much of a blow counts while he is shut */,soft:1.5/* open, every blow counts half as much again */,wide:1.75/* his grip broken */,grip:17,forget:3.6,firm:20,linked:.45/* so much of his rest is left between two blows of a chain */,after:.5,greed:{most:5,hurry:.10},
 see:0,lose:17,patience:4,leash:12.4,home:3,turnWide:3.4,near:2.9/* so far off he stops */,answer:1.85,wake:3.2,
 pull:{to:8.6,off:.32,half:1.12,lane:8.6,wind:1.2,lock:.40,draw:.85,speed:12.5,aside:2.4,bite:{half:1.6,R:2.55},rest:1.05,dmg:38,push:1.5},
 glass:{n:4,late:.25,step:.16,half:.42,len:8.5,speed:12,tail:.9,dmg:14,push:.5},
 kick:{to:4.3,off:1.15,a:-.16,b:1.2,R:3.85,wind:.95,again:.78,lock:.34,out:.26,wide:.30,rest:1.0,step:1.6,dmg:42,push:1.35},
 stamp:{to:4.8,R:4.7,wind:1.1,lock:.34,rest:1.15,dmg:30,push:1.3},
 ring:{speed:8.6,len:10.5,band:.5,dmg:21,push:.9},
 rain:{r:1.0,fall:1.2/* s the place shines before it comes */,step:.09,dmg:10,push:.4,spread:5.4,room:2.5},
 clap:{to:4.9,off:.6,half:.80,R:4.5,wind:1.2,lock:.38,rest:1.3,dmg:40,push:1.6,step:2},
 splinters:{half:.62,len:10,speed:15,tail:1.2,dmg:21,push:.9,fan:.52},
 fall:{from:2.4,to:6.7,off:.35,half:2.05,R:6.4,wind:1.35,lock:.46,lies:1.9,rise:1.25,dmg:42,push:1.4,every:8},
 beam:{to:10.4,off:.45,R:10.6,r:.9,half:.34,sweep:.66,wind:1.75,lock:.45,out:1.35,turn:.6/* s it stands still before it comes back */,great:1.5,greatOut:2.3,rest:1.15,dmg:35,push:1.1},
 reap:{to:5.6,off:1.5,from:1.80,r:1.1,R:5.5,wind:1.15,again:.88,lock:.36,out:.42,wide:.30,rest:1.45,dmg:26,push:1.6,step:1.8},
 knock:{beats:[.80,1.25,1.70],n:[2,3,4],rest:1.1,every:12},
 brace:{to:10,wind:1.35,lock:.42,gap:1.1,n:5,fan:.60,half:.46,r:.9,R:10.5,last:.34,run:26,rest:2.3,dmg:13,push:.8,volleys:2,shown:.62/* + .22 s: so long the next one is seen before it comes */,every:18},
 reel:{len:5.6,first:.45},tear:{len:2.7,at:1.1},rage:{len:2.5,at:.95},lie:2.4,ash:1.6};
const TAU=Math.PI*2,W=DOOR,hyp=Math.hypot,cl=(x,a=0,b=1)=>Math.max(a,Math.min(b,x)),ss=k=>{k=cl(k);return k*k*(3-2*k)},turn=(a,b)=>Math.atan2(Math.sin(a-b),Math.cos(a-b)),PAD=.2/* so much of the hero himself */;

/* ---- the shapes on the floor ---- */
// where the blade of a sweep is, k 0..1 of its way. It gathers speed like a door
export const lead=(q,k)=>{const [a,b]=q.sweep;return a+(b-a)*(q.even?cl(k):cl(k)**1.35)};
// is x,z in the shape at all, and how far along it (metres from its beginning)
const within=(q,x,z)=>{const X=x-q.x,Z=z-q.z;if(q.kind==='lane'){const s=Math.sin(q.face),c=Math.cos(q.face),u=X*s+Z*c,v=X*c-Z*s;return Math.abs(v)<q.half+PAD&&u>q.r-PAD&&u<q.R+PAD?u:null}
 const d=hyp(X,Z);if(d>q.R+PAD||d<q.r-PAD)return null;if(q.kind==='spot')return d;const o=turn(Math.atan2(X,Z),q.face),pad=PAD/Math.max(d,.6);return q.full||o>q.a-pad&&o<q.b+pad?d:null};
// does it hurt him who stands there, at that hour
export const harms=(q,x,z,t)=>{const u=t-q.at;if(u<0||u>q.last)return false;const d=within(q,x,z);if(d===null)return false;if(q.run){const f=q.r+q.run*u;return q.band?Math.abs(d-f)<q.band:d<f+PAD&&d>f-q.tail-PAD}
 if(q.sweep){const o=turn(Math.atan2(x-q.x,z-q.z),q.face+lead(q,u/q.last));return q.width?Math.cos(o)>0&&Math.abs(Math.sin(o))*d<q.width+PAD:Math.abs(o)<q.wide+PAD/Math.max(d,.8)}return true};
// seconds from t until it hurts there; null: never any more
export const arrives=(q,x,z,t)=>{if(t>q.at+q.last||within(q,x,z)===null)return null;if(!q.run&&!q.sweep)return Math.max(0,q.at-t);for(let u=Math.max(0,t-q.at);u<=q.last+1e-6;u+=1/60)if(harms(q,x,z,q.at+u))return Math.max(0,q.at+u-t);return null};

export class LastDoor{
 // H, the fight: hero() {x,y,z,vx,vz,dodge: seconds in a roll that saves him else -1, safe, out, free: he stands on his own feet}, y(x,z), keep(p,r,was), route(x,z,X,Z) next way point or null, line(x,z,X,Z), roof(x,z): may glass fall there,
 //  drag(dx,dz,face) moves him, wound(x,z,{dmg,big,as,by}) true if it took, tell(what,data), rnd()
 constructor(H,home=[0,-4.4,0]){this.H=H;this.home=home;this.f={};this.reset()}
 reset(){const [x,z,face]=this.home;Object.assign(this.f,{x,z,y:this.H.y(x,z)??0,face,hp:W.hp,state:'sleep',st:0,dead:false,r:SHAPE.girth,cool:1,poise:0,pcool:0,firm:0,side:1,away:0,part:''});this.t=0;this.n=0;this.zones=[];this.phase=0;this.last='';this.times=0;this.links=0;this.linked=false;this.did={};this.second=0;this.greed=0;this.down=0;this.beam=null;this.mire=0;this.pulled=null;this.vol=0}
 get P(){return W.phases[this.phase]}
 get due(){const k=this.f.hp/W.hp;return k<W.phases[2].from?2:k<W.phases[1].from?1:0}
 get fury(){return this.phase>0}
 get awake(){return!['sleep','answer','wake'].includes(this.f.state)}
 // he stands open: every blow counts more
 get soft(){const f=this.f,p=f.part;switch(f.state){case'reel':return f.st>W.reel.first;case'pull':return p!=='rest'&&f.st>this.T*.62;case'clap':return p==='wind'&&f.st>this.T*.45&&f.st<this.T;case'beam':return p==='out';case'fall':return p==='rest'&&f.st<W.fall.lies;case'brace':case'reap':return p==='rest'/* the leaf has bitten into the brick: half of him is open until he has it back */;case'tear':return f.st>W.tear.at&&f.st<W.tear.len-.6;case'rage':return f.st>W.rage.at*.6&&f.st<W.rage.len-.6;case'seized':case'stagger':return true}return false}
 go(s,part='',d){const f=this.f;f.state=s;f.part=part;f.st=0;this.H.tell('state',{s,part,...d})}
 // a place in his own terms: x to his east side, z before him; and back
 local(x,z){const f=this.f,dx=x-f.x,dz=z-f.z,s=Math.sin(f.face),c=Math.cos(f.face);return[dx*c-dz*s,dx*s+dz*c]}
 out(x,z){const f=this.f,s=Math.sin(f.face),c=Math.cos(f.face);return[f.x+x*c+z*s,f.z-x*s+z*c]}
 // where blows find him: [{id,x,z,r,h,open}]
 parts(){const f=this.f,open=this.soft;if(f.dead)return[];const lie=this.down;return(lie>.5?[1.1,2.9,4.7].map(z=>[0,z,1.75,1.7]):SHAPE.parts.map(x=>[x,0,SHAPE.r,SHAPE.h])).map(([u,w,r,h],i)=>{const [x,z]=this.out(u,w);return{id:i===(lie>.5?0:1)?'enemy':'enemy'+i,x,z,r,h,open}})}

 /* ---- being hit ---- */
 // how much of a blow counts now
 takes(){return this.soft?this.f.state==='reel'?W.wide:W.soft:W.shut}
 hurt(dmg,x=0,z=0,cold=false,weight=1){const f=this.f;if(f.dead)return;const soft=this.soft;dmg=Math.max(1,Math.round(dmg*this.takes()));f.hp-=dmg;this.H.tell('bite',{dmg,soft});if(f.hp<=0){f.hp=0;return this.dies()}if(cold)return;f.poise+=(soft?1.5:1)*weight;f.pcool=W.forget;
  if(f.state==='sleep')return this.knocked();if(f.state==='home'){this.go('stalk');f.cool=.5}if(f.state==='stalk')f.cool=Math.max(0,f.cool-W.greed.hurry);
  if(f.poise>=W.grip&&!(f.firm>0)&&!['answer','wake','reel','tear','rage','fall'].includes(f.state))this.breaks()}
 burn(dmg){const f=this.f;if(f.dead||f.state==='sleep')return;f.hp=Math.max(1,f.hp-dmg)}
 knocked(){this.go('answer');this.H.tell('answer')}
 // his grip fails and both leaves fly open
 breaks(){const f=this.f;f.poise=0;f.firm=W.firm;this.off();this.links=0;this.go('reel');this.H.tell('breaks')}
 dies(){const f=this.f;f.dead=true;this.off();this.zones=[];this.go('die');this.H.tell('dies')}
 // whatever he was about to do is off. What is already on its way stays: fire on the floor, glass in the air
 off(){this.zones=this.zones.filter(q=>q.free||q.own!==this.move);this.beam=null;this.second=0;this.down=0;this.vol=0}
 stops(){this.off();this.zones=[]}
 thaws(){const f=this.f;if(f.dead)return;if(!['sleep','answer','wake','home','stalk','tear','rage'].includes(f.state)){this.stops();this.go('stalk')}f.cool=Math.max(f.cool,.6)}
 shaken(k){const S=this.f.state;if(this.f.dead)return;if(S==='sleep')return this.knocked();if(['answer','wake','tear','rage','reel','fall'].includes(S))return;this.off();this.len=.7+.7*k;this.go('stagger')}
 seized(to,k){const f=this.f;if(f.dead||['sleep','answer','wake','tear','rage','fall'].includes(f.state))return false;if(f.state!=='seized'){this.off();this.go('seized')}this.pulled={left:.15};void to;void k;return true}

 /* ---- one moment ---- */
 step(dt){const f=this.f,H=this.H,h=H.hero(),S=f.state;this.t+=dt;f.st+=dt;f.cool=Math.max(0,f.cool-dt);f.firm=Math.max(0,f.firm-dt);if(f.pcool>0&&(f.pcool-=dt)<=0)f.poise=0;this.mire=Math.max(0,this.mire-dt);for(const k in this.did)this.did[k]+=dt;
  if(!f.dead&&this.due>this.phase&&['stalk','reel'].includes(S)&&(S==='stalk'||f.st>W.reel.len-1.3)){this.turns()}
  const dx=h.x-f.x,dz=h.z-f.z,d=hyp(dx,dz),to=Math.atan2(dx,dz),off=turn(to,f.face),Q={h,d,to,off,low:Math.abs((h.y??0)-f.y)>=1.3};let go=0;this.look=null;this.rate=0;
  switch(f.state){case'sleep':break;
   case'answer':if(f.st>=W.answer)this.go('wake');break;
   case'wake':if(f.st>1.2){this.look=to;this.rate=1.2}if(f.st>=W.wake){this.go('stalk');f.cool=.45}break;
   case'stalk':{f.away=Q.low||d>W.lose?f.away+dt:0;if(h.out||f.away>W.patience){this.go('home');break}this.look=to;this.rate=Math.abs(off)>1.4?W.turnWide:this.P.turn;let on=off;if(d>5&&!H.line(f.x,f.z,h.x,h.z)){const q=H.route(f.x,f.z,h.x,h.z);if(q){this.look=Math.atan2(q[0]-f.x,q[1]-f.z);on=turn(this.look,f.face)}}if(d>W.near&&Math.abs(on)<.9)go=this.P.walk*cl((d-W.near+.2)/1);if(f.cool<=0&&!Q.low&&this.mire<=0)this.choose(Q)}break;
   case'home':{const [X,Z,A]=this.home,q=hyp(X-f.x,Z-f.z);if(!h.out&&!Q.low&&d<W.beam.to){this.go('stalk');f.cool=.6}else if(q>.25){const g=H.line(f.x,f.z,X,Z)?[X,Z]:H.route(f.x,f.z,X,Z)||[X,Z];this.look=Math.atan2(g[0]-f.x,g[1]-f.z);this.rate=2.4;go=Math.abs(turn(this.look,f.face))<.5?W.home:0;if(f.st>16){f.x=X;f.z=Z}}else if(!h.out){this.look=d<W.lose?to:A;this.rate=1.2}else{this.look=A;this.rate=2;f.hp=Math.min(W.hp,f.hp+dt*900);if(Math.abs(turn(A,f.face))<.04&&f.hp>=W.hp){this.phase=0;this.go('sleep');H.tell('healed')}}}break;
   case'reel':if(f.st>=W.reel.len){f.poise=0;this.rest(.35)}break;
   case'tear':case'rage':{const A=W[f.state];if(f.st<A.at){this.look=to;this.rate=1.4}if(!this.called&&f.st>=A.at){this.called=true;H.tell('bursts',{phase:this.phase})}if(f.st>=A.len){this.go('stalk');f.cool=0;if(!h.out)this.begin(this.phase===1?d<W.reap.to?'reap':'pull':'brace',Q)}}break;
   case'stagger':if(f.st>=this.len)this.rest(.3);break;
   case'seized':if((this.pulled.left-=dt)<0)this.rest(.8);break;
   case'die':return;
   default:this.moves(dt,Q)}
  if(this.look!==null)f.face+=cl(turn(this.look,f.face),-dt*this.rate,dt*this.rate);
  if(go>0)this.walks(go*dt);
  f.y+=((H.y(f.x,f.z)??f.y)-f.y)*(1-Math.exp(-dt*10));this.meets(h);
  this.zones=this.zones.filter(q=>this.t<=q.at+q.last)}
 // no farther than his leash, never where his feet would find no stone
 walks(m,a=this.f.face){const f=this.f,H=this.H,q={x:f.x+Math.sin(a)*m,z:f.z+Math.cos(a)*m},was={x:f.x,z:f.z};H.keep(q,1.45,was);const y=H.y(q.x+Math.sin(a),q.z+Math.cos(a));if(y!==null&&Math.abs(y-f.y)<.3&&(f.state==='home'||hyp(q.x-this.home[0],q.z-this.home[1])<Math.max(W.leash,hyp(was.x-this.home[0],was.z-this.home[1])))){f.x=q.x;f.z=q.z}}
 turns(){const f=this.f;this.off();this.phase=Math.min(this.phase+1,this.due);f.poise=0;f.firm=Math.max(f.firm,6);this.links=0;this.called=false;this.go(this.phase===1?'tear':'rage');this.H.tell('phase',{phase:this.phase})}
 rest(t){const linked=this.linked;this.off();this.go('stalk');this.f.cool=(t??this.P.cool)+(linked&&!this.links?W.after:0)+this.H.rnd()*.3;this.linked=false}

 /* ---- what next ---- */
 choose(Q){const f=this.f,{d,off,h}=Q,o=Math.abs(off),ph=this.phase,L=[],put=(n,w,every=0)=>{if((this.did[n]??99)<every)return;if(n===this.last)w*=this.times>1?0:.3;if(w>0)L.push([n,w])},line=this.H.line(f.x,f.z,h.x,h.z);
  if(d<W.stamp.to)put('stamp',o>1.25?5:.9);if(d<W.kick.to&&o<W.kick.off&&(ph===0||off>-.25))put('kick',ph?2.2:3);if(d<W.clap.to&&o<W.clap.off)put('clap',2.4,4);
  if(d<W.pull.to&&d>1.9&&o<W.pull.off&&line)put('pull',d>4?3.2:1.4,5);if(d<W.beam.to&&o<W.beam.off)put('beam',(ph?2.6:1.8)*(d>3.6?1:.35),7);if(d>W.fall.from&&d<W.fall.to&&o<W.fall.off)put('fall',2.4,W.fall.every);
  if(ph>0){if(d<W.reap.to&&o<W.reap.off)put('reap',2.4,7);put('knock',d>5?2.6:1.2,W.knock.every)}if(ph>1&&d<W.brace.to)put('brace',2.6,W.brace.every);
  if(!L.length)return;let w=L.reduce((s,a)=>s+a[1],0)*this.H.rnd();for(const [n,v] of L)if((w-=v)<=0){this.begin(n,Q);return}}
 begin(n,Q){const f=this.f;this.off();this.times=n===this.last?this.times+1:1;this.last=n;this.did[n]=0;if(!this.linked){this.links=this.H.rnd()<this.P.link?this.phase:0;this.linked=this.links>0}else if(this.links>0)this.links--;
  if(n==='kick')f.side=this.phase?1:Math.abs(Q.off)<.22?(this.H.rnd()<.5?1:-1):Q.off<0?-1:1;if(n==='reap')f.side=1/* he holds it on his west side: it goes from there to the east */;this.kicks=0;this.winds(n,Q)}
 // it begins. second: it follows on another without a pause
 winds(n,Q,second=0){const f=this.f,A=W[n],w=this.P.wind;this.move=++this.n;this.second=second;this.T=(second&&A.again?A.again:n==='knock'?A.beats[0]:A.wind)*w;this.lock=A.lock??.3;this.locked=false;this.vol=this.beat=0;this.go(n,'wind',{second,side:f.side,wind:n==='pull'?this.T+A.draw:this.T,rest:this.restOf(n)});this.lays(n,Q)}
 restOf(n){const A=W[n],k=this.links>0&&n!=='fall'?W.linked:1;return n==='fall'?A.lies+A.rise:(A.rest||1)*k}
 zone(o){const q={id:++this.n,own:this.move,x:this.f.x,z:this.f.z,face:this.f.face,r:0,last:.09,push:1,born:this.t,...o};this.zones.push(q);this.H.tell('zone',q);return q}
 // the shapes of a blow, laid out as it begins: until they are locked they turn with him
 lays(n){const f=this.f,A=W[n],at=this.t+this.T,Z=o=>this.zone({by:n,at,dmg:A.dmg,push:A.push,mine:true,...o});
  if(n==='pull'){Z({kind:'lane',half:A.half,r:.4,R:A.lane,last:A.draw,draws:true,dmg:0});Z({kind:'lane',half:A.bite.half,r:0,R:A.bite.R,at:at+A.draw,as:'crushed',by:'crush',quiet:true})}
  else if(n==='kick'){const s=f.side,a=s>0?A.a:-A.b,b=s>0?A.b:-A.a;Z({kind:'sector',a,b,r:0,R:A.R,last:A.out,sweep:s>0?[a,b]:[b,a],wide:A.wide,as:'flung'})}
  else if(n==='stamp'){Z({kind:'spot',R:A.R,as:'flung'});if(this.phase>1){const R=W.ring;Z({by:'ring',kind:'spot',r:A.R-1,R:R.len,run:R.speed,band:R.band,at:at+.12,last:(R.len-A.R+1)/R.speed,dmg:R.dmg,push:R.push,after:true})}}
  else if(n==='clap'){Z({kind:'sector',a:-A.half,b:A.half,r:0,R:A.R,as:'flung'});const L=W.splinters;for(const o of this.phase?[-L.fan,0,L.fan]:[0])Z({by:'splinters',kind:'lane',turned:o,face:f.face+o,half:L.half,r:2.6,R:L.len,run:L.speed,tail:L.tail,at:at+.10,last:(L.len-2.6+L.tail)/L.speed,dmg:L.dmg,push:L.push,after:true,group:'splinters'+this.move})}
  else if(n==='fall')Z({kind:'lane',half:A.half,r:0,R:A.R,as:'crushed'});
  else if(n==='beam'){const g=this.phase>1,a=g?A.great:A.sweep,s=this.way=this.H.rnd()<.5?1:-1;Z({kind:'sector',a:-a,b:a,r:A.r,R:A.R,last:g?A.greatOut:A.out,sweep:[-a*s,a*s],even:true,width:A.half})}
  else if(n==='reap'){const s=f.side;Z({kind:'sector',a:-A.from,b:A.from,r:A.r,R:A.R,last:A.out,sweep:[-A.from*s,A.from*s],wide:A.wide,as:'flung'})}
  else if(n==='brace')this.volley(at)}
 // jets under the shut gate. Every other volley comes where there was room
 volley(at){const A=W.brace,k=this.vol++,odd=k%2;for(let i=0;i<A.n+odd;i++)this.zone({by:'brace',kind:'lane',turned:(i-(A.n-1+odd)/2)*A.fan,half:A.half,r:A.r,R:A.R,run:A.run,tail:99,at,last:A.last,dmg:A.dmg,push:A.push,mine:true,jet:k,group:'jet'+this.move+'.'+k,face:this.f.face+(i-(A.n-1+odd)/2)*A.fan})}
 // glass out of the roof, r wide, in places round x,z; the first where the hero is
 roof(n,x,z,first){const A=W.rain,H=this.H,at=this.t+A.fall;let k=0;const L=[];if(first)L.push([x,z]);for(let i=0;i<40&&L.length<n;i++){const a=H.rnd()*TAU,l=1.4+H.rnd()*A.spread,q=[x+Math.sin(a)*l,z+Math.cos(a)*l];if((H.roof?.(...q)??true)&&[...L,...this.zones.filter(z=>z.by==='rain').map(z=>[z.x,z.z])].every(p=>hyp(p[0]-q[0],p[1]-q[1])>A.room))L.push(q)}for(const [X,Z] of L)this.zone({by:'rain',kind:'spot',x:X,z:Z,R:A.r,at:at+A.step*k++,last:.12,dmg:A.dmg,push:A.push,free:true,locked:true})}
 // what goes on while he does it
 moves(dt,Q){const f=this.f,H=this.H,n=f.state,A=W[n],T=this.T,{to,off,d,h}=Q;
  if(f.part==='wind'){if(!this.locked){if(f.st>=T-this.lock){this.locked=true;for(const q of this.zones)if(q.mine)q.locked=true;H.tell('locked',{by:n})}else{this.look=to;this.rate=n==='beam'?1.4:n==='fall'?1.5:2.1;/* he steps up to him while he winds up */if(A.step&&d>3.1&&Math.abs(off)<.7)this.walks(Math.min(1,d-3.1)*A.step*dt)}}
   for(const q of this.zones)if(q.mine&&!q.locked&&q.own===this.move){q.x=f.x;q.z=f.z;q.face=f.face+(q.turned||0)}
   if(n==='knock'){/* three beats, and each brings more down */const i=this.beat||0;if(f.st>=A.beats[i]*this.P.wind){H.tell('contact',{by:n,index:i});this.roof(A.n[i]+(this.phase>1?1:0),h.x+(h.vx||0)*.35,h.z+(h.vz||0)*.35,true);this.beat=i+1;if(this.beat>=A.beats.length){this.beat=0;this.done(n)}}return}
   if(f.st>=T){this.strikes(n,Q)}return}
  if(f.part==='draw'){const k=ss(f.st/.25);this.drags(dt,k);if(f.st>=A.draw){H.tell('contact',{by:n});this.done(n)}return}
  if(f.part==='out'){if(n==='beam'){const q=this.zones.find(q=>q.by==='beam'&&q.own===this.move);if(this.vol===0&&f.st>=this.outs){if(this.phase===1){/* and back the way it went */this.vol=1;const s=this.way=-this.way,a=A.sweep;this.zone({by:'beam',kind:'sector',a:-a,b:a,r:A.r,R:A.R,at:this.t+A.turn,last:A.out,sweep:[-a*s,a*s],even:true,width:A.half,dmg:A.dmg,push:A.push,mine:true,locked:true,back:true});H.tell('turns',{});return}}
     this.beam=this.lights();if(!q&&!this.beam){H.tell('beam_off');this.done(n)}return}
   if(n==='brace'){if(this.vol<A.volleys+(this.phase>1?1:0)&&f.st>=this.outs-A.shown){/* the next is laid out while the last one still burns */this.volley(this.t+A.shown+.22);this.outs+=A.gap;for(const q of this.zones)if(q.mine)q.locked=true;H.tell('swells',{})}const left=this.zones.some(q=>q.by==='brace'&&q.own===this.move);for(const q of this.zones)if(q.by==='brace'&&!q.told&&this.t>=q.at){q.told=true;if(!this.zones.some(p=>p!==q&&p.group===q.group&&p.told))H.tell('contact',{by:n,index:q.jet})}if(!left&&this.vol>=A.volleys+(this.phase>1?1:0))/* between two volleys there may be no fire at all */this.done(n);return}
   if(f.st>=this.outs)this.done(n);return}
  /* and stands there */
  if(n==='fall'){this.down=f.st<A.lies?1:cl(1-(f.st-A.lies)/A.rise);if(!this.rose&&f.st>=A.lies){this.rose=true;H.tell('rises')}if(f.st>=A.lies+A.rise)this.over();return}
  if(n==='kick'||n==='reap'){const q=this.follows(n,Q);if(q&&f.st>=.18){this.kicks++;f.side=q[1];this.winds(q[0],Q,1);return}}
  if(f.st>=this.restOf(n))this.over()}
 // once more, and with which: [move, side] or null
 follows(n,Q){const ph=this.phase;if(this.kicks>=this.P.kicks-1||Q.d>5||Math.abs(Q.off)>1.6||Q.low||Q.h.out)return null;if(!ph)return null;if(n==='reap')return this.phase>1&&Q.d<W.reap.to?['reap',-this.f.side]:null;return Q.off>-.1&&Q.d<W.kick.to?['kick',1]:['reap',1]}
 over(){this.rose=false;const k=this.links>0;this.off();this.go('stalk');this.f.cool=(k?.08:this.P.cool+(this.linked?W.after:0))+this.H.rnd()*(k?.05:.35);if(!k)this.linked=false}
 done(n){this.f.part='rest';this.f.st=0;this.H.tell('rests',{by:n});if(n!=='fall')this.down=0}
 // the moment it was all about
 strikes(n,Q){const f=this.f,H=this.H,A=W[n],ph=this.phase,{h}=Q;this.outs=n==='kick'||n==='reap'?A.out:n==='beam'?(ph>1?A.greatOut:A.out):n==='brace'?A.gap:.09;
  if(n==='pull'){f.part='draw';f.st=0;H.tell('draws',{});if(ph>0){/* loose glass out of the works, along lines to him */const G=W.glass;for(let i=0;i<G.n+ph-1;i++){const e=i%2?1:-1,a=f.face+e*(.42+.34*(i>>1)+H.rnd()*.12),R=G.len;this.zone({by:'glass',kind:'lane',x:f.x+Math.sin(a)*(R+1.2),z:f.z+Math.cos(a)*(R+1.2),face:turn(a+Math.PI,0),half:G.half,r:0,R,run:G.speed,tail:G.tail,at:this.t+.62+G.late+G.step*i,last:R/G.speed,dmg:G.dmg,push:G.push,free:true,locked:true})}}return}
  for(const q of this.zones)if(q.after&&q.own===this.move)q.free=true;/* on its way: nothing calls it back */H.tell('contact',{by:n,side:f.side});f.part='out';f.st=0;
  if(n==='stamp')this.roof(3+ph,h.x,h.z,ph>0);
  else if(n==='fall'){this.down=1;this.done(n)}
  if(n==='stamp'||n==='clap')this.done(n)}
 // where the light is now: {angle from his face, k 0..1, back}
 lights(){for(const q of this.zones)if(q.by==='beam'&&q.own===this.move){const u=this.t-q.at;return{angle:lead(q,u/q.last),k:1,back:!!q.back,wait:u<0}}return null}
 // the wind takes whoever stands in the lane
 drags(dt,k){const f=this.f,h=this.H.hero(),A=W.pull;if(h.dodge>=0||h.out||Math.abs((h.y??0)-f.y)>1.3||h.free===false)return;const [x,z]=this.local(h.x,h.z);if(!(z>.3&&z<A.lane+.1&&Math.abs(x)<A.half+.26))return;if(this.caught!==this.move){this.caught=this.move;this.H.tell('caught',{z})}const nz=Math.max(1.35,z-A.speed*k*dt),nx=x-cl(x,-A.aside*dt,A.aside*dt),[X,Z]=this.out(nx,nz);this.H.drag(X-h.x,Z-h.z,f.face+Math.PI)}
 // whatever hurts, wherever it comes from
 meets(h0){let h=h0;for(const q of this.zones){if(!q.dmg||q.met||this.t<q.at)continue;h=this.H.hero();if(h.out)return;if(!harms(q,h.x,h.z,this.t)||Math.abs((h.y??0)-this.f.y)>1.5)continue;if(h.dodge>=0){if(!q.passed){q.passed=true;this.H.tell('through',{by:q.by})}continue}
   let a;if(q.kind==='lane')a=q.by==='fall'?q.face+(this.local(h.x,h.z)[0]<0?-1.2:1.2):q.face;else if(q.by==='rain')a=Math.atan2(h.x-q.x,h.z-q.z);else if(q.sweep&&!q.width){const s=Math.sign(q.sweep[1]-q.sweep[0]);a=Math.atan2(h.x-q.x,h.z-q.z)+s*.75}else a=Math.atan2(h.x-q.x,h.z-q.z);
   if(this.H.wound(Math.sin(a),Math.cos(a),{dmg:q.dmg,big:q.push,as:q.as,by:q.by})){for(const p of this.zones)if(p===q||q.group&&p.group===q.group)p.met=true;this.H.tell('hit',{by:q.by,id:q.id})}}}
 // would it hurt who stood there at this very moment, and by what
 hurts(x,z,by){for(const q of this.zones)if(q.dmg&&(!by||q.by===by)&&harms(q,x,z,this.t))return q;return null}
 // seconds until something hurts there; null: nothing on its way
 soon(x,z){let t=null;for(const q of this.zones){if(!q.dmg||q.met)continue;const e=arrives(q,x,z,this.t);if(e!==null&&(t===null||e<t))t=e}return t}
}
