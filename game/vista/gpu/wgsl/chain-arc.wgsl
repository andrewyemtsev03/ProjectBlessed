//#use sprite
// The way of a sword in a great sweep (js/chain-fx.js: arc): a crescent, as thick as half the blade behind the steel and drawn out to nothing where it began. One hard bright line where the point went, under it the air combed into long strands, darker than what is behind them; and it does not fade as a sheet but tears open along those strands
@bind var<storage,read> S:array<vec4f>;// where on the blade the strip begins, when | a little beyond the point, how much of it
@bind var<uniform> A:vec4f;// now, how long, 1 = by day
@bind var<uniform> C:vec4f;// element, its own number, how soft: 0 a hard bright line at the point, 1 none, all of it torn strands
@bind var<uniform> CH:array<vec4f,40>;
struct O{@builtin(position) p:vec4f,@location(0) y:f32,@location(1) u:f32,@location(2) q:f32,@location(3) l:f32}
@vertex fn vs(@builtin(vertex_index) v:u32)->O{var T=array<u32,6>(0u,1u,2u,1u,3u,2u);let n=v/6u*2u+T[v%6u];let i=n/2u;let a=S[i*2u];let b=S[i*2u+1u];let y=f32(n%2u);return O(F.uVPn*vec4f(mix(a.xyz,b.xyz,y),1.),y,(A.x-a.w)/A.y,b.w,a.w);}
@fragment fn fs(o:O)->@location(0) vec4f{let u=sat(o.u);if(u>=1.||o.q<=0.){discard;}let soft=sat((behind(o.p)-1./o.p.w+.30)*5.);if(soft<=0.){discard;}let j=u32(C.x)*8u;let y=o.y;let left=1.-u;
 /* the inner rim comes outward as it grows older: that makes the crescent */let from_=mix(.28,.95,max(pow(u,.85),1.-o.q));let k=smoothstep(from_,from_+.34*left+.03,y)*smoothstep(1.,.985,y);
 let s1=noise(vec2f(y*1.15+C.y,o.l*1.7)).r;let s2=noise(vec2f(y*2.9-C.y,o.l*3.1+.3)).g;let strand=smoothstep(.40,.68,s1*.55+s2*.45);let tear=smoothstep(u*1.15-.45,u*1.15-.05,s1*.4+s2*.6);
 /* bare steel by day: white on white sand is nothing. The bright line is broader there and the torn air under it dark enough to stand against the ground */let day=A.z*step(3.5,C.x);
 let e=(y-.955)/(mix(.034,.012,u)*(1.+.9*day));let rim=exp(-e*e)*pow(left,1.5)*smoothstep(1.02,.55,u);let glow_=exp(-pow((y-.945)/.07,2.))*pow(left,2.2);
 let comb=k*strand*tear*(.25+.75*y*y)*pow(left,1.1);let shade=k*tear*(1.-strand*.7)*left;
 let soft_=C.z;let body=1.+soft_*.35;let c=CH[j].rgb*(rim*.95*(1.-soft_)+comb*glow_*.35*(1.-.6*soft_))+CH[j+1u].rgb*(comb*.26*body*(.3+.7*smoothstep(0.,.12,u))+glow_*.20)*(.35+1.1*s1)+CH[j+2u].rgb*comb*.35+CH[j+3u].rgb*shade;
 return vec4f(c,sat(rim*(1.-soft_)+comb*.50+shade*(.36+.30*soft_)*(1.+1.1*day)))*soft*smoothstep(0.,.35,o.q);}
