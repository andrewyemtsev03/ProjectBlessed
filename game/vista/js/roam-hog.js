// THE TUSK HOGS of a roaming place: a pack of bristly, scarred wild hogs, waist high and heavy in the shoulder. How a pack lives and hunts is roam-pack.js, what becomes of one of them roam-beast.js, the animal itself hog.js, its voice hog-snd.js. Here is what is theirs alone: THE CHARGE.
//   It paws the ground, and the strip it is going to run down is torn open before it, exactly as long and as wide as the ground that is hit. At the lock the strip stands still. Then it runs, dead straight, past him and on to the end of the strip: a hog in its way is run into, and so is a stone or a wall, and whoever that happens to stands dazed (the longer, the harder it ran) and open to a hard blow. Once it runs, only its death stops it.
//   They charge in pairs, from different sides and begun within .3 s, so that one step answers both and they meet in the middle (pairs). Never a third meanwhile: the two strips on the ground are all there is to read (gpu/ground-mark.js: and).
//
// ==== THE OWNER'S NUMBERS: everything that says how hard they are. Proposals, never tried by the owner, after the Tusk hog's card (design/world/first-green/creatures.md); change them here and nowhere else ====
export const NUMBERS={
 pack:[4,6],        // so many of them
 health:30,         // one stroke of the longsword, two of a dagger. The hero has 100
 size:.955,         // of the body as it was made: 1.9 metres long, .95 at the shoulder
 notices:10,        // metres at which one that looks his way sees him; from `hears` on it needs no eyes
 hears:3,
 leash:22,          // metres beyond their own ground they follow him
 patience:3.5,      // seconds out there before they turn round
 walk:1.8,run:6.2,  // metres a second. He runs 4.6, sprints 7.5
 turns:2.5,         // radians a second: badly
 circles:6,         // metres from him, those whose turn it is not
 pairs:{within:.3,sides:.9}, // two charge at once, begun within so many seconds, from sides so many radians apart
 pause:[1.6,2.4],   // seconds between two attacks of the pack
 rests:[1.4,2.6],   // seconds one of them waits after its own
 charge:{damage:8,push:.9,warns:.75,locks:.25,speed:8,length:9,half:.5,rests:.90,near:4,from:9}, // warns: seconds of pawing, the strip stands still for the last `locks` of them. length, half: metres of the strip
 toss:{damage:6,push:.55,warns:.60,locks:.18,inner:.3,reach:1.8,arc:.5,rests:.70,from:1.6},                     // the tusks, close by
 dazed:{wall:1.5,hog:1.5,struck:1.5},  // seconds: it ran into something solid, into another hog, was run into
 bruise:{wall:0,hog:0,struck:.5}};     // the share of its whole health that costs it. Two that run head on into each other were both run into
// THE BARN HOG: the same body in another coat, from the fields of the town, the first fight on the road. What is not named is as above. It has no toss, and never comes in pairs
export const BARN={...NUMBERS,pack:[3,3],health:24,size:.75,walk:1.5,run:5,turns:2,circles:5,pairs:null,toss:null,
 charge:{damage:5,push:.7,warns:1.00,locks:.30,speed:6,length:7,half:.45,rests:1.20,near:3,from:7,clip:'charge_wind3'}};
// ================================================================================================================================================
import {Sound,hears} from './hog-own-snd.js';import {meets} from './roam-attack.js';
const R=Math.random,pn=()=>R()*2-1,cl=(x,a=0,b=1)=>Math.max(a,Math.min(b,x)),ss=(a,b,x)=>{x=cl((x-a)/(b-a));return x*x*(3-2*x)},turn=(a,b)=>Math.atan2(Math.sin(a-b),Math.cos(a-b)),hyp=Math.hypot,TAU=Math.PI*2;
const NOSE=.953/* from its middle to the snout */,LONG=[.62,0,-.62],ROOM=.61/* along its trunk, and how far apart two trunks keep: metres at size 1 */,ICE={hold:.07,next:.028,most:.155,sword:5.7,stop:[.085,.034]};/* struck dead in the ice: as the frozen dead (fight-dead.js) */

