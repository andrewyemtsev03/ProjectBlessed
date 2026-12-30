//#use sprite
// DEATH, the spirit of the Chaos Harvester (js/unique/harvester-death.js), as the eye sees him: no robe and no body, only smoke that stands in the shape of one. The ray walks through him on half the pixels each way, as through the smoke of the Cinder Maw (maw-blast.wgsl). He is lit by the lanterns and the sky and shines himself only where embers and threads of lightning run deep inside
// Everything is reckoned in his own measure: his height is 1, the ground near 0, x to his left, z the way he looks
struct Sp{x:vec4f,y:vec4f,z:vec4f,/* world to him */i:vec4f,/* 0..1 how much of him is there, seconds, metres of his height, 1 = with bones */n:vec4f,/* how far the hood is turned, how bright he burns up, where the ground lies, how far his head is thrown back */
 v:vec4f,/* how his tail is dragged */sl:vec4f,sr:vec4f,el:vec4f,er:vec4f,hl:vec4f,hr:vec4f,/* shoulders, elbows, fists */k:vec4f,/* the haft */a:vec4f,b:vec4f}// the box he is in
@bind var<uniform> A:Sp;
@bind var<uniform> CH:array<vec4f,8>;// js/maw-fx.js: core hot body deep edge smoke soot glow
struct O{@builtin(position) p:vec4f,@location(0) w:vec3f,@location(1) @interpolate(flat) c0:vec3f,@location(2) @interpolate(flat) d0:vec3f,@location(3) @interpolate(flat) c1:vec3f,@location(4) @interpolate(flat) d1:vec3f,@location(5) @interpolate(flat) s:vec3f}
fn out3(q:vec3f)->vec3f{/* a way of his in the world */return (A.x.xyz*q.x+A.y.xyz*q.y+A.z.xyz*q.z)*A.i.z;}
fn into(p:vec3f)->vec3f{let q=vec4f(p,1.);return vec3f(dot(A.x,q),dot(A.y,q),dot(A.z,q));}
fn back(q:vec3f)->vec3f{let m=A.i.z*A.i.z;return ((q.x-A.x.w)*A.x.xyz+(q.y-A.y.w)*A.y.xyz+(q.z-A.z.w)*A.z.xyz)*m;}
// what the lamps send to a place, and from where most of it comes
struct Li{c:vec3f,d:vec3f}
fn lamps(p:vec3f)->Li{var c=vec3f(0.);var d=vec3f(0.);for(var i=0;i<i32(F.uLN);i++){let D=L[i].p.xyz-p;let d2=dot(D,D);let rg=L[i].c.w;if(d2>rg*rg){continue;}let E=L[i].c.rgb*atten(d2+.35,rg)*(.35+.65*shTap(i,p,.10));c+=E;d+=D/sqrt(d2+.01)*luma(E);}return Li(c,d/max(luma(c),1e-4));}
@vertex fn vs(@builtin(vertex_index) v:u32)->O{let f=v/6u;let q=corner(v%6u);let s=select(-1.,1.,f<3u);let a=f%3u;var e=vec3f(0.);e[a]=s;e[(a+1u)%3u]=q.x*s;e[(a+2u)%3u]=q.y;let w=back((A.a.xyz+A.b.xyz)*.5+(A.b.xyz-A.a.xyz)*.5*e);var o:O;o.p=F.uVPn*vec4f(w,1.);o.w=w;
 let l0=lamps(back(vec3f(0.,.16,.05)));let l1=lamps(back(vec3f(0.,.80,.05)));let u=normalize(F.uMoonDir*.6+vec3f(0.,.8,0.));o.c0=l0.c;o.c1=l1.c;o.d0=vec3f(dot(A.x.xyz,l0.d),dot(A.y.xyz,l0.d),dot(A.z.xyz,l0.d))*A.i.z;o.d1=vec3f(dot(A.x.xyz,l1.d),dot(A.y.xyz,l1.d),dot(A.z.xyz,l1.d))*A.i.z;o.s=vec3f(dot(A.x.xyz,u),dot(A.y.xyz,u),dot(A.z.xyz,u))*A.i.z;return o;}
