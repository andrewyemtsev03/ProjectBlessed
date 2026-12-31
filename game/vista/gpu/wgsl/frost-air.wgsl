//#use lamps moon-tap thru frost
// The cold vapour as the eye sees it, on half the pixels each way: a walk through the slab of air over the map of frost-map.wgsl. Moon, lamps and the light of the room are all that lights it; its own thickness shades it (as stomp-dust.wgsl does for soil)
@bind var tD:texture_2d<f32>;
@bindU var hz:texture_2d<f32>;
@bind var tW:texture_2d<f32>;// what was seen a picture ago
@bind var oC:texture_storage_2d<rgba16float,write>;
const STEPS=20;
fn hg(c:f32,g:f32)->f32{let g2=g*g;return (1.-g2)/(4.*PI*pow(1.+g2-2.*g*c,1.5));}
fn spot(p:vec2f)->vec4f{let mid=A.w.xz+vec2f(sin(A.w.w),cos(A.w.w))*3.4;return textureSampleLevel(tD,sCla,(p-mid)/A.k.z+.5,0.);}
@compute @workgroup_size(8,8) fn main(@builtin(global_invocation_id) id:vec3u){let px=vec2i(id.xy);if(any(vec2f(px)>=F.uHalf)){return;}let z=textureLoad(hz,px,0).r;let uv=(vec2f(px)+.5)/F.uHalf;/* where none can be */if(any(uv<A.e.xy-1.5/F.uHalf)||any(uv>A.e.zw+1.5/F.uHalf)){textureStore(oC,px,vec4f(0.));return;}let r=normalize(worldAt(uv,.9)-F.uCam);let fw=normalize(worldAt(vec2f(.5),.9)-F.uCam);let len=z/max(dot(r,fw),.05);
 let mid=A.w.xz+vec2f(sin(A.w.w),cos(A.w.w))*3.4;var t0=.3;var t1=min(len,80.);{let o=F.uCam.xz-mid;let a=max(dot(r.xz,r.xz),1e-5);let b=dot(o,r.xz);let H=A.k.z*.5;let q=b*b-a*(dot(o,o)-H*H);if(q<=0.){textureStore(oC,px,vec4f(0.));return;}let s=sqrt(q);t0=max(t0,(-b-s)/a);t1=min(t1,(-b+s)/a);}
 {let ty=vec2f(A.w.y+3.2-F.uCam.y,A.w.y-3.-F.uCam.y)/select(r.y,1e-4,abs(r.y)<1e-4);t0=max(t0,min(ty.x,ty.y));t1=min(t1,max(ty.x,ty.y));}
 if(t1<=t0){textureStore(oC,px,vec4f(0.));return;}
 {let c=(t1-t0)/20.;var a=99.;var b=-1.;for(var i=0;i<=20;i++){let p=F.uCam+r*(t0+f32(i)*c);let d=spot(p.xz);let y=p.y-d.z;if(d.x>.003&&y<d.y*2.+c*abs(r.y)&&y>-.3-c*abs(r.y)){a=min(a,f32(i));b=f32(i);}}if(b<0.){textureStore(oC,px,vec4f(0.));return;}t1=min(t1,t0+(b+1.)*c);t0=max(t0,t0+(a-1.)*c);}
 let dt=(t1-t0)/f32(STEPS);let j=blue(px,19);var far=0.;var tr=1.;var S=vec3f(0.);let md=F.uMoonDir;/* the last breath out of the crust is thin, and the lamps go right through it */let late=1.+2.2*smoothstep(.45,.85,A.v.x)*(1.-A.k.w);let ph=.45+hg(dot(r,md),.45)*6.;let amb=F.uSkyA*1.1+F.uSkyH*.9;let al=vec3f(.72,.78,.83);
 let hc=F.uSubj.xyz+vec3f(0.,.9,0.)-F.uCam;let ht=dot(hc,r);var hd=r*ht-hc;hd.y-=clamp(hd.y,-.9,.9);let see=1.-smoothstep(.35,1.1,length(hd));
 for(var i=0;i<STEPS;i++){let t=t0+(f32(i)+j)*dt;let p=F.uCam+r*t;let wq=cloud3(p*.31+vec3f(0.,-A.k.x*.05,.3)).rg-.5;let d=spot(p.xz+wq*.55);if(d.x<.004){continue;}let y=p.y-d.z;let H=max(d.y,.08);if(y>H*2.||y<-.25){continue;}
  /* it rolls outwards and over itself */let e=normalize(p.xz-A.w.xz+vec2f(1e-3))*d.w;/* drawn out along its way while it runs */let el=normalize(p.xz-A.w.xz+vec2f(1e-3));let rr=length(p.xz-A.w.xz);let along=mix(.42,1.,smoothstep(.5,1.6,A.v.x));let q0=p.xz-el*(d.w*.8+rr*(1.-along));let q=vec3f(q0.x,p.y*1.7+A.k.x*.16,q0.y);let b=cloud3(q*.27+.1);let n1=cloud3(q*.72+vec3f(b.r*.3,.2,b.g*.3));let n2=cloud3(q*2.1+n1.gr.xyx*.15);let n=b.r*.28+n1.g*.42+n2.r*.30;let k=max(y,0.)/(H*1.6);let fill=sat(d.x*1.15);let skin=n-mix(.64,.33,sqrt(fill))-.24*k*k;let den=smoothstep(.0,.13,skin)*(.10+2.5*fill)*(1.-smoothstep(.6,1.2,k))*(1.-.75*see*step(t,ht+.3));if(den<.004){continue;}
  let up=vec3f(md.x*.5,.8,md.z*.5)*.22;let n3=cloud3((q+up)*.72+vec3f(b.r*.3,.2,b.g*.3)).g;let back=smoothstep(-.10,.11,n1.g-n3+.05*(k-.3));let low=mix(mix(.30,.72,A.k.w)/* by day no cloud of ice is dark within */,1.35,back*exp(-1.1*fill*(1.-min(k,1.))));
  var c=waxIn(p)*.075*low;let M=cloud(p);if(M>.02){c+=F.uMoonCol*moonHue(p)*M*moonTap(p)*ph*.075*low;}c+=amb*low;
  for(var a=0;a<i32(F.uLA);a++){let D=L[a].p.xyz-p;let d2=dot(D,D);if(d2>L[a].c.w*L[a].c.w){continue;}let E1=L[a].c.rgb*atten(d2+.16,L[a].c.w)*late;if(luma(E1)<.01){continue;}c+=E1*(.055+.10*hg(-dot(D/sqrt(d2),r),.45))*shTap(a,p,.04)*mix(.6,1.,low);}
  let x=1.-exp(-den*dt);/* fine ice throws back every colour it gets, and firelight looks paler on it than on smoke */let D=dusk();c=mix(c,vec3f(luma(c))*vec3f(.88,1.02,1.16),mix(.62,.38,D));c*=min(1.,mix(.26,1.9,A.k.w)/max(luma(c),1e-4));c*=mix(1.,.27,D);S+=tr*al*c*x;far+=tr*x*t;tr*=1.-x;if(tr<.02){tr=0.;break;}}
 var o=vec4f(S,1.-tr);let P=F.uCam+r*min(select(len,far/max(1.-tr,1e-3),tr<.98),len);let v=uvOf(F.uPVPn*vec4f(P,1.));if(all(v>vec2f(0.))&&all(v<vec2f(1.))&&F.uCut<.5&&A.k.y>0.){o=mix(textureSampleLevel(tW,sCla,v,0.),o,mix(.60,.18,smoothstep(.45,1.3,A.v.x)));}
 textureStore(oC,px,ok4(o));}
