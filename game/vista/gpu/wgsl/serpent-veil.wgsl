//#use sprite
// Her fog laid over the picture, and kept to the edges of what stands in it
@bind var tC:texture_2d<f32>;
@bind var hz:texture_2d<f32>;
@bind var tVol:texture_2d<f32>;
@bindU var tZ:texture_2d<f32>;
struct O{@builtin(position) p:vec4f}
@vertex fn vs(@builtin(vertex_index) v:u32)->O{return O(vec4f(f32((v<<1u)&2u)*2.-1.,f32(v&2u)*2.-1.,0.,1.));}
// the air that will be laid over this pixel, all of it down to whatever stands behind the fog (join.wgsl)
fn air(px:vec2f,z0:f32)->vec4f{let z=min(z0,400.);let q=px/F.uRes*F.uAirR-.5;let b=vec2i(floor(q));let f=fract(q);let mx=vec2i(F.uAirR)-1;var v=vec4f(0.);var w=0.;for(var k=0;k<4;k++){let o=vec2i(k&1,k>>1);let t=clamp(b+o,vec2i(0),mx);var g=select(1.-f.x,f.x,o.x==1)*select(1.-f.y,f.y,o.y==1)+.002;g/=.02+abs(min(textureLoad(tZ,t,0).r,400.)-z)/z;v+=textureLoad(tVol,t,0)*g;w+=g;}return v/w;}
@fragment fn fs(o:O)->@location(0) vec4f{let z=linZ(textureLoad(tD,vec2i(o.p.xy),0));let q=o.p.xy/F.uRes*F.uHalf-.5;let b=floor(q);let f=q-b;let m=vec2i(F.uHalf)-1;var s=vec4f(0.);var ws=0.;for(var i=0;i<4;i++){let k=vec2i(i&1,i>>1);let t=clamp(vec2i(b)+k,vec2i(0),m);let zh=textureLoad(hz,t,0).x;let e=mix(1.-f,f,vec2f(k));let w=(e.x*e.y+.004)/(.004+abs(zh-z)/max(z,.5));s+=textureLoad(tC,t,0)*w;ws+=w;}s/=ws;if(s.a>.998&&s.r<.0004){discard;}
 /* she stands before that air and not behind it: what it would take from her is given to her now */let a=air(o.p.xy,z);return vec4f((s.rgb-a.rgb*(1.-s.a))/max(a.a,.0008),1.-s.a);}
