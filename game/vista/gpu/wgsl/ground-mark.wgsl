//#use carve
// The ground a blow is about to cover, for every enemy that says so with mark() (js/fight-show.js: F.uMark, F.uMarkA, F.uMarkB): a lane, a sector, or a spot something comes down on. The rule's own edge is torn open: a furrow, dark at the bottom, with the grit it threw outward lying beside it and heat in its cracks that kindles as the blow comes near.
// All of it is there in the first tenth of a second: the ground beside the furrow goes dark, and one pulse of heat runs along the whole edge. Inside, the ground is raked the way the blow will go, from the beast outward (a spot cracks from its rim to the middle); when that has got to the end, it strikes. Nothing is a line, a frame or a sheet of colour: it is lit by the sun and the lamps like the ground it lies in (carve.wgsl).
// Where water stands (tW, from place.depth: ground-mark.js) nothing burns: foam breaks along the same edge, ripples run off it, and inside the water is churned white.
// Lies on the ground alone (tGo), never over a leg, a stone or a man. The rule's edge is the middle of the furrow, everywhere to within a hand's breadth; the corners are worn round by no more than that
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
fn piece(a:f32,r:f32,s:vec4f)->f32{return worn(min(a-s.x,s.y-a)*r,min(r-s.z,s.w-r),.42);}
// metres inside the rule's edge at e (on the ground, from where it is struck)
fn within(e:vec2f)->f32{let sn=sin(F.uMarkA.x);let cn=cos(F.uMarkA.x);let q=vec2f(e.x*cn-e.y*sn,e.x*sn+e.y*cn);if(F.uMark.w<1.5){return worn(F.uMarkB.x-abs(q.x),min(q.y-F.uMarkA.y,F.uMarkA.z-q.y),.42);}
 let r=length(e);if(F.uMark.w>2.5){return F.uMarkA.z-r;}let a=atan2(q.x,q.y);let n=i32(A.t.z);if(n>0){/* inside any of them is inside: one edge round them all */var m=-9.;for(var i=0;i<n;i++){m=max(m,piece(a,r,A.part[i]));}return m;}let s=select(min(a-F.uMarkB.x,F.uMarkB.y-a)*r,9.,F.uMarkB.y-F.uMarkB.x>6.2);return worn(s,min(r-F.uMarkA.y,F.uMarkA.z-r),.42);}
