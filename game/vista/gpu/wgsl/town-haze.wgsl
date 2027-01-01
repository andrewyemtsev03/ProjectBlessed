//#use toll
//#use medium-at
// The air of the town, in the place of air.wgsl: the clear air of the red canyon court (court-haze.wgsl), and deep in the gorge the mist of the falls and the river, lit by what sun comes down past the bridge.
// uBank: how high the mist reaches | how far down it is thickest | how much of it a metre has there | how wide its billows are. uBankC: how white it is
@bind var tD:texture_depth_2d;
@bind var tM:texture_3d<f32>;// what stands in the air (medium.wgsl): r fine dust, g what the gusts drive along the ground
@bind var oC:texture_storage_2d<rgba16float,write>;
@bind var oZ:texture_storage_2d<r32float,write>;
fn medium(uv:vec2f,t:f32)->vec4f{return textureSampleLevel(tM,sCla,vec3f(uv,mediumS(t)),0.);}
fn hg(c:f32,g:f32)->f32{let g2=g*g;return (1.-g2)/(4.*PI*pow(1.+g2-2.*g*c,1.5));}
override BARE:bool=false;// the place draws what lies beyond it with a haze of its own (shore-sky.wgsl): none is laid over that
// the feet of the falls, x and z, and how far their spray goes: gpu/town-gorge.js, FALLS (node tools/vista/town/try.mjs --feet)
const FOOT=array<vec3f,8>(vec3f(-6.1,57.6,10.1),vec3f(15.4,72.5,5.7),vec3f(-58.8,12.5,9.5),vec3f(-72.3,-7.6,5.4),vec3f(-33.2,68.1,3.5),vec3f(-32.9,-57.0,12.2),vec3f(21.6,17.4,3.6),vec3f(-19.6,-19.7,3.6));
/* the haze grows with the depth, and in it two loose layers drift over each other: what stands in the gorge fades downward in steps */
fn mist(p:vec3f)->f32{let h=sat((F.uBank.x-p.y)/max(F.uBank.x-F.uBank.y,.1));let t=F.uTime;let q=p/F.uBank.w;let n=cloud3(q*.31+vec3f(t*.004,-t*.006,t*.009)).r*.62+cloud3(q*.93+vec3f(-t*.006,-t*.021,t*.016)+.4).g*.38;let a1=(p.y+20.-5.*(n-.5))/2.7;let a2=(p.y+33.+6.*(n-.5))/3.4;let m=cloud3(vec3f(p.x*.0062+t*.0035,p.y*.008,p.z*.0062-t*.0024)).r;let m2=cloud3(vec3f(p.x*.0075-t*.0030+.5,.3+p.y*.006,p.z*.0075+t*.0021)).r;var d=h*.16+h*h*(.34+.9*smoothstep(.48,.72,n))+1.5*exp(-a1*a1)*smoothstep(.49,.66,m*.75+n*.25)+2.1*exp(-a2*a2)*smoothstep(.46,.64,m2*.75+n*.25);
 for(var i=0;i<8;i++){let f=FOOT[i];let l=length(p.xz-f.xy)/f.z;if(l<2.2){let a=(p.y+46.)/(f.z*1.5);d+=2.6*exp(-l*l*2.2-a*a)*(.35+1.3*smoothstep(.36,.66,n));}}return d*F.uBank.z;}
