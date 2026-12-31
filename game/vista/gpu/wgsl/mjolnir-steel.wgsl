//#use sprite
// The hammer while the shutter is open: the same hammer, corner for corner, once for each of the places it was at in that time, each a little of it (js/unique/mjolnir-fx.js: blurs). So it is seen to spin, as dark steel that takes the lanterns' light, and not as a ribbon.
//  An instance with no body to it (b.x 0) is the gleam that goes over the iron as it lies there
struct T{x:vec4f,y:vec4f,z:vec4f,b:vec4f}// where it was, three rows | how much of it is seen, what is in it (0 to 3), gleam: how strong, where it is just now
@bind var<storage,read> S:array<vec4f>;// a corner: place, 1 = the forks in the iron | which way it looks
@bind var<storage,read> I:array<T>;
struct O{@builtin(position) p:vec4f,@location(0) c:vec4f,@location(1) w:f32,@location(2) q:vec3f}
@vertex fn vs(@builtin(vertex_index) v:u32,@builtin(instance_index) i:u32)->O{let t=I[i];let q=S[v*2u];let x=vec4f(q.xyz,1.);let p=vec3f(dot(t.x,x),dot(t.y,x),dot(t.z,x));let m=S[v*2u+1u].xyz;let N0=vec3f(dot(t.x.xyz,m),dot(t.y.xyz,m),dot(t.z.xyz,m));let N=N0/max(length(N0),1e-4);let V=normalize(F.uCam-p);let nv=dot(N,V);
 let A=F.uVPn*vec4f(p,1.);var o=O(A,vec4f(0.),A.w,q.xyz);
 if(t.b.x<=0.){/* one hard light that wanders over him who lies still: only where an edge or a face throws it into the eye */let a=t.b.w*6.2832;let L0=normalize(vec3f(sin(a),.75,cos(a)));let k=pow(sat(dot(N,normalize(L0+V))),26.);o.c=vec4f(vec3f(.72,.88,1.12)*(k*t.b.z+pow(1.-sat(nv),3.)*.05),0.);return o;}
 let f0=vec3f(.50,.52,.55);let al=vec3f(.125,.125,.130);let rim=pow(1.-sat(nv),2.5);var c=al*vec3f(.06,.066,.078)+vec3f(.036,.040,.048)*rim;
 if(F.uMoonCol.y>0.){let s=moonTap(p)*cloud(p);let H=normalize(F.uMoonDir+V);let nl=sat(dot(N,F.uMoonDir));let mc=F.uMoonCol*moonHue(p);c+=mix(vec3f(luma(mc)),mc,.45)*s*nl*(al*.45/PI+f0*D_GGX(sat(dot(N,H)),.24)*.16);}
 for(var j=0;j<i32(F.uLA);j++){let d=L[j].p.xyz-p;let d2=dot(d,d);let rg=L[j].c.w;if(d2>rg*rg){continue;}let l=d/sqrt(d2+1e-4);let nl=dot(N,l);if(nl<=0.){continue;}let s=shTap(j,p,.03);if(s<=0.){continue;}c+=L[j].c.rgb*atten(d2+.05,rg)*s*nl*(al/PI+f0*D_GGX(sat(dot(N,normalize(l+V))),.30)*.25);}
 /* polished by the air: more of the light than the iron has that hangs in his hand */c=clamp(c*2.0,vec3f(0.),vec3f(5.));if(q.w>.5){c+=vec3f(.34,.72,2.5)*t.b.y;}
 o.c=vec4f(c*t.b.x,t.b.x);return o;}
@fragment fn fs(o:O,@builtin(front_facing) front:bool)->@location(0) vec4f{if(!front){discard;}let z=behind(o.p);if(z<o.w-.05){discard;}/* hammered and worn: dark in its hollows, bare where it has struck */let n=noise(o.q.xy*5.3+o.q.z*3.1).r*.6+noise(o.q.zy*13.7+o.q.x*7.).b*.4;let worn=smoothstep(.13,.19,abs(o.q.x));return vec4f(o.c.rgb*(.62+.72*smoothstep(.2,.8,n))*mix(.82,1.45,worn),o.c.a);}
// the same light only, laid on the iron: here the thing itself stands in the depth, and just its own face is wanted
@fragment fn fGleam(o:O,@builtin(front_facing) front:bool)->@location(0) vec4f{if(!front){discard;}let z=behind(o.p);if(abs(z-o.w)>.06){discard;}let n=noise(o.q.xy*6.1+o.q.z*3.7).r*.55+noise(o.q.zy*15.+o.q.x*9.).b*.45;return o.c*(.10+1.5*smoothstep(.32,.74,n));}
