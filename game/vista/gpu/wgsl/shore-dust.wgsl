//#use sundial-lit
// What feet and falling bodies throw up on the Lost Shore, in place of vPuff and vGrain of court-sand.wgsl, which they move like: dust and grains of its pale sand, exactly as bright as the ground they come from, and drops where there is water (a grain with 2 added to its size)
@bind var<storage,read> D:array<vec4f>;// thrown grains and drops: place, when | which way and how fast, how big
@bind var<storage,read> U:array<vec4f>;// puffs: place, when | which way, how big | how long, how thick, seed, -
const DUST=vec3f(.50,.385,.275);
struct Sho{@builtin(position) p:vec4f,@location(0) u:vec2f,@location(1) @interpolate(flat) k:vec4f,@location(2) @interpolate(flat) l:vec4f,@location(3) @interpolate(flat) c:vec3f}
fn sho_none()->Sho{return Sho(OFF,vec2f(0.),vec4f(0.),vec4f(0.),vec3f(0.));}
// sky, the sunlit beach all round and the fires, without the sun
fn sho_rest(p:vec3f)->vec3f{var c=F.uSkyZ*.20+F.uSunB.rgb*.12;for(var i=0;i<i32(F.uLA);i++){let d=p-L[i].p.xyz;let d2=dot(d,d);let rg=L[i].c.w;if(d2>rg*rg){continue;}c+=L[i].c.rgb*atten(d2+.12,rg)*shTap(i,p,.02)*.10;}return c;}
@vertex fn vPuff(@builtin(vertex_index) v:u32,@builtin(instance_index) i:u32)->Sho{let a=U[i*3u];let b=U[i*3u+1u];let c=U[i*3u+2u];let t=F.uTime-a.w;if(t<0.||t>c.x||c.x<=0.){return sho_none();}let u=t/c.x;let q=corner(v);let e=(1.-exp(-t*2.6))/2.6;let p=a.xyz+b.xyz*e+vec3f(F.uWd.x,0.,F.uWd.y)*(F.uWd.z*.22+F.uWd.w*gust(a.xz)*.35)*t*u+vec3f(0.,.10*t,0.);let r=b.w*(.35+1.35*sqrt(u));let P=F.uVPn*vec4f(p+(right()*q.x+upw()*q.y)*r,1.);if(P.w<.4){return sho_none();}
 return Sho(P,q,vec4f(c.z,r,u,P.w),vec4f(moonTap(p+vec3f(0.,.10,0.)),c.y*pow(1.-u,1.5)*smoothstep(0.,.06,u),0.,0.),sho_rest(p+vec3f(0.,.10,0.))*DUST);}
@fragment fn fPuff(o:Sho)->@location(0) vec4f{let d=length(o.u);if(d>=1.){discard;}let s=o.k.x*6.28+o.k.z*(o.k.x-.5)*2.;let w=vec2f(o.u.x*cos(s)-o.u.y*sin(s),o.u.x*sin(s)+o.u.y*cos(s));let c1=cloud3(vec3f(w*.23+o.k.x*3.,o.k.x*5.+o.k.z*.18));let c2=cloud3(vec3f(w*.61+o.k.x*7.,o.k.x*2.+o.k.z*.3));let n=c1.r*.6+c2.g*.4;
 let f=smoothstep(.15+.34*o.k.z,.72,n+(1.-d)*.55-.18)*smoothstep(1.,.35,d);let a=o.l.y*f*sat((behind(o.p)-o.k.w)/(o.k.y*.55+.02));if(a<.003){discard;}
 let N=normalize(right()*(o.u.x+(c1.g-.5)*1.3)+upw()*(o.u.y+(c2.r-.5)*1.3)-fwd()*sqrt(max(0.,1.-d*d)));let sun=F.uMoonCol/PI*(.13+.74*sat(dot(N,F.uMoonDir)*.62+.30))*mix(.25,1.,o.l.x);return vec4f(dustDazed(DUST*sun+o.c,o.p.xy)*(.85+.3*n)*a,a);}
@vertex fn vGrain(@builtin(vertex_index) v:u32,@builtin(instance_index) i:u32)->Sho{let a=D[i*2u];let b=D[i*2u+1u];let t=F.uTime-a.w;if(t<0.||t>1.6||b.w<=0.){return sho_none();}let e=(1.-exp(-t*1.6))/1.6;let p=a.xyz+b.xyz*e-vec3f(0.,4.1*t*t,0.);if(p.y<a.y-.03){return sho_none();}let ve=b.xyz*exp(-t*1.6)-vec3f(0.,8.2*t,0.);let q=corner(v);let drop=b.w>2.;let k=streak(p,p-ve*.012,select(b.w,b.w-2.,drop),q);if(k.p.w<.3){return sho_none();}
 /* a drop holds the sky and a spark of the sun; a grain is sand */let tap=moonTap(p);let c=select(DUST*F.uMoonCol/PI*(.10+.40*tap)+sho_rest(p)*DUST,F.uSkyH*.85+F.uMoonCol*(.012+.055*tap),drop);return Sho(k.p,q,vec4f(0.,0.,0.,k.p.w-.02),vec4f(0.,k.thin*select(.95,.72,drop),0.,0.),c);}
@fragment fn fGrain(o:Sho)->@location(0) vec4f{let a=o.l.y*sat((behind(o.p)-o.k.w)*14.+1.)*sat(1.15-dot(o.u,o.u));return vec4f(dustDazed(o.c,o.p.xy)*a,a);}
