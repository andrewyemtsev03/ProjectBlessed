//#use carve
// The floor the Quarry King fights on (gpu/king-ground.js): the track of his block, the places it struck, and the holes of his slabs. Nothing here glows: crushed stone is pale because it is dry and broken, a hole is dark because no sky reaches into it.
// A hole has depth: the eye's ray is followed below the floor to the bed of earth or to the cut side of the next slab, and the sun falls in as far as the brink lets it. a takes away, rgb gives
struct Spot{a:vec4f,/* x,z, which way, half as wide */b:vec4f/* half as long (0: no hole, the block struck here), how much of it is left, a number of its own */}
struct Floor{map:vec4f,/* its corner, 1 by its size; how many holes; below 0: the floor is pale itself, and what is pressed into it darker (foreman-ground.js) */s:array<Spot,12>}
@bind var<uniform> K:Floor;
@bind var T:texture_2d<f32>;
@bind var<uniform> R:array<vec4f,2>;
@bind var tGo:texture_2d<f32>;
@bind var tD:texture_depth_2d;
@bind var g0:texture_2d<f32>;
@bind var g1:texture_2d<f32>;
@vertex fn vs(@builtin(vertex_index) v:u32)->@builtin(position) vec4f{return vec4f(f32((v<<1u)&2u)*2.-1.,f32(v&2u)*2.-1.,0.,1.);}
fn ground(p:vec2f)->f32{let n=vec2f(textureDimensions(tGo));let u=(p-R[0].xy)*R[0].zw;if(any(u<vec2f(0.))||any(u>=vec2f(1.))){return -999.;}return textureLoad(tGo,vec2i(u*n),0).r;}
// metres inside the brink of a hole, its corners broken and its sides not straight
fn inside(q:vec2f,h:vec2f,sd:f32)->f32{let w=(noise(q*1.3+sd).r-.5)*.22+(noise(q*4.3+sd*2.).g-.5)*.09;let e=h-abs(q)+w;let c=min(e.x,e.y);return min(c,(e.x+e.y-.26)*.7071);}
const DEEP=.30;
@fragment fn fs(@builtin(position) q:vec4f)->@location(0) vec4f{let px=vec2i(q.xy);let d=textureLoad(tD,px,0);if(d>=1.){discard;}let P=worldAt(q.xy/F.uRes,d);let uv=(P.xz-K.map.xy)*K.map.z;if(any(uv<vec2f(-.1))||any(uv>vec2f(1.1))){discard;}
 let N=octD(textureLoad(g1,px,0).xy);let on=smoothstep(.30,.60,N.y)*smoothstep(.50,.30,abs(P.y-ground(P.xz)));if(on<=0.){discard;}
 let a0=textureLoad(g0,px,0).rgb;let al=a0*a0;let n2=noise(P.xz*1.9);let n3=noise(P.xz*5.3+.4);let n4=noise(P.xz*13.7+.8);let shine=moonTap(P+N*.03)*cloud(P);var give=vec3f(0.);var take=0.;
 /* ---- the track: crushed stone, furrowed along, grit along both sides */
 if(all(uv>vec2f(0.))&&all(uv<vec2f(1.))){let e=vec2f(1./1024.,0.);let m=textureSampleLevel(T,sCla,uv,0.).rg;let mx=textureSampleLevel(T,sCla,uv+e.xy,0.).rg-textureSampleLevel(T,sCla,uv-e.xy,0.).rg;let mz=textureSampleLevel(T,sCla,uv+e.yx,0.).rg-textureSampleLevel(T,sCla,uv-e.yx,0.).rg;
  if(m.r+m.g>.01){let torn=.55*n3.r+.45*n4.g;let bed=smoothstep(.10,.36,m.r*(.66+.68*torn))*.94;let rim=smoothstep(.34,.60,m.g*(.50+.95*n4.r)+.10*(n2.g-.5))*.94;let dn=vec2f(mx.g*.55-mx.r*.30,mz.g*.55-mz.r*.30)+(n4.rb-.5)*.9*(bed+rim)*.6;
   /* the meal fills the carving */let s0=max(bed,rim);let S=normalize(mix(N,vec3f(0.,1.,0.),.72*s0)-vec3f(dn.x,0.,dn.y));let tone=select(mix(al,vec3f(.86,.83,.75),.92),al*vec3f(.46,.43,.39),K.map.w<0.)*(.80+.36*n4.g)*(1.-.34*smoothstep(.75,.45,m.r)*bed);let s=max(bed*(.86+.14*n3.b),rim);give=tone*lit(P,S,shine)*s;take=s;
   /* and the floor beside it is scuffed dark by what was pushed along */let sc=smoothstep(.02,.30,m.g)*(1.-s)*.62*(.6+.6*n3.g);take=1.-(1.-take)*(1.-sc);}}
 let eye=normalize(P-F.uCam);
 for(var i=0;i<12;i++){let w=K.s[i];if(w.b.y<=0.){continue;}let o=P.xz-w.a.xy;if(dot(o,o)>5.3){continue;}let fw=vec2f(sin(w.a.z),cos(w.a.z));let ri=vec2f(fw.y,-fw.x);let u=vec2f(dot(o,ri),dot(o,fw));let sd=w.b.z;
  if(w.b.x<=0.){/* here the block came down: the slab is starred and its middle ground to meal */let r=length(u);let an=atan2(u.y,u.x);let k=w.b.y*on;let ray=abs(fract(an*1.43+sd+(n2.r-.5)*.5+r*.12)-.5)*2.;let long=1.15+.80*noise(vec2f(floor(an*1.43+sd+r*.12)*3.1,sd)).g;let wd=.075*(1.20-r/long);let crack=smoothstep(wd,wd*.35,(1.-ray)*r*.9)*step(r,long)*smoothstep(.16,.3,r);let meal=smoothstep(1.05,.55,r+(n3.r-.5)*.75+(n4.g-.5)*.25);let bit=smoothstep(.60,.68,n4.b*.7+.3*n3.g)*smoothstep(1.7,.7,r)*.9;
   let g=max(meal*.88,bit)*k;let S=normalize(N+vec3f(n4.r-.5,0.,n4.b-.5)*.9+vec3f(o.x,0.,o.y)*.35*meal);give=mix(give,mix(al,vec3f(.84,.80,.72),.9)*(.80+.36*n4.g)*lit(P,S,shine),g);take=mix(take,1.,g);let c=crack*.80*k*(1.-meal*.6);give*=1.-c;take=1.-(1.-take)*(1.-c);continue;}
  let h=vec2f(w.a.w,w.b.x);let m=inside(u,h,sd);let k=w.b.y*on;
  if(m>0.){/* down through the hole */let du=vec2f(dot(eye.xz,ri),dot(eye.xz,fw));let down=max(-eye.y,.08);let all_=DEEP*(1.+.25*(n2.g-.5))/down;var t=all_;var wall=false;for(var s=1;s<=10;s++){let x=all_*f32(s)/10.;if(inside(u+du*x,h,sd)<0.){t=all_*(f32(s)-.5)/10.;wall=true;break;}}
   let at=u+du*t;let y=down*t;let Q=P+eye*t;let nq=noise(Q.xz*3.1+sd);let nf=noise(Q.xz*11.+sd);var S=vec3f(0.,1.,0.);var tone=vec3f(0.);
   if(wall){let e=.05;let g=vec2f(inside(at+vec2f(e,0.),h,sd)-inside(at-vec2f(e,0.),h,sd),inside(at+vec2f(0.,e),h,sd)-inside(at-vec2f(0.,e),h,sd));let gw=normalize(ri*g.x+fw*g.y+vec2f(1e-4));S=normalize(vec3f(gw.x,.25,gw.y));let st=noise(vec2f(dot(Q.xz,vec2f(gw.y,-gw.x))*4.,y*9.+sd));tone=mix(mix(al,vec3f(.50,.465,.40),.6),vec3f(.17,.125,.085),smoothstep(.14,.24,y+.05*(st.g-.5)))*(.65+.6*st.r);}
   else{let peb=smoothstep(.57,.66,nf.b*.6+nq.r*.4);tone=mix(vec3f(.135,.096,.064)*(.6+.8*nf.g),vec3f(.44,.41,.35)*(.7+.5*nf.r),peb*.75);S=normalize(vec3f((nf.r-.5)*1.5,1.,(nf.b-.5)*1.5));}
   /* does the sun reach it over the brink */let su=F.uMoonDir/max(F.uMoonDir.y,.15);let sh=vec2f(dot(su.xz,ri),dot(su.xz,fw));var sun=1.;for(var s=1;s<=5;s++){let x=f32(s)/5.;sun=min(sun,smoothstep(-.05,.05,inside(at+sh*y*x,h,sd)));}let sky=mix(1.,.38,smoothstep(0.,DEEP,y))*mix(.5,1.,smoothstep(0.,.35,inside(at,h,sd)));
   let c=tone*lit(Q,S,shine*sun)*sky;let aa=smoothstep(0.,.025,m)*k;give=mix(give,c,aa);take=mix(take,1.,aa);}
  /* its brink: broken pale where the slab came away, crumbs and earth thrown out */let edge=exp(-abs(m)*18.)*step(-.14,m)*smoothstep(.02,-.02,m)*(.45+.55*n3.g);let crumbs=smoothstep(.59,.66,n4.g*.62+n3.b*.38+.10*exp(m*3.))*smoothstep(-.75,-.05,m)*step(m,0.);let g=max(edge*.85,crumbs*.92)*k;if(g>.004){let S=normalize(N+vec3f(n4.r-.5,0.,n4.b-.5)*1.3);let tone=mix(vec3f(.80,.76,.68),vec3f(.20,.145,.10),smoothstep(.50,.62,n3.r)*crumbs)*(.78+.4*n4.r);give=mix(give,tone*lit(P,S,shine),g);take=mix(take,1.,g);}
 }
 if(take<=.003){discard;}return ok4(vec4f(min(give,vec3f(24.)),sat(take)));}
