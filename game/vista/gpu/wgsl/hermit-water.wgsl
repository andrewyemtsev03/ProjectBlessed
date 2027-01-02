//#use common moon-tap
// THE SEA ON A LANDING (gpu/landing-water.js): one still sheet of green water at the height the tide has just now, over the lit picture. Slabs and sand through it, bent and darker with the depth; the sky on it; foam where it ends and where something stands in it; the small waves of whoever moves in it (shore-wake.js); and the white water the Hermit throws along his lane
struct W{a:vec4f,/* how high it stands, how far from the middle it reaches, seconds, tide 0..1 */w:vec4f,/* the square of small waves: middle, 1 / side, half its side */s:vec4f,/* the white water: where it is now, which way it runs */k:vec4f,/* half its width, how strong, how far it has run; the land begins at that z */m:vec4f}/* the mouth of the Black Breath: x, z, how wide, 1 open */
@bind var<uniform> A:W;
@bind var tNow:texture_2d<f32>;
@bind var tD:texture_depth_2d;
@bind var tFoam:texture_2d<f32>;
@bind var tSwell:texture_2d<f32>;
@bind var tWake:texture_2d<f32>;
@bind var tFroth:texture_2d<f32>;
@bind var tWho:texture_2d<f32>;
@bind var<storage,read_write> T:array<atomic<u32>>;
fn swell(p:vec2f,s:f32,v:vec2f)->vec3f{return textureSampleLevel(tSwell,sRep,(p+v*A.a.z)/s,0.).xyz*2.-1.;}
fn lace(p:vec2f,s:f32,l:f32)->f32{return textureSampleLevel(tFoam,sRep,p/s,l).r;}
@vertex fn vs(@builtin(vertex_index) i:u32)->@builtin(position) vec4f{return vec4f(f32((i<<1u)&2u)*2.-1.,f32(i&2u)*2.-1.,0.,1.);}
@fragment fn fs(@builtin(position) frag:vec4f)->@location(0) vec4f{let px=vec2i(frag.xy);let now=textureLoad(tNow,px,0);let d=textureLoad(tD,px,0);let uv=(vec2f(px)+.5)/F.uRes;let P=worldAt(uv,min(d,.99999));let V=normalize(F.uCam-P);let wide=linZ(d)/(F.uP[1].y*F.uRes.y*.5);
 let mark=textureLoad(tWho,px,0).a;let him=mark>2.5;let up=max(A.a.x-P.y,0.);let Q=P+V*(up/max(V.y,.2));let far=length(Q.xz);if(d>=1.||far>A.a.y||V.y<.02||Q.z>A.k.w){return now;}
 var wk=vec4f(0.);var fr=0.;var nb=0.;var inside=false;{let v=abs(Q.xz-A.w.xy);let m=max(v.x,v.y);if(m<A.w.w){let k=smoothstep(A.w.w,A.w.w-1.5,m);wk=textureSampleLevel(tWake,sRep,Q.xz*A.w.z,0.)*k;let q=textureSampleLevel(tFroth,sRep,Q.xz*A.w.z,0.);fr=q.b*k;nb=q.a*k;inside=true;}}
 /* it laps: a hand's breadth on the sand, to and fro */let lap=.012*sin(A.a.z*.9+Q.x*.5+noise(Q.xz*.07).r*9.)+.006*sin(A.a.z*2.1+Q.z*1.3);
 /* the white water stands up before it falls over */let rel=Q.xz-A.s.xy;let u=dot(rel,A.s.zw);let side=abs(dot(rel,vec2f(A.s.w,-A.s.z)));let rag=noise(Q.xz*.31+vec2f(0.,A.a.z*.4)).rg-.5;let in_=smoothstep(A.k.x+.25,A.k.x-.35,side+rag.x*.9);let body=A.k.y*in_*smoothstep(.45,.0,u+rag.y*.9)*smoothstep(-5.5,-.2,u);
 /* towards the land it runs out (place.depth says the same) */let level=A.a.x-1.2*smoothstep(A.k.w-6.,A.k.w,Q.z+(noise(Q.xz*.05).r-.5)*1.2)+lap+wk.w+body*.22;let deep=level-P.y;
 if(inside&&him&&deep<.03+wide*1.2&&deep>-.4){let i=vec2i(floor(Q.xz*A.w.z*512.))&vec2i(511);atomicMax(&T[i.x+i.y*512],u32(exp(min(deep+.02,0.)/.17)*255.));}
 var c=now.rgb;let sun=F.uMoonCol*max(F.uMoonDir.y,0.)/PI;let air=mix(F.uSkyH,F.uSkyZ,.5);/* what it has just left is dark, and so is whoever stands in it a hand above */if(deep<=0.){c*=mix(1.,.60,exp(deep/select(.05,.16,him))*smoothstep(A.k.w,A.k.w-4.,Q.z));if(body<.02||him){return vec4f(c,now.a);}}
 let hold=smoothstep(.0,.014,deep);let open=A.m.w*smoothstep(A.m.z+.15,A.m.z-.35,distance(Q.xz,A.m.xy));
 if(hold>0.){let full=sat(deep*3.2);let s1=swell(Q.xz,5.1,vec2f(.30,-.22));let s2=swell(Q.zx*vec2f(1.,-1.),2.1,vec2f(-.17,.22));let sl=wk.xy+(s1.xy*.20+vec2f(s2.y,-s2.x)*.11)*mix(.15,1.,full)+A.s.zw*body*.8*sin(u*3.);let N=normalize(vec3f(-sl.x,1.,-sl.y));let nv=sat(dot(N,V));
  let t0=refract(-V,vec3f(0.,1.,0.),.752);let t1=refract(-V,N,.752);let B=P+(t1/max(-t1.y,.3)-t0/max(-t0.y,.3))*min(deep,1.5)*1.9;let bu=uvOf(F.uVP*vec4f(B,1.));let ok=all(bu>vec2f(0.))&&all(bu<vec2f(1.))&&worldAt(bu,textureLoad(tD,vec2i(clamp(bu,vec2f(0.),vec2f(.9999))*F.uRes),0)).y<level-.01;var bed=textureSampleLevel(tNow,sCla,select(uv,bu,ok),0.).rgb;let tap=moonTap(Q+vec3f(0.,.05,0.));
  {let p=P.xz;let l=clamp(log2(wide*340.)-.9,0.,5.);let a=textureSampleLevel(tFoam,sRep,(p+vec2f(A.a.z*.050,A.a.z*.030))/3.3,l).b;let b=textureSampleLevel(tFoam,sRep,(vec2f(p.x*.76-p.y*.65,p.x*.65+p.y*.76)-vec2f(A.a.z*.040,-A.a.z*.05))/2.6,l).b;let m=min(a,b);bed*=1.+(m*m*6.-.86)*smoothstep(.02,.3,deep)*mix(.10,.60,tap);}
  bed*=1.+clamp(-wk.z*.07,-.3,.7)*smoothstep(.02,.22,deep);let way=max(deep,0.)*(1./max(-t0.y,.4)+1.15);let keep=exp(-way*vec3f(1.55,.50,.72));let murk=1.-exp(-way*vec3f(1.1,1.3,1.35));let w0=bed*mix(.80,.66,full)*keep+mix(vec3f(.030,.150,.118),vec3f(.012,.085,.080),smoothstep(.3,1.6,deep))*(sun*mix(.35,1.,tap)*.62+air*.5)*murk;
  let R=reflect(-V,N);let fres=.02+.98*pow(1.-nv,5.);var w=mix(w0,mix(F.uSkyH,F.uSkyZ,sat(R.y*1.25)),fres*mix(.5,1.,full));let H=normalize(V+F.uMoonDir);let st=smoothstep(.04,.22,length(wk.xy));w+=F.uMoonCol*tap*(D_GGX(sat(dot(N,H)),.11)*.006+D_GGX(sat(dot(N,H)),.3)*.0022)*max(dot(N,F.uMoonDir),0.)*mix(1.,.5,st)*full/max(nv,.3);
  c=mix(c,w,hold*(1.-open));c=mix(c,c*.10,open);}
 // foam: where the water ends, round whoever stands in it, what they have stirred up, the white water, and the ring that is drawn into the mouth
 {let lod=clamp(log2(wide*540.)-.9,0.,6.);let edge=exp(-max(deep,0.)/.045)*.52*smoothstep(-.10,.75,noise(Q.xz*.23+vec2f(A.a.z*.012,0.)).g);var k=edge*(.55+.8*A.a.w*(1.-A.a.w)*4.);k=max(k,.62*(1.-exp(-fr*1.7))+.28*smoothstep(.55,1.15,fr));k=max(k,smoothstep(.10,.70,nb)*(.44+.4*sat(fr*1.3)));if(him){k=max(k*.6,.75*exp(-max(deep,0.)/max(.022,wide*1.5)));}
  let q=Q.xz+.10*sin(Q.zx*1.3+vec2f(.7,2.1))-A.s.zw*A.k.z*.35*step(.01,body);let band=body*(.30+.85*exp(-max(-u,0.)/1.3));k=max(k,band*1.25);let r=distance(Q.xz,A.m.xy);k=max(k,A.m.w*smoothstep(A.m.z+1.1,A.m.z+.1,r)*.8*(1.-open));
  if(k>.03&&(deep>-.02||(body>.02&&!him&&P.y<A.a.x+.45))){let l=mix(lace(q,1.9,lod),lace(q*2.9+.21,1.9,min(lod+1.5,6.)),.35);let soft=.16;let f=smoothstep(1.-k-soft,1.-k+soft,l)*smoothstep(.03,.3,k)*(1.-open);let tap=moonTap(Q+vec3f(0.,.12,0.));let sh=.72+.5*lace(q*2.3+.37,1.9,lod+1.);c=mix(c,vec3f(.70,.73,.72)*(sun*mix(.12,1.,tap)*sh+air*.62),f*mix(.62,.96,sat(k)));}}
 return ok4(vec4f(c,now.a));}