fn smin(a:f32,b:f32,k:f32)->f32{let h=sat(.5+.5*(b-a)/k);return mix(b,a,h)-k*h*(1.-h);}
fn cap(p:vec3f,a:vec3f,b:vec3f,r0:f32,r1:f32)->f32{let v=b-a;let h=sat(dot(p-a,v)/max(dot(v,v),1e-5));return length(p-a-v*h)-mix(r0,r1,h);}
fn egg(p:vec3f,r:vec3f)->f32{let k=length(p/r);return (k-1.)*min(r.x,min(r.y,r.z))*mix(1.,1.25,sat(k-1.));}
fn hood(p:vec3f)->vec3f{let q=p-vec3f(0.,.80,.0);let c=cos(A.n.x);let s=sin(A.n.x);let h=vec3f(q.x*c-q.z*s,q.y,q.x*s+q.z*c);let u=cos(A.n.w);let v=sin(A.n.w);return vec3f(h.x,h.y*u+h.z*-v,h.y*v+h.z*u);}// into the hood, which turns and nods by itself; its neck is 0
// four fingers round the haft, and the ball of the hand
fn fist(p:vec3f,h:vec3f,w:vec3f)->f32{let q=p-h;let a=dot(q,A.k.xyz);let r=length(q-A.k.xyz*a);let j=a-clamp(round(a/.0165-.5)+.5,-1.5,1.5)*.0165;return smin(length(vec2f(r-.019,j))-.0092,cap(p,h+(w-h)*.35,w,.017,.022),.012);}
// tatters of black cloth that the smoke carries along: from either shoulder, the nape and the hip
fn rags(p:vec3f)->f32{var d=9.;for(var i=0;i<4;i++){let j=f32(i);let sd=select(-1.,1.,(i&1)==0);let a=vec3f(sd*mix(.150,.105,step(1.5,j)),mix(.735,.43,step(1.5,j)),-.075);let w=normalize(vec3f(sd*(.62-.10*j),.34-.24*j,-.80))-vec3f(A.v.x,0.,A.v.z)*.8;let l=.235+.035*sin(j*2.3);let k=normalize(w);let q=p-a;let t=dot(q,k);if(t<-.06||t>l+.06){d=min(d,max(-t,t-l)+.004);continue;}let h=t/l;let u=normalize(cross(k,vec3f(sd*.4,1.,0.)));let n=cross(u,k);let c=sin(t*19.-A.i.y*(3.1+j*.4)+j*2.)*.030*h+sin(t*41.-A.i.y*4.7+j)*.008*h;let e=dot(q,n)-c;let b=dot(q,u)-sin(t*13.-A.i.y*2.3+j)*.022*h;/* narrower to its end, and torn along the edge */let r=.021*(1.-.75*h)+.004*sin(t*170.+j*3.)+.003*sin(t*77.);d=min(d,max(max(abs(b)-r,abs(e)-.0042),max(-t,t-l))*.8);}return d;}
struct Sh{d:f32,/* how far outside of him, below 0 within */t:f32,/* how torn he is here */f:f32,/* face */o:f32}// how open to the sky: the inside of the hood is not
fn shape(p0:vec3f)->Sh{var p=p0;let lo=smoothstep(.66,0.,p.y);p-=vec3f(A.v.x,0.,A.v.z)*lo*lo;p.z+=.11*lo*lo;p.x+=.030*sin(A.i.y*1.7+p.y*9.)*lo;p.z+=.026*sin(A.i.y*1.3+p.y*7.+1.)*lo;
 let y=p.y;let r=mix(mix(.172,.140,smoothstep(.0,.42,y)),.200,smoothstep(.46,.73,y));var d=max(length(vec2f(p.x,p.z*1.30))-r-.035*smoothstep(.22,-.02,y),(y-.775)*.8)*.92;
 d=smin(d,cap(p,vec3f(-.165,.768,-.012),vec3f(.165,.768,-.012),.074,.074),.06);
 let h=hood(p);/* a high hood, its point fallen back */var g=egg(h-vec3f(0.,.108,-.004),vec3f(.110,.138,.146));g=smin(g,cap(h,vec3f(0.,.175,-.045),vec3f(0.,.232,-.135),.056,.012),.05);/* folds of it lie round the neck */g=smin(g,length(vec2f(length(h.xz*vec2f(.88,1.))-.108,h.y+.012))-.046,.045);d=smin(d,g,.040);
 /* and a hollow in it, where the face is */let m=h-vec3f(0.,.100,.096);let hole=egg(m,vec3f(.064,.092,.120));d=max(d,-hole);
 var fc=9.;if(A.i.w<.5){let f=h-vec3f(0.,.108,.026);fc=egg(f-vec3f(0.,.016,0.),vec3f(.046,.050,.050));fc=smin(fc,egg(f-vec3f(0.,-.034,.010),vec3f(.029,.036,.036)),.022);let ax=vec3f(abs(f.x),f.yz);fc=max(fc,-(length((ax-vec3f(.0195,.006,.050))*vec3f(.9,1.1,.7))-.0160));fc=max(fc,-(length((ax-vec3f(.003,-.018,.050))*vec3f(1.2,.8,.7))-.0080));fc+=.0035*smoothstep(-.030,-.036,f.y)*smoothstep(-.060,-.052,f.y)*sin(f.x*620.);}
 let rg=rags(p0);/* sleeves that open towards the hands */let wl=A.hl.xyz+normalize(A.el.xyz-A.hl.xyz)*.052;let wr=A.hr.xyz+normalize(A.er.xyz-A.hr.xyz)*.052;var s=min(cap(p0,A.sl.xyz,A.el.xyz,.066,.052),cap(p0,A.sr.xyz,A.er.xyz,.066,.052));s=smin(s,min(cap(p0,A.el.xyz,wl,.050,.034),cap(p0,A.er.xyz,wr,.050,.034)),.035);d=smin(d,s,.045);var t=mix(.74,.16,smoothstep(.45,.80,y));t=mix(t,.55,smoothstep(.05,-.03,s));
 if(A.i.w<.5){let q=min(fist(p0,A.hl.xyz,wl),fist(p0,A.hr.xyz,wr));if(q<.02){t=mix(t,.10,smoothstep(.02,.0,q));}d=min(d,q);}
 if(rg<.03){t=mix(t,.05,smoothstep(.02,.0,rg));}d=min(d,rg);return Sh(d,t,fc,mix(.05,1.,smoothstep(-.012,.026,hole)));}
