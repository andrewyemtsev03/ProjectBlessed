//#use rays
// What the water mirrors: the crypt once more, upside down under the floor, drawn with the same camera. The light copy of the stone (the triangles the rays run through), then whatever moves.
// What the camera sees anyway is taken from the last picture; the rest is lit here, simply
@bind var tD:texture_depth_2d;
@bind var tPrev:texture_2d<f32>;
struct O{@builtin(position) @invariant p:vec4f,@location(0) w:vec3f,@location(1) @interpolate(flat) n:vec3f,@location(2) @interpolate(flat) c:vec3f}
@vertex fn vt(@builtin(vertex_index) v:u32)->O{let T=tris[v/3u];let k=v%3u;var P=T.v.xyz;if(k==1u){P+=T.e.xyz;}if(k==2u){P+=T.f.xyz;}let c=unpack4x8unorm(bitcast<u32>(T.v.w)).rgb;return O(F.uVP*vec4f(P.x,2.*F.uWater.x-P.y,P.z,1.),P,normalize(cross(T.e.xyz,T.f.xyz)),c*c);}
fn seen(P:vec3f)->vec4f{let c=F.uVP*vec4f(P,1.);if(c.w<.2){return vec4f(0.);}let u=uvOf(c);let m=min(u,1.-u);if(min(m.x,m.y)<=0.){return vec4f(0.);}let z=linZ(textureLoad(tD,vec2i(u*F.uRes),0));let k=(1.-smoothstep(.03+.004*c.w,.10+.008*c.w,abs(z-c.w)))*smoothstep(0.,.03,min(m.x,m.y));if(k<=0.){return vec4f(0.);}return vec4f(textureSampleLevel(tPrev,sCla,uvOf(F.uPVPn*vec4f(P,1.)),0.).rgb,k);}
fn shade(P:vec3f,n0:vec3f,al:vec3f,W:f32)->vec4f{if(P.y<F.uWater.x){discard;}let E=vec3f(F.uCam.x,2.*F.uWater.x-F.uCam.y,F.uCam.z);let n=select(-n0,n0,dot(n0,E-P)>0.);
 let s=seen(P);var c=vec3f(0.);if(s.w<1.){c=al*(lit(P,n)+bounce(P,n,normalize(E-P)).rgb+aglow(P,n));}return ok4(vec4f(min(mix(c,s.rgb,s.w),vec3f(40.)),W));}
@fragment fn f0(o:O)->@location(0) vec4f{if(o.w.y<F.uWater.x){discard;}return vec4f(0.);}
@fragment fn fs(o:O)->@location(0) vec4f{return shade(o.w,o.n,o.c,1./o.p.w);}
// the window: its glass, and the hole in it where the snow outside is brightest. The waves run all its colours together, and what is left of them is cold
struct Q{@builtin(position) p:vec4f,@location(0) u:vec2f}
@vertex fn vq(@builtin(vertex_index) v:u32)->Q{let u=vec2f(f32((0x32u>>v)&1u),f32((0x2cu>>v)&1u));var x=normalize(vec3f(-F.uMoonDir.z,0.,F.uMoonDir.x));x*=sign(dot(x,F.uWinA.xyz));let P=F.uWinP.xyz+x*F.uWinP.w*(u.x-.5)-vec3f(0.,(u.y-.5)/F.uWinB.y,0.);return Q(F.uVP*vec4f(P.x,2.*F.uWater.x-P.y,P.z,1.),u);}
@fragment fn fq(o:Q)->@location(0) vec4f{let s=textureSampleLevel(tStain,sCla,o.u*F.uStain.xy,1.);if(max(s.a,luma(s.rgb))<.02){discard;}return vec4f((mix(s.rgb,vec3f(.50,.72,1.)*luma(s.rgb)*1.6,.62)+vec3f(.74,.90,1.)*s.a*.55)*F.uMoonCol*F.uWater.y,1./o.p.w);}
