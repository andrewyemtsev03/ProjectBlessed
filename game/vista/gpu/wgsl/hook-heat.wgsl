//#use sprite
// The links of the Widow's chain while it is swung: next to the iron they glow yellow, then red, and towards his fist they are iron again. Laid link by link on the chain that is really there
@bind var<storage,read> C:array<vec4f>;// 64 points of the chain from his hand to the hook, and how far along 0..1
@bind var<uniform> A:vec4f;// now, how hot (over 1: the whole length of it), how many points, how long it is in metres
struct O{@builtin(position) p:vec4f,@location(0) u:vec4f,@location(1) @interpolate(flat) l:u32}
fn day()->f32{return sat((F.uMoonCol.r-3.5)/8.);}
@vertex fn vs(@builtin(vertex_index) v:u32,@builtin(instance_index) L:u32)->O{var o:O;o.p=OFF;var T=array<vec2u,6>(vec2u(0u,0u),vec2u(1u,0u),vec2u(0u,1u),vec2u(1u,0u),vec2u(1u,1u),vec2u(0u,1u));let t=T[v%6u];let j=v/6u;let n=u32(A.z);if(j+1u>=n){return o;}let i=j+t.x;let P=C[i];let c=F.uVPn*vec4f(P.xyz,1.);let a=F.uVPn*vec4f(C[max(i,1u)-1u].xyz,1.);let b=F.uVPn*vec4f(C[min(i+1u,n-1u)].xyz,1.);if(c.w<.3||a.w<.3||b.w<.3){return o;}var d=(b.xy/b.w-a.xy/a.w)*F.uOut;let l=length(d);d=select(vec2f(1.,0.),d/max(l,1e-5),l>1e-3);
 let r=select(.050+.022*day(),.16+.10*P.w,L==0u);let px=max(r*F.uP[1].y*F.uOut.y*.5/c.w,1.2);let x=f32(t.y)*2.-1.;o.p=vec4f(c.xy+vec2f(-d.y,d.x)*x*px/F.uOut*2.*c.w,c.zw);o.u=vec4f(x,P.w,P.w*A.w,c.w);o.l=L;return o;}
@fragment fn fs(o:O)->@location(0) vec4f{let soft=sat((behind(o.p)-o.u.w)*7.+1.);let u=o.u.y;let r=o.u.x*o.u.x;let n=noise(vec2f(o.u.z*.13,A.x*.12)).g;
 /* hot at the iron, and it does not end in a line */var h=pow(sat((u-.20+(n-.5)*.35)/.80),1.45)*min(A.y,1.);/* he hangs on it (over 1): all of it burns, up to his fists */let s=sat(A.y-1.);h=max(h*(1.-.55*s*day()),s*mix(.66+.34*u,.30+.12*u,day())*mix(.75,1.2,n));if(h<.004){discard;}
 if(o.l==0u){let g=h*h*exp(-r*4.)*(1.-r)*soft*mix(.7,1.3,n);return vec4f(vec3f(3.4,.10,.015)*g,sat(g*.35*day()));}
 /* a link lies flat, the next stands on edge: bright, narrow, bright */let link=abs(cos(o.u.z/.088*3.14159*.5));let w=mix(.30,1.,link);let body=smoothstep(w,w*.35,abs(o.u.x));let seam=smoothstep(.0,.35,link);
 let c=mix(mix(vec3f(1.6,.02,.004),vec3f(10.,1.35,.12),smoothstep(.05,.45,h)),mix(vec3f(26.,13.,4.6),vec3f(13.,3.1,.28),day()),smoothstep(.45,1.,h));let g=body*mix(mix(.35,1.,seam),1.,.7*s*day())*sat(h*2.2+s*.5)*soft;return vec4f(c*g*(1.+.25*day()*(1.-3.*s)),sat(g*mix(.55,1.5,day())));}
