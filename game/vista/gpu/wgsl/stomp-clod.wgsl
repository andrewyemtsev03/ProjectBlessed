//#use common
// Clods and stones that the stomp throws up (js/relic-stomp.js, clods): each flies, strikes, hops once and lies on whatever slab it came down on, until the ground closes and takes it. Everything is worked out from its sixteen numbers and the time; no two have the same shape.
struct C{p:vec4f,v:vec4f,t:vec4f,r:vec4f}
@bind var<storage,read> I:array<C>;
@bind var<uniform> A:array<vec4f,5>;
@bindU var tM:texture_2d<f32>;
@bind var tL:texture_2d<f32>;@bind var tLn:texture_2d<f32>;
struct O{@builtin(position) p:vec4f,@location(0) w:vec3f,@location(1) q:vec3f,@location(2) a:vec4f,@location(3) b:vec4f,@location(4) @interpolate(flat) k:vec4f,@location(5) c:vec3f}
fn row(id:i32,o:i32,p:vec3f)->vec3f{let q=vec4f(p,1.);return vec3f(dot(textureLoad(tM,vec2i(o,id),0),q),dot(textureLoad(tM,vec2i(o+1,id),0),q),dot(textureLoad(tM,vec2i(o+2,id),0),q));}
fn place(c:C,T:f32,o:i32)->vec3f{let s=T-c.p.w;let g=9.81;let u=min(s,c.t.x);let p1=c.p.xyz+c.v.xyz*u-vec3f(0.,.5*g*u*u,0.);if(s<c.t.x){return p1;}let k=(g*c.t.x-c.v.y)*select(select(.30,.24,c.v.w>=.035),.12,c.v.w>=.125);let roll=select(.42,.26,c.v.w>=.125);let e=min(s,c.t.y)-c.t.x;let p2=p1+vec3f(c.v.x*roll*e,k*e-.5*g*e*e,c.v.z*roll*e);if(s<c.t.y){return p2;}
 let lie=row(i32(c.t.z+.5)&255,o,c.r.xyz);var p=mix(p2,lie,smoothstep(0.,.14,s-c.t.y));p.y-=c.v.w*2.2*smoothstep(c.r.w,c.r.w+1.5,T);return p;}
fn spun(v:vec3f,ax:vec3f,a:f32)->vec3f{let c=cos(a);let s=sin(a);return v*c+cross(ax,v)*s+ax*dot(ax,v)*(1.-c);}
fn angle(c:C,T:f32)->f32{let s=max(T-c.p.w,0.);let w=(5.+13.*fract(c.t.w*7.7))*mix(1.,.42,sat(c.v.w*5.));return c.t.w*40.+w*min(s,c.t.x)+w*.45*(clamp(s,c.t.x,c.t.y+.05)-c.t.x);}
@vertex fn vs(@builtin(vertex_index) vi:u32,@builtin(instance_index) i:u32,@location(0) d:vec3f)->O{var o:O;let c=I[i];let T=A[0].w;if(T<=c.p.w||T>c.r.w+1.5){o.p=vec4f(0.,0.,2.,1.);return o;}let h=fract(c.t.w*vec3f(1.,17.31,61.7));
 /* flat sides and corners, not a ball: cut by a few planes */var q=d;for(var k=0;k<5;k++){let f=fract(h*vec3f(3.7,5.1,7.9)*f32(k+1)+vec3f(.13,.57,.31)*f32(k))*2.-1.;let n=normalize(f+vec3f(1e-3));let e=dot(q,n)-(.52+.25*fract(h.x*31.*f32(k+1)));if(e>0.){q-=n*e;}}q*=(1.+.55*(cloud3(d*.83+h*7.).r-.5)+.45*(cloud3(d*2.1+h*3.).g-.5))*(.78+.42*h.yzx);
 let ax=normalize(h-.5+vec3f(.01));let p=place(c,T,0)+spun(q,ax,angle(c,T))*c.v.w;let Tb=T-A[2].z;let b=place(c,max(Tb,c.p.w),3)+spun(q,ax,angle(c,Tb))*c.v.w;o.p=F.uVP*vec4f(p,1.);o.a=F.uVPn*vec4f(p,1.);o.b=F.uPVPn*vec4f(b,1.);o.w=p;o.q=q*c.v.w*1.6+h*3.;o.k=vec4f(h,c.v.w);o.c=spun(normalize(d),ax,angle(c,T));return o;}
struct G{@location(0) a:vec4f,@location(1) b:vec4f,@location(2) c:vec4f,@location(3) d:vec4f,@location(4) e:vec4f}
@fragment fn fs(o:O)->G{let e1=dpdx(o.w);let e2=dpdy(o.w);let V=normalize(F.uCam-o.w);var n=normalize(cross(e2,e1));if(dot(n,V)<0.){n=-n;}n=normalize(mix(n,normalize(o.c),.30));/* laid on from the side it looks to, so that nothing is drawn out long */let q1=abs(cross(dpdx(o.q),dpdy(o.q)));let uv=select(select(o.q.xy,o.q.xz,q1.y>q1.z),o.q.yz,q1.x>max(q1.y,q1.z));let L=textureSampleBias(tL,sRep,uv,-.5);let Ln=textureSampleBias(tLn,sRep,uv,-.5);
 let l1=dpdx(uv);let l2=dpdy(uv);let r1=cross(e2,n);let r2=cross(n,e1);let Tn=r1*l1.x+r2*l2.x;let B=r1*l1.y+r2*l2.y;let iv=inverseSqrt(max(max(dot(Tn,Tn),dot(B,B)),1e-20));let t=(Ln.xy*2.-1.)*1.3;var N=normalize(n+(Tn*t.x+B*t.y)*iv);if(dot(N,V)<.03){N=normalize(N+V*(.03-dot(N,V)));}
 var al=L.rgb*L.rgb*A[3].rgb*mix(1.5,2.5,o.k.y)*mix(.55,1.3,Ln.z);if(o.k.z>.90){al=mix(vec3f(.060,.058,.057),vec3f(.105,.096,.085),o.k.x)*(.5+Ln.z);}let e=octE(N);
 return G(vec4f(sqrt(al),0.),vec4f(e,.93,0.),vec4f((o.a.xy/o.a.w-o.b.xy/o.b.w)*vec2f(.5,-.5),mix(.45,1.,sat(.5+.6*n.y)),0.),vec4f(al*(F.uSkyH*.22+vec3f(.26,.13,.07))*A[3].w,0.),vec4f(e*.5+.5,.2,0.));}
