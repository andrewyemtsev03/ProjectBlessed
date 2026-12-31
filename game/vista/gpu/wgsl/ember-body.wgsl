//#use sprite
// Himself, left standing in the air where he tore through: his own body as it was at that moment (gpu/ember-step.js took it), once for each stretch of the way, drawn out behind him, burning from its edges inwards and gone in a third of a second
struct Him{a:vec4f,b:vec4f,c:vec4f,/* from his body into the world, without its place; a.w: numbers to a point, b.w: 1 by day */d:vec4f,/* which way he went; seconds */g:array<vec4f,8>/* where he stood, how far it is gone: 0 just left, 1 over; below 0 not yet */}
@bind var<uniform> A:Him;
@bind var<storage,read> P:array<f32>;
@bind var<storage,read> N:array<f32>;
struct O{@builtin(position) p:vec4f,@location(0) w:vec3f,@location(1) n:vec3f,@location(2) @interpolate(flat) k:vec2f}
fn turn(v:vec3f)->vec3f{return vec3f(dot(A.a.xyz,v),dot(A.b.xyz,v),dot(A.c.xyz,v));}
@vertex fn vs(@builtin(vertex_index) i:u32,@builtin(instance_index) j:u32)->O{let g=A.g[j];if(g.w<0.||g.w>=1.){return O(OFF,vec3f(0.),vec3f(0.),vec2f(0.));}let c0=i*u32(A.a.w);let l=vec3f(P[c0],P[c0+1u],P[c0+2u]);let n=normalize(turn(vec3f(N[c0],N[c0+1u],N[c0+2u])));let q=turn(l);var w=q+g.xyz;let e=f32(j)*3.7;
 /* what looks back is torn back, in strands; all of it rises and comes loose */let back=sat(dot(n,-A.d.xyz)*.8+.25);let s=cloud3(vec3f(q.y*.30+e,q.x*.35,q.z*.35)).r;w-=A.d.xyz*back*(.04+.50*smoothstep(.45,.80,s))*(.35+1.1*g.w);let c=vec3f(cloud3(w*.7+vec3f(e,-A.d.w,0.)).rg,cloud3(w.zxy*.7+e).r)-.6;w+=(c*vec3f(1.,.6,1.)*.8+vec3f(0.,.45,0.))*g.w*g.w;w.y+=sat(n.y+.35)*.42*smoothstep(.52,.80,cloud3(vec3f(q.x*1.1+e,A.d.w*2.4,q.z*1.1)).g)*smoothstep(0.,.25,g.w);return O(F.uVPn*vec4f(w,1.),w,n,vec2f(g.w,e));}
fn ramp(t:f32)->vec3f{return mix(mix(vec3f(.30,.010,-.006),vec3f(1.15,.110,-.020),smoothstep(.02,.32,t)),mix(vec3f(2.4,.50,-.02),vec3f(4.3,1.75,.16),smoothstep(.58,.98,t)),smoothstep(.28,.64,t));}
// a charred man, and the fire that eats him: it runs up him in tongues, white-yellow where it is deep, red where it thins, and between them he is coal
@fragment fn fs(o:O)->@location(0) vec4f{let z=linZ(textureLoad(tD,vec2i(o.p.xy/ceil(F.uOut*.5)*F.uRes),0));if(z<o.p.w-.04){discard;}let v=normalize(F.uCam-o.w);let n=normalize(o.n);let u=o.k.x;let T=A.d.w;let q=vec3f(o.w.x,o.w.y*.42,o.w.z);let c=cloud3(q*.62+vec3f(o.k.y,o.k.y-T*1.5,0.)).r*.68+cloud3(q*1.7+vec3f(0.,o.k.y-T*2.6,o.k.y)).g*.27+cloud3(q*3.9+vec3f(o.k.y,-T*3.8,0.)).r*.05;
 let left=c-mix(.34,.80,u);if(left<0.){discard;}let face=abs(dot(n,v));let h=.34+(c-.60)*2.3+.05*smoothstep(.2,.9,face)+.07*sat(n.y)-.55*u-.10*A.b.w;let f=smoothstep(.06,.62,h);let coal=vec3f(.030,.011,.007)*(.5+sat(n.y))+vec3f(.35,.022,.002)*smoothstep(-.25,.25,h);
 let a=smoothstep(0.,.26,left)*(1.-smoothstep(.45,1.,u))*mix(.50,.66,f);return vec4f(mix(coal,ramp(sat(h)*.86)*mix(1.,.80,A.b.w),f)*a,a);}
