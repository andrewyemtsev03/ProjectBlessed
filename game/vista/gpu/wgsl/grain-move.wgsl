//#use toll
// Clouds of snow, snow grains, sparks, splinters and straw of the fight, moved here: weight, the drag of the air, the wind of the place, the ground they bounce on. Weights and drags are those of js/fight-fx.js.
// Kinds: 0 snow, 1 spark (cloud: soot), 2 bronze dust or splinters, 3 an ember that stays where it lies, 4 a straw
struct G{p:vec3f,l:f32,v:vec3f,T:f32,s:f32,a:f32,k:f32,q:f32}// place, life left, way, whole life, size, strength, kind, a random number
struct C{c:vec3f,u:f32}// its light; how much of its life is left, 0: gone
struct U{dt:f32,puff:f32,n:f32,on:f32}
@bind var<uniform> A:U;
@bind var<storage,read_write> S:array<G>;
@bind var<storage,read_write> K:array<C>;
@bindU var tGo:texture_2d<f32>;// how high one stands, from the walk meshes; -999 where nobody can
@bind var<uniform> R:array<vec4f,2>;// its rectangle: x, z, 1/width, 1/depth
fn ground(p:vec3f)->f32{let n=vec2f(textureDimensions(tGo));let u=(p.xz-R[0].xy)*R[0].zw;if(any(u<vec2f(0.))||any(u>=vec2f(1.))){return -999.;}let h=textureLoad(tGo,vec2i(u*n),0).r;/* beyond the path: rock that lies just under it */let r=roof(p);return select(select(-999.,r,r>-90.&&p.y>r-.35),h,h>-900.);}
fn lit(p:vec3f)->vec3f{var c=vec3f(.010,.014,.021);if(F.uMoonCol.y>0.){c+=F.uMoonCol*moonTap(p)*cloud(p)*.05;}for(var i=0;i<i32(F.uLA);i++){let d=p-L[i].p.xyz;let d2=dot(d,d);let rg=L[i].c.w;if(d2>rg*rg){continue;}c+=L[i].c.rgb*atten(d2+.10,rg)*.11*(.12+.88*shTap(i,p,.02));}c+=ringAir(p);return c*min(1.,1.3/max(c.r,max(c.g,c.b)));}
@compute @workgroup_size(64) fn main(@builtin(global_invocation_id) id:vec3u){let i=id.x;if(i>=u32(A.n)){return;}var g=S[i];if(g.l<=0.){K[i].u=0.;return;}g.l-=A.dt;if(g.l<=0.){S[i].l=0.;K[i].u=0.;return;}let puff=A.puff>.5;let kind=i32(g.k+.5);
 if(kind!=3&&A.dt>0.){let spark=!puff&&kind==1;var gr=5.2;var dr=1.9;if(puff){gr=select(.9,-.25,kind!=0);dr=2.3;}else if(kind==1){gr=9.8;dr=.8;}else if(kind==4){gr=3.4;dr=2.6;}let f=exp(-dr*A.dt);var w=.6;if(!spark){w=(F.uWd.z+F.uWd.w*gust(g.p.xz))*select(.55,.42,puff);}let W=F.uWd.xy*w;
  // curls in the air behind the front: snow does not fly in straight lines
  if(!spark){let q=g.p*1.6+vec3f(0.,F.uTime*.9,g.q*3.);let e=vec3f(sin(q.y*1.7+q.z*1.3+g.q*6.),sin(q.x*1.5+q.z*1.1)*.5,cos(q.x*1.2+q.y*1.6+g.q*4.));g.v+=e*A.dt*select(2.2,1.4,puff);}
  g.v.x=W.x+(g.v.x-W.x)*f;g.v.z=W.y+(g.v.z-W.y)*f;g.v.y=g.v.y*f-gr*A.dt;g.p+=g.v*A.dt;let y0=ground(g.p)+select(.012,.05,puff);if(y0>-900.&&g.p.y<y0){g.p.y=y0;if(puff){g.v.y*=-.1;}else if(spark){g.v=vec3f(g.v.x*.6,g.v.y*-.38,g.v.z*.6);g.l-=.05;}else{g.v=vec3f(g.v.x*.4,0.,g.v.z*.4);g.l-=A.dt*3.;}}}
 S[i]=g;K[i]=C(lit(g.p),max(g.l,0.)/g.T);}
