//#use carve
//#use crust
// The ground a blow is about to cover, for every enemy that says so with mark() (js/fight-show.js: F.uMark, F.uMarkA, F.uMarkB): a lane, a sector, or a spot something comes down on. It gives way under what is coming: the crust breaks into plates, they sink a hand deep and tilt, and lie darker and pressed; the cracks between them open until it strikes. The edge is where the plates broke off, plate by plate: no line is drawn round it, neither straight nor round nor everywhere as wide.
// All of it is there in the first tenth of a second, edge to edge. What grows after that runs the way the blow will go, from the beast outward (a spot splits from its rim to the middle); when it has got to the end, it strikes. The plates are lit by the sun and the lamps like the ground they were (carve.wgsl): by day their dark counts; by night, when dark does not show, heat stands deep in some of the cracks.
// Where water stands (tW, from place.depth: ground-mark.js) it is the bed that breaks: sand clouds the water, and the foam lies on it in the same torn net.
// Fair to the hand: every spot that is struck lies inside, and no plate reaches farther out than OUT+JAG, a hand's breadth. Lies on the ground alone (tGo), never over a leg, a stone or a man
const OUT=.02;const JAG=.18;
struct Mark{t:vec4f/* seconds it has been there, is there water in it, how many pieces it has, how far something runs on outward from a spot (0: nothing does) */,box:vec4f/* the square of tW: its corner x,z, one over its side | how far that has run already */,part:array<vec4f,4>/* the pieces: from, to (radians), from, to (metres) */}
@bind var<uniform> A:Mark;
@bind var<uniform> R:array<vec4f,2>;
@bind var tW:texture_2d<f32>;
@bind var tGo:texture_2d<f32>;
@bind var tD:texture_depth_2d;
@bind var g0:texture_2d<f32>;
@bind var g1:texture_2d<f32>;
@vertex fn vs(@builtin(vertex_index) v:u32)->@builtin(position) vec4f{return vec4f(f32((v<<1u)&2u)*2.-1.,f32(v&2u)*2.-1.,0.,1.);}
fn ground(p:vec2f)->f32{let n=vec2f(textureDimensions(tGo));let u=(p-R[0].xy)*R[0].zw;if(any(u<vec2f(0.))||any(u>=vec2f(1.))){return -999.;}return textureLoad(tGo,vec2i(u*n),0).r;}
fn deep(p:vec2f)->f32{if(A.t.y<=0.){return 0.;}let u=(p-A.box.xy)*A.box.z*32.-.5;let i=vec2i(floor(u));let f=u-floor(u);let a=vec2i(0);let b=vec2i(31);return mix(mix(textureLoad(tW,clamp(i,a,b),0).r,textureLoad(tW,clamp(i+vec2i(1,0),a,b),0).r,f.x),mix(textureLoad(tW,clamp(i+vec2i(0,1),a,b),0).r,textureLoad(tW,clamp(i+vec2i(1),a,b),0).r,f.x),f.y);}
// the smaller of two, worn round where they meet
fn worn(a:f32,b:f32,k:f32)->f32{let h=max(k-abs(a-b),0.)/k;return min(a,b)-h*h*k*.25;}
// the same in one piece of a ring
fn piece(a:f32,r:f32,s:vec4f)->f32{return worn(min(a-s.x,s.y-a)*r,min(r-s.z,s.w-r),.10);}
// metres inside the rule's edge at e (on the ground, from where it is struck)
fn within(e:vec2f)->f32{let sn=sin(F.uMarkA.x);let cn=cos(F.uMarkA.x);let q=vec2f(e.x*cn-e.y*sn,e.x*sn+e.y*cn);if(F.uMark.w<1.5){return worn(F.uMarkB.x-abs(q.x),min(q.y-F.uMarkA.y,F.uMarkA.z-q.y),.10);}
 let r=length(e);if(F.uMark.w>2.5){return F.uMarkA.z-r;}let a=atan2(q.x,q.y);let n=i32(A.t.z);if(n>0){/* inside any of them is inside: one edge round them all */var m=-9.;for(var i=0;i<n;i++){m=max(m,piece(a,r,A.part[i]));}return m;}let s=select(min(a-F.uMarkB.x,F.uMarkB.y-a)*r,9.,F.uMarkB.y-F.uMarkB.x>6.2);return worn(s,min(r-F.uMarkA.y,F.uMarkA.z-r),.10);}
