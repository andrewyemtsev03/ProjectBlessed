// THE CLIFF FLYERS of a roaming place: what they can do is the table below (design/shore/DINOSAURS.md, sections 2 and 5), how a pack lives and hunts roam-pack.js, what becomes of one of them roam-beast.js, the animal itself flyer.js, its voice flyer-snd.js. Here is what lies between, in the shape of roam-runner.js.
//   Body    one of them as the rules know it (place, play, pace, step, hide, size): which clip each word is, where its beak is, how it gives way
//   Herd    all of them in the place: who sits where and who glides while nobody disturbs them, how they leave their perches, how one is killed, breaks in the ice, is taken by Fate, the sand their wings throw up
// PERCHES. A place says where they may sit: `perches:[{position:[x,y,z],rotationY}]` in its anchors, or `perch:[..]` at the pack itself. Those within FAR metres of a pack and no higher than HIGH over its ground are its own. Without any they rest on the ground.
// WHAT THE RULES DO NOT KNOW goes by way of own.held, as three states more:   drop (off its perch)   sits (comes down on a perch)   lifts (its wing blow carries it off). In all three it is neither free nor striking, and whatever strikes, freezes or holds it ends them.
// Lengths follow SIZE.flyer (1.25) and are written here in the metres of that body.
import {Sound,hears} from './flyer-snd.js';import {travel,height} from './flyer.js';import {openAir} from './flyer-air.js';
const R=Math.random,pn=()=>R()*2-1,cl=(x,a=0,b=1)=>Math.max(a,Math.min(b,x)),ss=(a,b,x)=>{x=cl((x-a)/(b-a));return x*x*(3-2*x)},turn=(a,b)=>Math.atan2(Math.sin(a-b),Math.cos(a-b)),hyp=Math.hypot,TAU=Math.PI*2;
const FAR=11,HIGH=6,ROUND={r:6.2,wing:1.6,pace:6.6,lead:3.4,sec:[14,24]}/* the one in the air while nobody disturbs them: how far from their middle, how far from whatever stands there, how fast, metres its goal is ahead of it, how long */;
const LONG=[.75,.05,-.6],ROOM=2.0;/* metres before and behind the middle of its trunk; folded wings stand a metre out to each side, so far apart two of them keep */
const BEAK=[[0,.96],[.017,1.17],[.033,1.59],[.05,1.75],[.10,1.69]],SKIN=.20;/* seconds into the stab, metres its beak is ahead of its middle (measured); and how far from the middle of him his skin is */
const CLEAR=2.4,GATE=2.6;/* metres its middle keeps from whatever is as high as it flies (its wings reach so far); and so far before its perch it comes in */
const DIVES=2.3,WINGS=3.6;/* metres: lower it does not begin a dive; and so far apart two of them keep in the air */
const LAST={many:2,ring:5,dive:2.5,up:5,still:6,next:1.2,pace:8,climb:3.4,steep:7,far:11};/* THE END OF A PACK: with so many left (half of a small pack) none goes up again; who is in the air flies so narrow a ring and dives as soon as the rules let it, comes down after so many seconds without a dive, and is off for good after so many; so is one that can fly when for so long nobody has struck; so far apart two of them leave. How fast it flies off, climbs, climbs before a wall, and how far it is gone from sight */
const GUST={long:3.4,wide:.75,n:20,size:[.34,.34],sec:[.5,.4],thick:.42,v:3.4,every:.07};/* the wind of its wings on the ground before him, in the wind-up of a dive: metres of its way up to him, to each side; so many clouds when the place is fixed, how big, how long, how thick, how fast they are driven on; and a thinner one every so often before that */
const CLOSE=1.2;/* he has stood so long within the wing blow's reach: now it comes */
const ICE={hold:.07,next:.028,most:.155,sword:5.7,stop:[.085,.034]};/* struck dead in the ice: as the frozen dead (fight-dead.js) */

export const FLYER={id:'flyer',name:'Cliff flyer',r:.55,h:1.75,hp:62,light:true,apart:2.1,varies:.045,back:1.5,tips:.9,open:true,lies:10,sinks:1.5,down:.9,rises:.6,steps:1e9/* its wrists tell for themselves */,
 bodies:[{ahead:0,r:.55,h:1.3},{ahead:1.15,r:.32,h:.6}]/* trunk and head, one health; where they are is where the animal has them (aims) */,
 pace:{walk:1.8,run:2.6,turn:4,quick:9},stride:{walk:1.8,run:2.6},sight:{far:10,arc:1.5,near:3},alert:.8,
 fly:{height:3,most:.5,lame:.5,stays:6,up:.6,down:.7,lies:1.6,pace:8,dips:.6,reach:1.8,ring:6.5},
 pack:{size:[4,6],leash:26,patience:3,turns:{air:1,foot:1},together:0,apart:[1.2,1.8],ring:[4,5],circle:{at:[4.2,5.2]},open:1.3,does:['rest','feed']},
 moves:{idle:'idle',walk:'walk',circle:'circle',rest:'rest',feed:'feed',watch:'watch',perch:'perch',ready:'ready',alert:'alert',lame:'walk',hurt:'hurt',step:'step',glide:'glide',up_:'up_',land:'land',fly:'fly',down:'down',up:'up',die:'die'},
 attacks:[{name:'dive',clips:['dive_wind','dive','dive_rest'],air:true,times:[1,.4,.72,.9],shape:'lane',near:3.5,from:10,length:11.6,half:1.1,nose:1.5,slides:2.2/* it runs out over the sand and does not stop dead */,dmg:14,push:1.2,parry:false,aim:2.6},
  {name:'stab',clips:['stab_wind','stab','stab_rest'],times:[.7,.25,.1,.9],shape:'lane',from:3.2,length:3.4,half:.4,nose:1.9,dmg:12,push:.5,aim:.5},
  /* at: both wings meet so long after they start forward, in the clip and so in the rules */{name:'wing',clips:['wing_wind','wing','wing_rest'],times:[.8,.28,.16,.6],at:.088,from:2.5,inner:0,reach:3.3,arc:1.3,step:.35,dmg:6,push:2,parry:false,aim:1.3,lame:false}]};

