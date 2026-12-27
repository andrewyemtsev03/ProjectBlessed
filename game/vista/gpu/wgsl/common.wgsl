// What every pass knows. The struct Frame is written by gfx.js from the list in frame.js.
struct Lamp{p:vec4f,c:vec4f,m:vec4f,b:vec4f,s:vec4u,n:vec4f}
// p: place, radius of the source | c: colour times power just now, range | m: sway of the flame, how much of it the air shows | b: what a mirror shows: half width, half height, brightness, 1 = a big flame
// s: shadow tiles: first layer, log2 of the tiles in a row, first tile, 1 = casts shadows | n: near and far plane of its maps, pixels of a tile, 1 = lights the air
@group(0)@binding(0) var<uniform> F:Frame;
@group(0)@binding(1) var<uniform> L:array<Lamp,35>;// 32 lamps, two that only cast shadows (toll.wgsl), and one for a lamp whose bearer must not stand in its light (lady.wgsl)
@group(0)@binding(2) var tNoise:texture_2d<f32>;
@group(0)@binding(3) var tN3:texture_3d<f32>;
@group(0)@binding(4) var tBlue:texture_2d<f32>;
@group(0)@binding(5) var sRep:sampler;
@group(0)@binding(6) var sCla:sampler;
@group(0)@binding(7) var sCmp:sampler_comparison;
@group(0)@binding(8) var tShadow:texture_depth_2d_array;
@group(0)@binding(9) var tMoon:texture_depth_2d;
@group(0)@binding(10) var tRoof:texture_2d<f32>;
@group(0)@binding(11) var tWax:texture_3d<f32>;// the light of all small candles in a room, by direction (crypt.js), else nothing
@group(0)@binding(12) var tStain:texture_2d<f32>;// what a coloured window lets through, else nothing
const PI=3.14159265;
fn sat(x:f32)->f32{return clamp(x,0.,1.);}
fn luma(c:vec3f)->f32{return dot(c,vec3f(.2126,.7152,.0722));}
fn m3(m:mat4x4f)->mat3x3f{return mat3x3f(m[0].xyz,m[1].xyz,m[2].xyz);}
fn hash1(n:f32)->f32{return fract(sin(n)*43758.5453);}
fn hash2(p:vec2f)->f32{var q=fract(p.xyx*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
fn hash22(p:vec2f)->vec2f{var q=fract(p.xyx*vec3f(.1031,.1030,.0973));q+=dot(q,q.yzx+33.33);return fract((q.xx+q.yz)*q.zy);}
fn noise(u:vec2f)->vec4f{return textureSampleLevel(tNoise,sRep,u,0.);}
fn cloud3(u:vec3f)->vec2f{return textureSampleLevel(tN3,sRep,u,0.).rg;}
// 0 calm .. 1 the middle of a gust, at a spot on the ground. Fronts roll along with the wind
fn gustAt(p:vec2f,o:f32)->f32{let w=F.uWd.xy;return smoothstep(.40,.80,noise(vec2f((dot(p,w)-o)*.0125,dot(p,vec2f(-w.y,w.x))*.0085+o*.0011)).r);}
fn gust(p:vec2f)->f32{return gustAt(p,F.uWo.y);}
// animated blue noise, k picks an independent sequence
fn blue(p:vec2i,k:i32)->f32{let b=textureLoad(tBlue,(p+vec2i(k*23,k*37))&vec2i(63),0).r;return fract(b+(F.uFrame+f32(k)*7.)*.61803399+.5/256.);}
fn blue2(p:vec2i,k:i32)->vec2f{return vec2f(blue(p,k),blue(p,k+5));}
fn octE(m:vec3f)->vec2f{let n=m/(abs(m.x)+abs(m.y)+abs(m.z));return select((1.-abs(n.yx))*select(vec2f(-1.),vec2f(1.),n.xy>=vec2f(0.)),n.xy,n.z>=0.);}
fn octD(e:vec2f)->vec3f{var n=vec3f(e,1.-abs(e.x)-abs(e.y));let t=max(-n.z,0.);n.x+=select(t,-t,n.x>=0.);n.y+=select(t,-t,n.y>=0.);return normalize(n);}
struct Basis{t:vec3f,b:vec3f}
fn basis(n:vec3f)->Basis{let s=select(-1.,1.,n.z>=0.);let a=-1./(s+n.z);let c=n.x*n.y*a;return Basis(vec3f(1.+s*n.x*n.x*a,s*c,-s*n.x),vec3f(c,s+n.y*n.y*a,-n.y));}
fn linZ(d:f32)->f32{return F.uNear*F.uFar/(F.uFar-d*(F.uFar-F.uNear));}
fn ndc(uv:vec2f)->vec2f{return vec2f(uv.x*2.-1.,1.-uv.y*2.);}
fn uvOf(c:vec4f)->vec2f{return vec2f(c.x/c.w*.5+.5,.5-c.y/c.w*.5);}
fn worldAt(uv:vec2f,d:f32)->vec3f{let p=F.uIVP*vec4f(ndc(uv),d,1.);return p.xyz/p.w;}
fn viewAt(uv:vec2f,d:f32)->vec3f{let p=F.uIP*vec4f(ndc(uv),d,1.);return p.xyz/p.w;}
// the same from a distance along the view axis
fn viewZ(uv:vec2f,z:f32)->vec3f{let n=ndc(uv);return vec3f((n.x+F.uP[2].x)/F.uP[0].x*z,(n.y+F.uP[2].y)/F.uP[1].y*z,-z);}
fn disk(i:i32,n:i32,r:f32)->vec2f{let a=f32(i)*2.39996323+r*2.*PI;return vec2f(cos(a),sin(a))*sqrt((f32(i)+.5)/f32(n));}
fn ok4(c:vec4f)->vec4f{return select(vec4f(0.,0.,0.,1.),c,all(c==c)&&all(abs(c)<vec4f(6e4)));}
// split sum without a lookup table (Karis)
fn envBRDF(r:f32,nv:f32)->vec2f{let q=r*vec4f(-1.,-.0275,-.572,.022)+vec4f(1.,.0425,1.04,-.04);let a=min(q.x*q.x,exp2(-9.28*nv))*q.x+q.y;return vec2f(-1.04,1.04)*a+q.zw;}
fn D_GGX(nh:f32,a:f32)->f32{let a2=a*a;let d=(nh*a2-nh)*nh+1.;return a2/(PI*d*d+1e-7);}
fn V_Smith(nv:f32,nl:f32,a:f32)->f32{let a2=a*a;return .5/(nl*sqrt(nv*nv*(1.-a2)+a2)+nv*sqrt(nl*nl*(1.-a2)+a2)+1e-5);}
fn F_Sch(f0:vec3f,vh:f32)->vec3f{let f=pow(1.-vh,5.);return f0+(1.-f0)*f;}
