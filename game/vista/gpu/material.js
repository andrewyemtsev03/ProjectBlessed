// Surfaces, as node materials (TSL) for three's WebGPU renderer. They fill the G-buffer; the light comes later, in wgsl/light.wgsl.
// Same call as js/material.js: surface(options), so that the shrine, the hero and the chains can be built from the same files in both versions.
// On top of every surface lies the weather: snow that gathers where it can lie, footprints in it, frost, glaze ice, rings of slush and water around whatever is hot.
// New here: water and ice are a second, clear layer over the stone with a shape and smoothness of its own. The stone keeps its relief, the film over it mirrors.
// Left out, because the shrine does not use them: parallax relief, texture mixing, puddle maps, moss, grime, rain.
import * as THREE from 'three';
import {Fn,If,Discard,uniform,attribute,texture,texture3D,textureLoad,storage,instanceIndex,varyingProperty,property,vec2,vec3,vec4,float,int,ivec2,mat3,mat4,frontFacing,dFdx,dFdy,mix,smoothstep,select,screenCoordinate,modelWorldMatrix,renderGroup,outputStruct,sin,cos,exp2,fract,floor,normalize,cross,dot,length,max,min,abs,sqrt} from 'three/tsl';
import {frame,WET,quality} from './frame.js';
export {WET,quality};
const u=(ref,type)=>uniform(ref.value,type).setGroup(renderGroup).onRenderUpdate(()=>ref.value);
let S=null;// nodes every surface shares, made when the first shader is built: by then world.js has filled in the textures
const shared=()=>S??={VP:u(frame.uVP,'mat4'),VPn:u(frame.uVPn,'mat4'),PVPn:u(frame.uPVPn,'mat4'),roofVP:u(frame.uRoofVP,'mat4'),cam:u(frame.uCam,'vec3'),time:u(frame.uTime,'float'),dt:u(frame.uDt,'float'),n:u(frame.uFrame,'float'),wd:u(frame.uWd,'vec4'),wo:u(frame.uWo,'vec4'),
 snow:u(WET.uSnow,'float'),snowV:u(WET.uSnowV,'float'),frost:u(WET.uFrost,'float'),glaze:u(WET.uGlaze,'float'),snowCol:u(WET.uSnowCol,'color'),windD:u(WET.uWindD,'vec2'),trailR:u(WET.uTrailR,'vec4'),trailD:u(WET.uTrailD,'float'),heatO:u(WET.uHeatO,'vec3'),heatS:u(WET.uHeatS,'vec3'),mip:u(quality.mip,'float'),
 first:texture(frame.tFirst.value).onRenderUpdate(function(){this.value=frame.tFirst.value}),near:u(frame.uNear,'float'),far:u(frame.uFar,'float'),noise:frame.tNoise.value,n3:frame.tN3.value,blue:frame.tBlue.value,sn:WET.tSN.value,sp:WET.tSP.value,rock:WET.tRock.value,heat:WET.tHeat.value,roof:WET.tRoof.value,trail:WET.tTrail.value};
const sat=x=>float(x).clamp(0,1),luma=c=>dot(c,vec3(.2126,.7152,.0722)),V=(...a)=>vec3(...a);
const octE=Fn(([n0])=>{const n=n0.div(abs(n0.x).add(abs(n0.y)).add(abs(n0.z))).toVar();return select(n.z.greaterThanEqual(0),n.xy,vec2(1).sub(abs(n.yx)).mul(vec2(select(n.x.greaterThanEqual(0),1,-1),select(n.y.greaterThanEqual(0),1,-1))))});
const gustAt=(p,o)=>{const s=shared(),w=s.wd.xy;return smoothstep(.40,.80,texture(s.noise,vec2(dot(p,w).sub(o).mul(.0125),dot(p,vec2(w.y.negate(),w.x)).mul(.0085).add(o.mul(.0011)))).level(0).r)};
const blue=k=>{const s=shared(),b=textureLoad(s.blue,ivec2(screenCoordinate.xy).add(ivec2(k*23,k*37)).bitAnd(63)).r;return fract(b.add(s.n.add(k*7).mul(.61803399)))};
// a strip of cloth laid along points the processor simulates (Hanging in js/life.js). Two rows of the picture per strip: where the points are, where they were
const ribAt=(tex,p,aR,old)=>{const n=8,row=int(aR.x.add(.5)).mul(2).add(old),q=p.y.clamp(0,1).mul(n),j=min(int(q),n-1).toVar(),f=q.sub(float(j)).toVar(),L=i=>textureLoad(tex,ivec2(i,row)).toVar();
 const a=L(max(j.sub(1),0)),b=L(j),c=L(j.add(1)),d=L(min(j.add(2),n));const c1=c.xyz.sub(a.xyz),c2=a.xyz.mul(2).sub(b.xyz.mul(5)).add(c.xyz.mul(4)).sub(d.xyz),c3=b.xyz.sub(c.xyz).mul(3).add(d.xyz).sub(a.xyz);const o=b.xyz.add(f.mul(.5).mul(c1.add(f.mul(c2.add(f.mul(c3))))));
 const t=normalize(c1.add(f.mul(d.xyz.sub(b.xyz).sub(c.xyz).add(a.xyz)))).toVar(),an=b.w.add(sin(p.y.mul(3.2).add(aR.z)).mul(aR.y)).toVar(),s0=vec3(cos(an),0,sin(an)).toVar(),s=normalize(s0.sub(t.mul(dot(s0,t)))).toVar(),w=cross(t,s).toVar();
 return{at:o.add(s.mul(p.x)).add(t.mul(min(p.y,0))).add(w.mul(p.z)),s,t,w}};