@fragment fn fs(@builtin(position) c:vec4f)->@location(0) vec4f{let px=vec2i(c.xy);let d=textureLoad(tD,px,0);if(d>=1.){discard;}var P=worldAt(c.xy/F.uRes,d);let far=F.uMarkA.z;let lane=F.uMark.w<1.5;let spot=F.uMark.w>2.5;let more=select(0.,A.t.w,spot);if(length(P.xz-F.uMark.xz)>max(far,more)+select(.8,F.uMarkB.x+.8,lane)||abs(P.y-F.uMark.y)>1.4){discard;}
 let N0=octD(textureLoad(g1,px,0).xy);let on=smoothstep(.35,.62,N0.y)*smoothstep(.42,.24,abs(P.y-ground(P.xz)));if(on<=0.){discard;}
 /* the picture knows the bed under the water: the mark floats on top */var h=deep(P.xz);if(h>.01){let v=F.uCam-P;P+=v*h/max(v.y,.5);h=deep(P.xz);}let wet=smoothstep(.02,.09,h);let N=normalize(mix(N0,vec3f(0.,1.,0.),wet));
 let e=P.xz-F.uMark.xz;let r=length(e);let m0=within(e);let all=max(m0,select(-9.,more-r,more>0.));if(all<-.74){discard;}
 let p=F.uMarkA.w;let foot=length(P-F.uCam)*2./(F.uP[1].y*F.uRes.y);let sn=sin(F.uMarkA.x);let cn=cos(F.uMarkA.x);let q=vec2f(e.x*cn-e.y*sn,e.x*sn+e.y*cn);let an=atan2(q.x,q.y);let n1=noise(P.xz*.62+.17);let n2=noise(P.xz*1.9);let n3=noise(P.xz*5.3+.4);
 /* it begins somewhere under the beast, not at a line */let t=select(r,q.y,lane);let k=on*F.uMarkB.z*smoothstep(0.,.07,A.t.x)*select(smoothstep(F.uMarkA.y-.1,F.uMarkA.y+select(.7,.2,A.t.z>0.),t+(n1.g-.5)*.4),1.,spot)*select(1.,smoothstep(A.box.w-.12,A.box.w+.22,r+(n2.g-.5)*.2),A.box.w>0.);if(k<=.002){discard;}
 /* the plates: along a lane they are drawn out the way it goes */let drawn=lane&&wet<.5;/* plates of every size: the net itself is pulled wide here and tight there */let size=select(vec2f(.56),vec2f(.48,.72),drawn);let warp=vec2f(sin(P.z*1.37+1.9*sin(P.x*.71)),sin(P.x*1.61+1.7*sin(P.z*.83+2.)))*.30+(n3.rb-.5)*.07;let c0=slabAt(select(P.xz,q+F.uMark.xz*.37,drawn)/size+warp);let dd=max(c0.at.z,0.)*.56;var cn2=c0.n;if(drawn){cn2=vec2f(c0.n.x*cn+c0.n.y*sn,-c0.n.x*sn+c0.n.y*cn);}let g0c=c0.at.x;let g1c=c0.at.y;
 /* which way is inward, and metres inside the edge as the plates broke off: never less than the rule's own */let g=vec2f(within(e+vec2f(.04,0.))-m0,within(e+vec2f(0.,.04))-m0)/.04;/* some plates broke off at the line, some took a piece more with them, and every break is toothed */let jag=OUT+JAG*sat(.62*smoothstep(.25,.85,g0c)+.34*smoothstep(.36,.62,n3.g)*smoothstep(.2,.7,g1c+.3*n2.r)+.16*abs(fract(dot(P.xz,vec2f(1.9,1.3))+g1c*3.)*2.-1.));let m=m0+jag;let m2=more-r+jag*.9;
 let R1=max(far-F.uMarkA.y,.1);let shine=moonTap(P+N*.03)*cloud(P);let day=sat(luma(F.uMoonCol)*max(F.uMoonDir.y,0.)*1.2);
 let run=select(F.uMarkA.y+R1*smoothstep(0.,.98,p),far*smoothstep(0.,.98,p),spot);let on1=select(t,far-r,spot);let been=smoothstep(run+.25,run-.55,on1+(g1c-.5)*.9);let aa=max(foot*.7,.012);let in1=smoothstep(-aa,aa,m);let in2=select(0.,smoothstep(-aa,aa,m2)*(1.-in1),more>0.);
 var give=vec3f(0.);var take=0.;
 if(wet<.999){
  /* hard: how much of the blow this plate gets. The ground a stamp's sand only runs over (more) is split, but hardly sinks */let hard=in1+in2*.45;let open=.50+.50*been*(.35+.65*p);
  /* the seams: here a finger wide, there a hair, here and there none */let sw=(.014+.060*c0.at.w*c0.at.w)*(.45+.95*open)*(.25+1.5*smoothstep(.25,.72,n2.g))+.02*n3.b*open;let whole=smoothstep(.24,.44,c0.at.w*.7+.3*n1.b+.30*exp(-max(m,0.)*2.)+.35*been*p)*in1;let wide=max(sw,foot*.55);let seam=smoothstep(wide,wide*.30,dd)*whole*min(1.,sw/(foot*.35))*in1;
  let hair=smoothstep(.05,.0,abs(noise(P.xz*1.31+g0c*7.).b-.5))*.5*hard*smoothstep(.25,.6,n2.b);
  var split=0.;if(spot){split=splits(an,r,far,p,foot)*in1;if(in2>0.){split=max(split,runs(an,r,far,more,p,foot)*in2);}}
  /* where it broke off: a step down, as steep and as broad as the plate beside it left it */let w=max(.03+.24*g1c*n2.b,foot*1.2);let wall=in1*exp(-m*m/(w*w))*(.10+.90*smoothstep(.30,.66,g1c*.7+.3*n2.g));/* it lies deeper than the ground beside it: the brink throws its shadow in, on the side of the sun alone */let sun=F.uMoonDir.xz/max(F.uMoonDir.y,.25);let sink=(.03+.17*g1c)*in1+.035*in2;let es=e+sun*sink;let shade=max(in1*(1.-smoothstep(-.03,.03,within(es)+jag)),in2*(1.-smoothstep(-.02,.02,more-length(es)+jag*.9)))*shine;
  let w2=max(.03+.07*g1c*n2.b,foot);let wall2=in2*exp(-m2*m2/(w2*w2))*smoothstep(.42,.70,n2.r*.5+g1c*.5);
  /* and some of the seams tear on a little way into the ground beside it, thin as a hair at the end: it is not struck there, and it is not dark, but the break is no drawn line */let on2=.002+(.08+.64*pow(fract(c0.at.w*7.3+g0c*3.),2.))*smoothstep(.22,.46,c0.at.w+.3*(n1.g-.5));let vein=(1.-max(in1,in2))*smoothstep(-on2,-on2*.4,all)*smoothstep(1.,.25,dd/max((.010+.034*c0.at.w)*(1.+all/on2)*(.5+n2.g)+.004,foot*.5))*min(1.,.034/foot);
  /* clods it threw over the edge, few and small */let clod=smoothstep(.62,.74,n3.r)*smoothstep(-.24,-.06,all+.08*n2.b)*smoothstep(.50,.62,n2.r)*(1.-max(in1,in2));
  /* slopes, metres up for each metre */let lean=(vec2f(g0c,g1c)-.5)*(.34+.50*exp(-max(m,0.)*1.5)+.35*been*p)*hard;let bevel=exp(-dd*dd/(.0036+wide*wide))*whole*hard;let gr=vec2f(noise(P.xz*5.3+.4+vec2f(.03,0.)).r-n3.r,noise(P.xz*5.3+.4+vec2f(0.,.03)).r-n3.r);
  let out=e/max(r,.01);var dn=lean-cn2*.85*bevel-g*2.1*wall+out*1.6*wall2+gr*(3.4*clod+1.2*hard*(.35+.5*been));if(spot){dn+=(e/far)*r*r/(far*far)*.6*(.3+.7*p)*in1;}
  let a0=textureLoad(g0,px,0).rgb;let al=a0*a0;let T=tilt(P,N,al,shine,dn*k,sat(seam*.85+wall*.55+split*.8+wall2*.4)*k);
  /* pressed: the damp comes up. Each plate as dark as it was pressed, most of all beside the edge */let near=exp(-max(m,0.)*1.5);let press=in1*(.55+.24*near+.10*been*(.4+.6*p))*(.56+.80*g0c+.5*(n1.b-.35))+in2*(.27+.34*exp(-max(m2,0.)*2.6)+.08*p)*(.72+.34*g0c+.8*(n1.b-.35));
  let dark=k*sat(1.-(1.-sat(press))*(1.-seam*.90)*(1.-hair*.55)*(1.-split*mix(.74,.92,in1))*(1.-wall*.40)*(1.-shade*.62)*(1.-wall2*.55)*(1.-clod*.45)*(1.-vein*.72));
  give=T.rgb+al*vec3f(1.,.62,.30)*luma(F.uMoonCol)*shine*max(F.uMoonDir.y,0.)*.035*press*k;take=1.-(1.-T.a)*(1.-dark);
  /* by night the dark does not show: then heat stands in the seams, in some of them, deep down */let nt=1.-day;let sp=F.uTime*(.5+2.2*p);let glow=smoothstep(.42,.70,noise(P.xz*.8+vec2f(sp*.05,-sp*.03)).r*.5+noise(P.xz*2.6-vec2f(sp*.04,sp*.07)).b*.5);let bed=max(smoothstep(wide*.8,wide*.1,dd)*whole*hard,max(split,wall*.55*smoothstep(.3,.6,n2.r)));
  give+=k*nt*vein*smoothstep(-.35,0.,all)*vec3f(.34,.028,.003)*(.3+p);give+=k*nt*bed*(.25+.9*near+.5*been*p)*(.35+.9*p)*mix(vec3f(.60,.035,.004),vec3f(1.,.30,.045),glow*glow)*(.10+1.15*glow);}
 if(wet>.001){
  /* the same net in foam, drifting and torn; thick where it is fresh along the edge, here a hand broad and there nothing. Between it the water is thick with sand */let s=A.t.x;let f1=noise(P.xz*1.15+vec2f(s*.05,-s*.03)).r*.6+noise(P.xz*3.4-vec2f(s*.07,s*.05)).g*.4;let lace=smoothstep(.085,.01,dd+(n3.g-.5)*.07+(f1-.5)*.12);let old=.30+.70*smoothstep(.34,.60,f1);let i1=max(in1,in2*.6);let fw=.10+1.05*n1.b*n2.g*g1c+.16*g0c;let rim=in1*smoothstep(fw,fw*.25,m+(n3.r-.5)*.22)*(.35+.65*old)*(.50+.50*lace)+in2*smoothstep(fw*.5,0.,m2)*old*.7;let churn=i1*(.46+.40*been*(.4+.6*p))*lace*old*mix(old,1.,.4)+in1*been*p*smoothstep(.58,.74,f1)*.5;let foam=sat(max(rim,churn)+crownOf(m,s)*lace*.35);
  let rip=sin(m*13.+s*10.+n1.g*2.)*exp(-abs(m)*2.1)*(.45+.45*p)*(1.-foam);let L0=lit(P,normalize(vec3f(-g.x*rip*.5,1.,-g.y*rip*.5)),shine);let silt=i1*(.50+.20*been+.55*(n1.b-.3)+.25*(f1-.4))*(1.-foam);
  let gw=.74*L0*foam+L0*vec3f(.20,.135,.075)*silt+mix(F.uSkyH,F.uSkyZ,.4)*max(rip,0.)*.34*i1;let tw=1.-(1.-foam*.90)*(1.-max(-rip,0.)*.40*i1)*(1.-silt);give=mix(give,gw*k,wet);take=mix(take,tw*k,wet);}
 if(take<=.003&&luma(give)<=.0005){discard;}return ok4(vec4f(min(give,vec3f(24.)),sat(take)));}
