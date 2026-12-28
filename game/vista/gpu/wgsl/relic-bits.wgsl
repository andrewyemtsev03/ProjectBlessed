//#use sprite
// What the arms throw up: black water in drops and threads, clods, straw. Each is thrown once by the script (relic-bits.js) and flies by itself from then on
struct Bit{p:vec4f,v:vec4f,k:vec4f}// from where, when | how fast, how long it flies | 0 water 1 earth 2 straw, how big, its own number, how long it lies there afterwards
@bind var<storage,read> B:array<Bit>;
struct O{@builtin(position) p:vec4f,@location(0) u:vec2f,@location(1) @interpolate(flat) c:vec4f,@location(2) @interpolate(flat) z:vec3f,@location(3) @interpolate(flat) g:vec3f}
@vertex fn vs(@builtin(vertex_index) v:u32,@builtin(instance_index) i:u32)->O{let b=B[i];let c=corner(v);var o=O(OFF,c,vec4f(0.),vec3f(0.),vec3f(0.));let t=F.uTime-b.p.w;let life=b.v.w;let lies=t>life;if(t<0.||life<=0.||t>life+b.k.w){return o;}let kind=i32(b.k.x);let r=b.k.z;let a=min(t,life);
 let g=select(-9.8,-4.5,kind==2);let p=b.p.xyz+b.v.xyz*a+vec3f(0.,.5*g*a*a,0.);let vel=b.v.xyz+vec3f(0.,g*a,0.);let w=b.k.y*select(1.,smoothstep(0.,.12,b.k.w+life-t),lies);var s=Streak(OFF,0.);var al=vec3f(0.);
 if(kind==0){let l=clamp(length(vel)*.0065,.3*w,w*3.5);let e=normalize(vel+vec3f(0.,-.01,0.))*l;s=streak(p+e,p-e,w,c);}
 else{let an=a*(5.+14.*r)+r*50.;let e=vec3f(cos(an),sin(an*.83)*.7,sin(an))*w*select(.42,3.2,kind==2);s=streak(p+e,p-e,w*select(1.,.34,kind==2),c);al=select(vec3f(.085,.060,.040),vec3f(.26,.185,.09),kind==2);}
 if(s.p.w<.4){return o;}var L=glow(p,select(.35,1.,kind==0));/* right beside a flame it is still water, not a spark */L*=min(1.,.8/max(luma(L),1e-4));o.p=s.p;o.z=vec3f(s.p.w-.02,f32(kind),r);o.c=vec4f(al*L*1.25,s.thin);o.g=L;return o;}
@fragment fn fs(o:O)->@location(0) vec4f{let gap=behind(o.p)-o.z.x;if(gap<0.){discard;}let d=dot(o.u,o.u);if(o.z.y<.5){/* a black drop: only its rim and one side of it catch the light */let k=smoothstep(1.,.72,d);if(k<=.01){discard;}let rim=smoothstep(.35,.95,d)*smoothstep(-.4,.9,o.u.x*(o.z.z-.5)*2.+o.u.y*.6);let spot=smoothstep(.30,.0,length(o.u-vec2f((o.z.z-.5)*.7,.35)));return vec4f(o.g*(rim*.34+spot*.75)+o.g*.012,.94)*k*o.c.a;}
 let n=(noise(o.u*.13+o.z.z*7.).r-.5)*1.7;let q=abs(o.u);let k=select(smoothstep(1.,.80,d+n*.9),smoothstep(1.,.86,q.y+q.x*.8),o.z.y>1.5);if(k<=.01){discard;}let face=mix(.45,1.5,smoothstep(-.7,.7,o.u.y*.8+o.u.x*(o.z.z-.5)*1.6+n));return vec4f(o.c.rgb*face,1.)*k*o.c.a;}
