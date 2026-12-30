// The gold of the shrine's chest, over its painted surface (material.js: paint). Bare metal has nothing to mirror at night and goes black or flat from up there; here it mirrors what really stands round it: the lanterns on the snow, low and all round, and one flame that wavers, so that a highlight wanders slowly over hammered bands, rivets and angels.
//   lid     the powder on it is thinner, and the three straps are gilded: a wide band of gold to both sides, the hide only a line between
//   heap    coins lit from the lamp above them, each at its own moment full in the light
// heat: how strongly the lamp in the chest burns, 0 shut .. 1 as it stays .. more in the burst (shrine-chest-show.js)
import {uniform,vec2,vec3,float,mix,smoothstep,select,abs,fract,floor,dot,sin,cos,max,min,normalize,step,Discard} from 'three/tsl';
const sat=x=>float(x).clamp(0,1),GOLD=vec3(1,.62,.13);
export const heat=uniform(0);
const hash=q=>fract(sin(dot(q,vec3(12.9898,78.233,37.719))).mul(43758.5453));
const mirror=({al,ro,me,ao,N,em,Vw,P,s},k=1)=>{const g=smoothstep(.40,.68,me).toVar(),t=s.time,a=t.mul(.42).add(sin(t.mul(.23)).mul(.9)).toVar();
 const H=v=>normalize(normalize(v).add(Vw)),low=sat(dot(N,H(vec3(-.8,.55,.35)))).pow(9).add(sat(dot(N,H(vec3(.75,.6,.1)))).pow(9)).add(sat(dot(N,H(vec3(0,.35,1)))).pow(7).mul(.8)).toVar(),
  way=sat(dot(N,H(vec3(sin(a).mul(1.5),1,cos(a.mul(.7)).mul(.9).add(.3))))).toVar(),run=way.pow(26).mul(.55).add(way.pow(150).mul(4.5)).toVar();
 al.assign(mix(al,al.mul(vec3(1.08,.94,.40)),g));ro.assign(mix(ro,min(ro,.34),g));em.addAssign(al.mul(GOLD).mul(g).mul(ao).mul(low.mul(.95).add(.26).add(run)).mul(k))};
export const PAINT={
 // the wind has taken most of what lay on the lid: patches are left, along the ridge
 crust:({PN,n3})=>{Discard(n3(PN.mul(vec3(1.9,1.1,2.6)).add(.37)).r.mul(.75).add(n3(PN.mul(8)).g.mul(.25)).greaterThan(.47))},
 body:q=>mirror(q),
 lid:q=>{const {al,ro,me,c,PN,n3}=q,x=PN.x,f=n3(PN.mul(9)).r.toVar(),e=n3(PN.mul(31)).g.toVar();
  const snow=smoothstep(.98,1.10,c.b.div(max(c.r,.004))).mul(smoothstep(.10,.25,c.b)).toVar(),keep=smoothstep(.66,.74,f.mul(.7).add(e.mul(.3))).toVar();/* under what is blown off there is the oak */const off=snow.mul(keep.oneMinus()).toVar();al.assign(mix(al,vec3(.036,.021,.013).mul(e.mul(1.1).add(.5)),off));
  const d=min(min(abs(x),abs(x.sub(.33))),abs(x.add(.33))).toVar(),strap=smoothstep(.046,.043,d).mul(smoothstep(.45,.30,me))/* the outside of it: the lining is gold already */.toVar(),gilt=strap.mul(smoothstep(.013,.016,d)).toVar();/* hammered */const h=smoothstep(.30,.70,n3(PN.mul(vec3(23,23,23))).b).toVar();al.assign(mix(al,vec3(.86,.60,.25).mul(h.mul(.45).add(.62)),gilt));me.assign(mix(me,.80,gilt));ro.assign(mix(ro,h.mul(-.12).add(.36),gilt));me.assign(mix(me,0,off.mul(gilt.oneMinus())));mirror(q)},
 heap:q=>{const {al,me,em,ao,P,N,Vw,s}=q;mirror(q,.6);const g=smoothstep(.40,.68,me),cell=floor(P.mul(46)).toVar(),a=hash(cell).toVar(),b=hash(cell.add(7.3)).toVar(),on=sin(s.time.mul(b.mul(1.1).add(.7)).add(a.mul(44))).toVar(),flash=sat(on).pow(16).mul(step(.35,b)).toVar();
  em.addAssign(al.mul(vec3(1,.66,.14)).mul(g).mul(heat).mul(ao.mul(.8).add(.2)).mul(sat(N.y).mul(.55).add(.20)));em.addAssign(vec3(1,.72,.26).mul(flash).mul(g).mul(heat.mul(6.5).add(1)))}};
