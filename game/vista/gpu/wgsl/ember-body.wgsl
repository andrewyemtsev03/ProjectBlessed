//#use sprite
// Himself, left standing in the air where he tore through: his own body as it was at that moment (gpu/ember-step.js took it), once for each stretch of the way, drawn out behind him, burning from its edges inwards and gone in a third of a second
struct Him{a:vec4f,b:vec4f,c:vec4f,/* from his body into the world, without its place; a.w: numbers to a point, b.w: 1 by day */d:vec4f,/* which way he went; seconds */g:array<vec4f,8>/* where he stood, how far it is gone: 0 just left, 1 over; below 0 not yet */}
@bind var<uniform> A:Him;
@bind var<storage,read> P:array<f32>;
@bind var<storage,read> N:array<f32>;
struct O{@builtin(position) p:vec4f,@location(0) w:vec3f,@location(1) n:vec3f,@location(2) @interpolate(flat) k:vec2f}
fn turn(v:vec3f)->vec3f{return vec3f(dot(A.a.xyz,v),dot(A.b.xyz,v),dot(A.c.xyz,v));}
@vertex fn vs(@builtin(vertex_index) i:u32,@builtin(instance_index) j:u32)->O{let g=A.g[j];if(g.w<0.||g.w>=1.){return O(OFF,vec3f(0.),vec3f(0.),vec2f(0.));}let c0=i*u32(A.a.w);let l=vec3f(P[c0],P[c0+1u],P[c0+2u]);let n=normalize(turn(vec3f(N[c0],N[c0+1u],N[c0+2u])));let q=turn(l);var w=q+g.xyz;let e=f32(j)*3.7;
 /* what looks back is torn back, in strands; all of it rises and comes loose */let back=sat(dot(n,-A.d.xyz)*.8+.25);let s=cloud3(vec3f(q.y*.30+e,q.x*.35,q.z*.35)).r;w-=A.d.xyz*back*(.04+.50*smoothstep(.45,.80,s))*(.35+1.1*g.w);let c=vec3f(cloud3(w*.7+vec3f(e,-A.d.w,0.)).rg,cloud3(w.zxy*.7+e).r)-.6;w+=(c*vec3f(1.,.6,1.)*.8+vec3f(0.,.45,0.))*g.w*g.w;return O(F.uVPn*vec4f(w,1.),w,n,vec2f(g.w,e));}
@fragment fn fs(o:O)->@location(0) vec4f{let z=linZ(textureLoad(tD,vec2i(o.p.xy/ceil(F.uOut*.5)*F.uRes),0));if(z<o.p.w-.04){discard;}let v=normalize(F.uCam-o.w);let n=normalize(o.n);let u=o.k.x;let c=cloud3(vec3f(o.w.x,o.w.y*.55-A.d.w*.9,o.w.z)*.30+o.k.y).r*.8+cloud3(vec3f(o.w.x,o.w.y*.5-A.d.w*1.6,o.w.z)*.95+o.k.y).g*.2;
 let left=c-mix(.30,.84,u);if(left<0.){discard;}let rim=pow(1.-abs(dot(n,v)),3.);let hot=max(smoothstep(.16,.02,left)*.62,rim*.34);
 let col=mix(mix(vec3f(.17,.0035,.001),vec3f(.62,.012,.004),A.b.w)*(.12+.75*sat(n.y*.5+.5)+1.5*smoothstep(.60,.85,c)),mix(vec3f(1.9,.24,.012),vec3f(4.6,1.9,.28),smoothstep(.55,1.,hot)),smoothstep(.12,.62,hot));let a=(1.-u*u)*mix(.84,.95,smoothstep(.10,.55,hot))*smoothstep(0.,.12,left);return vec4f(col*a,a);}
