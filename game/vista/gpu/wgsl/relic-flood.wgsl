//#use lamps moon-tap wax-none
//#use relic-at
// The surface of it, laid over the lit picture: a film as black as a well that lies over earth and stone, thick at its lip; through its thin edge one still sees the ground; and all of it mirrors what stands round it, the flames of the last picture too.
@bind var tNow:texture_2d<f32>;
@bind var tD:texture_depth_2d;
@bind var g1:texture_2d<f32>;// what the places' own light files ask for (wax-none has a different one behind it in every place)
@bind var g2:texture_2d<f32>;
@bind var tAO:texture_2d<f32>;
@bind var tWave:texture_2d<f32>;
@bind var tOut:texture_2d<f32>;// the last picture as it was finished, flames and sparks in it
@bind var tDim:texture_2d<f32>;// the same, small and soft
@bind var oC:texture_storage_2d<rgba16float,write>;
/* over the burning field hangs a red moon, and that is what the water shows */fn moonIn()->vec3f{return select(F.uMoonCol,luma(F.uMoonCol)*vec3f(1.05,.20,.095),A.d.z>.5);}
fn small(p:vec2f)->vec2f{let t=F.uTime;let a=noise(p*.13+vec2f(t*.017,-t*.012)).rg-.5;let b=noise(p*.37+vec2f(-t*.031,t*.024)).gr-.5;let c=noise(p*1.02+vec2f(t*.052,t*.043)).rg-.5;let d=noise(p*vec2f(2.1,2.3)+vec2f(-t*.09,t*.11)).gr-.5;/* gusts: here it lies smooth, there it is ruffled */let g=.45+1.3*smoothstep(.35,.68,noise(p*.045+vec2f(t*.021,t*.013)).b);/* close by one sees the ripples on the ripples */let k=smoothstep(26.,8.,length(p-F.uCam.xz));let e=noise(p*vec2f(5.1,4.7)+vec2f(t*.19,-t*.16)).rg-.5;return (a*mix(.07,.03,A.d.w)+(b*mix(.15,.07,A.d.w)+c*.15+d*mix(.09,.15,A.d.w)+e*.13*k)*g)*A.d.y;}
fn seen(Q:vec3f)->vec3f{let w=F.uPVPn*vec4f(Q,1.);return vec3f(uvOf(w),w.w);}
fn ringAt(a:f32)->vec2f{let u=fract(a/6.2831853)*64.;let i=i32(u);let j=(i+1)%64;let x=A.r[i/2];let y=A.r[j/2];let p=select(x.zw,x.xy,(i&1)==0);let q=select(y.zw,y.xy,(j&1)==0);return mix(p,q,fract(u));}
fn mirror(S:vec3f,R:vec3f,px:vec2i)->vec3f{var c=vec3f(0.);var hit=99.;var t=.05;var last=0.;let j=blue(px,6);let fw=-vec3f(F.uV[0].z,F.uV[1].z,F.uV[2].z);let O=S+vec3f(0.,.012,0.);
 for(var i=0;i<20;i++){let dt=.10+t*.27;let s=t+dt*j;let q=F.uVP*vec4f(O+R*s,1.);let u=uvOf(q);if(q.w<.2||any(u<vec2f(.002))||any(u>vec2f(.998))){break;}let z=linZ(textureLoad(tD,vec2i(u*F.uRes),0));
  if(q.w>z&&q.w-z<.30+dt*.75){var lo=last;var hi=s;for(var k=0;k<4;k++){let m=(lo+hi)*.5;let e=F.uVP*vec4f(O+R*m,1.);if(e.w>linZ(textureLoad(tD,vec2i(uvOf(e)*F.uRes),0))){hi=m;}else{lo=m;}}hit=hi;break;}last=s;t+=dt;if(t>34.){break;}}
 if(hit<90.){let e=seen(O+R*hit);let soft=sat(hit*.16-.1);c=mix(textureSampleLevel(tOut,sCla,e.xy,0.).rgb,textureSampleLevel(tDim,sCla,e.xy,0.).rgb,soft*.75);/* in the field the burning is what it shows, not every stalk that is lit by it */c*=mix(1.,mix(.34,1.,smoothstep(.45,1.5,luma(c))),A.d.w);}
 else{/* it goes over everything one sees: the air above, as bright as it is at the upper edge of the picture */let e=seen(O+R*26.);let y=mix(F.uSkyH,F.uSkyZ,sat(R.y*1.6));if(e.z>1.&&F.uCut<.5){let v=clamp(e.xy,vec2f(.04,.03),vec2f(.96,.97));c=mix(textureSampleLevel(tDim,sCla,v,0.).rgb*mix(1.,.55,sat(R.y*1.5)),y,sat(max(abs(e.x-.5)-.6,0.)*2.));}else{c=y;}}
 /* a ring of fire round the place: flames have no distance in the picture, so it is worked out where the mirrored look meets them */if(A.d.z>.5){let p=O.xz;var r=12.6;var k=0.;var s=0.;var ok=false;for(var i=0;i<3;i++){let b=dot(p,R.xz);let aa=max(dot(R.xz,R.xz),1e-5);let D=b*b-aa*(dot(p,p)-r*r);if(D<0.){ok=false;break;}s=(-b+sqrt(D))/aa;let Q=p+R.xz*s;let g=ringAt(atan2(Q.x,-Q.y));r=g.x;k=g.y;ok=s>0.;}
  if(ok&&s<hit+1.5){let Q=O+R*s;let h=Q.y-A.a.w;let top=.5+2.9*k;if(h<top*1.5){let e=seen(Q);let on=select(0.,1.,e.z>.5&&all(e.xy>vec2f(.01))&&all(e.xy<vec2f(.99))&&F.uCut<.5);let lick=.65+.7*noise(vec2f(atan2(Q.x,-Q.z)*3.1,F.uTime*.35)).r;let made=vec3f(1.25,.30,.045)*k*exp(-h/(.55+.8*k*lick))*2.6;let was=mix(textureSampleLevel(tOut,sCla,e.xy,0.).rgb,textureSampleLevel(tDim,sCla,e.xy,0.).rgb,.35);c=max(c,max(made*mix(1.,.55,on),was*on)*smoothstep(top*1.5,top*.8,h));}}}
 return c*min(1.,9./max(luma(c),1e-4));}
