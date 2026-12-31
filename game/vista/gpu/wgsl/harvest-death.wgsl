//#use sprite harvest-now
// THE GREAT SCYTHE OF SHADOW, which the Chaos Harvester calls up (js/unique/harvester-spirit.js): no figure, only a haft and one giant blade of darkness, as long as the reach of the rules. It gathers from the hero's hands outward, swings with his blow, drags a veil of itself behind it and tears away
// The ray walks through it on every other pixel. It is black at its heart; along the edge that cuts Chaos burns, hard and thin, and that light runs a little way into the blade
@bind var tS:texture_3d<f32>;// harvest-noise.wgsl
struct O{@builtin(position) p:vec4f,@location(0) w:vec3f,@location(1) @interpolate(flat) c0:vec3f,@location(2) @interpolate(flat) d0:vec3f,@location(3) @interpolate(flat) c1:vec3f,@location(4) @interpolate(flat) d1:vec3f,@location(5) @interpolate(flat) s:vec3f}
struct Out{@location(0) c:vec4f,@location(1) z:vec4f}// colour; how far away, times how much of it there is
const VI=vec3f(.25,.040,.60);const HOT=vec3f(1.55,.30,2.3);
fn n4(u:vec3f,l:f32)->vec4f{return textureSampleLevel(tS,sRep,u,l);}
fn into(p:vec3f)->vec3f{let q=vec4f(p,1.);return vec3f(dot(A.x,q),dot(A.y,q),dot(A.z,q));}
fn turn(v:vec3f)->vec3f{return vec3f(dot(A.x.xyz,v),dot(A.y.xyz,v),dot(A.z.xyz,v))*A.i.z;}
fn back(q:vec3f)->vec3f{let m=A.i.z*A.i.z;return ((q.x-A.x.w)*A.x.xyz+(q.y-A.y.w)*A.y.xyz+(q.z-A.z.w)*A.z.xyz)*m;}
struct Li{c:vec3f,d:vec3f}
fn lamps(p:vec3f)->Li{var c=vec3f(0.);var d=vec3f(0.);for(var i=0;i<i32(F.uLN);i++){let D=L[i].p.xyz-p;let d2=dot(D,D);let rg=L[i].c.w;if(d2>rg*rg){continue;}let E=L[i].c.rgb*atten(d2+.35,rg)*(.35+.65*shTap(i,p,.10));c+=E;d+=D/sqrt(d2+.01)*luma(E);}
 /* black smoke stays black beside a candle */let l=luma(c);c=mix(c,vec3f(l),.62)/(1.+l*.95);return Li(c,d/max(length(d),1e-4));}
fn cold()->vec3f{let s=F.uSkyZ*.75+F.uSkyH*.45+F.uFlake*2.2+F.uMoonCol*.10;let l=luma(s);/* and in the sun he stays as dark as by night */return mix(s,l*vec3f(1.02,.95,1.12),.86)*1.35/(1.+l*1.7);}
@vertex fn vs(@builtin(vertex_index) v:u32)->O{let f=v/6u;let q=corner(v%6u);let s=select(-1.,1.,f<3u);let a=f%3u;var e=vec3f(0.);e[a]=s;e[(a+1u)%3u]=q.x*s;e[(a+2u)%3u]=q.y;let w=back((A.a.xyz+A.b.xyz)*.5+(A.b.xyz-A.a.xyz)*.5*e);var o:O;o.p=F.uVPn*vec4f(w,1.);o.w=w;
 let l0=lamps(back(vec3f(.35,.15,0.)));let l1=lamps(back(vec3f(.80,.10,0.)));o.c0=l0.c;o.c1=l1.c;o.d0=turn(l0.d);o.d1=turn(l1.d);o.s=turn(normalize(F.uMoonDir*.7+vec3f(0.,.7,0.)));return o;}
