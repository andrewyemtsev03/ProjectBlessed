// THE BLOWS of a creature in a roaming place, as they stand in a move table (design/shore/DINOSAURS.md): numbers only, no three.js.
//   times:[wind,lock,strike,rest]   the tell, how much of its end he no longer turns in, the blow, and how long he is open after it
//   shape 'sector' (inner,reach,arc, turned: round which way, Math.PI is behind him)   'spot' (r: where the hero stood at the lock; he is there at the end of the strike, `high` over the ground on the way, and slides on `slides`)   'lane' (length, half, nose: how far his nose is ahead of him; he runs along it for the whole strike)
// The older way of writing (hit, len, reach, step) goes on as it did.
const cl=(x,a=0,b=1)=>Math.max(a,Math.min(b,x));
export const NEAR=.21;/* half of the hero stands in it: that is a hit */
export function attackOf(A){if(!A.times)return{shape:'sector',lands:[].concat(A.hit).at(-1),...A};const [wind,lock,strike,rest]=A.times,shape=A.shape||'sector',lands=shape==='spot'?wind+strike:wind+(A.at??0);return{shape,opens:true,...A,wind,lock,strike,over:A.over??strike,hit:lands,lands,len:wind+strike+rest,arc:A.arc??.35,big:A.push??A.big??.4,step:A.step||0}}
// when it reaches somebody so far off, seconds after it begins
export const landsAt=(A,d)=>A.shape==='lane'&&A.times?A.wind+cl((d-(A.nose??.5))/(A.length-(A.nose??.5)))*A.strike:A.lands;
// is he in it now? s: the creature {x,z,face}, h: the hero, spot: where the blow goes
export function meets(A,s,h,spot){const dx=h.x-s.x,dz=h.z-s.z,d=Math.hypot(dx,dz);if(A.shape==='spot')return Math.hypot(h.x-spot[0],h.z-spot[1])<=A.r+NEAR;const S=Math.sin(s.face),C=Math.cos(s.face);if(A.shape==='lane'){const on=dx*S+dz*C,side=Math.abs(dx*C-dz*S);return side<=A.half+NEAR&&on>-.3&&on<=(A.nose??.5)+NEAR}
 const a=Math.atan2(dx,dz)-s.face-(A.turned||0);return d<=A.reach+NEAR&&d>=(A.inner||0)-NEAR&&Math.abs(Math.atan2(Math.sin(a),Math.cos(a)))<=(A.arc??.75)}