/* ---- one of them ---- */
const beak=t=>{let i=1;while(i<BEAK.length-1&&t>BEAK[i][0])i++;const [a,x]=BEAK[i-1],[b,y]=BEAK[i];return x+(y-x)*cl((t-a)/(b-a))};
class Body{
 constructor(r,herd){this.r=r;this.herd=herd;this.root=r.root;this.mesh=r.mesh;this.meshes=r.meshes;this.bend=r.bend;this.skins={flyer:[r.mesh.material]}/* fate-execute.js: what the pale fire eats */;this.q=null;this.word='';this.at={x:0,y:0,z:0};this.yaw=null;this.t=0;this.kept=0;this.px=this.pz=0;this.v=this.across=0;r.on((n,d)=>herd.tells(this,n,d))}
 set size(k){this.r.size=k}get size(){return this.r.size}
 get hunts(){return this.q?.pack?.mode==='hunt'}
 pace(){/* its limbs and wings see for themselves how fast it goes */}
 hide(on=true){this.root.visible=!on}
 frame(){return this}
 // the beak stops at his skin and does not come out behind him
 place(x,y,z,face){const q=this.q;if(q){this.gives(q);x=q.x;z=q.z}const p=this.at;p.x=x;p.y=y;p.z=z;/* struck down it keeps the way it had: the rules turn it round to the blow at once, it tumbles there and gets up from there */if(!q||this.yaw===null||q.lives&&!['fly','down'].includes(q.state))this.yaw=face;else if(q.lives)q.face=this.yaw;this.r.place(x,y,z,this.yaw)}
 gives(q){const A=q.now;if(q.state!=='strike'||A?.name!=='stab'||q.winged)return;const h=q.W.hero,s=Math.sin(q.face),c=Math.cos(q.face),dx=h.x-q.x,dz=h.z-q.z,on=dx*s+dz*c,side=Math.abs(dx*c-dz*s),T=q.t-A.wind;if(h.down||h.rolls||on<-.2||side>A.half+.21)return;
  /* he stands too near for so long a beak: it draws back from him with its head, and strikes from there */const l=T<0?(q.t<A.wind-A.lock+.1?cl(1.95-on,0,1.7*this.dt):0):T<A.strike+.25?cl(beak(Math.min(T,A.strike))+SKIN-on,0,.35):0;if(l>0)this.herd.shifts(q,-s*l,-c*l)}
 /* ---- the words of the rules ---- */
 play(w,o={}){const r=this.r,q=this.q,f=o.fade===0?{fade:0,from:0}:undefined;this.word=w;this.left=0;this.foot=false;if(q?.winged&&/^(idle|ready|watch|rest|perch|feed)$/.test(w)&&!(q.perch_&&w==='feed'))w=q.perch_?'perch':'glide';
  if(w==='idle'||w==='ready'||w==='walk'||w==='circle'||w==='watch'){this.gait(w==='circle',f);this.foot=true}
  else if(w==='rest'||w==='perch'){this.word=q?.perch_?'perch':w;r.play('perch',{keep:true,...f});this.left=3+7*R()}
  else if(w==='feed'){r.play(f?'perch':'preen',{side:R()<.5?1:-1,...f});this.left=f?1+3*R():3+6*R()}
  else if(w==='alert'){/* the one who has found him screams, the others look up */r.play(this.calls?'scream':'notice',{speed:this.calls?1.15:1});this.calls=false}
  else if(w==='hurt'){/* thrown over on its side; a small blow, or its own turned aside, it only feels */if(q?.tipped)r.play('tipped',{side:R()<.5?1:-1});else{this.gait(false);this.foot=true}}
  else if(w==='step'){this.gait(false);this.foot=true}
  else if(w==='glide')r.play('glide',{keep:true,...f});else if(w==='land')r.play('land');else if(w==='up_')r.play('take_off');
  else if(w==='fly')r.play('fall');else if(w==='down')r.play('shot_down');else if(w==='up')r.play('get_up');
  else if(w==='die')r.play(q?.air_?'fall':'die');
  else r.play(w,o.speed?{speed:o.speed}:undefined)}
 // on foot: straight on, or round him with its eyes on him. It holds on to the one it has
 gait(side,f){const c=side?'stalk_side':'stalk',now=this.r.clip;if(c===now||this.foot&&this.t<this.kept)return;this.r.play(c,f??{fade:this.foot?.4:.28});this.kept=this.t+.6}
 /* ---- one moment ---- */
 step(dt){const r=this.r,q=this.q;this.dt=dt;if(!q){r.update(dt);return}if(!(dt>0)&&r.first)dt=.004/* the rules set it down with no time at all: it has to have a pose */;this.t+=dt;/* in the ice it falls with nothing left to smooth */if(q.iced&&q.fly)for(let i=0;i<3;i++)r.off[i]*=.88;const p=this.at,h=q.W.hero;
  /* the ground takes it as it lies: a limp one would feel for the sand and stay on top */if(q.state==='dead'&&q.t>q.K.lies){r.still();return}
  r.lame=q.lame&&q.lives?this.drags??=R()<.5?1:-1:r.lame&&!q.lives?r.lame:0;
  if(dt>0){const k=1-Math.exp(-dt*9),s=Math.sin(this.yaw),c=Math.cos(this.yaw),dx=(p.x-this.px)/dt,dz=(p.z-this.pz)/dt;if(hyp(dx,dz)<20){this.v+=(dx*s+dz*c-this.v)*k;this.across+=(dx*c-dz*s-this.across)*k}this.px=p.x;this.pz=p.z}
  if(q.caught>0){if(r.clip!=='held')r.play('held');dt=Math.min(.05,dt*2.6)/* the rules let it run at a quarter: a hand that holds a dead man */}
  else if(this.foot&&dt>0)this.gait(Math.abs(this.across)>.35&&Math.abs(this.across)>Math.abs(this.v)*.8);
  /* sitting still: now it looks about, now it draws the edge of a wing through its beak */if((this.word==='rest'||this.word==='perch'||this.word==='feed')&&(this.left-=dt)<0){const go=R()<(this.word==='feed'?.75:.35);if(go)r.play('preen',{side:R()<.5?1:-1});this.left=go?4+6*R():2+4*R()}
  const near=hyp(h.x-p.x,h.z-p.z);if(q.lives&&(this.hunts||q.state==='alert'||q.sure>.25&&near<13))r.lookAt(h.x,h.y+1.25,h.z);else r.lookAt(null);
  r.update(dt)}
}
// where a weapon has to meet it: its trunk and its head, there where the animal has them just now, and as high. Two places over one health
function aims(q){const b=q.b.r,on=n=>{const a=b.at[n],w=n==='head'?1.15:0;return a&&hyp(a[0]-q.x,a[2]-q.z)<2.6?a:[q.x+Math.sin(q.face)*w,q.y+q.high+.75,q.z+Math.cos(q.face)*w]},get=f=>({get:f,configurable:true,enumerable:true}),val=v=>({value:v,enumerable:true});
 const T=q.K.bodies.map((o,i)=>{const n=i?'head':'body';return Object.create(q.target,{id:val(i?q.id+':'+i:q.id),one:val(q.id),x:get(()=>on(n)[0]),z:get(()=>on(n)[2]),y:get(()=>Math.max(q.y,i?on(n)[1]-.3:Math.min(q.y+q.high+.15,on(n)[1]-.5))),r:val(o.r),h:get(()=>(q.lies&&!i?.6:1)*o.h*q.size)})});q.targets=T;/* relics take hold of the trunk */q.target=T[0]}

