// The smoke of Death, baked once into a block that tiles: 128 to a side and two halves of it. The clouds' way (Schneider, Nubis: heaps for the body, curled threads for what frays), made for something near and small
//   r great heaps with creases between them   g small heaps   b ropes: rounded backs with sharp creases between them, bent by a current   a smooth, to bend with
struct P{n:u32,oct:u32,x:u32,y:u32}
@bind var<uniform> N:P;
@bind var o3:texture_storage_3d<rgba8unorm,write>;
fn h3(p:vec3i,s:f32)->vec3f{var q=fract(vec3f(p)*vec3f(.1031,.1030,.0973)+s*.0137);q+=dot(q,q.yxz+33.33);return fract((q.xxy+q.yxx)*q.zyx);}
fn wrap(p:vec3i,m:i32)->vec3i{return ((p%m)+m)%m;}
fn grad(p:vec3i,m:i32,s:f32,f:vec3f)->f32{return dot(h3(wrap(p,m),s)*2.-1.,f);}
fn perlin(u:vec3f,m:i32,s:f32)->f32{let q=u*f32(m);let i=vec3i(floor(q));let f=q-floor(q);let w=f*f*f*(f*(f*6.-15.)+10.);let e=vec2i(0,1);
 return mix(mix(mix(grad(i,m,s,f),grad(i+e.yxx,m,s,f-vec3f(1.,0.,0.)),w.x),mix(grad(i+e.xyx,m,s,f-vec3f(0.,1.,0.)),grad(i+e.yyx,m,s,f-vec3f(1.,1.,0.)),w.x),w.y),mix(mix(grad(i+e.xxy,m,s,f-vec3f(0.,0.,1.)),grad(i+e.yxy,m,s,f-vec3f(1.,0.,1.)),w.x),mix(grad(i+e.xyy,m,s,f-vec3f(0.,1.,1.)),grad(i+e.yyy,m,s,f-vec3f(1.,1.,1.)),w.x),w.y),w.z);}
fn worley(u:vec3f,m:i32,s:f32)->f32{let q=u*f32(m);let i=vec3i(floor(q));let f=q-floor(q);var d=9.;for(var z=-1;z<2;z++){for(var y=-1;y<2;y++){for(var x=-1;x<2;x++){let c=vec3i(x,y,z);let k=vec3f(c)+h3(wrap(i+c,m),s)-f;d=min(d,dot(k,k));}}}return 1.-sat1(sqrt(d));}
fn sat1(x:f32)->f32{return clamp(x,0.,1.);}
fn soft(u:vec3f,m:i32,s:f32)->f32{return perlin(u,m,s)+.5*perlin(u,m*2,s+3.)+.25*perlin(u,m*4,s+5.);}
@compute @workgroup_size(4,4,4) fn main(@builtin(global_invocation_id) g:vec3u){if(any(g>=vec3u(N.n))){return;}let u=(vec3f(g)+.5)/f32(N.n);let hi=f32(N.oct);
 let a=soft(u,3,1.);let b=soft(u,3,11.);let c=soft(u,3,21.);let v=vec3f(b-c,c-a,a-b);
 /* the heaps are pushed about a little, or one sees the cells */let w=u+v*.030;let r=worley(w,4,2.)*.62+worley(w,8,4.)*.26+worley(w,16,6.)*.12;
 let e=worley(w,9,7.)*.60+worley(w,18,8.)*.27+worley(w,32,9.)*.13*step(1.5,hi);
 /* ropes: how far a smooth field is from nought, bent hard */let t=u+v*.085;var k=0.;var am=.56;var m=5;for(var i=0;i<3;i++){let n=abs(perlin(t,m,30.+f32(i)*7.));k+=am*sat1(n*2.7);am*=.52;m*=2;if(f32(i)>=hi){break;}}
 textureStore(o3,g,vec4f(sat1((r-.25)*1.75),sat1((e-.25)*1.75),sat1(k*.98),sat1(a*.62+.5)));}