const table=(id,name,N,nose=NOSE*N.size)=>({id,name,r:.42*N.size,h:1.05*N.size,hp:N.health,light:true,open:true,apart:1.1,varies:.07,back:.8/* a blow it lives through moves it no farther */,bowls:12,lies:8,sinks:1.6,down:.8,rises:.55,alert:.75,steps:1e9/* its feet tell for themselves */,
 pace:{walk:N.walk,run:N.run,turn:N.turns,quick:14},stride:{walk:N.walk,run:N.run},sight:{far:N.notices,arc:1.35,near:N.hears},
 pack:{size:N.pack,leash:N.leash,patience:N.patience,turns:1,together:0,apart:N.pause,ring:[N.circles-.4,N.circles+.4],circle:{at:[N.circles-.4,N.circles+.4]},open:1.3,flinch:{within:2.6,sec:.4,back:.5},call:[13,.35],seat:1.5,roams:[14,26],does:['root','root','idle','rest']},
 moves:{idle:'idle',walk:'walk',run:'run',circle:'circle',rest:'rest',root:'root',feed:'root',watch:'watch',ready:'ready',alert:'notice',hurt:'reel',step:'flinch',fly:'fly',down:'down',up:'up',die:'die'},
 attacks:[{name:'charge',clips:[N.charge.clip||'charge_wind','charge','charge_rest'],times:[N.charge.warns,N.charge.locks,(N.charge.length-nose)/N.charge.speed+.08,N.charge.rests],shape:'lane',length:N.charge.length,half:N.charge.half,nose,near:N.charge.near,from:N.charge.from,slides:1.1,dmg:N.charge.damage,push:N.charge.push,single:true,firm:true,cool:N.rests},
  ...N.toss?[{name:'toss',clips:['toss_wind','toss','toss_rest'],times:[N.toss.warns,N.toss.locks,.12,N.toss.rests],at:.06,from:N.toss.from,inner:N.toss.inner,reach:N.toss.reach,arc:N.toss.arc,step:.45,dmg:N.toss.damage,push:N.toss.push,graze:.7,cool:N.rests}]:[]]});
export const HOG=table('hog','Tusk hog',NUMBERS),BARNHOG=table('barnhog','Barn hog',BARN);
const runs=q=>q.state==='strike'&&q.now?.name==='charge'&&q.b.run;

