//#use sprite
// What the moves of hand into hand throw into the air (js/chain-fx.js), on half the pixels each way. Three kinds, each a body of its own and never a wash of light over the floor:
//   0 the drop    a column of fire out of the gun straight down, and from where it strikes a crown of torn tongues that runs out low over the ground to all sides, hollow behind; then smoke, a ring that rolls and stands up
//   1 the lane    fire on both sides of the way he took, begun where he passed first; it opens behind him like water behind a keel
//   2 the thud    the crown alone, of snow and dust: somebody heavy has come down
// Nothing is simulated: where the gas is follows from how old it is.
struct Burst{o:vec4f,d:vec4f,r:vec4f,w:vec4f,a:vec4f,b:vec4f}
// where on the ground, seconds since | sine and cosine of his way, how high the gun was (the lane: seconds until it is all opened), its own number | how far it goes, how long it lasts, kind, element | the lane: how far he has come in it; red of the dust or snow of this place, how strong, 1 = by day | the box it is in, near and far corner; w: green and blue of that dust
@bind var<uniform> A:Burst;
@bind var<uniform> CH:array<vec4f,32>;// the colours of each element, eight of them: 0 core, 1 hot, 2 body, 3 deep, 4 edge, 5 smoke, 6 soot, 7 afterglow (js/maw-fx.js: CHAOS)
fn turn(v:vec3f)->vec3f{return vec3f(v.x*A.d.x+v.z*A.d.y,v.y,v.x*A.d.y-v.z*A.d.x);}
fn hue(i:u32)->vec3f{return CH[u32(A.r.w)*8u+i].rgb;}
struct O{@builtin(position) p:vec4f,@location(0) w:vec3f,@location(1) a:vec3f}
@vertex fn vs(@builtin(vertex_index) v:u32)->O{let f=v/6u;let q=corner(v%6u);let s=select(-1.,1.,f<3u);let a=f%3u;var e=vec3f(0.);e[a]=s;e[(a+1u)%3u]=q.x*s;e[(a+2u)%3u]=q.y;let m=(A.a.xyz+A.b.xyz)*.5;let h=(A.b.xyz-A.a.xyz)*.5;let b=m+e*h;return O(F.uVPn*vec4f(A.o.xyz+turn(b),1.),b,glow(A.o.xyz+turn(vec3f(m.x,.5,0.)+e*h*.3),.3));}
// t: how hot. f: how deep inside a tongue; dark within, burning along its skin
fn ramp(t:f32,f:f32)->vec3f{return mix(mix(hue(3u),hue(2u),smoothstep(.10,.44,t)),mix(hue(1u),hue(0u),smoothstep(.60,1.,t)),smoothstep(.38,.70,t))+hue(4u)*1.5*smoothstep(0.,.05,f)*smoothstep(.34,.08,f)*smoothstep(.02,.24,t+.12);}
// Chaos in the sun (maw-blast.wgsl has the same: change both): a dark violet smoke the light falls on, the fire only in its veins. t: how hot, v: how much of a vein, lit: how much of the sun
fn fate()->bool{return A.r.w>2.5&&A.r.w<3.5;}
fn noon(t:f32,v:f32,lit:f32)->vec3f{return select(vec3f(.115,.058,.165),vec3f(.018,.066,.048),fate())*lit+hue(2u)*2.4*v*v*smoothstep(.10,.55,t)+hue(1u)*2.3*v*smoothstep(.42,.95,t+v*.30)+hue(0u)*2.2*smoothstep(.80,1.25,t+v*.20);}
fn n3(p:vec3f,s:vec3f)->vec2f{return cloud3(p+s)-.64;}
const SMALL=.5;
@fragment fn fs(o:O)->@location(0) vec4f{let eye=turn(F.uCam-A.o.xyz);let r=normalize(o.w-eye);let rw=turn(r);let far=linZ(textureLoad(tD,vec2i(o.p.xy/ceil(F.uOut*SMALL)*F.uRes),0))/max(dot(rw,fwd()),1e-3);let iv=1./select(r,vec3f(1e-5),abs(r)<vec3f(1e-5));let u0=(A.a.xyz-eye)*iv;let u1=(A.b.xyz-eye)*iv;let mn=min(u0,u1);let mx=max(u0,u1);let t0=max(max(mn.x,max(mn.y,mn.z)),.3);let t1=min(min(mx.x,min(mx.y,mx.z)),far);if(t1<=t0){discard;}
 let T=A.o.w;let R=A.r.x;let H=A.d.z;let kind=A.r.z;let sd=vec3f(A.d.w,A.d.w*.37,A.d.w*.71);var tr=1.;var S=vec3f(0.);let u=T/A.r.y;
 let shone=dot(o.a,vec3f(.32,.53,.15));let grey=mix(vec3f(shone),o.a,.12)+vec3f(.045,.047,.055);/* where no lamp reaches it, it is not ink, and thins out sooner */let dim=1.-.85*smoothstep(.22,.62,u)*smoothstep(.45,.06,shone);let snow=kind>1.5;/* the other fires in the sun: no spokes and no blots there, they would be a flower cut out of paper */let sunny=A.w.w>.5&&!snow;let loose=fate()||sunny;let lane=kind>.5&&kind<1.5;
 let ds=clamp((t1-t0)/58.,.024,.12);var t=t0+ds*blue(vec2i(o.p.xy),35);
 let Rf=R*(1.-exp(-(T+.012)/.070));let Rs=R*1.02*(1.-exp(-(T+.02)/.15));
 for(var i=0;i<62;i++){if(t>=t1||tr<.03){break;}let p=eye+r*t;t+=ds;
  if(lane){let V=R/H;let age=T-p.x/V;if(age<=0.||p.x<0.||p.x>min(R,A.w.x)){continue;}let ends=smoothstep(0.,.6,p.x)*smoothstep(R,R-.9,p.x)*smoothstep(A.w.x,A.w.x-.7,p.x);
   /* the two sheets of it, thrown open: thin, torn, soon only smoke */let w=.07+.26*(1.-exp(-age/.10));let y0=.12+.55*age;let sh=length(vec2f(abs(p.z)-w,(p.y-y0)*.60));
   let e=smoothstep(.22,.01,sh)*ends;if(age<.27&&e>.01){let n1=n3(vec3f(p.x*.30-age*.6,p.y*.42-age*1.2,p.z*.42),sd).x;let n2=n3(vec3f(p.x*.62-age*1.1,p.y*.95-age*2.2,p.z*.95),sd).y;let f=e*(1.15+n1*3.0+n2*2.6)-.36-smoothstep(.05,.27,age)*.85;let d=smoothstep(0.,.34,f);
    if(d>0.){let al=1.-exp(-d*ds*20.);S+=tr*al*ramp(sat(f*.42+.40*exp(-age*20.)-.05),f)*.75;tr*=1.-al;}}
   let g=smoothstep(.05,.20,age)*ends;let q=length(vec2f(abs(p.z)-w*1.05,(p.y-.14-.42*age)*.9));let es=smoothstep(.30+.26*age,.03,q)*g;
   if(es>.01){let m1=n3(vec3f(p.x*.30,p.y*.30-T*.10,p.z*.30),sd).x;let m2=n3(vec3f(p.x*.7,p.y*.7-T*.16,p.z*.7),sd).y;let f=es*(1.2+m1*2.4+m2*2.1)-.36-sqrt(u)*.45;let d=smoothstep(0.,.7,f);if(d>0.){let al=1.-exp(-d*ds*3.6);let l=n3(vec3f(p.x*.30,p.y*.30+.10-T*.10,p.z*.30),sd).x;S+=tr*al*(grey*hue(5u)*mix(.16,1.25,sat(.55+(m1-l)*2.4+p.y*.25))+hue(2u)*.22*exp(-age*11.)*smoothstep(.3,1.,f));tr*=1.-al;}}
   continue;}
  let rho=length(p.xz);let dir=p.xz/max(rho,.02);/* Fate's fire creeps over whatever is under it: where nothing is, over a drop, there is none */let hug=select(0.,smoothstep(.95,1.75,far-t),fate());
  /* the column: it hangs on the gun, strikes, and is torn off from above */
  if(!snow&&T<.26){let h=p.y/H;let bend=vec2f(sin(p.y*6.+T*48.),cos(p.y*4.6+T*39.))*.05*(1.-sat(h));let rr=mix(.36,.13,smoothstep(0.,.40,h))*(1.+1.0*T);let top=1.04-smoothstep(.07,.24,T)*1.1;let e=smoothstep(rr*1.6,rr*.10,length(p.xz+bend))*smoothstep(top+.10,top-.16,h);
   if(e>.01){let n1=n3(vec3f(p.x*.7,p.y*.22+T*3.,p.z*.7),sd).x;let n2=n3(vec3f(p.x*1.3,p.y*.45+T*5.,p.z*1.3),sd).y;let f=e*(1.9+n1*2.2+n2*1.8)-select(.34,.62-n1*1.6,sunny)-smoothstep(.09,.26,T)*.9;let d=smoothstep(0.,.30,f);if(d>0.){let core=.75*exp(-T*7.)*smoothstep(rr*1.0,0.,length(p.xz+bend));if(sunny){let al=1.-exp(-d*ds*20.);let v=smoothstep(.16,.01,abs(n2))*.7+smoothstep(.12,.0,abs(n1))*.4;S+=tr*al*noon(f*.34+core*1.5+.16,v,mix(.5,1.3,sat(.5+n1*3.)));tr*=1.-al;}else{let al=1.-exp(-d*ds*30.);S+=tr*al*ramp(sat(f*.40+core-.02),f)*1.25;tr*=1.-al;}}}}
  /* the crown: tongues, each as far as it gets, with nothing between them; they curl up at their heads, and behind them it is over at once */
  if(!snow&&T<.34){let c1=n3(vec3f(dir*.80,T*.22),sd*1.7).x;let c2=n3(vec3f(dir*2.3,T*.45),sd*.6).y;var c=c1*1.5+c2*1.7;var far_=Rf*clamp(.62+c*2.3,.20,1.15);var apart=mix(1.,smoothstep(-.12,.10,c),smoothstep(.35,.95,rho));if(loose){/* no spokes: it stands in patches, and its front is as ragged as they are */let g=p.xz-dir*T*1.6;c=n3(vec3f(g*.42,T*.3),sd*1.3).x*1.5+n3(vec3f(g*1.05,T*.5),sd*.7).y*1.5;far_=Rf*clamp(.74+c1*1.6+c*1.5,.25,1.15);apart=mix(1.,smoothstep(-.20,.16,c),smoothstep(.2,.8,rho));}let hd=smoothstep(far_-.70,far_-.08,rho);let hf=(.09+.62*hd*(.55+.45*smoothstep(0.,.14,T)))*select(1.,.55+1.35*apart,loose);let inner=far_*select(.84,.42,loose)*smoothstep(.012,.15,T);let e=smoothstep(hf*1.5,hf*.05,p.y)*smoothstep(far_+.06,far_-.20,rho)*smoothstep(inner-.30,inner+.20,rho)*apart;
   if(e>.01){let q=p.xz-dir*T*2.6;let n1=n3(vec3f(q*.42,p.y*.5-T*1.0).xzy,sd).x;let n2=n3(vec3f(q*.95,p.y*1.0-T*2.0).xzy,sd).y;let cold=smoothstep(.05,.32,T);let f=e*(1.35+n1*2.8+n2*2.6)-.42-cold*.75-hug*1.6;let d=smoothstep(0.,.32,f);if(d>0.){if(sunny){let vv=smoothstep(.15,.01,abs(n2))*.7+smoothstep(.12,.0,abs(n1))*.4;let al=1.-exp(-d*ds*13.);S+=tr*al*noon(f*.34+.85*exp(-T*9.)*exp(-rho*1.3)+.06-cold*.40,vv,mix(.5,1.5,sat(.5+n1*2.4+p.y*.5)));tr*=1.-al;continue;}let hot=f*.34+.80*exp(-T*17.)*exp(-rho*1.3)+.16*hd*exp(-T*7.)-.05-cold*.20;let al=1.-exp(-d*ds*22.);S+=tr*al*ramp(sat(hot),f)*.56;tr*=1.-al;}}}
  /* smoke, or the snow itself: a ring that rolls outward and stands up */
  let hang=select(smoothstep(.07,.20,T),smoothstep(0.,.04,T),snow);if(hang>0.){var c1=n3(vec3f(dir*.55,T*.10),sd).x;if(sunny){c1=n3(vec3f(p.xz*.20,T*.12),sd).x*1.6;}let at=Rs*(.90+c1*.9);let tube=select(.20+.42*sqrt(T),.16+.34*sqrt(T),snow)*select(1.,1.45,sunny);let y0=tube*.62+select(.34,.16,snow)*T;let q=vec2f(rho-at,(p.y-y0)*1.15);let e=max(smoothstep(tube*1.55,tube*.10,length(q)),.46*smoothstep(at,at*.4,rho)*smoothstep(tube*1.5,0.,p.y))*(1.-hug*.85);
   if(e>.01){let c=p.xz-dir*T*.5;let m1=n3(vec3f(c*.26,p.y*.30-T*.09).xzy,sd).x;let m2=n3(vec3f(c*.70,p.y*.75-T*.15).xzy,sd).y;let m3=n3(vec3f(c*1.7,p.y*1.7-T*.2).xzy,sd).x;let f=e*1.35+m1*2.+m2*1.8+m3*.8-.40-sqrt(u)*.66;let d=smoothstep(0.,.75,f)*hang*select(1.,.55*smoothstep(.85,.25,T),sunny);
    if(d>0.){let al=1.-exp(-d*ds*select(5.4,7.5,snow)*mix(1.,.35,sqrt(u)));let l=n3(vec3f(c*.26+vec2f(-.10,.08),p.y*.30+.12-T*.09).xzy,sd).x;/* by day no smoke of it is dark within, */let lit=mix(.14,1.3,sat(.5+(m1-l)*2.6+p.y*.35));S+=tr*al*select(grey*hue(5u)*lit+hue(2u)*.7*exp(-T*7.)*smoothstep(.35,1.05,f),grey*vec3f(A.w.y,A.a.w,A.b.w)*lit,snow);tr*=1.-al;}}}
 }
 let al=1.-tr;if(al<.004){discard;}/* it thins out before him, so that he is not lost */let c=F.uDraft.xyz+vec3f(0.,.95,0.)-F.uCam;let k=dot(c,rw);var d3=rw*k-c;d3.y-=clamp(d3.y,-.8,.8);let hide=1.-.80*(1.-smoothstep(.25,.80,length(d3)))*step(t0,k)*smoothstep(.10,.26,T);
 return vec4f(S,al)*hide*smoothstep(1.,.75,u)*dim*A.w.z;}
