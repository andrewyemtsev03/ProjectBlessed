//#use carve
//#use crust
// The way a Broken Wheel will take, on the ground before it comes. The ground gives under the weight that is about to roll there: the paving splits into plates that sink and tilt, two ruts are ground into it from the rim outward, crushed and full of grit, long scores run beside them, and the sand that lay there is thrown out along both sides in torn heaps.
// As wide as it strikes and never less: every plate inside is broken, some took a piece more with them (OUT+JAG, a hand's breadth). No line is drawn round it: the edge is where the plates broke off and where the sand lies. It is there edge to edge from the first moment; what grows is how deep it is, and that runs out from the rim as it winds up.
// By day the dark and the thrown sand count; by night, when dark does not show, the heat of its iron stands deep in the ruts and in some of the cracks. The light on all of it is the sun's and the lamps': carve.wgsl. One net over the whole floor (crust.wgsl), so that two ways that cross break the same plates.
// Lies on the ground alone, never over a post, a man or the air beside a bridge: only what stands as high as the ground does there is touched. a takes away, rgb gives
const OUT=.02;const JAG=.12;
struct Way{a:vec4f,/* x,z of the rim, which way, how far */b:vec4f,/* half as wide, how far wound up, how much is left, 1: it is coming */c:vec4f/* how far apart the ruts are, half; a number of its own; how hot by day; 1: sand lies there, 0: snow */}
@bind var<uniform> M:array<Way,3>;
@bind var<uniform> R:array<vec4f,2>;
@bind var tGo:texture_2d<f32>;
@bind var tD:texture_depth_2d;
@bind var g0:texture_2d<f32>;
@bind var g1:texture_2d<f32>;
@vertex fn vs(@builtin(vertex_index) v:u32)->@builtin(position) vec4f{return vec4f(f32((v<<1u)&2u)*2.-1.,f32(v&2u)*2.-1.,0.,1.);}
fn ground(p:vec2f)->f32{let n=vec2f(textureDimensions(tGo));let u=(p-R[0].xy)*R[0].zw;if(any(u<vec2f(0.))||any(u>=vec2f(1.))){return -999.;}return textureLoad(tGo,vec2i(u*n),0).r;}
// metres inside the edge, the corners at the far end worn round
fn within(x:f32,t:f32,w:Way)->f32{let a=w.b.x-abs(x);let b=w.a.w-t;let h=max(.5-abs(a-b),0.)/.5;return min(a,b)-h*h*.125;}
@fragment fn fs(@builtin(position) q:vec4f)->@location(0) vec4f{let px=vec2i(q.xy);let d=textureLoad(tD,px,0);if(d>=1.){discard;}let P=worldAt(q.xy/F.uRes,d);var near=false;for(var i=0;i<3;i++){let e=P.xz-M[i].a.xy;near=near||(M[i].b.z>0.&&dot(e,e)<(M[i].a.w+1.5)*(M[i].a.w+1.5));}if(!near){discard;}
 let N=octD(textureLoad(g1,px,0).xy);let foot=length(P-F.uCam)*2./(F.uP[1].y*F.uRes.y);/* a stone or a step inside of it is still ground, what stands up out of it is not */let on=smoothstep(.35,.62,N.y)*smoothstep(.42,.24,abs(P.y-ground(P.xz)));if(on<=0.){discard;}
 let n1=noise(P.xz*.62+.17);let n2=noise(P.xz*1.9);let n3=noise(P.xz*5.3+.4);let gr=vec2f(noise(P.xz*5.3+.4+vec2f(.03,0.)).r-n3.r,noise(P.xz*5.3+.4+vec2f(0.,.03)).r-n3.r);
 /* the plates, pulled wide here and tight there */let c0=slabAt(P.xz/.36+vec2f(sin(P.z*1.37+1.9*sin(P.x*.71)),sin(P.x*1.61+1.7*sin(P.z*.83+2.)))*.30+(n3.rb-.5)*.05);let dd=max(c0.at.z,0.)*.36;let g0c=c0.at.x;let g1c=c0.at.y;let jag=OUT+JAG*sat(.62*smoothstep(.25,.85,g0c)+.34*smoothstep(.36,.62,n3.g)*smoothstep(.2,.7,g1c+.3*n2.r)+.16*abs(fract(dot(P.xz,vec2f(1.9,1.3))+g1c*3.)*2.-1.));
 let shine=moonTap(P+N*.03)*cloud(P);let day=sat(luma(F.uMoonCol)*max(F.uMoonDir.y,0.)*1.2);
 var ins=0.;var been=0.;var rut=0.;var score=0.;var wall=0.;var shade=0.;var sand=0.;var nearby=0.;var wound=0.;var dn=vec2f(0.);var heap=vec2f(0.);var dry=0.;let sun=F.uMoonDir.xz/max(F.uMoonDir.y,.25);
 for(var i=0;i<3;i++){let w=M[i];if(w.b.z<=0.){continue;}let e=P.xz-w.a.xy;let dr=vec2f(sin(w.a.z),cos(w.a.z));let ri=vec2f(dr.y,-dr.x);let t=dot(e,dr);let x=dot(e,ri);let m0=within(x,t,w);if(t<-.3||m0<-.75){continue;}
  let p=w.b.y;let sd=w.c.y;dry=max(dry,w.c.w);let k=w.b.z*on*smoothstep(-.10,.40,t+(n1.g-.5)*.3);let m=m0+jag;let aa=max(foot*.7,.012);let inn=smoothstep(-aa,aa,m)*k;
  /* how deep it has got by now, out from the rim */let run=mix(.4,w.a.w+.3,smoothstep(0.,.94,p));let bn=smoothstep(run+.25,run-.55,t+(g1c-.5)*.9);ins=max(ins,inn);been=max(been,bn*inn);wound=max(wound,p*inn);nearby=max(nearby,inn*exp(-max(m,0.)*2.6));
  let g=vec2f(within(x+.04,t,w)-m0,within(x,t+.04,w)-m0)/.04;let gw=ri*g.x+dr*g.y;
  /* the ruts: what rolls there is not round, so they swerve, and bite deep here and there */let wob=(noise(vec2f(t*.33+sd,sd)).r-.5)*.12+(n2.b-.5)*.03;let bite=.72+.28*smoothstep(.35,.65,noise(vec2f(t*1.1+sd,sd*.7)).g);let rx0=abs(x+wob)-max(w.c.x*1.9,w.b.x*.40);let rw=max(.048+.022*n3.b*bite+.012*bn,foot*1.3);let rx=rx0/rw;let ru=hum(rx)*bite*(.60+.40*bn)*inn*smoothstep(w.a.w+.05,w.a.w-.45,t+(n3.r-.5)*.5);rut=max(rut,ru);
  /* and the scores: long scratches of its iron beside them, each of its own length */let sx=x*9.+(noise(vec2f(t*.5,sd+x*.4)).r-.5)*2.2;let si=floor(sx);let sh=hash22(vec2f(si,floor(t*.55+hash1(si+sd)*3.)+floor(sd*9.)));let sc=step(.52,sh.x)*smoothstep(.34,.10,abs(fract(sx)-.5))*smoothstep(.0,.25,fract(t*.55+hash1(si+sd)*3.))*smoothstep(1.,.55,fract(t*.55+hash1(si+sd)*3.))*min(1.,.05/foot)*(.45+.55*bn)*inn;score=max(score,sc);
  /* where it broke off: a step down, and the brink throws its shadow in */let ww=max(.03+.17*g1c*n2.b,foot*1.2);let wl=inn*exp(-m*m/(ww*ww))*(.62+.38*smoothstep(.30,.60,g1c*.7+.3*n2.g));wall=max(wall,wl);let es=e+sun*(.03+.13*g1c);shade=max(shade,inn*(1.-smoothstep(-.03,.03,within(dot(es,ri),dot(es,dr),w)+jag))*shine);
  /* the sand it throws out: heaps along both sides, torn, higher where the ruts bit deep, and tongues of it back over the broken plates */let hc=(m+.055+.05*(n2.g-.5))/(.055+.085*n2.r);let lump=.42+.58*smoothstep(.36,.56,n2.b*.75+n1.g*.25);let hp=hum(hc)*lump*k*smoothstep(-.5,.5,t)*(.60+.40*bn)*(1.-smoothstep(-.05,mix(.01,.05,w.c.w),m));/* outside the brink: what is broken inside stays bare */let tongue=smoothstep(.62,.72,noise(vec2f(x*2.3+sd,t*.42)).r*.62+n3.r*.38)*inn*(1.-hum(rx*.7))*.55*w.c.w*(.4+.6*bn)*smoothstep(.10,.22,m);sand=max(sand,max(hp,tongue));heap+=gw*2.*hc*hp*.80;
  dn+=ri*sign(x+wob)*1.9*rx*ru+ri*(fract(sx)-.5)*2.2*sc-gw*1.9*wl;}
 if(max(ins,sand)<=.002){discard;}
 let open=.50+.50*been*(.35+.65*wound);let sw=(.014+.055*c0.at.w*c0.at.w)*(.50+.95*open)*(.25+1.5*smoothstep(.25,.72,n2.g))+.02*n3.b*open;let whole=smoothstep(.22,.42,c0.at.w*.7+.3*n1.b+.30*nearby+.45*rut+.35*been*wound);let wide=max(sw,foot*.55);let seam=smoothstep(wide,wide*.30,dd)*whole*min(1.,sw/(foot*.35))*ins;let hair=smoothstep(.05,0.,abs(noise(P.xz*1.31+g0c*7.).b-.5))*.5*ins*smoothstep(.25,.6,n2.b);
 let bevel=exp(-dd*dd/(.0036+wide*wide))*whole*ins;let crumb=rut*(.5+.5*n3.g);dn+=(vec2f(g0c,g1c)-.5)*(.55+.45*nearby+.35*been*wound)*ins-c0.n*.85*bevel+gr*(1.2*ins*(.35+.5*been)+2.4*crumb);
 let a0=textureLoad(g0,px,0).rgb;let al=a0*a0;let T=tilt(P,N,al,shine,dn,sat(seam*.85+wall*.55+rut*.45+score*.3));
 let press=ins*mix(.92,.20+.24*nearby+.14*been*(.4+.6*wound),day)*(.60+.80*g0c);let dark=sat(1.-(1.-sat(press))*(1.-seam*.90)*(1.-hair*.55)*(1.-rut*mix(.74,.62,day))*(1.-score*.55)*(1.-wall*.55)*(1.-shade*.62));
 var give=T.rgb;var take=1.-(1.-T.a)*(1.-dark);
 {/* beside his lamp and his own hot iron it has to burn brighter to be seen */let hl=1.+min(9.*luma(lit(P,N,shine)),6.);let nt=1.-day;let sp=F.uTime*(.5+2.2*wound);let glow=smoothstep(.42,.70,noise(P.xz*.8+vec2f(sp*.05,-sp*.03)).r*.5+noise(P.xz*2.6-vec2f(sp*.04,sp*.07)).b*.5);let bed=max(smoothstep(wide*.8,wide*.1,dd)*whole*ins,wall*2.4);give+=nt*bed*hl*(.45+.9*nearby+.7*been*wound)*(.60+.65*wound)*mix(vec3f(.60,.035,.004),vec3f(1.,.30,.045),glow*glow)*(.55+1.25*glow);give+=nt*hl*rut*rut*(.55+.45*been)*(.60+.70*wound)*mix(vec3f(.62,.045,.005),vec3f(1.,.32,.05),glow)*(.30+1.1*glow);}
 /* the sand is the sand of the place, dry and pale, and stands up in the light; where no sand blows it is snow */let sa=smoothstep(.22,.55,sand+.16*(n3.b-.5));if(sa>.003){let tone=mix(al,select(vec3f(.60,.65,.72),vec3f(.54,.28,.12),dry>.5),.85);let S=normalize(N+vec3f(heap.x+gr.x*2.5,0.,heap.y+gr.y*2.5));let sg=tone*lit(P,S,shine)*(.88+.24*n3.g);give=mix(give,sg,sa);take=mix(take,1.,sa);}
 if(take<=.003&&luma(give)<=.0005){discard;}return ok4(vec4f(min(give,vec3f(24.)),sat(take)));}
