//#use lamps
// Real ray tracing against the stone of the shrine, in a compute shader: a tree of boxes over a light copy of everything that stands still (bvh.js builds it at the start).
// Where a ray lands it asks the lamps for light, with their shadow maps, so that a mirror or a bounce shows the place as it is lit in this very moment.
struct Node{a:vec4f,b:vec4f}// a: min, left child or first triangle (bits) | b: max, count (bits; 0: a branch, its children lie side by side)
struct Tri{v:vec4f,e:vec4f,f:vec4f}// corner, colour (rgba8 bits, a: snow on it) | edge, - | edge, -
@bind var<storage,read> nodes:array<Node>;
@bind var<storage,read> tris:array<Tri>;
struct Hit{t:f32,i:i32}
fn boxHit(n:u32,o:vec3f,iv:vec3f,t:f32)->f32{let a=(nodes[n].a.xyz-o)*iv;let b=(nodes[n].b.xyz-o)*iv;let lo=min(a,b);let hi=max(a,b);let t0=max(max(lo.x,lo.y),max(lo.z,0.));let t1=min(min(hi.x,hi.y),min(hi.z,t));return select(1e9,t0,t1>=t0);}
fn trace(o:vec3f,d:vec3f,tmax:f32,any:bool)->Hit{let iv=1./select(d,vec3f(1e-7),abs(d)<vec3f(1e-7));var st:array<u32,28>;var sp=0;var h=Hit(tmax,-1);var n=0u;if(boxHit(0u,o,iv,tmax)>1e8){return h;}
 for(var g=0;g<420;g++){let c=bitcast<u32>(nodes[n].b.w);let l=bitcast<u32>(nodes[n].a.w);
  if(c==0u){var a=l;var b=l+1u;var ta=boxHit(a,o,iv,h.t);var tb=boxHit(b,o,iv,h.t);if(tb<ta){let x=ta;ta=tb;tb=x;a=l+1u;b=l;}if(ta<1e8){if(tb<1e8&&sp<28){st[sp]=b;sp++;}n=a;continue;}}
  else{for(var i=l;i<l+c;i++){let T=tris[i];let p=cross(d,T.f.xyz);let e=dot(T.e.xyz,p);if(abs(e)<1e-12){continue;}let k=1./e;let s=o-T.v.xyz;let u=k*dot(s,p);if(u<0.||u>1.){continue;}let q=cross(s,T.e.xyz);let v=k*dot(d,q);if(v<0.||u+v>1.){continue;}let t=k*dot(T.f.xyz,q);if(t>1e-4&&t<h.t){h=Hit(t,i32(i));if(any){return h;}}}}
  if(sp==0){break;}sp--;n=st[sp];}
 return h;}
// light that lies in the room (probes.wgsl fills it): for each point of a grid the bounced light by direction, and how far one sees from there
@bindU var pR:texture_3d<f32>;
@bindU var pG:texture_3d<f32>;
@bindU var pB:texture_3d<f32>;
@bindU var pD:texture_3d<f32>;
fn toward(c:vec4f,n:vec3f)->f32{let e=max(c.w,0.);if(e<1e-7){return 0.;}let q=c.xyz/e;let r=min(length(q),.95);if(r<1e-3){return e;}let h=sat(.5+.5*dot(q,n)/r);let a=(1.-r)/(1.+r);return e*(a+(1.-a)*(2.+2.*r)*pow(h,1.+2.*r));}/* light by direction from four numbers (Geomerics) */
// The points stand near stone only (probes.js): in the open, two metres over the ground, there is none, and a blade held up there would be black. What he is and holds (his mark, hero-rim.js) asks the uppermost ones below instead. g: cell and place in it
struct GridAt{b:vec3i,f:vec3f}
fn gridBelow(c:GridAt)->GridAt{var r=c;for(var j=0;j<14&&r.b.y>=0;j++){for(var k=0;k<8;k++){if(textureLoad(pD,r.b+vec3i(k&1,(k>>1)&1,k>>2),0).w>0.){return r;}}r.b.y-=1;r.f.y=1.;}return c;}
// irradiance over pi. The eight points around, those behind a wall left out
fn bounce(P:vec3f,N:vec3f,V:vec3f)->vec4f{return bounceAt(P,N,V,false);}
fn bounceAt(P:vec3f,N:vec3f,V:vec3f,his:bool)->vec4f{let w=P+(N*.35+V*.15)*F.uGridC;let g=(w-F.uGridO)/F.uGridC;let n=vec3i(F.uGridN.xyz);var b=clamp(vec3i(floor(g)),vec3i(0),n-2);var f=clamp(g-vec3f(b),vec3f(0.),vec3f(1.));if(his){let q=gridBelow(GridAt(b,f));b=q.b;f=q.f;}var c=vec4f(0.);var W=1e-5;
 for(var k=0;k<8;k++){let o=vec3i(k&1,(k>>1)&1,k>>2);let q=b+o;let D=textureLoad(pD,q,0);if(D.w<=0.){continue;}let t=mix(1.-f,f,vec3f(o));let at=F.uGridO+vec3f(q)*F.uGridC;let d=P+N*.05-at;let r=length(d);let u=d/max(r,1e-3);
  let far=D.w+dot(D.xyz,u);let see=1.-smoothstep(far*1.05+.10,far*1.3+.35,r);let fw=dot(-u,N);var k2=t.x*t.y*t.z*max(see*see,.0015)*(.15+.85*sat(fw*.5+.6));k2=max(k2,1e-6);c+=vec4f(toward(textureLoad(pR,q,0),N),toward(textureLoad(pG,q,0),N),toward(textureLoad(pB,q,0),N),1.)*k2;W+=k2;}
 return vec4f(c.rgb/W,sat(c.a*50.));}
// all lamps on a spot, one shadow tap each: no gloss, for bounces
fn lit(P:vec3f,N:vec3f)->vec3f{var e=vec3f(0.);for(var i=0;i<i32(F.uLN);i++){let D=L[i].p.xyz+L[i].m.xyz-P;let d2=dot(D,D);let r=L[i].c.w;if(d2>r*r){continue;}let nl=dot(N,D)/sqrt(d2);if(nl<=0.){continue;}let R=L[i].p.w;let E=L[i].c.rgb*atten(d2+R*R*4.,r)*nl;if(luma(E)<4e-4){continue;}e+=E*shTap(i,P+N*.05,.06);}
 let nl=dot(N,F.uMoonDir);if(nl>0.){let s=cloud(P);if(s>0.){e+=F.uMoonCol*nl*s*moonHue(P)*moonTap(P+N*.05);}}return (e+waxOn(P,N))/PI;}
struct Spot{c:vec3f,n:vec3f,al:vec3f}
fn spot(h:Hit,d:vec3f)->Spot{let T=tris[h.i];var n=normalize(cross(T.e.xyz,T.f.xyz));let c=unpack4x8unorm(bitcast<u32>(T.v.w));let sn=c.a*smoothstep(.35,.75,abs(n.y));if(dot(n,d)>0.){n=-n;}return Spot(vec3f(0.),n,mix(c.rgb*c.rgb,vec3f(.60,.625,.65),sn));}
// the light a surface sends back to where the ray came from
fn radiance(h:Hit,o:vec3f,d:vec3f)->vec3f{let s=spot(h,d);let P=o+d*h.t;return s.al*(lit(P,s.n)+bounce(P,s.n,-d).rgb);}