/* ---- one of them, as the rules know it: it takes its gait from how fast it really goes, and turns with its weight where the rules turn it at once ---- */
class Body{
 constructor(r,herd){this.r=r;this.herd=herd;this.root=r.root;this.mesh=r.mesh;this.meshes=r.meshes;this.bend=r.bend;this.skins={hog:[r.mesh.material]};this.q=null;this.word='';this.yaw=null;this.w=0;this.t=0;this.px=this.pz=0;this.v=0;this.vx=this.vz=0;this.kept=0;this.lag=[0,0];this.run=null;this.daze=0;this.ahead=0;r.on((n,d)=>herd.hears(this,n,d))}
 set size(k){this.r.size=k}get size(){return this.r.size}
 get hunts(){return this.q?.pack?.mode==='hunt'}
 place(x,y,z,face){this.face=face;this.at??={x,y,z};this.at.x=x;this.at.y=y;this.at.z=z;this.r.place(x,y,z,this.yaw??(this.yaw=face))}
 pace(){}
 hide(on=true){this.root.visible=!on}
 frame(){return this}
 play(w,o={}){const r=this.r,f=o.fade===0?{fade:0,from:o.from}:{};this.word=w;this.foot=/^(walk|run|circle)$/.test(w);if(this.foot)return this.gait(w==='run'?9:0);
  if(w==='notice'){r.play('notice',{form:1})}
  else if(w==='fly'){r.play('thrown');this.air=this.toss=true}else if(w==='down')this.lands();
  else if(w==='die'){if(!this.q?.fly)r.play('die')}
  else if(w==='idle'&&this.hunts)r.play('ready',{keep:true});
  else r.play(w,f)}
 gait(v){const now=this.r.clip,c=this.word==='circle'&&v<4?'circle':v>(now==='run'?3.8:4.8)?'run':v>(now==='trot'?1.7:2.2)?'trot':'walk';if(c!==now&&(!this.going||this.t>this.kept)){this.r.play(c);this.kept=this.t+.4}this.going=true}
 lands(){this.air=false;const dead=this.q&&!this.q.lives;if(!/^(land|die)$/.test(this.r.clip))this.r.play('land',{dead})}
 step(dt){const r=this.r,q=this.q;if(!q){r.step(dt);return}if(this.toss&&q.fly){this.toss=false;r.thrown(q.fly.v[0],q.fly.v[2])}const p=this.at,h=q.W.hero;this.t+=dt;if(!this.foot)this.going=false;
  if(q.state==='dead'&&q.t>q.K.lies){r.root.position.y=p.y;r.still();return}
  if(dt>0){const dx=p.x-this.px,dz=p.z-this.pz,k=1-Math.exp(-dt*18),m=hyp(dx,dz);if(m>2)this.vx=this.vz=0;else{this.vx+=(dx/dt-this.vx)*k;this.vz+=(dz/dt-this.vz)*k}this.v=hyp(this.vx,this.vz);/* shoved aside at once, it takes a moment to get there */const G=this.lag,most=13*dt,e=Math.exp(-dt*11);G[0]*=e;G[1]*=e;if(m>most&&m<2&&q.lives&&q.state!=='fly'){const c=1-most/m;G[0]-=dx*c;G[1]-=dz*c}if(!q.lives||m>=2)G[0]=G[1]=0}this.px=p.x;this.pz=p.z;
  if(q.caught>0){if(r.clip!=='held')r.play('held');dt=Math.min(.05,dt*4)}else if(this.foot&&dt>0)this.gait(Math.max(this.v,this.word==='run'&&this.t<.3?9:0));
  const near=hyp(h.x-p.x,h.z-p.z);if(q.lives&&(this.hunts||q.state==='alert'||q.role==='watch'&&q.sure>.25&&near<12))r.lookAt(h.x,h.y+1.1,h.z);else r.lookAt(null);
  this.turns(dt);r.place(p.x+this.lag[0],p.y,p.z+this.lag[1],this.yaw);r.step(dt)}
 turns(dt){const q=this.q;if(q.state==='fly'||q.state==='dead'||!q.lives){if(q.state==='fly'&&q.lives)this.yaw=this.face;this.w=0;return}if(this.run){this.yaw=this.face;this.w=0;return}if(dt<=0)return;let to=this.face;if(this.word==='circle'&&this.v>1.2)to+=cl(turn(Math.atan2(this.vx,this.vz),this.face),-1.2,1.2)*ss(1.2,3.2,this.v);const n=Math.ceil(dt/.02),h=dt/n,calm=!this.hunts,s=q.state==='strike'?20:calm?6:12,top=calm?2.2:8;for(let i=0;i<n;i++){this.w+=(turn(to,this.yaw)*s*s-1.9*s*this.w)*h;this.w=cl(this.w,-top,top);this.yaw+=this.w*h}}
}

/* ---- all of them ---- */
export class Herd{
 constructor(L,N){this.N=N;this.nose=NOSE*N.size;this.L=L;this.root=L[0].root;this.beasts=[];this.t=0;this.call=null}
 enter(w,prime){this.w=w;for(const r of this.L){w.join(r.b);w.own?.known?.(r.root);prime(w,r.root)}/* what the fight throws up is earth here, no snow */if(w.own&&!w.own.soil)try{w.own.soil=true}catch{}}
 begin(F,host){this.F=F;this.host=host;for(const r of this.L){r.cam=F.rig?.cam||null;r.ground=(x,z)=>F.arena.y(x,z)}return this}
 body(i){return new Body(this.L[i],this)}
 frame(q){return q.b}

