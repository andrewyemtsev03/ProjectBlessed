//#use lamps moon-tap thru
// The wall of dust as the eye sees it, on half the pixels each way: a walk through the slab of air over the map of stomp-gust.wgsl. It is lit by what is there, moon, ring and torch, and by nothing else; its own thickness shades it.
struct D{at:vec4f,f:vec4f,k:vec4f,w:vec4f}
@bind var<uniform> A:D;
@bind var tD:texture_2d<f32>;
@bindU var hz:texture_2d<f32>;
@bind var oC:texture_storage_2d<rgba16float,write>;
override STEPS:i32=18;
fn hg(c:f32,g:f32)->f32{let g2=g*g;return (1.-g2)/(4.*PI*pow(1.+g2-2.*g*c,1.5));}
fn spot(p:vec2f)->vec4f{return textureSampleLevel(tD,sCla,(p-A.at.xz)/A.at.w+.5,0.);}
fn floorAt(r:f32)->f32{return A.at.y-1.0*A.w.z*(1.-smoothstep(.6,5.2,r));}
@compute @workgroup_size(8,8) fn main(@builtin(global_invocation_id) id:vec3u){let px=vec2i(id.xy);if(any(vec2f(px)>=F.uHalf)){return;}let z=textureLoad(hz,px,0).r;let uv=(vec2f(px)+.5)/F.uHalf;let E=worldAt(uv,.9)-F.uCam;let r=normalize(E);let fw=normalize(worldAt(vec2f(.5),.9)-F.uCam);let len=z/max(dot(r,fw),.05);
 let top=A.at.y+A.w.w;let low=A.at.y-1.1;var t0=.3;var t1=min(len,90.);let ty=vec2f(top-F.uCam.y,low-F.uCam.y)/select(r.y,1e-4,abs(r.y)<1e-4);t0=max(t0,min(ty.x,ty.y));t1=min(t1,max(ty.x,ty.y));
 /* the round of ground that has any */{let o=F.uCam.xz-A.at.xz;let a=dot(r.xz,r.xz);let b=dot(o,r.xz);let R=min(A.f.x+4.,21.);let q=b*b-a*(dot(o,o)-R*R);if(q<=0.){textureStore(oC,px,vec4f(0.));return;}let s=sqrt(q);t0=max(t0,(-b-s)/a);t1=min(t1,(-b+s)/a);}
 if(t1<=t0){textureStore(oC,px,vec4f(0.));return;}
 let dt=(t1-t0)/f32(STEPS);let j=blue(px,17);var tr=1.;var S=vec3f(0.);let md=F.uMoonDir;let ph=.45+hg(dot(r,md),.5)*6.;let amb=F.uSkyA*1.1+F.uSkyH*.9;let al=vec3f(.47,.385,.31);
 /* he is not lost in it */let hc=F.uSubj.xyz+vec3f(0.,.9,0.)-F.uCam;let ht=dot(hc,r);var hd=r*ht-hc;hd.y-=clamp(hd.y,-.9,.9);let see=1.-smoothstep(.45,1.5,length(hd));
 for(var i=0;i<STEPS;i++){let t=t0+(f32(i)+j)*dt;let p=F.uCam+r*t;let d=spot(p.xz);if(d.x<.004){continue;}let rr=distance(p.xz,A.at.xz);let y=p.y-floorAt(rr);let H=max(d.y,.1);if(y>H*1.9||y<-.25){continue;}
  let q=vec3f(p.x-d.z,p.y-F.uTime*.10,p.z-d.w);let b=cloud3(q*.16+.1);let n1=cloud3(q*.41+vec3f(b.r*.25,.2,b.g*.25));let n2=cloud3(q*1.17+n1.gr.xyx*.12);let n=b.r*.34+n1.g*.40+n2.r*.26;/* billows: thick below, torn above */let k=y/(H*(.35+1.5*smoothstep(.30,.70,n)));var den=d.x/H*(1.-smoothstep(.25,1.,k))*mix(.35,1.,smoothstep(.36,.62,n+.10*(1.-k)));den*=(1.-.88*see*step(t,ht+.5))*3.1;if(den<.003){continue;}
  /* what lies between here and the moon */let l=md.xz/max(md.y,.25);let up1=spot(p.xz+l*.55);let up2=spot(p.xz+l*1.5);let sh=exp(-1.5*(up1.x*smoothstep(1.5,.1,(y+.55)/max(up1.y,.1))*.55+up2.x*smoothstep(1.5,.1,(y+1.5)/max(up2.y,.1)))-den*.25);
  var c=waxIn(p)*(.055+.075*exp(-d.x*1.6));let M=cloud(p);if(M>.02){c+=F.uMoonCol*M*moonTap(p)*ph*.050*sh;}c+=amb*mix(.45,1.1,sat(y/H));
  for(var a=0;a<i32(F.uLA);a++){let D=L[a].p.xyz-p;let d2=dot(D,D);if(d2>L[a].c.w*L[a].c.w){continue;}let E1=L[a].c.rgb*atten(d2+.12,L[a].c.w);if(luma(E1)<.01){continue;}c+=E1*(.030+.05*hg(-dot(D/sqrt(d2),r),.45))*shTap(a,p,.04);}
  let e=1.-exp(-den*dt);S+=tr*al*c*e;tr*=1.-e;if(tr<.02){tr=0.;break;}}
 textureStore(oC,px,ok4(vec4f(S,1.-tr)));}
