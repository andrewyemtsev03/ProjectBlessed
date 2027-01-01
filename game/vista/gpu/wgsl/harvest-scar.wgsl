//#use sprite
// Where the points of the great scythe went through the ground (js/unique/harvester-fx.js, scratch): three scratches, a thread of fire in them at first, closed again within the second. Each piece is a flat box over the ground; what lies in it is asked how near it is to the line
@bind var<storage,read> S:array<vec4f>;// place, when; three rows
struct Now{t:vec4f}
@bind var<uniform> A:Now;
@bind var tC:texture_2d<f32>;// the scythe itself, which is before it
struct O{@builtin(position) p:vec4f,@location(0) @interpolate(flat) a:vec4f,@location(1) @interpolate(flat) b:vec4f}
@vertex fn vs(@builtin(vertex_index) v:u32,@builtin(instance_index) i:u32)->O{var o:O;o.p=OFF;let a=S[i];let b=S[i+1u];let d=b.xyz-a.xyz;let l=length(d.xz);if((i+1u)%(arrayLength(&S)/3u)==0u||A.t.x-min(a.w,b.w)>.88||l>2.5||l<.01){return o;}let q=corner(v);let t=d/l;let n=vec3f(-t.z,0.,t.x);let p=mix(a.xyz,b.xyz,q.y*.5+.5)+t*q.y*.05+n*q.x*.30+vec3f(0.,.02,0.);o.p=F.uVPn*vec4f(p,1.);o.a=a;o.b=b;return o;}
@fragment fn fs(o:O)->@location(0) vec4f{let uv=o.p.xy/F.uOut;let d=textureLoad(tD,vec2i(uv*F.uRes),0);if(d>=1.){discard;}let P=worldAt(uv,d);let e=o.b.xz-o.a.xz;let u=dot(P.xz-o.a.xz,e)/dot(e,e);/* each piece ends where the next begins: two on one another would be a bead */if(u<0.||u>=1.){discard;}let c=mix(o.a,o.b,u);if(abs(P.y-c.y)>.18){discard;}let away=length(P.xz-c.xz);let age=A.t.x-c.w;let n=noise(P.xz*.9).r;let n2=noise(P.xz*3.1).g;
 let w=.038+.085*n*smoothstep(0.,.05,age);let cut=smoothstep(w,w*.35,away+(n2-.5)*.03);let lip=smoothstep(w*2.4,w*1.1,away+(n2-.5)*.04)*(1.-cut);let on=smoothstep(.80,.35,age+(n-.5)*.35);let hot=exp(-age*26.)*smoothstep(w*.55,0.,away)*smoothstep(.45,.75,n2*.6+n*.6);let k=(1.-textureSampleLevel(tC,sCla,uv,0.).a)*on;
 let al=(cut*.62+lip*.20)*k;if(al+hot<.004){discard;}return vec4f(vec3f(1.9,.20,2.9)*hot*.35*k,al);}
