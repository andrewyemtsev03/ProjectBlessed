// THE BLOWS of a creature in a roaming place, as they stand in a move table (design/shore/DINOSAURS.md): numbers only, no three.js.
//   times:[wind,lock,strike,rest]   the tell, how much of its end he no longer turns in, the blow, and how long he is open after it
//   shape 'sector' (inner,reach,arc, turned: round which way, Math.PI is behind him)   'spot' (r: where the hero stood at the lock; he is there at the end of the strike, `high` over the ground on the way, and slides on `slides`)   'lane' (length, half, nose: how far his nose is ahead of him; he runs along it for the whole strike)
// The older way of writing (hit, len, reach, step) goes on as it did.
import {len} from './len.js';
const cl=(x,a=0,b=1)=>Math.max(a,Math.min(b,x));
export const NEAR=.21;/* half of the hero stands in it: that is a hit */
export function attackOf(A){if(!A.times)return{shape:'sector',lands:[].concat(A.hit).at(-1),...A};const [wind,lock,strike,rest]=A.times,shape=A.shape||'sector',lands=shape==='spot'?wind+strike:wind+(A.at??0);return{shape,opens:true,...A,wind,lock,strike,over:A.over??strike,hit:lands,lands,len:wind+strike+rest,arc:A.arc??.35,big:A.push??A.big??.4,step:A.step||0}}
// when it reaches somebody so far off, seconds after it begins
export const landsAt=(A,d)=>A.shape==='lane'&&A.times?A.wind+cl((d-(A.nose??.5))/(A.length-(A.nose??.5)))*A.strike:A.lands;
// between which moments it can meet somebody who runs about meanwhile, seconds after it begins: only a lane is not fixed
export const window_=A=>A.shape==='lane'&&A.times?[A.wind,A.wind+A.strike]:[A.lands,A.lands];
// how far round it may still turn before the lock, radians: so far beside its way he may be when it begins. It turns to him in its tell
export const comes=(A,turn)=>Math.max(A.aim??.6,Math.min(1.9,.7*turn*Math.max(0,A.times?A.wind-A.lock:[].concat(A.hit)[0]-(A.lock??.16))));
// ONE CLOCK for the blows of the whole place, packs and lone beasts (F.turns: roam-lone.js). land: when the last wave meets him, as far as one can tell; late: when the last blow that was begun can still meet him
export class Turns{constructor(now){this.now=now;this.land=this.late=-9}
 // may a blow that can first meet him in `sec` seconds begin?
 fits(sec){return this.now()+sec>=this.late+.8}
 // one is begun that can meet him until in `sec` seconds
 says(sec){this.late=Math.max(this.late,this.now()+sec)}}
// is that point in the game's picture? x,y,z: metres from the point the camera looks at (lift over the hero's feet), V: the view, {pitch,dist,fov}, yaw: the camera's, wide: width by height of the glass, m: so much of the half picture is left free at the edge (below 0: beyond it)
export function pictured(x,y,z,V,yaw=0,wide=16/9,m=0,dist=V.dist){const a=V.pitch*Math.PI/180,s=Math.sin(yaw),c=Math.cos(yaw),X=x*c-z*s,Z=x*s+z*c,v=y-dist*Math.sin(a),w=Z-dist*Math.cos(a),f=-(v*Math.sin(a)+w*Math.cos(a)),t=Math.tan(V.fov*Math.PI/360)*f*(1-m);return f>0&&Math.abs(X)<t*wide&&Math.abs(v*Math.cos(a)-w*Math.sin(a))<t}
// is he in it now? s: the creature {x,z,face}, h: the hero, spot: where the blow goes
export function meets(A,s,h,spot){const dx=h.x-s.x,dz=h.z-s.z,d=len(dx,dz);if(A.shape==='spot')return len(h.x-spot[0],h.z-spot[1])<=A.r+NEAR;const S=Math.sin(s.face),C=Math.cos(s.face);if(A.shape==='lane'){const on=dx*S+dz*C,side=Math.abs(dx*C-dz*S);return side<=A.half+NEAR&&on>-.3&&on<=(A.nose??.5)+NEAR}
 const a=Math.atan2(dx,dz)-s.face-(A.turned||0);return d<=A.reach+NEAR&&d>=(A.inner||0)-NEAR&&Math.abs(Math.atan2(Math.sin(a),Math.cos(a)))<=(A.arc??.75)}