const vP=varyingProperty('vec3','vP'),vN=varyingProperty('vec3','vN'),vCol=varyingProperty('vec3','vCol'),vL=varyingProperty('vec3','vL'),vUv=varyingProperty('vec2','vUv'),vPrev=varyingProperty('vec3','vPrev'),vG=varyingProperty('float','vG'),vE=varyingProperty('float','vE');
const vertex=(o,d,k)=>Fn(()=>{const s=shared(),p=attribute('position','vec3'),n=attribute('normal','vec3');let M=modelWorldMatrix;vCol.assign(d.color?attribute('color','vec3'):vec3(1));vUv.assign(attribute('uv','vec2').mul(k.uvS).add(k.uvO));
 if(d.rib){const aR=attribute('aR','vec3'),r=ribAt(o.ribbon.value,p,aR,0),q=ribAt(o.ribbon.value,p,aR,1);vP.assign(r.at);vPrev.assign(q.at);vN.assign(r.s.mul(n.x).sub(r.t.mul(n.y)).add(r.w.mul(n.z)));vL.assign(p.mul(vec3(1,-1,1)).add(aR.z));}
 else{if(d.inst)M=M.mul(d.inst.element(instanceIndex));M=M.toVar();const w=M.mul(vec4(p,1)).xyz.toVar();
  if(d.sway){const a=attribute('aSway','float'),at=w.toVar(),h=dot(at,vec3(5.1,3.7,4.3)),q=s.wd.xy,sway=(t,o2)=>{const g=gustAt(at.xz,o2).toVar(),w2=q.mul(g.mul(.30).add(.05).add(g.mul(.09).mul(sin(t.mul(7.3).add(h))))).add(vec2(q.y.negate(),q.x).mul(g.mul(.075).add(.012)).mul(sin(t.mul(11.7).add(h.mul(1.7))))).toVar();return vec3(w2.x,length(w2).mul(g).mul(-.35),w2.y)};vPrev.assign(at.add(sway(s.time.sub(s.dt),s.wo.w).mul(a)));w.addAssign(sway(s.time,s.wo.y).mul(a));}
  else if(d.inst&&d.prev)vPrev.assign(modelWorldMatrix.mul(d.prev.element(instanceIndex)).mul(vec4(p,1)).xyz);else if(d.own)vPrev.assign(attribute('aPrev','vec3'));else if(d.dynamic)vPrev.assign(uniform('mat4').onObjectUpdate(({object})=>object.userData.prevM).mul(vec4(p,1)).xyz);else vPrev.assign(w);
  vP.assign(w);const X=M[0].xyz,Y=M[1].xyz,Z=M[2].xyz;vN.assign(X.mul(n.x.div(dot(X,X))).add(Y.mul(n.y.div(dot(Y,Y)))).add(Z.mul(n.z.div(dot(Z,Z)))));
  if(d.own)vL.assign(vec3(vUv,vUv.x.mul(.7)));else if(d.inst&&d.dynamic)vL.assign(p.add(vec3(1.37,.71,2.03).mul(float(instanceIndex))));else vL.assign(d.dynamic?p:w);}
 if(d.glow)vG.assign(attribute('aGlow','float'));if(d.drift)vE.assign(attribute('aEdge','float'));return s.VP.mul(vec4(vP,1))})();

