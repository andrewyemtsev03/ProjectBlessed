//#use sprite
// The jerk that runs down the chain when it snaps straight: white at its front, links that glow and go dull again behind it, link by link
@bind var<storage,read> C:array<vec4f>;// 64 points of the chain from his hand to the hook, and how far along 0..1
@bind var<uniform> A:vec4f;// where the front is 0..1 and beyond, how hot what lies behind it still is, how many points, how strong
struct O{@builtin(position) p:vec4f,@location(0) u:vec4f,@location(1) @interpolate(flat) l:u32}
@vertex fn vs(@builtin(vertex_index) v:u32,@builtin(instance_index) L:u32)->O{var o:O;o.p=OFF;var T=array<vec2u,6>(vec2u(0u,0u),vec2u(1u,0u),vec2u(0u,1u),vec2u(1u,0u),vec2u(1u,1u),vec2u(0u,1u));let t=T[v%6u];let j=v/6u;let n=u32(A.z);if(j+1u>=n){return o;}let i=j+t.x;let P=C[i];let c=F.uVPn*vec4f(P.xyz,1.);let a=F.uVPn*vec4f(C[max(i,1u)-1u].xyz,1.);let b=F.uVPn*vec4f(C[min(i+1u,n-1u)].xyz,1.);if(c.w<.3||a.w<.3||b.w<.3){return o;}var d=(b.xy/b.w-a.xy/a.w)*F.uOut;let l=length(d);d=select(vec2f(1.,0.),d/max(l,1e-5),l>1e-3);
 let near=exp(-pow((P.w-A.x)/.085,2.));let r=select(.052+.075*near,.20+.42*near,L==0u);let px=max(r*F.uP[1].y*F.uOut.y*.5/c.w,1.2);let x=f32(t.y)*2.-1.;o.p=vec4f(c.xy+vec2f(-d.y,d.x)*x*px/F.uOut*2.*c.w,c.zw);o.u=vec4f(x,P.w,f32(i),c.w);o.l=L;return o;}
@fragment fn fs(o:O)->@location(0) vec4f{let soft=sat((behind(o.p)-o.u.w)*7.+1.);let u=o.u.y;let r=o.u.x*o.u.x;let f=(u-A.x)/.085;let front=exp(-f*f);let past=step(u,A.x)*A.y*mix(.35,1.,exp(-(A.x-u)*2.2));let link=.5+.5*cos(o.u.z*6.2832);
 if(o.l==0u){let n=noise(vec2f(u*1.9,o.u.x*.3+A.x*.7)).r;let g=(front*1.1+past*.26)*exp(-r*4.)*smoothstep(1.,.7,r)*mix(.55,1.3,n)*soft*A.w;return vec4f(mix(vec3f(4.2,.05,.01),vec3f(13.,1.6,.35),front*exp(-r*6.))*g,sat(g*mix(.5,1.2,sat((F.uMoonCol.r-3.5)/8.))));}
 let g=pow(sat(1.-r),1.2)*soft*A.w;let c=vec3f(40.,29.,22.)*front+mix(vec3f(6.,.12,.02),vec3f(17.,3.6,.8),past)*past*mix(.30,1.15,link);return vec4f(c*g,sat((front+past*.55)*g));}
