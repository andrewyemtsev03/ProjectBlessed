//#use toll
//#use medium-at
//#use town-at
// The air of the open country, in the place of air.wgsl. Near him it is that of the Lost Shore (court-haze.wgsl): a little haze, and dust that shows where the sun reaches it. On top of that the air of a clear day over kilometres:
// what is far off grows paler and bluer until it is one with the sky over it, sooner low down than high up, so that a mountain's foot is gone before its head. The sky itself has its own (wild-sea.wgsl) and gets none
// uBank: how high the ground under him is | how much of the haze a metre has at the sea | how high it reaches | -      uBankC: what colour it is, far off
@bind var tD:texture_depth_2d;
@bind var tM:texture_3d<f32>;
@bind var oC:texture_storage_2d<rgba16float,write>;
@bind var oZ:texture_storage_2d<r32float,write>;
fn medium(uv:vec2f,t:f32)->vec4f{return textureSampleLevel(tM,sCla,vec3f(uv,mediumS(t)),0.);}
fn hg(c:f32,g:f32)->f32{let g2=g*g;return (1.-g2)/(4.*PI*pow(1.+g2-2.*g*c,1.5));}
override BARE:bool=false;
/* THE MIST IN THE GORGE under the town, as its own page has it (town-haze.wgsl): q counts from the lift and the paving. FOOT: the feet of the falls */
const FOOT=array<vec3f,8>(vec3f(-6.1,57.6,10.1),vec3f(15.4,72.5,5.7),vec3f(-58.8,12.5,9.5),vec3f(-72.3,-7.6,5.4),vec3f(-33.2,68.1,3.5),vec3f(-32.9,-57.0,12.2),vec3f(21.6,17.4,3.6),vec3f(-19.6,-19.7,3.6));
const MTOP=-8.;const MSOFT=-46.;const MIST=.0030;const MWIDE=11.;const MHUE=vec3f(.80,.78,.66);
fn mist(q:vec3f)->f32{if(dot(q.xz,q.xz)>10800.){return 0.;}let h=sat((MTOP-q.y)/(MTOP-MSOFT));let t=F.uTime;let w=q/MWIDE;let n=cloud3(w*.31+vec3f(t*.004,-t*.006,t*.009)).r*.62+cloud3(w*.93+vec3f(-t*.006,-t*.021,t*.016)+.4).g*.38;let a1=(q.y+20.-5.*(n-.5))/2.7;let a2=(q.y+33.+6.*(n-.5))/3.4;let m=cloud3(vec3f(q.x*.0062+t*.0035,q.y*.008,q.z*.0062-t*.0024)).r;let m2=cloud3(vec3f(q.x*.0075-t*.0030+.5,.3+q.y*.006,q.z*.0075+t*.0021)).r;var d=h*.16+h*h*(.34+.9*smoothstep(.48,.72,n))+1.5*exp(-a1*a1)*smoothstep(.49,.66,m*.75+n*.25)+2.1*exp(-a2*a2)*smoothstep(.46,.64,m2*.75+n*.25);
 for(var i=0;i<8;i++){let f=FOOT[i];let l=length(q.xz-f.xy)/f.z;if(l<2.2){let a=(q.y+46.)/(f.z*1.5);d+=2.6*exp(-l*l*2.2-a*a)*(.35+1.3*smoothstep(.36,.66,n));}}return d*MIST;}
