//#use toll
// What small glowing and flying things share
@bind var tD:texture_depth_2d;
fn corner(v:u32)->vec2f{return vec2f(select(-1.,1.,v==1u||v==2u||v==4u),select(-1.,1.,v==2u||v==4u||v==5u));}
fn behind(p:vec4f)->f32{return linZ(textureLoad(tD,vec2i(p.xy/F.uOut*F.uRes),0));}
const OFF=vec4f(2.,2.,2.,1.);
fn right()->vec3f{return vec3f(F.uV[0].x,F.uV[1].x,F.uV[2].x);}
fn upw()->vec3f{return vec3f(F.uV[0].y,F.uV[1].y,F.uV[2].y);}
fn fwd()->vec3f{return -vec3f(F.uV[0].z,F.uV[1].z,F.uV[2].z);}
fn W3(k:f32)->vec3f{return vec3f(F.uWd.x,0.,F.uWd.y)*k;}
// the light on a flake: every fire that lights the air, with its shadow, stronger when the flake hangs between you and the flame
fn glow(p:vec3f,f:f32)->vec3f{var c=F.uFlake;let v=normalize(F.uCam-p);if(F.uMoonCol.y>0.){let k=dot(-F.uMoonDir,v)*.5+.5;c+=F.uMoonCol*moonHue(p)*moonTap(p)*cloud(p)*(.035+f*(.05*k+.30*k*k*k*k));}
 for(var i=0;i<i32(F.uLA);i++){let d=p-L[i].p.xyz;let d2=dot(d,d);let rg=L[i].c.w;if(d2>rg*rg){continue;}let s=shTap(i,p,.02);if(s<=0.){continue;}let k=sat(dot(d/sqrt(d2),v));c+=L[i].c.rgb*atten(d2+.12,rg)*s*(.05+f*(.22*k*k+1.1*pow(k,14.)));}c+=waxIn(p)*.04;if(F.uFx.y>0.||F.uRayA.w>0.){c+=ringAir(p)*.55;}return c*min(1.,.85/max(c.r,max(c.g,c.b)));}
struct Streak{p:vec4f,thin:f32}
// a thing that moved from b to a while the shutter was open
fn streak(a:vec3f,b:vec3f,w:f32,q:vec2f)->Streak{let A=F.uVPn*vec4f(a,1.);let B=F.uVPn*vec4f(b,1.);if(A.w<.15||B.w<.15){return Streak(OFF,0.);}let pa=A.xy/A.w*F.uOut*.5;let pb=B.xy/B.w*F.uOut*.5;var d=pb-pa;let l=length(d);d=select(vec2f(0.,1.),d/max(l,1e-6),l>1e-3);let px=w*F.uP[1].y*F.uOut.y*.5/A.w;let r=max(px,.75);var o=mix(A,B,q.y*.5+.5);o=vec4f(o.xy+(vec2f(-d.y,d.x)*q.x*r+d*q.y*r)/F.uOut*2.*o.w,o.zw);return Streak(o,min(px/r,1.));}
