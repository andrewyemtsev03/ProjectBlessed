//#use sprite
// The Scythecrow's blades as the eye keeps them: what turns this fast is no longer a blade and no veil either, but a few hair-thin bright threads, one for every spot of the edge that catches a light, longest at the point. The triangles are worked out in js/scythecrow.js (sweep_), only their places are used here.
//  arcs    threads of steel. Where on their way round they flash is the light's doing, not theirs: brushed metal shines where it runs across the line between lamp and eye
//  floor   snow whipped off the stone where the blades pass, in streaks along the turn, lit by whatever burns near
//  sparks  as they are
@bind var<storage,read> S:array<f32>;// place, colour
@bind var<storage,read> I:array<u32>;
@bind var<uniform> M:array<vec4f,2>;// the stake; how far he has turned | first corner of the arcs, first corner of the sparks
struct O{@builtin(position) p:vec4f,@location(0) c:vec3f,@location(1) w:vec3f,@location(2) t:vec4f}// t: 0 floor 1 arc 2 spark, age 0..1, radius of the point, which blade
fn at(i:u32)->vec3f{return vec3f(S[i*6u],S[i*6u+1u],S[i*6u+2u]);}
fn fires(p:vec3f)->vec3f{var c=vec3f(.012,.017,.026);if(F.uMoonCol.y>0.){c+=F.uMoonCol*moonTap(p)*cloud(p)*.05;}for(var i=0;i<i32(F.uLA);i++){let d=p-L[i].p.xyz;let d2=dot(d,d);let rg=L[i].c.w;if(d2>rg*rg){continue;}c+=L[i].c.rgb*atten(d2+.10,rg)*.10*(.15+.85*shTap(i,p,.02));}return c*min(1.,1./max(c.r,max(c.g,c.b)));}
@vertex fn vs(@builtin(vertex_index) n:u32)->O{let v=I[n];let w=at(v);var c=vec3f(S[v*6u+3u],S[v*6u+4u],S[v*6u+5u]);var t=vec4f(0.);let a=u32(M[1].x);
 if(v>=u32(M[1].y)){t.x=2.;}else if(v>=a){let k=v-a;let j=k%5u;t=vec4f(1.,f32((k/5u)%27u)/26.,length(at(v-j+4u).xz-M[0].xz)-.02,f32(k/135u));c=vec3f(S[(v-j+3u)*6u+5u]/.34);}else{c=c.b*fires(w+vec3f(0.,.1,0.));}
 return O(F.uVPn*vec4f(w,1.),c,w,t);}
// what a thread of polished steel that runs along T throws to the eye
fn flash(p:vec3f,T:vec3f)->vec3f{let V=normalize(F.uCam-p);var c=vec3f(.020,.030,.046);
 for(var i=0;i<i32(F.uLA);i++){let d=L[i].p.xyz-p;let d2=dot(d,d);let rg=L[i].c.w;if(d2>rg*rg){continue;}let H=normalize(d/sqrt(d2)+V);let q=dot(T,H);c+=L[i].c.rgb*atten(d2+.20,rg)*(.045+.60*pow(1.-q*q,30.))*(.10+.90*shTap(i,p,.02));}
 if(F.uMoonCol.y>0.){let q=dot(T,normalize(F.uMoonDir+V));c+=F.uMoonCol*moonTap(p)*cloud(p)*(.03+.9*pow(1.-q*q,34.));}return c;}
const N=7;
// how far from the point (metres), how wide, how bright, how long it lasts
const TH=array<vec4f,7>(vec4f(.006,.017,1.,1.),vec4f(.058,.007,.50,.66),vec4f(.120,.006,.70,.50),vec4f(.215,.007,.36,.58),vec4f(.330,.006,.55,.40),vec4f(.500,.006,.28,.46),vec4f(.690,.006,.34,.30));
@fragment fn fs(o:O)->@location(0) vec4f{let d=o.w.xz-M[0].xz;let r=length(d);let px=fwidth(r)*.62;let a=smoothstep(-.22,-.08,behind(o.p)-1./o.p.w);if(a<=0.){discard;}
 if(o.t.x>1.5){return vec4f(o.c*a,0.);}let an=atan2(d.x,d.y);
 if(o.t.x<.5){let w=(an-M[0].w*.55-F.uTime*.35-r*.55)/6.2831853;let n=noise(vec2f(w*2.,r*1.7+.2)).r*.6+noise(vec2f(w*3.+.3,r*4.1)).g*.4;return vec4f(o.c*a*4.6*pow(sat((n-.44)*2.6),1.6),0.);}
 let x=o.t.z-r;let f=o.t.y;var s=0.;for(var i=0;i<N;i++){let q=TH[i];let w=max(q.y,px);let e=(x-q.x-.02*o.t.w*f32(i&1))/w;if(abs(e)>2.5){continue;}/* thin at both ends, and nicked: no two spots of the edge are ground alike */let g=sat(1.-f/q.w);s+=q.z*exp(-e*e)*min(1.,q.y/w*1.6)*g*g*smoothstep(0.,.05,f+.02)*(.45+1.1*noise(vec2f(f*.8+f32(i)*.37,q.x*3.+o.t.w*.5+.1)).r);}
 /* the blade itself, smeared over the last moment: only right behind it */s+=.085*pow(sat(1.-f*7.5),1.6)*smoothstep(-.005,.02,x)*smoothstep(.62,.30,x)*(.4+1.2*noise(vec2f(x*6.+.3,f*.6)).b);
 if(s<.002){discard;}let T=vec3f(d.y,0.,-d.x)/max(r,1e-3);let c=flash(o.w,T);let m=max(c.r,max(c.g,c.b));return vec4f(c*s*a*o.c.r*13./(1.+m*.8),0.);}
