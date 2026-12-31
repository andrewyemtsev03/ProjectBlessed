//#use common
// A light of the place that catches the edges of whoever fights in it (hero-rim.js, catch): the ring of fire on hero and Scythecrow, the broken window on the hero beside the Lady. It comes from one side, runs along what turns away from the eye there, and leaves a trace on that flank in the colours of his own cloth. Drawn on the figures alone; the ground they stand on is not touched
struct Fig{box:vec4f,/* on the picture */at:vec4f,/* his feet, how far round them he counts */to:vec4f,/* where the light comes from, how tall he is */c:vec4f/* its colour by its strength; 1: he is the hero and told by his mark */}
@bind var tD:texture_depth_2d;
@bind var g0:texture_2d<f32>;
@bind var g1:texture_2d<f32>;
@bind var g2:texture_2d<f32>;
@bind var g3:texture_2d<f32>;
@bind var<uniform> A:array<Fig,2>;
struct O{@builtin(position) p:vec4f,@location(0) @interpolate(flat) i:u32}
@vertex fn vs(@builtin(vertex_index) v:u32,@builtin(instance_index) i:u32)->O{var c=array<vec2f,6>(vec2f(0.,0.),vec2f(1.,0.),vec2f(0.,1.),vec2f(0.,1.),vec2f(1.,0.),vec2f(1.,1.));let b=A[i].box;return O(vec4f(ndc(mix(b.xy,b.zw,c[v])),0.,1.),i);}
@fragment fn fs(o:O)->@location(0) vec4f{let p=vec2i(o.p.xy);let q=A[o.i];let hero=textureLoad(g3,p,0).w>=7.;if(hero!=(q.c.w>.5)){discard;}let P=worldAt(o.p.xy/F.uRes,textureLoad(tD,p,0));
 var on=1.;if(!hero){let h=P.y-q.at.y;on=smoothstep(q.at.w,q.at.w*.8,length(P.xz-q.at.xz))*smoothstep(.08,.30,h)*step(h,q.to.w);if(on<=0.){discard;}}
 let a0=textureLoad(g0,p,0);let N=octD(textureLoad(g1,p,0).xy);let V=normalize(F.uCam-P);let al=a0.rgb*a0.rgb;let ao=mix(.4,1.,textureLoad(g2,p,0).z);let nl=dot(N,q.to.xyz);let nv=sat(dot(N,V));
 let e=pow(1.-nv,2.2)*smoothstep(-.45,.65,nl)*(al*.7+.045);let f=al*(1.-a0.a*.8)*sat(nl*.7+.3)*.22;return vec4f(q.c.rgb*(e+f)*ao*on,0.);}
