// The renderer: a deferred HDR pipeline on top of three.js (WebGL2). It draws whatever world.js hands it.
import * as THREE from 'three';
import {VS,MAXL} from './glsl.js';import * as F from './passes.js';import {quality,setFrame} from './material.js';
export const fireTex={value:new THREE.DataTexture(new Uint8Array(4),1,1)};fireTex.value.needsUpdate=true;// the flame simulation puts its picture here

export const TIERS={
 High:{name:'High',scale:1,ssr:1,half:.5,sl:2,st:7,rayN:56,blk:5,pcf:9,cs:9,vol:8,volHalf:.36,pom:48,mip:0,dof:true,shadow:1024,moon:2048,dyn:true,lantern:2,trail:4096,rain:1,aniso:16,blur:1},
 Medium:{name:'Medium',scale:.77,ssr:1,half:.5,sl:1,st:6,rayN:36,blk:4,pcf:7,cs:8,vol:7,volHalf:.4,pom:30,mip:-.3,dof:true,shadow:768,moon:2048,lantern:2,trail:2048,rain:.7,aniso:8,blur:1},
 Low:{name:'Low',scale:.75,ssr:0,half:.5,sl:1,st:4,rayN:0,blk:3,pcf:4,cs:0,vol:5,volHalf:.34,pom:16,mip:-.5,dof:false,shadow:512,moon:1024,lantern:4,trail:2048,rain:.45,aniso:4,blur:1}};
const HF=THREE.HalfFloatType,LN=THREE.LinearFilter,NR=THREE.NearestFilter;
const rt=(w,h,o={})=>new THREE.WebGLRenderTarget(Math.max(1,w|0),Math.max(1,h|0),{type:HF,minFilter:LN,magFilter:LN,depthBuffer:false,stencilBuffer:false,...o});
const halton=(i,b)=>{let f=1,r=0;while(i>0){f/=b;r+=f*(i%b);i=Math.floor(i/b)}return r};
const M=()=>({value:new THREE.Matrix4()}),V2=(x=0,y=0)=>({value:new THREE.Vector2(x,y)}),V3=(x=0,y=0,z=0)=>({value:new THREE.Vector3(x,y,z)}),N=(v=0)=>({value:v}),T=()=>({value:null});

/* uniforms every shader shares, one set of objects, updated once a frame */
export const frame={uV:M(),uP:M(),uIP:M(),uIV:M(),uVP:M(),uIVP:M(),uVPn:M(),uPVPn:M(),uIVPn:M(),uCam:V3(),uRes:V2(),uFull:V2(),uTime:N(),uDt:N(),uFrame:N(),uNear:N(.1),uFar:N(200),tBlue:T(),tNoise:T(),tN3:T(),uWd:{value:new THREE.Vector4(1,0,0,0)},uWo:{value:new THREE.Vector4()}};
export const lights={uLN:N(),uLPos:{value:Array.from({length:MAXL},()=>new THREE.Vector4())},uLCol:{value:Array.from({length:MAXL},()=>new THREE.Vector4())},uLMove:{value:Array.from({length:MAXL},()=>new THREE.Vector4())},uLBody:{value:Array.from({length:MAXL},()=>new THREE.Vector4())},tSh:T(),uLSh:{value:new Int32Array(MAXL*4)},uLSd:{value:new Int32Array(MAXL*4)},uMoonDir:V3(0,1,0),uMoonCol:V3(),uMoonVP:M(),uMoonK:V3(1,1,1),uCl:{value:new THREE.Vector4(0,0,.014,0)},tMoon:T(),uMoonA:{value:Array.from({length:3},()=>new THREE.Vector4())},uMoonF:{value:new THREE.Vector4()},uLA:N(0),uLv:{value:new Float32Array(MAXL).fill(1)}};
const flat=new THREE.Data3DTexture(new Float32Array([0,0,0,1,0,0,0,0,0,0,0,0,0,0,0,0]),1,1,4);flat.type=THREE.FloatType;flat.needsUpdate=true;
// the light of the place after its first bounce: baked for what stands still (bounce.js), found anew every frame for the torch (world.js)
export const bounced={tVol:{value:flat},uVo:V3(-500,-500,-500),uVs:V3(.001,.001,.001),uVk:{value:new THREE.Vector4(0,0,.5,.45)},uSkyA:V3()};
export const shell={tShell:{value:flat},uSo:V3(),uSs:V3(),uSk:{value:new THREE.Vector4()},uTl:{value:new THREE.Vector4(0,-90,0,1)},uTc:V3()};
export const sprung={uVp:{value:Array.from({length:F.NV},()=>new THREE.Vector4())},uVn:{value:Array.from({length:F.NV},()=>new THREE.Vector4())},uVc:V3()};
export const env={tEnv:T(),uEnvLod:N(5)};
setFrame(frame);