@fragment fn fs(@builtin(position) c:vec4f)->@location(0) vec4f{let px=vec2i(c.xy);let d=textureLoad(tD,px,0);if(d>=1.){discard;}var P=worldAt(c.xy/F.uRes,d);let far=F.uMarkA.z;let lane=F.uMark.w<1.5;let spot=F.uMark.w>2.5;let more=select(0.,A.t.w,spot);if(length(P.xz-F.uMark.xz)>max(far,more)+select(.9,F.uMarkB.x+.9,lane)||abs(P.y-F.uMark.y)>1.4){discard;}
 let N0=octD(textureLoad(g1,px,0).xy);let on=smoothstep(.35,.62,N0.y)*smoothstep(.42,.24,abs(P.y-ground(P.xz)));if(on<=0.){discard;}
 /* the picture knows the bed under the water: the mark floats on top */var h=deep(P.xz);if(h>.01){let v=F.uCam-P;P+=v*h/max(v.y,.5);h=deep(P.xz);}let wet=smoothstep(.02,.09,h);let N=normalize(mix(N0,vec3f(0.,1.,0.),wet));
 let e=P.xz-F.uMark.xz;let r=length(e);let m0=within(e);if(max(m0,select(-9.,more-r,more>0.))<-.75){discard;}
 let p=F.uMarkA.w;let foot=length(P-F.uCam)*2./(F.uP[1].y*F.uRes.y);let sn=sin(F.uMarkA.x);let cn=cos(F.uMarkA.x);let q=vec2f(e.x*cn-e.y*sn,e.x*sn+e.y*cn);let an=atan2(q.x,q.y);let n1=noise(P.xz*.62+.17);let n2=noise(P.xz*1.9);let n3=noise(P.xz*5.3+.4);
 /* it begins somewhere under the beast, not at a line */let t=select(r,q.y,lane);let k=on*F.uMarkB.z*select(smoothstep(F.uMarkA.y-.1,F.uMarkA.y+select(.7,.2,A.t.z>0.),t+(n1.g-.5)*.4),1.,spot)*select(1.,smoothstep(A.box.w-.12,A.box.w+.22,r+(n2.g-.5)*.2),A.box.w>0.);if(k<=.002){discard;}
 /* which way is inward */let g=vec2f(within(e+vec2f(.04,0.))-m0,within(e+vec2f(0.,.04))-m0)/.04;let m=m0+(n1.r-.5)*.13+(n2.g-.5)*.07;
 /* the pulse: along the whole edge in seven hundredths of a second, then it cools */let R1=max(far-F.uMarkA.y,.1);let along=select(abs(an-select(F.uMarkB.w,0.,spot))/max(F.uMarkB.y,.1),(t-F.uMarkA.y)/R1,lane);let since=A.t.x-.07*sat(along);let pulse=smoothstep(-.01,.03,since)*exp(-max(since-.05,0.)*5.);
 let shine=moonTap(P+N*.03)*cloud(P);let day=sat(luma(F.uMoonCol)*max(F.uMoonDir.y,0.)*shine*1.2);
 let run=select(F.uMarkA.y+R1*smoothstep(0.,.98,p),far*smoothstep(0.,.98,p),spot);let on1=select(t,far-r,spot);let been=smoothstep(run+.12,run-.45,on1+(n1.g-.5)*.7);let sideways=select(vec2f(r*1.05+n1.r*.35,an*.79577),vec2f(q.x*.95+n1.r*.22,t*.10),lane);let v=noise(sideways).r*.62+noise(sideways*vec2f(2.7,3.)+.31).g*.38;let inner=smoothstep(.03,.30,m);
 var give=vec3f(0.);var take=0.;
 if(wet<.999){
  /* the furrow: here broad, there narrow, here and there a crumb has fallen back into it */let w=max(.10+.22*n1.b*n1.b+.05*n2.r,foot*2.2);let open=mix(.92,1.,smoothstep(0.,.35,p))*(.78+.22*smoothstep(.30,.46,n2.b));let x=m/w;let cut=hum(x)*open;
  /* what was thrown out of it, all to the outside */let y=(m+w*1.75)/(w*1.05);let heap=hum(y)*open*smoothstep(.32,.62,n2.r*.55+n3.g*.5);let crumbs=smoothstep(.60,.72,n3.r)*smoothstep(-.55,-.10,m)*smoothstep(.04,-.04,m)*open;
  /* raked inside, the way it will go: along a lane, round in a sector. A spot is split from its rim inward */let split=select(0.,splits(an,r,far,p,foot),spot);let rake=select(smoothstep(.50,.63,v)*(.5+.5*n2.g),0.,spot)*been*inner+split*smoothstep(-.02,.05,m);
  /* what runs on from a spot (more): ground that is only grazed. A thin furrow at its end, crumbled away in places, and scratches that reach for it from the rim of the blow, all the way before it lands */var cut2=0.;var core2=0.;var rake2=0.;var soot2=0.;let m2=more-r+(n1.r-.5)*.16+(n2.g-.5)*.09;if(more>0.){let w2=max(.075+.10*n1.b*n1.b,foot*1.9);let gone=.35+.65*smoothstep(.36,.50,n2.b*.6+n1.g*.4);cut2=hum(m2/w2)*gone;core2=hum(m2/max(w2*.45,foot*.9))*gone;let go2=more*smoothstep(0.,.95,p);let to2=max(smoothstep(go2+.1,go2-.5,r+(n1.g-.5)*.6),0.);let skirt=smoothstep(.02,-.25,m)*smoothstep(0.,.25,m2);let v2=noise(vec2f(r*.55+n1.r*.35,an*2.0*.79577)).r*.62+noise(vec2f(r*1.5,an*4.77465+.31)).g*.38;rake2=smoothstep(.52,.64,v2)*(.5+.5*n2.g)*to2*skirt;soot2=max(cut2*.86,max(rake2*.80,sat(smoothstep(-.10,.05,m2)*exp(-max(m2,0.)*2.6)*(.3+.9*n1.b)*.62+skirt*(.11+.17*to2)*(.35+1.2*n1.b))));}
  /* slopes, metres up for each metre */let across=select(e/max(r,.01),vec2f(cn,-sn),lane);let dv=(noise(sideways+vec2f(.012,0.)).r-noise(sideways-vec2f(.012,0.)).r)*(rake+.25*been*inner);
  var dn=g*(2.3*x*cut-1.5*y*heap)+select(across*dv*-5.,(e/far)*r*r/(far*far)*.75*(.35+.65*p)*inner,spot);let gr=vec2f(noise(P.xz*5.3+.4+vec2f(.03,0.)).r-n3.r,noise(P.xz*5.3+.4+vec2f(0.,.03)).r-n3.r);dn+=gr*(3.6*(heap+crumbs)+1.3*max(rake,rake2*.7))-e/max(r,.01)*1.7*m2/.12*cut2;
  let a0=textureLoad(g0,px,0).rgb;let T=tilt(P,N,a0*a0,shine,dn*k,sat(cut*.72+rake*.30+cut2*.5+rake2*.2)*k);
  /* heat, down in the cracks of it. By day dark counts and light does not */let sp=F.uTime*(.5+2.2*p);let crack=smoothstep(.40,.70,noise(P.xz*.8+vec2f(sp*.05,-sp*.03)).r*.5+noise(P.xz*2.6-vec2f(sp*.04,sp*.07)).b*.5);let core=hum(m/max(w*mix(.42,.30,day),foot*.9))*open*mix(1.,smoothstep(.12,.55,crack),day);let hot=.22+.28*p+mix(1.15,.70,day)*p*p;
  let ember=mix(vec3f(.85,.045,.005),vec3f(1.,.30,.045),crack*crack);
  give=T.rgb+k*mix(1.,3.,day)*(hot*mix(1.9,.72,day)*(ember*core*(.30+1.45*crack)+vec3f(1.,.15,.02)*rake*select(crack*.30,.22+1.1*crack,spot)+vec3f(1.,.24,.04)*been*inner*hum((on1-run+.12+(n1.g-.5)*.7)/.16)*(.10+.30*crack)*step(p,.995))
   +hot*mix(.75,.30,day)*ember*(core2*(.22+1.1*crack)+rake2*crack*.22)
   +pulse*mix(1.,.42,day)*(ember*core2*(.25+.7*crack)+ember*core*(.50+1.3*crack)+vec3f(1.,.16,.02)*hum(m/(w*2.2))*(.05+.22*crack)*(1.-.7*day)));
  /* and the ground is scorched where it is hot: soot, in clouds, never a sheet. Beside the edge, all along the inside, it is dark from the first moment */let clouds=.35+1.2*n1.b;let beside=smoothstep(-.16,.05,m)*exp(-max(m,0.)*2.3)*(.45+1.1*n1.b*(.5+n2.g));
  let soot=k*max(cut*.97,max(rake*mix(select(.70,.95,spot),.95,day),max(sat(beside*mix(.85,1.05,day))*.92,sat(inner*(mix(.18,.24,day)+been*mix(.12+.28*p,.16+.34*p,day))*clouds)*.80)));
  take=1.-(1.-T.a)*(1.-sat(max(soot,soot2*k)));}
 if(wet>.001){
  /* foam: torn, drifting, thick on the edge, in threads inside where the water is churned */let s=A.t.x;let f1=noise(P.xz*1.15+vec2f(s*.05,-s*.03)).r*.6+noise(P.xz*3.4-vec2f(s*.07,s*.05)).g*.4;let web=1.-smoothstep(0.,.10,abs(f1-.5));let wide=.15+.12*n1.b;let far2=select(9.,more-r+(n1.r-.5)*.16,more>0.);let rim=hum(m/wide)*(.45+.55*smoothstep(.36,.56,f1))+hum(m/(wide*2.4))*web*.55+hum(far2/(wide*.8))*(.25+.45*smoothstep(.40,.58,f1));let churn=inner*been*(web*.55+smoothstep(.55,.70,v)*.45)*(.35+.65*p);let foam=sat(rim*(.80+.35*pulse)+churn+crownOf(m,s)*web*.4);
  /* ripples run off it both ways; one side of each shows the sky, the other the dark under it */let rip=sin(m*13.-sign(m)*s*10.+n1.g*2.)*exp(-abs(m)*2.1)*(.55+.45*p)*(1.-foam);let L0=lit(P,normalize(vec3f(-g.x*rip*.5,1.,-g.y*rip*.5)),shine);
  let gw=.78*L0*foam+mix(F.uSkyH,F.uSkyZ,.4)*max(rip,0.)*.42+L0*max(rip,0.)*.10;let tw=1.-(1.-foam*.92)*(1.-max(-rip,0.)*.55)*(1.-.34*hum((m+.34)/.16))*(1.-.16*inner*been);give=mix(give,gw*k,wet);take=mix(take,tw*k,wet);}
 if(take<=.003&&luma(give)<=.0005){discard;}return ok4(vec4f(min(give,vec3f(24.)),sat(take)));}
