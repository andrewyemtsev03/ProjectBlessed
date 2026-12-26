//#use common
// The film in the camera: exposure, glare, tone curve, grade, grain
@bind var tNow:texture_2d<f32>;
@bind var tBloom:texture_2d<f32>;
struct Fi{a:vec4f,/* exposure, glare, grain, vignette */b:vec4f,/* sharpness, saturation, contrast, black */s:vec4f,m:vec4f,h:vec4f}
@bind var<uniform> A:Fi;
@vertex fn vs(@builtin(vertex_index) v:u32)->@builtin(position) vec4f{return vec4f(f32(v&1u)*4.-1.,f32(v>>1u)*4.-1.,0.,1.);}
fn px(u:vec2f)->vec3f{return textureSampleLevel(tNow,sCla,u,0.).rgb;}
fn agx(c:vec3f)->vec3f{var v=mat3x3f(vec3f(.842479062253094,.0423282422610123,.0423756549057051),vec3f(.0784335999999992,.878468636469772,.0784336),vec3f(.0792237451477643,.0791661274605434,.879142973793104))*c;v=clamp(log2(max(v,vec3f(1e-10))),vec3f(-12.47393),vec3f(4.026069));v=(v+12.47393)/16.499999;let a=v*v;let b=a*a;return 15.5*b*a-40.14*b*v+31.96*b-6.868*a*v+.4298*a+.1191*v-.00232;}
fn iagx(v:vec3f)->vec3f{return mat3x3f(vec3f(1.19687900512017,-.0528968517574562,-.0529716355144438),vec3f(-.0980208811401368,1.15190312990417,-.0980434501171241),vec3f(-.0990297440797205,-.0989611768448433,1.15107367264116))*v;}
@fragment fn fs(@builtin(position) q:vec4f)->@location(0) vec4f{let u=q.xy/F.uOut;let c=u-.5;let r2=dot(c,c);let ca=c*r2*.0022;var h=vec3f(px(u+ca).r,px(u).g,px(u-ca).b);let e=1./F.uOut;
 if(A.b.x>0.){let a=px(u+vec2f(e.x,0.));let b=px(u-vec2f(e.x,0.));let d=px(u+vec2f(0.,e.y));let f=px(u-vec2f(0.,e.y));let mn=min(h,min(min(a,b),min(d,f)));let mx=max(h,max(max(a,b),max(d,f)));h=clamp(h+(h*4.-a-b-d-f)*A.b.x,mn*.85,mx*1.12+.0003);}
 h=mix(h,textureSampleLevel(tBloom,sCla,u,0.).rgb,A.a.y);h*=A.a.x*mix(1.,1.-A.a.w,smoothstep(.08,.62,r2*1.35));
 // film turns a bright flame golden, not red: the strongest colour bleeds into its neighbours
 let mx=max(h.r,max(h.g,h.b));let k=smoothstep(.25,6.,mx)*.26;h=mix(h,vec3f(mx,mx*.66,mx*.28)*luma(h)/max(luma(vec3f(mx,mx*.66,mx*.28)),1e-5),k);
 var v=agx(h);var l=luma(v);v=pow(max(v,vec3f(0.)),vec3f(A.b.z))*1.06;l=luma(v);v=l+(v-l)*A.b.y;let sh=1.-smoothstep(0.,.42,l);let hi=smoothstep(.45,1.,l);v+=A.s.rgb*sh*(l*.8+.012)+A.m.rgb*(1.-sh)*(1.-hi)*l+A.h.rgb*hi*.1;v=iagx(v);v=max(v-A.b.w,vec3f(0.))/(1.-A.b.w);
 let n=hash2(q.xy+fract(F.uTime)*731.)+hash2(q.xy*1.37+fract(F.uTime*1.7)*517.)-1.;v+=n*A.a.z*(1.-.6*l)*(.35+l);v+=(hash2(q.xy+9.)-.5)/255.;return vec4f(v,1.);}
@fragment fn show(@builtin(position) q:vec4f)->@location(0) vec4f{let d=vec2f(textureDimensions(tNow));let c=textureLoad(tNow,vec2i(q.xy/F.uOut*d),0);var v=select(c.rgb,vec3f(c.a),A.a.y>.5)*A.a.x;return vec4f(pow(max(v,vec3f(0.)),vec3f(1./2.2)),1.);}