const tri=new THREE.BufferGeometry();tri.setAttribute('position',new THREE.BufferAttribute(new Float32Array([-1,-1,0,3,-1,0,-1,3,0]),3));
const cam0=new THREE.Camera();
export class Pass{constructor(fs,u={},o={}){this.m=new THREE.RawShaderMaterial({glslVersion:THREE.GLSL3,vertexShader:VS,fragmentShader:fs,uniforms:{...frame,...u},depthTest:false,depthWrite:false,blending:THREE.NoBlending,...o});this.u=this.m.uniforms;const q=new THREE.Mesh(tri,this.m);q.frustumCulled=false;this.s=new THREE.Scene();this.s.matrixWorldAutoUpdate=false;this.s.add(q);}
 to(r,t,face,mip){r.setRenderTarget(t,face,mip);r.render(this.s,cam0);}}

export class Pipeline{
 constructor(renderer,o={}){this.r=renderer;this.probe=!!o.probe;this.frameNo=0;this.cut=true;this.t={};this.look={exp:1,bloom:.05,grain:.05,vig:.5,sharp:.12,sat:1.05,con:1.12,shadows:[-.05,.02,.13],mids:[.03,0,-.03],highs:[.1,.02,-.1],amb:1,gi:1,air:1,fogG:.62};
  const G={tG0:T(),tG1:T(),tG2:T(),tG3:T(),tD:T()};this.G=G;const sky={tSky:T(),uSkyRot:N(),uSkyI:N(1),uSkyTint:V3(1,1,1),uDeep:{value:new THREE.Vector4(-1e4,-2e4,1,0)},uSunS:N(1),uGlint:N(0),uSkyCap:N(1e4),uGround:V3(-1,0,0)};this.sky=sky;
  this.fog={uFog:{value:new THREE.Vector4(.02,3,.002,1)},uFogC:V3(),uFogM:V3(),uFogF:V3(),uBank:{value:new THREE.Vector4()},uBankC:V3(),uBankD:V3(),uVeil:{value:new THREE.Vector4()},uShaft:{value:new THREE.Vector4(26,0,0,0)}};
  this.p={gi:new Pass(F.GI,{...G,tPrev:T(),uHalf:V2(),uSl:N(2),uSt:N(6),uRad:N(1.6),uThick:N(.35),uNear2:N(1),...sprung}),acc:new Pass(F.ACC,{...G,tNow:T(),tHis:T(),tHisD:T(),uHalf:V2(),uKeep:N(.9),uClip:N(1.5)}),blur:new Pass(F.BLUR,{...G,tNow:T(),uHalf:V2(),uDir:V2(),uNrm:N(8)}),
   ssr:new Pass(F.SSR,{...G,uHalf:V2(),uSt:N(48),uMaxR:N(.55)}),res:new Pass(F.RES,{...G,...env,...shell,tRay:T(),tPrev:T(),uHalf:V2(),uMaxR:N(.55),uSSR:N(1)}),
   lit:new Pass(F.LIT,{...G,...lights,...env,...bounced,...sky,tGI:T(),tRef:T(),tFire:fireTex,tKey:T(),tPrev:T(),uHalf:V2(),uBl:N(6),uPf:N(10),uCs:N(10),uAmb:N(1),uGI:N(1)}),
   key:new Pass(F.KEY,{...G,...lights,uSunS:sky.uSunS,uBl:N(6),uPf:N(10)}),vol:new Pass(F.VOL,{...lights,...this.fog,tD:G.tD,uSt:N(10),uG:N(.6),uAir:N(1)}),fog:new Pass(F.FOG,{tNow:T(),tVol:T(),tD:G.tD,uHalf:V2()}),
   taa:new Pass(F.TAA,{...G,tNow:T(),tHis:T(),uOut:V2(),uJit:V2(),uCut:N(1),uSharp:N(1)}),dof:new Pass(F.DOF,{tNow:T(),tD:G.tD,uFocus:N(5),uAper:N(.01),uMaxC:N(.012),uOut:V2()}),
   down:new Pass(F.DOWN,{tNow:T(),uPx:V2(),uFirst:N()}),up:new Pass(F.UP,{tNow:T(),tBase:T(),uPx:V2(),uMix:N(.6)}),film:new Pass(F.FILM,{tNow:T(),tBloom:T(),uOut:V2(),uExp:N(1),uBloom:N(.05),uGrain:N(.04),uVig:N(.4),uSharp:N(.1),uSat:N(1),uCon:N(1),uBlack:N(0),uShC:V3(),uMidC:V3(),uHiC:V3()}),copy:new Pass(F.COPY,{tNow:T()}),haze:new Pass(F.HAZE,{tNow:T(),uHz:{value:Array.from({length:4},()=>new THREE.Vector4())},uHzN:N(0)})};
  this.setTier(o.tier||TIERS.High);this.timer=null;}
 setTier(t){this.tier=t;if(!this.probe){quality.steps.value=t.pom;quality.mip.value=t.mip;}if(this.w)this.resize(this.w,this.h);}
 resize(W,H){this.w=W;this.h=H;for(const k in this.t)this.t[k].dispose();const s=this.probe?1:this.tier.scale,w=Math.round(W*s),h=Math.round(H*s),hw=Math.round(w*this.tier.half),hh=Math.round(h*this.tier.half),vw=Math.round(w*this.tier.volHalf),vh=Math.round(h*this.tier.volHalf);this.iw=w;this.ih=h;
  const g=new THREE.WebGLRenderTarget(w,h,{count:4,type:HF,minFilter:NR,magFilter:NR,depthBuffer:true,stencilBuffer:false});g.textures[0].type=THREE.UnsignedByteType;g.textures[2].minFilter=g.textures[2].magFilter=LN;g.depthTexture=new THREE.DepthTexture(w,h,THREE.FloatType);g.depthTexture.minFilter=g.depthTexture.magFilter=NR;
  const acc=(w,h)=>{const a=new THREE.WebGLRenderTarget(w,h,{count:2,type:HF,minFilter:LN,magFilter:LN,depthBuffer:false});a.textures[1].minFilter=a.textures[1].magFilter=NR;a.textures[1].format=THREE.RedFormat;return a};
  this.t={g,gi:rt(hw,hh),gi1:rt(hw,hh),giA:acc(hw,hh),giB:acc(hw,hh),ray:rt(hw,hh,{minFilter:NR,magFilter:NR}),res:rt(w,h),refA:acc(w,h),refB:acc(w,h),lit:rt(w,h),key:rt(w,h,{type:THREE.UnsignedByteType,minFilter:NR,magFilter:NR}),fogd:rt(w,h),vol:rt(vw,vh),vol1:rt(vw,vh),volA:acc(vw,vh),volB:acc(vw,vh),taaA:rt(W,H),taaB:rt(W,H),dof:rt(W,H),comp:rt(W,H)};
  this.bl=[];if(!this.probe){let bw=W,bh=H;for(let i=0;i<7&&bh>8;i++){bw=bw/2|0;bh=bh/2|0;this.t['d'+i]=rt(bw,bh);this.t['u'+i]=rt(bw,bh);this.bl.push([this.t['d'+i],this.t['u'+i]]);}}
  this.G.tG0.value=g.textures[0];this.G.tG1.value=g.textures[1];this.G.tG2.value=g.textures[2];this.G.tG3.value=g.textures[3];this.G.tD.value=g.depthTexture;
  this.half=[hw,hh];this.vhalf=[vw,vh];this.cut=true;}
 // GPU time per pass, only while someone looks at it
 mark(n){const r=this.r,gl=r.getContext();if(this.profile){this.ext??=gl.getExtension('EXT_disjoint_timer_query_webgl2');if(!this.ext)return;this.qs??=[];if(this.open){gl.endQuery(this.ext.TIME_ELAPSED_EXT);this.open=false;}
   if(n&&this.qs.length<400){const q=gl.createQuery();gl.beginQuery(this.ext.TIME_ELAPSED_EXT,q);this.open=true;this.qs.push([n,q]);}
   if(!n)while(this.qs.length&&gl.getQueryParameter(this.qs[0][1],gl.QUERY_RESULT_AVAILABLE)){const [k,q]=this.qs.shift();const ms=gl.getQueryParameter(q,gl.QUERY_RESULT)/1e6;gl.deleteQuery(q);this.ms??={};this.ms[k]=this.ms[k]===undefined?ms:this.ms[k]*.9+ms*.1;}}}
 // cam: matrices from here on are taken from it. out: null = canvas
 render(world,cam,time,dt,o={}){const r=this.r,t=this.t,p=this.p,q=this.tier,f=frame,L=this.look,w=this.iw,h=this.ih,pr=this.probe;const auto=r.autoClear;r.autoClear=false;const n=this.frameNo++;
  cam.updateMatrixWorld();const P=f.uP.value.copy(cam.projectionMatrix),V=f.uV.value.copy(cam.matrixWorldInverse);
  if(!this.pvp)this.pvp=new THREE.Matrix4();const vp=new THREE.Matrix4().multiplyMatrices(P,V);if(this.cut)this.pvp.copy(vp);f.uVPn.value.copy(vp);f.uPVPn.value.copy(this.pvp);f.uIVPn.value.copy(vp).invert();this.pvp.copy(vp);
  let jx=0,jy=0;if(!pr){const k=n%(q.scale<1?16:8)+1;jx=halton(k,2)-.5;jy=halton(k,3)-.5;P.elements[8]-=2*jx/w;P.elements[9]-=2*jy/h;}
  f.uIP.value.copy(P).invert();f.uIV.value.copy(cam.matrixWorld);f.uVP.value.multiplyMatrices(P,V);f.uIVP.value.copy(f.uVP.value).invert();f.uCam.value.setFromMatrixPosition(cam.matrixWorld);f.uRes.value.set(w,h);f.uFull.value.set(pr?w:this.w,pr?h:this.h);f.uTime.value=time;f.uDt.value=dt;f.uFrame.value=pr?0:n%1024;f.uNear.value=cam.near;f.uFar.value=cam.far;
  const pc=r.getClearColor(new THREE.Color()),pa=r.getClearAlpha();r.setClearColor(0,0);
  this.mark('gbuffer');r.setRenderTarget(t.g);r.clear(true,true,false);r.render(world.solid,cam);
  const cur=n&1,prev=cur?t.taaA:t.taaB,next=cur?t.taaB:t.taaA;const hv=(u)=>u.value.set(...this.half);
  // occlusion and bounce
  this.mark('gi');p.gi.u.tPrev.value=prev.texture;p.gi.u.uNear2.value=L.near??1;hv(p.gi.u.uHalf);p.gi.u.uSl.value=pr?3:q.sl;p.gi.u.uSt.value=pr?6:q.st;p.gi.to(r,t.gi);let gi=t.gi;
  if(!pr){const a=cur?t.giA:t.giB,b=cur?t.giB:t.giA;const u=p.acc.u;u.tNow.value=t.gi.texture;u.tHis.value=b.textures[0];u.tHisD.value=b.textures[1];hv(u.uHalf);u.uKeep.value=this.cut?0:.93;u.uClip.value=2.2;p.acc.to(r,a);gi=a;}
  {const u=p.blur.u;hv(u.uHalf);u.uNrm.value=8;u.tNow.value=(gi.textures||[gi.texture])[0];u.uDir.value.set(1.4,0);p.blur.to(r,t.gi1);u.tNow.value=t.gi1.texture;u.uDir.value.set(0,1.4);p.blur.to(r,t.gi);}
  // reflections
  this.mark('reflections');const ssr=q.ssr&&!pr;if(ssr){hv(p.ssr.u.uHalf);p.ssr.u.uSt.value=q.rayN;p.ssr.to(r,t.ray);}
  {const u=p.res.u;u.tRay.value=t.ray.texture;u.tPrev.value=prev.texture;hv(u.uHalf);u.uSSR.value=ssr&&!this.cut?1:0;p.res.to(r,t.res);}let ref=t.res.texture;
  if(ssr){const a=cur?t.refA:t.refB,b=cur?t.refB:t.refA,u=p.acc.u;u.tNow.value=t.res.texture;u.tHis.value=b.textures[0];u.tHisD.value=b.textures[1];u.uHalf.value.set(w,h);u.uKeep.value=this.cut?0:.88;u.uClip.value=1.3;p.acc.to(r,a);ref=a.textures[0];}
  this.mark('moon');{const u=p.key.u;u.uBl.value=pr?6:q.blk;u.uPf.value=pr?12:q.pcf;p.key.to(r,t.key);}
  this.mark('light');{const u=p.lit.u;u.tKey.value=t.key.texture;u.tGI.value=t.gi.texture;u.tRef.value=ref;u.tPrev.value=prev.texture;hv(u.uHalf);u.uBl.value=pr?6:q.blk;u.uPf.value=pr?12:q.pcf;u.uCs.value=pr?0:q.cs;u.uAmb.value=L.amb;u.uGI.value=pr?0:L.gi;p.lit.to(r,t.lit);}
  // flames and glass
  this.mark('glow');if(world.glow){r.setRenderTarget(t.lit);r.render(world.glow,cam);}
  this.mark('air');let vol=t.vol;{const u=p.vol.u;u.uSt.value=pr?16:q.vol;u.uG.value=L.fogG;u.uAir.value=L.air;p.vol.to(r,t.vol);}
  if(!pr){const a=cur?t.volA:t.volB,b=cur?t.volB:t.volA,u=p.acc.u;u.tNow.value=t.vol.texture;u.tHis.value=b.textures[0];u.tHisD.value=b.textures[1];u.uHalf.value.set(...this.vhalf);u.uKeep.value=this.cut?0:.9;u.uClip.value=1.8;p.acc.to(r,a);
   const v=p.blur.u;v.uHalf.value.set(...this.vhalf);v.uNrm.value=0;v.tNow.value=a.textures[0];v.uDir.value.set(1,0);p.blur.to(r,t.vol1);v.tNow.value=t.vol1.texture;v.uDir.value.set(0,1);p.blur.to(r,t.vol);}
  {const u=p.fog.u;u.tNow.value=t.lit.texture;u.tVol.value=vol.texture;u.uHalf.value.set(...this.vhalf);p.fog.to(r,o.out&&pr?o.out:t.fogd,o.face);}
  if(pr){r.setClearColor(pc,pa);r.autoClear=auto;return;}
  this.mark('taa');{const u=p.taa.u;u.tNow.value=t.fogd.texture;u.tHis.value=prev.texture;u.uOut.value.set(this.w,this.h);u.uJit.value.set(jx,jy);u.uCut.value=this.cut?1:0;p.taa.to(r,next);}
  // flames are drawn after the temporal pass: they never stand still, and here they get every pixel of the screen
  {const u=p.haze.u,v=new THREE.Vector3(),a=new THREE.Vector3();let n=0;for(const h of world.haze||[]){v.set(...h.pos);v.y+=h.height*1.15;const c=v.clone().applyMatrix4(V);if(c.z>-.3||n>3)continue;a.copy(v).applyMatrix4(f.uVPn.value);const k=P.elements[5]*.5/-c.z;u.uHz.value[n++].set(a.x*.5+.5,a.y*.5+.5,h.height*.62*k*this.h/this.w,h.height*1.15*k);}u.uHzN.value=n;u.tNow.value=next.texture;p.haze.to(r,t.comp);}if(world.flame){r.setRenderTarget(t.comp);r.render(world.flame,cam);}let img=t.comp;
  this.mark('lens');if(q.dof&&o.dof){const u=p.dof.u;u.tNow.value=t.comp.texture;u.uFocus.value=o.dof.focus;u.uAper.value=o.dof.aperture;u.uOut.value.set(this.w,this.h);p.dof.to(r,t.dof);img=t.dof;}
  this.mark('rain');if(world.rain){r.setRenderTarget(img);r.render(world.rain,cam);}
  this.mark('bloom');{const u=p.down.u;let src=img,sw=this.w,sh=this.h;this.bl.forEach(([d],i)=>{u.tNow.value=src.texture;u.uPx.value.set(1/sw,1/sh);u.uFirst.value=i?0:1;p.down.to(r,d);src=d;sw=d.width;sh=d.height;});
   const v=p.up.u;for(let i=this.bl.length-2;i>=0;i--){const [d,up]=this.bl[i];v.tNow.value=src.texture;v.tBase.value=d.texture;v.uPx.value.set(1/src.width,1/src.height);v.uMix.value=.58;p.up.to(r,up);src=up;}
   const f=p.film.u;f.tNow.value=img.texture;f.tBloom.value=src.texture;f.uOut.value.set(this.w,this.h);f.uExp.value=L.exp;f.uBloom.value=L.bloom;f.uGrain.value=L.grain;f.uVig.value=L.vig;f.uSharp.value=L.sharp*(q.scale<1?1.5:1);f.uSat.value=L.sat;f.uCon.value=L.con;f.uBlack.value=L.black??0;f.uShC.value.set(...L.shadows);f.uMidC.value.set(...L.mids);f.uHiC.value.set(...L.highs);}
  this.mark('film');
  if(this.debug){p.copy.u.tNow.value=this.debug==='gi'?t.gi.texture:this.debug==='ref'?ref:this.debug==='fire'?fireTex.value:this.debug==='vol'?t.vol.texture:this.debug==='bloom'?this.bl[0][1].texture:t.g.textures[+this.debug]||t.lit.texture;p.copy.to(r,null);}
  else p.film.to(r,null);
  this.mark();this.cut=false;r.setClearColor(pc,pa);r.autoClear=auto;}
}
