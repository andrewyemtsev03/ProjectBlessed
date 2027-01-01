// THE HAULERS of a roaming place: pairs of bent, masked men with one rope between them. How a pack finds him and gives up is roam-pack.js, what becomes of one of them roam-beast.js, the man himself hauler.js, the rope rope.js, their voice hauler-snd.js. Here is what is theirs alone: THE ROPE RUN.
//   Two by two they stand off from him, the rope between them. They stamp once together, the rope jumps tight, and the strip between them breaks up exactly as wide and as long as they will run it. Then they run, abreast, and the rope takes his feet away. Through the rope one can roll; one blow on it cuts it, and both pitch on their faces. Each man by himself is slow and has only his shoulder, until they have tied it again.
//   One pair runs, the next waits until it has passed: one clock for all blows of the place (roam-attack.js: Turns).
//
// ==== THE OWNER'S NUMBERS: everything that says how hard they are. Proposals, never tried by the owner, after the Haulers' card (design/world/first-green/creatures.md); change them here and nowhere else ====
export const NUMBERS={
 pack:[4,4],        // so many of them, always two by two
 health:45,         // two strokes of the longsword. The hero has 100
 size:1,            // 1.95 metres, as the body was made
 notices:10,        // metres at which one that looks his way sees him; from `hears` on it needs no eyes
 hears:3,
 leash:22,          // metres beyond their own ground they follow him
 patience:3.5,      // seconds out there before they turn round
 walk:1.5,          // metres a second, among themselves and alone
 alone:2.4,         // the fastest one of them goes by himself. He runs 4.6, sprints 7.5
 together:3.5,hurry:6, // two with the rope, and when he is far
 stands:6.4,        // metres from him, where a pair waits for its turn
 apart:3.7,         // metres between the two
 run:{damage:10,push:1.0,warns:.90,locks:.30,runs:1.0,rests:1.10,after:3.6/* seconds between two ropes that reach him */,long:8,half:2.0,from:4,to:9,least:4.5/* a strip shorter than that is not worth it */},
 shoulder:{damage:8,push:.9,warns:.70,locks:.25,lasts:.14,rests:.80,long:2.2,half:.4,from:1.8},
 rests:[2.2,3.4],   // seconds before the same pair runs again
 pause:[.9,1.5],    // between two blows of the whole pack
 falls:1.15,        // seconds they lie when the rope is cut, open to a hard blow
 single:4};         // seconds each is by himself before they tie it again
// ================================================================================================================================================
import {Herd} from './roam-hog.js';import {Rope} from './rope.js';import {NEAR} from './roam-attack.js';
const N0=NUMBERS,cl=(x,a=0,b=1)=>Math.max(a,Math.min(b,x)),turn=(a,b)=>Math.atan2(Math.sin(a-b),Math.cos(a-b)),hyp=Math.hypot;
export const HAULER={id:'hauler',name:'Hauler',r:.40,h:1.75*N0.size,hp:N0.health,light:true,open:true,apart:1.15,varies:.02,back:1.0/* a blow he lives through moves him no farther */,bowls:12,lies:9,sinks:1.8,down:.9,rises:.95,alert:.7,steps:1e9/* his feet tell for themselves */,
 pace:{walk:N0.walk,run:N0.alone,turn:4,quick:9},stride:{walk:N0.walk,run:N0.alone},sight:{far:N0.notices,arc:1.3,near:N0.hears},
 pack:{size:N0.pack,leash:N0.leash,patience:N0.patience,turns:1,together:0,apart:N0.pause,ring:[3.4,4.4],open:1.5,call:[13,.3],seat:1.3,roams:[14,26],does:['idle','coil','rest']},
 moves:{idle:'idle',walk:'walk',run:'walk',rest:'rest',coil:'coil',feed:'coil',watch:'watch',ready:'ready',alert:'notice',hurt:'reel',step:'flinch',fly:'fly',down:'down',up:'up',die:'die'},
 attacks:[{name:'shoulder',clips:['shoulder_wind','shoulder','shoulder_rest'],times:[N0.shoulder.warns,N0.shoulder.locks,N0.shoulder.lasts,N0.shoulder.rests],shape:'lane',length:N0.shoulder.long,half:N0.shoulder.half,nose:.62,from:N0.shoulder.from,dmg:N0.shoulder.damage,push:N0.shoulder.push,cool:[1,2]},
  /* never chosen by one of them for himself (near): Haulers.runs */{name:'rope',clips:[null,null,'rope_rest'],times:[N0.run.warns,N0.run.locks,N0.run.runs,N0.run.rests],shape:'lane',length:N0.run.long,half:N0.run.half,nose:0,near:99,dmg:N0.run.damage,push:N0.run.push,as:'flung',single:true,cool:[.2,.3]}]};