 /* ---- the charge ---- */
 // what ends the way there: 'solid' (stone, wall, a trunk), 'edge' (the ground ends, and nothing stands there), or nothing
 stops(q,x,z){const W=q.W,y=W.y(x,z);if(y===null)return this.F.arena.top(x,z)>q.y+.45?'solid':'edge';if(Math.abs(y-q.y)>1.1)return y>q.y?'solid':'edge';return W.on(x,z,.24)?null:'solid'}
 // how far the strip goes from here: metres from its middle to where the snout comes to rest, and what is there
 strip(q,face){const s=Math.sin(face),c=Math.cos(face),L=this.N.charge.length;let y=q.y;for(let d=this.nose;d<=L;d+=.2){const x=q.x+s*d,z=q.z+c*d,t=this.stops({...PLAIN,W:q.W,y},x,z);if(t)return[d,t];y=q.W.y(x,z)??y}return[L,null]}
 // instead of the rules' own way, as long as it runs: metres to go in this moment
 held(q,dt){const b=q.b,A=q.now;if(q.state!=='strike'||A?.name!=='charge'||q.t<A.wind||b.over){if(b.run)b.run=null;return null}
  if(!b.run){const [len,end]=this.strip(q,q.face);b.run={x:q.x,z:q.z,s:Math.sin(q.face),c:Math.cos(q.face),at:0,t:0,len,end};q.part=1;b.play('charge')}
  const c=b.run,h=q.W.hero;if(!q.done_&&!h.down&&Math.abs(h.y-q.y)<=1&&meets(A,q,h)){q.done_=q.landed=true;q.W.note?.('lands',{id:q.id,yes:true});q.wounds(A,q.face);if(q.state!=='strike'){/* he turned it aside */b.run=null;return[0,0]}}
  for(const o of q.W.near(q)){if(!o.lives||o.lies||o.iced||o.caught>0||Math.abs(o.y-q.y)>1)continue;const x=o.x-q.x,z=o.z-q.z,on=x*c.s+z*c.c;if(on>.1&&on<1.3&&Math.abs(x*c.c-z*c.s)<.66){if(o.b?.herd===this)this.meet(q,o);else this.rams(q,o);return[0,0]}}
  c.t+=dt;c.at=Math.min(c.len-this.nose,c.at+this.N.charge.speed*(1-.65*Math.exp(-c.t/.07))*dt);if(c.at>=c.len-this.nose-1e-3){if(c.end==='solid'){this.hitsWall(q);return[0,0]}/* to the end of its strip, and it digs its hooves in */b.run=null;b.over=true;q.landed=q.done_=true;q.t=A.wind+A.strike+.001;q.part=1;q.now={...A,firm:false};q.W.note?.('lands',{id:q.id,yes:false})}
  return[c.x+c.s*c.at-q.x,c.z+c.c*c.at-q.z]}
 hitsWall(q){const c=q.b.run,x=q.x+c.s*this.nose,z=q.z+c.c*this.nose;this.F.note('crash',{id:q.id,into:'wall'});this.jolts(x,q.y,z,c.s,c.c,1);this.told('crash',q,{with:'stone'},q.voice);this.dazes(q,this.N.dazed.wall,this.N.bruise.wall,[-c.s*.55,-c.c*.55])}
 meet(q,o){const c=q.b.run,x=(q.x+o.x)/2,z=(q.z+o.z)/2;this.F.note('crash',{id:q.id,into:o.id});this.jolts(x,q.y,z,c.s,c.c,.8);this.told('crash',q,{with:'hog'},q.voice);this.dazes(q,this.N.dazed.hog,runs(o)?this.N.bruise.struck:this.N.bruise.hog,[-c.s*.4,-c.c*.4]);this.dazes(o,this.N.dazed.struck,this.N.bruise.struck,[c.s*1.3,c.c*1.3])}
 // into an animal of another kind: that one feels it as its own rules have it (Beast.bumped, half of what the hero would lose); what is too heavy to be shoved is a wall to a hog
 rams(q,o){const c=q.b.run;if(o.K.heavy)return this.hitsWall(q);this.F.note('crash',{id:q.id,into:o.id});this.jolts((q.x+o.x)/2,q.y,(q.z+o.z)/2,c.s,c.c,.8);this.told('crash',q,{with:'hog'},q.voice);o.bumped(this.N.charge.damage/2,[c.s,c.c]);this.dazes(q,this.N.dazed.hog,0,[-c.s*.4,-c.c*.4])}
 // it stands and does not know where: open to a hard blow (Beast.open: tipped), and a stroke does not wake it
 dazes(q,sec,hurt,slide){q.b.run=null;q.b.over=true;if(hurt)q.loses(hurt*q.max);const l=hyp(...slide)||1;if(q.hp<=0){q.dies({way:[slide[0]/l,slide[1]/l]});return}q.stops();q.landed=true;q.go('hurt');q.slide=slide;q.till=sec;q.tipped=true;q.b.daze=sec;q.cool=Math.max(q.cool,.8);q.clip='';q.b.play('crash')}
 still(q,dt){const b=q.b;if(!(b.daze>0))return;b.daze-=dt;if(!q.lives||q.state==='fly'||q.state==='down'||b.daze<=0){b.daze=0;return}/* it was struck meanwhile, and is no wiser for it */if((q.state==='stay'||q.state==='go')&&b.daze>.2){q.go('hurt');q.slide=null;q.till=b.daze;q.clip='';b.play('dazed')}if(q.state==='hurt')q.tipped=true}
 // a stroke: in full career nothing but its death stops it
 hurt(q,b){const own=q.K.own,f=own.hurt,c=runs(q)&&q.hp-b.dmg>0;if(c&&b.push){const e=Object.create(b);Object.defineProperty(e,'push',{value:{...b.push,metres:0,kind:'none'}});b=e}own.hurt=null;try{q.hurt(b)}finally{own.hurt=f}}
 // he walks up to one of them: it is that one's turn, whoever the pack would have sent. By the one clock of the place (roam-attack.js: Turns), and never beside another blow
 near(beasts,dt){if(!this.N.toss)return;for(const q of beasts){if(!q.lives||q.pack?.mode!=='hunt'||!q.free||q.due||q.iced||q.b.daze>0||q.cool>.3){q.b.by=0;continue}const W=q.W,h=W.hero,A=q.A.find(a=>a.name==='toss'),d=hyp(h.x-q.x,h.z-q.z);if(d>A.from||h.down||h.held||Math.abs(h.y-q.y)>.9){q.b.by=0;continue}if((q.b.by=(q.b.by||0)+dt)<.15||Math.abs(turn(Math.atan2(h.x-q.x,h.z-q.z),q.face))>.7)continue;const T=W.turns;if(!T||T.busy()||T.fits&&!T.fits(A.lands)||W.t+A.lands<T.land+.8)continue;T.says?.(A.lands);T.land=W.t+A.lands;q.due={t:W.t,A};q.waited=0;q.b.by=0;return}}
 // one has begun to paw: another comes from a different side, so that both are with him at the same time
 second(q){const W=q.W,h=W.hero,A=q.now,P=this.N.pairs||{},dq=hyp(q.x-h.x,q.z-h.z),aq=Math.atan2(q.x-h.x,q.z-h.z);let best=null,k=-1e9,wait=0;for(const o of q.pack?.live||[]){if(o===q||!o.free||o.due||o.iced||o.b.daze>0||o.cool>.6||Math.abs(o.y-h.y)>.9)continue;const x=h.x-o.x,z=h.z-o.z,d=hyp(x,z),B=o.A.find(a=>a.name==='charge');if(d<B.near||d>B.from||Math.abs(turn(Math.atan2(x,z),o.face))>.85||!W.sees(o,h))continue;const side=Math.abs(turn(aq,Math.atan2(-x,-z)));if(side<P.sides)continue;const late=(dq-d)/this.N.charge.speed,t=cl(late,0,P.within),c=side-4*Math.abs(late-t);if(c>k){k=c;best=o;wait=t}}
  if(!best)return;best.b.second=true;best.due={t:W.t+wait,A:best.A.find(a=>a.name==='charge')};best.waited=0;W.turns?.says?.(wait+A.wind+A.strike)}
 // the strip it is going to run down, as the ground shows it (gpu/ground-mark.js)
 show(raw,dt){const fx=this.F.fx,S=this.slots??=[{},{}],on=q=>q.lives&&!q.iced&&!(q.caught>0)&&q.state==='strike'&&(q.now?.name==='charge'?!q.b.over:q.t<q.now?.lands),L=this.beasts.filter(on);for(const s of S)if(s.q&&!L.includes(s.q))s.q=null;
  for(const q of L){const s=S.find(s=>s.q===q)||S.find(s=>!s.q&&!(s.k>0))||S.find(s=>!s.q);if(!s)continue;s.q=q;s.k=1;const A=q.now,c=q.b.run;s.m=A.name==='charge'?{x:c?c.x:q.x,y:q.y,z:c?c.z:q.z,face:q.face,half:A.half,r:.55,R:c?c.len:this.strip(q,q.face)[0],p:cl(q.t/A.wind)}:{x:q.x,y:q.y,z:q.z,face:q.face,a:-A.arc,b:A.arc,r:A.inner,R:A.reach,p:cl(q.t/A.lands)}}
  for(const s of S)if(!s.q)s.k=Math.max(0,(s.k||0)-raw*6);/* each keeps its place as long as it is there: the first may go before the second */const [a,b]=S;if(!(a.k>0||b.k>0)){if(this.marked){this.marked=false;fx.mark(null)}return}this.marked=true;fx.mark({...(a.m||b.m),k:a.k||0,...(b.k>0?{and:{...b.m,k:b.k}}:{})})}
 jolts(x,y,z,s,c,k){this.earth(x,y,z,-s*1.2,-c*1.2,1.3*k);const d=hyp(x-this.F.pos.x,z-this.F.pos.z),cam=this.F.fx?.cam;if(cam&&d<14)cam.shake=Math.min(.7,Math.max(cam.shake,.34*k*(1-d/18)));}

