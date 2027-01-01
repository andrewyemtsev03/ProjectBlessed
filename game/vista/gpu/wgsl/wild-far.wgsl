//#use wild-sky
// THE SEA FROM A HUNDRED METRES ON, as far as the eye goes: how deep it is, its swell, the sun on it, the surf on far beaches, and the reef round the Lost Shore as one sees it from the Watchers' Terrace. wild-sea.wgsl asks here; nearer than that it draws every wave itself, and under the game's own look nothing of this is ever seen
// It knows of the far land what the wide picture tells (gpu/wild/sea.js): metres inland from the nearest shore (minus: out to sea) and how high the ground lies. Everything else is noise, so it costs the same everywhere
const ISLE=vec2f(0.,-110.);// the middle of the island, as the page counts
fn farOf(p:vec2f)->vec2f{let u=(p-A.w.xy)*A.w.z;let e=max(abs(u.x-.5),abs(u.y-.5));if(e>=.498){return vec2f(-400.,-40.);}return mix(textureSampleLevel(tWide,sCla,u,0.).gb,vec2f(-400.,-40.),smoothstep(.45,.497,e));}
// what the depth does to the light that comes back: pale over sand, turquoise, blue, and the dark blue of open water
fn depths(d:f32)->vec3f{let a=mix(vec3f(.330,.455,.365),vec3f(.070,.375,.360),smoothstep(.1,1.5,d));let b=mix(a,vec3f(.012,.190,.290),smoothstep(1.3,5.2,d));return mix(b,vec3f(.0035,.058,.155),smoothstep(4.5,15.,d));}
// one long swell: which way it leans. d: whither it runs, l: metres from back to back
fn roller(p:vec2f,d:vec2f,l:f32,w:f32)->vec2f{let k=6.2832/l;let x=dot(p,d)*k-F.uTime*sqrt(9.8*k)+w;return d*(cos(x)+.35*cos(2.*x+.6));}
// near: what the water close by looks like there, t: metres from the eye, wide: metres a point of the picture covers, k: how far the waves close by leave this place to us
fn offshore(near:vec3f,P:vec3f,t:f32,wide:f32,k:f32)->vec3f{let p=P.xz;let tm=F.uTime;let far=smoothstep(34.,105.,t);if(far<=0.){return near;}let V=normalize(F.uCam-P);var q=farOf(p);/* within the near picture that one knows better: single rocks and ledges have their shore there, which the wide one is too coarse for */{let e=smoothstep(.492,.45,rim(p));if(e>0.){let l=landAt(p);q.y=mix(q.y,l.x,e);if(l.z>-31.){q.x=mix(q.x,max(q.x,l.z),e);}}}let out=-q.x;
 let a=noise(p*.0031+vec2f(tm*.0006,0.)).rg-.5;let b=noise(p*.0127).rg-.5;let c=noise(p*.047).rg-.5;
 // the reef: a ring of coral where the swell breaks, and a shallow, still lagoon between it and the beach
 let isle=smoothstep(345.,270.,distance(p,ISLE));let ring=74.+a.x*64.+b.x*26.+c.x*7.;let over=out-ring;let in_=isle*smoothstep(9.,-7.,over);
 var d=max(-q.y,0.);d=mix(d,min(d,.35+.085*min(out,16.)+1.9*sat(.5+b.y*2.2+a.y)*smoothstep(8.,30.,out)),in_);d=mix(d,min(d,7.+(over*.22)),isle*smoothstep(60.,0.,over)*step(0.,over));
 let heads=in_*smoothstep(.02,.16,b.x*.9+c.y*.8+.05)*smoothstep(7.,20.,out)+isle*exp(-over*over/90.)*.75;
 var body=mix(depths(d),vec3f(.040,.088,.058),sat(heads)*.72);
 // wind on it: wide dark and light paths, seldom one of them hard
 let gust=a.y*.55+b.y*.42;body*=1.+gust*.62*mix(1.,.35,in_);
 // the swell comes from the south-west and runs round the island; behind the reef it is flat. Too far off to be told apart it goes out
 let low=V.y;let open=(1.-in_*.9)*smoothstep(0.,40.,out);let fine=smoothstep(900.,260.,t);let warp=a.x*9.+b.x*3.;var sl=(roller(p,vec2f(.80,-.60),46.,warp)*.055+roller(p,vec2f(.97,.24),27.,warp*1.4+1.)*.042*fine+roller(p,vec2f(.50,-.866),15.,warp*2.+2.)*.034*smoothstep(330.,120.,t))*open;
 let lo=clamp(log2(wide*120.),0.,7.);/* bent and turned, or the squares of ripples lie side by side as a lattice of sparks */let pb=p+vec2f(b.x,c.y)*17.+c.xy*6.;let r1=textureSampleLevel(tSwell,sRep,(vec2f(pb.x*.81-pb.y*.59,pb.x*.59+pb.y*.81)+vec2f(.9,-.5)*tm)/13.,max(lo-.6,0.)).xy*2.-1.;let r2=textureSampleLevel(tSwell,sRep,(vec2f(pb.x*.33+pb.y*.94,-pb.x*.94+pb.y*.33)+vec2f(.5,.7)*tm)/5.3,lo+.2).xy*2.-1.;let rip=(r1+vec2f(r2.y,-r2.x)*.8)*mix(1.,.45,in_);
 let N=normalize(vec3f(-sl.x-rip.x*.10,1.,-sl.y-rip.y*.10));let sunw=F.uMoonDir.xz/max(length(F.uMoonDir.xz),1e-4);let day=F.uMoonCol*max(F.uMoonDir.y,0.)/PI;let air=blueAt(.5);
 var w=body*(day*.66+air*.42)*(1.+dot(N.xz,sunw)*1.9);
 // the sky on it. Rough water never mirrors like a pane, however flat the look
 let fr=.02+.98*pow(1.-clamp(dot(N,V)*.80+.20,0.,1.),5.);w=mix(w,mix(blueAt(.34),vec3f(luma(blueAt(.2))),.15),fr*.86);
 // the sun: a path of broken light, and single sparks far beside it
 {let G=normalize(vec3f(-sl.x-rip.x*.42,1.,-sl.y-rip.y*.42));let H=normalize(V+F.uMoonDir);let nh=sat(dot(G,H));let calm=sat(dot(normalize(vec3f(-sl.x,1.,-sl.y)),H));w+=F.uMoonCol*(min(D_GGX(nh,.085),26.)*.018*(.25+1.5*smoothstep(-.12,.16,b.y*.7+c.x*.5))+D_GGX(calm,.34)*.010)*F.uMoonDir.y*.34/max(low,.24);}
 w=mix(near,w,far);
 // the surf. On a beach three, four lines behind one another, each torn into pieces; on the reef one that never stops, and its foam goes off into the lagoon in threads
 if(k>.01){let day1=vec3f(.70,.72,.725)*(day+air*.60);var f=0.;let x=(out-tm*1.7+b.y*15.+c.x*5.)/15.;let n=floor(x);let g=x-n;let torn=smoothstep(-.20,.16,noise(p*.021+n*.37).g-.5+c.y*.35);f=smoothstep(0.,.05,g)*exp(-g*4.2)*smoothstep(34.,9.,out)*torn;f=max(f,smoothstep(6.5+b.x*5.,1.,out)*(.62+c.x*.7));
  let beat=.5+.5*sin(tm*.55+a.y*40.+b.x*16.);let edge=exp(-pow((over+1.)/select(13.,3.6,over>0.),2.));let lace=smoothstep(.30,.62,noise(p*.085+vec2f(tm*.012,0.)).r*.55+noise(p*.23).g*.45);f=max(f,isle*edge*smoothstep(-.24,.10,b.y+c.x*.55+.20*beat-.10)*mix(.45,1.,lace));f=max(f,in_*exp(over/22.)*.42*lace*smoothstep(-.1,.2,b.y+c.y));
  w=mix(w,day1,sat(f)*k*step(0.,out+3.)*.93);}
 return w;}
// and to the horizon, where the haze of the sea takes it in
fn offing(near:vec3f,P:vec3f,t:f32,wide:f32)->vec3f{return mix(offshore(near,P,t,wide,1.),mix(Y.low.rgb,blueAt(.02),.25),1.-exp(-t*F.uBank.y));}