/* ---- all of them ---- */
class Herd{
 constructor(L,anchors){this.L=L;this.anchors=anchors;this.root=L[0].root;this.beasts=[];this.packs=null;this.t=0}
 frame(q){return q.b}
 enter(w,prime){this.w=w;if(w.g&&this.meter)(w.wait??=[]).push(this.meter(w.g).then(s=>{this.light=s}).catch(e=>console.warn('flyers: not told where the sun is',e.message)));this.sands(w).then(()=>{for(const r of this.L)r.pose.asleep=0}).catch(()=>{});for(const r of this.L){w.join(r.b);w.own?.known?.(r.root);prime(w,r.root)}/* what the fight throws up is sand here, no snow */if(w.own&&!w.own.soil)try{w.own.soil=true}catch{}}
 begin(F,host){this.F=F;this.host=host;for(const r of this.L){r.cam=F.rig?.cam||null;r.ground=(x,z)=>this.floor(x,z)}this.looks();return this}
 // where a place has sand lying on what one walks on (the drifts of the Court), they stand on what is seen: one picture of it from above, once (as roam-runner.js)
 async sands(w){const L=[],walk=new Set();for(const o of [].concat(w.place?.walk||[]))o.traverse(m=>walk.add(m));w.place?.root?.traverse(m=>{if(m.isMesh&&!walk.has(m)&&/^sand_|drift/i.test(m.name)){m.updateWorldMatrix(true,false);L.push(m)}});if(!L.length||!w.shadows?.heights)return;const N=1024,b=w.bounds,h=await w.shadows.heights(L,w.roofE,N),kx=N/(b.max.x-b.min.x),kz=N/(b.max.z-b.min.z);this.sand_=(x,z)=>{const u=cl((x-b.min.x)*kx-.5,0,N-1.01),v=cl((z-b.min.z)*kz-.5,0,N-1.01),i=u|0,j=v|0,f=u-i,g=v-j,a=h[j*N+i],c=h[j*N+i+1],d=h[(j+1)*N+i],e=h[(j+1)*N+i+1];return Math.min(a,c,d,e)<-900?-999:(a*(1-f)+c*f)*(1-g)+(d*(1-f)+e*f)*g}}
 floor(x,z){const y=(this.F?.arena||{y:this.w?.ground||(()=>0)}).y(x,z);if(!this.sand_||y===null||y===undefined)return y;const s=this.sand_(x,z)-.03;return s>y&&s<y+.6?s:y}
 body(i){return new Body(this.L[i],this)}