const roped=q=>q.state==='strike'&&q.now?.name==='rope',going=q=>roped(q)&&q.t<q.now.wind+q.now.strike;

/* ---- one of them, as the rules know him ---- */
class Body{
 constructor(r,herd){this.r=r;this.herd=herd;this.root=r.root;this.mesh=r.mesh;this.meshes=r.meshes;this.bend=r.bend;this.skins={hauler:[r.mesh.material]};this.q=null;this.word='';this.yaw=null;this.w=0;this.t=0;this.px=this.pz=0;this.v=0;this.vx=this.vz=0;this.lag=[0,0];this.run=null;this.daze=0;this.pair=null;r.on((n,d)=>herd.hears(this,n,d))}
 set size(k){this.r.size=k}get size(){return this.r.size}
 get tied(){return!!this.pair?.tied}
 get hunts(){return this.q?.pack?.mode==='hunt'}
 place(x,y,z,face){this.face=face;this.at??={x,y,z};this.at.x=x;this.at.y=y;this.at.z=z;this.r.place(x,y,z,this.yaw??(this.yaw=face))}
 pace(){}hide(on=true){this.root.visible=!on}frame(){return this}
 play(w,o={}){if(!w)return;const r=this.r;this.word=w;this.foot=w==='walk';if(this.foot)return this.gait(1);if(w==='fly'){r.play('thrown');this.air=this.toss=true}else if(w==='down')this.lands();else if(w==='die'){if(!this.q?.fly)r.play('die')}else if(w==='idle'&&this.hunts)r.play(this.tied?'haul':'ready',{keep:true});else r.play(w,o.fade===0?{from:o.from}:{})}
 gait(v){const now=this.r.clip,c=this.tied?v>(now==='run'?4.0:4.8)?'run':'haul':'walk';if(c!==now)this.r.play(c)}
 lands(){this.air=false;const dead=this.q&&!this.q.lives;if(!/^(land|die|fall_cut)$/.test(this.r.clip))this.r.play('land',{dead})}
 // the rope he hung in is gone
 falls(){this.word='down';this.foot=false;this.r.play('fall_cut',{dir:1})}
 step(dt){const r=this.r,q=this.q;if(!q){r.step(dt);return}if(this.toss&&q.fly){this.toss=false;r.thrown(q.fly.v[0],q.fly.v[2])}const p=this.at,h=q.W.hero;this.t+=dt;if(q.state==='dead'&&q.t>q.K.lies){r.root.position.y=p.y;r.still();return}
  if(dt>0){const dx=p.x-this.px,dz=p.z-this.pz,k=1-Math.exp(-dt*16),m=hyp(dx,dz);if(m>2)this.vx=this.vz=0;else{this.vx+=(dx/dt-this.vx)*k;this.vz+=(dz/dt-this.vz)*k}this.v=hyp(this.vx,this.vz);/* shoved aside at once, it takes a moment to get there */const G=this.lag,most=13*dt,e=Math.exp(-dt*11);G[0]*=e;G[1]*=e;if(m>most&&m<2&&q.lives&&q.state!=='fly'){const c=1-most/m;G[0]-=dx*c;G[1]-=dz*c}if(!q.lives||m>=2)G[0]=G[1]=0}this.px=p.x;this.pz=p.z;
  if(q.caught>0){if(r.clip!=='reel')r.play('reel');dt=Math.min(.05,dt*4)}else if(this.foot&&dt>0)this.gait(this.v);
  const near=hyp(h.x-p.x,h.z-p.z);if(q.lives&&(this.hunts||q.state==='alert'||q.role==='watch'&&q.sure>.25&&near<12))r.lookAt(h.x,h.y+1.3,h.z);else r.lookAt(null);
  this.turns(dt);/* two with one rope keep step */const m=this.pair?.tied&&this.pair.b===q?this.pair.a.b.r.pose:null,o=r.pose;if(m&&m.going&&o.going&&m.gait_===o.gait_)o.ph=(o.ph+cl(turn((m.ph-o.ph)*Math.PI*2,0)/(Math.PI*2),-.5,.5)*Math.min(1,dt*5)+1)%1;
  r.place(p.x+this.lag[0],p.y,p.z+this.lag[1],this.yaw);r.step(dt)}
 turns(dt){const q=this.q;if(q.state==='fly'||!q.lives){if(q.state==='fly'&&q.lives)this.yaw=this.face;this.w=0;return}if(dt<=0)return;const n=Math.ceil(dt/.02),h=dt/n,s=q.state==='strike'?18:this.hunts?11:6,top=this.hunts?7:2.4;for(let i=0;i<n;i++){this.w+=(turn(this.face,this.yaw)*s*s-1.9*s*this.w)*h;this.w=cl(this.w,-top,top);this.yaw+=this.w*h}}
}

