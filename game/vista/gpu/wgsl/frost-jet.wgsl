//#use sprite frost-breath
// The breath as the eye sees it, on half the pixels each way (gpu/frost-jet.js; serpent-fire.wgsl lays it over the picture). Nothing is simulated: where the vapour is follows from how old it is, and what is farther out left him earlier, so the stream bends as he turns his head.
//  stream   dense, narrow and fast, white where it is torn out of his mouth
//  wedge    what it drags along and throws to both sides: billows that roll outward, as wide and as far as the cold freezes, down to the ground
//  after    he has stopped: it goes on out of him, tears open, sinks and is gone
//  draws    before: thin threads of the same that run together into his mouth
struct O{@builtin(position) p:vec4f,@location(0) w:vec3f}
@vertex fn vs(@builtin(vertex_index) v:u32)->O{let f=v/6u;let q=corner(v%6u);let s=select(-1.,1.,f<3u);let a=f%3u;var e=vec3f(0.);e[a]=s;e[(a+1u)%3u]=q.x*s;e[(a+2u)%3u]=q.y;let b=mix(A.a.xyz,A.b.xyz,e*.5+.5);return O(F.uVPn*vec4f(A.o.xyz+turn(b),1.),b);}
const SMALL=.5;
fn hg(c:f32,g:f32)->f32{let g2=g*g;return (1.-g2)/(4.*PI*pow(1.+g2-2.*g*c,1.5));}
// all the light at a place in it: moon or sun, lamps (his torch too), the sky
var<private> gL:vec3f;/* and where most of it comes from */
fn light(p:vec3f,r:vec3f,px:f32)->vec3f{var c=(F.uSkyA*1.1+F.uSkyH*.9)*.9+waxIn(p)*.075;var way=vec3f(0.,luma(c)*.7,0.);let M=cloud(p);if(M>.02){let m=F.uMoonCol*moonHue(p)*M*moonTap(p)*(.45+hg(dot(r,F.uMoonDir),.45)*6.)*.075;c+=m;way+=F.uMoonDir*luma(m);}
 for(var a=0;a<i32(F.uLA);a++){let D=L[a].p.xyz-p;let d2=dot(D,D);let g=L[a].c.w;if(d2>g*g){continue;}let E=L[a].c.rgb*atten(d2+.30,g);if(luma(E)<.01){continue;}let e=E*(.055+.10*hg(-dot(D/sqrt(d2),r),.45))*(.25+.75*shTap(a,p,.04));c+=e;way+=D/sqrt(d2)*luma(e);}
 gL=normalize(way+vec3f(0.,1e-4,0.));return white(cold(c));}
// how much vapour there is at p (the wedge's own way, from his mouth), before the fine tearing: x how much, below nought none | y how much of it is the stream | z how coarse lumps lie there
fn body(p:vec3f,T:f32,stop:f32)->vec3f{let sd=vec3f(A.d.w,A.d.w*.37,A.d.w*.71);let rh=length(p.xz);let an=atan2(p.z,p.x);let old=max(T-when(rh),0.)*smoothstep(.15,1.6,rh);/* at his mouth it stays as narrow as his mouth */let run=T-stop*.6;
 /* the middle of it falls from his mouth to the ground about four metres out and runs on over it */let mid=max(-.17*rh-.028*rh*rh,A.s.z+.16+.10*rh);let y0=(p.y-mid)/(.036+.160*rh+.35*old);
 /* billows as wide as the wedge is there: strands at his mouth, clouds at the rim. What is farther from the middle is held back by the still air, so they roll over outward */let lag=run*(4.4-1.3*min(y0*y0,1.3));let b=vec3f(rh*.62-lag,p.y/(.38+.15*rh),an*2.7);
 let g1=cloud3(b*vec3f(.30,.17,.24)+sd).r-.64;let n2=cloud3(b*.55+sd.zxy-vec3f(T*.07,-T*.15,0.)).g-.64;
 /* they push the sides and the crown of it out and leave bays between them: no side is straight */let bulge=smoothstep(.35,1.5,rh)*(g1*2.6+n2*.9);let up=y0/clamp(1.+bulge*1.25,.45,1.9);let ab=abs(an)/A.d.z-bulge*.30;
 /* at first it is one tight jet; it opens within an instant */let tight=1.+1.1*exp(-T*15.);
 /* the stream: where it is now it was thrown when he looked that way */let at=sweep(clamp(T-when(rh)*.85,0.,A.r.y));let da=select((an-at)*rh,p.z,p.x<.03)/(.036+.165*rh);let core=exp(-(da*da*1.1+y0*y0*2.1)*tight)*smoothstep(-.10,.0,p.x);
 let wide=smoothstep(1.10,.42,ab)*exp(-up*up*select(1.0,.62,p.y>mid))*smoothstep(.15,1.1,rh)*smoothstep(.0,.11,T)*mix(exp(-da*da*.10),1.,smoothstep(.03,.15,T));
 let e=max(core*1.25,wide);/* it tears what is there and makes nothing where nothing is */return vec3f(e*1.56+(g1*1.4+n2*2.2)*smoothstep(.02,.35,e)-.46,core,e);}

