//#use sprite harvest-now
// DEATH, the spirit of the Chaos Harvester (js/unique/harvester-spirit.js): no figure at all. Darkness that has weight: it wells up out of the ground behind the hero, leans over him like a wave that does not break, and never has the same outline twice. Only for the blow does it throw out one limb, as far as the blade of the rules goes (`limb`)
// The ray walks through him on every other pixel. He takes light away: deep in him nothing comes back; toward his skin he thins out, and what stands behind him is seen through him, dimmed and bent (harvest-over.wgsl). Only the backs of his billows catch a little of the sky and of the lanterns; the violet is far inside, and along the edge that cuts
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
 let l0=lamps(back(vec3f(0.,.16,.05)));let l1=lamps(back(vec3f(0.,.80,.05)));o.c0=l0.c;o.c1=l1.c;o.d0=turn(l0.d);o.d1=turn(l1.d);o.s=turn(normalize(F.uMoonDir*.7+vec3f(0.,.7,0.)));return o;}
fn smin(a:f32,b:f32,k:f32)->f32{let h=sat(.5+.5*(b-a)/k);return mix(b,a,h)-k*h*(1.-h);}
// the middle of him at a height, and how thick he is there. He sways by himself, and toward the top he leans
fn mid(y:f32)->vec2f{let T=A.i.y;let up=smoothstep(.30,1.,y);return vec2f(.060*sin(y*4.3+T*.62)+.035*sin(y*9.1-T*.41+1.),-.045+.045*sin(y*3.7-T*.5+2.))+A.le.xz*up*up*.34+A.v.xz*(1.-y)*(1.-y);}
fn girth(y:f32)->f32{return .130+.130*exp(-y*y*26.)+.075*smoothstep(.22,.60,y)-.26*smoothstep(.66,1.04,y);}
fn mass(p:vec3f)->f32{return max((length(p.xz-mid(p.y))-girth(p.y))*.85,-p.y-.02);}
struct Sh{d:f32,/* how far to him */e:f32,/* nearness to the cutting edge */l:f32,/* how much of this is the limb */m:vec2f}/* and where in it: out along it, behind its edge */
// the limb: a crescent that lies in the plane of the swing. What it gives: how far to it | nearness to the edge that cuts | how far out along it 0..1 | how far behind the edge 0..1
fn limb(p:vec3f)->vec4f{let q=p-A.lc.xyz;let x=dot(q,A.lu.xyz);let y=dot(q,A.lb.xyz);let z=dot(q,A.ln.xyz);let r=length(vec2f(x,y));let R=A.lc.w*mix(.25,1.,A.lu.w);let k=sat(r/R);/* hooked: its point runs on ahead of its arm */let an=atan2(y,x)-.42*sin(PI*k)*k;
 let far=an*r;let w=r*A.lb.w*smoothstep(0.,.42,k)*(1.-.35*k)+.02;/* an arm where it leaves him, a blade where it cuts, a veil behind */let th=mix(.135,.016,pow(k,.62))*A.lu.w*smoothstep(1.02,.90,k);let back=sat(far/w);let half_=th*mix(1.,.45,smoothstep(0.,.5,back));let a=vec2f(max(-far,far-w)+min(th,.05),abs(z));
 return vec4f(max(length(max(a,vec2f(0.)))-half_,r-R)*.72,abs(far+th*.35)+max(0.,.40-k)*.5+abs(z)*.6+max(0.,r-R*.98),k,back);}
fn shape(p0:vec3f)->Sh{let T=A.i.y;var p=p0;/* he drains away: what is left of him sinks together and runs out */if(A.n.x<.5){let f=max(A.i.x,.05);p.y/=mix(1.,f,.85);let o=mid(p.y);p=vec3f(o.x+(p.x-o.x)*mix(.62,1.,f),p.y,o.y+(p.z-o.y)*mix(.62,1.,f));}
 /* great slow heaves of the whole: this is what never lets him have an outline */let g=n4(p*vec3f(.52,.40,.52)+vec3f(.13,-T*.030,.37),1.);let g2=n4(p*vec3f(1.05,.8,1.05)+vec3f(.6,-T*.060,.1),1.);let h=vec3f(g.a-.5,(g.r-.45)*.4,g2.a-.5);let u=p+h*vec3f(.36,.20,.36)*smoothstep(-.05,.35,p.y);
 var d=mass(u)-(g.r-.45)*.10-(g2.r-.45)*.06;
 /* arms of him that wind up about the whole and part from it above: five, none like the other, and his top is made of nothing else */{let c=mid(u.y);let e=u.xz-c;let l=length(e);let a=atan2(e.x,e.y)-u.y*3.4+T*.36;let n=round(a/1.2566);let s=fract(sin(n*12.9+4.)*43.7);let o=a-n*1.2566;let ro=girth(u.y)*.80+.03+.24*smoothstep(.55,1.2,u.y)*(.25+s);let top=.80+.36*s;let th=(.040+.050*s)*smoothstep(top+.10,.45,u.y)*smoothstep(-.1,.4,u.y);let t=length(vec2f(l-ro,o*max(l,.05)*.86))-th;d=smin(d,max(t*.62,u.y-top-.1),.10);}
 var e=9.;var li=0.;var lm=vec2f(0.);if(A.lu.w>.02){let m=limb(p0+h*.12);li=smoothstep(.04,-.04,m.x-d);d=smin(d,m.x,.09);e=m.y;lm=m.zw;}
 return Sh(d,e,li,lm);}
