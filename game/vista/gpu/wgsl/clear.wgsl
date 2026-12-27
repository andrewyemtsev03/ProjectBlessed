//#use sprite rays bodies
// What clear things (glass, splinters) share: the picture behind them, looked up along a bent ray, and what they mirror.
@bind var tB:texture_2d<f32>;// the finished picture without them: fog, flames and all
fn onScreen(P:vec3f)->vec3f{let q=F.uVPn*vec4f(P,1.);return vec3f(uvOf(q),q.w);}
fn depthAt(uv:vec2f)->f32{return linZ(textureLoad(tD,vec2i(uv*F.uRes),0));}
// where on the screen a ray that leaves the glass at P ends. It runs in wider and wider steps. z: 0 the screen does not know, then the light in the room has to do
fn through(P:vec3f,D:vec3f)->vec3f{var t=.03;var was=0.;var last=vec3f(-1.);for(var i=0;i<18;i++){let s=onScreen(P+D*t);if(s.z<.1||any(s.xy<vec2f(.002))||any(s.xy>vec2f(.998))){break;}let z=depthAt(s.xy);
  if(s.z>z){if(s.z-z<.25+(t-was)*1.6){var lo=was;var hi=t;for(var k=0;k<5;k++){let m=(lo+hi)*.5;let e=onScreen(P+D*m);if(e.z>depthAt(e.xy)){hi=m;}else{lo=m;}}return vec3f(onScreen(P+D*hi).xy,1.);}}else{last=s;}was=t;t=t*1.36+.02;}
 return vec3f(last.xy,step(0.,last.x));}
// the picture there; where glass squeezes much of it into one pixel, eight looks along the squeezed way
fn behindAt(uv:vec2f,gx:vec2f,gy:vec2f)->vec3f{let a=gx*F.uOut;let b=gy*F.uOut;let n=select(b,a,dot(a,a)>dot(b,b));let l=length(n);if(l<1.6){return textureSampleLevel(tB,sCla,uv,0.).rgb;}let d=n/l*min(l,22.)/F.uOut;var c=vec3f(0.);for(var i=0;i<8;i++){c+=min(textureSampleLevel(tB,sCla,clamp(uv+d*((f32(i)+.5)/8.-.5),vec2f(.001),vec2f(.999)),0.).rgb,vec3f(12.));}return c/8.;}
// what lies in it as in a mirror: the shrine by a real ray, in the detail of the screen where the screen has it, and the flames
fn mirrorOf(P:vec3f,R:vec3f,ro:f32,skip:i32)->vec3f{var c=vec3f(0.);let h=trace(P+R*.03,R,12.,false);if(h.i<0){c=sky(R);}else{let q=P+R*(.03+h.t);let s=onScreen(q);if(s.z>.1&&all(s.xy>vec2f(.004))&&all(s.xy<vec2f(.996))&&abs(depthAt(s.xy)-s.z)<.08+s.z*.008){c=textureSampleLevel(tB,sCla,s.xy,0.).rgb;}else{c=radiance(h,P+R*.03,R);}}
 c=min(c,vec3f(4.));for(var i=0;i<i32(F.uLN);i++){if(i==skip||L[i].b.z<=0.){continue;}let d=L[i].p.xyz-P;let d2=dot(d,d);if(d2>L[i].c.w*L[i].c.w||(h.i>=0&&h.t*h.t<d2*.6)){continue;}c+=body(i,P,R,ro);}return c;}
// the lamps as points of light on it
fn gleams(P:vec3f,N:vec3f,V:vec3f,a:f32,skip:i32)->vec3f{var c=vec3f(0.);let nv=max(dot(N,V),.02);for(var i=0;i<i32(F.uLN);i++){if(i==skip){continue;}let d=L[i].p.xyz-P;let d2=dot(d,d);let rg=L[i].c.w;if(d2>rg*rg){continue;}let l=d/sqrt(d2);let nl=dot(N,l);if(nl<=0.){continue;}let E=L[i].c.rgb*atten(d2,rg)*select(1.,.12,L[i].b.z>0.);/* whose flame shows as itself needs no spot */if(luma(E)<2e-3){continue;}let H=normalize(l+V);let w=min(a+L[i].p.w*.35/sqrt(d2),1.);c+=E*nl*min(D_GGX(sat(dot(N,H)),w),400.)*(a*a)/(w*w)*V_Smith(nv,nl,w)*(.04+.96*pow(1.-sat(dot(V,H)),5.))*shTap(i,P+l*.12,.05);}return min(c,vec3f(9.));}