fn ropes(u:vec3f,l:f32)->f32{return n4(u*.42+vec3f(.7,.2,.4),l).b*.62+n4(u,l).b*.27+n4(u*2.35+vec3f(.31,.17,.53),l).b*.11;}
struct Sh{d:f32,/* how far to it */far:f32,/* behind the edge that cuts */k:f32,/* 0 the hero .. 1 its point */w:f32,/* how broad it is there */z:f32,th:f32}
// the haft runs straight out from the hero and lags behind; from its head the blade curves forward to the point. SCYTHE_HOOK radians (harvester-spirit.js, along: the same line)
const SCYTHE_HOOK=.60;const SCYTHE_HEAD=.44;
fn shape(p:vec3f)->Sh{let r=length(p.xy);let t=max(0.,(r-SCYTHE_HEAD)/(1.-SCYTHE_HEAD));let an=atan2(p.y,p.x)-SCYTHE_HOOK*(1.-t*t);let sl=r*2.*SCYTHE_HOOK*t/(1.-SCYTHE_HEAD);let far=an*r/sqrt(1.+sl*sl);let bl=smoothstep(SCYTHE_HEAD-.05,SCYTHE_HEAD+.05,r);let w=mix(.030,.235*pow(max(1.-t,0.),.70)*(1.-.40*exp(-t*t*60.)),bl);
 /* a blade is a wedge: nothing at its edge, stout at its back */let in_=sat(far/max(w,.004));let th=mix(.015,mix(.0030,.026*(1.-.45*t),smoothstep(0.,.6,in_)),bl);let veil=r*A.n.z*smoothstep(.10,.55,r)*smoothstep(1.,.82,r);/* and it runs out into a point */let pt=smoothstep(.80,1.,r);let a=vec2f(max(-far,far-w)+pt*pt*.007,abs(p.z));let d=length(max(a,vec2f(0.)))-th;let v=length(max(vec2f(max(-far,far-w-veil),abs(p.z)-.020*smoothstep(0.,.06,veil)),vec2f(0.)))-.004;
 return Sh(max(min(d,select(9.,v,veil>.004)),r-1.01),far,r,w,d,th);}
