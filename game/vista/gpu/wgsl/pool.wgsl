//#use lamps
//#use pool-at
// The water itself, laid over the lit picture: the floor through it, darker with every centimetre; what floats in it takes the window's colours; and what it mirrors, drawn out long by its small waves.
// Everything here is worked out, nothing drawn by lot: still water must stand still
@bind var<uniform> A:Pool;
@bind var tNow:texture_2d<f32>;
@bind var tD:texture_depth_2d;
@bind var tPool:texture_2d<f32>;
@bind var tMir:texture_2d<f32>;
@bind var oC:texture_storage_2d<rgba16float,write>;
// waves too small for the map: a breath of air over the water. Slope
fn chop(p:vec2f)->vec2f{let t=F.uTime;let g=.55+.9*gust(p);let a=noise(p*.105+vec2f(t*.013,t*.009)).rg-.5;let b=noise(p*.29+vec2f(-t*.021,t*.017)).gr-.5;let c=noise(p*.83+vec2f(t*.05,-t*.041)).rg-.5;return (a*.030+b*.040+c*.028)*g*F.uWater.z;}
@compute @workgroup_size(8,8) fn main(@builtin(global_invocation_id) id:vec3u){let px=vec2i(id.xy);if(any(vec2f(px)>=F.uRes)){return;}let now=textureLoad(tNow,px,0);let d=textureLoad(tD,px,0);let uv=(vec2f(px)+.5)/F.uRes;let P=worldAt(uv,min(d,.99999));let W=A.a.w;let m=(P.xz-A.a.xy)/A.a.z;
 if(d>=1.||P.y>=W||F.uCam.y<=W+.02||any(m<vec2f(0.))||any(m>vec2f(1.))){textureStore(oC,px,now);return;}
 let r=normalize(P-F.uCam);let S=F.uCam+r*((W-F.uCam.y)/r.y);let V=-r;let deep=W-P.y;
 let q=textureSampleLevel(tPool,sCla,(S.xz-A.a.xy)/A.a.z,0.);let far=1./(1.+.0016*dot(S-F.uCam,S-F.uCam));let sl=q.xy*mix(.6,1.,far)+chop(S.xz);let N=normalize(vec3f(-sl.x,1.,-sl.y));
 // through it
 let t0=refract(r,vec3f(0.,1.,0.),.75);let t1=refract(r,N,.75);let G=P+(t1/max(-t1.y,.3)-t0/-t0.y)*deep*3.2;let gu=uvOf(F.uVP*vec4f(G,1.));let gd=textureLoad(tD,vec2i(clamp(gu,vec2f(0.),vec2f(.9999))*F.uRes),0);let ok=worldAt(gu,gd).y<W;let bed=textureSampleLevel(tNow,sCla,select(uv,gu,ok),0.).rgb;
 let way=deep*(1./max(-t0.y,.3)+1.35);let see=exp(-way*vec3f(9.5,7.2,6.4)*F.uWater.w);/* crests gather the light on the floor, hollows spread it */let lens=clamp(1.-q.z*.085*far-dot(sl,sl)*2.,.35,3.);
 var c=bed*see*lens;
 // what floats in it
 let E=F.uMoonCol*stainAt(S+vec3f(sl.x,0.,sl.y)*1.1,0.)*moonTap(S+vec3f(0.,.03,0.))*F.uMoonDir.y*lens;let mud=1.-exp(-way*6.);c+=(E*1.05+waxOn(S,vec3f(0.,1.,0.))*vec3f(.020,.017,.012))*mud/PI;
 // on it. The mirrored picture knows how far away everything in it is; small waves draw it out toward the eye
 let nv=sat(dot(N,V));let f=.095+.905*pow(1.-nv,5.);let fw=fwd3();let z0=textureSampleLevel(tMir,sCla,uv,1.).a;let D=clamp(z0/dot(r,fw)-length(S-F.uCam),.05,30.);let side=normalize(vec2f(r.x,r.z));var g=vec3f(0.);var w=0.;let rough=.034+.05*min(length(sl),.5);var last=uv;
 for(var i=0;i<9;i++){let x=(f32(i)-4.)*.5;let s=sl+side*x*rough;let n=normalize(vec3f(-s.x,1.,-s.y));var o=reflect(r,n);o.y=max(o.y,.02);let M=S+o*D;let c4=F.uVP*vec4f(M.x,2.*W-M.y,M.z,1.);let u=clamp(uvOf(c4),vec2f(.002),vec2f(.998));if(i==0){let o2=reflect(r,normalize(vec3f(-s.x-side.x*.5*rough,1.,-s.y-side.y*.5*rough)));let M2=S+o2*D;last=uvOf(F.uVP*vec4f(M2.x,2.*W-M2.y,M2.z,1.));}
  let gap=length((u-last)*F.uHalf);last=u;let k=exp(-x*x*.72);g+=textureSampleLevel(tMir,sCla,u,clamp(log2(max(gap,1.))*.85,0.,4.)).rgb*k;w+=k;}
 g/=w;
 let wav=sat((length(q.xy)*mix(.6,1.,far)-.015)*9.);
 /* the shaft stands over the water like a long pale lamp: every crest that leans the right way catches it */{let R=reflect(r,N);let A0=F.uWinP.xyz-F.uMoonDir*1.5-S;let Ld=-F.uMoonDir*17.;let rd=dot(R,Ld);let at=sat((dot(R,A0)*rd-dot(A0,Ld))/max(dot(Ld,Ld)-rd*rd,1e-3));let v=A0+Ld*at;let d2=dot(v,v);let l=v/sqrt(d2);let cold=mix(F.uMoonCol,vec3f(luma(F.uMoonCol)),.35)*F.uGlint*F.uDraftV.w*83.;let nh=sat(dot(N,normalize(l+V)));g+=cold*(D_GGX(nh,.12)*.10+D_GGX(nh,.42)*wav*.55)*sat(l.y*4.)*(1.-.6*at)/(d2+9.)/max(nv,.25);} /* the few real lamps: his torch, her fire. A glint on every wave that leans that way, and a little of their light stays in the murk */var on=waxOn(S,vec3f(0.,1.,0.))+aglow(S,vec3f(0.,1.,0.));for(var i=0;i<i32(F.uLN);i++){let D=L[i].p.xyz-S;let d2=dot(D,D);let rg=L[i].c.w;if(d2>rg*rg||D.y<.02){continue;}let l=D/sqrt(d2);let E=L[i].c.rgb*atten(d2+.04,rg);if(luma(E)<1e-3){continue;}let e=E*shTap(i,S+vec3f(0.,.02,0.),.04);let nh=sat(dot(N,normalize(l+V)));g+=e*(D_GGX(nh,.10)*.12+D_GGX(nh,.34)*.05)*wav;/* on still water the mirrored flames are enough */on+=e*l.y;c+=e*l.y*mud*vec3f(.0052,.0056,.0050);}
 /* where it is thrown up steeply it breaks, and shows white in any light */let br=noise(S.xz*.9+q.xy*.6).r*.6+noise(S.xz*2.7-q.xy*.4).b*.4;let foam=smoothstep(.07,.40,length(q.xy)*mix(.75,1.,far))*smoothstep(.30,.62,br+length(q.xy)*.45);
 c=mix(c,g,f)+on*foam*vec3f(.070,.078,.080);
 let edge=smoothstep(0.,.006,deep);textureStore(oC,px,ok4(vec4f(mix(now.rgb,c,edge),now.a)));}
fn fwd3()->vec3f{return -vec3f(F.uV[0].z,F.uV[1].z,F.uV[2].z);}
