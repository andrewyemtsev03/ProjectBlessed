//#use frost
// The icicles that hang from him (frost-icicle.wgsl found where): slim drops of real ice with a shape of their own, drawn into the same surfaces as everything solid, so that light and shadow are the place's
struct I{p:vec4f,a:vec4f,b:vec4f}
@bind var<storage,read> C:array<I>;
struct O{@builtin(position) p:vec4f,@location(0) n:vec3f,@location(1) m:vec4f,@location(2) k:vec2f}
struct G{@location(0) a:vec4f,@location(1) b:vec4f,@location(2) c:vec4f,@location(3) d:vec4f,@location(4) e:vec4f}
const RING=6u;const ROWS=4u;
@vertex fn vs(@builtin(vertex_index) v:u32,@builtin(instance_index) n:u32)->O{var o:O;o.p=vec4f(2.,2.,2.,1.);let c=C[n];if(c.a.w<=0.){return o;}
 let q=v/6u;let j=v%6u;let row=q/RING;let s=q%RING;let u=s+select(0u,1u,j==1u||j==2u||j==4u);let w=row+select(0u,1u,j==2u||j==4u||j==5u);let t=f32(w)/f32(ROWS);let a=(f32(u%RING)+f32(n%7u))*6.2831853/f32(RING);let e=vec3f(cos(a),0.,sin(a));
 let P0=mix(c.a.xyz,c.b.xyz,t);let far=dot(vec4f(F.uVPn[0].w,F.uVPn[1].w,F.uVPn[2].w,F.uVPn[3].w),vec4f(P0,1.));let pix=far/(F.uP[1].y*F.uRes.y*.5);
 /* thick where it hangs, drawn out, a little knotted */let r=c.a.w*(pow(1.-t,1.25)*(1.+.22*sin(t*17.+f32(n)))+.06);let P=P0+e*max(r,pix*1.25*(1.-t*.7));o.p=F.uVP*vec4f(P,1.);o.n=normalize(e+vec3f(0.,-.18,0.));let A1=F.uVPn*vec4f(P,1.);let B1=F.uPVPn*vec4f(P,1.);o.m=vec4f((A1.xy/A1.w-B1.xy/B1.w)*vec2f(.5,-.5),0.,0.);o.k=vec2f(t,h4(f32(n)).x);return o;}
@fragment fn fs(o:O)->G{let e=octE(normalize(o.n));/* hoar at the root, clear below */let w=smoothstep(.45,.0,o.k.x);let al=pale(mix(vec3f(.07,.20,.72),vec3f(.24,.45,1.),w));return G(vec4f(sqrt(al),0.),vec4f(e,.35,2.9),vec4f(o.m.xy,1.,0.),vec4f(0.),vec4f(e*.5+.5,.10,.95*(1.-w*.6)));}