// eleven cracks that run in from the rim of a spot, crooked, each as far as it likes, all of them opening until it lands
fn splits(an:f32,r:f32,far:f32,p:f32,foot:f32)->f32{let n=11.;let t=(an/(2.*PI)+.5)*n;let into=far-r;var k=0.;for(var j=-1;j<2;j++){let c0=floor(t)+f32(j);let id=c0-n*floor(c0/n);let hs=fract(sin(id*12.9898+3.1)*43758.5453);let wv=(noise(vec2f(r*.40+hs*3.,id*.37)).r-.5)*1.7+(noise(vec2f(r*1.7+hs,id*.61)).g-.5)*.35;let c=c0+.5+(hs-.5)*.7+wv*min(into*1.6,.7);let len=far*(.42+.56*hs)*(.35+.65*smoothstep(0.,.92,p));let w=max((.055+.040*hs)*(.55+.45*p)*(1.-into/len),foot*.75);k=max(k,hum(abs(t-c)*2.*PI/n*max(r,.12)/w)*smoothstep(len,len*.72,into));}return k;}
// one ring that runs outward from the edge as it breaks
fn crownOf(m:f32,s:f32)->f32{let o=min(s*1.6,.55);return hum((m+o)/.07)*smoothstep(.55,.1,s);}
