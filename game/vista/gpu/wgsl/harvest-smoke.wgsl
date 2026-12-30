//#use sprite
// The smoke Death is made of: soft torn clouds of violet-black that run from one place to another in a turning stream (blades to spirit, spirit to blades), lilac along their thin edges
struct K{p:vec4f,q:vec4f,k:vec4f}// from, born | to, how long | how big, its number, how bright its edges, how far it swings out
@bind var<storage,read> S:array<K>;
@bind var<uniform> CH:array<vec4f,8>;
@bind var<uniform> A:vec4f;
struct O{@builtin(position) p:vec4f,@location(0) u:vec2f,@location(1) @interpolate(flat) k:vec4f,@location(2) w:f32}
@vertex fn vs(@builtin(vertex_index) v:u32,@builtin(instance_index) i:u32)->O{var o:O;o.p=OFF;let s=S[i];let t=(A.x-s.p.w)/max(s.q.w,.01);if(s.k.x<=0.||t<0.||t>=1.){return o;}let q=corner(v);let e=t*t*(3.-2.*t);let sd=s.k.y;
 let way=s.q.xyz-s.p.xyz;let side=normalize(cross(way+vec3f(.01,.02,0.),vec3f(0.,1.,0.)));let an=sd*6.283+t*4.2;let p=s.p.xyz+way*e+(side*cos(an)+vec3f(0.,1.,0.)*sin(an))*s.k.w*sin(t*PI);let R=s.k.x*mix(.55,1.45,t);let c=F.uVPn*vec4f(p,1.);if(c.w<.6){return o;}
 let a=sd*9.+t*(sd-.5)*2.;let r=vec2f(q.x*cos(a)-q.y*sin(a),q.x*sin(a)+q.y*cos(a));o.p=F.uVPn*vec4f(p+(right()*r.x+upw()*r.y)*R,1.);o.u=q;o.k=vec4f(t,sd,s.k.z,0.);o.w=c.w;return o;}
@fragment fn fs(o:O)->@location(0) vec4f{let r=length(o.u);if(r>1.){discard;}let t=o.k.x;let sd=o.k.y;let soft=sat((behind(o.p)-o.w)*1.6+.35);let n=noise(o.u*.30+vec2f(sd*3.7,sd*1.9-t*.12)).r*.6+noise(o.u*.85+vec2f(sd*5.,t*.25)).g*.4;
 let d=smoothstep(.42+.25*t,.80,n+.62*(1.-r)-.20);let a=d*smoothstep(0.,.14,t)*smoothstep(1.,.55,t)*soft;let thin=d*(1.-d)*4.;let c=CH[3].rgb*1.2*d+(CH[2].rgb*.16+CH[1].rgb*.008)*thin*thin*o.k.z+CH[2].rgb*.06*n*d;return vec4f(c*smoothstep(0.,.14,t)*smoothstep(1.,.55,t)*soft,a*.72);}
