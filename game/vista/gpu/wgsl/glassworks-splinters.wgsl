//#use sprite
//#use glassworks-kilns
// A vessel bursts: every splinter flies its own way, hits the brick, springs up once more and stays where it comes to rest. All of it is reckoned from the clock and a few throws of the dice (gpu/glassworks-splinters.js)
struct Burst{p:vec4f,/* the foot of the vessel, when it broke */c:vec4f,/* colour of the glass, how wide the vessel was */v:vec4f}/* where the blow drove it x,z, how hard, how high it was */
@bind var<storage,read> B:array<Burst>;
const EACH=56u;
struct O{@builtin(position) p:vec4f,@location(0) w:vec3f,@location(1) @interpolate(flat) n:vec3f,@location(2) u:vec2f,@location(3) @interpolate(flat) c:vec3f}
@vertex fn vs(@builtin(vertex_index) v:u32,@builtin(instance_index) i:u32)->O{let b=B[i/EACH];let k=f32(i%EACH);let t=F.uTime-b.p.w;var o=O(OFF,vec3f(0.),vec3f(0.,1.,0.),vec2f(0.),vec3f(0.));if(b.c.w<=0.||t<0.){return o;}
 let s=b.p.w*.37+f32(i/EACH)*5.1;let h1=hash22(vec2f(k*1.31,s));let h2=hash22(vec2f(k*2.17+9.,s+3.));let h3=vec3f(hash22(vec2f(k*.73+31.,s+7.)),hash2(vec2f(k*3.7,s+1.)));let a=h1.x*6.2831853;let R=b.c.w;let big=h2.x*h2.x*h2.x;/* few big ones, many small */let size=mix(.035,.20,big)*clamp(R*2.2,.55,1.3);
 let p0=b.p.xyz+vec3f(cos(a)*R*.75,b.v.w*(.08+.80*h1.y),sin(a)*R*.75);let out=(.5+2.9*h2.y*h2.y)*(1.15-.5*big);let v0=vec3f(cos(a)*out+b.v.x*b.v.z*(.4+1.3*h3.x),.3+3.4*h3.y*h3.y,sin(a)*out+b.v.y*b.v.z*(.4+1.3*h3.x));
 let G=9.8;let lie=.008+.012*h1.x;let t1=(v0.y+sqrt(v0.y*v0.y+2.*G*max(p0.y-lie,0.)))/G;let vy=(G*t1-v0.y)*.24*(.5+h1.y);let t2=2.*vy/G;let a1=min(t,t1);let a2=clamp(t-t1,0.,t2);/* and it slides a little on the wet brick */let a3=(1.-exp(-max(t-t1-t2,0.)*7.))*.10;
 var p=p0+v0*a1;p.y-=.5*G*a1*a1;p=vec3f(p.x,max(p.y,lie),p.z)+vec3f(v0.x,0.,v0.z)*.36*(a2+a3);p.y+=vy*a2-.5*G*a2*a2;/* no wall lets it through */p=vec3f(clamp(p.x,-12.9,12.9),p.y,max(p.z,-15.));
 let rest=smoothstep(t1,t1+t2+.02,t);let sp=(4.+13.*h3.x)*(a1+a2*.6);let ax=normalize(vec3f(h1.x-.5,h2.y-.5,h3.y-.5)+.01);let q0=normalize(cross(ax,vec3f(.31,.77,.55)));let q1=cross(ax,q0);let N=normalize(mix(q0*cos(sp)+q1*sin(sp),normalize(vec3f((h2.x-.5)*.55,1.,(h3.x-.5)*.55)),rest));
 let e=basis(N);let r=h3.y*6.28;let X=e.t*cos(r)+e.b*sin(r);let Y=cross(N,X);/* no two have the same outline */let l=v%6u;let q=select(select(vec2f(.62,.10+.3*h1.y),mix(vec2f(-.14-.3*h2.y,.46),vec2f(.52,.30),.8*step(.42,h3.z)),l==5u),select(vec2f(-.52,-.20),vec2f(.12+.3*h2.y,-.42),l==1u),l==0u||l==1u||l==3u);
 let w=p+(X*q.x*(1.+1.1*h1.x)+Y*q.y)*size;o.p=F.uVP*vec4f(w,1.);o.w=w;o.n=N;o.u=q;o.c=b.c.rgb*mix(.45,1.05,h3.z);return o;}
@fragment fn fs(o:O)->@location(0) vec4f{if(linZ(textureLoad(tD,vec2i(o.p.xy),0))<1./o.p.w-.012){discard;}
 let V=normalize(F.uCam-o.w);var N=normalize(o.n);if(dot(N,V)<0.){N=-N;}let nv=max(dot(N,V),.03);let fr=.05+.95*pow(1.-nv,5.);let R=reflect(-V,N);let T=o.c;var c=vec3f(0.);
 for(var k=0;k<3;k++){let D=L[k].p.xyz-o.w;let d2=dot(D,D);let l=D/sqrt(d2);let E=L[k].c.rgb/(1.+d2*.05);c+=L[k].c.rgb*mouthSeen(k,o.w,R,.10,.16)*(fr*.7+.03);/* the fire shines through it from behind, and along the break */c+=vec3f(luma(E))*mix(vec3f(1.,.42,.08),T*vec3f(1.1,1.5,.9),.72)*(.004+.050*pow(sat(dot(-V,l)*.5+.5),6.)+.007*abs(dot(N,l)))*(.55+.9*sat(.5+o.u.x+o.u.y*.6));}
 c+=F.uMoonCol*(T*T*.16*(.5+sat(.5+o.u.x))+vec3f(1.)*(fr*.14+2.6*pow(sat(dot(N,normalize(F.uMoonDir+V))),60.)));for(var i=3;i<i32(F.uLN);i++){let D=L[i].p.xyz-o.w;let d2=dot(D,D);let r=L[i].c.w;if(d2>r*r){continue;}let l=D/sqrt(d2);c+=L[i].c.rgb*atten(d2+.06,r)*(.02*T*T+.38*pow(sat(dot(N,normalize(l+V))),90.));}
 return ok4(vec4f(min(c,vec3f(10.)),.30+.4*fr));}