 /* ---- their bodies are long, and the rules know only a round place in the middle of each ---- */
 apart(all,dt){const L=all.filter(q=>q.lives&&!q.lies&&!q.absent&&!q.iced&&!(q.caught>0)&&!q.b.run);for(let i=0;i<L.length;i++)for(let j=0;j<i;j++){const a=L[i],b=L[j],dx=a.x-b.x,dz=a.z-b.z;if(dx*dx+dz*dz>4)continue;const as=Math.sin(a.b.yaw),ac=Math.cos(a.b.yaw),bs=Math.sin(b.b.yaw),bc=Math.cos(b.b.yaw);const Z=this.N.size,room=ROOM*Z;let m=room,x=0,z=0;for(const p of LONG)for(const q of LONG){const u=dx+(as*p-bs*q)*Z,v=dz+(ac*p-bc*q)*Z,l=hyp(u,v);if(l<m){m=l;x=u;z=v}}if(m>=room)continue;if(m<.02){x=ac;z=-as;m=1}else{x/=m;z/=m}const k=Math.min((room-m)*10,3)*dt,f=a.state==='strike'?0:b.state==='strike'?1:.5;this.shifts(a,x*k*f,z*k*f);this.shifts(b,-x*k*(1-f),-z*k*(1-f))}}
 shifts(q,x,z){if(!x&&!z)return;const A=this.F.arena,w={x:q.x,z:q.z},at={x:q.x+x,z:q.z+z};A.keep(at,q.K.r+.06,w);const y=A.y(at.x,at.z);if(y!==null&&Math.abs(y-q.y)<.5){q.x=at.x;q.z=at.z}}