 /* ---- among themselves: who sits on which perch, and one in the air ---- */
 // where there is room to fly (flyer-air.js), once
 looks(){const A=this.F?.arena;if(this.air_!==undefined||!A?.top||!A.b)return;try{this.air_=openAir(A,A.b,this.w?.place?.cloths||[])}catch(e){this.air_=null;console.warn('flyers: no picture of the place from above',e.message)}}
 meets(){this.packs=[];this.looks();const used=new Set(),all=perchesOf(this.anchors);for(const p of this.host.packs){if(p.all[0]?.b?.herd!==this)continue;this.packs.push(p);const a=p.area,y0=p.W.y(a.x,a.z)??0,own=[].concat(a.perch||[]).map(perch).filter(Boolean);
   p.perches=(own.length?own:all.filter(c=>!used.has(c)&&hyp(c.x-a.x,c.z-a.z)<a.r+FAR&&c.y-y0<HIGH&&c.y-y0>.35)).sort((c,d)=>hyp(c.x-a.x,c.z-a.z)-hyp(d.x-a.x,d.z-a.z)).filter(c=>this.fits(c,y0)).slice(0,p.all.length);for(const c of p.perches)used.add(c);
   /* which of them comes first onto the feet: the beak's reach, not the wing's */p.close=p.kind.attacks[1].from*.86;p.settle=()=>this.seats(p);for(const q of p.all){q.b.q=q;aims(q);q.all_=q.A;const F=q.F=Object.create(q.F),H=this,{lands,pick,room,takesOff}=q;q.pick=function(){if(this.perch_||this.winged&&this.high<DIVES)return null;const A=pick.call(this);return A?.air&&!H.lane(this,A)?null:A};/* a dive ends before what stands behind him */q.room=function(A){return Math.min(room.call(this,A),H.free(this,A,this.face))};/* with no room for its wings it does not leave the ground: another may */q.takesOff=function(){if(p.few_&&!this.flee_)return false;if(H.near(this.x,this.z)<1.3){this.grounded=0;return false}return takesOff.call(this)};F.height=F.height;F.pace=F.pace;/* from its perch it goes down by itself (drop) */q.lands=function(){return this.perch_||(this.waits_=!H.bears(this))?false:lands.call(this)}}
   p.new=true;p.settle();p.new=false;for(const q of p.live){const c=q.seatOn;q.b.yaw=null;if(c){this.puts(q,c);q.face=c.yaw}else if(q===p.glider){q.a_=R()*TAU;q.x=a.x+Math.sin(q.a_)*ROUND.r;q.z=a.z+Math.cos(q.a_)*ROUND.r;q.y=p.W.y(q.x,q.z)??y0;q.face=q.a_+1.57;q.winged=true;q.high=q.F.height;q.speed=ROUND.pace;q.aloft=0}else{q.x=q.seat[0];q.z=q.seat[1];q.y=p.W.y(q.x,q.z)??q.y;q.face=q.role==='watch'?q.out:R()*TAU;q.sat=true}
    if(q===p.glider){q.go('go');q.act('glide',{fade:0});q.b.place(q.x,q.y+q.high,q.z,q.face);q.b.step(0)}else{/* the pose sets it down at q.y: for one on a perch that is the perch, or its feet keep hold of the sand far below (flyer-pose.js: floor) */const y=q.y;if(c){q.y=c.y;q.b.r.reset();q.b.r.pose.seat=c.y}q.pose(q.role);q.y=y}}}}
 // on its perch, there and then
 puts(q,c){q.perch_=c;q.winged=true;q.x=c.x;q.z=c.z;q.y=q.W.y(c.x,c.z)??q.pack.W.y(q.pack.area.x,q.pack.area.z)??0;q.high=q.F.height=c.y-q.y;q.sat=true;q.speed=0}
 // the rules' own way (roam-pack.js: settle) knows only a heap of them on the ground
 seats(p){const L=p.live,a=p.area;p.at=[a.x,a.z];if(!L.length)return;
  if(p.mode!=='calm'){/* they come home on foot or on the wing, and first of all to their ground */p.glider=null;p.seated=0;L.forEach((q,i)=>{q.seatOn=null;q.role='rest';q.out=i/L.length*TAU;q.seat=this.free_(p,i,L.length);q.shift=1e9});return}
  if(p.seated===L.length)return this.changes(p);p.seated=L.length;
  /* the first of the unhurt take the perches, one is in the air if there are four or more; the rest are on the ground, one of them at least, and one of these awake */const O=[...L].sort((u,v)=>u.lame-v.lame||(p.new?0:v.high-u.high)||R()-.5),fit=O.filter(q=>!q.lame),fly=L.length>3&&fit.length?1:0,g=fly?fit[0]:null,sit=fit.slice(fly).slice(0,Math.min(p.perches.length,L.length-fly-(L.length>2?1:0)));p.glider=g;for(const q of L){q.seatOn=null;q.shift=1e9;q.sat=false;q.out=R()*TAU}
  sit.forEach((q,i)=>this.takes(q,p.perches[i],i%3===1?'feed':'perch'));if(g){g.role='glide';/* no better eyes than the others: the one awake on the ground has them */g.seat=[g.x,g.z];g.until=p.t+ROUND.sec[0]+(ROUND.sec[1]-ROUND.sec[0])*R()}const G=O.filter(q=>q!==g&&!q.seatOn);G.forEach((q,i)=>{q.role=i?R()<.4?'feed':'rest':'watch';q.seat=this.free_(p,i,G.length);q.out=Math.atan2(q.seat[0]-a.x,q.seat[1]-a.z)})}
 // is there room about a perch: before it and beside it nothing stands higher, and it can fly off the way it looks
 fits(c,y0){const O=this.air_;if(!O)return true;const h=c.y-y0+.35;for(let a=-1.6;a<=1.61;a+=.4)for(const l of [.7,1.1])if(O.tall(c.x+Math.sin(c.yaw+a)*l,c.z+Math.cos(c.yaw+a)*l)>h)return false;for(let l=1.5;l<=GATE+1;l+=.4)for(const o of [-.7,0,.7])if(O.tall(c.x+Math.sin(c.yaw)*l+Math.cos(c.yaw)*o,c.z+Math.cos(c.yaw)*l-Math.sin(c.yaw)*o)>h+.2)return false;return true}
 takes(q,c,role){q.seatOn=c;q.seat=[c.x,c.z];q.role=role}
 // a place on the ground for one of so many, with room for wings
 free_(p,i,n){const a=p.area,w=(p.w0??=R()*TAU)+i/Math.max(1,n)*TAU,r=n>1?cl(1.25/Math.sin(Math.PI/Math.max(2,n)),1.3,a.r*.85):0;return p.place(a.x+Math.sin(w)*r,a.z+Math.cos(w)*r)}
 // once in a while the one in the air has had enough and sits down, and another drops off
 changes(p){const g=p.glider,L=p.live;if(!g?.lives||!g.free||p.t<g.until)return;const B=L.filter(q=>q!==g&&q.free&&!q.lame&&q.sat);if(!B.length)return;const b=B[R()*B.length|0],c=b.seatOn;p.glider=b;b.until=p.t+ROUND.sec[0]+(ROUND.sec[1]-ROUND.sec[0])*R();if(c){this.takes(g,c,b.role)}else{g.seatOn=null;g.seat=[...b.seat];g.role=b.role}b.seatOn=null;b.role='glide';if(b.perch_)this.drops(b);else b.takesOff();g.wait_=1.6}
 // every picture while nobody disturbs them
 calm(p,dt){const a=p.area;/* home again: a while on the ground, and then up to their perches */if(!p.seated&&(p.rests=(p.rests||0)+dt)>2.5){p.rests=0;p.settle()}for(const q of p.live){if(!q.free)continue;const g=q===p.glider;q.F.pace=g||q.winged?ROUND.pace:p.kind.fly.pace;
   if(g){if(!q.winged){q.takesOff();continue}/* round and round, its goal a little ahead of it, and not through the walls */const w=Math.atan2(q.x-a.x,q.z-a.z)+ROUND.lead/ROUND.r;let l=ROUND.r;while(l>2.5&&(!p.W.on(a.x+Math.sin(w)*l,a.z+Math.cos(w)*l,ROUND.wing)||this.near(a.x+Math.sin(w)*l,a.z+Math.cos(w)*l)<CLEAR))l-=.4;q.seat=[a.x+Math.sin(w)*l,a.z+Math.cos(w)*l];q.sat=false;q.order={x:q.seat[0],z:q.seat[1],pace:'walk',stop:.2};this.climbs(q,p.kind.fly.height,dt);q.aloft=0;continue}
   if(q.perch_)continue;const e=hyp(q.seat[0]-q.x,q.seat[1]-q.z),c=q.seatOn;
   if(c){if(!q.winged){if(!q.lame)q.takesOff();continue}q.wait_=(q.wait_||0)-dt;this.climbs(q,Math.max(3,c.y-q.y+.5),dt);/* it comes in by the open side, whichever way it flew there */const gx=c.x+Math.sin(c.yaw)*GATE,gz=c.z+Math.cos(c.yaw)*GATE,g=hyp(gx-q.x,gz-q.z),up=q.high>c.y-q.y+.25;if(up&&q.wait_<=0&&(g<1.1||e<GATE+.6&&Math.abs(turn(Math.atan2(q.x-c.x,q.z-c.z),c.yaw))<.7))this.sits(q,c);else if(g<3.2&&(!up||q.wait_>0))q.order={x:a.x+(q.x-a.x)*2,z:a.z+(q.z-a.z)*2,pace:'walk',stop:.2};else q.order={x:gx,z:gz,pace:'walk',stop:.2}}
   else if(q.winged){this.climbs(q,3,dt);if(e<2.2)q.lands()}}}
 // up over the edge of its perch: the way is that of the clip. to: where it would rather go
 drops(q,to=null){const c=q.perch_;q.perch_=null;q.go('drop');q.clip='';q.b.play('drop_off');q.way_={x:0,h:c.y-q.y,y:q.y,yaw:c.yaw,to};q.v=0}
 sits(q,c){const s=Math.sin(q.face),k=Math.cos(q.face),v=q.speed||0,T=cl(hyp(c.x-q.x,c.z-q.z)/3.4,.75,1.15);q.go('sits');q.act('land',{fade:.12});q.way_={c,T,a:[q.x,q.high,q.z],v:[s*v,0,k*v]}}
 lifts(q){q.now=null;q.landed=true;q.go('lifts');q.winged=true;q.clip='';q.b.play('wing_rest',{fade:.05});q.way_={x:0,h:q.high};q.pack.nextUp=1.4;q.cool=1+R();q.comes=false}
 // may one more of them leave the ground just now
 air(p){const L=p.live;return L.filter(b=>b.winged||b.state==='rise').length<Math.ceil(L.length*(p.kind.fly.most??.5))}
 // the three states the rules have no word for. Gives the metres it goes in this moment, or nothing: then it is the rules' affair
 held(q,dt){const S=q.state,p=q.pack,h=q.W.hero;
  if(q.perch_&&(S==='stay'||S==='alert')){const c=q.perch_;q.x=c.x;q.z=c.z;q.face=c.yaw;q.F.height=q.high=c.y-q.y;q.aloft=0;if(p.mode!=='calm'&&q.free){this.drops(q,h);return[0,0]}return S==='stay'?(q.order={pose:q.role,look:null},null):null}
  if(q.perch_)q.perch_=null;
  /* on the wing it does not stop in the air to be surprised */if(q.winged&&S==='alert'){const v=q.on_=Math.max(3.5,(q.on_??q.speed??0)-5*dt);q.x+=Math.sin(q.face)*v*dt;q.z+=Math.cos(q.face)*v*dt;return null}if(q.on_!==undefined){if(q.winged&&q.free)q.speed=q.on_;q.on_=undefined}
  if(S==='drop'){const w=q.way_,t=Math.min(q.t,.8),x=travel('drop_off',t);if(w.to&&t<.5){const e=turn(Math.atan2(h.x-q.x,h.z-q.z),q.face);q.face+=cl(e,-2.2*dt,2.2*dt)}q.high=height('drop_off',t,{h:w.h});const d=x-w.x;w.x=x;if(q.t>=.8)this.flies(q,7);return[Math.sin(q.face)*d,Math.cos(q.face)*d]}
  if(S==='sits'){const w=q.way_,u=cl(q.t/w.T),c=w.c,H=(a,v,b)=>{const u2=u*u,u3=u2*u;return a*(2*u3-3*u2+1)+v*w.T*(u3-2*u2+u)+b*(3*u2-2*u3)},x=H(w.a[0],w.v[0],c.x),z=H(w.a[2],w.v[2],c.z);q.high=H(w.a[1],0,c.y-q.y)+.35*Math.sin(Math.PI*u)*(1-u);q.face+=cl(turn(c.yaw,q.face),-4*dt,4*dt);const d=[x-q.x,z-q.z];if(u>=1){this.puts(q,c);q.go('stay');q.act(q.role,{fade:.3})}return d}
  if(S==='lifts'){const w=q.way_,t=Math.min(q.t,.6),x=travel('wing_rest',t);q.high=Math.max(w.h,height('wing_rest',t));const d=x-w.x;w.x=x;if(q.t>=.6)this.flies(q,1.5);return[Math.sin(q.face)*d,Math.cos(q.face)*d]}
  if(S==='flees'){const d=this.off(q,dt);if(q.high>q.F.reach)this.gone(q);return d}
  /* the wing blow is done, and has lifted it off already */if(S==='strike'&&q.now?.name==='wing'&&q.done_&&q.t>=q.now.wind+q.now.strike&&!q.lame&&p.mode==='hunt'&&!p.few_&&this.air(p)){this.lifts(q);return[0,0]}
  return null}
 /* ---- the last of them ---- */
 // A pack's end is no waiting. The unhurt one is brave: down it comes, and stays down. One that is hurt and can still fly has had enough: it is off for good, and as soon as no weapon reaches it any more the pack counts as beaten. The lame one stands at bay. If he goes away they do not come back either. Not so if it was he who fell
 last(p,dt){const L=p.live,h=p.W.hero;if(!L.length||L.length>Math.min(LAST.many,p.first>>1)||p.fell||h.down){p.few_=null;for(const q of L)q.few_=q.flee_=null;return}
  if(p.mode!=='hunt'){if(p.few_)for(const q of L){if(!this.sight(q))this.gone(q);else if(!q.lame){q.flee_=true;this.leaves(q)}}return}
  const f=p.few_??={still:0,next:0};f.still=L.some(q=>q.striking||q.lies||q.state==='hurt'||q.state==='up')?0:f.still+dt;f.next-=dt;
  for(const q of L){if(q.lame){q.flee_=null;continue}const w=q.few_??=(q.cool=Math.min(q.cool,.2),{up:0});if(q.winged&&q.free&&!q.due)w.up+=dt;
   if(!q.flee_&&f.next<=0&&!L.some(o=>o.flee_)&&(q.hp<q.max||f.still>LAST.still||w.up>LAST.up)){q.flee_=true;f.next=LAST.next}
   if(q.flee_)this.leaves(q);else if(w.up>LAST.dive&&!q.due)q.lands()}}
 // off it goes: from the ground first of all up
 leaves(q){if(!q.free)return;if(!q.winged){q.takesOff();return}q.due=null;q.go('flees');q.act('glide',{fade:.2});q.way_={v:Math.max(4,q.speed||0),to:this.out(q)};q.W.say?.('gives_up',q)}
 // the way out: from him, and over what stands there
 out(q){const h=q.W.hero,a=Math.atan2(q.x-h.x,q.z-h.z);let best=a,k=-9;for(let i=0;i<16;i++){const w=a+(i%2?1:-1)*(i+1>>1)*TAU/16,s=Math.sin(w),c=Math.cos(w);let v=Math.cos(w-a)+.4*Math.cos(w-q.face);if(this.air_)for(let l=1;l<13;l+=.6)if(this.air_.tall(q.x+s*l,q.z+c*l)+.8>q.high+l*LAST.climb/LAST.pace){v-=2*(1-l/16);break}if(v>k){k=v;best=w}}return best}
 // one moment of it, metres. Before a wall it climbs harder
 off(q,dt){const w=q.way_,s=Math.sin(q.face),c=Math.cos(q.face),wall=this.air_&&[1,2.2,3.4].some(l=>this.air_.tall(q.x+s*l,q.z+c*l)+.8>q.high);w.v+=cl((wall?4:LAST.pace)-w.v,-9*dt,5*dt);w.up=(w.up||0)+cl((wall?LAST.steep:LAST.climb)-(w.up||0),-9*dt,9*dt);q.face+=cl(turn(w.to,q.face),-2.6*dt,2.6*dt);q.high+=w.up*dt;return[s*w.v*dt,c*w.v*dt]}
 // does he see it, or might he
 sight(q){const {W}=q,h=W.hero;return hyp(q.x-h.x,q.z-h.z)<LAST.far||!W.seen||W.seen(q.x,q.y+q.high+.9,q.z,-.15)}
 // it is out of the fight: nothing of it is left to strike. While he sees it, it flies on
 gone(q){q.W.note?.('flees',{id:q.id,pack:q.pack.id,left:q.pack.live.length-1});q.due=null;q.now=null;q.lives=q.stands=false;q.go('dead');q.fled={t:0};if(!q.winged||!this.sight(q))this.lost(q)}
 lost(q){q.done=true;q.b.hide()}
 fleeing(q,dt){const f=q.fled;if(!(dt>0))return;f.t+=dt;const [x,z]=this.off(q,dt);q.x+=x;q.z+=z;if(f.t>12||!this.sight(q))return this.lost(q);q.b.yaw=q.face;q.b.place(q.x,q.y+q.high,q.z,q.face);q.b.step(dt)}
 flies(q,v){q.go('go');q.winged=true;q.aloft=0;q.speed=v;q.F.pace=q.K.fly.pace;q.F.height=q.high;q.act('glide')}
 // up to its height it climbs, it is not lifted
 climbs(q,to,dt){const F=q.F;F.height+=cl(to-F.height,-2.6*dt,2.6*dt)}

