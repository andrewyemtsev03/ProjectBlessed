//#use common
// What those moves do to the ground they strike (js/chain-fx.js): for a moment it is hot, and a breath of soot lies on it; within a second both are gone, everywhere (the owner: no after-burn). No streaks and no cracks, and it is nothing long before its own edge, so that neither the end of its box nor a step in the ground can cut it off. Laid on what is really seen there, before the fog: fMul the soot, fHot what glows
struct M{p:vec4f,d:vec4f,k:vec4f}// where, when | sine and cosine of the way, 0 round 1 along it, how long it stays | how far, its own number, how strong, element
@bind var<storage,read> S:array<M>;
@bind var<uniform> A:vec4f;// now, how high the water stands: under it nothing scorches, 1 = by day
@bind var<uniform> CH:array<vec4f,32>;
@bind var tD:texture_depth_2d;
struct O{@builtin(position) p:vec4f,@location(0) @interpolate(flat) i:u32}
@vertex fn vs(@builtin(vertex_index) v:u32,@builtin(instance_index) i:u32)->O{let s=S[i];let t=A.x-s.p.w;if(s.d.w<=0.||t<0.||t>=s.d.w){return O(vec4f(2.,2.,2.,1.),i);}let f=v/6u;let c=v%6u;let q=vec2f(select(-1.,1.,c==1u||c==2u||c==4u),select(-1.,1.,c==2u||c==4u||c==5u));let g=select(-1.,1.,f<3u);let a=f%3u;var e=vec3f(0.);e[a]=g;e[(a+1u)%3u]=q.x*g;e[(a+2u)%3u]=q.y;let R=s.k.x*1.15;let b=select(vec3f(e.x*R,e.y*.6,e.z*R),vec3f((e.x*.5+.5)*R,e.y*.6,e.z*.9),s.d.z>.5);return O(F.uVP*vec4f(s.p.xyz+vec3f(b.x*s.d.x+b.z*s.d.y,b.y,b.x*s.d.y-b.z*s.d.x),1.),i);}
struct H{k:f32,n:f32}// how much of it lies here: 0 at its edge and wherever the ground is not that of its middle | what tears it
fn hit(o:O)->H{let s=S[o.i];let no=H(0.,0.);let d=textureLoad(tD,vec2i(o.p.xy),0);if(d>=1.){return no;}let W=worldAt(o.p.xy/F.uRes,d);let e=W-s.p.xyz;let x=e.x*s.d.x+e.z*s.d.y;let z=e.x*s.d.y-e.z*s.d.x;let lies=smoothstep(.34,.08,abs(e.y))*smoothstep(A.y-.03,A.y+.07,W.y);if(lies<=0.){return no;}
 /* by where it lies in the world and never by the way outward: that is what drew it out into planks */let n=noise(e.xz*.34+s.k.y).r*.6+noise(e.xz*.95+s.k.y*1.7).g*.4;var r=length(vec2f(x,z))/s.k.x;if(s.d.z>.5){r=length(vec2f(max(max(.5-x,x-s.k.x+.7),0.)/.7,z/.62));}
 return H(smoothstep(.96,.12,r+(n-.5)*.7*smoothstep(.0,.3,r))*smoothstep(1.,.70,r)*lies,n);}
@fragment fn fMul(o:O)->@location(0) vec4f{let h=hit(o);if(h.k<=.003){discard;}let s=S[o.i];let u=(A.x-s.p.w)/s.d.w;let k=h.k*(.45+.55*smoothstep(.30,.70,h.n))*.62*s.k.z*smoothstep(1.,.25,u)*smoothstep(0.,.05,u);return vec4f(mix(vec3f(1.),CH[u32(s.k.w)*8u+6u].rgb,sat(k)),1.);}
@fragment fn fHot(o:O)->@location(0) vec4f{let h=hit(o);if(h.k<=.003){discard;}let s=S[o.i];let t=A.x-s.p.w;let u=t/s.d.w;let i=u32(s.k.w)*8u;let q=h.k*h.k*(.25+1.1*smoothstep(.40,.72,h.n));/* in the light of a red sun the grey of Fate would be a blue stain */let warm=select(vec3f(1.),mix(vec3f(1.),vec3f(.80,.42,.20),A.z),s.k.w>2.5&&s.k.w<3.5);return vec4f(warm*(CH[i+7u].rgb*1.5*exp(-t*4.5)+CH[i+1u].rgb*.30*exp(-t*13.))*q*s.k.z*smoothstep(1.,.5,u),0.);}