/* ---- all of them ---- */
class Haulers extends Herd{
 constructor(L,ropes){super(L,N0);this.ropes=ropes;this.pairs=null;this.loose=[]}
 enter(w,prime){super.enter(w,prime);for(const r of this.ropes)for(const b of r.b){w.join(b);w.own?.known?.(b.root);prime(w,b.root)}}
 body(i){return new Body(this.L[i],this)}
 near(){}apart(){}
 // who belongs to whom: one after the other within a pack
 ties(beasts){this.pairs=[];const by=new Map();for(const q of beasts){if(!by.has(q.pack))by.set(q.pack,[]);by.get(q.pack).push(q)}let n=0;for(const L of by.values())for(let i=0;i<L.length;i+=2)if(L[i+1])this.pairs.push(this.pair(L[i],L[i+1],this.ropes[n++]));else this.loose.push({q:L[i],t:0})}
 pair(a,b,rope,tied=true){const p={a,b,rope,tied,cool:1+Math.random()*1.2,alone:0,C:null,face:0,s:1,tight:0,len:0,go:null};a.b.pair=b.b.pair=p;const H=this;
  /* the rope can be struck by itself, where it is nearest to him */const q=a,at=()=>p.rope.near(H.F.pos.x,H.F.pos.z);p.target={id:a.id+':rope',q,get x(){return at().x},get y(){return at().y-.25},get z(){return at().z},r:.20,h:.5,hp:1,max:1,light:true,get open(){return false},set open(v){},hurt:h=>H.cut(p,h),burn:()=>H.cut(p),parried(){},thrown(){}};a.targets=[a.target];if(tied)this.knot(p);else p.alone=0;return p}
 knot(p){p.tied=true;p.rope.whole();p.a.targets=[p.a.target,p.target];/* who stands on which side: the rope is on the inner shoulder */this.sides(p)}
 sides(p){const {a,b}=p,f=p.C?p.face:Math.atan2(this.F.pos.x-(a.x+b.x)/2,this.F.pos.z-(a.z+b.z)/2);p.s=(a.x-b.x)*Math.cos(f)-(a.z-b.z)*Math.sin(f)>=0?1:-1;a.b.r.bears(-p.s);b.b.r.bears(p.s)}
 // one of the two is no more, or the rope is cut: back:false he let go of it himself
 parts(p){if(!p.tied)return false;p.tied=false;p.go=null;p.C=null;p.alone=N0.single;p.rope.cut();p.a.targets=[p.a.target];return true}
 cut(p,h){if(!p.tied)return;const ran=going(p.a)||going(p.b),m=p.rope.mid;this.parts(p);this.F.note('cut',{id:p.a.id,ran});this.voice?.hear('cut',{x:m.x,z:m.z});this.w?.weather?.grain&&this.fibres(m);
  for(const q of[p.a,p.b]){if(!q.lives||q.iced||q.caught>0||q.state==='fly'||q.state==='down')continue;q.pack?.struck(q);const s=Math.sin(q.face),c=Math.cos(q.face);q.stops();q.landed=true;q.go('down');q.till=N0.falls;q.clip='';q.b.slides=ran?1.5:.5;q.b.way=[s,c];q.b.falls();q.cool=Math.max(q.cool,1.2)}}
 fibres(m){const A=this.w.weather;for(let i=0;i<26;i++){const a=Math.random()*6.283,v=.4+Math.random()*1.4;A.grain(m.x,m.y,m.z,Math.sin(a)*v,.3+Math.random()*1.4,Math.cos(a)*v,.003+.004*Math.random(),.4+.4*Math.random())}}

