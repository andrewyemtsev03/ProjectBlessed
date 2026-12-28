// Pictures packed small on the card itself (press.js): BC7, sixteen points in sixteen bytes instead of sixty-four. Every block of 4 x 4 is tried in the ways the format knows and keeps the one that comes closest:
//  6  one line through all four numbers, sixteen steps on it: most of what is painted    1  two parts, a line of eight steps each: where two colours meet in a block
//  4, 5  one number by itself, the other three on a line: slopes (normal maps), and the red, green, blue of rough and hollow, which have nothing to do with each other; also what is cut out
// How good it is, picture by picture: node tools/vista/gpu/press.mjs
struct P{size:vec2u,row:u32,first:u32,top:u32,a:u32,full:vec2u}// of this size of the picture: points, blocks to a row in the buffer, where it begins there; the row of blocks this slice begins with; and the points of the packed one, when the sides did not divide by four
@group(0) @binding(0) var src:texture_2d<f32>;
@group(0) @binding(1) var<storage,read_write> packed:array<vec4u>;
@group(0) @binding(2) var<uniform> A:P;
@group(0) @binding(3) var sm:sampler;
override SRGB:bool=false;// the card gives the colours of a painted picture out as light: back to the numbers of the file
override PARTS:u32=2u;// how many of the 64 ways to part a block are tried to the end
// which points belong to the second part, and which of them has the short number. Read from the decoder of the card
const PART=array<u32,64>(52428u,34952u,61166u,60616u,51328u,65260u,65224u,60544u,51200u,65516u,65152u,59392u,65512u,65280u,65520u,61440u,63248u,142u,28928u,2254u,140u,29456u,12544u,36046u,2188u,12560u,26214u,13932u,6120u,4080u,29070u,14748u,43690u,61680u,23130u,13260u,15420u,21930u,38550u,42330u,29646u,5064u,12876u,15324u,27030u,49980u,39270u,1632u,626u,1252u,20032u,10016u,51510u,37740u,14790u,25500u,37686u,40134u,33150u,59160u,52464u,4044u,30532u,60962u);
const SHORT=array<u32,64>(15u,15u,15u,15u,15u,15u,15u,15u,15u,15u,15u,15u,15u,15u,15u,15u,15u,2u,8u,2u,2u,8u,8u,15u,2u,8u,2u,2u,8u,8u,2u,2u,15u,15u,6u,8u,2u,8u,15u,15u,2u,8u,2u,2u,2u,15u,15u,6u,6u,2u,6u,8u,15u,15u,2u,2u,15u,15u,15u,15u,15u,2u,2u,15u);
const W2=array<f32,4>(0.,21.,43.,64.);const W3=array<f32,8>(0.,9.,18.,27.,37.,46.,55.,64.);const W4=array<f32,16>(0.,4.,9.,13.,17.,21.,26.,30.,34.,38.,43.,47.,51.,55.,60.,64.);
var<private> X:array<vec4f,16>;// the block, 0..255
var<private> Y:array<vec4f,16>;// the same, one number changed places with the fourth
var<private> K:vec4f;// which numbers count just now
fn along(n:u32,i:u32)->f32{if(n==4u){return W2[i];}if(n==8u){return W3[i];}return W4[i];}
fn blend(a:vec4f,b:vec4f,w:f32)->vec4f{return floor((a*(64.-w)+b*w+32.)/64.);}
// sixteen steps, four bits each
fn nib(t:vec2u,i:u32)->u32{return (t[i>>3u]>>((i&7u)*4u))&15u;}
// everything a try leaves behind: what it costs, its steps, and the sums a better line is made from
struct T{e:f32,t:vec2u}
fn attempt(mask:u32,a:vec4f,b:vec4f,n:u32)->T{let d=(b-a)*K;let l=dot(d,d);let m=f32(n-1u);var r=T(0.,vec2u(0u));for(var i=0u;i<16u;i++){if(((mask>>i)&1u)==0u){continue;}let x=Y[i];var k=0u;if(l>0.){k=u32(round(sat(dot((x-a)*K,d)/l)*m));}let q=(x-blend(a,b,along(n,k)))*K;r.e+=dot(q,q);r.t[i>>3u]|=k<<((i&7u)*4u);}return r;}
fn sat(x:f32)->f32{return clamp(x,0.,1.);}
struct E{a:vec4f,b:vec4f}
// the line that suits these steps best
fn refit(mask:u32,t:vec2u,n:u32,o:E)->E{var aa=0.;var ab=0.;var bb=0.;var x=vec4f(0.);var y=vec4f(0.);for(var i=0u;i<16u;i++){if(((mask>>i)&1u)==0u){continue;}let w=along(n,nib(t,i))/64.;let v=1.-w;aa+=v*v;ab+=v*w;bb+=w*w;x+=v*Y[i];y+=w*Y[i];}let d=aa*bb-ab*ab;if(d<1e-4){return o;}return E(clamp((x*bb-y*ab)/d,vec4f(0.),vec4f(255.)),clamp((y*aa-x*ab)/d,vec4f(0.),vec4f(255.)));}
// a line through a heap of points: the way it is longest, and what lies beside it
struct L{m:vec4f,v:vec4f,rest:f32}
fn longest(C:mat4x4f,turns:u32)->vec4f{var v=C[0];var g=C[0].x;if(C[1].y>g){v=C[1];g=C[1].y;}if(C[2].z>g){v=C[2];g=C[2].z;}if(C[3].w>g){v=C[3];}for(var k=0u;k<turns;k++){let s=max(max(abs(v.x),abs(v.y)),max(abs(v.z),abs(v.w)));if(s<1e-5){return vec4f(0.);}v=C*(v/s);}let l=length(v);return select(vec4f(0.),v/max(l,1e-20),l>1e-5);}
fn line(mask:u32)->E{var m=vec4f(0.);var n=0.;for(var i=0u;i<16u;i++){if(((mask>>i)&1u)!=0u){m+=Y[i]*K;n+=1.;}}m/=max(n,1.);var C=mat4x4f(vec4f(0.),vec4f(0.),vec4f(0.),vec4f(0.));for(var i=0u;i<16u;i++){if(((mask>>i)&1u)!=0u){let d=Y[i]*K-m;C[0]+=d*d.x;C[1]+=d*d.y;C[2]+=d*d.z;C[3]+=d*d.w;}}
 let v=longest(C,8u);var lo=0.;var hi=0.;for(var i=0u;i<16u;i++){if(((mask>>i)&1u)!=0u){let t=dot(Y[i]*K-m,v);lo=min(lo,t);hi=max(hi,t);}}return E(clamp(m+v*lo,vec4f(0.),vec4f(255.)),clamp(m+v*hi,vec4f(0.),vec4f(255.)));}
