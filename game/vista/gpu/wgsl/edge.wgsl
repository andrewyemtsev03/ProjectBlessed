//#use sprite
//#use toll
// The way of the blade: steel seen for as long as the eye holds it, only where a lamp finds it. The strip is worked out in js/fight-fx.js (Edge): grip and point for 64 moments
@bind var<storage,read> S:array<vec4f>;// place, age 0..1 | how fast, -, -, -
struct O{@builtin(position) p:vec4f,@location(0) t:vec3f,@location(1) c:vec3f}
fn lit(p:vec3f)->vec3f{var c=vec3f(.010,.014,.021);if(F.uMoonCol.y>0.){c+=F.uMoonCol*moonTap(p)*cloud(p)*.05;}for(var i=0;i<i32(F.uLA);i++){let d=p-L[i].p.xyz;let d2=dot(d,d);let rg=L[i].c.w;if(d2>rg*rg){continue;}c+=L[i].c.rgb*atten(d2+.10,rg)*.11*(.12+.88*shTap(i,p,.02));}c+=ringAir(p);return c*min(1.,1.3/max(c.r,max(c.g,c.b)));}
@vertex fn vs(@builtin(vertex_index) v:u32)->O{var T=array<u32,6>(0u,1u,2u,1u,3u,2u);let n=v/6u;let i=(n*2u+T[v%6u])*2u;let a=S[i];let b=S[i+1u];return O(F.uVPn*vec4f(a.xyz,1.),vec3f(a.w,b.y,b.x),lit(a.xyz)*3.4);}
@fragment fn fs(o:O)->@location(0) vec4f{let z=behind(o.p);let w=1./o.p.w;let n=noise(vec2f(o.t.y*.9+.1,o.t.x*.05)).b;let f=noise(vec2f(o.t.y*3.1,o.t.x*.09+.4)).r;let e=smoothstep(.12,.95,o.t.y);let ed=smoothstep(.90,.985,o.t.y)*smoothstep(1.,.99,o.t.y);let a=(e*e*e*(.05+1.1*n*n*n)*(.25+f)+ed*.9)*pow(sat(1.-o.t.x),2.6)*o.t.z*sat((z-w)*9.+1.);return vec4f(o.c*vec3f(.95,.97,1.)*a,sat(a*.12));}
