//#use carve
//#use crust
// The way a Broken Wheel will take, on the ground before it comes: as wide as it strikes the crust breaks into plates and is pressed down (crust.wgsl, as under every other warning: ground-mark.wgsl), and two ruts bite their way forward out of the rim. When they are at the far end it lets go.
// The end is round, as the wheel is seen from above. By day the dark of it counts; by night the embers that its iron leaves down in the ruts and in some of the cracks. No line of light runs round it. Every spot it strikes lies inside, and no plate reaches farther out than a hand. How it takes the light of sun and lamps: carve.wgsl.
// Lies on the ground alone, never over a post, a man or the air beside a bridge: only what stands as high as the ground does there is touched. a takes away, rgb gives
const OUT=.03;const JAG=.11;
struct Way{a:vec4f,/* x,z of the rim, which way, how far */b:vec4f,/* half as wide, how far wound up, how much is left, 1: it is coming */c:vec4f/* how far apart the ruts are, half; a number of its own; how hot by day; y */}
@bind var<uniform> M:array<Way,3>;
@bind var<uniform> R:array<vec4f,2>;
@bind var tGo:texture_2d<f32>;
@bind var tD:texture_depth_2d;
@bind var g0:texture_2d<f32>;
@bind var g1:texture_2d<f32>;
@vertex fn vs(@builtin(vertex_index) v:u32)->@builtin(position) vec4f{return vec4f(f32((v<<1u)&2u)*2.-1.,f32(v&2u)*2.-1.,0.,1.);}
fn line(x:f32,w:f32)->f32{return exp(-x*x/(w*w));}
fn ground(p:vec2f)->f32{let n=vec2f(textureDimensions(tGo));let u=(p-R[0].xy)*R[0].zw;if(any(u<vec2f(0.))||any(u>=vec2f(1.))){return -999.;}return textureLoad(tGo,vec2i(u*n),0).r;}
@fragment fn fs(@builtin(position) q:vec4f)->@location(0) vec4f{let d=textureLoad(tD,vec2i(q.xy),0);if(d>=1.){discard;}let P=worldAt(q.xy/F.uRes,d);var near=false;for(var i=0;i<3;i++){let e=P.xz-M[i].a.xy;near=near||(M[i].b.z>0.&&dot(e,e)<(M[i].a.w+1.)*(M[i].a.w+1.));}if(!near){discard;}
 let N=octD(textureLoad(g1,vec2i(q.xy),0).xy);let foot=length(P-F.uCam)*2./(F.uP[1].y*F.uRes.y);/* a stone or a step inside of it is still ground, what stands up out of it is not */let on=smoothstep(.35,.62,N.y)*smoothstep(.42,.24,abs(P.y-ground(P.xz)));if(on<=0.){discard;}
 let shine=moonTap(P+N*.03);/* the same wheel comes through sun and shade */var give=vec3f(0.);var take=0.;var dn=vec2f(0.);var deep=0.;let warp=vec2f(sin(P.z*1.37+1.9*sin(P.x*.71)),sin(P.x*1.61+1.7*sin(P.z*.83+2.)))*.30+(noise(P.xz*5.3+.4).rb-.5)*.07;let c0=slabAt(P.xz/vec2f(.46,.42)+warp);let dd=max(c0.at.z,0.)*.43;let aa=max(foot*.7,.012);for(var i=0;i<3;i++){let w=M[i];if(w.b.z<=0.){continue;}let e=P.xz-w.a.xy;let dr=vec2f(sin(w.a.z),cos(w.a.z));let t=dot(e,dr);let x=dot(e,vec2f(dr.y,-dr.x));let far=w.a.w;let hw=w.b.x;if(t<-.2||t>far+.3||abs(x)>hw+.4){continue;}
  let p=w.b.y;let left=w.b.z;let go=w.b.w;let sun=w.c.z*shine;let sd=w.c.y;let n1=noise(P.xz*.55+sd).r-.5;let n2=noise(P.xz*1.7-sd).g-.5;let n3=noise(P.xz*4.3+sd).b;
  let y0=far-hw;let in0=select(hw-abs(x),hw-length(vec2f(x,t-y0)),t>y0);let m=in0+OUT+JAG*(c0.at.x*.8+.2*n3);let inn=smoothstep(-aa,aa,m);if(inn<=0.){continue;}
  /* how far it has eaten its way: at the hero when the time is up */let run=mix(.4,far+.3,smoothstep(0.,.94,p));let been=smoothstep(run+.25,run-.40,t+(c0.at.y-.5)*.7);let begin=smoothstep(.25,.95,t+(c0.at.x-.5)*.3);let k=left*begin;let night=1.-sun;
  /* the two ruts, a little uneven, as something bites into the ground that is not round */let wob=(noise(vec2f(t*.33+sd,sd)).r-.5)*.10;let rw=max(.034+.045*n3+.02*been,foot*1.1);let rx=(abs(x+wob)-w.c.x*(1.+.45*sun))/rw;let rut=line(rx,1.)*smoothstep(far+.1,far-.35,t+(n3-.5)*.5)*mix(.45,1.,been)*(.55+.45*smoothstep(-.18,.12,n2));
  let open=.45+.55*been*(.35+.65*p);let sw=(.012+.045*c0.at.w*c0.at.w)*(.45+.95*open)*(.35+1.6*(n2+.5));let wide=max(sw,foot*.55);let whole=smoothstep(.22,.42,c0.at.w+.25*exp(-max(m,0.)*3.)+.3*been);let seam=smoothstep(wide,wide*.3,dd)*whole*min(1.,sw/(foot*.35))*inn;
  let out=select(vec2f(dr.y,-dr.x)*sign(x),(e-dr*y0)/max(length(vec2f(x,t-y0)),.01),t>y0);let bw=max(.035+.11*c0.at.y*(n2+.5),foot*1.2);let wall=inn*exp(-m*m/(bw*bw))*(.55+.45*smoothstep(-.1,.15,n1));
  /* the brink stands over it and throws its shadow in, where the sun is behind it */let toS=F.uMoonDir.xz/max(F.uMoonDir.y,.25)*.10;let es=e+toS;let ts=dot(es,dr);let xs=dot(es,vec2f(dr.y,-dr.x));let shade=inn*(1.-smoothstep(-.03,.03,select(hw-abs(xs),hw-length(vec2f(xs,ts-y0)),ts>y0)+m-in0))*shine;
  let lean=(c0.at.xy-.5)*(.45+.35*been);let bevel=exp(-dd*dd/(.0036+wide*wide))*whole;let grit=vec2f(noise(P.xz*5.3+vec2f(.43,.4)).r-noise(P.xz*5.3+.4).r,noise(P.xz*5.3+vec2f(.4,.43)).r-noise(P.xz*5.3+.4).r);
  dn+=k*inn*(lean-c0.n*.85*bevel+out*2.*wall+vec2f(dr.y,-dr.x)*sign(x+wob)*2.4*rx*rut+grit*1.4);deep=max(deep,k*max(seam*.8,max(rut*.85,wall*.5)));
  let press=inn*(.50+.16*night+.16*exp(-max(m,0.)*2.5)+.12*been*(.4+.6*p))*(.72+.50*c0.at.x+.5*n1);take=max(take,k*sat(1.-(1.-sat(press))*(1.-seam*.90)*(1.-rut*inn*.86)*(1.-wall*.35)*(1.-shade*.60)));
  /* what its iron leaves down there */let sp=F.uTime*(1.3+3.2*p);let crack=smoothstep(.34,.72,noise(vec2f(x*.9+sd,t*.42-sp*.09)).r*.55+noise(vec2f(x*2.3,t*.95-sp*.16)).b*.5);let ember=mix(vec3f(.80,.035,.004),vec3f(1.,.27,.035),crack*crack);
  /* most of it in the cracks along the brink: in the dark that is where one has to see how far it reaches */let rim=exp(-max(m,0.)*max(m,0.)*18.);give+=k*inn*ember*(rut*been*(.30+.55*p+.55*go)*(.12+1.35*crack)*mix(1.,.45,sun)+night*(seam*(.7+1.5*rim)+wall*.9*smoothstep(-.16,.10,n2)*(.35+c0.at.w))*(.45+3.2*p*p+.4*go)*(.26+1.1*crack));}
 {let a0=textureLoad(g0,vec2i(q.xy),0).rgb;let T=tilt(P,N,a0*a0,shine*cloud(P),dn,sat(deep));give+=T.rgb;take=1.-(1.-T.a)*(1.-sat(take));}
 if(take<=.002){discard;}return ok4(vec4f(min(give,vec3f(24.)),sat(take)));}
