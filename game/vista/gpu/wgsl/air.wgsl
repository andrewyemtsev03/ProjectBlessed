//#use lamps
// The storm air. Three things stand in it: haze that every fire lights up around itself, snow dust the gusts tear along, and the bank of fog that fills the depth.
// Samples lie by angle around each lamp, so that halos are smooth with few of them (equi-angular sampling, Kulla 2012), and each one asks the shadow map: posts and figures cut dark shafts into the light.
@bind var tD:texture_depth_2d;
@bind var oC:texture_storage_2d<rgba16float,write>;
@bind var oZ:texture_storage_2d<r32float,write>;
fn dens(p:vec3f)->f32{return F.uFog.x*exp(-max(p.y,0.)/F.uFog.y)+F.uFog.z;}
fn tau(a:vec3f,r:vec3f,t:f32)->f32{let k=r.y/F.uFog.y;let e=exp(-max(a.y,0.)/F.uFog.y);var h=t;if(abs(k)>=1e-3){h=(1.-exp(-min(k*t,30.)))/k;}if(k<0.){h=min(h,t*exp(min(-k*t,8.)));}return max(F.uFog.x*e*h,0.)+F.uFog.z*t;}
// the torn dust: long rags that run with the wind, thicker in a gust. 0 .. about 3
fn dust(p:vec3f,gu:f32)->f32{let w=F.uWd.xy;let q=vec3f(dot(p.xz,w)-F.uWo.x*F.uVeil.w,p.y*1.9+F.uTime*.35,dot(p.xz,vec2f(-w.y,w.x)))/F.uVeil.z;let a=cloud3(q*vec3f(.45,1.,1.)).r*cloud3(q*vec3f(1.1,2.3,2.3)+.37).g;return smoothstep(.16,.62,a)*exp(-abs(p.y-.4)/F.uVeil.y)*(.30+2.1*gu);}
fn smoke(p:vec3f)->f32{let w=F.uWd.xy*F.uWo.x*F.uFog.w;let q=vec3f(p.x-w.x*.55,p.y*1.3-F.uTime*.12,p.z-w.y*.55);let n=cloud3(q*.16).r*.62+cloud3(q*.47+.3).g*.38;return .28+1.5*smoothstep(.32,.72,n);}
fn hg(c:f32,g:f32)->f32{let g2=g*g;return (1.-g2)/(4.*PI*pow(1.+g2-2.*g*c,1.5));}
@compute @workgroup_size(8,8) fn main(@builtin(global_invocation_id) id:vec3u){let px=vec2i(id.xy);if(any(vec2f(px)>=F.uAirR)){return;}let uv=(vec2f(px)+.5)/F.uAirR;let d=textureLoad(tD,vec2i(uv*F.uRes),0);textureStore(oZ,px,vec4f(select(linZ(d),1e4,d>=1.),0.,0.,0.));
 let E=worldAt(uv,min(d,.99999))-F.uCam;var len=length(E);let r=E/len;if(d>=1.){len=mix(1600.,900.,sat(r.y*3.));}else{len=min(len,240.);}let st=i32(F.uQ2.z);
 var T=exp(-tau(F.uCam,r,len));var S=mix(F.uFogC,F.uFogF,1.-exp(-len*.012))*(1.-T);
 if(F.uBank.z>0.){let top=F.uBank.x+F.uBank.y*2.2;let t0=select(0.,max((top-F.uCam.y)/r.y,0.),r.y<0.);let t1=select(len,min((top-F.uCam.y)/r.y,len),r.y>0.);if(t1>t0){let n=st*2;let ln=min(t1-t0,130.);let j=blue(px,17);var bt=1.;var bs=vec3f(0.);let k0=F.uWo.x*F.uFog.w*.20;let w=vec3f(F.uWd.x*k0,F.uTime*.17,F.uWd.y*k0);let mph=.35+hg(dot(r,F.uMoonDir),.45)*8.;let B=F.uBank;
  for(var k=0;k<n;k++){let a=(f32(k)+j)/f32(n);let dt=ln*(2.*a+.25)/(1.25*f32(n));let t=t0+ln*(a*a+.25*a)/1.25;let p=F.uCam+r*t;/* first where there is any fog at all: most of the depth is empty */let ma=.03+.97*smoothstep(.40,.60,cloud3((p-w)/(B.w*3.7)+.17).r+.10*sat((B.x-p.y)*.035));if(ma*B.z*dt<.004){continue;}let f1=cloud3((p-w*2.)/B.w).r;let f2=cloud3((p-w*3.4)/(B.w*.29)).g;let nn=f1*.72+f2*.28;let gu=gust(p.xz);let hy=p.y-B.x-gu*B.y*.55;
   var dn=smoothstep(B.y,-B.y*2.2,hy+(nn-.5)*B.y*3.2)*smoothstep(.40,.60,nn+.24*sat((B.x-p.y)*.05));dn*=ma;let f3=cloud3((p-w*1.4)*vec3f(1.,3.1,1.)/(B.w*.95)+.41).r*.68+f2*.32;dn=max(dn,smoothstep(.47,.70,f3)*smoothstep(B.y*2.1,-B.y*.3,hy)*.34);if(dn<=.002){continue;}dn*=B.z;
   let ld=normalize(F.uMoonDir+vec3f(0.,.35,0.));let up=cloud3((p+ld*B.w*.10-w*2.)/B.w).r;let u2=cloud3((p+ld*B.w*.035-w*3.4)/(B.w*.29)).g;let li=smoothstep(-.10,.62,.16+(f1-up)*2.6+(f2-u2)*1.1)*exp(-max(B.x-p.y,0.)*.05);var c=mix(F.uBankD,F.uBankC,li*li*mix(.03,1.6,smoothstep(.40,.62,cloud3((p-w*1.2)/(B.w*2.1)+.63).g)));
   if(F.uShaft.z>0.){c+=F.uMoonCol*F.uShaft.z*mph*moonTap(p)*cloud(p)*(.04+li*li*1.5)*exp(-max(B.x-p.y,0.)*.10);}let e=exp(-dn*dt);bs+=bt*(1.-e)*c;bt*=e;if(bt<.01){break;}}
  /* the eye reads wisps, not a sheet: thin light sinks into the dark */bs*=clamp(luma(bs)/(luma(F.uBankC)*.24),.12,1.7);let Tb=exp(-tau(F.uCam,r,t0));S=S*mix(1.,bt,.6)+bs*Tb;T*=bt;}}
 // the air over the ground
 {let top=F.uShaft.w;let t0=select(0.,max((top-F.uCam.y)/r.y,0.),r.y<0.);var t1=min(len,t0+F.uShaft.x);if(r.y>0.&&F.uCam.y>top){t1=t0;}if(t1>t0){let j=blue(px,3);var vt=0.;let n=st+4;let sp=(t1-t0)/f32(n);var s=vec3f(0.);let ph=mix(1.,hg(dot(r,F.uMoonDir),.62)*4.*PI,F.uShaft.y);
  for(var k=0;k<n;k++){let t=t0+(f32(k)+j)*sp;let p=F.uCam+r*t;let gu=gust(p.xz);let ve=dust(p,gu)*F.uVeil.x*smoothstep(1.5,8.,t);let m=moonTap(p)*cloud(p);let tr=exp(-vt*sp-tau(F.uCam,r,t));s+=(F.uFogF*3.+F.uFogM*m*ph*.75)*ve*tr;s+=F.uFogM*.5*m*ph*dens(p)*smoke(p)*tr;vt+=ve;}
  S=S*mix(1.,exp(-vt*sp),.7)+s*sp;T*=exp(-vt*sp);}}
 // every fire lights the air about it
 for(var i=0;i<i32(F.uLA);i++){let lp=L[i].p.xyz+L[i].m.xyz;let rg=min(L[i].c.w,10.);let td=dot(lp-F.uCam,r);let cl=F.uCam+r*td;var D=length(cl-lp);if(D>rg){continue;}let hw=sqrt(rg*rg-D*D);let t0=max(td-hw,0.);let t1=min(td+hw,len);if(t1<=t0){continue;}D=max(D,.03+L[i].p.w*.8);let a0=atan((t0-td)/D);let a1=atan((t1-td)/D);let j=blue(px,9+i);var s=0.;
  for(var k=0;k<st;k++){let an=mix(a0,a1,(f32(k)+j)/f32(st));let t=td+D*tan(an);let p=F.uCam+r*t;let dl=p-lp;let dd=length(dl);let x=dd/rg;let win=sat(1.-x*x*x*x);let ph=hg(dot(dl/dd,-r),F.uG)*.6+.4/(4.*PI);let gu=gust(p.xz);s+=(dens(p)*smoke(p)+dust(p,gu)*F.uVeil.x*F.uAmbK)*win*win*ph*exp(-tau(F.uCam,r,t))*shTap(i,p,.02);}
  S+=L[i].c.rgb*s*(a1-a0)/(D*f32(st))*F.uAir;}
 textureStore(oC,px,ok4(vec4f(min(S,vec3f(30.)),T)));}
