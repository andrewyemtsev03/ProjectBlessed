//#use common moon-tap thru
// THE SEA of the Lost Shore, laid over the lit picture. Clear water over pale sand: the bottom through it, bent and with the net of light the small waves throw on it; turquoise where it is waist deep, blue beyond; low waves that come in, break into foam and run up the beach as a thin sheet,
// and the dark shining sand they leave. River and tide pools are the same water, only that no waves come there.
// S is always metres inland from where the still sea ends (minus: out to sea), a the way along the shore
// Beside the picture it tells how far foam and running water have moved since the last frame, for the pass that smooths the picture (taa.wgsl): without that their edges would stay jagged
struct Sea{r:vec4f,t:vec4f,h:vec4f}// the ground's picture: corner, 1 / size | - | the hero, how fast he goes
@bind var<uniform> A:Sea;
@bind var tNow:texture_2d<f32>;
@bind var tD:texture_depth_2d;
@bind var tLand:texture_2d<f32>;// height, still water, S, how far one can walk
@bind var tFoam:texture_2d<f32>;// bubbles, cracks, light on the bottom (tools/vista/shore/water.mjs)
@bind var tSwell:texture_2d<f32>;// how small waves lean, how high they are
const EVERY=6.8;// seconds between two waves
const COMES=1.75;// metres a second they come in at
const STAYS=5.6;// seconds one is up on the sand, from the sea's edge and back to it
fn landAt(p:vec2f)->vec4f{return textureSampleLevel(tLand,sCla,(p-A.r.xy+.1)*A.r.zw,0.);}
// a wave is not everywhere at the same time, and does not run up equally far
fn lag(a:f32)->f32{return (noise(vec2f(a*.0067,.37)).r-.5)*6.+(noise(vec2f(a*.029,.81)).g-.5)*1.9;}
fn reach(n:f32,a:f32)->f32{return 1.15+1.15*hash1(n*1.7+.3)+2.1*(noise(vec2f(a*.037+n*.37,n*.193)).b-.38)+.6*(noise(vec2f(a*.13+n*.71,.5)).r-.5);}
// the front of a thin sheet of water is made of tongues: round toward the land, with a notch where two of them meet. u: along the shore, one to a tongue; n: another number, another row of them
fn tongues(u:f32,n:f32)->f32{let c=floor(u);var m=0.;for(var i=-1;i<2;i++){let k=c+f32(i);let h=hash1(k*1.371+n*7.13);let p=(u-k-.5-(hash1(k*3.17+n*2.31)-.5)*.7)/(.74+.5*h);m=max(m,sqrt(max(1.-p*p,0.))*(.55+.55*h));}return m;}
// where the front is, t seconds after it came to the sea's edge
fn front(t:f32,R:f32)->f32{if(t<=0.){return -1.+COMES*t;}let u=min(t/STAYS,1.);return -1.+(R+1.)*4.*u*(1.-u);}
// how far the foam at a place has gone along with it: with the front where that is near, not at all far behind; before the wave breaks, slower than it
fn gone(S:f32,t:f32,R:f32)->f32{if(t<0.){return COMES*t*.55;}let x=front(t,R);return (x+1.)*sat((S+8.)/max(x+8.,.3));}
struct Wave{x:f32,far:f32,age:f32,dry:f32}// where its front is now; how far it has ever been; seconds since it came over this place (minus: not yet), and since it left it
fn wave(S:f32,t:f32,R:f32)->Wave{let U=R+1.;if(t<=0.){let x=-1.+COMES*t;return Wave(x,x,select(-1.,t-(S+1.)/COMES,S<-1.),-1.);}let u=min(t/STAYS,1.);let x=-1.+U*4.*u*(1.-u);let far=select(R,x,u<.5);if(S<-1.){return Wave(x,far,t-(S+1.)/COMES,-1.);}
 let q=.5*sqrt(max(1.-(S+1.)/U,0.));return Wave(x,far,t-(.5-q)*STAYS,t-(.5+q)*STAYS);}
