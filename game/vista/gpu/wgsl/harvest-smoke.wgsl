//#use sprite
// The smoke Death is made of: soft torn clouds of violet-black that run from one place to another in a turning stream (blades to spirit, spirit to blades), lilac along their thin edges
struct K{p:vec4f,q:vec4f,k:vec4f}// from, born | to, how long | how big, its number, how bright its edges, how far it swings out
@bind var<storage,read> S:array<K>;
@bind var<uniform> CH:array<vec4f,8>;
@bind var<uniform> A:vec4f;// now, and where the hero stands (his chest): it is thin where he would be hidden by it
struct O{@builtin(position) p:vec4f,@location(0) u:vec2f,@location(1) @interpolate(flat) k:vec4f,@location(2) w:f32,@location(3) h:vec2f}
@vertex fn vs(@builtin(vertex_index) v:u32,@builtin(instance_index) i:u32)->O{var o:O;o.p=OFF;let s=S[i];let t=(A.x-s.p.w)/max(s.q.w,.01);if(s.k.x<=0.||t<0.||t>=1.){return o;}let q=corner(v);let e=t*t*(3.-2.*t);let sd=s.k.y;
 let way=s.q.xyz-s.p.xyz;let side=normalize(cross(way+vec3f(.01,.02,0.),vec3f(0.,1.,0.)));/* all in one winding stream, not each its own way */let an=sd*1.3+A.x*1.1+t*4.2;let p=s.p.xyz+way*e+(side*cos(an)+vec3f(0.,1.,0.)*sin(an))*s.k.w*sin(t*PI);let R=s.k.x*mix(.55,1.45,t);let c=F.uVPn*vec4f(p,1.);if(c.w<.6){return o;}
 let fl=vec2f(dot(way,right()),dot(way,upw()))+vec2f(.01,0.);let l=normalize(fl);let u=q*vec2f(1.3,.85);let r=vec2f(u.x*l.x-u.y*l.y,u.x*l.y+u.y*l.x);o.p=F.uVPn*vec4f(p+(right()*r.x+upw()*r.y)*R,1.);o.u=q;o.k=vec4f(t,sd,s.k.z,0.);o.w=c.w;let to=p+(right()*r.x+upw()*r.y)*R-A.yzw;o.h=vec2f(dot(to,right()),dot(to,upw()));return o;}
@fragment fn fs(o:O)->@location(0) vec4f{let r=length(o.u);if(r>1.){discard;}let t=o.k.x;let sd=o.k.y;let soft=sat((behind(o.p)-o.w)*1.6+.35)*mix(.12,1.,smoothstep(.55,1.55,length(o.h*vec2f(1.,.8))));let n=noise(o.u*vec2f(.17,.22)+vec2f(sd*3.7-t*.25,sd*1.9)).r*.78+noise(o.u*vec2f(.38,.52)+vec2f(sd*5.-t*.5,sd)).g*.22;
 let d=smoothstep(.36+.25*t,.95,n+.62*(1.-r)-.20);let a=d*smoothstep(0.,.14,t)*smoothstep(1.,.55,t)*soft;let thin=d*(1.-d)*4.;let c=CH[3].rgb*.09*d*mix(.3,1.,sat(o.k.z))+(CH[2].rgb*.020+CH[1].rgb*.0009)*pow(thin,4.)*mix(o.k.z,.35,smoothstep(1.2,1.5,o.k.z)*step(o.k.z,1.6))+CH[2].rgb*(.0025+.016*smoothstep(1.2,1.5,o.k.z))*n*n*d*sat(o.k.z);return vec4f(c*smoothstep(0.,.14,t)*smoothstep(1.,.55,t)*soft,a*mix(.78,.60,sat(o.k.z)));}