 /* ---- after him ---- */
 // it hangs before him with beating wings, and their wind sweeps the ground where the dive will go: a little of it before the place is fixed, and then, all at once, along the last metres up to him. In the shade, where its shadow is no warning, this is one
 gust(q,dt){const A=q.now,h=q.W.hero;if(q.state!=='strike'||A?.name!=='dive'||q.t>A.wind){q.gust_=0;return}const lock=q.t>A.wind-A.lock,s=Math.sin(q.face),c=Math.cos(q.face),L=hyp(h.x-q.x,h.z-q.z),puff=(l,o,k)=>{const x=q.x+s*l+c*o,z=q.z+c*l-s*o,y=this.floor(x,z);if(y!==null&&y!==undefined)this.dust(x,y,z,s*GUST.v*k,c*GUST.v*k,k)};
  if(lock&&q.gust_!==true){q.gust_=true;for(let i=0;i<GUST.n;i++)puff(L-GUST.long+(GUST.long+.4)*(i+R())/GUST.n,pn()*GUST.wide,1)}else if(!lock&&q.t>.25&&(q.gust_=(q.gust_||0)-dt)<0){q.gust_=GUST.every;puff(L-R()*GUST.long,pn()*GUST.wide,.6)}}
 hunt(p,dt){this.last(p,dt);for(const q of p.live)this.gust(q,dt);p.seated=0;p.glider=null;for(const q of p.live){const h=q.W.hero;q.F.pace=q.K.fly.pace;/* the rules choose who comes in on foot in the same moment in which he takes off (roam-pack.js: hunt), and up there it would hang over him instead of flying its ring */if(q.winged||q.state==='rise')q.comes=false;if(q.winged&&q.free&&q.order?.x!==undefined&&!q.order.clear&&(q.waits_||!(q.aloft>(p.kind.fly.stays??6))))this.rounds(q,h);q.waits_=false;if(!q.perch_)/* off a high wall it stays high until it is clear of what stands before that */this.climbs(q,this.near(q.x,q.z)<1.3?Math.max(p.kind.fly.height,q.F.height):p.kind.fly.height,dt);
   /* he has stood before it for so long: it throws open its wings */const near=!q.winged&&hyp(h.x-q.x,h.z-q.z)<2.5;q.near_=near?(q.near_||0)+dt:Math.max(0,(q.near_||0)-dt*2);const not=q.near_>CLOSE&&!q.lame?'stab':'wing';if(q.not!==not){q.not=not;q.A=q.all_.filter(A=>A.name!==not)}
   /* what its beak is worth just now, and not a hand's breadth more: so he is struck when it reaches him *//* it throws itself off its hind feet: the sand flies up behind them, the way it does not go */if(q.state==='strike'&&q.now?.name==='stab'){if(q.t<q.now.wind)q.off_=false;else if(!q.off_){q.off_=true;const s=Math.sin(q.face),c=Math.cos(q.face);for(const o of [-.22,.22])this.sand(q.x-s*.5+c*o,q.y,q.z-c*.5-s*o,-s*3.4,-c*3.4,.9)}}if(q.state==='strike'&&q.now?.name==='stab'&&!q.now.own){const A=q.now,run=A.length-A.nose;q.now=Object.defineProperties({...A,own:true},{nose:{get:()=>beak(q.t-A.wind)},length:{get:()=>beak(q.t-A.wind)+run}})}}}
 /* its ring lies about him, and he may stand by a wall: there it flies a narrower one, or turns back and goes round him the other way, not through the stones */
 rounds(q,h){const o=q.order,a=Math.atan2(q.x-h.x,q.z-h.z),few=!!q.pack.few_,R=Math.min(few?LAST.ring:9,Math.max(4,hyp(o.x-h.x,o.z-h.z))),W=q.W,/* the last ones keep to where they may dive: over ground as high as his */low=(x,z)=>few&&Math.abs((W.y(x,z)??h.y+9)-h.y)>.8,y=h.y+q.K.fly.height+q.K.h/2;for(const s of [q.round_||1,-(q.round_||1)])for(let r=R;r>=3.4;r-=.6){const x=h.x+Math.sin(a+.5*s)*r,z=h.z+Math.cos(a+.5*s)*r;if(this.near(x,z)<CLEAR||[.3,.55,.8].some(k=>this.near(q.x+(x-q.x)*k,q.z+(z-q.z)*k)<CLEAR*.7)||low(x,z)||s!==1&&r>4&&W.seen&&!W.seen(x,y,z,.15))continue;q.round_=s;q.order={...o,x,z,clear:true};return}const g=q.way_out||this.air_?.away(q.x,q.z)||[0,0];q.order={...o,x:q.x+g[0]*4,z:q.z+g[1]*4,clear:true}}
 // is the sun on them? Asked now and then, a little before each towards the sun, so that its own shadow does not count. In the shade their skin takes the light of the sky (assets/shore/foes/body.js: SKY)
 shades(L,dt){if(!this.light)return;if((this.asks_=(this.asks_||0)-dt)<0){this.asks_=.12;const D=this.sun(),A=L.filter(q=>!q.absent&&q.b?.r?.b?.shade&&q.b.root.visible).slice(0,32);this.light.ask(A.map(q=>{const p=q.b.root.position;return[p.x+D.x*1.9,p.y+.7+D.y*1.9,p.z+D.z*1.9,.9]}))?.then(a=>A.forEach((q,i)=>{q.dark_=1-a[i];if(q.lit_===undefined){q.lit_=1;q.b.r.b.shade.value=q.dark_}})).catch(()=>{this.light=null})}for(const q of L)if(q.dark_!==undefined){const s=q.b.r.b.shade;s.value+=(q.dark_-s.value)*(1-Math.exp(-dt*6))}}
 // metres to the nearest thing as high as it flies
 near(x,z){return this.air_?this.air_.near(x,z):9}
 // how far a dive goes that way until something stands in it: it comes down out of its height within four metres
 free(q,A,face){const O=this.air_,L=A.length-(A.nose??.5);if(!O)return L;const s=Math.sin(face),c=Math.cos(face),top=q.high;for(let l=.5;l<=L+1;l+=.3){const h=Math.max(.75,top-.3-(top-.6)*ss(.4,4,l));for(const o of [-.8,0,.8])if(O.tall(q.x+s*l+c*o,q.z+c*l-s*o)>h)return Math.max(0,l-1.3)}return L}
 lane(q,A){const h=q.W.hero,x=h.x-q.x,z=h.z-q.z;return this.free(q,A,Math.atan2(x,z))>=Math.min(A.length-A.nose,hyp(x,z)-A.nose+.6)}
 // may it come down here: with room for its wings, and not on top of another
 bears(q){return this.near(q.x,q.z)>1.6&&!q.pack.live.some(o=>o!==q&&!o.winged&&!o.lies&&hyp(o.x-q.x,o.z-q.z)<2.4)}
 // in a corner of the walls the nearest way out turns back and forth, and it would hang there: then it looks round once for the most open side and keeps to that until it is clear
 leaves_(q,dt){if(!((q.shut_=(q.shut_||0)+dt)>.35))return this.air_.away(q.x,q.z);if(!q.way_out){let k=-99,g=null;for(let i=0;i<16;i++){const a=i*TAU/16,s=Math.sin(a),c=Math.cos(a);let v=.3*Math.cos(a-q.face);for(let l=.6;l<=4.2;l+=.6)v+=Math.min(CLEAR,this.near(q.x+s*l,q.z+c*l));if(v>k){k=v;g=[s,c]}}q.way_out=g}return q.way_out}
 // the air by a wall pushes it off
 keeps(q,dt){if(!q.winged||q.perch_||q.iced||q.caught>0||q.state==='sits'||q.state==='drop'&&q.t<.5)return;/* out of its dive it runs on as far as nothing stands before it */if(q.state==='strike'&&q.t>q.now?.wind){const s=Math.sin(q.face),c=Math.cos(q.face),h=q.high+.75,w=q.was_;if(w&&w.t===q.now&&[.5,1.1].some(l=>[-.5,0,.5].some(o=>this.air_.tall(q.x+s*l+c*o,q.z+c*l-s*o)>h))){q.x=w.x;q.z=w.z}q.was_={x:q.x,z:q.z,t:q.now};return}/* on its way to its perch it may go nearer */const C=q.seatOn&&q.pack.mode==='calm'?1.3:CLEAR,d=this.near(q.x,q.z);if(d>=C){q.shut_=0;q.way_out=null;return}const g=this.leaves_(q,dt),into=Math.max(0,-(g[0]*Math.sin(q.face)+g[1]*Math.cos(q.face)))*(q.speed||0)*cl((C-d)/1.1),v=(Math.min((C-d)*3,4.5)+into)*dt;q.x+=g[0]*v;q.z+=g[1]*v}
 // two of them on foot are long and wide, and the rules know only a round place in the middle of each: they give way to the side, as animals do
 apart(L,dt){this.spread(L.filter(q=>q.winged&&!q.perch_&&!q.iced),dt);const G=L.filter(q=>!(q.lies||q.absent||q.iced||q.caught>0||q.high>.9));this.aside(L,G,dt);
  for(let n=0;n<2;n++)for(let i=0;i<G.length;i++)for(let j=0;j<i;j++){const a=G[i],b=G[j],dx=a.x-b.x,dz=a.z-b.z;if(dx*dx+dz*dz>12)continue;const as=Math.sin(a.face),ac=Math.cos(a.face),bs=Math.sin(b.face),bc=Math.cos(b.face);let m=ROOM,x=0,z=0,pa=0,pb=0;for(const p of LONG)for(const q of LONG){const u=dx+as*p-bs*q,v=dz+ac*p-bc*q,l=hyp(u,v);if(l<m){m=l;x=u;z=v;pa=p;pb=q}}if(m>=ROOM)continue;if(m<.05){x=ac;z=-as;m=1}else{x/=m;z/=m}
   /* whoever walks into the other with its head waits for it, but not the one whose turn it is: for that one the others make room */if(!n)for(const [q,s,c,p,k] of [[a,as,ac,pa,-1],[b,bs,bc,pb,1]])if(p>0&&(s*x+c*z)*k>.35&&q.free&&!q.comes&&q.speed>0)q.speed=Math.min(q.speed,Math.max(0,(m-1.45)*2.4));
   const k=Math.min((ROOM-m)*6.5+(m<1.5?(1.5-m)*14:0),6.5)*dt/2,fa=a.state==='strike'?b.state==='strike'?.5:0:b.state==='strike'?1:a.comes===b.comes?.5:a.comes?.15:.85;this.shifts(a,x*k*fa,z*k*fa);this.shifts(b,-x*k*(1-fa),-z*k*(1-fa))}}
 // where one comes down out of its dive those on foot make room: they have heard it as he has
 aside(L,G,dt){for(const d of L){if(d.state!=='strike'||!d.winged||d.now?.name!=='dive'||d.t<d.now.wind-d.now.lock)continue;const s=Math.sin(d.face),c=Math.cos(d.face);for(const q of G){if(q===d||q.winged||q.state==='strike')continue;const x=q.x-d.x,z=q.z-d.z,on=x*s+z*c,off=x*c-z*s,l=1.7-Math.abs(off);if(on<-.5||on>12||l<=0)continue;const k=Math.min(l*5,3)*dt*(off<0?-1:1);this.shifts(q,c*k,-s*k)}}}
 // and in the air: beside each other, not through each other. One in its dive goes its way
 spread(L,dt){for(let i=0;i<L.length;i++)for(let j=0;j<i;j++){const a=L[i],b=L[j],h=Math.abs(a.high-b.high);let x=a.x-b.x,z=a.z-b.z,l=hyp(x,z);if(l>=WINGS||h>1.6)continue;if(l<.1){x=Math.cos(a.face);z=-Math.sin(a.face);l=1}const v=Math.min((WINGS-l)*2.2,3.2)*dt,fa=a.striking?0:b.striking?1:.5;a.x+=x/l*v*fa;a.z+=z/l*v*fa;b.x-=x/l*v*(1-fa);b.z-=z/l*v*(1-fa)}}
 shifts(q,x,z){if(!x&&!z)return;const A=this.F?.arena,w={x:q.x,z:q.z},at={x:q.x+x,z:q.z+z};if(A){A.keep(at,q.K.r+.06,w);const y=A.y(at.x,at.z);if(y===null||Math.abs(y-q.y)>=.5)return}q.x=at.x;q.z=at.z}

