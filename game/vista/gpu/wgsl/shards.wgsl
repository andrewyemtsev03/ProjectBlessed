//#use clear medium-at
// The bottle in pieces: clear glass. Each splinter is six flat faces, two wide ones and four along the break, as js/bottledhand.js (Shards) moves them.
struct Now{M:mat4x4f,k:vec4f}// k: the hand's own lamp
@bind var<uniform> A:Now;
@bind var<storage,read> P:array<f32>;
@bind var<storage,read> Q:array<f32>;
struct O{@builtin(position) p:vec4f,@location(0) w:vec3f,@location(1) n:vec3f,@location(2) u:vec2f,@location(3) @interpolate(flat) e:u32}
@vertex fn vs(@builtin(vertex_index) v:u32)->O{var C=array<u32,6>(0u,1u,2u,0u,2u,3u);let q=v/6u;let c=C[v%6u];let i=(q*4u+c)*3u;let w=A.M*vec4f(P[i],P[i+1u],P[i+2u],1.);return O(F.uVPn*w,w.xyz,(A.M*vec4f(Q[i],Q[i+1u],Q[i+2u],0.)).xyz,vec2f(select(0.,1.,c==1u||c==2u),select(0.,1.,c>1u)),q%6u);}
@fragment fn fs(o:O)->@location(0) vec4f{let mz=1./o.p.w;let fw=fwidth(o.u);let nw=length(fwidth(o.n));if(linZ(textureLoad(tD,vec2i(o.p.xy/F.uOut*F.uRes),0))<mz-.012){discard;}
 let V=normalize(F.uCam-o.w);var N=normalize(o.n);if(dot(N,V)<0.){N=-N;}let nv=max(dot(N,V),.02);let own=i32(A.k.x);let R=reflect(-V,N);let f=.04+.96*pow(1.-nv,5.);let g=gleams(o.w,N,V,max(.045,min(nw*.5,.3)),own);let chip=gleams(o.w,N,V,.30,own);/* where it broke it is rough and shines from more sides */let room=mirrorOf(o.w,R,.04,own);
 // the break: green, deep, and it carries the light of the whole splinter
 if(o.e>1u){let c=bounce(o.w,N,V).rgb*vec3f(.35,.55,.42)+g*1.6+chip*2.5+f*room;return vec4f(c*.85,.85);}
 // the wide faces: what lies behind, a little beside itself; stronger toward the rim, where the light is bent
 let m=min(min(o.u.x,1.-o.u.x),min(o.u.y,1.-o.u.y));let rim=1.-smoothstep(.02,.20,m);let s=onScreen(o.w-V*.10+(N-V*dot(N,V))*(.05+.07*rim));var c=vec3f(0.);var a=.30+.55*rim;if(all(s.xy>vec2f(.002))&&all(s.xy<vec2f(.998))){c=textureSampleLevel(tB,sCla,s.xy,0.).rgb*mix(vec3f(.90,.95,.90),vec3f(.42,.58,.46),rim);}else{a=0.;}
 let line=1.-smoothstep(0.,1.6,m/max(max(fw.x,fw.y),1e-4));return ok4(vec4f(c*a*(1.-f)+f*room*1.4+g*1.3+line*(room*.30+g*1.5+chip*2.+bounce(o.w,N,V).rgb*vec3f(.5,.62,.5)),a));}
