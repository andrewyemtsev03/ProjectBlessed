//#use lamps
// The way a Broken Wheel will take, on the ground before it comes: the heat of its iron runs ahead of it. The snow or the sand goes dark, two ruts of embers eat their way forward out of the rim, and when they are at the far end it lets go.
// As wide as it strikes, and the end is round, as the wheel is seen from above. By day dark counts and light does not, so there the furrow is black and only its core burns; by night the embers carry it.
// Lies on the ground alone, never over a post, a man or the air beside a bridge: only what stands as high as the ground does there is touched. a takes away, rgb gives
struct Way{a:vec4f,/* x,z of the rim, which way, how far */b:vec4f,/* half as wide, how far wound up, how much is left, 1: it is coming */c:vec4f/* how far apart the ruts are, half; a number of its own; how hot by day; y */}
@bind var<uniform> M:array<Way,3>;
@bind var<uniform> R:array<vec4f,2>;
@bind var tGo:texture_2d<f32>;
@bind var tD:texture_depth_2d;
@bind var g1:texture_2d<f32>;
@vertex fn vs(@builtin(vertex_index) v:u32)->@builtin(position) vec4f{return vec4f(f32((v<<1u)&2u)*2.-1.,f32(v&2u)*2.-1.,0.,1.);}
fn line(x:f32,w:f32)->f32{return exp(-x*x/(w*w));}
fn ground(p:vec2f)->f32{let n=vec2f(textureDimensions(tGo));let u=(p-R[0].xy)*R[0].zw;if(any(u<vec2f(0.))||any(u>=vec2f(1.))){return -999.;}return textureLoad(tGo,vec2i(u*n),0).r;}
@fragment fn fs(@builtin(position) q:vec4f)->@location(0) vec4f{let d=textureLoad(tD,vec2i(q.xy),0);if(d>=1.){discard;}let P=worldAt(q.xy/F.uRes,d);var near=false;for(var i=0;i<3;i++){let e=P.xz-M[i].a.xy;near=near||(M[i].b.z>0.&&dot(e,e)<(M[i].a.w+1.)*(M[i].a.w+1.));}if(!near){discard;}
 let N=octD(textureLoad(g1,vec2i(q.xy),0).xy);let foot=length(P-F.uCam)*2./(F.uP[1].y*F.uRes.y);/* a stone or a step inside of it is still ground, what stands up out of it is not */let on=smoothstep(.35,.62,N.y)*smoothstep(.24,.12,abs(P.y-ground(P.xz)));if(on<=0.){discard;}
 let shine=moonTap(P+N*.03);/* the same wheel comes through sun and shade */var give=vec3f(0.);var take=0.;for(var i=0;i<3;i++){let w=M[i];if(w.b.z<=0.){continue;}let e=P.xz-w.a.xy;let dr=vec2f(sin(w.a.z),cos(w.a.z));let t=dot(e,dr);let x=dot(e,vec2f(dr.y,-dr.x));let far=w.a.w;let hw=w.b.x;if(t<-.2||t>far+.3||abs(x)>hw+.4){continue;}
  let p=w.b.y;let left=w.b.z;let go=w.b.w;let sun=w.c.z*shine;let sd=w.c.y;let n1=noise(P.xz*.55+sd).r-.5;let n2=noise(P.xz*1.7-sd).g-.5;let n3=noise(P.xz*4.3+sd).b;
  /* metres inside the edge, which is torn as snow melts and as sand is driven aside */let y0=far-hw;let m=select(hw-abs(x),hw-length(vec2f(x,t-y0)),t>y0)+n1*.20+n2*.09;
  /* how far it has eaten its way: at the hero when the time is up, a front that burns */let run=mix(.4,far+.3,smoothstep(0.,.94,p));let been=smoothstep(run+.10,run-.35,t+n1*.5);let front=line(t-run+n1*.5+.10,.16)*step(p,.97);let begin=smoothstep(.25,.95,t);let k=left*on*begin;
  let inn=smoothstep(-.015,.10,m);let bank=line(m-.02,max(.055,foot*1.4));/* the two ruts, a little uneven, as something bites into the ground that is not round */let wob=(noise(vec2f(t*.33+sd,sd)).r-.5)*.10;let rut=line(abs(x+wob)-w.c.x,max(.055+.035*n3,foot*1.3));
  let sp=F.uTime*(1.3+3.2*p);let crack=smoothstep(.34,.72,noise(vec2f(x*.9+sd,t*.42-sp*.09)).r*.55+noise(vec2f(x*2.3,t*.95-sp*.16)).b*.5);let beat=.80+.20*sin(F.uTime*17.-t*1.6);
  let hot=been*(.30+.55*p+.55*go);let ember=mix(vec3f(.80,.035,.004),vec3f(1.,.27,.035),crack*crack);
  give+=k*mix(1.,5.6,sun)*(ember*rut*(.20+1.25*crack)*hot*beat*mix(1.15,.62,sun)+vec3f(1.,.34,.06)*front*inn*(.45+.60*p)*(.35+crack)*mix(1.,.55,sun)+vec3f(1.,.17,.02)*bank*been*(.16+.24*p+.42*go)*(.25+1.2*crack)*mix(1.,.5,sun));
  give+=k*(1.-sun)*vec3f(1.,.14,.02)*inn*been*.022*(1.+2.*go)*(.4+crack);
  /* scorched: black along the banks and in the ruts, thinner between them */take=max(take,k*max(been,front*.6)*max(max(line(m-.05,max(.085,foot*1.5))*.90,rut*.94),inn*(mix(.62,.56,sun)+.16*p)*(.80+.40*n3)));}
 if(take<=.002){discard;}return ok4(vec4f(min(give,vec3f(24.)),sat(take)));}
