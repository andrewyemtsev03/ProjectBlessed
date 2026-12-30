//#use sprite
// What the giant blade leaves on the ground: a line of standing violet fire, upright tongues with a black heart, each burning its own while
struct K{p:vec4f,d:vec4f}// on the ground, born | how wide, how high, how long, its number
@bind var<storage,read> S:array<K>;
@bind var<uniform> CH:array<vec4f,8>;
@bind var<uniform> A:vec4f;// now
struct O{@builtin(position) p:vec4f,@location(0) u:vec2f,@location(1) @interpolate(flat) k:vec4f,@location(2) w:f32}
@vertex fn vs(@builtin(vertex_index) v:u32,@builtin(instance_index) i:u32)->O{var o:O;o.p=OFF;let s=S[i];let t=(A.x-s.p.w)/max(s.d.z,.01);if(s.d.x<=0.||t<0.||t>=1.){return o;}let q=corner(v);let up=s.d.y*smoothstep(0.,.10,t)*mix(1.,.45,t);let r=right();let lean=vec3f(F.uWd.x,0.,F.uWd.y)*.22*(q.y*.5+.5);
 let p=s.p.xyz+r*q.x*s.d.x+(normalize(vec3f(0.,1.,0.)+upw()*1.1)+lean)*((q.y*.5+.5)*up-.06);let c=F.uVPn*vec4f(p,1.);o.p=c;o.u=vec2f(q.x,q.y*.5+.5);o.k=vec4f(t,s.d.w,s.d.y,0.);o.w=c.w;return o;}
@fragment fn fs(o:O)->@location(0) vec4f{let t=o.k.x;let sd=o.k.y;let T=F.uTime;let x=o.u.x;let y=o.u.y;let soft=sat((behind(o.p)-o.w)*2.+1.);
 // narrow tongues that lean and tear off: fine across, long upward, and quick
 let sway=(noise(vec2f(sd*1.7,y*.045-T*.12)).b-.5)*1.1*y;let q=x+sway;let n=noise(vec2f(q*.36+sd*3.1,y*.13-T*.55+sd)).r*.6+noise(vec2f(q*.95+sd*7.,y*.32-T*1.05)).g*.4;let fine=noise(vec2f(q*1.9+sd*5.,y*.55-T*1.7)).r;
 let wide=1.-abs(q)*(1.+.55*y);let f=wide*1.15*(1.-y*.62)+(n-.5)*2.9-.12-.75*smoothstep(.40,1.,t)-.45*y;let body=smoothstep(0.,.42,f);let hot=smoothstep(.30,.80,f+(fine-.5)*.5)*(1.-y*.55);let core=smoothstep(.75,1.25,f+(fine-.5)*.6)*pow(1.-t,1.5)*(1.-y);
 // black at the roots, violet in the tongue, and only the hottest threads are light
 let c=mix(CH[3].rgb*.8,CH[2].rgb*.20,smoothstep(.25,1.,body)*(.2+.8*fine))*body+CH[2].rgb*hot*hot*.12+CH[1].rgb*hot*hot*hot*.07+CH[0].rgb*core*.05;let al=body*.78;return vec4f(c,al)*soft*smoothstep(1.,.72,abs(x))*smoothstep(1.,.75,y)*smoothstep(.0,.30,y+(fine-.5)*.2);}
