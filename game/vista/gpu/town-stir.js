// WHAT STIRS in the town with nobody in it (js/place-town.js, js/town-life.js). One wind for all of it: the gusts are those of gpu/material.js, which every cloth, lantern and net asks for its own place, so one sees a gust go along a street.
//  surface({..., sway:CLOTH}) and an attribute aSway on its corners (Heap.loose, gpu/town-shapes.js): how many metres of cloth or rope there are between this corner and what holds it. Nought does not move. Over the drop the makers give more.
//  at({at: the corner in the world, t: seconds, n: the way it looks, wind: [x,z], gust: 0..1}) => how far it goes, for each metre. bend: what that does to the way it looks
import {vec2,vec3,float,sin,cos,dot,smoothstep,mix,exp,max,normalize} from 'three/tsl';
const K=vec3(1.9,3.1,1.4),wave=({at,t})=>t.mul(5.3).add(dot(at,K)),high=g=>g.mul(.050).add(.010);
// hung cloth: a gust leans it over, it swings back, and waves run down it. It takes the wind by the side it turns to it
export const CLOTH={at:q=>{const {at,t,n,wind,gust:g}=q,h=dot(at,vec3(.31,0,.23)),lean=g.mul(.20).add(.02).add(g.mul(.09).add(.030).mul(sin(t.mul(1.9).add(h)))).toVar(),w=vec3(wind.x,0,wind.y),f=dot(w,n),p=n.mul(f).mul(.8).add(w.mul(.2)).mul(lean);return p.add(n.mul(high(g).mul(sin(wave(q))))).add(vec3(0,lean.mul(lean).mul(-.45),0))},
 bend:q=>K.mul(high(q.gust).mul(cos(wave(q))).mul(-1))};
// what hangs by a chain or a rope, and is stiff: lanterns, signs, a basket over the drop. All its corners go together
export const HUNG={at:({at,t,wind,gust:g})=>{const h=dot(at,vec3(.13,0,.11)),a=g.mul(.075).add(g.mul(.075).add(.022).mul(sin(t.mul(2.5).add(h)))),b=g.mul(.045).add(.018).mul(sin(t.mul(2.05).add(h.mul(1.7)).add(1))),w=vec3(wind.x.mul(a).sub(wind.y.mul(b)),0,wind.y.mul(a).add(wind.x.mul(b)));return w}};
/* THE CHAINS OF THE LIFT are still, but every EVERY seconds something below takes up the load: a jerk goes up them and dies away in three or four seconds. All three feel it, one a moment after the other. Who gives it a sound counts from the same clock (frame.js, uTime) */
export const EVERY=41;
export const TAUT={at:({at,t})=>{const u=t.div(EVERY).add(.62).fract().mul(EVERY).sub(at.x.mul(.008)).sub(at.y.mul(.006)).toVar(),k=smoothstep(0,.10,u).mul(exp(max(u,0).mul(-.95))).mul(.085).toVar(),s=sin(u.mul(19).sub(at.y.mul(.42)));return vec3(s.mul(k),sin(u.mul(13)).mul(k).mul(.35),cos(u.mul(15).sub(at.y.mul(.35))).mul(k).mul(.8))}};
/* the water in the gutters of the square (gpu/town-bridge.js) and in the five runnels that take it to the rim. uv: along, and across in metres (0 to .36) */
export const running=()=>({al,ro,em,N,G,uv,nz,s})=>{const t=s.time,v=uv.y,bed=smoothstep(.045,.085,v).mul(smoothstep(.315,.275,v)).toVar('bed'),w=nz(vec2(uv.x.mul(.02),.4)).r.sub(.5).mul(.05),c=v.add(w),a=nz(vec2(uv.x.mul(.21).sub(t.mul(.15)),c.mul(1.7))).r.mul(.55).add(nz(vec2(uv.x.mul(.53).sub(t.mul(.46)),c.mul(3.7).add(.3))).g.mul(.45)).toVar('flow'),foam=smoothstep(.56,.72,a).toVar('foam');
 al.mulAssign(mix(float(1),.55,smoothstep(.0,.05,v).mul(smoothstep(.36,.31,v))));al.assign(mix(al,mix(vec3(.010,.016,.018),vec3(.20,.235,.245),foam),bed));em.addAssign(mix(vec3(.012,.016,.020),vec3(.060,.072,.086),smoothstep(.38,.66,a)).mul(bed));ro.assign(mix(ro,mix(float(.07),.42,foam),bed));N.assign(normalize(mix(N,G.add(vec3(a.sub(.5).mul(1.1),0,a.sub(.45).mul(-.9))),bed)))};
