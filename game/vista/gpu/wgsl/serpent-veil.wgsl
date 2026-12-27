//#use sprite
// Her fog laid over the picture, and kept to the edges of what stands in it
@bind var tC:texture_2d<f32>;
@bind var hz:texture_2d<f32>;
struct O{@builtin(position) p:vec4f}
@vertex fn vs(@builtin(vertex_index) v:u32)->O{return O(vec4f(f32((v<<1u)&2u)*2.-1.,f32(v&2u)*2.-1.,0.,1.));}
@fragment fn fs(o:O)->@location(0) vec4f{let z=linZ(textureLoad(tD,vec2i(o.p.xy),0));let q=o.p.xy/F.uRes*F.uHalf-.5;let b=floor(q);let f=q-b;let m=vec2i(F.uHalf)-1;var s=vec4f(0.);var ws=0.;for(var i=0;i<4;i++){let k=vec2i(i&1,i>>1);let t=clamp(vec2i(b)+k,vec2i(0),m);let zh=textureLoad(hz,t,0).x;let e=mix(1.-f,f,vec2f(k));let w=(e.x*e.y+.004)/(.004+abs(zh-z)/max(z,.5));s+=textureLoad(tC,t,0)*w;ws+=w;}s/=ws;if(s.a>.998&&s.r<.0004){discard;}return vec4f(s.rgb,1.-s.a);}