// ends as the format can say them: bits, and with or without a last bit they share. q: the number written, v: the number meant
fn wide(q:vec4f,bits:f32)->vec4f{let s=exp2(8.-bits);return q*s+floor(q/exp2(2.*bits-8.));}
fn nearest(x:vec4f,bits:f32)->vec4f{let top=exp2(bits)-1.;let q=clamp(round(x*top/255.),vec4f(0.),vec4f(top));/* the numbers do not lie quite evenly */let e=abs(wide(q,bits)-x);let u=min(q+1.,vec4f(top));let d=max(q-1.,vec4f(0.));let eu=abs(wide(u,bits)-x);let ed=abs(wide(d,bits)-x);return select(select(q,d,ed<e),u,eu<min(e,ed));}
struct Fit{qa:vec4f,qb:vec4f,e:f32,t:vec2u}
// bits without a last one (modes 4 and 5)
fn fit(bits:f32,n:u32,rounds:u32)->Fit{var o=Fit(vec4f(0.),vec4f(0.),1e30,vec2u(0u));var l=line(0xffffu);for(var r=0u;r<rounds;r++){var a=nearest(l.a,bits);var b=nearest(l.b,bits);if(bits>7.5){a=round(l.a);b=round(l.b);}let t=attempt(0xffffu,select(wide(a,bits),a,bits>7.5),select(wide(b,bits),b,bits>7.5),n);if(t.e>=o.e){break;}o=Fit(a,b,t.e,t.t);if(t.e<1.){break;}l=refit(0xffffu,t.t,n,l);}return o;}
var<private> O:array<u32,5>;var<private> at:u32;
fn put(v:u32,n:u32){let w=at>>5u;let s=at&31u;O[w]|=v<<s;if(s+n>32u){O[w+1u]|=v>>(32u-s);}at+=n;}
fn begin(){O=array<u32,5>(0u,0u,0u,0u,0u);at=0u;}
fn steps(t:vec2u,bits:u32,flip:bool,skip:u32){let top=(1u<<bits)-1u;for(var i=0u;i<16u;i++){let k=nib(t,i);put(select(k,top-k,flip),select(bits,bits-1u,i==0u||i==skip));}}
fn pair(a:f32,b:f32,flip:bool,bits:u32){put(u32(select(a,b,flip)),bits);put(u32(select(b,a,flip)),bits);}
fn beside(a:f32,b:f32,c:f32)->f32{let d=(a-b)*.5;return (a+b)*.5-sqrt(d*d+c*c);}
fn swap(x:vec4f,r:u32)->vec4f{if(r==1u){return x.wyzx;}if(r==2u){return x.xwzy;}if(r==3u){return x.xywz;}return x;}
@compute @workgroup_size(8,8) fn main(@builtin(global_invocation_id) at:vec3u){let id=at+vec3u(0u,A.top,0u);let blocks=(A.full+3u)/4u;let even=all(A.full==A.size);if(any(id.xy>=blocks)){return;}var thin=0.;
 for(var i=0u;i<16u;i++){let u=min(id.xy*4u+vec2u(i&3u,i>>2u),A.full-1u);var c=vec4f(0.);if(even){c=textureLoad(src,u,0);}else{c=textureSampleLevel(src,sm,(vec2f(u)+.5)/vec2f(A.full),0.);}if(SRGB){c=vec4f(select(c.rgb*12.92,1.055*pow(max(c.rgb,vec3f(1e-9)),vec3f(1./2.4))-.055,c.rgb>vec3f(.0031308)),c.a);}X[i]=round(c*255.);thin+=(255.-X[i].w)*(255.-X[i].w);}
 // 6
 Y=X;K=vec4f(1.);var best=1e30;{var l=line(0xffffu);var qa=vec4f(0.);var qb=vec4f(0.);var p=vec2f(0.);var t=vec2u(0u);for(var r=0u;r<3u;r++){let was=best;for(var c=0u;c<4u;c++){let u=vec2f(f32(c&1u),f32(c>>1u));let a=clamp(round((l.a-u.x)*.5),vec4f(0.),vec4f(127.));let b=clamp(round((l.b-u.y)*.5),vec4f(0.),vec4f(127.));let s=attempt(0xffffu,a*2.+u.x,b*2.+u.y,16u);if(s.e<best){best=s.e;qa=a;qb=b;p=u;t=s.t;}}if(best>=was||best<4.){break;}l=refit(0xffffu,t,16u,l);}
  let f=nib(t,0u)>7u;begin();put(64u,7u);pair(qa.x,qb.x,f,7u);pair(qa.y,qb.y,f,7u);pair(qa.z,qb.z,f,7u);pair(qa.w,qb.w,f,7u);put(u32(select(p.x,p.y,f)),1u);put(u32(select(p.y,p.x,f)),1u);steps(t,4u,f,0u);}
 var D:array<vec3f,16>;var m=vec3f(0.);for(var i=0u;i<16u;i++){m+=X[i].xyz;}m/=16.;var xx=vec3f(0.);var xy=vec3f(0.);for(var i=0u;i<16u;i++){let d=X[i].xyz-m;D[i]=d;xx+=d*d;xy+=d.xyz*d.yzx;}
 // 5 and 4: r says which number goes by itself. Without transparency the one is tried without which the other two lie best on a line
 if(best>60.){var r0=0u;var r1=4u;if(thin==0.){let pair=vec3f(beside(xx.y,xx.z,xy.y),beside(xx.x,xx.z,xy.z),beside(xx.x,xx.y,xy.x));r0=select(select(3u,2u,pair.y<=pair.z),1u,pair.x<=min(pair.y,pair.z));r1=r0+1u;}for(var r=r0;r<r1;r++){for(var i=0u;i<16u;i++){Y[i]=swap(X[i],r);}K=vec4f(1.,1.,1.,0.);let c4=fit(5.,8u,3u);let c2=fit(7.,4u,3u);let d2=fit(5.,4u,3u);K=vec4f(0.,0.,0.,1.);let a2=fit(8.,4u,3u);let b2=fit(6.,4u,3u);let b4=fit(6.,8u,3u);
   if(c2.e+a2.e<best){best=c2.e+a2.e;let f=nib(c2.t,0u)>1u;let g=nib(a2.t,0u)>1u;begin();put(32u,6u);put(r,2u);pair(c2.qa.x,c2.qb.x,f,7u);pair(c2.qa.y,c2.qb.y,f,7u);pair(c2.qa.z,c2.qb.z,f,7u);pair(a2.qa.w,a2.qb.w,g,8u);steps(c2.t,2u,f,0u);steps(a2.t,2u,g,0u);}
   if(d2.e+b4.e<best){best=d2.e+b4.e;let f=nib(d2.t,0u)>1u;let g=nib(b4.t,0u)>3u;begin();put(16u,5u);put(r,2u);put(0u,1u);pair(d2.qa.x,d2.qb.x,f,5u);pair(d2.qa.y,d2.qb.y,f,5u);pair(d2.qa.z,d2.qb.z,f,5u);pair(b4.qa.w,b4.qb.w,g,6u);steps(d2.t,2u,f,0u);steps(b4.t,3u,g,0u);}
   if(c4.e+b2.e<best){best=c4.e+b2.e;let f=nib(c4.t,0u)>3u;let g=nib(b2.t,0u)>1u;begin();put(16u,5u);put(r,2u);put(1u,1u);pair(c4.qa.x,c4.qb.x,f,5u);pair(c4.qa.y,c4.qb.y,f,5u);pair(c4.qa.z,c4.qb.z,f,5u);pair(b2.qa.w,b2.qb.w,g,6u);steps(b2.t,2u,g,0u);steps(c4.t,3u,f,0u);}}}
 // 1: first what every way of parting it would leave beside its two lines, then the most hopeful ones in full
 if(best-thin>60.&&PARTS>0u){Y=X;K=vec4f(1.,1.,1.,0.);var all=array<f32,10>();
  var cost=array<f32,4>(1e30,1e30,1e30,1e30);var who=array<u32,4>(0u,0u,0u,0u);for(var q=0u;q<64u;q++){var s=vec3f(0.);var sx=vec3f(0.);var sy=vec3f(0.);var n=0.;let mask=PART[q];for(var i=0u;i<16u;i++){if(((mask>>i)&1u)!=0u){let d=D[i];s+=d;sx+=d*d;sy+=d.xyz*d.yzx;n+=1.;}}let e=left(sx-s*s/n,sy-s.xyz*s.yzx/n)+left(xx-sx-s*s/(16.-n),xy-sy-s.xyz*s.yzx/(16.-n));
   var c=e;var w=q;for(var k=0u;k<PARTS;k++){if(c<cost[k]){let a=cost[k];let b=who[k];cost[k]=c;who[k]=w;c=a;w=b;}}}
  for(var k=0u;k<PARTS;k++){if(cost[k]+thin>=best){continue;}let mask=PART[who[k]];var F:array<Fit,2>;var sp=vec2f(0.);var sum=thin;
   for(var g=0u;g<2u;g++){let M=select(mask,~mask&0xffffu,g==0u);var l=line(M);var o=Fit(vec4f(0.),vec4f(0.),1e30,vec2u(0u));for(var r=0u;r<3u;r++){let was=o.e;for(var u=0u;u<2u;u++){let pb=f32(u);let a=clamp(round((l.a*127./255.-pb)*.5),vec4f(0.),vec4f(63.));let b=clamp(round((l.b*127./255.-pb)*.5),vec4f(0.),vec4f(63.));let s=attempt(M,wide(a*2.+pb,7.),wide(b*2.+pb,7.),8u);if(s.e<o.e){o=Fit(a,b,s.e,s.t);sp[g]=pb;}}if(o.e>=was){break;}l=refit(M,o.t,8u,l);}F[g]=o;sum+=o.e;}
   if(sum<best){best=sum;let far=SHORT[who[k]];let f=nib(F[0].t,0u)>3u;let g=nib(F[1].t,far)>3u;begin();put(2u,2u);put(who[k],6u);for(var c=0u;c<3u;c++){pair(F[0].qa[c],F[0].qb[c],f,6u);pair(F[1].qa[c],F[1].qb[c],g,6u);}put(u32(sp.x),1u);put(u32(sp.y),1u);for(var i=0u;i<16u;i++){let two=((mask>>i)&1u)!=0u;var v=select(nib(F[0].t,i),nib(F[1].t,i),two);if(select(f,g,two)){v=7u-v;}put(v,select(3u,2u,i==0u||i==far));}}}}
 packed[A.first+id.y*A.row+id.x]=vec4u(O[0],O[1],O[2],O[3]);}
// what lies beside the longest line through a heap: its spread less the spread along the line. c: xx yy zz, d: xy yz zx
fn left(c:vec3f,d:vec3f)->f32{let C=mat3x3f(vec3f(c.x,d.x,d.z),vec3f(d.x,c.y,d.y),vec3f(d.z,d.y,c.z));var v=C[0];if(c.y>c.x&&c.y>=c.z){v=C[1];}else if(c.z>c.x){v=C[2];}for(var k=0u;k<3u;k++){let s=max(abs(v.x),max(abs(v.y),abs(v.z)));if(s<1e-4){return max(c.x+c.y+c.z,0.);}v=C*(v/s);}let l=dot(v,v);if(l<1e-12){return max(c.x+c.y+c.z,0.);}return max(c.x+c.y+c.z-dot(v,C*v)/l,0.);}
