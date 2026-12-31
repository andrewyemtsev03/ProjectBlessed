//#use sprite
// Dust that feet and falling bodies throw up (court-air.js: kick, burst): a thin sheet that lies low over the ground, drawn out along the way it goes, torn open by the wind and gone within the second. It never stands up as a ball, and what stands in it, he above all, is seen over it. Used by court-sand.wgsl and shore-dust.wgsl
// where a corner of the sheet is. a: place, when  b: which way, how big  c: how long, how thick, seed, 1  q: corner  t: how old
fn wispAt(a:vec4f,b:vec4f,c:vec4f,q:vec2f,t:f32)->vec3f{let u=t/c.x;let W=F.uWd.xy*(F.uWd.z*.30+F.uWd.w*gust(a.xz)*.35);let e=(1.-exp(-t*3.4))/3.4;let go=b.xz*exp(-t*3.4)+W*(.15+.85*u)+vec2f(cos(c.z*6.28),sin(c.z*6.28))*.12;let d=go/max(length(go),.01);let r=b.w*(.40+1.1*sqrt(u));
 let y=a.y+.06+b.y*e*(1.-.6*u)+r*.20*(1.+q.y);let l=r*(1.5+.9*u)*q.x;let s=r*.62*q.y;let m=a.xz+b.xz*e+W*t*u;return vec3f(m.x+d.x*l-d.y*s,y,m.y+d.y*l+d.x*s);}
// how much dust there is at a spot of it: strands along the way it goes, and holes that grow
fn wispCut(q:vec2f,s:f32,u:f32)->f32{let w=vec2f(q.x*.26-u*.20,q.y*.21)+s*vec2f(3.1,7.3);let n=cloud3(vec3f(w,s*5.+u*.20)).r*.55+cloud3(vec3f(w.x*1.9,w.y*2.3,s*2.+u*.35)).g*.45;return smoothstep(.34+.24*u,.72+.14*u,n+.10*(1.-dot(q,q)))*smoothstep(1.,.15,dot(q,q));}
