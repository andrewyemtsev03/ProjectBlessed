// The last touch on the two surfaces of the sundial (js/place-sundial.js), as `paint` of js/material.js's surface(): the sand with its ripples and tracks, and the shadow the carving of the pavement throws on itself.
// Over both run the same thin snakes of sand with the wind, so that they cross from the dunes to the stone without a seam.
import {texture,uniform,renderGroup,vec2,vec3,float,mix,smoothstep,normalize,dot,length,max,min,abs,sin,cos,exp,dFdx,dFdy} from 'three/tsl';
import {frame} from './frame.js';
const u=(r,t)=>uniform(r.value,t).setGroup(renderGroup).onRenderUpdate(()=>r.value);let S=null;const own=()=>S??={sun:u(frame.uMoonDir,'vec3'),blow:u(frame.uSand,'vec4')};
const SAND=vec3(.53,.280,.100);
/* long thin streams of sand close over the ground: two noises stretched along the wind and carried by it, there only where a gust runs. How much of it lies between the eye and the ground */
const snakes=(P,s,nz)=>{const w=s.wd.xy,a=dot(P.xz,w),b=dot(P.xz,vec2(w.y.negate(),w.x)),o=s.wo.x.mul(1.25),bend=nz(vec2(a.mul(.021).sub(o.mul(.012)),b.mul(.021))).r.sub(.5).mul(5).toVar(),q=vec2(a.sub(o),b.add(bend)).toVar(),n=nz(q.mul(vec2(.0105,.135))).r.mul(.62).add(nz(q.mul(vec2(.027,.41)).add(.37)).g.mul(.38)),rush=smoothstep(.40,.66,nz(vec2(a.sub(o.mul(.8)).mul(.0085),b.mul(.0125))).b);return smoothstep(.585,.76,n).mul(rush).mul(own().blow.x).clamp(0,1)};
// THE SAND. Ripples a hand apart across the wind that bend, run together and fade out in patches; under them broad ones of a stride. They are gone before they are finer than the picture
export const sand=()=>({al,ro,N,P,G,s,nz,n3,dist})=>{const w=s.wd.xy,px=max(length(dFdx(P)),length(dFdy(P))).toVar(),a=dot(P.xz,w).toVar(),b=dot(P.xz,vec2(w.y.negate(),w.x)).toVar(),w1=nz(P.xz.mul(.031)).rg.toVar(),w2=nz(P.zx.mul(.13).add(.2)).r.toVar(),big=nz(P.xz.mul(.011).add(.4)).b.toVar();
 const wave=(L,warp,k)=>{const f=a.mul(6.2832/L).add(w1.r.sub(.5).mul(warp)).add(w2.sub(.5).mul(warp*.22)).add(b.mul(.5)),see=smoothstep(L*.34,L*.10,px);/* a long back and a steep front */return[cos(f.add(sin(f).mul(.45))).mul(k).mul(see),sin(f).mul(see)]};
 const lee=smoothstep(.62,.93,G.y),patch=smoothstep(.38,.62,w1.g.mul(.6).add(big.mul(.5))).mul(.85).add(.15).mul(lee),[r1,h1]=wave(.15,34,.155),[r2,h2]=wave(1.9,8,.07),g=vec2(0).toVar();g.assign(w.mul(r1.mul(patch).add(r2.mul(big.add(.35)))));
 const near=smoothstep(26,7,dist),gr=nz(P.xz.mul(1.9)).rg.sub(.5).add(nz(P.zx.mul(5.3)).gb.sub(.5).mul(.7)).mul(near).mul(.16);
 if(s.trail){const tr=q=>texture(s.trail,q.sub(s.trailR.xy).div(s.trailR.zw)).level(0).rg,e=.016,lvl=q=>{const t=tr(q);return t.r.sub(t.g.mul(.6))},inn=smoothstep(27,26,abs(P.x)).mul(smoothstep(32,31,abs(P.z.sub(5))));const c=tr(P.xz).r.mul(inn).toVar();
  g.mulAssign(c.oneMinus());N.assign(normalize(G.sub(vec3(g.x.add(gr.x),0,g.y.add(gr.y)))));N.assign(normalize(N.add(vec3(lvl(P.xz.add(vec2(e,0))).sub(lvl(P.xz.sub(vec2(e,0)))),0,lvl(P.xz.add(vec2(0,e))).sub(lvl(P.xz.sub(vec2(0,e))))).mul(s.trailD.div(2*e)).mul(inn))));al.mulAssign(c.mul(-.16).add(1))}
 else N.assign(normalize(G.sub(vec3(g.x.add(gr.x),0,g.y.add(gr.y)))));
 /* darker heavy grains gather in the troughs; broad paler and redder sheets */al.mulAssign(h1.mul(patch).mul(.06).add(h2.mul(.05)).add(1));al.mulAssign(mix(vec3(.80,.72,.62),vec3(1.12,1.10,1.06),smoothstep(.28,.70,w1.r.mul(.45).add(big.mul(.55)))));al.mulAssign(nz(P.xz.mul(3.1)).r.sub(.5).mul(near).mul(.22).add(1));
 const k=snakes(P,s,nz).mul(.34).toVar();al.assign(mix(al,SAND.mul(1.22),k));N.assign(normalize(mix(N,G,k)));ro.assign(.94)};
// THE PAVEMENT. arm.b says how high the stone stands: a few steps from there toward the sun tell whether the carving beside it is in the way
export const floor=(arm,size)=>({al,ro,ao,N,P,G,uv,gx,gy,s,nz,dist})=>{const o=own(),L=o.sun,H=q=>texture(arm,q).grad(gx,gy).b.mul(.08),h0=H(uv).toVar(),d=vec2(L.x,L.z.negate()).div(max(L.y,.12)).div(size).toVar(),lit=float(1).toVar(),j=float(.5);
 for(let i=1;i<=6;i++){const t=.0065*i*(1+i*.12);lit.assign(min(lit,smoothstep(.0065,-.0015,H(uv.add(d.mul(t))).sub(h0.add(t)))))}
 /* it takes the sun away, not the sky: nearly all the light here is the sun's */lit.assign(mix(float(1),lit,smoothstep(.02,.10,L.y)));al.mulAssign(mix(vec3(.30,.33,.40),vec3(1),lit));
 /* oil and feet have darkened it in broad patches, and rubbed the high edges pale */const w=nz(P.xz.mul(.047)).r.mul(.6).add(nz(P.zx.mul(.13).add(.3)).g.mul(.4));al.mulAssign(mix(vec3(.80,.78,.80),vec3(1.10,1.06,1.0),smoothstep(.36,.64,w)));
 const k=snakes(P,s,nz).mul(.52).toVar();al.assign(mix(al,SAND.mul(1.15),k));N.assign(normalize(mix(N,G,k.mul(.7))));ro.assign(mix(ro,.94,k))};