// Fire that stands low round black water draws a long broken streak on it: every small wave leans a little more or less and shows a piece of flame. R: the mirrored look with the waves in it, wide: how much the waves too fine to see lean
fn streaks(S:vec3f,R:vec3f,wide:f32)->vec3f{var c=vec3f(0.);let l=length(R.xz);if(l<.02){return c;}let d=R.xz/l;let up=atan2(R.y,l);
 if(A.d.z>.5){let p=S.xz;var r=12.6;var k=0.;var s=0.;var ok=false;for(var i=0;i<3;i++){let b=dot(p,d);let D=b*b-(dot(p,p)-r*r);if(D<0.){ok=false;break;}s=-b+sqrt(D);let Q=p+d*s;let g=ringAt(atan2(Q.x,-Q.y));r=g.x;k=g.y;ok=s>0.;}
  if(ok&&k>.02){let Q=p+d*s;let a=atan2(Q.x,-Q.y);let lick=.45+1.1*noise(vec2f(a*3.1,F.uTime*.35)).r*(.6+.8*noise(vec2f(a*9.,F.uTime*.9)).g);let top=atan2((.5+2.9*k)*lick,s);let x=max(up-top*.55,0.)/wide;let y=max(top*.1-up,0.)/wide;c+=vec3f(1.25,.27,.035)*k*lick*1.15*exp(-x*x-y*y)*top/(top+wide*.7);}}
 if(F.uMoonCol.x>0.&&F.uMoonDir.y>0.){let m=F.uMoonDir;let ml=length(m.xz);let da=atan2(d.x*m.z-d.y*m.x,dot(d,m.xz));let e=(up-atan2(m.y,ml))/(wide*1.25);let a=da/(.030+wide*mix(.40,.22,A.d.z));c+=moonIn()*.30*exp(-e*e-a*a);}
 return c;}
