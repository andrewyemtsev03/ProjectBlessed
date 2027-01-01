//#use common moon-tap thru
// THE SEA of the Lost Shore, laid over the lit picture. Clear water over pale sand: the bottom through it, bent and with the net of light the small waves throw on it; turquoise where it is waist deep, blue beyond; low waves that come in, break into foam and run up the beach as a thin sheet,
// and the dark shining sand they leave. River and tide pools are the same water, only that no waves come there.
// S is always metres inland from where the still sea ends (minus: out to sea), a the way along the shore
// Beside the picture it tells how far foam and running water have moved since the last frame, for the pass that smooths the picture (taa.wgsl): without that their edges would stay jagged
struct Sea{r:vec4f,t:vec4f,h:vec4f}// the ground's picture: corner, 1 / size | the square of small waves (shore-wake.js): its middle, 1 / side, half its side | the hero, how fast he goes
@bind var<uniform> A:Sea;
@bind var tNow:texture_2d<f32>;
@bind var tD:texture_depth_2d;
@bind var tLand:texture_2d<f32>;// height, still water, S, how far one can walk
@bind var tFoam:texture_2d<f32>;// bubbles, cracks, light on the bottom (tools/vista/shore/water.mjs)
@bind var tSwell:texture_2d<f32>;// how small waves lean, how high they are
@bind var tWake:texture_2d<f32>;// what runs out from whoever moves in the water: how steep, how it gathers the light, how high
@bind var tFroth:texture_2d<f32>;// and its froth (b)
@bindU var tWas:texture_2d<f32>;// how far everything was in the last frame, at half size (pipeline.js: aoZ)
const EVERY=6.8;// seconds between two waves
const COMES=1.75;// metres a second they come in at
const STAYS=5.6;// seconds one is up on the sand, from the sea's edge and back to it
fn landAt(p:vec2f)->vec4f{return textureSampleLevel(tLand,sCla,(p-A.r.xy+.1)*A.r.zw,0.);}
// Metres inland, as far as a wave cares: above the water it climbs by height. The beach rises a hand's breadth on a metre; up a rock it comes no higher than there, and it does not run over the shelf before the pools
fn inland(l:vec4f)->f32{let h=l.x-.04;return max(l.z,h/select(.05,.105,h>0.));}
// a number between 0 and 1 for a wave, or for a place along it. In whole numbers and not by a sine, for the card rounds what goes into that one way here and another way there, and the front of a wave would have a jog at each such place
fn die(a:i32,b:i32)->f32{var h=bitcast<u32>(a)*374761393u+bitcast<u32>(b)*668265263u;h=(h^(h>>13u))*1274126177u;h=h^(h>>16u);return f32(h&0xffffffu)/16777215.;}
// a wave is not everywhere at the same time, does not run up equally far, and none has the line of another. All in long bends: its front nowhere turns more than a few steps in ten out of the line of the shore
fn lag(a:f32)->f32{return 2.3*sin(a*.053+1.3)+.65*sin(a*.151+.4)+.22*sin(a*.41+2.);}
fn runs(n:f32,a:f32)->f32{return 1.25+1.1*die(i32(n),1)+.50*sin(a*.31+n*1.9);}
fn reach(n:f32,a:f32)->f32{return runs(n,a)+.30*sin(a*.83+n*3.7)+.12*sin(a*1.9+n*5.3);}
fn bends(n:f32,a:f32)->f32{return .38*sin(a*.23+n*2.4)+.18*sin(a*.57+n*4.1);}
// out at sea its line is uneven, and it does not begin to break everywhere at once: here three metres farther out, there not before it is nearly in
fn uneven(n:f32,u:f32)->f32{return .27*sin(u*.83+n*1.9+1.4*sin(u*.29+n))+.12*sin(u*2.1+n*4.7+.8*sin(u*.71))+.05*sin(u*4.9+n*2.3+.7*sin(u*1.7));}
fn begins(n:f32,a:f32)->f32{return 1.6*sin(a*.17+n*2.1)+.9*sin(a*.43+n*5.2)+.6*sin(a*1.07+n*3.3+.8*sin(a*.37));}
// the front of a thin sheet of water is made of tongues: round toward the land, with a notch where two of them meet. u: along the shore, one to a tongue; r: another number, another row of them
fn tongues(u:f32,r:i32)->f32{let c=i32(floor(u));var m=0.;for(var i=-1;i<2;i++){let k=c+i;let h=die(k,r);let p=(u-f32(k)-.5-(die(k,r+1)-.5)*.7)/(.74+.5*h);let q=max(1.-p*p,0.);m=max(m,q*(1.55-.55*q)*(.55+.55*h));}return m;}
// where the front is, t seconds after it came to the sea's edge
fn front(t:f32,R:f32)->f32{if(t<=0.){return -1.+COMES*t;}let u=min(t/STAYS,1.);return -1.+(R+1.)*4.*u*(1.-u);}
// how far the foam at a place has gone along with it: with the front where that is near, not at all far behind; before the wave breaks, slower than it
fn gone(S:f32,t:f32,R:f32)->f32{if(t<0.){return COMES*t*.55;}let x=front(t,R);return (x+1.)*sat((S+8.)/max(x+8.,.3));}
struct Wave{x:f32,far:f32,age:f32,dry:f32}// where its front is now; how far it has ever been; seconds since it came over this place (minus: not yet), and since it left it
fn wave(S:f32,t:f32,R:f32)->Wave{let U=R+1.;if(t<=0.){let x=-1.+COMES*t;return Wave(x,x,select(-1.,t-(S+1.)/COMES,S<-1.),-1.);}let u=min(t/STAYS,1.);let x=-1.+U*4.*u*(1.-u);let far=select(R,x,u<.5);if(S<-1.){return Wave(x,far,t-(S+1.)/COMES,-1.);}
 let q=.5*sqrt(max(1.-(S+1.)/U,0.));return Wave(x,far,t-(.5-q)*STAYS,t-(.5+q)*STAYS);}
