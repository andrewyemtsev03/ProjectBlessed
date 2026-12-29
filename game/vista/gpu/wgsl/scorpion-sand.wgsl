//#use scorpion-at
// The sand that stands up, as ground of its own in the G-buffer: squares of 2 m, 32 x 32 cells each, only where the map holds any. Sun, shadows and sky fall on it like on every other surface
@bindU var tH:texture_2d<f32>;
@bind var<storage,read> T:array<vec4f>;
struct ScO{@builtin(position) p:vec4f,@location(0) w:vec3f,@location(1) a:vec4f,@location(2) b:vec4f}
fn sc_hAt(x:vec2f)->f32{let n=vec2f(textureDimensions(tH));let q=(x-M.m.xy)*M.m.z*n-.5;let b=vec2i(floor(q));let f=fract(q);let e=vec2i(n)-1;let z=vec2i(0);return mix(mix(textureLoad(tH,clamp(b,z,e),0).r,textureLoad(tH,clamp(b+vec2i(1,0),z,e),0).r,f.x),mix(textureLoad(tH,clamp(b+vec2i(0,1),z,e),0).r,textureLoad(tH,clamp(b+vec2i(1,1),z,e),0).r,f.x),f.y);}
@vertex fn vs(@builtin(vertex_index) v:u32,@builtin(instance_index) i:u32)->ScO{var o:ScO;let c=v/6u;let k=v%6u;let g=vec2f(f32(c%32u)+select(0.,1.,k==1u||k==2u||k==4u),f32(c/32u)+select(0.,1.,k==2u||k==4u||k==5u))/16.;let x=T[i].xy+g;let y=sc_floorAt(x);if(y<-900.){o.p=vec4f(0.,0.,2.,1.);return o;}let w=vec3f(x.x,y-.006+sc_hAt(x),x.y);o.w=w;o.p=F.uVP*vec4f(w,1.);o.a=F.uVPn*vec4f(w,1.);o.b=F.uPVPn*vec4f(w,1.);return o;}
struct ScG{@location(0) a:vec4f,@location(1) b:vec4f,@location(2) c:vec4f,@location(3) d:vec4f,@location(4) e:vec4f}
@fragment fn fs(o:ScO)->ScG{let x=o.w.xz;let n1=noise(x*.9);let n2=noise(x*3.1);let h=sc_hAt(x);if(h<.012+.022*n2.r){discard;}/* its edge runs out in grains */
 let e=.11;let s=vec2f(sc_hAt(x+vec2f(e,0.))-sc_hAt(x-vec2f(e,0.)),sc_hAt(x+vec2f(0.,e))-sc_hAt(x-vec2f(0.,e)))/(2.*e);let k=noise(x*7.3).gb-.5;let N0=normalize(vec3f(-s.x+k.x*.34+(n2.g-.5)*.30,1.,-s.y+k.y*.34+(n2.b-.5)*.30));var N=N0;let V=normalize(F.uCam-o.w);if(dot(N,V)<.03){N=normalize(N+V*(.03-dot(N,V)));}
 /* turned up from below: darker and heavier than what lies in the sun, paler where it has run dry down the slope */let deep=smoothstep(.10,.42,h);let al=SC_SAND*mix(1.05,.66,deep*.8)*(.80+.40*n1.g)*(.86+.28*n2.r);
 return ScG(vec4f(sqrt(al),0.),vec4f(octE(N),.95,0.),vec4f((o.a.xy/o.a.w-o.b.xy/o.b.w)*vec2f(.5,-.5),mix(1.,.8,smoothstep(.0,.6,length(s))),0.),vec4f(0.),vec4f(octE(N)*.5+.5,1.,0.));}
