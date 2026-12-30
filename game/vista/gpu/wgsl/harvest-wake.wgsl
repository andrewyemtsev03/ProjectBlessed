//#use sprite
// What the giant blade leaves on the ground: a line of standing violet fire, upright tongues with a black heart, each burning its own while
struct K{p:vec4f,d:vec4f}// on the ground, born | how wide, how high, how long, its number
@bind var<storage,read> S:array<K>;
@bind var<uniform> CH:array<vec4f,8>;
@bind var<uniform> A:vec4f;// now
struct O{@builtin(position) p:vec4f,@location(0) u:vec2f,@location(1) @interpolate(flat) k:vec4f,@location(2) w:f32}
@vertex fn vs(@builtin(vertex_index) v:u32,@builtin(instance_index) i:u32)->O{var o:O;o.p=OFF;let s=S[i];let t=(A.x-s.p.w)/max(s.d.z,.01);if(s.d.x<=0.||t<0.||t>=1.){return o;}let q=corner(v);let up=s.d.y*smoothstep(0.,.10,t)*mix(1.,.45,t);let r=normalize(vec3f(right().x,0.,right().z)+vec3f(1e-5));let lean=vec3f(F.uWd.x,0.,F.uWd.y)*.22*(q.y*.5+.5);
 let p=s.p.xyz+r*q.x*s.d.x+(vec3f(0.,1.,0.)+lean)*((q.y*.5+.5)*up-.06);let c=F.uVPn*vec4f(p,1.);o.p=c;o.u=vec2f(q.x,q.y*.5+.5);o.k=vec4f(t,s.d.w,s.d.y,0.);o.w=c.w;return o;}
@fragment fn fs(o:O)->@location(0) vec4f{let t=o.k.x;let sd=o.k.y;let T=F.uTime;let x=o.u.x;let y=o.u.y;let soft=sat((behind(o.p)-o.w)*3.+.75);
 let n=noise(vec2f(x*.17+sd*3.1,y*.20-T*.62+sd)).r*.55+noise(vec2f(x*.41+sd*7.,y*.46-T*1.15)).g*.45;let wide=1.-abs(x+(noise(vec2f(sd,y*.3-T*.5)).b-.5)*.9*y);
 let f=wide*1.35*(1.-y*.75)+(n-.5)*1.7-.22-.65*smoothstep(.45,1.,t)-.35*y;let body=smoothstep(0.,.35,f);let hot=smoothstep(.22,.62,f)*(1.-y*.5);let core=smoothstep(.52,1.0,f)*pow(1.-t,1.5)*(1.-y);
 let c=mix(CH[3].rgb*1.5,CH[2].rgb*2.1,body)*body+CH[1].rgb*hot*1.05+CH[0].rgb*core*.55;let al=body*.72;return vec4f(c,al)*soft*smoothstep(1.,.80,abs(x))*smoothstep(1.,.75,y);}
