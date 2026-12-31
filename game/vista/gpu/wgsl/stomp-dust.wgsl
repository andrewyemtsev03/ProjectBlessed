//#use lamps moon-tap thru
// The wall of dust as the eye sees it, on half the pixels each way: a walk through the slab of air over the map of stomp-gust.wgsl. It is lit by what is there, moon, ring and torch, and by nothing else; its own thickness shades it.
struct D{at:vec4f,f:vec4f,k:vec4f,w:vec4f,c:vec4f/* its colour; 1: by day */,e:vec4f/* y: how much of the candles' light */}
@bind var<uniform> A:D;
@bind var tD:texture_2d<f32>;
@bindU var hz:texture_2d<f32>;
@bind var tW:texture_2d<f32>;// what was seen a picture ago
@bind var oC:texture_storage_2d<rgba16float,write>;
override STEPS:i32=22;
fn hg(c:f32,g:f32)->f32{let g2=g*g;return (1.-g2)/(4.*PI*pow(1.+g2-2.*g*c,1.5));}
fn spot(p:vec2f)->vec4f{return textureSampleLevel(tD,sCla,(p-A.at.xz)/A.at.w+.5,0.);}
fn floorAt(r:f32)->f32{return A.at.y-1.0*A.w.z*(1.-smoothstep(.6,5.2,r));}
@compute @workgroup_size(8,8) fn main(@builtin(global_invocation_id) id:vec3u){let px=vec2i(id.xy);if(any(vec2f(px)>=F.uHalf)){return;}let z=textureLoad(hz,px,0).r;let uv=(vec2f(px)+.5)/F.uHalf;let E=worldAt(uv,.9)-F.uCam;let r=normalize(E);let fw=normalize(worldAt(vec2f(.5),.9)-F.uCam);let len=z/max(dot(r,fw),.05);
 let top=A.at.y+A.w.w;let low=A.at.y-1.1;var t0=.3;var t1=min(len,90.);let ty=vec2f(top-F.uCam.y,low-F.uCam.y)/select(r.y,1e-4,abs(r.y)<1e-4);t0=max(t0,min(ty.x,ty.y));t1=min(t1,max(ty.x,ty.y));
 /* the round of ground that has any */{let o=F.uCam.xz-A.at.xz;let a=dot(r.xz,r.xz);let b=dot(o,r.xz);let R=min(A.f.x+4.,21.);let q=b*b-a*(dot(o,o)-R*R);if(q<=0.){textureStore(oC,px,vec4f(0.));return;}let s=sqrt(q);t0=max(t0,(-b-s)/a);t1=min(t1,(-b+s)/a);}
 if(t1<=t0){textureStore(oC,px,vec4f(0.));return;}
 /* where on this way anything hangs at all: that is only a look at the map. The fine steps then go through nothing else */{let c=(t1-t0)/16.;var a=99.;var b=-1.;for(var i=0;i<=16;i++){let p=F.uCam+r*(t0+f32(i)*c);let d=spot(p.xz);if(d.x<.003){continue;}let y=p.y-floorAt(distance(p.xz,A.at.xz));if(y<max(d.y,.1)*2.+c*.5*abs(r.y)){a=min(a,f32(i));b=f32(i);}}if(b<0.){textureStore(oC,px,vec4f(0.));return;}t1=min(t1,t0+(b+1.)*c);t0=max(t0,t0+(a-1.)*c);}
 let dt=(t1-t0)/f32(STEPS);let j=blue(px,17);var far=0.;var tr=1.;var S=vec3f(0.);let md=F.uMoonDir;let ph=.45+hg(dot(r,md),.5)*6.;let amb=F.uSkyA*1.1+F.uSkyH*.9;let al=A.c.rgb;
 /* he is not lost in it */let hc=F.uSubj.xyz+vec3f(0.,.9,0.)-F.uCam;let ht=dot(hc,r);var hd=r*ht-hc;hd.y-=clamp(hd.y,-.9,.9);let see=1.-smoothstep(.45,1.5,length(hd));let away=normalize(A.at.xz-F.uCam.xz+vec2f(1e-4));
 for(var i=0;i<STEPS;i++){let t=t0+(f32(i)+j)*dt;let p=F.uCam+r*t;let rr=distance(p.xz,A.at.xz);let y=p.y-floorAt(rr);/* the map is flat and would stand up as a wall with straight edges: the higher, the farther it is blown about, and towards its border it gets lower */let wq=cloud3(p*.19+vec3f(0.,-F.uTime*.04,.3)).rg*2.-1.;let d=spot(p.xz+wq*(.5+1.5*clamp(y,0.,2.)));if(d.x<.003){continue;}let H=max(d.y*smoothstep(0.,.045,d.x),.08);if(y>H*1.9||y<-.25){continue;}
  /* rolls with a firm skin: how much hangs here says how much of the air they fill, not how thin they are */let q=vec3f(p.x-d.z*.75,p.y-F.uTime*.10,p.z-d.w*.75);let b=cloud3(q*.16+.1);let n1=cloud3(q*.41+vec3f(b.r*.25,.2,b.g*.25));let n2=cloud3(q*1.17+n1.gr.xyx*.12);let n=b.r*.30+n1.g*.40+n2.r*.30;let k=max(y,0.)/(H*1.5);let fill=sat(d.x*4.2);let skin=n-mix(.70,.37,sqrt(fill))-.26*k*k;var den=smoothstep(0.,.10,skin)*(.05+2.35*fill)*(1.-smoothstep(.7,1.3,k));/* nor does it ever hang before the eye itself, and what stands between the eye and him is thin: the thick of it is what he stands before */den*=(1.-.9*see*step(t,ht+.5))*smoothstep(5.,11.5,t)*mix(.52,1.,smoothstep(-1.,4.5,dot(p.xz-A.at.xz,away)));if(den<.004){continue;}
  /* which side of a roll it is: its back gets the light, its belly none */let up=normalize(vec3f((p.xz-A.at.xz)/max(rr,.5)*.55+md.xz*.4,.85).xzy)*.42;let n3=cloud3((q+up)*.41+vec3f(b.r*.25,.2,b.g*.25)).g;let back=smoothstep(-.09,.10,(n1.g-n3)+.05*(k-.3));let low=mix(.36,1.6,back*exp(-2.2*fill*(1.-min(k,1.))-max(skin-.06,0.)*3.));
  /* what lies between here and the moon */let l=md.xz/max(md.y,.25);let up1=spot(p.xz+l*.55);let up2=spot(p.xz+l*1.5);let sh=exp(-1.5*(up1.x*smoothstep(1.5,.1,(y+.55)/max(up1.y,.1))*.55+up2.x*smoothstep(1.5,.1,(y+1.5)/max(up2.y,.1)))-den*.25);
  var c=(waxIn(p)*.070*A.e.y+/* and what comes back from the walls to the middle, where no candle reaches */vec3f(1.,.60,.33)*.0055*(A.e.y-1.))*low;let M=cloud(p);if(M>.02){c+=F.uMoonCol*M*moonTap(p)*ph*.085*mix(.38,1.,sh)*low*(1.+2.8*A.c.w);}c+=amb*low*(1.-.75*A.c.w);
  for(var a=0;a<i32(F.uLA);a++){let D=L[a].p.xyz-p;let d2=dot(D,D);if(d2>L[a].c.w*L[a].c.w){continue;}let E1=L[a].c.rgb*atten(d2+.12,L[a].c.w);if(luma(E1)<.01){continue;}c+=E1*(.055+.10*hg(-dot(D/sqrt(d2),r),.45))*shTap(a,p,.04);}
  let e=1.-exp(-den*dt);S+=tr*al*c*e;far+=tr*e*t;tr*=1.-e;if(tr<.02){tr=0.;break;}}
 /* the wave itself is too fast for memory; what hangs afterwards settles over a few pictures */var o=vec4f(S,1.-tr);let P=F.uCam+r*min(select(len,far/max(1.-tr,1e-3),tr<.98),len);let v=uvOf(F.uPVPn*vec4f(P,1.));if(all(v>vec2f(0.))&&all(v<vec2f(1.))&&F.uCut<.5){o=mix(textureSampleLevel(tW,sCla,v,0.),o,mix(.55,.13,smoothstep(.5,1.4,A.f.w)));}
 textureStore(oC,px,ok4(o));}
