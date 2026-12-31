//#use sprite harvest-now
// The shadow scythe laid over the scene, only where its box is on the screen: at its rim the picture behind it is bent, and the ground goes dark under its way. The hero keeps his light
@bind var tC:texture_2d<f32>;// the scythe
@bind var tB:texture_2d<f32>;// the finished picture without it
fn him(u:vec2f)->f32{return textureSampleLevel(tC,sCla,u,0.).a;}
fn into(p:vec3f)->vec3f{let q=vec4f(p,1.);return vec3f(dot(A.x,q),dot(A.y,q),dot(A.z,q));}
@vertex fn vs(@builtin(vertex_index) v:u32)->@builtin(position) vec4f{return vec4f(f32((v<<1u)&2u)*2.-1.,f32(v&2u)*2.-1.,0.,1.);}
@fragment fn fs(@builtin(position) p:vec4f)->@location(0) vec4f{let uv=p.xy/F.uOut;let c=textureSampleLevel(tC,sCla,uv,0.);let x=3./F.uOut;let g=vec2f(him(uv+vec2f(x.x,0.))-him(uv-vec2f(x.x,0.)),him(uv+vec2f(0.,x.y))-him(uv-vec2f(0.,x.y)));var dark=0.;let d=textureLoad(tD,vec2i(uv*F.uRes),0);
 if(d<1.){let P=worldAt(uv,d);let h=P-F.uDraft.xyz;let hero=smoothstep(.95,.50,length(h.xz))*smoothstep(-.1,.05,h.y);let q=into(P);let r=length(q.xy);let an=atan2(q.y,q.x);let n=noise(vec2f(r*.9,an*.35+A.i.y*.03)).r;let flat=abs(A.z.y)*A.i.z;let far=an-.60*(1.-pow(max(0.,(r-.44)/.56),2.));
  dark=A.i.x*(.34+.34*A.i.w)*flat*smoothstep(1.06,.86,r+n*.12)*smoothstep(.10,.42,r)*smoothstep(-.20,.10,far)*smoothstep(A.n.z+.50,A.n.z*.35+.05,far+n*.25)*smoothstep(.60,.10,abs(q.z))*(1.-hero);}
 if(c.a<.002&&dark<.004&&dot(g,g)<1e-6){discard;}let sc=textureSampleLevel(tB,sCla,uv+g*.010*vec2f(F.uOut.y/F.uOut.x,1.),0.).rgb;let T=max(1.-c.a,0.);return vec4f(sc*T*(1.-dark)+c.rgb,1.);}