/* embers under a pot, by their uv: how hot, 0 to 1, in v; u tells the place. They glow up where the air goes over them */
export const embers=()=>({al,ro,em,uv,nz,n3,P,s})=>{const a=nz(uv.mul(1.3)).r.mul(.6).add(nz(uv.mul(3.9)).g.mul(.4)),b=nz(vec2(uv.x.mul(.21),s.time.mul(.043))).g,hot=smoothstep(.45,.62,a.add(b.sub(.5).mul(.34))).mul(smoothstep(.05,.7,uv.y));al.assign(mix(vec3(.016,.014,.013),vec3(.22,.21,.20),smoothstep(.55,.72,a)).mul(hot.oneMinus()));em.addAssign(mix(vec3(.9,.06,.004),vec3(1,.34,.06),hot).mul(hot.mul(6)));ro.assign(.95)};
/* THE FORGE breathes: the falls lift the bellows (gpu/town-works.js), every BREATH seconds. breath: how far they are open, 0..1; quick up, slowly down, and as long as they go down the coals are blown white */
export const BREATH=5.6,breath=t=>{const u=((t/BREATH)%1+1)%1,s=v=>v*v*(3-2*v);return u<.3?s(u/.3):1-s((u-.3)/.7)};
export const blown=paint=>h=>{paint(h);const u=h.s.time.div(BREATH).fract();h.em.mulAssign(smoothstep(.34,.55,u).mul(smoothstep(1,.80,u)).mul(.95).add(.62))};
// stone round a forge: dry, black where the smoke goes and where the coals are raked, and nothing green on it
export const sooted=(x,z)=>({al,ro,P,G,n3})=>{const a=n3(P.mul(.37)).r,b=n3(P.mul(1.9)).g,d=P.xz.sub(vec2(x,z)).length().add(a.sub(.5).mul(3.2)),k=smoothstep(5.2,1.2,d).mul(b.mul(.5).add(.62));al.mulAssign(a.mul(.30).add(.80));al.assign(mix(al,vec3(.017,.015,.014),k.mul(smoothstep(-.2,.9,G.y).mul(.25).add(.60))));ro.assign(mix(ro,.95,k))};
/* a gull: u tells what it is, 0 white, 1 slate of the back and wings, 2 the black tips, 3 beak and legs */
export const gull=()=>({al,ro,uv,nz,PN})=>{const u=uv.x,f=nz(uv.mul(vec2(.37,4.1))).r.mul(.45).add(.78);al.assign(mix(mix(mix(vec3(.66,.67,.66),vec3(.20,.225,.25),smoothstep(.35,.65,u)),vec3(.018,.018,.020),smoothstep(1.4,1.6,u)),vec3(.52,.25,.045),smoothstep(2.4,2.6,u)).mul(f));ro.assign(.85)};
/* wood, clay and bread that turn or are carried about: their grain goes with them */
export const own=paint=>h=>paint({...h,P:h.PN});
// the crust of a loaf: dark where it rose, pale flour in the cuts
export const crust=()=>({al,ro,P,N,n3})=>{const a=n3(P.mul(3.1)).r,b=n3(P.mul(11)).g;al.assign(mix(mix(vec3(.115,.046,.014),vec3(.30,.155,.055),a),vec3(.50,.42,.30),smoothstep(.60,.78,b).mul(smoothstep(.2,.9,N.y)).mul(.6)));ro.assign(.8)};
// sacking, rope and net: hemp, coarse, darker where hands and wet stone have been
export const hemp=()=>({al,ro,P,uv,nz,n3})=>{const a=n3(P.mul(1.3)).r,w=nz(uv.mul(vec2(9.1,1.3))).g.mul(.5).add(nz(uv.mul(vec2(1.3,9.1)).add(.4)).r.mul(.5)),d=smoothstep(.48,.70,n3(P.mul(3.3).add(.2)).g);al.assign(mix(vec3(.150,.105,.062),vec3(.265,.200,.125),a).mul(w.mul(.7).add(.62)).mul(d.mul(-.38).add(1)));ro.assign(.95)};
// threshed grain in a heap
export const corn=()=>({al,ro,P,n3})=>{const a=n3(P.mul(vec3(7.3,5.1,6.7))).r.mul(.5).add(n3(P.zxy.mul(vec3(12.7,9.3,11.9)).add(.3)).g.mul(.5)),b=n3(P.mul(.9)).g;al.assign(mix(vec3(.17,.095,.028),vec3(.42,.28,.105),smoothstep(.3,.7,a)).mul(b.mul(.5).add(.72)));ro.assign(.85)};