@compute @workgroup_size(8,8) fn main(@builtin(global_invocation_id) id:vec3u){let px=vec2i(id.xy);if(any(vec2f(px)>=F.uRes)){return;}let now=textureLoad(tNow,px,0);let d=textureLoad(tD,px,0);let uv=(vec2f(px)+.5)/F.uRes;if(d>=1.){textureStore(oC,px,now);return;}
 let P=worldAt(uv,d);let m=(P.xz-A.a.xy)/A.a.z;let off=length(P.xz-A.c.xy);if(any(m<vec2f(.01))||any(m>vec2f(.99))||off>A.c.z+2.5||P.y>A.a.w+6.||P.y<A.a.w-6.){textureStore(oC,px,now);return;}
 let f0=film(P.xz);let w0=textureSampleLevel(tWave,sCla,m,0.);let W0=f0.x+w0.w*step(0.,f0.z);
 /* no water, or something that stands out of it */if(f0.y<=0.||P.y>=W0||P.y<W0-1.1){/* but it has been here, or it reaches up a little and leaves it wet */let was=smoothstep(-.10,.25,f0.z+(A.c.z-A.b.x))*A.c.w;let near=select(0.,smoothstep(.16,.0,P.y-W0+.05*(w0.w-noise(P.xz*1.7).r)),f0.y>0.&&P.y>=W0);let low=smoothstep(.5,.1,P.y-f0.x+f0.y);let k=max(was*low,near*.8);textureStore(oC,px,vec4f(now.rgb*mix(vec3f(1.),vec3f(.36,.33,.31),k),now.a));return;}
 let r=normalize(P-F.uCam);var S=P;for(var i=0;i<4;i++){let q=film(S.xz);let h=q.x+textureSampleLevel(tWave,sCla,(S.xz-A.a.xy)/A.a.z,0.).w;let t=(h-F.uCam.y)/min(r.y,-.02);let N=F.uCam+r*min(t,length(P-F.uCam));S=mix(S,N,select(.7,1.,i==0));}
 let V=-r;let e=.055;let c0=film(S.xz);let cx=film(S.xz+vec2f(e,0.));let cz=film(S.xz+vec2f(0.,e));let wv=textureSampleLevel(tWave,sCla,(S.xz-A.a.xy)/A.a.z,0.);let far=1./(1.+.0022*dot(S-F.uCam,S-F.uCam));
 let lip=clamp(vec2f(cx.x-c0.x,cz.x-c0.x)/e,vec2f(-1.6),vec2f(1.6));let sl=lip+wv.xy*mix(.55,1.,far)+small(S.xz);let N=normalize(vec3f(-sl.x,1.,-sl.y));let deep=max(S.y-P.y,0.);
 /* down through it: nothing after a finger's breadth */let t1=refract(r,N,.75);let gu=clamp(uvOf(F.uVP*vec4f(P+vec3f(t1.x-r.x,0.,t1.z-r.z)*deep*.6,1.)),vec2f(0.),vec2f(.9999));let bed=textureSampleLevel(tNow,sCla,gu,0.).rgb;let way=deep*(1./max(-t1.y,.3)+1.2);let see=exp(-way*vec3f(34.,40.,46.));var c=bed*see*.85;
 let nv=sat(dot(N,V));let f=mix(.085,.060,A.d.w)+.915*pow(1.-nv,mix(4.0,4.6,A.d.w));/* small waves draw what it mirrors out toward the eye */let side=normalize(vec2f(r.x,r.z));let u=blue(px,7)+blue(px,12)-1.;let R0=reflect(r,normalize(vec3f(N.x-side.x*u*.035,N.y,N.z-side.y*u*.035)));let R=normalize(vec3f(R0.x,max(R0.y,.012),R0.z));var g=mirror(S,R,px);g+=streaks(S,R0,mix(.075,.050,sat(length(S-F.uCam)*.03)));
 // every lamp and fire near it: a glint on each wave that leans the right way
 let live=sat(length(lip+wv.xy)*5.+.22);for(var i=0;i<i32(F.uLN);i++){let D=L[i].p.xyz-S;let d2=dot(D,D);let rg=L[i].c.w;if(d2>rg*rg||D.y<.02){continue;}let l=D/sqrt(d2);let E=L[i].c.rgb*atten(d2+.05,rg);let nh=sat(dot(N,normalize(l+V)));let k=(D_GGX(nh,.09)*.10+D_GGX(nh,.28)*.12*(1.-.8*A.d.z))*live*(1.-.45*A.d.z);if(luma(E)*k<2e-4){continue;}g+=E*k*shTap(i,S+vec3f(0.,.03,0.),.05);}
 if(F.uMoonCol.x>0.&&F.uMoonDir.y>0.){let nh=sat(dot(N,normalize(F.uMoonDir+V)));let k=D_GGX(nh,mix(.11,.075,A.d.z))*mix(.05,.022,A.d.z)*live;if(k>1e-3){g+=moonIn()*moonHue(S)*moonTap(S+vec3f(0.,.03,0.))*cloud(S)*k;}}
 c=mix(c,g,f)+waxOn(S,vec3f(0.,1.,0.))*vec3f(.0030,.0026,.0024);
 // the small lamps and candles of the place, and the holes in its roof: whatever stands behind wax-none here
 if(A.d.z<.5){let x=waxes(px,S,N,V,max(nv,.05),vec3f(.045),.016,N,max(nv,.05),1.,.10,R,0.);c+=min(x.s*.42+x.c,vec3f(5.));}
  // what it pushes before itself and carries on its back for a while: straw, crumbs, scum
 if(A.d.w>.5&&A.b.z<.5){let s=c0.z;let q=S.xz-A.c.xy;let run=normalize(q+vec2f(1e-4));let u=vec2f(dot(S.xz,vec2f(-run.y,run.x)),s);let a=noise(u*vec2f(.62,1.35)+A.c.xy).rg;let b=noise(u*vec2f(2.3,4.1)+.37).gr;let front=smoothstep(1.15,.15,s+(a.r-.5)*1.3);let d=noise(S.xz*3.7+A.c.xy).rg;let there=smoothstep(.70-.20*front,.76-.20*front,b.x*.45+d.x*.40+a.g*.15)*smoothstep(.02,.12,s)*front;
  if(there>.01){var irr=waxOn(S,vec3f(0.,1.,0.));for(var i=0;i<i32(F.uLN);i++){let D=L[i].p.xyz-S;let d2=dot(D,D);let rg=L[i].c.w;if(d2>rg*rg||D.y<.02){continue;}irr+=L[i].c.rgb*atten(d2+.05,rg)*sat(D.y/sqrt(d2)*1.4+.2);}irr+=F.uMoonCol*moonTap(S+vec3f(0.,.05,0.))*sat(F.uMoonDir.y+.15);let straw=smoothstep(.60,.68,b.y*.6+d.y*.4);c=mix(c,irr*mix(vec3f(.020,.013,.009),vec3f(.13,.088,.042),straw)*.16*(.4+d.x),there*.9);}}
 let edge=smoothstep(0.,.010,min(deep,c0.y));textureStore(oC,px,ok4(vec4f(mix(now.rgb*.42,c,edge),now.a)));}