 /* ---- what is heard, and what the ground shows of it ---- */
 tells(b,n,d){const q=b.q,F=this.F;if(!q||!F)return;const far=hyp(d.x-F.pos.x,d.z-F.pos.z);if(far>30)return;const v=q.voice||this.voice,at={id:q.id,x:d.x,z:d.z,air:q.winged,lame:q.lame},low=q.high<1.5;
  if(n==='scream'){if(this.call?.q===q){this.call=null;hears('calls',q,{},v)}}
  else if(n==='step'){if(d.hand){v?.hear('knuckles',at)}if(far<16)this.w?.trail?.press(d.x,d.z,d.hand?.09:.08,.5)}
  else if(n==='beat'){v?.hear('flaps',{...at,press:d.press});if(low)this.wash(q,.5)}
  else if(n==='snap'){if(!q.striking)v?.hear('opens',at);if(low)this.wash(q,.8)}
  else if(n==='off')this.wash(q,1);else if(n==='fold')v?.hear('folds',at);else if(/^clack|^out/.test(n))v?.hear('clacks',at);else if(/^nibble|^shake/.test(n))v?.hear('folds',at);
  else if(n==='strike'){const h=b.r.at.head;if(b.r.clip==='stab')this.sand(h[0],d.y,h[2],Math.sin(d.yaw)*1.6,Math.cos(d.yaw)*1.6,.7);else this.wash(q,1.4)}
  else if(n==='drag')this.sand(d.x,d.y,d.z,-Math.sin(d.yaw)*.6,-Math.cos(d.yaw)*.6,.16);
  else if(n==='body_down'){this.sand(d.x,d.y,d.z,0,0,.5+.5*Math.min(1,d.v||0));this.w?.trail?.press(d.x,d.z,.35,.6)}}
 // the air it pushes down sweeps the sand away from under it
 wash(q,k){for(let i=0;i<4;i++){const a=R()*TAU,r=.7+.7*R(),y=this.floor(q.x+Math.sin(a)*r,q.z+Math.cos(a)*r);if(y!==null&&y!==undefined)this.sand(q.x+Math.sin(a)*r,y,q.z+Math.cos(a)*r,Math.sin(a)*2.6*k,Math.cos(a)*2.6*k,.14*k)}}
 // sand by the handful; it is gone within the second (as roam-runner.js)
 sand(x,y,z,dx,dz,k){const A=this.w?.weather,g=this.F.fx?.g;if(A?.puff&&A.grain){for(let i=R()+5*k;i>=1;i--){const a=R()*TAU;A.puff(x+Math.sin(a)*.12,y+.04,z+Math.cos(a)*.12,Math.sin(a)*(.4+R())*k+dx*.35,.10+.25*R(),Math.cos(a)*(.4+R())*k+dz*.35,.06+.09*R(),.30+.35*R(),.30)}for(let i=R()+46*k;i>=1;i--){const a=R()*TAU,v=.3+1.5*R()*k;A.grain(x+pn()*.08,y+.03,z+pn()*.08,Math.sin(a)*v+dx*(.3+.8*R()),(.5+R()*1.7)*(.5+.7*k),Math.cos(a)*v+dz*(.3+.8*R()),.004+.005*R(),.4+.4*R())}}
  else if(g){for(let i=R()+3*k;i>=1;i--)g.puff(x+pn()*.1,y+.04,z+pn()*.1,dx*.3+pn()*.5*k,.2+R()*.4,dz*.3+pn()*.5*k,.35+.3*R(),.08+.1*R(),.22);for(let i=R()+14*k;i>=1;i--)g.bit(x+pn()*.1,y+.03,z+pn()*.1,dx*(.3+.8*R())+pn()*.7,.5+1.8*R()*k,dz*(.3+.8*R())+pn()*.7,.3+.3*R(),.005+.004*R(),0,1)}}
 // a cloud of it, swept along the ground
 dust(x,y,z,dx,dz,k){const A=this.w?.weather,g=this.F.fx?.g,v=.7+.6*R(),s=(GUST.size[0]+GUST.size[1]*R())*(.6+.4*k),T=GUST.sec[0]+GUST.sec[1]*R();/* where water stands it is drops */if(A?.spray&&A.at?.(x,z).deep>.03)A.spray(x,z,.3,12*k,.7,dx*.4,dz*.4);else if(A?.puff&&A.grain){A.puff(x,y+.10,z,dx*v+pn()*.4,.25+.35*R(),dz*v+pn()*.4,s,T,GUST.thick*k);for(let i=0;i<8*k;i++)A.grain(x+pn()*.15,y+.03,z+pn()*.15,dx*v+pn()*.6,.5+1.4*R(),dz*v+pn()*.6,.004+.005*R())}else if(g)g.puff(x,y+.10,z,dx*v,.25+.35*R(),dz*v,T,s*.7,GUST.thick*k*.7)}
 // steel in flesh: dark, little, and gone at once
 bleeds(p,way,k){const g=this.F.fx?.g;if(!g||!p||this.F.fx.hits/* gpu/hit-fx.js */)return;for(let i=0;i<16*k;i++){const v=1+4*R();g.bit(p[0]+pn()*.06,p[1]+pn()*.08,p[2]+pn()*.06,way[0]*v+pn()*1.2,.3+2.2*R(),way[1]*v+pn()*1.2,.25+.3*R(),.005+.007*R(),2.6,1)}}
 told(n,q,e,v){if(n==='calls'){if(q?.b){q.b.calls=true;/* the sound comes when its beak is open: tells */this.call={q,t:.9}}return}if(n==='steps')return;
  if(n==='struck'&&e.b){const P=e.b.push,w=P?.way||e.b.way||[0,1];if(!e.iced&&!q.iced)this.bleeds(e.p||e.b.p,w,e.dies?1:.7);const m=P?.metres||0;if(!e.dies)q.b.r.hit(w[0],w[1],cl(.5+m*.3,.5,1.5));else q.b.r.dies(w[0],w[1],e.b.burnt?0:m)}
  hears(n,q,e,v)}