// his smoke: long ropes of it, wound about him and always on their way up
struct De{f:f32,n1:f32,n2:f32,d:f32,face:f32,u:vec3f,t:f32}
fn twist(p:vec3f)->vec3f{let lo=smoothstep(.95,.1,p.y);let a=(p.y*2.6+.30*sin(p.y*5.-A.i.y*.7)-A.i.y*.16)*lo;let c=cos(a);let s=sin(a);return vec3f(p.x*c-p.z*s,p.y*.74-A.i.y*.060,p.x*s+p.z*c);}
fn dense(p:vec3f,s:Sh)->De{var u=twist(p);/* it curls: every current is bent by the next one */u+=.030*sin(u.yzx*vec3f(17.,13.,15.)+vec3f(A.i.y*.5,1.3,-A.i.y*.4));u+=.013*sin(u.zxy*vec3f(37.,31.,34.)+vec3f(2.,-A.i.y*.7,.6));let n1=cloud3(u*1.15+vec3f(.13,.41,.77)).r;let w=u+vec3f(n1-.64,(n1-.64)*.5,.64-n1)*.12;/* it swells in heaps with sharp creases between them: 0 in a crease */let n2=abs(cloud3(w*2.3+vec3f(0.,-A.i.y*.05,.3)).r-.64)*5.;
 let gone=1.-A.i.x;/* he comes and goes in great pieces, never in threads */let fine=s.t*(1.-.75*sat(gone*2.2));let f=-s.d/.034+((n1-.64)*5.0+(n2-.55)*2.3)*fine-gone*(4.6-(n1-.64)*17.)-smoothstep(.10,-.02,p.y-A.n.z)*.8;return De(f,n1,n2,s.d,s.f,w,fine);}