 /* ---- together ---- */
 // instead of the rules' own way, for two with a rope: metres to go in this moment
 held(q,dt){const b=q.b,p=b.pair;if(b.slides>0&&q.state==='down'){const v=b.slides*3.2;b.slides-=dt*3;return[b.way[0]*Math.max(0,v)*dt,b.way[1]*Math.max(0,v)*dt]}
  if(!p||!p.tied&&!p.joins)return null;
  if(roped(q))return this.runs(p,q,dt);
  if(!q.free||q.pack?.mode!=='hunt'&&!p.joins||!p.C)return null;
  const t=this.slot(p,q),x=t[0]-q.x,z=t[1]-q.z,d=hyp(x,z),v=Math.min(d*5,Math.max(p.v+.9,p.joins?N0.alone:N0.together));q.face+=cl(turn(p.face,q.face),-5*dt,5*dt);if(d<.05)b.near=true;const go=d>.10?v:0;/* he goes, or he stands: the body sees to its feet */const w=go>.35?'walk':'idle';if(b.word!==w&&(w==='walk'||b.v<.25)){q.clip='';b.play(w)}q.state=go>.1?'go':'stay';return d>1e-4&&go?[x/d*Math.min(go*dt,d),z/d*Math.min(go*dt,d)]:[0,0]}
 slot(p,q){const e=(q===p.a?1:-1)*p.s*N0.apart/2;return[p.C[0]+Math.cos(p.face)*e,p.C[1]-Math.sin(p.face)*e]}
 // where the two of them go as one: off from him, each pair on a side of its own
 steers(p,dt){const W=p.a.W,h=W.hero;if(!p.C){p.C=[(p.a.x+p.b.x)/2,(p.a.z+p.b.z)/2];p.v=0;const x=p.a.x-p.b.x,z=p.a.z-p.b.z,to=Math.atan2(h.x-p.C[0],h.z-p.C[1]);/* the nearer of the two ways to stand in line */p.face=hyp(x,z)>.5?[Math.atan2(-z,x),Math.atan2(z,-x)].sort((a,b)=>Math.abs(turn(a,to))-Math.abs(turn(b,to)))[0]:to;this.sides(p)}
  let gx,gz,to;if(p.joins){gx=p.J[0];gz=p.J[1];to=p.face}else{const x=p.C[0]-h.x,z=p.C[1]-h.z,d=hyp(x,z)||1;let a=Math.atan2(x,z);to=a+Math.PI;for(const o of this.pairs){if(o===p||!o.tied||!o.C)continue;const e=turn(a,Math.atan2(o.C[0]-h.x,o.C[1]-h.z));if(Math.abs(e)<1.5)a+=(e<0?-1:1)*(1.5-Math.abs(e))*.6}const k=Math.abs(d-N0.stands)<.9&&Math.abs(turn(a,Math.atan2(x,z)))<.1?d:N0.stands;gx=h.x+Math.sin(a)*k;gz=h.z+Math.cos(a)*k;if(!W.on(gx,gz,.5)){gx=h.x+x/d*Math.min(d,N0.stands);gz=h.z+z/d*Math.min(d,N0.stands)}}
  const x=gx-p.C[0],z=gz-p.C[1],d=hyp(x,z),late=Math.max(...[p.a,p.b].map(q=>{const s=this.slot(p,q);return q.free?hyp(s[0]-q.x,s[1]-q.z):0})),want=late>1.3?.3:d>3.5&&!p.joins?N0.hurry:Math.min(p.joins?N0.alone:hyp(p.C[0]-h.x,p.C[1]-h.z)<N0.stands-.5?N0.walk/* he is upon them: they give ground no faster than that */:N0.together,d*2.5);p.v=(p.v||0)+cl((d>.15?want:0)-(p.v||0),-9*dt,6*dt);const g=Math.min(p.v*dt,d),X=p.C[0]+x/(d||1)*g,Z=p.C[1]+z/(d||1)*g;if(W.y(X,Z)!==null){p.C[0]=X;p.C[1]=Z}p.face+=cl(turn(to,p.face),-1.5*dt,1.5*dt)}
 // how far both can run from here
 strip(p){const s=Math.sin(p.face),c=Math.cos(p.face);let L=N0.run.long;for(const q of[p.a,p.b]){const o=this.slot(p,q);let y=q.y;for(let d=.3;d<=L;d+=.25){const x=o[0]+s*d,z=o[1]+c*d,h=q.W.y(x,z);if(h===null||Math.abs(h-y)>.5||!q.W.on(x,z,.3)){L=Math.max(0,d-.4);break}y=h}}return L}
 // is it their turn?
 begins(p){const {a,b}=p,W=a.W,h=W.hero,T=W.turns,R=N0.run;if(p.cool>0||!a.free||!b.free||a.iced||b.iced||a.pack.mode!=='hunt'||h.down||h.held||Math.abs(h.y-a.y)>.9||!T||T.busy())return;const d=hyp(h.x-p.C[0],h.z-p.C[1]);if(d<R.from||d>R.to||Math.abs(turn(Math.atan2(h.x-p.C[0],h.z-p.C[1]),p.face))>.4)return;for(const q of[a,b]){const s=this.slot(p,q);if(hyp(s[0]-q.x,s[1]-q.z)>.45)return}
  const A=a.A.find(A=>A.name==='rope'),lands=A.wind+d/(R.long/R.runs);if(!T.fits(A.wind)||W.t+lands<Math.max((T.land??-9)+Math.max(.8,a.pack.pause??0),(this.ran_??-9)+R.after)||!W.sees(a,h)&&!W.sees(b,h)||this.strip(p)<Math.min(R.least,d+.5))return;T.says(A.wind+A.strike);this.ran_=T.land=W.t+lands;a.pack.pause=a.pack.between(N0.pause);a.pack.note('strikes',{id:a.id,with:b.id});p.go=null;p.hit=false;p.stamped=p.tight_=false;for(const q of[a,b]){q.strikes(A);q.done_=true;q.part=0;q.waited=0;q.b.word='rope';q.b.foot=false;q.b.r.play('rope_wind')}}
 runs(p,q,dt){const A=q.now,o=q===p.a?p.b:p.a;if(q.t>=A.wind+A.strike)return null;/* one of them was stopped: so is the other */if(!roped(o)||!o.lives){this.ends_(q);return[0,0]}
  if(p.ran!==this.t){p.ran=this.t;const W=q.W,h=W.hero,S=()=>Math.sin(p.face),C=()=>Math.cos(p.face);
   if(q.t<A.wind-A.lock){const to=Math.atan2(h.x-p.C[0],h.z-p.C[1]);p.face+=cl(turn(to,p.face),-1.3*dt,1.3*dt);p.len=this.strip(p)}
   else if(q.t>=A.wind){if(!p.go){p.go={x:p.C[0],z:p.C[1],at:0,t:0};for(const e of[p.a,p.b]){e.b.r.play('rope_run');e.b.word='rope_run'}}const g=p.go,was=g.at;g.t+=dt;g.at=Math.min(p.len,g.at+N0.run.long/N0.run.runs*1.06*(1-.7*Math.exp(-g.t/.06))*dt);p.C[0]=g.x+S()*g.at;p.C[1]=g.z+C()*g.at;
    /* the rope goes over the ground between them: who stands there when it comes by */const on=(h.x-g.x)*S()+(h.z-g.z)*C(),side=Math.abs((h.x-g.x)*C()-(h.z-g.z)*S());if(!p.hit&&!h.down&&Math.abs(h.y-q.y)<=1&&side<=N0.run.half+NEAR&&on>was-.25&&on<=g.at+NEAR){if(h.safe){if(!p.through){p.through=true;this.F.note('through',{id:q.id})}}else{p.hit=true;W.note?.('lands',{id:q.id,yes:true});q.wounds(A,p.face)}}
    if(g.at>=p.len-1e-3){for(const e of[p.a,p.b])this.ends_(e);p.through=false;return[0,0]}}}
  q.face=p.face;const s=this.slot(p,q),x=s[0]-q.x,z=s[1]-q.z,d=hyp(x,z),m=q.t<A.wind?Math.min(d,2.2*dt):Math.min(d,14*dt);return d>1e-4?[x/d*m,z/d*m]:[0,0]}
 ends_(q){const A=q.now;q.t=A.wind+A.strike+.001;q.part=1;q.landed=q.done_=true;const p=q.b.pair;p.cool=N0.rests[0]+(N0.rests[1]-N0.rests[0])*Math.random()+A.len-A.wind-A.strike}
 // after a while by themselves they tie it again
 joins(p,dt){const {a,b}=p;if((p.alone-=dt)>0||!a.lives||!b.lives)return;if(!p.joins){if(!a.free||!b.free||hyp(a.x-b.x,a.z-b.z)>9||a.pack.mode==='hunt'&&a.W.turns?.busy())return;p.joins=true;p.C=null;p.late=0;p.J=[(a.x+b.x)/2,(a.z+b.z)/2];this.steers(p,0)}
  const ok=q=>{const s=this.slot(p,q);return q.free&&hyp(s[0]-q.x,s[1]-q.z)<.7};if(!a.free&&a.state!=='go'||!b.free){if((p.late+=dt)>3){p.joins=false;p.alone=1}return}if(ok(a)&&ok(b)||(p.late+=dt)>5){p.joins=false;if(p.late>5){p.alone=1;p.C=null;return}this.knot(p);p.cool=1.2;this.F.note('tied',{id:a.id});for(const q of[a,b]){q.stops();q.go('up');q.till=.8;q.clip='';q.b.word='picks';q.b.foot=false;q.b.r.play('picks')}}}
 // two who have lost the other one find each other
 widows(dt){for(const p of this.pairs){if(p.over||p.a.lives&&p.b.lives)continue;if(p.tied){const live=p.a.lives?p.a:p.b.lives?p.b:null,ran=live&&going(live);this.parts(p);if(live&&ran&&!live.iced){this.ends_(live);live.stops();live.go('down');live.till=N0.falls;live.clip='';live.b.slides=1;live.b.way=[Math.sin(live.face),Math.cos(live.face)];live.b.falls()}}p.over=true;p.joins=false;p.C=null;p.a.targets=[p.a.target];for(const q of[p.a,p.b])if(q.lives)this.loose.push({q,t:N0.single,p})}
  const L=this.loose=this.loose.filter(o=>o.q.lives);for(const o of L)o.t-=dt;for(let i=0;i<L.length;i++)for(let j=i+1;j<L.length;j++){const o=L[i],e=L[j];if(o.t>0||e.t>0||o.q.pack!==e.q.pack||!(o.p||e.p))continue;const old=o.p||e.p;this.pairs=this.pairs.filter(p=>p!==old);this.loose=L.filter(k=>k!==o&&k!==e);const k=this.pair(o.q,e.q,old.rope,false);this.pairs.push(k);return}}