@fragment fn fs(o:O)->@location(0) vec4f{let eye=turn(F.uCam-A.o.xyz);let r=normalize(o.w-eye);let rw=turn(r);let far=linZ(textureLoad(tD,vec2i(o.p.xy/ceil(F.uOut*SMALL)*F.uRes),0))/max(dot(rw,fwd()),1e-3);let iv=1./select(r,vec3f(1e-5),abs(r)<vec3f(1e-5));let u0=(A.a.xyz-eye)*iv;let u1=(A.b.xyz-eye)*iv;let mn=min(u0,u1);let mx=max(u0,u1);let t0=max(max(mn.x,max(mn.y,mn.z)),.3);let t1=min(min(mx.x,min(mx.y,mx.z)),far);if(t1<=t0){discard;}
 let px=vec2i(o.p.xy);let j=blue(px,33);var tr=1.;var S=vec3f(0.);let T=A.o.w;let sd=vec3f(A.d.w,A.d.w*.37,A.d.w*.71);
 if(T<0.){/* he draws it in */let k=A.m.w;let l=turn(into(A.l.xyz));let ds=max((t1-t0)/46.,.02);var t=t0+ds*j;let E=light(A.o.xyz+turn(l*.7),rw,j);for(var i=0;i<48;i++){if(t>=t1||tr<.05){break;}let p=eye+r*t;t+=ds;let h=dot(p,l);let q=p-l*h;let w=.04+.50*max(h,0.);let lat=length(q)/w;let e=smoothstep(1.,.1,lat)*smoothstep(-.02,.08,h)*smoothstep(1.9*k+.1,.15*k,h);if(e<.01){continue;}
   /* threads along the way it runs, and they run inward */let n=cloud3(q/(max(h,0.)+.35)*1.15+l*(h*.28+A.t.x*2.6)+sd).r*.6+cloud3(q/(max(h,0.)+.35)*2.7+l*(h*.5+A.t.x*4.1)-sd).g*.4;let d=smoothstep(.0,.55,e*.70+(n-.62)*3.4-.30)*(.30+1.9*smoothstep(.75,.0,h))*smoothstep(1.7*k+.1,.55*k,h);let al=1.-exp(-d*ds*2.6);S+=tr*al*E*.85;tr*=1.-al;}
  let al=(1.-tr)*k;if(al<.004){discard;}return ok4(vec4f(S*k,al));}
 let R=A.r.x;let u=T/A.s.w;let X=R*comes(T);let stop=max(T-A.r.y,0.);/* the end of it runs after the rest */let gone=select(-1.,R*comes(stop*.62)*1.05,stop>0.);let ds=clamp((t1-t0)/48.,.045,.17);var t=t0+ds*j;var E=vec3f(0.);var lit=-9.;var gap=0.;var was=0.;var sun=1.;var odd=false;let drift=vec3f(T*.05,-T*.11,0.);
 for(var i=0;i<200;i++){if(t>=t1||tr<.03){break;}let p=eye+r*t;/* finer where it is thin: at his mouth *//* and where the eye is near */let fine=min(min(ds,max(.015,t*.0065)),max(.009,.05*length(p)));/* long strides where there is nothing */let at=t;let back=was;let dt=max(fine,min(gap,min(ds,.01+.2*length(p))));t+=dt;was=dt;gap=dt*1.5;let rh=length(p.xz);if(rh>R+.4||p.x<-.12){continue;}let an=atan2(p.z,p.x);let old=max(T-when(rh),0.);/* how long the cold has been here */let y=p.y-A.s.z;/* over the ground */
  /* nothing can be here, whatever the noise says (body, front, left at their widest): no need to ask it */{let m0=max(-.17*rh-.028*rh*rh,A.s.z+.16+.10*rh);let u0=(p.y-m0)/(.036+.160*rh+.35*old*smoothstep(.15,1.6,rh));if(u0>4.6||u0< -3.65||(rh>.15&&abs(an)>A.d.z*1.49)||rh>X*1.14+.12||rh+.98<gone||y< -.8){continue;}}
  /* torn, never a line: how far each tongue of the front is, and how far to the side */let fr=cloud3(vec3f(an*.75,p.y*.55-rh*.10,T*.45)+sd*1.7);let front=X*(.80+.34*fr.r);let reach=min(R,ray(an+(fr.g-.64)*.35));let come=smoothstep(front+.12,front-.55-.10*rh,rh);let wall=smoothstep(reach+.10,reach-.35,rh+(fr.g-.64)*.8);if(come*wall<=0.){continue;}
  let left=smoothstep(gone-.5,gone+.9+.12*rh,rh+(fr.g-.6)*1.2);
  let B0=body(p,T,stop);let core=B0.y;if(B0.x<-.45||B0.z<.03){continue;}
  /* the fine tearing eats into it where it is thin */let run=T-stop*.6;let b=vec3f(rh*.62-run*4.,p.y/(.38+.15*rh),an*2.7);let n3=cloud3(b*1.35+sd.yzx+drift*2.).r-.64;let n4=cloud3(b*3.1-sd+drift*3.).g-.64;
  let thin=smoothstep(.05,.85,stop+max(old-.55,0.)*.4);let f=B0.x+(n3*1.6+n4*1.0)*(1.-.6*core)*smoothstep(.02,.30,B0.z)-thin*1.05;let hard=smoothstep(.95,.1,rh)*core;var d=smoothstep(0.,.85,f)*(1.+3.4*core*exp(-rh*.42))+hard*smoothstep(.15,.95,core)*(9.+5.*exp(-T*14.))*smoothstep(.0,.03,A.r.y-T+.02);d*=come*wall*left*smoothstep(-.8,.0,y);if(d<.004){continue;}
  /* and back to where it begins */if(back>fine*1.6){t=at-back+fine;was=fine;gap=fine;continue;}t=at+fine;was=fine;gap=fine;
  let w=A.o.xyz+turn(p);if(t-lit>.70){lit=t;E=light(w,rw,j);}
  /* how much of it lies between here and the light, a hand's breadth and an arm's length on: rims that look at the light are white, what turns away from it and the inside are dark and blue *//* asked at every other step, near the eye at every one */odd=!odd;if(odd||t<6.){let L=turn(gL);let s1=body(p+L*(.07+.035*rh),T,stop);let s2=body(p+L*(.20+.11*rh),T,stop);let block=max(s1.x+n3*.9,0.)*1.0+max(s2.x,0.)*1.25;sun=exp(-block*2.1);}let shade=(.17+2.15*sun)*(1.+n3*1.7+n4*.9);let c=E*max(shade,.10+.50*A.r.w*smoothstep(.22,.55,T)*(1.+n3*2.2+n4*1.4)/* what is left of it in the sun is thin: no dark cloud any more */)*mix(vec3f(.62,.82,1.10),vec3f(1.0,1.0,1.0),sat(sun*1.5+core*.25))*(1.+.9*core*exp(-rh*.8));
  let al=1.-exp(-d*fine*mix(4.6,1.55,smoothstep(1.,6.5,rh)));S+=tr*al*c;tr*=1.-al;}
 var al=1.-tr;if(al<.004){discard;}
 /* he himself is not lost in it */let hc=F.uSubj.xyz+vec3f(0.,.9,0.)-F.uCam;let k=dot(hc,rw);var hd=rw*k-hc;hd.y-=clamp(hd.y,-.9,.75);let hide=1.-.45*(1.-smoothstep(.20,.60,length(hd)))*step(t0,k);
 return ok4(vec4f(S,al)*hide*smoothstep(1.,.72,u));}