@fragment fn fs(o:O)->@location(0) vec4f{let eye=into(F.uCam);let rw=normalize(o.w-F.uCam);let rl=vec3f(dot(A.x.xyz,rw),dot(A.y.xyz,rw),dot(A.z.xyz,rw));let r=rl*A.i.z;/* a step of 1 is his height */let M=A.i.z;
 let far=linZ(textureLoad(tD,vec2i(o.p.xy/ceil(F.uOut*.5)*F.uRes),0))/max(dot(rw,fwd()),1e-3)/M;let iv=1./select(r,vec3f(1e-5),abs(r)<vec3f(1e-5));let u0=(A.a.xyz-eye)*iv;let u1=(A.b.xyz-eye)*iv;let mn=min(u0,u1);let mx=max(u0,u1);let t0=max(max(mn.x,max(mn.y,mn.z)),.05);let t1=min(min(mx.x,min(mx.y,mx.z)),far);if(t1<=t0){discard;}
 var tr=1.;var C=vec3f(0.);let ds=.0068;var t=t0+ds*blue(vec2i(o.p.xy),45);var first=99.;let T=A.i.y;/* a bolt runs through him now and then */let bo=floor(T*7.);let bolt=step(.62,hash1(bo*1.7))*(1.-fract(T*7.)*.7);
 var sky=(F.uSkyZ*.75+F.uSkyH*.45+F.uFlake*2.2)+F.uMoonCol*.10;sky=mix(sky,luma(sky)*vec3f(1.06,.94,1.22),.65);
 /* the two hollows */let hc=A.n.x;var et=array<vec2f,2>(vec2f(99.),vec2f(99.));for(var j=0;j<2;j++){var e=vec3f(select(-.0195,.0195,j==1),.113,.066);if(A.i.w>.5){e=vec3f(e.x*1.5,.109,.070);}let up=A.n.w;e=vec3f(e.x,e.y*cos(up)+e.z*sin(up),-e.y*sin(up)+e.z*cos(up));let q=vec3f(e.x*cos(hc)+e.z*sin(hc),e.y+.80,-e.x*sin(hc)+e.z*cos(hc))-eye;let k=dot(q,r);et[j]=vec2f(k,length(q-r*k));}
 for(var i=0;i<130;i++){if(t>=t1||tr<.02){break;}let p=eye+r*t;let s=shape(p);let dd=min(s.d,s.f);let reach=.118*s.t+.012;/* whole steps only, or the grain that hides them is lost where he begins */let st=ds*max(1.,floor((dd-reach)*.85/ds));
  for(var j=0;j<2;j++){let e=et[j];if(e.x>=t&&e.x<t+st&&e.x<far){let g=e.y;let fl=.75+.25*sin(T*5.3+f32(j)*.9)*sin(T*3.1);C+=tr*A.i.x*(CH[1].rgb*.34*exp(-g*g/mix(.000040,.000022,A.i.w))+CH[0].rgb*.10*exp(-g*g/.0000085)+CH[2].rgb*.14*exp(-g*g/mix(.00050,.00022,A.i.w)))*fl*(1.+A.n.y)*mix(.66,.34,A.i.w);}}
  if(dd>reach){t+=st;continue;}
  let D=dense(p,s);let n3=abs(cloud3(D.u*5.6+vec3f(0.,-T*.10,0.)).r-.64)*5.;let n4=abs(cloud3(D.u*13.+vec3f(.5,-T*.16,0.)).r-.64)*5.;let heap=sat(D.n2*.8+(n3-.5)*.30);var f=D.f+((n3-.55)*.95+(n4-.55)*.28)*(D.t*.85+.15);
  /* the face is only smoke that remembers one: it comes up and sinks again */let sur=.72+.28*sin(T*.9)*sin(T*.37+1.);let ff=(-s.f/.006+(n3-.55)*.7+(n4-.55)*.5)*A.i.x-(1.-A.i.x)*4.-.2;let fd=smoothstep(0.,1.4,ff)*sur;
  let d=max(smoothstep(0.,1.9,f),fd);if(d>.002){let al=1.-exp(-d*st*mix(82.,180.,sat(max(1.-s.t,fd))));
   /* lit side and dark side: is there less of him a little nearer to the light? */let g=smoothstep(.12,.82,p.y);let ld=mix(o.d0,o.d1,g);let q1=p+ld*.040;let q2=p+o.s*.044;let e1=dense(q1,shape(q1)).f;let e2=dense(q2,shape(q2)).f;let l1=sat(.07+(D.f-e1)*.36+(n3-.55)*.22);let l2=sat(.15+(D.f-e2)*.30+(n3-.55)*.22);let core=mix(.10,1.,exp(-max(D.f,0.)*.42))*mix(.18,1.,smoothstep(.02,.55,heap))*s.o;
   var warm=mix(o.c0,o.c1,g);warm=mix(warm,vec3f(luma(warm)),.62);/* black smoke stays black beside a candle */warm/=1.+luma(warm)*.55;var alb=mix(vec3f(.0050,.0047,.0078),vec3f(.0330,.0320,.0530),smoothstep(.15,.95,heap));alb=mix(alb,vec3f(.030,.027,.030),fd*step(D.f,1.));var c=alb*(warm*l1*l1*1.25+sky*l2*l2*4.0)*core;/* thin smoke lets the light through */c+=alb*(warm*.10+sky*.45)*s.o*exp(-max(f,0.)*1.6);
   /* embers: thin threads where two currents of the smoke meet, only here and there, deeper in */let v=D.n2+(n3-.3)*.14;let patch_=smoothstep(.625,.705,D.n1)*smoothstep(-.2,1.2,f)*smoothstep(.99,.70,p.y);let thr=smoothstep(.62,.02,v);let ember=patch_*thr*thr*thr*(.55+.45*sin(T*2.1+p.y*21.+p.x*13.));
   let zap=bolt*smoothstep(.013,.0,abs(D.n1-.60-.10*hash1(bo)+(n3-.55)*.03))*smoothstep(.5,2.5,f)*step(p.y,.78);
   let vi=vec3f(.23,.045,.52);c+=(vi*1.7+CH[1].rgb*.14)*ember+vi*(.030+.050*smoothstep(.40,.0,p.y))*patch_*exp(-max(f,0.)*.4)*smoothstep(.8,.1,D.n2)+(CH[1].rgb*.22+vi*1.1)*zap;
   /* a breath of violet where he frays */c+=vi*.0065*smoothstep(1.3,.1,f)*smoothstep(.35,.05,D.n2);c+=(CH[2].rgb*.16+CH[1].rgb*.03)*(1.-A.i.x)*A.i.x*2.*smoothstep(1.6,.0,f);
   if(al>.02&&first>90.){first=t;}C+=tr*al*c;tr*=1.-al;}
  t+=st;}
 let al=1.-tr;if(al<.004&&C.r+C.b<.0005){discard;}
 /* where the hero stands behind him, he is seen through him */let hc_=F.uDraft.xyz+vec3f(0.,.95,0.)-F.uCam;let k=dot(hc_,rw);var d3=rw*k-hc_;d3.y-=clamp(d3.y,-.8,.8);let hide=1.-.90*(1.-smoothstep(.60,1.50,length(d3)))*step(first*M,k+1.2);return vec4f(C,al)*hide;}