 step(dt,raw,beasts){if(!this.pairs)this.ties(beasts);if(dt>0){for(const q of beasts)q.b.q??=q;this.widows(dt);for(const p of this.pairs){if(p.over)continue;p.cool-=dt;const {a,b}=p,hunt=a.pack.mode==='hunt';if(!p.tied)this.joins(p,dt);if(p.tied||p.joins){/* never one of them alone */for(const q of[a,b])if(q.lives)q.cool=Math.max(q.cool,.5)}
   if(p.tied&&!hunt){p.C=null;/* side by side also when nobody is there */const s=a.seat,t=b.seat;if(s&&t){const d=hyp(s[0]-t[0],s[1]-t[1]);if(d<1.5||d>3.2){const w=d>.1?Math.atan2(t[0]-s[0],t[1]-s[1]):Math.random()*6.283;b.seat=a.pack.place(s[0]+Math.sin(w)*2.3,s[1]+Math.cos(w)*2.3);b.sat=false}}}
   if((p.tied&&hunt||p.joins)&&!roped(a)&&!roped(b)){this.steers(p,dt);if(p.tied)this.begins(p)}}}
  super.step(dt,raw,beasts);this.hang(dt)}
 // the ropes, when the men stand where they stand
 hang(dt){const cam=this.L[0].cam,floor=(x,z)=>this.F.arena.y(x,z)??-9;for(const p of this.pairs){const {a,b}=p,G=p.grip??=[{shoulder:[0,0,0],hand:[0,0,0]},{shoulder:[0,0,0],hand:[0,0,0]}],seen=q=>!q.done&&q.b.root.visible&&(!q.lives||q.b.pair===p)/* he has another rope now */,A=seen(a)?a.b.r.rope(G[0]):null,B=seen(b)?b.b.r.rope(G[1]):null;p.rope.hide(0,!A);p.rope.hide(1,!B);if(!A&&!B)continue;const wound=roped(a)&&a.t>a.now.wind*.42&&a.t<a.now.wind+a.now.strike,to=!p.tied?0:wound?1:a.pack.mode==='hunt'?.55:0;p.tight+=(to-p.tight)*(1-Math.exp(-dt*(wound?26:4)));if(wound&&!p.tight_){p.tight_=true;const m=p.rope.mid;this.voice?.hear('tight',{x:m.x,z:m.z});this.F.note('tight',{id:a.id})}
   p.rope.step(p.a.iced||p.b.iced?0:dt,A,B,{tight:p.tight,floor,cam});const m=p.rope.mid;if(dt>0&&hyp(a.b.v,b.b.v)>.8&&m.y-floor(m.x,m.z)<.12&&Math.random()<dt*2)this.voice?.hear('drag',{x:m.x,z:m.z})}}
 // the strips, as the ground shows them (gpu/ground-mark.js)
 show(raw){const fx=this.F.fx,S=this.slots??=[{},{}],L=[];for(const p of this.pairs||[])if(!p.over&&p.tied&&going(p.a)&&!p.a.iced){const g=p.go;L.push([p,{x:g?g.x:p.C[0],y:p.a.y,z:g?g.z:p.C[1],face:p.face,half:N0.run.half,r:.25,R:Math.max(1,p.len||N0.run.long),p:cl(p.a.t/p.a.now.wind)}])}for(const q of this.beasts)if(q.lives&&!q.iced&&q.state==='strike'&&q.now?.name==='shoulder'&&q.t<q.now.wind+q.now.strike)L.push([q,{x:q.b.x0?.[0]??q.x,y:q.y,z:q.b.x0?.[1]??q.z,face:q.face,half:N0.shoulder.half,r:.35,R:N0.shoulder.long,p:cl(q.t/q.now.wind)}]);
  for(const s of S)if(s.q&&!L.some(l=>l[0]===s.q))s.q=null;for(const [q,m] of L){const s=S.find(s=>s.q===q)||S.find(s=>!s.q&&!(s.k>0))||S.find(s=>!s.q);if(s){s.q=q;s.k=1;s.m=m}}for(const s of S)if(!s.q)s.k=Math.max(0,(s.k||0)-raw*6);const [a,b]=S;if(!(a.k>0||b.k>0)){if(this.marked){this.marked=false;fx.mark(null)}return}this.marked=true;fx.mark({...(a.m||b.m),k:a.k||0,...(b.k>0?{and:{...b.m,k:b.k}}:{})})}

