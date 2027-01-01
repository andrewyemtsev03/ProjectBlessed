//#use lamps moon-tap thru frost-way
// Where no sun is: what the lamps make of the crust the breath leaves on the ground (frost-way.wgsl: crust). Each plate leans its own way once it has broken, so one flashes and the next stays dark. Nothing in it shines by itself: it is every lamp with its shadow, and the moon. Added to the lit picture where frost-skim is laid (gpu/frost-bind.js: skim)
@bind var tD:texture_depth_2d;
@bind var tG:texture_2d<f32>;// as in frost-mark.wgsl
@bindU var tN:texture_2d<f32>;
@vertex fn vs(@builtin(vertex_index) v:u32)->@builtin(position) vec4f{return vec4f(f32(v&1u)*4.-1.,f32(v>>1u)*4.-1.,.5,1.);}
@fragment fn fs(@builtin(position) o:vec4f)->@location(0) vec4f{let px=vec2i(o.xy);let d=textureLoad(tD,px,0);if(d>=1.){discard;}let P=worldAt(o.xy/F.uRes,d);if(!near(P.xz)){discard;}
 let mid=A.w.xz+vec2f(sin(A.w.w),cos(A.w.w))*3.4;let g=textureSampleLevel(tG,sCla,(P.xz-mid)/A.k.z+.5,0.).z;if(abs(P.y-g)>DEEP()){discard;}let N0=octD(textureLoad(tN,px,0).xy);if(N0.y<.55){discard;}
 let w=linZ(d)/(F.uP[1].y*F.uRes.y*.5);let R=rime(P.xz,w,.80,false);let C=crust(P.xz,w,R);if(C.ice<.02){discard;}
 let V=normalize(F.uCam-P);let N=normalize(mix(N0,vec3f(0.,1.,0.),.6)+vec3f(C.tilt.x,0.,C.tilt.y));let k=mix(48.,12.,C.milk);var c=vec3f(0.);
 for(var a=0;a<i32(F.uLA);a++){let D=L[a].p.xyz+vec3f(0.,.25,0.)-P;let d2=dot(D,D);let rg=L[a].c.w;if(d2>rg*rg){continue;}let l=D/sqrt(d2);let H=normalize(l+V);let q=pow(sat(dot(N,H)),k);if(q<.004){continue;}let E=L[a].c.rgb*atten(d2+.16,rg);if(luma(E)*q<.002){continue;}c+=E*q*shTap(a,P+vec3f(0.,.04,0.),.04);}
 {let H=normalize(F.uMoonDir+V);let q=pow(sat(dot(N,H)),k);let m=q*cloud(P);if(m>.004){c+=F.uMoonCol*moonHue(P)*m*moonTap(P+vec3f(0.,.04,0.))*.6;}}
 /* ice throws back a paler light than snow does */c=mix(c,vec3f(luma(c))*vec3f(.92,1.,1.10),.35);/* and never whiter than the fire it is lit by */var g_=c*C.ice*mix(15.,8.,C.milk)*(1.-.5*R.fern);let D=dusk();if(D>0.){g_=mix(g_,g_*.17/(1.+luma(g_)*1.6),D);}return ok4(vec4f(g_,0.));}