// three wants the struct of outputs at the very end, so the shader leaves them in five variables
const OUT=[0,1,2,3,4].map(i=>Object.assign(property('vec4','gOut'+i),{isDeadCode:()=>false}));// they are read after the function, which three does not see: without this it throws half the shader away
const pixel=(o,d,k)=>outputStruct(Fn(()=>{const s=shared();
 const n3=(p)=>texture3D(s.n3,p).level(0),nR=p=>n3(p).r,nG=p=>n3(p).g,nz=(p)=>texture(s.noise,p).level(0);
 const G=normalize(vN).mul(select(frontFacing,1,-1)).toVar('Gn'),P=vP.toVar('P'),PN=(d.dynamic?vL:vP).toVar('PN'),toC=s.cam.sub(vP).toVar(),dist=length(toC).toVar('dist'),Vw=toC.div(dist).toVar('Vw'),uv=vUv.toVar('uvs'),bias=exp2(s.mip);
 const px=dFdx(vP).toVar(),py=dFdy(vP).toVar(),dx0=dFdx(vUv).toVar(),dy0=dFdy(vUv).toVar(),gx=dx0.mul(bias).toVar(),gy=dy0.mul(bias).toVar();
 const r1=cross(py,G).toVar(),r2=cross(G,px).toVar(),dt0=dot(px,r1).toVar(),det=select(abs(dt0).lessThan(1e-12),float(1e-12),dt0).toVar();
 const gU=r1.mul(dx0.x).add(r2.mul(dy0.x)).div(det).toVar(),gV=r1.mul(dx0.y).add(r2.mul(dy0.y)).div(det).toVar(),T=normalize(gU.add(1e-9)).toVar(),B=normalize(gV.add(1e-9)).toVar();
 const wrld=(t)=>normalize(T.mul(t.x).add(B.mul(t.y)).add(G.mul(t.z))),face=n=>{const c=dot(n,Vw);return normalize(n.add(Vw.mul(max(float(.03).sub(c),0))))};// a normal never looks away from the eye
 const wind3=vec3(s.windD.x.negate(),0,s.windD.y.negate());
 // what the cold and the fire do here
 const fine=sat(float(1.6).sub(dist.mul(.03))).toVar('fine'),mA=nG(PN.mul(.27).add(.3)).toVar('mA'),mB=mix(float(.5),nG(PN.mul(1.55)),fine).toVar('mB');
 const hu=P.sub(s.heatO).mul(s.heatS),ht=texture3D(s.heat,hu).level(0).toVar(),q0=mA.sub(.5).mul(.20).add(mB.sub(.5).mul(.09)).toVar(),pool=ht.g.add(q0).toVar('pool'),onlyDamp=ht.r.greaterThan(ht.g.add(.001)),warm=max(pool,ht.r.add(q0.mul(select(onlyDamp,3.2,1))).sub(select(onlyDamp,smoothstep(.35,.7,mB).mul(.10).mul(sat(float(1).sub(ht.r.mul(1.6)))),0))).toVar('warm');
 const melted=smoothstep(0,.13,warm).toVar('melted'),cold=float(1).sub(smoothstep(-.16,.02,warm)).toVar('cold'),film=o.film??1,damp=(film>0?float(1).sub(cold):float(0)).toVar('damp');
 const snowK=o.drift?1.5:o.snow??1,sK=s.snow.mul(snowK);
 // footprints: pressed into the snow, seen a little from the side
 const prs=float(0).toVar('prs'),pg=vec2(0).toVar('pg');
 if(d.ground&&s.trail){const tr=q=>texture(s.trail,q.sub(s.trailR.xy).div(s.trailR.zw)).level(0).rg,soft=sat(G.y.sub(.5).mul(2.6).add(mA.sub(.5).mul(.9))).mul(min(sK.mul(1.35),1)).mul(melted.oneMinus()).toVar();
  If(soft.greaterThan(.05).and(G.y.greaterThan(.35)),()=>{const D=s.trailD.mul(soft).toVar(),e=.015,c0=tr(P.xz).r,at=P.xz.sub(Vw.xz.div(max(Vw.y,.3)).mul(D.mul(c0))).toVar(),c=tr(at).toVar(),x1=tr(at.add(vec2(e,0))).toVar(),x0=tr(at.sub(vec2(e,0))).toVar(),y1=tr(at.add(vec2(0,e))).toVar(),y0=tr(at.sub(vec2(0,e))).toVar();prs.assign(c.r);pg.assign(vec2(x1.r.sub(x0.r).sub(x1.g.sub(x0.g).mul(.5)),y1.r.sub(y0.r).sub(y1.g.sub(y0.g).mul(.5))).mul(D).div(2*e));});}
 // the bare material
 const smp=(t,m=1)=>texture(t,uv).grad(gx.mul(m),gy.mul(m));
 const c=(o.map?smp(o.map):vec4(1)).toVar('c'),nt=(o.normal?smp(o.normal).xyz.mul(2).sub(1):vec3(0,0,1)).toVar('nt'),pk=o.arm?smp(o.arm).xyz:o.pack?smp(o.pack).xyz:null,p=(pk||vec3(1,1,.5)).toVar('p');
 if(o.cut)Discard(c.a.lessThan(o.cut));
 // the artists' stones bring no height: broad patches of tone stand in for it
 const h=(o.arm?sat((o.map?smp(o.map,3).g:float(.2)).sub(.2).mul(.5).add(.45).add(mB.sub(.5).mul(.3))):o.pack?p.b:mB.sub(.5).mul(.5).add(.5)).toVar('h');
 const al=c.rgb.mul(k.tint).mul(vCol).toVar('al'),ao=mix(float(1),p.r,o.ao??1).toVar('ao'),ro=p.g.mul(k.rough).toVar('ro'),me=k.metal.mul(o.arm?p.b:1).toVar('me');al.assign(mix(vec3(luma(al)),al,k.sat));
 nt.xy.mulAssign(k.ns);if(o.detail?.map)nt.xy.addAssign(texture(o.detail.map,uv.mul(o.detail.scale||1)).grad(gx.mul(o.detail.scale||1),gy.mul(o.detail.scale||1)).xy.mul(2).sub(1).mul(o.detail.strength??.5).mul(sat(float(1.6).sub(dist.mul(.05)))));
 // how much the mip averaged the normals away becomes roughness: no sparkling in the distance
 const rk=!!(s.rock&&o.arm&&!o.detail&&!o.bump&&!d.dynamic&&!d.inst&&!o.foliage&&!o.cloth),rd=vec3(0).toVar('rd');
 if(rk){const w=abs(G).toVar(),X=w.x.greaterThan(max(w.y,w.z)),Y=w.y.greaterThan(max(w.x,w.z)),pl=v=>select(X,v.zy,select(Y,v.xz,v.xy)),q=pl(P).toVar(),qx=pl(px).toVar(),qy=pl(py).toVar(),far=sat(float(1.9).sub(dist.mul(.045))),t=k=>texture(s.rock,q.div(k)).grad(qx.div(k),qy.div(k)).xyz.mul(2).sub(1);const a=t(1.7).toVar(),b=t(.53).toVar(),e=a.xy.add(b.xy.mul(.55).mul(far)).toVar();rd.assign(select(X,vec3(0,e.y,e.x),select(Y,vec3(e.x,0,e.y),vec3(e.x,e.y,0))));al.mulAssign(mix(float(.62),1.10,a.z.mul(mix(float(1),b.z,far)).pow(2)));}
 const nl=min(length(nt),1).toVar(),vr=nl.oneMinus().div(max(nl,.05)).toVar('vr');nt.assign(normalize(nt));const N=face(rk?normalize(wrld(nt).add(rd.mul(.85))):wrld(nt)).toVar('N');
 const m1=nR(PN.mul(.11)).toVar('m1'),m2=nG(PN.mul(.57).add(.6)).toVar('m2'),m3=mix(float(.5),nG(PN.mul(3.7)),fine).toVar('m3');al.mulAssign(mix(float(1),mix(float(.6),1.28,m1).mul(mix(float(.82),1.2,m2)),o.vary??.5));
 const up=sat(G.y).toVar('up'),fA=float(0).toVar('fA'),fN=N.toVar('fN'),fR=float(.2).toVar('fR'),flag=float(o.cloth?6+o.cloth:o.foliage||0).toVar('flag');
 // rime on whatever is cold
 if(snowK>0){const f=s.frost.mul(o.frost??snowK).mul(cold).mul(smoothstep(.35,.95,m3.mul(.55).add(m2.mul(.45)).add(h.sub(.5).mul(.35)).add(dot(N,wind3.add(vec3(0,.5,0))).mul(.22)))).toVar();al.assign(mix(al,s.snowCol.mul(.62),min(f.mul(.42),.6)));ro.assign(mix(ro,.72,f.mul(.5)));me.mulAssign(f.mul(-.5).add(1));}
 // water that melted, and glaze ice. Stone drinks it and goes dark; what stands on it is a layer of its own
 const glz=((o.glaze??1)>0?s.glaze.mul(o.glaze??1).mul(cold).mul(smoothstep(.40,.60,mA.mul(.6).add(mB.mul(.35)).add(float(.5).sub(h).mul(.25)))).mul(smoothstep(.55,.85,G.y)):float(0)).toVar('glz');
 const wet=max(damp.mul(smoothstep(-.1,.4,G.y)),glz.mul(.8)).toVar('wet'),por=o.porous??.8;
 /* water fills the pores: what is wet is smoother than what is dry */N.assign(normalize(mix(N,G,wet.mul(por>0?.62:0))));if(por>0){al.mulAssign(mix(float(1),1-.86*por,wet));al.assign(mix(al,al.mul(al).mul(1.9),wet.mul(por*.35)));}
 if(film>0){const stand=smoothstep(.02,.55,pool.add(mB.sub(.5).mul(.8)).add(float(.5).sub(h).mul(.9))),puddle=stand.mul(smoothstep(.6,.9,G.y)).toVar('puddle');ro.assign(mix(ro,min(ro,.42),wet.mul(Math.min(film,1))));
  const sn1=s.sn?texture(s.sn,PN.xz.div(1.15)).grad(px.xz.div(1.15),py.xz.div(1.15)).xy.mul(2).sub(1):vec2(0),sn2=s.sn?texture(s.sn,PN.zx.div(.41).add(.3)).grad(px.zx.div(.41),py.zx.div(.41)).xy.mul(2).sub(1):vec2(0);
  // the film: wavy where it froze, nearly flat where it stands, ruffled by the wind
  const tw=s.time.mul(.05),ruf=vec2(nz(P.xz.mul(1.3).add(vec2(tw,tw.mul(-.7)))).g.sub(.5),nz(P.zx.mul(1.1).sub(vec2(tw.mul(.8),tw))).b.sub(.5)).mul(.05),wv=vec3(sn1.x.mul(.36).add(sn2.y.mul(.16)),0,sn1.y.mul(-.36).sub(sn2.x.mul(.16))).mul(mix(float(.55),.26,puddle)).add(vec3(ruf.x,0,ruf.y).mul(damp));
  fN.assign(face(normalize(mix(N,G,mix(float(.72),.94,puddle)).add(wv.mul(up)))));fA.assign(max(damp.mul(mix(float(.35),1,smoothstep(.30,.62,mB.mul(.6).add(mA.mul(.5)).add(float(.5).sub(h).mul(.5))))),glz).mul(mix(float(.35),1,up)).mul(min(float(film),1)));fR.assign(mix(mix(float(.17),.10,mB),.05,puddle).add(glz.mul(.05)));al.mulAssign(puddle.mul(-.50).add(1));}
 /* a drift thins out toward its rim, in crumbs, instead of ending like a sheet of paper */const rim=float(1).toVar('rim');if(d.drift){Discard(melted.greaterThan(blue(12).mul(.5).add(.35)));const cr=nG(PN.mul(vec3(2.3,1,2.3))).mul(.55).add(nR(PN.mul(vec3(8.1,3,8.1)).add(.3)).mul(.45)).toVar();/* how deep the drift lies over the stone behind this point: the stone was drawn first, as distance only (wgsl/first.wgsl) */const zb=s.first.load(ivec2(screenCoordinate.xy)).r,far=z=>s.near.mul(s.far).div(s.far.sub(z.mul(s.far.sub(s.near)))),v=s.cam.sub(P).toVar(),deep=far(zb).sub(far(screenCoordinate.z)).mul(sat(dot(normalize(v),G)).add(.10));
  rim.assign(min(vE.div(.34),deep.div(.13),dot(normalize(v),G).div(.26)).sub(smoothstep(.25,.75,cr).mul(.62)).add(.02));Discard(rim.lessThan(blue(13).mul(.16)));}
 // snow
 const cover=float(0).toVar('cover');
 if(snowK>0){let th;const sl=float(0).toVar('sl');
  if(d.drift){th=rim.mul(2.2).clamp(0,1.2).toVar('th');sl.assign(smoothstep(-.2,.05,warm));}
  else{const sh=o.shelter??1,open=float(1).toVar('open');if(sh>0)If(G.y.greaterThan(-.1),()=>{const q=s.roofVP.mul(vec4(P.add(G.mul(.04)),1)).toVar(),ru=vec2(q.x.mul(.5).add(.5),q.y.mul(-.5).add(.5)).toVar(),K=vec2(s.roofVP[0].x,s.roofVP[2].y).mul(.5),a=blue(11).toVar();let r=float(0);for(let i=0;i<4;i++){const R=Math.sqrt((i+.5)/4)*.34,an=a.mul(6.2832).add(i*2.39996),of=vec2(cos(an),sin(an)).mul(R).sub(s.windD.mul(.16)).mul(K);const sz=vec2(1024);r=r.add(select(textureLoad(s.roof,ivec2(ru.add(of).clamp(.001,.999).mul(sz))).r.sub(.16).lessThan(P.y),1,0));}open.assign(mix(r.mul(.25),1,smoothstep(.80,.985,max(abs(q.x),abs(q.y)))));});
   const ex=mix(float(1),open,sh),n0=o.arm?normalize(mix(G,N,.35)):N,uq=mix(G.y,n0.y,d.ground?.4:.62).add(dot(n0,wind3).mul(.14));
   const cv=uq.add(mA.sub(.5).mul(.42)).add(nG(PN.mul(.155).add(.21)).sub(.5).mul(1.25).add(nR(PN.mul(.62).add(.4)).sub(.5).mul(.75)).mul(s.snowV.mul(d.ground?1:.42))).add(m3.sub(.5).mul(d.ground?.22:.36)).add(float(.52).sub(h).mul(.55)).add(m1.sub(.5).mul(.18)).sub(ex.oneMinus().mul(1.1));
   th=cv.sub(mix(float(1.35),.38,sat(sK))).mul(float(3.2).sub(min(s.snowV,1).mul(1.3))).toVar('th');th.subAssign(smoothstep(-.10,.10,warm).mul(3));th.subAssign(prs.mul(.75).mul(sat(float(1.6).sub(th))));sl.assign(smoothstep(-.22,-.02,warm).mul(sat(th.mul(4))));}
  // the edge of the cover has a thickness of its own: it catches the light like the rim of a cloth
  const te=min(th,.55).toVar(),gS=r1.mul(dFdx(te)).add(r2.mul(dFdy(te))).div(det).toVar();gS.mulAssign(min(float(1),float(18).div(max(length(gS),1e-3))).mul(.040));
  If(th.greaterThan(0),()=>{const gr=(t,m,r)=>{const q=r?PN.zx:PN.xz,a=r?px.zx:px.xz,b=r?py.zx:py.xz;return texture(t,q.div(m).add(r?.3:0)).grad(a.div(m),b.div(m))};
   const sp=gr(s.sp,1.9).rgb.toVar(),sa=gr(s.sn,1.9).xyz.mul(2).sub(1).toVar(),s2=gr(s.sn,.47,1).xyz.mul(2).sub(1).toVar(),gh=gr(s.sp,.31,1).b.toVar('gh');/* gh: the crumbs. Where the cover is thin only they are left, and what lies in the pits of the stone */const v1=min(s.snowV,1),k2=(d.drift?smoothstep(0,.16,th):smoothstep(0,d.ground?v1.mul(.20).add(.34):v1.mul(.10).add(.24),th.sub(sp.b.oneMinus().mul(v1.mul(.32).add(.10))).sub(m3.sub(.5).mul(v1.mul(d.ground?.45:.62).add(.05))).add(gh.sub(.62).mul(.62).mul(smoothstep(.0,.35,th).mul(smoothstep(1.3,.6,th))))).mul(mix(float(.52),1,smoothstep(.12,1.0,th.add(gh.sub(.6).mul(.9)).add(mA.sub(.5).mul(.7)))))).toVar('ks');/* thin snow is wet and lets the stone through */
   // soft dunes the wind has left, then the grain
   const e=.14,qd=PN.mul(vec3(.9,.9,.35)).toVar(),d0=nG(qd).toVar(),du=vec3(d0.sub(nG(qd.add(vec3(.045,0,0)))),0,d0.sub(nG(qd.add(vec3(0,0,.03))))).mul(.80).mul(sat(th.sub(.15))).toVar(),hold=mix(float(.45),1,smoothstep(.25,.7,nR(PN.mul(.13).add(.2))));
   /* ridges across the wind, bent by the dunes and only in patches */const wv=vec2(s.windD.x,s.windD.y),bend=d0.sub(.5),qw=vec3(dot(PN.xz,wv).mul(1.9).add(bend.mul(.34)),PN.y.mul(1.2),dot(PN.xz,vec2(wv.y.negate(),wv.x)).mul(.62).add(bend.mul(.22))).toVar(),w0=nG(qw).toVar(),ws=w0.sub(nG(qw.add(vec3(.05,0,0)))).mul(sat(th.mul(1.4).sub(.35))).mul(smoothstep(.36,.66,nR(PN.mul(.31).add(.7)))).mul(.62);du.addAssign(vec3(wv.x,0,wv.y).mul(ws));
   const Ns=normalize(mix(N,G,sat(th.mul(d.ground?1.1:.8).add(.30)).min(d.ground?1:.80))).toVar();Ns.assign(face(normalize(Ns.sub(gS.mul(sat(th.sub(.6)).oneMinus())).add(du).add(vec3(sa.x,0,sa.y.negate()).mul(.62).mul(hold)).add(vec3(s2.y,0,s2.x.negate()).mul(.46).mul(sat(float(1.9).sub(dist.mul(.05))))).add(vec3(pg.x,0,pg.y)))));
   const sc=s.snowCol.mul(sp.b.mul(.30).add(gh.mul(.22)).add(.62)).mul(w0.sub(.5).mul(.14).add(1)).mul(mix(float(1),.80,sat(prs.mul(1.4)))).mul(mix(float(.92),1.04,mA)).toVar();sc.assign(mix(sc,vec3(.19,.23,.27),sl.mul(.75)));
   al.assign(mix(al,sc,k2));ro.assign(mix(ro,mix(float(.78),.30,sl),k2));N.assign(normalize(mix(N,Ns,k2)));me.mulAssign(k2.oneMinus());ao.assign(mix(ao,mix(sp.r,1,.35).mul(sat(prs).mul(-.40).add(1)),k2));vr.mulAssign(k2.oneMinus());fA.mulAssign(k2.oneMinus().add(k2.mul(sl).mul(.5)));cover.assign(k2);flag.assign(select(k2.greaterThan(.02),k2.mul(.98).mul(sl.mul(-.7).add(1)).add(2),flag));});}
 if(o.ice){const I=PN,b1=nz(vec2(dot(I.xz,vec2(.7)).mul(2.3),I.y.mul(.55))).g.toVar(),b2=nz(I.xz.mul(3.1).add(vec2(1.3,.7).mul(I.y))).b.toVar(),w=vec3(nz(I.xy.mul(vec2(3,.8))).r.sub(.5),0,nz(I.zy.mul(vec2(3,.8)).add(.4)).r.sub(.5)).mul(1.5);
  If(cover.lessThan(.5),()=>{N.assign(face(normalize(G.add(w.mul(.55)).add(vec3(0,b1.sub(.5).mul(.35),0)))));const cl=smoothstep(.45,1.05,b2.mul(.7).add(b1.mul(.4))).toVar();al.assign(mix(vec3(.30,.42,.50),vec3(.72,.80,.86),cl.mul(.55)));ro.assign(smoothstep(.4,.8,b2).mul(.22).add(.09));me.assign(0);ao.assign(1);fA.assign(0);flag.assign(cl.mul(-.42).add(1).mul(.97).add(4));});}
 // curvature of the final normal on screen widens the highlight (Tokuyoshi)
 const nx=dFdx(N).toVar(),ny=dFdy(N).toVar(),kk=min(dot(nx,nx).add(dot(ny,ny)).mul(.25),.12),a2=ro.mul(ro).toVar();ro.assign(sqrt(sqrt(sat(a2.mul(a2).add(min(vr.mul(.5),.2)).add(kk)))).clamp(.03,1));
 const fx=dFdx(fN).toVar(),fy=dFdy(fN).toVar(),f2=fR.mul(fR).toVar();fR.assign(sqrt(sqrt(sat(f2.mul(f2).add(min(dot(fx,fx).add(dot(fy,fy)).mul(.12),.03))))).clamp(.03,1));
 let em=k.emit;if(d.glow)em=em.mul(vG).mul(mix(vec3(1,.55,.35),vec3(1),sat(vG)));if(o.emissiveMap)em=em.mul(smp(o.emissiveMap).rgb);
 if(o.ember){const t=nz(P.xz.mul(1.7).add(vec2(P.y.mul(1.3),s.time.mul(-.021)))).b.mul(nz(P.zx.mul(.9).add(s.time.mul(.013))).g),e=smoothstep(.34,.8,t.add(float(.5).sub(h).mul(.3))).toVar();em=em.mul(e).mul(e).mul(mix(vec3(1,.09,.008),vec3(1,.34,.05),e));}
 const a=s.VPn.mul(vec4(vP,1)).toVar(),b=s.PVPn.mul(vec4(vPrev,1)).toVar(),fo=octE(fN);
 OUT[1].assign(vec4(octE(N),ro,flag));OUT[2].assign(vec4(a.xy.div(a.w).sub(b.xy.div(b.w)).mul(vec2(.5,-.5)),ao,cover));OUT[3].assign(vec4(em,fA));OUT[4].assign(vec4(fo.mul(.5).add(.5),fR,fA));return vec4(sqrt(al.clamp(0,1)),me);})(),OUT[1],OUT[2],OUT[3],OUT[4]);

