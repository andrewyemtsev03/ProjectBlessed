//#use sprite
// The fire she breathes was worked out on fewer pixels than the screen has (serpent-jet.wgsl): here it is laid over the picture, and kept to the edges of whatever stands before it
@bind var tF:texture_2d<f32>;
struct O{@builtin(position) p:vec4f}
@vertex fn vs(@builtin(vertex_index) v:u32)->O{return O(vec4f(f32((v<<1u)&2u)*2.-1.,f32(v&2u)*2.-1.,0.,1.));}
@fragment fn fs(o:O)->@location(0) vec4f{let u=o.p.xy/F.uOut;let e=textureSampleLevel(tF,sCla,u,0.);if(max(e.a,e.r)<.003/* coals only shine and hide nothing: alpha is nought there */){discard;}let s=vec2f(textureDimensions(tF));let q=u*s-.5;let b=floor(q);let f=q-b;let m=vec2i(s)-1;let z=behind(o.p);var c=vec4f(0.);var w=0.;
 for(var i=0;i<4;i++){let k=vec2i(i&1,i>>1);let t=clamp(vec2i(b)+k,vec2i(0),m);let g=mix(1.-f,f,vec2f(k));let zt=linZ(textureLoad(tD,vec2i((vec2f(t)+.5)/s*F.uRes),0));let x=(g.x*g.y+.002)*mix(1.,.01,smoothstep(.05,.22,abs(zt-z)/max(min(z,zt),.3)));c+=textureLoad(tF,t,0)*x;w+=x;}return c/w;}