 /* ---- what is heard, and what the ground shows of it ---- */
 hears(b,n,d){const q=b.q;if(!q||!this.F)return;const far=hyp(d.x-this.F.pos.x,d.z-this.F.pos.z);if(far>26)return;const v=q.voice||this.voice,at={id:q.id,x:d.x,z:d.z},s=Math.sin(d.yaw),c=Math.cos(d.yaw);
  if(n==='step'){const run=d.gait!=='walk';v?.hear('steps',{...at,run});if(far<16){this.w?.trail?.press(d.x,d.z,.10,run?.65:.45);if(run)this.earth(d.x,d.y,d.z,-s*1.6,-c*1.6,d.clip==='rope_run'?.30:.10)}}
  else if(n==='breath'){if(far<12)v?.hear('breath',{...at,v:d.v})}
  else if(n==='stamp'){v?.hear('stamp',at);const e=-b.r.side*.14;this.earth(d.x+c*e,d.y,d.z-s*e,0,0,.9);this.w?.trail?.press(d.x+c*e,d.z-s*e,.15,.9)}
  else if(/^cord/.test(n))v?.hear('coil',at);else if(n==='knees'||n==='body_down'){v?.hear('body',at);this.earth(d.x,d.y,d.z,0,0,n==='knees'?.3:.8);if(n!=='knees')this.w?.trail?.press(d.x,d.z,.36,.55)}}
 told(n,q,e,v){if(n==='draws'&&q?.b)q.b.x0=e.attack?.name==='shoulder'?[q.x,q.z]:null;super.told(n,q,e,v)}
}
const kind=(K)=>({...K,
 async load({ctx,n}){const [{create},{prime},{Sound}]=await Promise.all([import('./hauler.js'),import('./fight-fx.js'),import('./hauler-snd.js')]),L=[],ropes=[];for(let i=0;i<n;i++)L.push(await create({assets:ctx.assets,seed:i+1}));for(let i=0;i<n>>1;i++)ropes.push(await Rope.make(ctx.assets));const H=new Haulers(L,ropes);
  return{root:L[0].root,size:N0.size,Sound,enter:w=>H.enter(w,prime),begin:(F,host)=>H.begin(F,host),body:i=>H.body(i),frame:q=>q.b,step:(dt,raw,b)=>H.step(dt,raw,b),show:raw=>H.show(raw),herd:H}},
 own:{held:(q,dt)=>q.b?.herd?.held(q,dt)??null,hears:(n,q,e,v)=>q?.b?.herd?q.b.herd.told(n,q,e,v):undefined,dies:(q,b)=>q.b.herd.ends(q,b)}});
export default kind(HAULER);