fn hide(rw:vec3f,at:f32)->f32{/* never over the hero */let h=F.uDraft.xyz+vec3f(0.,.95,0.)-F.uCam;let k=dot(h,rw);var d=rw*k-h;d.y-=clamp(d.y,-.85,.75);return 1.-.97*(1.-smoothstep(.34,.72,length(d)))*step(at,k+1.2);}
// only every other pixel is walked, as on a chessboard: which one of the whole picture this is, and the way the eye looks through it (the rest: harvest-front.wgsl)
fn at(p:vec4f)->vec2f{let y=i32(p.y);return vec2f(f32(i32(p.x)*2+(y&1))+.5,p.y);}
fn way(q:vec2f)->vec3f{let n=(q/F.uRes*2.-1.)*vec2f(1.,-1.);let v=vec3f(n.x/F.uP[0].x,n.y/F.uP[1].y,-1.);return normalize(vec3f(dot(F.uV[0].xyz,v),dot(F.uV[1].xyz,v),dot(F.uV[2].xyz,v)));}
fn seen(q:vec2f,rw:vec3f)->f32{return linZ(textureLoad(tD,vec2i(q),0))/max(dot(rw,fwd()),1e-3);}
@fragment fn fs(o:O)->Out{let px=at(o.p);let eye=into(F.uCam);let rw=way(px);let r=turn(rw);let M=A.i.z;let far=seen(px,rw)/M;let iv=1./select(r,vec3f(1e-5),abs(r)<vec3f(1e-5));let u0=(A.a.xyz-eye)*iv;let u1=(A.b.xyz-eye)*iv;let mn=min(u0,u1);let mx=max(u0,u1);let t0=max(max(mn.x,max(mn.y,mn.z)),.05);let t1=min(min(mx.x,min(mx.y,mx.z)),far);if(t1<=t0){discard;}
 var tr=1.;var C=vec3f(0.);var Z=0.;let len=length(r);let ds=.0055/len;var t=t0+ds*blue(vec2i(px),45);let T=A.i.y;let S=cold();let l=.4;let hit=A.i.w;let burn=.26+.95*hit+.55*A.n.y;let reach=.030;
 for(var i=0;i<72;i++){if(t>=t1||tr<.02){break;}let p=eye+r*t;/* its outline is never quite still */let wb=n4(vec3f(p.x*.9-T*.13,p.y*.9,p.z*.9+T*.05),1.);let q=p+(vec3f(wb.a,wb.r,wb.g)-.45)*vec3f(.020,.034,.022)*smoothstep(.05,.4,length(p.xy));let s=shape(q);if(s.d>reach){t+=max(ds,(s.d-reach*.7)*.62/len);continue;}
  let b=max(s.far-s.w,0.)/max(s.k*A.n.z*smoothstep(1.,.82,s.k),.02);/* how far back in the veil */let v=vec3f(s.k*2.3+wb.a*.22,(s.far*.55-T*.05)*1.1,p.z*2.4+.3);let h=ropes(v,l);let h1=n4(v*vec3f(3.1,1.7,3.)+vec3f(.2,-T*.1,.5),l).b;
  /* it grows out from the hands to the point, and when it is done it is eaten through and blown off */let gone=select(sat(1.12-A.i.x*1.12+(h-.35)*.7*(1.-A.i.x)),1.-sat(A.i.x*2.5-s.k*1.35+(wb.r-.5)*.5),A.n.x>.5);
  let solid=(-s.z+((h-.30)*1.1+(h1-.4)*.5)*s.th)/(.0022+s.th*.22);let veil=(h-.16-.34*b)*9.*step(s.w,s.far)+(h1-.4)*2.4-(abs(p.z)/.026)*.8-b*1.4-smoothstep(.82,.95,s.k)*7.;var f=max(solid,select(-3.,veil,A.n.z>.01&&s.far>s.w*.6))-gone*(4.+(.6-h)*9.)-smoothstep(.17,.04,s.k+(h-.35)*.10)*4.5;
  if(f>0.){let den=mix(130.,420.,sat(solid*.5))*smoothstep(0.,1.4,f);let al=1.-exp(-den*ds*len);let ld=normalize(mix(o.d0,o.d1,s.k)+1e-4);let warm=mix(o.c0,o.c1,s.k);let thin=1.-sat(f*.4);
   let g=ropes(v+vec3f(.05,.03,0.),l)-h;/* its skin catches only a thread of the lanterns and of the sky */var c=vec3f(.0016,.0013,.0024)+vec3f(.020,.017,.023)*(warm*.8+S*2.2)*thin*sat(.35+g*5.);c/=1.+luma(c)*6.;
   /* the light of the edge, and how it runs into the blade along its strands */let on=mix(.12*smoothstep(.06,.20,s.k),1.,smoothstep(SCYTHE_HEAD-.10,SCYTHE_HEAD+.10,s.k));let e=max(s.far,0.);let line=exp(-e*e/.000042)*on;let run=exp(-e/mix(.016,.006,smoothstep(.7,1.,s.k)))*on*smoothstep(.30,.62,h1+.15*line);c+=((HOT*2.1+vec3f(1.1,.5,1.5)*hit)*line+(VI*1.25+HOT*.12)*run)*burn;
   /* the veil still smoulders where it parts */let sm=smoothstep(.50,.24,h)*smoothstep(0.,.10,b)*smoothstep(1.,.25,b)*step(s.w,s.far);c+=(VI*.40+HOT*.05)*sm*(.10+.90*hit);
   C+=tr*al*c;Z+=tr*al*t;tr*=1.-al;}
  t+=ds*select(1.,1.8,f>2.5||f<-3.);}
 let al=1.-tr;if(al<.003){discard;}let h=hide(rw,Z/max(al,1e-3)*M);return Out(vec4f(C,al)*h,vec4f(Z*M*h,0.,0.,al*h));}
