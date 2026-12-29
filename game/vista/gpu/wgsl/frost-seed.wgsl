//#use frost
// Where shards and icicles sit: found on the bodies as they are seen, while the ice climbs over them. Each empty place throws a few pixels and takes the first that is his. An icicle wants an edge with nothing under it
struct S{p:vec4f,n:vec4f,k:vec4f}// place, counted from where he stands; when it grew (0: empty) | which way it grows, how long | kind 0 icicle 1 shard 2 chip that shows only when it flies 3 at his feet, its own number, whose, how long after the rest it comes away
@bindU var tM:texture_2d<f32>;
@bind var tD:texture_depth_2d;
@bind var g1:texture_2d<f32>;
@bind var<storage,read_write> B:array<S>;
fn mine(px:vec2i,i:i32)->f32{if(any(px<vec2i(0))||any(vec2f(px)>=F.uRes)){return -1.;}let m=textureLoad(tM,px,0);if(m.x<.5||A.f[i32(m.x+.5)-1].d.z!=A.f[i].d.z){return -1.;}let z=linZ(textureLoad(tD,px,0));return select(-1.,z,abs(z-m.y)<.09);}
@compute @workgroup_size(64) fn main(@builtin(global_invocation_id) id:vec3u){let i=i32(id.x/EACH);let j=id.x%EACH;if(i>15||j<40u){return;}let f=A.f[i];if(f.d.w<.5||f.t.z>=0.||f.t.y<.02||f.t.y>1.6||B[id.x].p.w>0.){return;}
 let kind=select(select(2.,1.,j<150u),0.,j<96u);let sz=f.m.w;
 for(var k=0;k<14;k++){let h=h4(f32(id.x)*1.37+f32(k)*71.3+F.uFrame*13.7);let px=vec2i(mix(f.s.xy,f.s.zw,h.xy));let z=mine(px,i);if(z<0.){continue;}let P=worldAt((vec2f(px)+.5)/F.uRes,textureLoad(tD,px,0));let q=P-f.at.xyz;if(length(q.xz)>f.at.w+1.6||delay(i,P)+.03>f.t.y){continue;}
  var s=0.;var n=octD(textureLoad(g1,px,0).xy);
  if(kind==0.){if(q.y<.22){continue;}let m=F.uP[1].y*F.uRes.y*.5/z;let z1=mine(px+vec2i(0,i32(.030*m+1.)),i);let z2=mine(px+vec2i(0,i32(.085*m+2.)),i);if((z1>0.&&z1<z+.16)||(z2>0.&&z2<z+.16)){continue;}s=(.045+.20*h.w*h.w)*sz;s=min(s,q.y*.5);n=normalize(vec3f(-f.d.x*.10+(h.z-.5)*.10,-1.,-f.d.y*.10+(h.w-.5)*.10));}
  else if(kind==1.){/* they grow out of the side that was hit, bent away from the breath */if(h.z>.42+.5*dot(n.xz,f.d.xy)+.2*max(n.y,0.)){continue;}s=(.020+.060*h.w*h.w)*sz;n=normalize(n+(h.wzx-.5)*.9+vec3f(0.,.18,0.));}
  else{s=(.010+.024*h.w*h.w)*sqrt(sz);n=normalize(n+(h.xyz-.5)*.6);}
  B[id.x]=S(vec4f(q,max(A.k.x,.001)),vec4f(n,s),vec4f(kind,h.z,f32(i),.14*h.x));return;}}
