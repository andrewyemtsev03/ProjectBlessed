//#use common
// The night sky on the hero where nothing else lights him (hero-rim.js). It stands high behind him as the eye sees him: it runs along shoulders, hood and the folds that turn away, and a trace of it falls on him from above, in the colours of his own cloth.
struct Dark{box:vec4f,sky:vec4f,k:vec4f}
@bind var tD:texture_depth_2d;
@bind var g0:texture_2d<f32>;
@bind var g1:texture_2d<f32>;
@bind var g2:texture_2d<f32>;
@bind var g3:texture_2d<f32>;
@bind var<uniform> A:Dark;
@bind var<storage,read> M:array<f32>;
@vertex fn vs(@builtin(vertex_index) i:u32)->@builtin(position) vec4f{if(M[1]<=0.){return vec4f(-2.,-2.,0.,1.);}var c=array<vec2f,6>(vec2f(0.,0.),vec2f(1.,0.),vec2f(0.,1.),vec2f(0.,1.),vec2f(1.,0.),vec2f(1.,1.));return vec4f(ndc(mix(A.box.xy,A.box.zw,c[i])),0.,1.);}
@fragment fn fs(@builtin(position) q:vec4f)->@location(0) vec4f{let p=vec2i(q.xy);if(textureLoad(g3,p,0).w<7.){discard;}let a0=textureLoad(g0,p,0);let a1=textureLoad(g1,p,0);let N=octD(a1.xy);let P=worldAt(q.xy/F.uRes,textureLoad(tD,p,0));let V=normalize(F.uCam-P);let al=a0.rgb*a0.rgb;
 let far=normalize(vec3f(-V.x,0.,-V.z)+vec3f(1e-4,0.,0.));let L=normalize(far*.70+vec3f(0.,.72,0.)+vec3f(-far.z,0.,far.x)*.32);let nv=sat(dot(N,V));let sky=sat(dot(N,L)*.75+.25);let ao=mix(.35,1.,textureLoad(g2,p,0).z);
 let e=pow(1.-nv,2.4)*sky*(al*.6+.030)*A.k.z;let f=al*(1.-a0.a*.8)*(.25+.75*sat(N.y*.6+.4))*A.k.w;return vec4f(A.sky.rgb*(e+f)*ao*M[1]/A.sky.w,0.);}