fn swell(p:vec2f,s:f32,v:vec2f)->vec3f{return textureSampleLevel(tSwell,sRep,(p+v*F.uTime)/s,0.).xyz*2.-1.;}
fn net(p:vec2f,l:f32)->f32{let t=F.uTime;let a=textureSampleLevel(tFoam,sRep,(p+vec2f(t*.060,t*.034))/3.7,l).b;let b=textureSampleLevel(tFoam,sRep,(vec2f(p.x*.76-p.y*.65,p.x*.65+p.y*.76)-vec2f(t*.047,-t*.055))/2.9,l).b;let m=min(a,b);return m*m*6.;}
struct Out{@location(0) c:vec4f,/* on the screen, since the last frame; w: it counts */@location(1) m:vec4f}
@vertex fn vs(@builtin(vertex_index) i:u32)->@builtin(position) vec4f{return vec4f(f32((i<<1u)&2u)*2.-1.,f32(i&2u)*2.-1.,0.,1.);}
@fragment fn fs(@builtin(position) frag:vec4f)->Out{let px=vec2i(frag.xy);let now=textureLoad(tNow,px,0);let d=textureLoad(tD,px,0);let uv=(vec2f(px)+.5)/F.uRes;let P=worldAt(uv,min(d,.99999));let G=landAt(P.xz);
 if(d>=1.||(G.z>7.&&G.y<=G.x)){return Out(now,vec4f(0.));}
 let V=normalize(F.uCam-P);let wide=linZ(d)/(F.uP[1].y*F.uRes.y*.5);/* metres a point of the picture covers */
 // where the look meets the water: the still level first, then what the waves make of it
 let still=max(G.y,0.);let up=max(still-P.y,0.);let Q=P+V*(up/max(V.y,.2));let L=landAt(Q.xz);/* near its mouth the river stands hardly higher than the sea: there it is one water, and the last of the waves runs into it */let river=L.y>.09;let S=L.z;let a=Q.x;
 let e=.35;var ns=vec2f(landAt(Q.xz+vec2f(e,0.)).z-S,landAt(Q.xz+vec2f(0.,e)).z-S);ns=ns/max(length(ns),1e-4);// inland
 let sunw=F.uMoonDir.xz/max(length(F.uMoonDir.xz),1e-4);
 var high=0.;var lean=vec2f(0.);var sheet=0.;var foam=0.;var dome=0.;var rise=0.;var wet=0.;var shade=0.;var most=0.;var slide=vec2f(0.);let time=F.uTime+40.-lag(a);let n0=floor(time/EVERY);let rag=noise(Q.xz*.19).rg-.5;let along=a+dot(rag,vec2f(1.1,-.7));let rich=.45+1.1*noise(vec2f(a*.021+n0*.13,.23)).g;
 if(!river&&S<7.){for(var i=-1;i<4;i++){let n=n0+f32(i);let t=time-n*EVERY;let near=t>-3.5;var S1=S+rag.x*.5;if(near){S1+=(.46-.60*tongues(along/2.6+n*.37,n)-.19*tongues(along/.74+n*1.7,n+.5)-.055*tongues(along/.21,n+.25))*smoothstep(-8.,-2.5,S);}let far=reach(n,a);let w=wave(S1,t,far);let ahead=S1-w.x;
  /* out at sea a low back with a steep front; it is highest where it breaks */if(t<1.5){let A0=.23*smoothstep(-30.,-7.,S)*smoothstep(1.,-2.4,S)*(.7+.6*hash1(n*3.1));let g=select(1.75,.50,ahead>0.);let h=A0*exp(-ahead*ahead/(g*g));high+=h;lean+=ns*(-2.*ahead/(g*g)*h);}
  if(!near){continue;}let edge=wide*1.4;let come=sat(.5-(S1-w.far)/edge);/* 1 where it has been */if(t>0.&&w.x>=w.far-.001){shade=max(shade,(1.-come)*exp(-max(S1-w.x,0.)/.045));}if(come<=0.){continue;}
  let here=select(1.-smoothstep(0.,.30,w.dry),1.,w.dry<0.)*come;/* 1 while the sheet is over this place */let back=-ahead;
  if(S1>-1.5&&w.dry<0.&&t>0.){sheet=max(sheet,min(max(back,0.)*.030+.012+.022*exp(-max(back,0.)/.22),.15)*come);}
  if(w.dry>0.){wet=max(wet,exp(-w.dry/5.5)*come);}else if(t>0.){wet=max(wet,come);}
  /* foam: closed at the front, then holes open in it, then only threads are left. It goes along with the water: with the front where that is near, not at all far behind. At the end of its way the sheet leaves its rim lying on the sand */
  let age=max(w.age,0.);let br=smoothstep(-8.5,-3.4,S1);let left=exp(-max(t-STAYS*.5,0.)/1.5);let lip=exp(-max(w.far-S1,0.)/.085)*mix(.72,1.,left)*step(0.,t);let rim=max(exp(-age/.13),lip*left);let k=br*max((.92*rim+rich*.52*exp(-age/.62)+.17*exp(-age/3.3))*here,lip*.62);if(k<.02){continue;}
  /* what it left on the sand lies still */let lies=w.dry>.30;let go=select(gone(S,t,far),gone(S,STAYS*.5,far),lies);if(k>most&&here>.02){most=k;slide=ns*(go-gone(S,t-F.uDt,far));}let q=(Q.xz-ns*go+rag*.25+vec2f(hash1(n)*7.,hash1(n+.5)*7.))/2.4;let lod=clamp(log2(wide*427.)-.9,0.,6.);let lace=textureSampleLevel(tFoam,sRep,q,lod).r;let soft=.07+.10*sat(wide*30.);let f=smoothstep(1.-k-soft,1.-k+soft,lace)*come*mix(left*.8,1.,here);
  if(f>foam){foam=f;dome=sat(rim*1.1+k*.45);rise=textureSampleLevel(tFoam,sRep,q+sunw*.0125,lod+.5).r-lace+(textureSampleLevel(tFoam,sRep,q*2.3+.37,lod+1.).r-.45)*.35;}}}
 // small waves of the wind. In the thin sheet there is no room for them
 let sea=S<0.||sheet>0.||L.x<max(L.y,0.)-.004;let level=select(select(-9.,max(max(L.y,0.),L.x+sheet),sea),still,river)+high;let deep=level-P.y;let ground=P.y-G.x<.10&&P.y-G.x>-.4;
 var c=now.rgb;let sun=F.uMoonCol*max(F.uMoonDir.y,0.)/PI;let air=mix(F.uSkyH,F.uSkyZ,.5);
 // sand the last wave has left: water still stands between its grains, and it shows the sky
 if(ground&&!river){if(wet>.01){let w=wet*smoothstep(.0,.5,1.-abs(rag.y));let q=noise(Q.xz*.83).rg-.5;let q2=noise(Q.xz*vec2f(2.3,3.7)).b-.5;c*=mix(vec3f(1.),vec3f(.735,.72,.725)*(1.+q2*.09),w);let r=reflect(-V,normalize(vec3f(rag.x*.05+q.x*.10,1.,rag.y*.05+q.y*.10)));c+=sky(r)*(.022+.978*pow(1.-sat(V.y),5.))*w*(1.6+4.2*sat(.5+q.x*1.5+q2*.7));}c*=1.-.34*shade;}
 let hold=smoothstep(.0,.012,deep);
 if(hold>0.){let body=sat(deep*2.6);let s1=swell(Q.xz,6.,vec2f(.42,-.30));let s2=swell(Q.zx*vec2f(1.,-1.),2.3,vec2f(-.20,.27));var sl=lean+(s1.xy*.30+vec2f(s2.y,-s2.x)*.20*smoothstep(.05,.012,wide))*mix(.10,1.,body)*(.75+.5*gust(Q.xz));
  /* rings run out from him where he wades, and round his legs the water froths */{let v=Q.xz-A.h.xz;let r=length(v);if(r<2.6&&A.h.y<level-.02){let ring=sin(r*17.-F.uTime*9.)*exp(-r*1.5)*(.035+.16*A.h.w)*smoothstep(2.6,1.6,r)*smoothstep(.10,.30,r);sl+=v/max(r,.05)*ring;let k=A.h.w*(1.-smoothstep(.12,.42+.38*A.h.w,r))*.95;if(k>.03){let lod=clamp(log2(wide*900.)-.9,0.,6.);let f=smoothstep(.86-k,1.14-k,textureSampleLevel(tFoam,sRep,Q.xz/1.15+rag*.4,lod).r)*.92;if(f>foam){foam=f;dome=.35+.4*k;rise=0.;}}}}
  let N=normalize(vec3f(-sl.x,1.,-sl.y));let nv=sat(dot(N,V));
  // through it: the bottom, shifted by the slope of the surface
  let t0=refract(-V,vec3f(0.,1.,0.),.752);let t1=refract(-V,N,.752);let B=P+(t1/max(-t1.y,.3)-t0/max(-t0.y,.3))*min(deep,2.2)*2.2;let bu=uvOf(F.uVP*vec4f(B,1.));let bd=textureLoad(tD,vec2i(clamp(bu,vec2f(0.),vec2f(.9999))*F.uRes),0);let ok=all(bu>vec2f(0.))&&all(bu<vec2f(1.))&&worldAt(bu,bd).y<level-.01;var bed=textureSampleLevel(tNow,sCla,select(uv,bu,ok),0.).rgb*mix(vec3f(1.),vec3f(.74,.735,.75),wet*smoothstep(.30,0.,deep)*smoothstep(.0,.5,1.-abs(rag.y)));
  let tapB=moonTap(P+vec3f(0.,.04,0.));let tapS=moonTap(Q+vec3f(0.,.04,0.));
  // the net of light on it, and the shade of the foam above
  {let to=F.uMoonDir.xz/max(F.uMoonDir.y,.3)*.62;let s=P.xz+to*deep;let k=smoothstep(.03,.45,deep)*smoothstep(3.6,1.0,deep);if(k>.01){let v=net(s,clamp(log2(wide*340.)-.9,0.,5.));bed*=1.+(v-.86)*k*mix(.12,.85,tapB);}bed*=1.-foam*.30*smoothstep(0.,.25,deep);}
  let lit=1.+dot(N.xz,sunw)*1.5*body;/* a wave is brighter on the side the sun shines into */
  let way=max(deep,0.)*(1./max(-t0.y,.4)+1.15);let keep=exp(-way*vec3f(2.30,.46,.235));let murk=1.-exp(-way*vec3f(.80,.95,1.05));let tone=mix(vec3f(.012,.200,.262),vec3f(.004,.092,.215),smoothstep(.6,3.6,deep));
  var w=bed*keep*mix(1.,lit,.45)+tone*(sun*mix(.35,1.,tapS)*.62*lit+air*.40)*murk;
  // on it: the sky, and the sun on every wave that leans the right way
  let R=reflect(-V,N);let fr=.020+.980*pow(1.-nv,5.);w=mix(w,sky(vec3f(R.x,max(R.y,.02),R.z)),fr*mix(.4,1.,body));{let H=normalize(V+F.uMoonDir);let nh=sat(dot(N,H));w+=F.uMoonCol*tapS*(D_GGX(nh,.10)*.022+D_GGX(nh,.28)*.012)*max(dot(N,F.uMoonDir),0.)*body/max(nv,.3);}
  c=mix(c,w,hold);}
 // foam lies on top of all, in the sun and in the shade; its rim is thin, its middle a little domed
 if(foam>.004&&(ground||deep>0.)){let tap=moonTap(Q+vec3f(0.,.05,0.));let white=vec3f(.70,.72,.725)*(sun*mix(.10,1.,tap)*clamp(1.-rise*1.5,.45,1.25)+air*.62)*mix(.86,1.,dome);c=mix(c,white,foam*mix(.42,.95,dome));}
 var went=vec4f(0.);if(most>0.&&F.uDt>0.){let q0=Q-vec3f(slide.x,0.,slide.y);went=vec4f(uvOf(F.uVPn*vec4f(Q,1.))-uvOf(F.uPVPn*vec4f(q0,1.)),0.,1.);}
 return Out(ok4(vec4f(c,now.a)),went);}
