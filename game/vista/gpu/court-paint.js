// Sand and dust on everything in the red canyon court, as the last touch on a finished surface (surface({paint}) in material.js): what the wind has laid on ledges, slabs and wagons, the ripples and tracks in the sand itself, the bands in the rock.
// Named in js/place-court.js. All of it is worked out where the surface lies in the world, so that stone and prop share one dust.
import {Fn,If,attribute,texture,vec2,vec3,float,mix,smoothstep,normalize,dot,length,max,min,abs,sin,exp,select} from 'three/tsl';
import {frame} from './frame.js';
export const SAND=[.576,.311,.133];// what lies on stone and wood, as light the sand gives back (court_drift, measured)
// the fourth colour number. three keeps one node for each name of an attribute, and material.js has asked for three numbers of 'color' already: under a name of its own it brings all four
const buried=()=>{const a=attribute('color','vec4');a.getHash=()=>'color and sand';return a.w};
const col=k=>vec3(SAND[0]*k,SAND[1]*k,SAND[2]*k);
// three sizes of patches, turned against each other, so that no tile of the noise shows
const clumps=(P,n3)=>({a:n3(P.mul(vec3(.21,.13,.21))).g,b:n3(vec3(P.x.mul(.74).add(P.z.mul(.31)),P.y.mul(.6),P.z.mul(.74).sub(P.x.mul(.31))).add(.4)).g,f:n3(vec3(P.x.mul(1.31).sub(P.z.mul(1.77)),P.y.mul(1.3),P.z.mul(1.31).add(P.x.mul(1.77))).add(.7)).g.mul(.6).add(n3(vec3(P.x.mul(3.97).add(P.z.mul(.83)),P.y.mul(2.3),P.z.mul(3.97).sub(P.x.mul(.83)))).r.mul(.4))});
// dust: how much lies on what looks up. mask: the artist's fourth colour number says where the sand has buried it. floor: the slabs, on which it drifts
// worn: slabs that thousands of feet, oil and fire have darkened: brown and plum in broad patches, pale only where the edge of a stone has been rubbed bare. Without it paving in full sun is one even sheet
export const sanded=({dust=.5,mask=false,floor=false,worn=0}={})=>({al,ro,me,ao,N,P,G,s,n3,sat})=>{
 const low=dot(al,vec3(.2126,.7152,.0722)).toVar(),{a,b,f}=clumps(P,n3);
 if(worn){const w=n3(vec3(P.x.mul(.115).add(P.z.mul(.05)),.31,P.z.mul(.115).sub(P.x.mul(.05)))).r,u2=n3(vec3(P.x.mul(.29).sub(P.z.mul(.13)),.73,P.z.mul(.29).add(P.x.mul(.13)))).r,t=smoothstep(.37,.60,w.mul(.50).add(u2.mul(.38)).add(b.mul(.12))).toVar(),r=low.div(.17).clamp(.35,1.9).toVar();al.mulAssign(mix(vec3(.43,.355,.36),vec3(.93,.865,.80),t.mul(.86).add(smoothstep(.9,1.8,r).mul(.22)).clamp(0,1)).mul(r.pow(.22)).sub(1).mul(worn).add(1));low.assign(dot(al,vec3(.2126,.7152,.0722)))}
 const up=smoothstep(.45,.96,N.y.mul(.55).add(G.y.mul(.45)));
 let k=up.mul(smoothstep(.34,.66,a.mul(.5).add(b.mul(.3)).add(f.mul(.2)).add(float(.22).sub(low).mul(.5)))).mul(dust);
 if(mask){const m=buried();k=max(k,smoothstep(floor?.46:.14,floor?.80:.60,m.add(b.sub(.5).mul(.60)).add(f.sub(.5).mul(.45)).add(float(floor?.20:.25).sub(low).mul(floor?1.1:.4))).mul(up.mul(.75).add(.25)))}
 const q=sat(k).toVar('dustK');al.assign(mix(al,col(1).mul(b.mul(.25).add(f.mul(.18)).add(.80)),q));ro.assign(mix(ro,.92,q));me.mulAssign(q.oneMinus());N.assign(normalize(mix(N,normalize(G.add(vec3(b.sub(.5).mul(.12),0,f.sub(.5).mul(.12)))),q.mul(.72))));ao.assign(mix(ao,1,q.mul(.6)))};
// the sand itself: tracks pressed into it, streams of grains the gusts drive over it
export const dune=()=>({al,ro,N,P,G,Vw,s,n3,sat})=>{const {b,f}=clumps(P,n3);al.mulAssign(b.mul(.16).add(f.mul(.14)).add(.85));ro.assign(max(ro,.80));
 if(s.trail){const at=P.xz.sub(s.trailR.xy).div(s.trailR.zw),tr=q=>texture(s.trail,q.sub(s.trailR.xy).div(s.trailR.zw)).level(0).rg,e=.014;const c=tr(P.xz).toVar();const g=vec2(0).toVar();
  const x1=tr(P.xz.add(vec2(e,0))),x0=tr(P.xz.sub(vec2(e,0))),y1=tr(P.xz.add(vec2(0,e))),y0=tr(P.xz.sub(vec2(0,e)));g.assign(vec2(x1.r.sub(x0.r).sub(x1.g.sub(x0.g).mul(.6)),y1.r.sub(y0.r).sub(y1.g.sub(y0.g).mul(.6))).mul(s.trailD).div(2*e));N.assign(normalize(N.add(vec3(g.x,0,g.y))));al.mulAssign(c.r.mul(-.16).add(1))}};
// the canyon: beds of redder and paler stone that run round it, streaks of desert varnish, so that the eye finds no pattern in it
export const rock=()=>({al,ro,N,P,G,n3,sat})=>{const w=n3(P.mul(.021)).rg,v=n3(P.mul(vec3(.055,.04,.055)).add(.3)).g,y=P.y.add(w.r.sub(.5).mul(9)).add(P.x.mul(.05)),bed=n3(vec3(y.mul(.075),.37,.61)).g.mul(.65).add(n3(vec3(y.mul(.29),.11,.23)).r.mul(.35)),run=n3(vec3(P.x.mul(.32),P.y.mul(.018),P.z.mul(.32))).g;
 const lum=dot(al,vec3(.2126,.7152,.0722)),k=smoothstep(.30,.70,bed);al.assign(mix(al.mul(vec3(.80,.66,.62)),al.mul(vec3(1.16,1.10,1.02)).add(vec3(.012,.004,.0)),k));al.mulAssign(smoothstep(.28,.62,v.mul(.6).add(run.mul(.4))).mul(.42).add(.68));};
// torn cloth: sun-bleached where it looks up, thin enough for the sun
export const rag=()=>({al,ro,N,G,P,n3})=>{const l=dot(al,vec3(.2126,.7152,.0722));al.assign(mix(al,mix(vec3(l),al,.72).mul(1.12),smoothstep(.2,.9,abs(G.y))));ro.assign(max(ro,.86))};
