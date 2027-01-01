//#use sprite
// The fire of the twin blades was worked out on half the pixels each way: here it is laid over the picture. As serpent-fire.wgsl does it, but over four by four of them, weighted round: each was marched from a place of its own, and near the eye two by two showed that as grain. Kept to the edges of whatever stands before it
@bind var tF:texture_2d<f32>;
struct O{@builtin(position) p:vec4f}
@vertex fn vs(@builtin(vertex_index) v:u32)->O{return O(vec4f(f32((v<<1u)&2u)*2.-1.,f32(v&2u)*2.-1.,0.,1.));}
fn bell(f:f32)->vec4f{let g=1.-f;return vec4f(g*g*g,4.-6.*f*f+3.*f*f*f,4.-6.*g*g+3.*g*g*g,f*f*f)/6.;}
@fragment fn fs(o:O)->@location(0) vec4f{let u=o.p.xy/F.uOut;let s=vec2f(textureDimensions(tF));let px=1.5/s;var any=0.;for(var i=0;i<5;i++){let e=textureSampleLevel(tF,sCla,u+px*array<vec2f,5>(vec2f(0.),vec2f(1.,1.),vec2f(-1.,1.),vec2f(1.,-1.),vec2f(-1.,-1.))[i],0.);any=max(any,max(e.a,e.r));}if(any<.003){discard;}
 let q=u*s-.5;let b=floor(q);let f=q-b;let wx=bell(f.x);let wy=bell(f.y);let m=vec2i(s)-1;let z=behind(o.p);var c=vec4f(0.);var w=0.;
 for(var j=0;j<4;j++){for(var i=0;i<4;i++){let t=clamp(vec2i(b)+vec2i(i-1,j-1),vec2i(0),m);let zt=linZ(textureLoad(tD,vec2i((vec2f(t)+.5)/s*F.uRes),0));let x=(wx[i]*wy[j]+.0004)*mix(1.,.01,smoothstep(.05,.22,abs(zt-z)/max(min(z,zt),.3)));c+=textureLoad(tF,t,0)*x;w+=x;}}return c/w;}
