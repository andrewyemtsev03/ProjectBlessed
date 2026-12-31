// THE CARRION RUNNER, alive. The body is assets/shore/foes/runner/runner.glb; how it moves is js/runner-pose.js (feet, legs, neck, tail, limp), js/runner-clips.js (the tables) and js/runner-alive.js (weight, breath, eyes). No rules, no damage, no sounds in here.
//
//   import {create,CLIPS,travel} from './js/runner.js';
//   const r=await create({assets,seed:7});        // seed: its own dice. size, pace, pauses and habits differ by a few percent from one to the next
//   world.join(r.b);world.own?.known?.(r.root);   // once, as for every body
//   every picture:   r.place(x,y,z,yaw); r.lookAt(hero.x,hero.y+1.3,hero.z); r.update(dt);
//
//  place(x,y,z,yaw)     where the root is: on the ground between its feet, metres, radians, 0 looks along +z. MOVE IT YOURSELF, at any speed, any way: stride and footfalls follow from how it really goes and never slide.
//                       (A jump of more than 2 m in one step is taken as being put down somewhere else.) To one side it turns its hips along and keeps its neck on him.
//  play(name,o)         one of CLIPS. Returns its seconds. o: {side:1|-1 its left or right, else by chance; speed; fade seconds; from 0..1; chain:false}. Any clip may follow any other at any moment.
//                       By itself goes on: nip_wind > nip > nip_rest > idle, leap_wind > leap > leap_rest > idle, and hop_back, turn_*, flinch, reel, squabble > idle. chain:false holds the last picture instead. Saying the next one yourself does no harm.
//                       notice, call and land_* hold their end until something else is played. play('land') picks the one of the three that is nearest to how it is just turning
//  update(dt)           one moment. Dead and quite still it costs nothing more
//  lookAt(x,y,z) lookAt(null)      what it watches (the hero's chest). Without: it looks about by itself
//  alert=true|false     idle becomes the low, bobbing stance of the ring. notice, call, circle and the attacks set it, feed, guard and sleep take it away
//  eat(x,y,z) eat(null) where the food is: in feed and feed_tug its mouth holds that very place, however body and neck pull. Within 1.2 to 1.7 m before it and up to .8 m high
//  hit(x,z,k=1)         a blow it lives through, on top of any clip: the way it goes in the world, k .3 to 1.5
//                       a reel or flinch played in the same moment goes the way of the blow: thrown aside, back over its shoulders, or forward from behind
//                       and every other runner near it feels it too, by itself (ALL, below): it starts away from who is struck or dies, looks there, and keeps neck and tail out of its neighbours
//  thrown(x,y,z)        optional, right after play('thrown'): how it turns over, rad/s round x (nose over tail: minus is backwards), y, z (its own length)
//  on(fn)               fn(name,{clip,side,x,y,z,yaw,..}) in the picture in which it happens:
//                         strike    the moment of the hit: .06 s into nip, at the end of leap          lock  the place no longer changes (.18 and .25 s before the wind ends)
//                         step {foot,v 0..1}  scrape {foot} (sand thrown back)  plough {foot,v}        bark  bite  tear tear2 tear3  swallow  snap snap2        body_down tail_down {v}
//  its eyes             see to themselves: it blinks awake, shuts them asleep and dead (b.lid, b.blink of the body). No clip touches LeftLid and RightLid
//  far(on)              the thin form. update does it by itself where it has a camera: r.cam=camera
//  b points bones root mesh         the body as loadFoe gives it (assets/shore/foes/body.js)
//  joints(o) at.head at.body        where head and trunk are now, for blows that look for them
//
// HOW BIG. SIZE.runner in assets/shore/foes/body.js, and nowhere else: strides, footfalls, travel() and reaches follow it. `size` (here and for the rules) is only how much one differs from the next, about 1. The metres in this text are for 1.3.
//
// WHERE THE ROOT GOES. Any speed goes; walk is made for 1.6 m/s, run for 7, circle for about 2.4 to one side. The bigger, the longer the stride at the same speed, not the faster the legs: at 1.3 a stride is 1.5 m in .97 s walking, 3.5 m in .50 s running (.8 and .42 s at the first size). Some clips want the root moved: travel(name,seconds) tells how far by then, metres on the way it looks (minus: back):
//   nip .72 forward   leap_rest 1.0 forward (it slides)   hop_back -1.24   flinch -.59   reel -.39        travel('leap',t) is 0..1 of the way to the spot. It jumps by itself; keep y on the ground.
//   turn_l, turn_r: turn the root by up to 1.8 rad within the .25 s.
//   thrown: y is the ground and what the body flies above it, as js/roam-beast.js does it (GROUND.mid - GROUND.lies is taken off within .22 s). When it is down: land_a, _b or _c and let it slide.
//   land_*: it lies along the slope under it and stays so until something else is played; a dead one needs nothing more. One that lives is up again in about .4 s, whatever is played.
//   ground: set r.ground=(x,z)=>height, or feet and dead bodies take the root's height for all of it.
//
// FOR js/roam*.js the same body has the words those rules use: place, play, pace, step (= update), hide, size. A table to begin with (times of DINOSAURS.md, section 3; numbers are the rules' affair):
//   pace:{walk:1.6,run:7,turn:7}, stride:{walk:1.6,run:7}, moves:{idle:'idle',walk:'walk',run:'run',rest:'sleep',feed:'feed',watch:'guard',ready:'circle',alert:'notice',hurt:'reel',fly:'thrown',down:'land',die:'land'},
//   attacks:[{clip:'nip_wind',hit:.66,len:1.4,lock:.24,step:.72,over:.08,..},{clip:'leap_wind',hit:1.15,len:1.95,lock:.65,..}]
import {SIZE,loadFoe} from '../assets/shore/foes/body.js';import {CLIPS,goes} from './runner-clips.js';import {Pose} from './runner-pose.js';export {CLIPS};
const cl=(x,a=0,b=1)=>x<a?a:x>b?b:x,ss=x=>{x=cl(x);return x*x*(3-2*x)},FAR=27/* metres from the camera: beyond, the form with fewer triangles */;
export const travel=(n,t,k=1)=>goes(n,t,SIZE.runner*k);
let many=0;
// WHO ELSE IS THERE. All runners of the page, so that they can take notice of one another without the rules having to say so. at: hips, chest, neck, head, nose, and four places on the tail, in the world, each picture
const ALL=[],PLACES=['Hips','Spine2','Neck1','Neck3','Head','Head','Tail2','Tail4','Tail6','Tail8'],WIDE=[.17,.17,.09,.09,.09,.06,.07,.05,.04,.03]/* half as wide as it is there, metres of the file */,MINE=[[3,0,.42],[4,0,.55],[5,0,.75],[7,1,.55],[8,1,.85],[9,1,1.15]]/* which of its own it can bend out of the way: neck or tail, and how long that is */,NEAR=3.1/* how far off a death is felt, metres */;let beat=0;
export async function create({assets,seed=++many,size}={}){return new Runner(await loadFoe({assets,kind:'runner'}),{seed,size})}
export class Runner{
 constructor(b,{seed=1,size}={}){this.drawn=0;/* pictures in which it was seen and not moved: the ice has it */this.b=b;this.root=b.root;this.bones=b.bones;this.points=b.points;this.mesh=b.mesh;this.meshes=b.meshes;this.bend=b.bend;const z=this.z=b.size??1,rest={};for(const n in b.bones){const p=b.bones[n].position;rest[n]=[p.x/z,p.y/z,p.z/z]}/* the poses are made in the metres of the file; how big it is comes in at the way from and to the world, and at the hips */const p=this.pose=new Pose(rest,seed),R=p.rnd;R();R();p.quick=1+(R()-.5)*.11;this.size=size??1+(R()-.5)*.09;this.fn=[];p.say=(n,d)=>{for(const f of this.fn)f(n,d)};this.first=true;this.cam=null;this.shut=0;this.quiet=0;this.sees=seed*1.7;this.sore=0;this.radius=.32*z;this.height=1.1*z;this.at={head:[0,0,0],body:[0,0,0]};this.put_=Object.entries(p.L).filter(([n])=>!/^(root|Breath|LeftLid|RightLid)$/.test(n))/* the lids are the body's own: eyes() */.map(([n,q])=>[b.bones[n],q]);p.life.t+=seed*3.7;this.walks();const nz=.21*z;this.where=PLACES.map((n,i)=>[b.bones[n].matrixWorld.elements,i===5?nz:0]);this.pts=new Float64Array(PLACES.length*3);this.beat=-1e6;this.jolt=null;this.shy=0;this.shyX=0;this.lean_=R()<.5?-1:1;this.idle_=1+3*R();this.blow=null;for(let i=ALL.length;i--;)if(beat-ALL[i].beat>4000)ALL.splice(i,1);ALL.push(this)}
 // three.js goes over every joint of everybody in the place once more for each picture, the dead and the hidden too. Here they are laid when the bones are, and again only if somebody else has moved the root; and what never turns in its parent is not worked out anew
 walks(){const r=this.root,w=r.updateMatrixWorld,e=[NaN,0,0,0,0],L=new Set([r,this.mesh,this.bones.Hips,this.bones.Breath,this.bones.LeftLid,this.bones.RightLid,...this.put_.map(q=>q[0])]);r.traverse(o=>{if(!L.has(o)){o.updateMatrix();o.matrixAutoUpdate=false}});r.updateMatrixWorld=f=>{if(!this.lays&&!globalThis.ARMS?.wield?.F?.paused)this.drawn++;const p=r.position,y=r.rotation.y,k=r.scale.x;if(!this.lays&&p.x===e[0]&&p.y===e[1]&&p.z===e[2]&&y===e[3]&&k===e[4])return;e[0]=p.x;e[1]=p.y;e[2]=p.z;e[3]=y;e[4]=k;w.call(r,f)}}
 laid(jump){this.lays=true;this.b.step(jump);this.lays=false}
 set size(k){this.k=k;this.pose.s=k*this.z;this.root.scale.setScalar(k)}get size(){return this.k}
 set ground(f){this.pose.ground=f}get ground(){return this.pose.ground}
 set alert(b){this.pose.alerted=b}get alert(){return this.pose.alert}
 get clip(){return this.pose.name}get time(){return this.pose.t}get over(){return this.pose.over}get clips(){return Object.keys(CLIPS)}
 on(f){this.fn.push(f);return()=>{this.fn=this.fn.filter(g=>g!==f)}}
 place(x,y,z,yaw){const r=this.root;r.position.set(x,y,z);if(yaw!==undefined)r.rotation.y=yaw;return this}
 lookAt(x,y,z){const p=this.pose;if(x===null||x===undefined)p.look=null;else if(p.look){p.look[0]=x;p.look[1]=y;p.look[2]=z}else p.look=[x,y,z]}
 eat(x,y,z){this.pose.food=x===null||x===undefined?null:[x,y,z]}
 play(n,o={}){const p=this.pose;if(n==='land')n=this.nearest();if(o.keep&&p.name===n)return CLIPS[n].len;if(p.asleep)this.first=false;const b=this.blow;o={...o,from:o.from??(n==='held'?p.rnd()*.8:0)/* three in one hand do not thrash in step */};if(b&&b.t>0){if(n==='reel')this.way(o,b);if((n==='thrown'||/^land_/.test(n))&&p.name!=='thrown')b.t=0}if(n==='flinch'&&this.shy>0){o.side??=this.shyX>0?1:-1}else if((n==='thrown'||/^land_/.test(n)&&p.name!=='thrown')&&!this.first)this.shock(1);return p.play(n,o)}
 // which of the ways to reel goes with that blow: from the side, from before it, from behind
 way(o,b){const R=this.pose.rnd;/* three struck by one blow do not answer it in step */o.form=Math.abs(b.z)>Math.abs(b.x)*(.8+1.1*R())?b.z<0?1:2:0;o.side=o.form&&Math.abs(b.x)<.35?R()<.5?1:-1:b.x>0?-1:1;o.speed??=.86+.34*R()}
 // which of the three landings is the shortest way from how it is turned now
 nearest(){const q=this.pose.li?.q;if(!q)return'land_c';const up=1-2*(q[0]*q[0]+q[2]*q[2]),side=2*(q[0]*q[1]+q[3]*q[2])*this.pose.side;return up>.55?'land_c':side>0?'land_a':'land_b'}
 thrown(x,y,z){this.pose.throwSpin=[x,y,z]}
 hit(x,z,k=1){this.sore=.12;const h=this.pose.h||0,s=Math.sin(h),c=Math.cos(h),l=Math.hypot(x,z)||1;const X=(x*c-z*s)/l,Z=(x*s+z*c)/l,p=this.pose;p.life.struck(X,Z,k);this.blow={x:X,z:Z,t:.12};if(p.name==='reel'&&p.t<.08){const o={};this.way(o,this.blow);p.side=o.side;p.speed=o.speed;p.takes('reel',o.form);p.settle(.07)}this.shock(.45+.25*k)}
 // the others feel it, the near ones first and hardest, each after a moment of its own
 shock(k){const r=this.root.position;for(const o of ALL){if(o===this||beat-o.beat>400)continue;const q=o.root.position,dx=q.x-r.x,dz=q.z-r.z,d=Math.sqrt(dx*dx+dz*dz);if(d>NEAR)continue;const R=o.pose.rnd;o.jolt={t:.03+.035*d+.09*R(),x:r.x,y:r.y+.3,z:r.z,k:k*(1.15-.28*d)*(.75+.5*R())}}}
 // and keep out of each other: a neck or tail that comes within reach of another one bends away from it, at its own pace
 minds(dt){const p=this.pose,P=this.pts,W=this.where,b=this.blow;for(let i=0,j=0;i<W.length;i++){const e=W[i][0],n=W[i][1];P[j++]=e[12]+e[8]*n;P[j++]=e[13]+e[9]*n;P[j++]=e[14]+e[10]*n}if(b)b.t-=dt;if(this.shy>0)this.shy-=dt;const n=p.name,limp=/^(thrown|land_)/.test(n);if(limp||p.asleep||dt<=0)return;
  const J=this.jolt;if(J&&(J.t-=dt)<=0){this.jolt=null;if(n!=='sleep'&&n!=='held'&&!/^(nip|leap)/.test(n)){const h=p.h||0,s=Math.sin(h),c=Math.cos(h),dx=this.root.position.x-J.x,dz=this.root.position.z-J.z,l=Math.sqrt(dx*dx+dz*dz)||1,X=(dx*c-dz*s)/l;this.shy=.3;this.shyX=X;p.life.startles(X,(dx*s+dz*c)/l,J.k);if(!/_wind$/.test(n)){p.peek[0]=J.x;p.peek[1]=J.y;p.peek[2]=J.z;p.peekT=(p.alert?.22:.9)+.3*p.rnd()}}}
  const z=this.z,h=p.h||0,fx=Math.sin(h),fz=Math.cos(h),sleeps=n==='sleep',still=/^(nip|leap)(_wind)?$/.test(n);let nk=0,tl=0,some=null,ds=9;const r=this.root.position;for(let a=0;a<ALL.length;a++){const o=ALL[a];if(o===this||beat-o.beat>400)continue;const q=o.root.position,ox=q.x-r.x,oz=q.z-r.z,d2=ox*ox+oz*oz;if(d2>9||!o.root.visible)continue;if(d2<ds&&d2>.6&&!o.pose.asleep){ds=d2;some=o}if(sleeps)continue;const U=o.pts;for(let m=0;m<6;m++){const M=MINE[m],i=M[0]*3,x=P[i],y=P[i+1],zz=P[i+2],w0=WIDE[M[0]];for(let k=0;k<10;k++){const e=k*3,dx=x-U[e],dz=zz-U[e+2],w=(w0+WIDE[k])*z+.12;if(dx>w||dx<-w||dz>w||dz<-w)continue;const dy=y-U[e+1];if(dy>w*.9||dy<-w*.9)continue;const d=Math.sqrt(dx*dx+dz*dz);if(d>=w)continue;/* to its left or its right of it. Straight on: the way it has begun */const lat=dx*fz-dz*fx,was=M[1]?-this.pose.shyT:this.pose.shyN,s=lat>.05?1:lat<-.05?-1:was>.02?1:was<-.02?-1:this.lean_,a=s*(w-d)/(M[2]*z);if(M[1])tl-=a;else nk+=a}}}
  const g=Math.min(1,dt*12),c=(v,m)=>v<-m?-m:v>m?m:v;if(still||/^feed/.test(n))nk=0;p.shyN=c((p.shyN+c(nk,1)*g)*(1-dt*1.6),.62);p.shyT=c((p.shyT+c(tl,1)*g)*(1-dt*1.1),.80);p.shyE=c((p.shyE+c(tl,1)*g*.6)*(1-dt*1.1),.6);
  /* among its own, now and then it looks at one of them */if((this.idle_-=dt)<0){this.idle_=1.5+5*p.rnd();if(some&&!p.alert&&!p.look&&/^(idle|guard|walk)$/.test(n)){const e=some.pts;p.peek[0]=e[12];p.peek[1]=e[13];p.peek[2]=e[14];p.peekT=.5+1.3*p.rnd()}}}
 far(on){if(on!==this.thin){this.thin=on;this.b.far(on)}}
 reset(){this.pose.reset();this.jolt=this.blow=null;this.shy=0;this.shut=this.sore=0;this.first=true}
 pace(){/* its feet see for themselves how fast it goes */}
 hide(on=true){this.root.visible=!on}
 step(dt){this.update(dt)}
 // it leaps AT him, not into him: the rules put it down where he stands, and there it would stand in his body. Its claws are stopped by his chest, it drops down before him, and comes on only as he makes room. The root is the rules'; only what is seen stays back
 short(dt){const p=this.pose,r=this.root.position,l=p.look,n=p.name;if(n==='leap'&&!this.hug){const y=this.root.rotation.y;this.hug=[Math.sin(y),Math.cos(y),0,0]}const g=this.hug;if(!g)return;if(dt>0&&!/^(thrown|land|held)/.test(n)&&!/^(die|dead)/.test(n)){let need=0;g[3]=/^leap/.test(n)?g[3]+dt:Math.max(g[3],.65);if(l){const x=r.x-l[0],z=r.z-l[2],on=x*g[0]+z*g[1],side=Math.abs(x*g[1]-z*g[0]),D=(.86+.40*cl((g[3]-.25)/.3))*this.k;if(on>-D&&on<.9)need=(D+on)*(1-cl((side-.45)/.35))}g[2]=n==='leap'&&need>g[2]?need:g[2]+(need-g[2])*(1-Math.exp(-dt*(need>g[2]?12:5)));if(!/^leap/.test(n)&&g[2]<.01){this.hug=null;return}}r.x-=g[0]*g[2];r.z-=g[1]*g[2]}
 update(dt){this.short(dt);if(dt>0){if(this.drawn>45&&!this.first&&!/^(sleep|thrown|held|land_.)$/.test(this.pose.name)){const l=this.pose.life;l.act=null;l.force='thaw';l.next=.02+.25*this.pose.rnd()}this.drawn=0}const p=this.pose,r=this.root,q=p.root;q.x=r.position.x;q.y=r.position.y;q.z=r.position.z;q.yaw=r.rotation.y;const still=p.asleep>2;if(this.first){/* put down somewhere: it stands there already when it is first seen */for(let i=0;i<8;i++)p.step(1/30)}p.step(dt);this.eyes(dt);if(still&&this.shut>.97)this.still();else{if(!still)this.bones_();this.quiet=0;this.laid(this.first)}this.first=false;this.tells_(this.at.head,this.bones.Head);this.tells_(this.at.body,this.bones.Spine1);this.beat=++beat;this.minds(dt);
  if(this.cam){const d=this.cam.position.distanceTo(r.position);this.far(d>FAR*this.z-(this.thin?2:0))}}
 tells_(o,b){const e=b.matrixWorld.elements;o[0]=e[12];o[1]=e[13];o[2]=e[14]}
 // awake it blinks as the body does it, each in its own time; not while it stares or strikes. A blow shuts them for a moment, asleep and dead they stay shut
 eyes(dt){const p=this.pose,n=p.name,b=this.b;if(!b.blink)return;this.sees+=dt;const dead=/^land_/.test(n),to=n==='sleep'?ss((p.t+(this.first||this.shut>.9?9:0)-1.3)/.9):dead?ss((p.t+(p.over?9:0)-.25)/.45):n==='thrown'?.35:/^(flinch|reel)$/.test(n)&&p.t<.16||this.sore>0?.9:0;this.sore-=dt;const k=to>this.shut?14:n==='notice'||to>0?16:7;this.shut=this.first?to:this.shut+(to-this.shut)*(1-Math.exp(-dt*k));const w=b.blink(this.sees),stares=/^(notice|call|nip|nip_wind|leap|leap_wind|thrown|land_.)$/.test(n);b.lid=to>.99&&this.shut>.97?1:cl(Math.max(stares?0:w,this.shut))}
 // it holds still in the ice: nothing smears. A dead one that has lain on one spot for some pictures is not laid and bent again (some: until the picture before is the same as this one)
 still(){const p=this.root.position,l=this.lay_??=[NaN,0,0];if(p.x===l[0]&&p.y===l[1]&&p.z===l[2]){if(++this.quiet>8)return}else{l[0]=p.x;l[1]=p.y;l[2]=p.z;this.quiet=0}this.laid(false)}
 // straight into the bones: forty a body, two dozen bodies, and nobody wants the angles three.js would work out from each
 bones_(){const p=this.pose;for(const [b,q] of this.put_){const o=b.quaternion;o._x=q[0];o._y=q[1];o._z=q[2];o._w=q[3]}const h=p.hipsAt,z=this.z;this.bones.Hips.position.set(h[0]*z,h[1]*z,h[2]*z);const s=p.breathes;this.bones.Breath.scale.set(s[0],s[1],s[2]);}
}
