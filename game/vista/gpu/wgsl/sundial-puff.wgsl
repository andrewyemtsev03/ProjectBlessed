//#use sundial-lit
// What feet throw up on the sundial, in place of vPuff and vGrain of court-sand.wgsl, which they move like. There sand brightens towards the sun as single grains do; here the sun stands low behind the picture, and whole clouds lit so were white balls. By night and in the shade the fires light it too
@bind var<storage,read> D:array<vec4f>;// thrown grains: place, when | which way and how fast, how big
@bind var<storage,read> U:array<vec4f>;// puffs: place, when | which way, how big | how long, how thick, seed, -
struct SdP{@builtin(position) p:vec4f,@location(0) u:vec2f,@location(1) @interpolate(flat) k:vec4f,@location(2) @interpolate(flat) l:vec4f,@location(3) @interpolate(flat) c:vec3f}
fn sd_none()->SdP{return SdP(OFF,vec2f(0.),vec4f(0.),vec4f(0.),vec3f(0.));}
// sky and fires, without the sun
fn sd_rest(p:vec3f)->vec3f{var c=F.uFlake*.3;for(var i=0;i<i32(F.uLA);i++){let d=p-L[i].p.xyz;let d2=dot(d,d);let rg=L[i].c.w;if(d2>rg*rg){continue;}c+=L[i].c.rgb*atten(d2+.12,rg)*shTap(i,p,.02)*.16;}return c*vec3f(.58,.36,.18);}
@vertex fn vPuff(@builtin(vertex_index) v:u32,@builtin(instance_index) i:u32)->SdP{let a=U[i*3u];let b=U[i*3u+1u];let c=U[i*3u+2u];let t=F.uTime-a.w;if(t<0.||t>c.x||c.x<=0.){return sd_none();}let u=t/c.x;let q=corner(v);let e=(1.-exp(-t*2.6))/2.6;let p=a.xyz+b.xyz*e+vec3f(F.uWd.x,0.,F.uWd.y)*(F.uWd.z*.22+F.uWd.w*gust(a.xz)*.35)*t*u+vec3f(0.,.10*t,0.);let r=b.w*(.35+1.35*sqrt(u));let P=F.uVPn*vec4f(p+(right()*q.x+upw()*q.y)*r,1.);if(P.w<.4){return sd_none();}
 return SdP(P,q,vec4f(c.z,r,u,P.w),vec4f(moonTap(p+vec3f(0.,.10,0.)),c.y*pow(1.-u,1.5)*smoothstep(0.,.06,u),0.,0.),sd_rest(p+vec3f(0.,.10,0.)));}
@fragment fn fPuff(o:SdP)->@location(0) vec4f{let d=length(o.u);if(d>=1.){discard;}let s=o.k.x*6.28+o.k.z*(o.k.x-.5)*2.;let w=vec2f(o.u.x*cos(s)-o.u.y*sin(s),o.u.x*sin(s)+o.u.y*cos(s));let c1=cloud3(vec3f(w*.23+o.k.x*3.,o.k.x*5.+o.k.z*.18));let c2=cloud3(vec3f(w*.61+o.k.x*7.,o.k.x*2.+o.k.z*.3));let n=c1.r*.6+c2.g*.4;
 let f=smoothstep(.15+.34*o.k.z,.72,n+(1.-d)*.55-.18)*smoothstep(1.,.35,d);/* thinner where it meets the ground, and behind whatever stands before it */let a=o.l.y*f*sat((behind(o.p)-o.k.w)/(o.k.y*.55+.02));if(a<.003){discard;}return vec4f(dustDazed(dustLit(o.u,vec2f(c1.g,c2.r),o.l.x)+o.c,o.p.xy)*(.85+.3*n)*a,a);}
@vertex fn vGrain(@builtin(vertex_index) v:u32,@builtin(instance_index) i:u32)->SdP{let a=D[i*2u];let b=D[i*2u+1u];let t=F.uTime-a.w;if(t<0.||t>1.6||b.w<=0.){return sd_none();}let e=(1.-exp(-t*1.6))/1.6;let p=a.xyz+b.xyz*e-vec3f(0.,4.1*t*t,0.);if(p.y<a.y-.03){return sd_none();}let ve=b.xyz*exp(-t*1.6)-vec3f(0.,8.2*t,0.);let q=corner(v);let k=streak(p,p-ve*.012,b.w,q);if(k.p.w<.3){return sd_none();}
 return SdP(k.p,q,vec4f(0.,0.,0.,k.p.w-.02),vec4f(0.,k.thin*.95,0.,0.),vec3f(.55,.315,.135)*F.uMoonCol/PI*(.10+.40*moonTap(p))+sd_rest(p));}
@fragment fn fGrain(o:SdP)->@location(0) vec4f{let a=o.l.y*sat((behind(o.p)-o.k.w)*14.+1.)*sat(1.15-dot(o.u,o.u));return vec4f(dustDazed(o.c,o.p.xy)*a,a);}