fn ropes(u:vec3f,l:f32)->f32{return n4(u*.42+vec3f(.7,.2,.4),l).b*.62+n4(u,l).b*.27+n4(u*2.35+vec3f(.31,.17,.53),l).b*.11;}
// billows: great ones with small ones on them, and strands only where he frays
fn heap(u:vec3f,l:f32)->f32{return n4(u*vec3f(.40,.30,.40)+vec3f(.7,.2,.4),l).r*.62+n4(u*vec3f(.60,.42,.60)+vec3f(.1,.6,.3),l).g*.38;}
struct De{f:f32,h:f32,k:vec4f,u:vec3f,g:f32}
// how deep inside him this is, after billows and strands have been cut into it
fn dense(p:vec3f,s:Sh,l:f32)->De{let T=A.i.y;let a=p.y*2.2-T*.20;let c=cos(a);let z=sin(a);let w=vec3f(p.x*c-p.z*z,p.y-T*.070,p.x*z+p.z*c)+A.w.xyz*max(s.d+.03,0.)*1.1;let k=n4(w*.95+vec3f(.1,.4,.7),l);let v=(w+vec3f(k.a-.5,(k.r-.5)*.5,.5-k.a)*.24)*2.35;let h=heap(v,l);
 /* he wells up out of the ground, the height of him last */let gone=select(0.,1.-sat(A.i.x*2.1-max(p.y,0.)*1.05+(k.r-.5)*.5),A.n.x>.5)*(1.-s.l)+select(sat(1.2-A.i.x*2.4),0.,A.n.x>.5);
 let wd=mix(.016,.060,smoothstep(.40,.70,k.a));var f=(-s.d+(k.r-.40)*.125+(h-.36)*.150)/wd-gone*(6.+(.5-h)*16.);f-=smoothstep(.03,-.02,p.y)*3.+smoothstep(.62,1.22,p.y)*(.5+(.6-h)*3.)+smoothstep(.98,1.14,p.y)*3.;
 /* the limb is drawn out along its way: long strands that part from each other the farther they hang behind */if(s.l>.01){let q=p-A.lc.xyz;let r=s.m.x*A.lc.w;let v2=vec3f(r*.62+k.a*.10,s.m.y*.42+T*.10,dot(q,A.ln.xyz)*1.5+.3);let h2=ropes(v2*1.9,l);let b=s.m.y;let f2=(-s.d+(h2-.30)*mix(.030,.110,b))/mix(.010,.030,b)-b*b*2.2+.7;f=mix(f,f2,s.l);if(s.l>.5){return De(f,h2,k,v2*1.9,gone);}}return De(f,h,k,v,gone);}
