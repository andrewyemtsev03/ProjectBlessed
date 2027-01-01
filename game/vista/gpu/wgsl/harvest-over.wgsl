//#use sprite harvest-now
// The great scythe laid over the scene, only where its box is on the screen: its edges made smooth, the picture bent a little round them, its shadow on whatever lies under it, and the violet of its edge on the ground near by. The hero keeps his light
@bind var tC:texture_2d<f32>;// the scythe
@bind var tB:texture_2d<f32>;// the finished picture without it
fn him(u:vec2f)->vec4f{return textureSampleLevel(tC,sCla,u,0.);}
fn into(p:vec3f)->vec3f{let q=vec4f(p,1.);return vec3f(dot(A.x,q),dot(A.y,q),dot(A.z,q));}
// what stands between a place and the light from l: its plane is met at one point
fn shade(p:vec3f,q:vec3f,l:vec3f,wide:f32)->f32{let d=vec3f(dot(A.x.xyz,l),dot(A.y.xyz,l),dot(A.z.xyz,l));let t=-q.z/select(d.z,1e-4,abs(d.z)<1e-4);if(t<0.||t>9.){return 0.;}let h=q.xy+d.xy*t;let far=length(h)/1.28;let there=smoothstep(0.,.25,A.i.x*1.5-far*.9);let s=clamp(log2(1.+t*wide*30.),0.,3.);let m=great(h,s).a;let haft=smoothstep(.030+.02*s,.012,abs(h.x))*smoothstep(.12,.30,h.y)*smoothstep(.40,.30,h.y);return max(smoothstep(0.,.05+.10*s,m),haft)*there*smoothstep(9.,5.,t);}
@vertex fn vs(@builtin(vertex_index) v:u32)->@builtin(position) vec4f{return vec4f(f32((v<<1u)&2u)*2.-1.,f32(v&2u)*2.-1.,0.,1.);}
@fragment fn fs(@builtin(position) p:vec4f)->@location(0) vec4f{let uv=p.xy/F.uOut;let x=1./F.uOut;var c=him(uv);let l=him(uv-vec2f(x.x,0.));let r=him(uv+vec2f(x.x,0.));let u=him(uv-vec2f(0.,x.y));let b=him(uv+vec2f(0.,x.y));
 /* a hard outline walks in steps: there the four beside it are mixed in */let jag=sat(max(abs(l.a-r.a),abs(u.a-b.a))*1.4);c=mix(c,(c*2.+l+r+u+b)/6.,jag);let g=vec2f(him(uv+vec2f(x.x*3.,0.)).a-him(uv-vec2f(x.x*3.,0.)).a,him(uv+vec2f(0.,x.y*3.)).a-him(uv-vec2f(0.,x.y*3.)).a);
 var dark=0.;var glow=0.;let d=textureLoad(tD,vec2i(uv*F.uRes),0);if(d<1.){let P=worldAt(uv,d);let h=P-F.uSubj.xyz;let free=1.-smoothstep(.95,.50,length(h.xz))*smoothstep(-.1,.05,h.y);let q=into(P);let sun=A.n.z;
  /* by day the sun's, as sharp as its height allows; else what it keeps of the sky and of the lanterns */if(sun>.05){dark=.74*sun*shade(P,q,F.uMoonDir,.5)*moonTap(P);}let over=shade(P,q,vec3f(0.,1.,0.),1.6);dark=max(dark,over*mix(.62,.30,sun))*free;
  let near=abs(q.z);let m=great(q.xy,3.);glow=smoothstep(0.,.30,m.a)*exp(-near*5.5)*A.i.x*(.30+.9*A.i.w+.5*A.n.y)*free*(1.-.75*sun);}
 if(c.a<.002&&dark<.004&&glow<.004&&dot(g,g)<1e-6){discard;}let sc=textureSampleLevel(tB,sCla,uv+g*.006*vec2f(F.uOut.y/F.uOut.x,1.),0.).rgb;return vec4f(sc*max(1.-c.a,0.)*(1.-dark)*(1.+glow*vec3f(1.5,.10,3.4))+c.rgb,1.);}
