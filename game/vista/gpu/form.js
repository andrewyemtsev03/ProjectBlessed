// Form for the great dark things: what stood there as a flat black shape (the Giant's Bone's blade and torch, the Hanged Man's arms, the Broken Wheel). Three reasons made them so, and never a missing normal or a shadow drawn as the body:
// Iron that is all metal has no colour of its own: it shows only what it mirrors, and a blade as long as a cart mirrors one dark patch of ground from end to end. Charred wood and mud are painted at two parts in a hundred: no sun makes form of that.
// And whatever stands over lit ground is lit by that ground as well: the shaded side of a thing this large, the one that is seen when the sun stands behind it, had nothing of it; nor had the side away from the lamps by night.
//   paint: form({..})    a function that goes over the finished surface (material.js: paint)        shade({edge,fill,bounce,grain})    only the light of it, for a surface that has its colours already
//   metal   how much of its being metal is left: the rest scatters the light of the place as any worn thing does      rough   how rough it is, half way to this
//   lift    1 as painted, less: the dark of it comes up and its light stays (a power)      pale   then so many times as light      grey   how far its colour goes
//   mottle  how uneven it is in patches as large as a giant's hand      cav   how dark its hollows stay
//   bounce  what the lit ground throws back at it, of the place's own sun or moon      edge, fill   along its outline and over all of it, most from above: the little that every night has, weighed by the exposure, so that in the sun it is nothing
import {uniform,vec3,float,smoothstep,dot,abs,mix,max,pow,normalize} from 'three/tsl';import {frame} from './frame.js';
let U=null;const own=()=>U??={dir:uniform(frame.uMoonDir.value,'vec3').onRenderUpdate(()=>frame.uMoonDir.value),sun:uniform(frame.uMoonCol.value,'vec3').onRenderUpdate(()=>frame.uMoonCol.value),expo:uniform(1).onRenderUpdate(()=>1/Math.max(.05,frame.uExpo.value))};
export const shade=({edge=.03,fill=.10,bounce=.09,grain=3.4}={})=>({al,me,ao,em,N,Vw,PN,n3})=>{const s=own(),b=n3(PN.mul(grain).add(.4)).r,f=smoothstep(.40,.95,abs(dot(N,Vw)).oneMinus()),up=N.y.mul(.5).add(.5);
 /* from below and from the far side of the sun: so its faces differ in the shade too */const away=dot(N,normalize(vec3(s.dir.x.negate(),-.55,s.dir.z.negate()))).mul(.5).add(.5).toVar();
 em.addAssign(al.mul(float(1).sub(float(me).mul(.6))).mul(s.sun).mul(vec3(1,.88,.74)).mul(away.mul(away).mul(.75).add(.17)).mul(mix(float(.25),float(1),ao)).mul(bounce));
 em.addAssign(vec3(.86,.95,1.08).mul(f.mul(f).mul(b.add(.45)).mul(edge).mul(up.add(.25))).add(al.mul(up).mul(fill)).mul(s.expo))};
export const form=({metal=1,lift=1,pale=1,grey=0,rough=null,mottle=.35,cav=.5,...light}={})=>{const lies=shade(light);return o=>{const {al,ro,me,ao,PN,n3}=o,c=max(al,vec3(.002)).toVar(),l=dot(c,vec3(.3,.5,.2)).toVar();
 c.assign(mix(c,vec3(l,l.mul(.985),l.mul(.96)),grey));if(lift!==1)c.mulAssign(pow(l,lift-1));
 const a=n3(PN.mul(vec3(.9,.45,.9))).rg.toVar(),b=n3(PN.mul(vec3(3.4,1.9,3.4)).add(.4)).r;c.mulAssign(a.r.mul(.65).add(b.mul(.35)).sub(.5).mul(2*mottle).add(1));c.mulAssign(mix(float(1-cav),float(1),smoothstep(.15,.80,ao)));al.assign(c.mul(pale).min(.62));
 me.mulAssign(metal);if(rough!==null)ro.assign(mix(ro,a.g.sub(.5).mul(.3).add(rough),.5));lies(o)}};
// what he carries himself and is painted nearly black, by the name of its material (material.js: fromGLTF): by day it was a hole in the picture
export const WARES={thorn_iron:form({metal:.5,lift:.74,pale:1.25,grey:.2,rough:.46,mottle:.45,cav:.55,edge:.05,fill:.10,bounce:.12}),thorn_hide:form({metal:0,lift:.74,pale:1.25,rough:.66,mottle:.4,cav:.55,edge:.03,fill:.10,bounce:.12}),widow_iron:form({metal:.6,lift:.95,pale:.85,grey:.1,rough:.40,mottle:.75,cav:.75,edge:.05,fill:.07,bounce:.09})};