@compute @workgroup_size(8,8) fn main(@builtin(global_invocation_id) id:vec3u){let px=vec2i(id.xy);if(any(vec2f(px)>=F.uAirR)){return;}let uv=(vec2f(px)+.5)/F.uAirR;let d=textureLoad(tD,vec2i(uv*F.uRes),0);textureStore(oZ,px,vec4f(select(linZ(d),1e4,d>=1.),0.,0.,0.));
 let E=worldAt(uv,min(d,.99999))-F.uCam;var len=length(E);let r=E/len;if(d>=1.){len=500.;}else{len=min(len,240.);}let st=i32(F.uQ2.z);
 var T=exp(-tau(F.uCam,r,len));var S=mix(F.uFogC,F.uFogF,1.-exp(-len*.012))*(1.-T);if(BARE&&d>=1.){T=1.;S=vec3f(0.);}
 // dust in the sun: from where the look comes down into the court to where it ends
 {let top=F.uShaft.w;let t0=select(0.,max((top-F.uCam.y)/r.y,0.),r.y<0.);var t1=min(len,t0+F.uShaft.x);if(r.y>0.&&F.uCam.y>top){t1=t0;}if(t1>t0){let j=blue(px,3);let n=st+7;let sp=(t1-t0)/f32(n);var s=vec3f(0.);var vt=0.;let c=dot(r,F.uMoonDir);let ph=mix(1.,hg(c,.60)*4.*PI,F.uShaft.y);
  for(var k=0;k<n;k++){let t=t0+(f32(k)+j)*sp;let p=F.uCam+r*t;let me=medium(uv,t);let dn=me.r+me.g*smoothstep(1.5,8.,t);if(dn<1e-5){continue;}let tr=exp(-vt*sp)*me.a;/* the rays of the sun that pass where dust hangs, and what the sky and the hot rock give it in the shade */s+=(F.uFogM*moonTap(p)*ph+F.uFogC*3.*me.g/max(dn,1e-5))*dn*tr;vt+=me.g*.7;}
  let ab=exp(-vt*sp);S=S*mix(1.,ab,.7)+s*sp;T*=ab;}}
 // the mist: from where the look enters it to the rock, the water or where it has gone through
 if(r.y<-.02){let t0=max((F.uBank.x-F.uCam.y)/r.y,0.);if(t0<len){let n=st+9;let sp=min(len-t0,120.)/f32(n);let j=blue(px,17);var bt=1.;var bs=vec3f(0.);let ph=mix(1.,hg(dot(r,F.uMoonDir),.45)*4.*PI,.35);
  for(var k=0;k<n;k++){let p=F.uCam+r*(t0+(f32(k)+j)*sp);let d=mist(p);if(d<2e-5){continue;}let a=exp(-d*sp);/* the sun where it reaches, and the open sky over the gorge; deeper down less of that */let l=F.uMoonCol*moonTap(p)*ph*.085+mix(F.uSkyH,F.uSkyZ,.35)*mix(.62,.34,sat(-p.y/46.));bs+=bt*(1.-a)*l*F.uBankC;bt*=a;if(bt<.02){break;}}
  let Tb=exp(-tau(F.uCam,r,t0));S=S*mix(1.,bt,.6)+bs*Tb;T*=bt;}}
 for(var i=0;i<i32(F.uLA);i++){let lp=L[i].p.xyz+L[i].m.xyz;let rg=min(L[i].c.w,10.);let td=dot(lp-F.uCam,r);let cl=F.uCam+r*td;var D=length(cl-lp);if(D>rg||luma(L[i].c.rgb)<.05){continue;}let hw=sqrt(rg*rg-D*D);let t0=max(td-hw,0.);let t1=min(td+hw,len);if(t1<=t0){continue;}D=max(D,.03+L[i].p.w*.8);let a0=atan((t0-td)/D);let a1=atan((t1-td)/D);let j=blue(px,9+i);var s=0.;let n=select(st,max(st-3,3),D>4.5);
  for(var k=0;k<n;k++){let an=mix(a0,a1,(f32(k)+j)/f32(n));let t=td+D*tan(an);let p=F.uCam+r*t;let dl=p-lp;let dd=length(dl);let x=dd/rg;let win=sat(1.-x*x*x*x);let ph=hg(dot(dl/dd,-r),F.uG)*.6+.4/(4.*PI);let me=medium(uv,t);s+=(me.r+me.g*F.uAmbK)*win*win*ph*me.a*shTap(i,p,.02);}
  S+=L[i].c.rgb*L[i].m.w*s*(a1-a0)/(D*f32(n))*F.uAir;}
 textureStore(oC,px,ok4(vec4f(min(S,vec3f(30.)),T)));}
