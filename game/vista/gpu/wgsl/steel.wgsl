//#use sprite
// Light in the air behind the Scythecrow's blades, and the band they cut on the ground: triangles worked out in js/scythecrow.js. It only adds, it ends softly where something stands in it, and driven snow breaks it into streaks that run round with him
@bind var<storage,read> S:array<f32>;// place, colour
@bind var<storage,read> I:array<u32>;
@bind var<uniform> M:vec4f;// the stake; how far he has turned
struct O{@builtin(position) p:vec4f,@location(0) c:vec3f,@location(1) w:vec3f}
@vertex fn vs(@builtin(vertex_index) v:u32)->O{let i=I[v]*6u;let w=vec3f(S[i],S[i+1u],S[i+2u]);return O(F.uVPn*vec4f(w,1.),vec3f(S[i+3u],S[i+4u],S[i+5u]),w);}
@fragment fn fs(o:O)->@location(0) vec4f{let a=smoothstep(-.22,-.08,behind(o.p)-1./o.p.w);if(a<=0.||o.c.r<=0.){discard;}var n=1.;if(o.c.r<o.c.b*2.){let d=o.w.xz-M.xz;let r=length(d);let w=(atan2(d.x,d.y)-M.w*.55-F.uTime*.35-r*.55)/6.2831853;n=noise(vec2f(w*2.,r*.34+o.w.y*.2)).r*.55+noise(vec2f(w*5.+.3,r*1.15)).g*.45;n=.30+2.4*pow(sat((n-.25)*1.9),1.7);}return vec4f(o.c*a*n,0.);}