fn hide(rw:vec3f,at:f32)->f32{/* where the hero stands behind him, he is seen through him */let h=F.uDraft.xyz+vec3f(0.,.95,0.)-F.uCam;let k=dot(h,rw);var d=rw*k-h;d.y-=clamp(d.y,-.8,.62);return 1.-.78*(1.-smoothstep(.30,.62,length(d)))*step(at,k+1.2);}
// only every other pixel is walked, as on a chessboard: which one of the whole picture this is, and the way the eye looks through it (the rest: harvest-front.wgsl)
fn at(p:vec4f)->vec2f{let y=i32(p.y);return vec2f(f32(i32(p.x)*2+(y&1))+.5,p.y);}
fn way(q:vec2f)->vec3f{let n=(q/F.uRes*2.-1.)*vec2f(1.,-1.);let v=vec3f(n.x/F.uP[0].x,n.y/F.uP[1].y,-1.);return normalize(vec3f(dot(F.uV[0].xyz,v),dot(F.uV[1].xyz,v),dot(F.uV[2].xyz,v)));}
fn seen(q:vec2f,rw:vec3f)->f32{return linZ(textureLoad(tD,vec2i(q),0))/max(dot(rw,fwd()),1e-3);}
@fragment fn fs(o:O)->Out{let px=at(o.p);let eye=into(F.uCam);let rw=way(px);let r=turn(rw);let M=A.i.z;let far=seen(px,rw)/M;let iv=1./select(r,vec3f(1e-5),abs(r)<vec3f(1e-5));let u0=(A.a.xyz-eye)*iv;let u1=(A.b.xyz-eye)*iv;let mn=min(u0,u1);let mx=max(u0,u1);let t0=max(max(mn.x,max(mn.y,mn.z)),.05);let t1=min(min(mx.x,min(mx.y,mx.z)),far);if(t1<=t0){discard;}
 var tr=1.;var C=vec3f(0.);var Z=0.;let ds=.0085;var t=t0+ds*blue(vec2i(px),45);let T=A.i.y;let S=cold();let l=clamp(log2(t0*M*F.uOut.y/(F.uP[1].y*.5*F.uOut.y*F.uOut.y)*128.*2.4/M),0.,2.);let beat=.75+.25*sin(T*2.3)*sin(T*1.1+.6)+A.i.w*.9+A.n.y*.8;let reach=.090;
 for(var i=0;i<120;i++){if(t>=t1||tr<.02){break;}let p=eye+r*t;let s=shape(p);if(s.d>reach){t+=max(ds,(s.d-reach*.8)*.85);continue;}
  let D=dense(p,s,l);if(D.f<-1.6){t+=ds*(1.2+min(-D.f-1.6,4.)*.5);continue;}
  let c1=n4(D.u*2.1+vec3f(0.,-T*.12,0.),l);let rim=smoothstep(2.2,-1.0,D.f);let f=D.f+(c1.b-.42)*mix(.7,2.4,rim)-rim*pow(1.-D.h,2.)*1.1;let d=smoothstep(-.10,1.6,f);let haze=smoothstep(-1.6,.6,D.f)*(1.-s.l*.6);
  if(d+haze>.004){/* thin as breath at his skin, and in the deep of him black; between that he is torn: places where one sees far into him */let hole=smoothstep(.30,.62,D.k.b*.5+D.h*.5);let al=1.-exp(-haze*haze*ds*9.-d*ds*mix(mix(9.,40.,s.l),mix(60.,230.,max(hole,s.l)),smoothstep(.3,mix(3.6,2.2,s.l),f)));let g=smoothstep(.12,.82,p.y);let ld=normalize(mix(o.d0,o.d1,g)+1e-4);
   var c=vec3f(0.);if(al*tr>.004){/* the back of a billow is lit from where the light comes and throws its shade on the next */let h0=D.h;let h1=heap(D.u+ld*.16,l);let h2=heap(D.u+o.s*.16,l);let m0=mass(p);let e1=mass(p+ld*.06)-m0;let e2=mass(p+o.s*.06)-m0;let li=(D.h-.45)*1.2+(c1.b-.4)*.25;
    let l1=sat(.22+(h0-h1)*4.2+li)*sat(.40+e1*11.);let l2=sat(.20+(h0-h2)*4.4+li)*sat(.42+e2*11.);let cr=smoothstep(.16,.70,D.h*.7+c1.b*.3);let deep=exp(-max(f,0.)*.42);let ao=mix(.10,1.,cr)*mix(.05,1.,deep);let warm=mix(o.c0,o.c1,g);
    c=mix(vec3f(.0030,.0027,.0042),vec3f(.040,.035,.049),cr)*(warm*l1*l1*2.0+S*l2*l2*14.)*ao;c+=vec3f(.016,.014,.020)*(warm*.12+S*.9)*rim*.9*(.25+.75*l2);c/=1.+luma(c)*5.;
    /* far down in the creases something of Chaos goes on burning */let pl=smoothstep(.54-.14*A.i.w,.72,D.k.a+.05*sin(T*.7+p.y*5.));let ve=smoothstep(.40,.10,D.h)*smoothstep(.7,2.4,f);c+=(VI*.55+HOT*.35*ve)*ve*pl*beat*.65*(1.-s.l);
    /* and along the edge that cuts */let ed=exp(-s.e*s.e/.00050)*s.l*A.i.w;c+=(VI*1.5+HOT*1.2*smoothstep(.35,.75,c1.b))*ed*(.8+A.n.y*.5);}
   C+=tr*al*c;Z+=tr*al*t;tr*=1.-al;}
  t+=ds*mix(1.,1.9,sat(f*.18));}
 let al=1.-tr;if(al<.003){discard;}let h=hide(rw,Z/max(al,1e-3)*M);return Out(vec4f(C,al)*h,vec4f(Z*M*h,0.,0.,al*h));}