 /* ---- what is heard, and what the ground shows of it ---- */
 hears(b,n,d){const q=b.q;if(!q||!this.F)return;const far=hyp(d.x-this.F.pos.x,d.z-this.F.pos.z);if(far>26)return;const v=q.voice||this.voice,at={id:q.id,x:d.x,z:d.z},s=Math.sin(d.yaw),c=Math.cos(d.yaw);
  if(n==='step'){const run=d.gait==='gallop';v?.hear('steps',{...at,run});if(far<16){this.w?.trail?.press(d.x,d.z,.07,run?.7:.5);if(run)this.earth(d.x,d.y,d.z,-s*2,-c*2,b.run?.26:.12)}}
  else if(/^scrape/.test(n)){v?.hear('paws',at);this.earth(d.x,d.y,d.z,-s*3.4,-c*3.4,.6);this.w?.trail?.press(d.x,d.z,.11,.8)}
  else if(n==='skid'){v?.hear('skids',at);for(const e of[-.2,.2])this.earth(d.x+c*e,d.y,d.z-s*e,s*2.2,c*2.2,.8)}
  else if(/^shove/.test(n)){if(far<14)this.earth(d.x,d.y,d.z,s*.9,c*.9,.16);v?.hear('digs',at)}else if(n==='snuff'||n==='chew')v?.hear('snuffs',at);else if(n==='snort')v?.hear('snorts',at);
  else if(n==='body_down'){v?.hear('body',at);this.earth(d.x,d.y,d.z,0,0,.8);this.w?.trail?.press(d.x,d.z,.38,.6)}}
 // earth by the handful; it is gone within the second
 earth(x,y,z,dx,dz,k){const A=this.w?.weather,g=this.F.fx?.g;if(A?.puff&&A.grain){for(let i=R()+5*k;i>=1;i--){const a=R()*TAU;A.puff(x+Math.sin(a)*.12,y+.04,z+Math.cos(a)*.12,Math.sin(a)*(.4+R())*k+dx*.35,.10+.25*R(),Math.cos(a)*(.4+R())*k+dz*.35,.06+.09*R(),.30+.35*R(),.30)}for(let i=R()+40*k;i>=1;i--){const a=R()*TAU,v=.3+1.5*R()*k;A.grain(x+pn()*.08,y+.03,z+pn()*.08,Math.sin(a)*v+dx*(.3+.8*R()),(.5+R()*1.7)*(.5+.7*k),Math.cos(a)*v+dz*(.3+.8*R()),.004+.005*R(),.4+.4*R())}}
  else if(g){for(let i=R()+3*k;i>=1;i--)g.puff(x+pn()*.1,y+.04,z+pn()*.1,dx*.3+pn()*.5*k,.2+R()*.4,dz*.3+pn()*.5*k,.35+.3*R(),.08+.1*R(),.22);for(let i=R()+14*k;i>=1;i--)g.bit(x+pn()*.1,y+.03,z+pn()*.1,dx*(.3+.8*R())+pn()*.7,.5+1.8*R()*k,dz*(.3+.8*R())+pn()*.7,.3+.3*R(),.005+.004*R(),0,1)}}
 bleeds(p,way,k){const g=this.F.fx?.g;if(!g||!p||this.F.fx.hits/* gpu/hit-fx.js */)return;for(let i=0;i<18*k;i++){const v=1+4*R();g.bit(p[0]+pn()*.06,p[1]+pn()*.08,p[2]+pn()*.06,way[0]*v+pn()*1.2,.3+2.2*R(),way[1]*v+pn()*1.2,.25+.3*R(),.005+.007*R(),2.6,1)}}
 told(n,q,e,v){if(n==='calls'){this.call={t:.18/* it draws breath first */,q,e,v};return}if(n==='steps')return;if(n==='draws'&&q.b){q.b.over=false;q.b.run=null;if(q.b.second)q.b.second=false;else if(this.N.pairs&&q.now?.name==='charge')this.second(q)}
  if(n==='struck'&&e.b){const P=e.b.push,w=P?.way||e.b.way||[0,1];if(!e.iced&&!q.iced)this.bleeds(e.p||e.b.p,w,e.dies?1:.6);if(!e.dies)q.b.r.hit(w[0],w[1],runs(q)?.35:cl(.4+(P?.metres||0)*.3,.4,1.3))}
  if(n==='lands'){if(q.b.air)q.b.lands();this.earth(q.x,q.y,q.z,0,0,cl((e.v||3)/6,.4,1))}hears(n,q,e,v)}

