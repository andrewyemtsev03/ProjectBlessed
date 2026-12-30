//#use sprite
// Light that wells up in the mouth of a bell and falls out of it into the dusty air: brightest between the lips, wider and thinner the farther down, looked through step by step up to whatever stands in it
struct Mouth{at:vec4f,/* its middle, how far the light reaches */out:vec4f/* the way out, how strongly */}
@bind var<uniform> M:Mouth;
struct O{@builtin(position) p:vec4f,@location(0) w:vec3f}
@vertex fn vs(@builtin(vertex_index) v:u32)->O{let c=corner(v)*M.at.w*1.08;let w=M.at.xyz+right()*c.x+upw()*c.y;return O(F.uVPn*vec4f(w,1.),w);}
@fragment fn fs(o:O)->@location(0) vec4f{let d=normalize(o.w-F.uCam);let c=M.at.xyz-F.uCam;let m=dot(c,d);let q=M.at.w*M.at.w-dot(c,c)+m*m;if(q<=0.){discard;}let t0=m-sqrt(q);let t1=min(m+sqrt(q),behind(o.p)/dot(d,fwd()));if(t1<=t0){discard;}
 const N=22;let k=(t1-t0)/f32(N);let j=textureLoad(tBlue,vec2i(o.p.xy)&vec2i(63),0).r;var s=0.;for(var i=0;i<N;i++){let P=F.uCam+d*(t0+(f32(i)+j)*k);let p=P-M.at.xyz;let h=dot(p,M.out.xyz);let l=length(p);let u=P-W3(F.uTime*1.6)-vec3f(0.,F.uTime*.12,0.);let n=cloud3(u*.9).g*.55+cloud3(u*2.6+.4).r*.45;let y=max(h,0.);let r=length(p-M.out.xyz*h)/(.20+.42*y);s+=smoothstep(-.10,.14,h)*smoothstep(1.,.35,l/M.at.w)*exp(-r*r*1.5)/(y*y*9.+y*1.2+.09)*(.55+.9*sat((n-.32)*2.));}
 return vec4f(GOLD*mix(vec3f(1.),vec3f(1.,1.35,1.9),smoothstep(.5,2.6,s*k))*s*k*M.out.w,0.);}
