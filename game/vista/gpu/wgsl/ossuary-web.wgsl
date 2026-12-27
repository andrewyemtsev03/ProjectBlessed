//#use sprite
// Cobwebs: hung by hand, thick with dust. They breathe with the draught and are lit by whatever lamp is near
struct Web{M:mat4x4f,K:vec4f}// K: seed, -, -, -
@bind var<storage,read> J:array<Web>;
@bind var<storage,read> S:array<vec4f>;// place, u | which way it faces, v
@bind var tWeb:texture_2d<f32>;
struct O{@builtin(position) p:vec4f,@location(0) w:vec3f,@location(1) n:vec3f,@location(2) u:vec2f}
@vertex fn vs(@builtin(vertex_index) v:u32,@builtin(instance_index) i:u32)->O{let A=S[v*2u];let B=S[v*2u+1u];let M=J[i].M;var w=(M*vec4f(A.xyz,1.)).xyz;let n=normalize((M*vec4f(B.xyz,0.)).xyz);/* fast in the corners, loose in the middle */let u=vec2f(A.w,B.w);let e=16.*u.x*(1.-u.x)*u.y*(1.-u.y);let k=J[i].K.x;let g=.4+1.4*gust(w.xz);let t=F.uTime;w+=n*e*g*(.040*sin(t*.83+k*9.+w.y*2.1)+.018*sin(t*2.3+k*5.+w.x*4.));return O(F.uVP*vec4f(w,1.),w,n,u);}
@fragment fn fs(o:O)->@location(0) vec4f{let t=textureSample(tWeb,sRep,o.u);if(t.a<.01||linZ(textureLoad(tD,vec2i(o.p.xy),0))<1./o.p.w-.004){discard;}let V=normalize(F.uCam-o.w);let q=waxAt(o.w);var e=F.uWaxC.rgb*(q.w*.16+length(q.xyz)*(.22+.9*pow(sat(dot(-V,q.xyz/max(length(q.xyz),1e-4))),3.)));let s=cloud(o.w);var c=aglow(o.w,vec3f(0.,1.,0.))*2.+F.uSkyA*F.uAmbK;if(s>.004){c+=F.uMoonCol*s*moonTap(o.w)*.30;}
 for(var i=0;i<i32(F.uLN);i++){let D=L[i].p.xyz-o.w;let d2=dot(D,D);let r=L[i].c.w;if(d2>r*r){continue;}e+=L[i].c.rgb*atten(d2+.1,r)*shTap(i,o.w,.06)*(.10+.5*pow(sat(dot(-V,D/sqrt(d2))),4.));}return ok4(vec4f((e+c)*max(t.rgb,vec3f(.25))*.30*t.a,t.a*.42));}