// eleven cracks that run in from the rim of a spot, crooked, each as far as it likes, all of them opening until it lands
fn splits(an:f32,r:f32,far:f32,p:f32,foot:f32)->f32{let n=11.;let t=(an/(2.*PI)+.5)*n;let into=far-r;var k=0.;for(var j=-1;j<2;j++){let c0=floor(t)+f32(j);let id=c0-n*floor(c0/n);let hs=fract(sin(id*12.9898+3.1)*43758.5453);let wv=(noise(vec2f(r*.40+hs*3.,id*.37)).r-.5)*1.7+(noise(vec2f(r*1.7+hs,id*.61)).g-.5)*.35;let c=c0+.5+(hs-.5)*.7+wv*min(into*1.6,.7);let len=far*(.42+.56*hs)*(.35+.65*smoothstep(0.,.92,p));let w=max((.055+.040*hs)*(.55+.45*p)*(1.-into/len),foot*.75);k=max(k,hum(abs(t-c)*2.*PI/n*max(r,.12)/w)*smoothstep(len,len*.72,into));}return k;}
// and the cracks the sand will run along, outward from the spot: crooked, forked, thinner and thinner, each as far as it likes and some to the very end
fn saw(x:f32)->f32{return abs(fract(x)*2.-1.);}
fn runs(an:f32,r:f32,far:f32,more:f32,p:f32,foot:f32)->f32{let n=13.;let L=more-far;let o=r-far;var k=0.;for(var b=0;b<2;b++){let fb=f32(b);let n2=n*(1.+fb);let t=(an/(2.*PI)+.5)*n2;for(var j=-1;j<2;j++){let c0=floor(t)+f32(j);let id=c0-n2*floor(c0/n2);let hs=hash1(id*12.9898+3.1+fb*57.);let wv=((saw(r*.43+hs*9.)-.5)*.80+(saw(r*1.13+hs*23.)-.5)*.34+(saw(r*2.9+hs*5.)-.5)*.12)*min(o*1.8,1.);let c=c0+.5+(hs-.5)*.7+wv;let from1=fb*L*(.25+.35*hs);let to=L*(.50+.75*hs)*(.60+.40*smoothstep(0.,.92,p));let w=max((.060+.045*hs-.022*fb)*(.60+.40*p)*(1.-.75*sat(o/to))*(.55+.9*noise(vec2f(r*.3,id*.23)).b),foot*.6);k=max(k,hum(abs(t-c)*2.*PI/n2*r/w)*smoothstep(to+.05,to*.75,o)*smoothstep(from1-.02,from1+.05,o));}}return k;}
// one ring that runs outward from the edge as it breaks
fn crownOf(m:f32,s:f32)->f32{let o=min(s*1.6,.55);return hum((m+o)/.07)*smoothstep(.55,.1,s);}