 /* ---- how one dies (as in roam-runner.js) ---- */
 ends(q,b){const F=this.F;q.b.run=null;if(q.broke&&!F.frost?.holds(q.id)){/* Fate has it: nothing is left (fate-execute.js) */q.go('dead');q.done=true;q.b.hide();return}if(F.frost?.holds(q.id))return this.shatters(q,b);if(b.push?.v&&b.push.metres>.5&&!b.burnt)q.throws(b.push);else q.go('dead');q.act('die',{fade:.08});q.rot=3*R()}
 shatters(q,b){const F=this.F,P=b.push,n=this.beasts.filter(o=>o.broke&&o.broke.t<=.02).length,w=P?.way||b.way||[0,1],v=P?.v||[w[0]*4,1,w[1]*4],hard=cl(((P?.metres||ICE.sword)/ICE.sword)**1.5,.5,2.4);q.go('dead');q.broke={v:[...v],at:b.p?[...b.p]:[q.x,q.y+.6*q.size,q.z],t:0,hard,hold:Math.min(ICE.most,ICE.hold+ICE.next*n),n,ice:true};F.stop=Math.max(F.stop,ICE.stop[0]+ICE.stop[1]*Math.min(hard,1.8));const l=hyp(v[0],v[2])||1;if(!n)F.fx?.jolt?.(v[0]/l,v[2]/l,6+5*hard);F.note('broke',{id:q.id})}
 bursts(q,raw){const b=q.broke,c=this.F.fx?.cam;if((b.t+=raw)<b.hold)return;q.done=true;q.b.hide();if(c){c.shake=Math.min(1.05,Math.max(c.shake,.48+.14*b.hard)+.08);c.fv-=4+3*b.hard}this.F.note('gone',{id:q.id,metres:0,ice:true})}

