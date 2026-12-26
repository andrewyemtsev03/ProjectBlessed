//#use sprite
// Old lamp glass: a thin dirty film that catches the flame, reflections on top
struct G{m:mat4x4f,t:vec4f,l:vec4f}// where it hangs | tint, dirt | which lamp, brightness
@bind var<uniform> A:G;
@bind var<storage,read> S:array<f32>;// place, normal
struct O{@builtin(position) p:vec4f,@location(0) w:vec3f,@location(1) n:vec3f}
@vertex fn vs(@builtin(vertex_index) v:u32)->O{let i=v*6u;let w=A.m*vec4f(S[i],S[i+1u],S[i+2u],1.);return O(F.uVP*w,w.xyz,(A.m*vec4f(S[i+3u],S[i+4u],S[i+5u],0.)).xyz);}
@fragment fn fs(o:O)->@location(0) vec4f{if(linZ(textureLoad(tD,vec2i(o.p.xy),0))<1./o.p.w-.004){discard;}let V=normalize(F.uCam-o.w);var N=normalize(o.n);if(dot(N,V)<0.){N=-N;}let f=.04+.96*pow(1.-sat(dot(N,V)),5.);let R=sky(reflect(-V,N))*f*1.4;let i=u32(A.l.x);let P=o.w;let d=L[i].p.xyz-P;let r=length(d);let ln=length(cross(L[i].p.xyz-F.uCam,-V));
 let n=textureSampleLevel(tNoise,sRep,vec2f(P.x+P.z,P.y*.55)*.9,1.).r;let m=textureSampleLevel(tNoise,sRep,vec2f(P.x-P.z,P.y)*.6,2.).g;let st=textureSampleLevel(tNoise,sRep,vec2f((P.x+P.z)*3.1,P.y*.35),1.).r;let di=(.32+.68*smoothstep(.2,.85,n*.45+m*.3+st*.25))*A.t.w;let g=.0011/(ln*ln+.0012)+.0032/(r*r+.012);let e=L[i].c.rgb*A.l.y*A.t.rgb*g*di;return vec4f(R+e,sat(.10*di+f*.6));}