 /* ---- how one ends ---- */
 // frozen on a perch beyond the ground, or in the air over it: the rules know where it comes down and stop it on its way there
 ices(q){this.over(q)}
 over(q){const f=q.fly;if(!f?.to||f.on)return;const v=Math.min(0,f.v[1]),t=Math.max(.12,(v+Math.sqrt(v*v+2*9.81*Math.max(.05,f.up)))/9.81);f.v=[(f.to[0]-q.x)/t,v,(f.to[1]-q.z)/t]}
 ends(q,b,up){const F=this.F;q.perch_=null;if(q.broke&&!F.frost?.holds(q.id)){/* Fate has it: nothing is left (fate-execute.js) */q.go('dead');q.done=true;q.b.hide();return}
  if(F.frost?.holds(q.id))return this.shatters(q,b);q.rot=3*R();
  /* killed in the air: the wings go slack and it comes down as it flew, spinning. A hard blow throws it out of its way */if(up>.3){const w=b.push?.way||b.way||[0,0],s=q.b.v||0,l=Math.min(s,7),v=b.push?.v&&b.push.metres>.5?Math.min(5,hyp(b.push.v[0],b.push.v[2])):1.5;q.drops([0,0],0);const f=q.fly;f.up=up;q.winged=false;q.air_=true;if(f.to)this.over(q);else{f.v[0]=Math.sin(q.b.yaw)*l*.6+w[0]*v;f.v[2]=Math.cos(q.b.yaw)*l*.6+w[1]*v}q.act('die',{fade:.08});return}
  q.winged=false;q.high=0;if(b.push?.v&&b.push.metres>.5&&!b.burnt)q.throws(b.push);else q.go('dead');q.act('die',{fade:.08})}
 // struck dead in the ice it goes to pieces with it: a moment cracked, then nothing is left. gpu/frost-bind.js shows them, frost-sound.js is heard (as roam-runner.js)
 shatters(q,b){const F=this.F,P=b.push,n=this.beasts.filter(o=>o.broke&&o.broke.t<=.02).length,w=P?.way||b.way||[0,1],v=P?.v||[w[0]*4,1,w[1]*4],hard=cl(((P?.metres||ICE.sword)/ICE.sword)**1.5,.45,2.4),o=q.b.root.position,a=[o.x,o.y+.9*q.size,o.z];q.fly=null;q.go('dead');q.broke={v:[...v],at:b.p?[...b.p]:[...a],t:0,hard,hold:Math.min(ICE.most,ICE.hold+ICE.next*n),n,ice:true};F.stop=Math.max(F.stop,ICE.stop[0]+ICE.stop[1]*Math.min(hard,1.8));const l=hyp(v[0],v[2])||1;if(!n)F.fx?.jolt?.(v[0]/l,v[2]/l,6+5*hard);F.note('broke',{id:q.id})}
 bursts(q,raw){const b=q.broke,c=this.F.fx?.cam;if((b.t+=raw)<b.hold)return;q.done=true;q.b.hide();if(c){c.shake=Math.min(1.05,Math.max(c.shake,.48+.14*b.hard)+.08);c.fv-=4+3*b.hard}this.F.note('gone',{id:q.id,metres:0,ice:true})}

