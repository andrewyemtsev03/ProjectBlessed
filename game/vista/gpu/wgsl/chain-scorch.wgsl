//#use common
// What those moves leave on the ground (js/chain-fx.js): soot thrown outward in streaks, and in the middle of it the stones cracked, what burns still in the cracks. Laid on what is really seen there, before the fog: fMul the soot, fHot what glows
struct M{p:vec4f,d:vec4f,k:vec4f}// where, when | sine and cosine of the way, 0 round 1 along it, how long it stays | how far, its own number, how strong, element
@bind var<storage,read> S:array<M>;
@bind var<uniform> A:vec4f;// now, -, 1 = by day
@bind var<uniform> CH:array<vec4f,32>;
@bind var tD:texture_depth_2d;
struct O{@builtin(position) p:vec4f,@location(0) @interpolate(flat) i:u32}
@vertex fn vs(@builtin(vertex_index) v:u32,@builtin(instance_index) i:u32)->O{let s=S[i];let t=A.x-s.p.w;if(s.d.w<=0.||t<0.||t>=s.d.w){return O(vec4f(2.,2.,2.,1.),i);}let f=v/6u;let c=v%6u;let q=vec2f(select(-1.,1.,c==1u||c==2u||c==4u),select(-1.,1.,c==2u||c==4u||c==5u));let g=select(-1.,1.,f<3u);let a=f%3u;var e=vec3f(0.);e[a]=g;e[(a+1u)%3u]=q.x*g;e[(a+2u)%3u]=q.y;let R=s.k.x*1.15;let b=select(vec3f(e.x*R,e.y*.6,e.z*R),vec3f((e.x*.5+.5)*R,e.y*.6,e.z*.9),s.d.z>.5);return O(F.uVP*vec4f(s.p.xyz+vec3f(b.x*s.d.x+b.z*s.d.y,b.y,b.x*s.d.y-b.z*s.d.x),1.),i);}
struct H{k:f32,x:f32,z:f32,r:f32,s:f32}// on it at all; along, across; how far out, 0 to 1 at its end; the streak he looks at
fn hit(o:O)->H{let s=S[o.i];let no=H(0.,0.,0.,0.,0.);let d=textureLoad(tD,vec2i(o.p.xy),0);if(d>=1.){return no;}let e=worldAt(o.p.xy/F.uRes,d)-s.p.xyz;if(abs(e.y)>.34){return no;}let x=e.x*s.d.x+e.z*s.d.y;let z=e.x*s.d.y-e.z*s.d.x;let g=s.k.y;
 if(s.d.z>.5){if(x<0.||x>s.k.x){return no;}let st=noise(vec2f(x*.16+g,z*.75+g)).r*.6+noise(vec2f(x*.5+g,z*1.6)).g*.4;let ends=smoothstep(0.,.45,x)*smoothstep(s.k.x,s.k.x-1.1,x);return H(ends,x,z,abs(z)/.42,st);}
 let r=length(vec2f(x,z));let c=vec2f(x,z)/max(r,.02);let st=noise(c*.31+g).r*.55+noise(c*.95+g*1.7+r*.02).g*.45;return H(1.,x,z,r/s.k.x,st);}
fn crack(h:H,g:f32)->f32{let p=vec2f(h.x,h.z);let w=(noise(p*.31+g).rg-.5)*.34;let a=abs(noise(p*.21+w+g*.7).r-.5);let b=abs(noise(p*.47+w*1.3+g).g-.5);return max(smoothstep(.030,.004,a),.75*smoothstep(.026,.004,b));}
@fragment fn fMul(o:O)->@location(0) vec4f{let h=hit(o);if(h.k<=0.){discard;}let s=S[o.i];let u=(A.x-s.p.w)/s.d.w;let gr=noise(vec2f(h.x,h.z)*.62+s.k.y).b;/* black in the middle, then only the streaks */let e=smoothstep(.55+(h.s-.5)*2.4,.10,h.r)*.95+smoothstep(.40,.62,h.s)*smoothstep(1.05,.30,h.r)*.55;let k=sat(e*(.60+.75*gr)+crack(h,s.k.y)*.8*smoothstep(.75,.35,h.r))*h.k*s.k.z*smoothstep(1.,.60,u)*smoothstep(0.,.012,u);return vec4f(mix(vec3f(1.),CH[u32(s.k.w)*8u+6u].rgb*.75,sat(k)),1.);}
@fragment fn fHot(o:O)->@location(0) vec4f{let s=S[o.i];let t=A.x-s.p.w;if(t>5.){discard;}let h=hit(o);if(h.k<=0.){discard;}let i=u32(s.k.w)*8u;let c=crack(h,s.k.y);let near=smoothstep(.85+(h.s-.5)*1.2,.12,h.r);let fl=.65+.7*noise(vec2f(h.x,h.z)*.35+vec2f(t*.06,-t*.05)).g;/* the cracks go out from outside inward */let a=c*smoothstep(sat(1.-t*.24)*.95+.05,0.,h.r)*exp(-t*.55)*fl;let b=near*exp(-t*6.)*(.4+gr2(h,s.k.y));return vec4f((CH[i+1u].rgb*1.25*a+CH[i+0u].rgb*.55*a*exp(-t*3.)+CH[i+7u].rgb*1.6*b)*h.k*s.k.z*smoothstep(5.,3.6,t),0.);}
fn gr2(h:H,g:f32)->f32{return noise(vec2f(h.x,h.z)*.8+g).b;}