@compute @workgroup_size(8,8) fn main(@builtin(global_invocation_id) id:vec3u){let px=vec2i(id.xy);if(any(vec2f(px)>=F.uAirR)){return;}let uv=(vec2f(px)+.5)/F.uAirR;let d=textureLoad(tD,vec2i(uv*F.uRes),0);textureStore(oZ,px,vec4f(select(linZ(d),1e4,d>=1.),0.,0.,0.));
 let E=worldAt(uv,min(d,.9999999))-F.uCam;var whole=length(E);let r=E/whole;/* the distances are those of the sea's floor: the haze ends at its face */if(r.y<-.0005&&F.uCam.y>0.&&F.uCam.y+E.y<0.){whole=min(whole,F.uCam.y/-r.y);}let len=select(min(whole,240.),240.,d>=1.);let st=i32(F.uQ2.z);
 var T=exp(-tau(F.uCam,r,len));var S=mix(F.uFogC,F.uFogF,1.-exp(-len*.012))*(1.-T);
 {/* over kilometres. What the sun throws into it is warmer and brighter toward the sun */let H=F.uBank.z;let k=r.y/H;let a=F.uBank.y*exp(-max(F.uCam.y,0.)/H);var h=whole;if(abs(k*whole)>1e-3){h=(1.-exp(-clamp(k*whole,-20.,30.)))/k;}let t=exp(-max(a*h-a*40.,0.));let c=dot(r,F.uMoonDir);let far=F.uBankC*(1.+.35*pow(max(c,0.),4.))+F.uSunA.rgb*pow(max(c,0.),10.)*.10;S=S*t+far*(1.-t);T*=t;}
 if(d>=1.){T=1.;S=vec3f(0.);}
 {let c=F.uCam-TOWN;if(r.y<-.02&&dot(c.xz,c.xz)<26000.){let t0=max((MTOP-c.y)/r.y,0.);if(t0<len){let n=st+9;let sp=min(len-t0,120.)/f32(n);let j=blue(px,17);var bt=1.;var bs=vec3f(0.);let ph=mix(1.,hg(dot(r,F.uMoonDir),.45)*4.*PI,.35);
  for(var k=0;k<n;k++){let t=t0+(f32(k)+j)*sp;let q=c+r*t;let d=mist(q);if(d<2e-5){continue;}let a=exp(-d*sp);let l=F.uMoonCol*moonTap(F.uCam+r*t)*ph*.085+mix(F.uSkyH,F.uSkyZ,.35)*mix(.62,.34,sat(-q.y/46.));bs+=bt*(1.-a)*l*MHUE;bt*=a;if(bt<.02){break;}}
  S=S*mix(1.,bt,.6)+bs*exp(-tau(F.uCam,r,t0));T*=bt;}}}
 {let top=F.uBank.x+F.uShaft.w;let t0=select(0.,max((top-F.uCam.y)/r.y,0.),r.y<0.);var t1=min(len,t0+F.uShaft.x);if(r.y>0.&&F.uCam.y>top){t1=t0;}if(t1>t0){let j=blue(px,3);let n=st+7;let sp=(t1-t0)/f32(n);var s=vec3f(0.);let c=dot(r,F.uMoonDir);let ph=mix(1.,hg(c,.60)*4.*PI,F.uShaft.y);
  for(var k=0;k<n;k++){let t=t0+(f32(k)+j)*sp;let me=medium(uv,t);if(me.r<1e-5){continue;}s+=F.uFogM*moonTap(F.uCam+r*t)*ph*me.r*me.a;}S+=s*sp;}}
 for(var i=0;i<i32(F.uLA);i++){let lp=L[i].p.xyz+L[i].m.xyz;let rg=min(L[i].c.w,10.);let td=dot(lp-F.uCam,r);let cl=F.uCam+r*td;var D=length(cl-lp);if(D>rg||luma(L[i].c.rgb)<.05){continue;}let hw=sqrt(rg*rg-D*D);let t0=max(td-hw,0.);let t1=min(td+hw,len);if(t1<=t0){continue;}D=max(D,.03+L[i].p.w*.8);let a0=atan((t0-td)/D);let a1=atan((t1-td)/D);let j=blue(px,9+i);var s=0.;let n=select(st,max(st-3,3),D>4.5);
  for(var k=0;k<n;k++){let an=mix(a0,a1,(f32(k)+j)/f32(n));let t=td+D*tan(an);let p=F.uCam+r*t;let dl=p-lp;let dd=length(dl);let x=dd/rg;let win=sat(1.-x*x*x*x);let ph=hg(dot(dl/dd,-r),F.uG)*.6+.4/(4.*PI);let me=medium(uv,t);s+=me.r*win*win*ph*me.a*shTap(i,p,.02);}
  S+=L[i].c.rgb*L[i].m.w*s*(a1-a0)/(D*f32(n))*F.uAir;}
 textureStore(oC,px,ok4(vec4f(min(S,vec3f(30.)),T)));}