 step(dt,raw,beasts){this.t+=dt;this.beasts=beasts;const A=globalThis.ARMS,F=this.F;for(const q of beasts){q.b.q??=q;/* those who come in stand where the ring is, not at the far end of a charge */if(q.pack)q.pack.close??=this.N.circles}if(dt>0)this.near(beasts,dt);if(this.call&&(this.call.t-=dt)<=0){const {q,e,v}=this.call;this.call=null;if(q&&!q.iced)hears('calls',q,e,v)}if(dt>0)this.apart(beasts,dt);
  for(const q of beasts){if(q.lives){/* whom Fate has is held by the rules, and yet it feels the blow */const f=q.iced&&A?.fate?.held?.get(q.id);if(f&&!F.frost?.holds(q.id)){if(!q.doom){q.doom=.16;q.b.r.play('reel')}if(q.doom>0&&raw>0){q.doom-=raw;q.b.step(raw)}}else q.doom=0;continue}
   if(q.broke?.ice){this.bursts(q,raw);continue}if(q.done)continue;if(q.fly?.on)q.fly.up=0;const was=q.state;q.lain(dt);if(was==='fly'&&q.state==='dead'){q.t=-(q.rot||0);q.b.lands()}}
  this.voice?.calm(beasts,dt)}
}
const PLAIN={};

const kind=(K,N,{kind='hog',high=1}={})=>({...K,
 async load({ctx,n}){const [{create},{prime}]=await Promise.all([import('./hog.js'),import('./fight-fx.js')]),L=[];for(let i=0;i<n;i++)L.push(await create({assets:ctx.assets,seed:i+1,kind}));const H=new Herd(L,N);
  return{root:L[0].root,size:N.size,Sound:class extends Sound{constructor(ear){super(ear,high)}},enter:w=>H.enter(w,prime),begin:(F,host)=>H.begin(F,host),body:i=>H.body(i),frame:q=>q.b,step:(dt,raw,b)=>H.step(dt,raw,b),show:(raw,dt)=>H.show(raw,dt),herd:H}},
 own:{held:(q,dt)=>q.b?.herd?.held(q,dt)??null,step:(q,dt)=>q.b.herd.still(q,dt),hurt:(q,b)=>q.b.herd.hurt(q,b),hears:(n,q,e,v)=>q?.b?.herd?q.b.herd.told(n,q,e,v):undefined,dies:(q,b)=>q.b.herd.ends(q,b)}});
export default kind(HOG,NUMBERS);
export const barn=kind(BARNHOG,BARN,{kind:'barnhog',high:1.18});