 step(dt,raw,beasts){this.t+=dt;this.beasts=beasts;const A=globalThis.ARMS,F=this.F;if(!this.packs)this.meets();if(this.call&&(this.call.t-=dt)<=0){/* it was struck before it could */this.call=null}
  for(const p of this.packs)if(p.mode==='calm'){if(p.few_)this.last(p,dt);this.calm(p,dt)}else if(p.mode==='hunt')this.hunt(p,dt);else if(this.last(p,dt),1)for(const q of p.live)if(!q.perch_)this.climbs(q,3,dt);
  if(dt>0){const L=beasts.filter(q=>q.lives);if(this.air_)for(const q of L)this.keeps(q,dt);this.apart(L,dt)}
  this.shades(beasts,dt);for(const q of beasts){if(q.lives){if(q.iced){if(F.frost?.holds(q.id))q.cold_=true}else if(q.cold_){q.cold_=false;q.b.r.thaws()}/* whom Fate has is held by the rules, and yet it feels the blow */const f=q.iced&&A?.fate?.held?.get(q.id);if(f&&!F.frost?.holds(q.id)){if(!q.doom){q.doom=.14;const w=f.b?.way||[0,1];q.b.r.hit(w[0],w[1],1.5)}if(q.doom>0&&raw>0){q.doom-=raw;q.b.step(raw)}}else q.doom=0;continue}
   if(q.fled){if(!q.done)this.fleeing(q,dt);continue}if(q.broke?.ice){this.bursts(q,raw);continue}if(q.done)continue;/* on the ground it stays there: it slides, and the slope does not lift it */if(q.fly?.on)q.fly.up=0;const was=q.state;q.lain(dt);if(was==='fly'&&q.state==='dead')q.t=-(q.rot||0)}
  this.voice?.calm(beasts,dt)}
}
const perch=c=>{const p=Array.isArray(c)?c:c?.position||c?.at;return p&&p.length>2?{x:p[0],y:p[1],z:p[2],yaw:c.rotationY??c.yaw??0,id:c.id}:null};
const perchesOf=A=>[].concat(A?.perches||A?.perch||[]).filter(c=>c.built!==false).map(perch).filter(Boolean);

export default {...FLYER,
 async load({ctx,place,n}){const [{create},{prime},{here},{frame},{Shade}]=await Promise.all([import('./flyer.js'),import('./fight-fx.js'),import('./roam-places.js'),import('../gpu/frame.js'),import('../gpu/foes/flyer-shade.js')]),L=[];for(let i=0;i<n;i++)L.push(await create({assets:ctx.assets,seed:i+1}));const H=new Herd(L,here?.anchors||place.anchors);H.sun=()=>frame.uMoonDir.value;H.meter=g=>Shade.make(g);
  return{root:L[0].root,Sound,enter:w=>H.enter(w,prime),begin:(F,host)=>H.begin(F,host),body:i=>H.body(i),frame:q=>q.b,step:(dt,raw,b)=>H.step(dt,raw,b),herd:H}},
 own:{hears:(n,q,e,v)=>q?.b?.herd?q.b.herd.told(n,q,e,v):undefined,held:(q,dt)=>q.b?.herd?.held(q,dt)??null,ices:q=>q.b?.herd?.ices(q),dies:(q,b)=>q.b.herd.ends(q,b,q.up)}};
export {Herd};