// ---- the pool under him: a low bank of the same smoke that runs out over the ground and turns about his foot
@vertex fn vp(@builtin(vertex_index) v:u32)->O{let q=corner(v%6u);let f=v/6u;let s=select(-1.,1.,f<3u);let a=f%3u;var e=vec3f(0.);e[a]=s;e[(a+1u)%3u]=q.x*s;e[(a+2u)%3u]=q.y;let R=A.f.w;let w=A.f.xyz+vec3f(e.x*3.1,.42+e.y*.55,e.z*3.1);let l0=lamps(A.f.xyz+vec3f(0.,.7,0.));var o:O;o.p=F.uVPn*vec4f(w,1.);o.w=w;o.c0=l0.c;o.d0=l0.d;o.c1=vec3f(R);o.d1=vec3f(0.);o.s=normalize(F.uMoonDir*.7+vec3f(0.,.7,0.));return o;}
// no tongue of it is ever higher than this, whatever the noise says. r: how far from his foot
fn tallest(r:f32,R:f32)->f32{return (.37+.5775*(1.-smoothstep(.1,2.4,r)))*smoothstep(1.25*R,.67*R,r);}
fn wide()->f32{return max(2.5*smoothstep(.05,.75,A.i.x),.02);}
fn bank(p:vec3f,l:f32)->vec3f{let q=p-A.f.xyz;let r=length(q.xz);let T=A.i.y;let a=1.9/(r+.50)+T*.12;let c=cos(a);let s=sin(a);let u=vec3f(q.x*c-q.z*s,q.y*1.1-T*.05,q.x*s+q.z*c)*.19;let k=n4(u*.9+vec3f(.3,.1,.6),l);let v=u+(k.a-.5)*.10;let h=n4(v*1.5+vec3f(.2,.6,.1),l).b*.6+n4(v*3.3,l).b*.4;let R=wide();/* tongues of it run far */let top=(.24+.55*(1.-smoothstep(.1,2.4,r))*(.5+k.r)*.7+.20*(h-.35))*smoothstep(R*(.70+.55*k.a),R*(.22+.45*k.a),r);let f=(top-max(q.y,0.))*9.;return vec3f(f*step(.02,top)*step(.06,A.i.x),h,k.a);}
@fragment fn fp(o:O)->Out{let px=at(o.p);let rw=way(px);let far=seen(px,rw);let lo=A.f.xyz-vec3f(3.1,.13,3.1);let hi=A.f.xyz+vec3f(3.1,.97,3.1);let iv=1./select(rw,vec3f(1e-5),abs(rw)<vec3f(1e-5));let a=(lo-F.uCam)*iv;let b=(hi-F.uCam)*iv;let mn=min(a,b);let mx=max(a,b);let t0=max(max(mn.x,max(mn.y,mn.z)),.1);let t1=min(min(mx.x,min(mx.y,mx.z)),far);if(t1<=t0){discard;}
 let n=20.;let ds=min((t1-t0)/n,.10);var t=t1-ds*blue(vec2i(px),51);t=t0+ds*blue(vec2i(px),51);var tr=1.;var C=vec3f(0.);var Z=0.;let S=cold();let R=wide();
 for(var i=0;i<26;i++){if(t>=t1||tr<.03){break;}let p=F.uCam+rw*t;let q=p-A.f.xyz;if(q.y>=tallest(length(q.xz),R)){t+=ds;continue;}let k=bank(p,0.);if(k.x>0.){let d=smoothstep(0.,1.5,k.x)*smoothstep(0.,.16,far-t);let al=1.-exp(-d*ds*20.);let up=bank(p+o.s*.16,.7).x;let lt=bank(p+o.d0*.16,.7).x;let l2=sat(.25+(k.x-up)*.30+(k.y-.5)*.5);let l1=sat(.20+(k.x-lt)*.30);let cr=smoothstep(.12,.62,k.y);var c=mix(vec3f(.005,.0045,.007),vec3f(.024,.021,.029),cr*cr)*(o.c0*l1*.7+S*l2*l2*5.)*mix(.15,1.,cr)+VI*(.002+.10*smoothstep(.36,.08,k.y)*smoothstep(.42,.62,k.z))*(.8+A.n.y);C+=tr*al*c;Z+=tr*al*t;tr*=1.-al;}t+=ds;}
 let al=(1.-tr);if(al<.004){discard;}let h=hide(rw,Z/al);return Out(vec4f(C,al)*h,vec4f(Z*h,0.,0.,al*h));}