fn swell(p:vec2f,s:f32,v:vec2f)->vec3f{return textureSampleLevel(tSwell,sRep,(p+v*F.uTime)/s,0.).xyz*2.-1.;}
fn net(p:vec2f,l:f32)->f32{let t=F.uTime;let a=textureSampleLevel(tFoam,sRep,(p+vec2f(t*.060,t*.034))/3.7,l).b;let b=textureSampleLevel(tFoam,sRep,(vec2f(p.x*.76-p.y*.65,p.x*.65+p.y*.76)-vec2f(t*.047,-t*.055))/2.9,l).b;let m=min(a,b);return m*m*6.;}
// somebody stood here, or a step beside it, in the last frame: nearer than what is seen now at that place (P, which lay v farther back in the picture)
fn wasHere(uv:vec2f,v:vec2f,P:vec3f)->bool{let far=(F.uPVPn*vec4f(P,1.)).w-.1;let m=vec2i(textureDimensions(tWas));let q=vec2i((uv-v)*vec2f(m)-.5);for(var i=0;i<4;i++){if(textureLoad(tWas,clamp(q+vec2i(i&1,i>>1),vec2i(0),m-1),0).r<far){return true;}}return false;}
const WET=vec3f(.80,.785,.77);// what a wave takes of the light of sand that is damp already (gpu/shore-paint.js)
struct Out{@location(0) c:vec4f,/* on the screen, since the last frame; w: it counts */@location(1) m:vec4f}
@vertex fn vs(@builtin(vertex_index) i:u32)->@builtin(position) vec4f{return vec4f(f32((i<<1u)&2u)*2.-1.,f32(i&2u)*2.-1.,0.,1.);}
@fragment fn fs(@builtin(position) frag:vec4f)->Out{let px=vec2i(frag.xy);let now=textureLoad(tNow,px,0);let d=textureLoad(tD,px,0);let uv=(vec2f(px)+.5)/F.uRes;let P=worldAt(uv,min(d,.99999));let G=landAt(P.xz);
 if(d>=1.||(G.z>7.&&G.y<=G.x)){return Out(now,vec4f(0.));}
 let V=normalize(F.uCam-P);let wide=linZ(d)/(F.uP[1].y*F.uRes.y*.5);/* metres a point of the picture covers */
 // where the look meets the water: the still level first, then what the waves make of it
 let still=max(G.y,0.);let up=max(still-P.y,0.);let Q=P+V*(up/max(V.y,.2));let L=landAt(Q.xz);/* near its mouth the river stands hardly higher than the sea: there it is one water, and the last of the waves runs into it */let river=L.y>.09;/* what stands higher than the sea is fresh water, clear to the bottom: the river, more and more upstream, and the pools */let fresh=smoothstep(.03,.24,L.y);let S=inland(L);let a=Q.x;
 /* inland, over three metres: the foam is carried along it, and where it swings about from step to step the net would be drawn out into lumps */let e=1.5;var ns=vec2f(inland(landAt(Q.xz+vec2f(e,0.)))-inland(landAt(Q.xz-vec2f(e,0.))),inland(landAt(Q.xz+vec2f(0.,e)))-inland(landAt(Q.xz-vec2f(0.,e))));ns=ns/max(length(ns),1e-4);
 let sunw=F.uMoonDir.xz/max(length(F.uMoonDir.xz),1e-4);
 var high=0.;var lean=vec2f(0.);var sheet=0.;var foam=0.;var dome=0.;var rise=0.;var wet=0.;var shade=0.;var most=0.;var rest=0.;var slide=vec2f(0.);let time=F.uTime+40.-lag(a);let n0=floor(time/EVERY);let rag=noise(Q.xz*.19).rg-.5;/* the tongues do not come straight in. A smooth bend: with the noise in it their pattern would fold, and pieces of a front would hang before it and behind it */let along=a+.42*sin(Q.z*.83+a*.31+1.)+.16*sin(a*.7-Q.z*1.9);
 if(!river&&S<7.){for(var i=-1;i<4;i++){let n=n0+f32(i);let m=i32(n)*8;let t=time-n*EVERY;let near=t>-3.5;var S1=S+rag.x*.25+bends(n,a)+uneven(n,along)*smoothstep(.8,-2.2,S);if(near){S1+=(.46-.60*tongues(along/2.6+n*.37,m)-.19*tongues(along/.74+n*1.7,m+2)-.055*tongues(along/.21,m+4))*smoothstep(-6.5,.4,S);}let far=reach(n,a);let goes=runs(n,a);let w=wave(S1,t,far);let ahead=S1-w.x;
  /* out at sea a low back with a steep front; it is highest where it breaks */if(t<1.5){let A0=.23*smoothstep(-30.,-7.,S)*smoothstep(1.,-2.4,S)*(.7+.6*die(m,3));let g=select(1.75,.50,ahead>0.);let h=A0*exp(-ahead*ahead/(g*g));high+=h;lean+=ns*(-2.*ahead/(g*g)*h);}
  if(!near){continue;}let edge=wide*1.4;let come=sat(.5-(S1-w.far)/edge);/* 1 where it has been */if(t>0.&&w.x>=w.far-.001){shade=max(shade,(1.-come)*exp(-max(S1-w.x,0.)/.045));}if(come<=0.){continue;}/* the thread of bubbles a wave has left at the farthest it came: it lies there and goes out little by little, until another one takes it along */if(t>0.){rest*=1.-come;}if(t>STAYS*.42){rest=max(rest,exp(-abs(w.far-S1-.035)/max(.030,wide*.9))*smoothstep(STAYS*.42,STAYS*.55,t)*exp(-(t-STAYS*.5)/5.5)*come);}
  let here=select(1.-smoothstep(0.,.30,w.dry),1.,w.dry<0.)*come;/* 1 while the sheet is over this place */let back=-ahead;
  if(S1>-3.6&&w.dry<0.&&t>0.){sheet=max(sheet,min(max(back,0.)*.030+.012+.022*exp(-max(back,0.)/.22),.15)*come*smoothstep(-3.6,-.9,S1));}
  if(w.dry>0.){wet=max(wet,exp(-w.dry/5.5)*come);}else if(t>0.){wet=max(wet,come);}
  /* foam: closed at the front, then holes open in it, then only threads are left. It goes along with the water: with the front where that is near, not at all far behind. At the end of its way the sheet leaves its rim lying on the sand */
  let age=max(w.age,0.);let br=smoothstep(-8.5,-3.4,S1+begins(n,along));let left=exp(-max(t-STAYS*.5,0.)/1.5);let lip=exp(-max(w.far-S1,0.)/.085)*mix(.72,1.,left)*step(0.,t);let rim=max(exp(-age/.13),lip*left);let rich=.45+1.1*noise(vec2f(a*.021+n*.13,.23)).g;let soft=.07+.10*sat(wide*30.);/* its very edge has no holes: one there would look like a bite out of the wave */let shut=(.10+soft)*smoothstep(.30,.75,rim)*left;let k=br*max((.92*rim+shut+rich*.52*exp(-age/.62)+.17*exp(-age/3.3))*here,lip*.62);if(k<.02){continue;}
  /* what it left on the sand lies still */let lies=w.dry>.30;let go=select(gone(S,t,goes),gone(S,STAYS*.5,goes),lies);if(k>most&&here>.02){most=k;slide=ns*(go-gone(S,t-F.uDt,goes));}let q=(Q.xz-ns*go+rag*.25+vec2f(die(m,4),die(m,5))*7.)/2.4;let lod=clamp(log2(wide*427.)-.9,0.,6.);let lace=textureSampleLevel(tFoam,sRep,q,lod).r;let f=smoothstep(1.-k-soft,1.-k+soft,lace)*come*mix(left*.8,1.,here);
  if(f>foam){foam=f;dome=sat(rim*1.1+k*.45);rise=textureSampleLevel(tFoam,sRep,q+sunw*.0125,lod+.5).r-lace+(textureSampleLevel(tFoam,sRep,q*2.3+.37,lod+1.).r-.45)*.35;}}}
 if(rest>.03){let l=clamp(log2(wide*900.)-.9,0.,6.);let b=textureSampleLevel(tFoam,sRep,Q.xz/1.13+rag*.2,l).r;let u=noise(Q.xz*.37).b;let f=rest*smoothstep(.74-rest*.42,.98-rest*.30,b+u*.38)*.85;if(f>foam){foam=f;dome=.55;rise=0.;}}
 // what runs out from him and from everybody else who moves in the water
 var wk=vec4f(0.);var fr=0.;{let v=abs(Q.xz-A.t.xy);let m=max(v.x,v.y);if(m<A.t.w){let k=smoothstep(A.t.w,A.t.w-1.5,m);wk=textureSampleLevel(tWake,sRep,Q.xz*A.t.z,0.)*k;fr=textureSampleLevel(tFroth,sRep,Q.xz*A.t.z,0.).b*k;}}
 // small waves of the wind. In the thin sheet there is no room for them
 let sea=S<0.||sheet>0.||L.x<max(L.y,0.)-.004;let level=select(select(-9.,max(max(L.y,0.),L.x+sheet),sea),still,river)+high+wk.w;let deep=level-P.y;let ground=P.y-G.x<.10&&P.y-G.x>-.4;
 var c=now.rgb;let sun=F.uMoonCol*max(F.uMoonDir.y,0.)/PI;let air=mix(F.uSkyH,F.uSkyZ,.5);
 // sand the last wave has left: dark, and for a moment water still stands between its grains and shows the sky. The shine goes first, then the dark (WET: the same tone under the thin water, or its edge would show as a step)
 if(ground&&!river){if(wet>.01){let w=wet*smoothstep(.0,.5,1.-abs(rag.y));let q=noise(Q.xz*.83).rg-.5;let q2=noise(Q.xz*vec2f(2.3,3.7)).b-.5;c*=mix(vec3f(1.),WET*(1.+q2*.09),w);let r=reflect(-V,normalize(vec3f(rag.x*.05+q.x*.10,1.,rag.y*.05+q.y*.10)));c+=sky(r)*(.022+.978*pow(1.-sat(V.y),5.))*w*w*(1.6+4.2*sat(.5+q.x*1.5+q2*.7));}c*=1.-.34*shade;}
 /* whoever stands in the water is wet a hand's breadth above it, and has a thin line of froth where it touches him */let stands=!ground&&still-L.x>.04;if(stands&&deep<=0.&&deep>-.5){c*=mix(1.,.66,exp(deep/.13));}
 let hold=smoothstep(.0,.012,deep);
 if(hold>0.){let body=sat(deep*2.6);var s1=vec3f(0.);if(fresh<1.){s1=swell(Q.xz,6.,vec2f(.42,-.30));}if(fresh>0.){/* the river's run with it, those of a pool hardly stir */let v=select(vec2f(-.05,-.62),vec2f(.05,-.04),Q.x>60.);s1=mix(s1,swell(Q.xz,select(3.1,2.2,Q.x>60.),v)*select(.85,.38,Q.x>60.),fresh);}let s2=swell(Q.zx*vec2f(1.,-1.),2.3,vec2f(-.20,.27));var sl=lean+wk.xy+(s1.xy*.30+vec2f(s2.y,-s2.x)*.20*smoothstep(.05,.012,wide))*mix(.10,1.,body)*(.75+.5*gust(Q.xz));
  /* froth: what they have stirred up, round his legs in the thin sheet as well, and a line where it touches a body */{let r=distance(Q.xz,A.h.xz);var k=.60*(1.-exp(-fr*1.7))+.30*smoothstep(.55,1.15,fr);if(r<1.&&A.h.y<level-.02){k=max(k,A.h.w*(1.-smoothstep(.12,.42+.38*A.h.w,r))*.95);}if(stands){k=max(k,.62*exp(-deep/max(.016,wide*1.6)));}if(k>.03){/* it stays where it is, and says so: with the way the foam of the waves goes it would be drawn double */if(k>most){most=k;slide=vec2f(0.);}let lod=clamp(log2(wide*540.)-.9,0.,6.);let q=Q.xz/1.9+.09*sin(Q.zx*1.3+vec2f(.7,2.1));let lace=textureSampleLevel(tFoam,sRep,q,lod).r;let f=smoothstep(.80-k,1.20-k,lace)*smoothstep(.04,.34,k)*.95;if(f>foam){foam=f;dome=.45+.4*min(k,1.);rise=(textureSampleLevel(tFoam,sRep,q+sunw*.0155,lod).r-lace+(textureSampleLevel(tFoam,sRep,q*2.3+.37,lod+1.).r-.45)*.35)*smoothstep(.12,.55,k);/* a single thread is too thin to have a dark side */}}}
  let N=normalize(vec3f(-sl.x,1.,-sl.y));let nv=sat(dot(N,V));
  // through it: the bottom, shifted by the slope of the surface
  let t0=refract(-V,vec3f(0.,1.,0.),.752);let t1=refract(-V,N,.752);let B=P+(t1/max(-t1.y,.3)-t0/max(-t0.y,.3))*min(deep,2.2)*2.2;let bu=uvOf(F.uVP*vec4f(B,1.));let bd=textureLoad(tD,vec2i(clamp(bu,vec2f(0.),vec2f(.9999))*F.uRes),0);let ok=all(bu>vec2f(0.))&&all(bu<vec2f(1.))&&worldAt(bu,bd).y<level-.01;var bed=textureSampleLevel(tNow,sCla,select(uv,bu,ok),0.).rgb*mix(vec3f(1.),WET,wet*smoothstep(.30,0.,deep)*smoothstep(.0,.5,1.-abs(rag.y)));
  let tapB=moonTap(P+vec3f(0.,.04,0.));let tapS=moonTap(Q+vec3f(0.,.04,0.));
  // the net of light on it, and the shade of the foam above
  {let to=F.uMoonDir.xz/max(F.uMoonDir.y,.3)*.62;let s=P.xz+to*deep;let k=smoothstep(.03,.45,deep)*smoothstep(3.6,1.0,deep);if(k>.01){let v=net(s,clamp(log2(wide*340.)-.9,0.,5.));bed*=1.+(v-.86)*k*mix(.12,.85,tapB);}bed*=1.-foam*.30*smoothstep(0.,.25,deep);/* their crests gather the light on the bottom, behind them it is darker */bed*=1.+clamp(-wk.z*.075,-.34,.85)*smoothstep(.02,.22,deep)*mix(.25,1.,tapB);}
  let lit=1.+dot(N.xz,sunw)*1.5*body;/* a wave is brighter on the side the sun shines into */
  let way=max(deep,0.)*(1./max(-t0.y,.4)+1.15)*mix(1.,select(.36,.17,Q.x>60.),fresh);let keep=exp(-way*vec3f(2.30,.46,.235));let murk=1.-exp(-way*vec3f(.80,.95,1.05));let tone=mix(mix(vec3f(.012,.200,.262),vec3f(.004,.092,.215),smoothstep(.6,3.6,deep)),vec3f(.022,.120,.098),fresh);
  var w=bed*keep*mix(1.,lit,.45)+tone*(sun*mix(.35,1.,tapS)*.62*lit+air*.40)*murk;
  // on it: the sky, and the sun on every wave that leans the right way
  let R=reflect(-V,N);let fr=.020+.980*pow(1.-nv,5.);w=mix(w,sky(vec3f(R.x,max(R.y,.02),R.z)),fr*mix(.4,1.,body));{/* where a body stirs it the water is rough all over: a swell that leans toward the sun as one smooth face would be one white patch, so there it breaks into sparks */var G=N;let st=smoothstep(.04,.22,length(wk.xy));if(st>0.){let l=clamp(log2(wide*1500.)-.9,0.,5.);let r1=textureSampleLevel(tSwell,sRep,(Q.xz+wk.xy*.3+vec2f(.16,.11)*F.uTime)/.68,l).xy*2.-1.;let r2=textureSampleLevel(tSwell,sRep,(Q.zx*vec2f(-1.,1.)+wk.yx*.3+vec2f(.09,-.14)*F.uTime)/.47,l+.5).xy*2.-1.;G=normalize(vec3f(-sl.x-(r1.x+r2.y)*.5*st,1.,-sl.y-(r1.y-r2.x)*.5*st));}let H=normalize(V+F.uMoonDir);let nh=sat(dot(G,H));w+=F.uMoonCol*tapS*(D_GGX(nh,.10)*.022+D_GGX(nh,.28)*.012)*max(dot(G,F.uMoonDir),0.)*mix(1.,.55,st)*body/max(nv,.3);}
  c=mix(c,w,hold);}
 // foam lies on top of all, in the sun and in the shade; its rim is thin, its middle a little domed
 if(foam>.004&&(ground||deep>0.)){let tap=moonTap(Q+vec3f(0.,.05,0.));let white=vec3f(.70,.72,.725)*(sun*mix(.10,1.,tap)*clamp(1.-rise*1.5,.45,1.25)+air*.62)*mix(.86,1.,dome);c=mix(c,white,foam*mix(.42,.95,dome));}
 // what it tells the pass that smooths the picture (taa.wgsl), for the water only: whoever stands out of it keeps his own motion, and so does a body under it where no foam lies over him
 var went=vec4f(0.);if(ground||deep>0.){let still=uvOf(F.uVPn*vec4f(P,1.))-uvOf(F.uPVPn*vec4f(P,1.));
  /* the foam's way since the last frame. A wave that turns goes slower and slower: under a tenth of a point it counts as standing, everywhere alike, for that pass draws the line at about there and neighbours would fall to either side of it. And where somebody has just gone by it says that it stands, or that pass would take the foam for a piece of him and keep his dark in its threads */
  if(most>0.&&(ground||foam>.15)&&F.uDt>0.){let v=uvOf(F.uVPn*vec4f(Q,1.))-uvOf(F.uPVPn*vec4f(Q-vec3f(slide.x,0.,slide.y),1.));went=vec4f(select(still,v,length((v-still)*F.uOut)>.1&&!wasHere(uv,v,P)),0.,1.);}
  /* where the water is stirred the light on it changes sooner than that pass forgets: the dark of a body that has gone by would stay as a line round every thread of froth. So there it begins afresh every eighth frame, the one in which the camera stands straight (pipeline.js: camera): in the frame before the water says that it moves by itself, in this one that it does not. All of it at once: point by point at different times the threads would crumble */
  if(abs(wk.w)>.005||dot(wk.xy,wk.xy)>.001){let b=(u32(F.uFrame)+1u)&7u;if(b<2u){went=vec4f(still+vec2f(select(0.,.25,b==0u),0.)/F.uOut,0.,1.);}}}
 return Out(ok4(vec4f(c,now.a)),went);}
