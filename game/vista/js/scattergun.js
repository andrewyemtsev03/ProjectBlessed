// A gun's shot: one fan, all at once, at the moment `hit` of its move. Numbers in, blows out: what is seen and heard of it is scattergun-fx.js, what a Chaos weapon asks for it chaos-weapon.js.
import {CHAOS,chaotic,affords,harm} from './chaos-weapon.js';
const cl=(x,a,b)=>Math.max(a,Math.min(b,x)),EYE=1.25,STEP=.1;
// Does the shot reach that body, or does something stand between? Straight lines from his chest to the middle and to either side of it, low and high: one free line is enough. Open air stops nothing, neither does what is lower than the line; what one cannot walk through is as high as it is seen from above
export function sees(arena,p,g){const dx=g.x-p.x,dz=g.z-p.z,d=Math.hypot(dx,dz);if(d-g.r<.3)return true;const nx=-dz/d,nz=dx/d,y0=p.y+EYE,lo=g.y+Math.min(.35,g.h*.5),hi=g.y+g.h*.85;
 for(const side of [0,.65,-.65])for(const at of [cl(y0,lo,hi),hi]){const x1=g.x+nx*g.r*side,z1=g.z+nz*g.r*side,l=Math.hypot(x1-p.x,z1-p.z),end=l-g.r*Math.sqrt(1-side*side)-.05;let free=true;
  for(let s=.3;s<end&&free;s+=STEP){const k=s/l,x=p.x+(x1-p.x)*k,z=p.z+(z1-p.z)*k,y=y0+(at-y0)*k,ground=arena.y(x,z);if(ground!==null&&ground>y||(ground===null||!arena.on(x,z))&&arena.top(x,z)>y)free=false}
  if(free)return true}
 return false}
// whom it meets, with how much of its harm. Distance is to the surface of the body. The serpent is one creature with three places to strike it: the nearest one that is not covered takes the shot
export function fan(w,p,face,targets,arena,whole=null){const {range,full,edge,halfDegrees}=w.scatter,hits=new Map(),fx=Math.sin(face),fz=Math.cos(face);
 for(const g of targets){const x=g.x-p.x,z=g.z-p.z,d=Math.hypot(x,z),near=Math.max(0,d-g.r);if(near>range||g.y>p.y+1.8||g.y+g.h<p.y-.6)continue;const forward=x*fx+z*fz;if(forward<0||forward<d*Math.cos(halfDegrees*Math.PI/180+Math.asin(Math.min(1,g.r/(d||1)))))continue;if(!sees(arena,p,g))continue;
  const key=whole&&['body','ice','fire'].includes(g.id)?whole:g.id;if(!hits.has(key)||near<hits.get(key).near)hits.set(key,{g,near,scale:1-(1-edge)*Math.max(0,near-full)/(range-full)})}
 return[...hits.values()]}
export function discharge(A){const {F,hands:H}=A,s=F.sw,p=F.pos,face=F.turn,gun=s.gun;if(s.fired||H.now!==s||H[s.hand].thing!==gun||gun.readyAt>H.clock)return;const w=H.arms(s.hand);
 /* he may have bled between the click and the shot: then nothing happens at all, and it stays loaded */if(!affords(w,F.hp))return;
 s.fired=true;gun.readyAt=H.clock+w.cooldown;gun.loading=true;
 /* once a shot, whoever it meets or nobody. It cannot kill him: affords */if(chaotic(w)){F.hp-=CHAOS.hpCost;F.note('chaos',{cost:CHAOS.hpCost,hp:F.hp})}
 const hits=fan(w,p,face,A.targets(),F.arena,F.him.whole?F.him:null);/* the word that it went off, and only then: which hand, where the bore ends and where he grips it in the world, which way, half the fan (radians), how far */const q=A.gun?.mouth(s.hand);A.tell('chaosBlast',{hand:s.hand,muzzle:q?.p.toArray()??null,grip:q?.grip.toArray()??null,face,half:w.scatter.halfDegrees*Math.PI/180,range:w.scatter.range,strike:s,hits});
 let one=null;for(const {g,scale} of hits){const b=H.blast({do:'cone',alone:true/* it takes whom the fan meets and nobody beside them (fight-dead.js): cover is cover, and each has the force of his own blow */,damage:harm(w,s.damage).map(v=>v*scale),weight:s.weight,stop:s.stop},p,face,g,s);/* the way of the shot is from him to whoever it meets, always forward (blast). b.goes, the way of a blade, is left out: no moving barrel steers whom it throws (hit-force.js) *//* what strikes the Bellwraith also pushes him: a shot does not */if(g.id==='enemy'&&F.f?.kx!==undefined)b.way=[0,0];s.struck.add(g.id);/* one strike for all of them: heard once (weapons-fight.js: land) */b.strike=one??=b.strike;A.land(b)}}
// metres from him, that way, until something stands in the way of the shot: for the fire and the dust of it
export function free(arena,p,face,most){const x=Math.sin(face),z=Math.cos(face),y=p.y+1;for(let s=.4;s<most;s+=.2){const X=p.x+x*s,Z=p.z+z*s,g=arena.y(X,Z);if(g!==null&&g>y||(g===null||!arena.on(X,Z))&&arena.top(X,Z)>y)return s}return most}
