//#use toll
//#use medium-at shaft-none
// The storm air. Three things stand in it: haze that every fire lights up around itself, snow dust the gusts tear along, and the bank of fog that fills the depth.
// Samples lie by angle around each lamp, so that halos are smooth with few of them (equi-angular sampling, Kulla 2012), and each one asks the shadow map: posts and figures cut dark shafts into the light.
@bind var tD:texture_depth_2d;
@bind var tM:texture_3d<f32>;// what stands in the air (medium.wgsl)
@bind var oC:texture_storage_2d<rgba16float,write>;
@bind var oZ:texture_storage_2d<r32float,write>;
override FAINT:f32=0.;// a fire whose glow in the air is fainter than this along a look is asked for at two places instead of seven (pipeline.js, spare)
fn medium(uv:vec2f,t:f32)->vec4f{return textureSampleLevel(tM,sCla,vec3f(uv,mediumS(t)),0.);}
fn dens0(p:vec3f)->f32{return F.uFog.x*exp(-max(p.y,0.)/F.uFog.y)+F.uFog.z;}
fn hg(c:f32,g:f32)->f32{let g2=g*g;return (1.-g2)/(4.*PI*pow(1.+g2-2.*g*c,1.5));}
@compute @workgroup_size(8,8) fn main(@builtin(global_invocation_id) id:vec3u){let px=vec2i(id.xy);if(any(vec2f(px)>=F.uAirR)){return;}let uv=(vec2f(px)+.5)/F.uAirR;let d=textureLoad(tD,vec2i(uv*F.uRes),0);textureStore(oZ,px,vec4f(select(linZ(d),1e4,d>=1.),0.,0.,0.));
 let E=worldAt(uv,min(d,.99999))-F.uCam;var len=length(E);let r=E/len;if(d>=1.){len=mix(1600.,900.,sat(r.y*3.));}else{len=min(len,240.);}let st=i32(F.uQ2.z);
 var T=exp(-tau(F.uCam,r,len));var S=mix(F.uFogC,F.uFogF,1.-exp(-len*.012))*(1.-T);
 if(F.uBank.z>0.){let top=F.uBank.x+F.uBank.y*2.2;let t0=select(0.,max((top-F.uCam.y)/r.y,0.),r.y<0.);let t1=select(len,min((top-F.uCam.y)/r.y,len),r.y>0.);if(t1>t0){let n=st*2;let ln=min(t1-t0,130.);let j=blue(px,17);var bt=1.;var bs=vec3f(0.);let k0=F.uWo.x*F.uFog.w*.20;let w=vec3f(F.uWd.x*k0,F.uTime*.17,F.uWd.y*k0);let mph=.35+hg(dot(r,F.uMoonDir),.45)*8.;let B=F.uBank;
  for(var k=0;k<n;k++){let a=(f32(k)+j)/f32(n);let dt=ln*(2.*a+.25)/(1.25*f32(n));let t=t0+ln*(a*a+.25*a)/1.25;let p=F.uCam+r*t;/* first where there is any fog at all: most of the depth is empty */let ma=.03+.97*smoothstep(.40,.60,cloud3((p-w)/(B.w*3.7)+.17).r+.10*sat((B.x-p.y)*.035));if(ma*B.z*dt<.004){continue;}let f1=cloud3((p-w*2.)/B.w).r;let f2=cloud3((p-w*3.4)/(B.w*.29)).g;let nn=f1*.72+f2*.28;let gu=gust(p.xz);let hy=p.y-B.x-gu*B.y*.55;
   var dn=smoothstep(B.y,-B.y*2.2,hy+(nn-.5)*B.y*3.2)*smoothstep(.40,.60,nn+.24*sat((B.x-p.y)*.05));dn*=ma;let f3=cloud3((p-w*1.4)*vec3f(1.,3.1,1.)/(B.w*.95)+.41).r*.68+f2*.32;dn=max(dn,smoothstep(.47,.70,f3)*smoothstep(B.y*2.1,-B.y*.3,hy)*.34);if(dn<=.002){continue;}dn*=B.z;
   let ld=normalize(F.uMoonDir+vec3f(0.,.35,0.));let up=cloud3((p+ld*B.w*.10-w*2.)/B.w).r;let u2=cloud3((p+ld*B.w*.035-w*3.4)/(B.w*.29)).g;let li=smoothstep(-.10,.62,.16+(f1-up)*2.6+(f2-u2)*1.1)*exp(-max(B.x-p.y,0.)*.05);var c=mix(F.uBankD,F.uBankC,li*li*mix(.012,2.5,smoothstep(.42,.66,cloud3((p-w*1.2)/(B.w*2.1)+.63).g)));
   if(F.uShaft.z>0.){c+=F.uMoonCol*F.uShaft.z*mph*moonTap(p)*cloud(p)*(.018+li*li*1.7)*exp(-max(B.x-p.y,0.)*.10);}let e=exp(-dn*dt);bs+=bt*(1.-e)*c;bt*=e;if(bt<.01){break;}}
  /* the eye reads wisps, not a sheet: thin light sinks into the dark */bs*=clamp(luma(bs)/(luma(F.uBankC)*.24),.12,1.7);let Tb=exp(-tau(F.uCam,r,t0));S=S*mix(1.,bt,.6)+bs*Tb;T*=bt;}}
 // the air over the ground
 {let top=F.uShaft.w;let t0=select(0.,max((top-F.uCam.y)/r.y,0.),r.y<0.);var t1=min(len,t0+F.uShaft.x);if(r.y>0.&&F.uCam.y>top){t1=t0;}if(t1>t0){let j=blue(px,3);var vt=0.;let n=st+4;let sp=(t1-t0)/f32(n);var s=vec3f(0.);let ph=mix(1.,hg(dot(r,F.uMoonDir),.62)*4.*PI,F.uShaft.y);
  for(var k=0;k<n;k++){let t=t0+(f32(k)+j)*sp;let p=F.uCam+r*t;let me=medium(uv,t);let ve=me.g*smoothstep(1.5,8.,t);let m=moonTap(p)*me.b;let tr=exp(-vt*sp)*me.a;s+=(F.uFogF*3.+F.uFogM*m*ph*.75)*ve*tr;s+=F.uFogM*.5*m*ph*me.r*tr;vt+=ve;}
  S=S*mix(1.,exp(-vt*sp),.7)+s*sp;T*=exp(-vt*sp);}}
 // every fire lights the air about it
 for(var i=0;i<i32(F.uLA);i++){let lp=L[i].p.xyz+L[i].m.xyz;let rg=min(L[i].c.w,10.);let td=dot(lp-F.uCam,r);let cl=F.uCam+r*td;var D=length(cl-lp);if(D>rg){continue;}var few=false;if(FAINT>0.){let x=D/rg;let w=1.-x*x*x*x;let e=luma(L[i].c.rgb)*L[i].m.w*F.uAir*F.uFog.x*w*w*.785/max(D,.1);if(e<FAINT*.005){continue;}few=e<FAINT;}let hw=sqrt(rg*rg-D*D);let t0=max(td-hw,0.);let t1=min(td+hw,len);if(t1<=t0){continue;}D=max(D,.03+L[i].p.w*.8);let a0=atan((t0-td)/D);let a1=atan((t1-td)/D);let j=blue(px,9+i);var s=0.;let n=select(select(st,max(st-3,3),D>4.5),2,few);/* far from the ray the light changes little along it */
  for(var k=0;k<n;k++){let an=mix(a0,a1,(f32(k)+j)/f32(n));let t=td+D*tan(an);let p=F.uCam+r*t;let dl=p-lp;let dd=length(dl);let x=dd/rg;let win=sat(1.-x*x*x*x);let ph=hg(dot(dl/dd,-r),F.uG)*.6+.4/(4.*PI);let me=medium(uv,t);s+=(me.r+me.g*F.uAmbK)*win*win*ph*me.a*shTap(i,p,.02);}
  S+=L[i].c.rgb*L[i].m.w*s*(a1-a0)/(D*f32(n))*F.uAir;}
 if(F.uFx.y>0.){for(var i=0;i<4;i++){let k=F.uRingK[i];if(k.x<=0.){continue;}let q=F.uRing[i];/* the piece of the look that lies in the layer of air the front runs through */let ya=(q.y-.3-F.uCam.y)/r.y;let yb=(q.y+2.6-F.uCam.y)/r.y;var t0=max(min(ya,yb),0.);var t1=min(max(ya,yb),len);let cq=q.xz-F.uCam.xz;let rl=max(length(r.xz),1e-3);let tm=dot(cq,r.xz)/(rl*rl);let hw=(q.w+2.5)/rl;t0=max(t0,tm-hw);t1=min(t1,tm+hw);if(t1<=t0){continue;}
   let n=12;let dt=(t1-t0)/f32(n);let j=blue(px,29+i);var s=0.;var th=0.;for(var m=0;m<n;m++){let t=t0+(f32(m)+j)*dt;let p=F.uCam+r*t;let e=p.xz-q.xz;let l=length(e);let sd=l-q.w;let h=p.y-q.y;if(sd>2.4||sd<-3.5||h<-.3){continue;}let nn=e/max(l,.05);
    /* what the front has torn off the ground hangs behind it, highest a little way back */let hi=.18+.75*k.y*smoothstep(.05,-1.1,sd);let nz=cloud3(vec3f(nn*.62+vec2f(k.w,h*.35-k.z*.5),l*.22-k.z*1.4)).r;let du=smoothstep(.10,-.10,sd)*exp(sd*1.05)*exp(-max(h,0.)/hi)*smoothstep(.34,.70,nz)*k.y;let gl=.20/(sd*sd*select(2.2,7.,sd>0.)+.10)*exp(-max(h-.4,0.)*1.1);var v=1.;if(sd>.2){v=ringSh(i,p,vec3f(0.),q.w,px);}s+=gl*v*(dens0(p)+du*.55);th+=du*.12;}
   let ab=exp(-th*dt);S=S*mix(1.,ab,.5)+GOLD*k.x*RING*s*dt;T*=ab;}}
 S+=shaft(r,len,px);textureStore(oC,px,ok4(vec4f(min(S,vec3f(30.)),T)));}