/* A surface. Options as in js/material.js; the ones in use here:
   map, normal, pack (R occlusion, G roughness, B height) or arm (B metalness, as in glTF), emissiveMap, scale: metres covered by one repeat, offset, tint, saturation, rough, metal, normalScale, emissive [r,g,b]
   vary: large scale change of tone, detail {map,scale,strength}, porous (how dark it gets when wet), film (how much water stands on it; 0: stays dry), snow: how readily snow lies here, frost, glaze, shelter
   ground: takes footprints, drift: is snow, ice: is ice, foliage, cloth, ember, dynamic: it moves, own: its vertices are set every frame (attribute aPrev), sway, ribbon: {value:texture}, glow: attribute aGlow */
export function surface(o={}){const m=new THREE.NodeMaterial();m.lights=false;m.fog=false;m.blending=THREE.NoBlending;m.side=o.doubleSided||o.foliage?THREE.DoubleSide:THREE.FrontSide;m.vertexColors=!!o.vertexColors;m.userData={surface:true,o};
 const ns=o.normalScale,sc=o.scale?[1/o.scale,1/o.scale]:o.repeat||[1,1];
 const k={uvS:uniform(new THREE.Vector2(...sc)),uvO:uniform(new THREE.Vector2(...(o.offset||[0,0]))),tint:uniform(new THREE.Vector3(...(o.tint||[1,1,1]))),rough:uniform(o.rough??1),metal:uniform(o.metal??(o.arm?1:0)),sat:uniform(o.saturation??1),ns:uniform(Array.isArray(ns)?new THREE.Vector2(...ns):new THREE.Vector2(ns??1,ns??1)),emit:uniform(new THREE.Vector3(...(o.emissive||[0,0,0])))};
 m.wear=(x={})=>{/* builds the shader for the kind of mesh it is worn by: world.js calls it once everything stands */if(m.vertexNode)return m;const d={color:!!o.vertexColors,rib:!!o.ribbon,sway:!!o.sway,glow:!!o.glow,own:!!o.own,ground:!!(o.ground||o.drift),drift:!!o.drift,dynamic:!!(o.dynamic||o.own||o.ribbon),...x};m.vertexNode=vertex(o,d,k);m.fragmentNode=pixel(o,d,k);return m};return m}
// a material that came with a glTF model
export function fromGLTF(m,o={}){const c=m.color;return surface({map:m.map,normal:m.normalMap,arm:m.roughnessMap||m.metalnessMap||m.aoMap,normalScale:m.normalScale?[m.normalScale.x*(o.bump??1),m.normalScale.y*(o.bump??1)]:1,tint:[c.r,c.g,c.b],rough:m.roughness,metal:m.metalness,ao:m.aoMap?1:0,cut:m.alphaTest||0,foliage:m.alphaTest?.6:0,doubleSided:m.side===THREE.DoubleSide,emissiveMap:m.emissiveMap,emissive:m.emissiveMap?[m.emissive.r,m.emissive.g,m.emissive.b]:null,vary:.2,porous:.6,...o});}
