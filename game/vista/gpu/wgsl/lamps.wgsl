//#use common
// Lamps and the moon, and what stands in their way.
fn atten(d2:f32,range:f32)->f32{let x=d2/(range*range);let w=sat(1.-x*x);return w*w/(d2+.02);}
// where a direction from a lamp lands in its six square maps: place in the atlas, layer; m: distance along the axis of the face
struct Tile{uv:vec2f,layer:i32,m:f32}
fn tileOf(i:i32,d:vec3f)->Tile{let a=abs(d);var m:f32;var u:vec2f;var f:u32;
 if(a.x>=a.y&&a.x>=a.z){m=a.x;u=d.zy;f=select(1u,0u,d.x>0.);}else if(a.y>=a.z){m=a.y;u=d.xz;f=select(3u,2u,d.y>0.);}else{m=a.z;u=d.xy;f=select(5u,4u,d.z>0.);}
 let s=L[i].s;let t=s.z+f;let k=(1u<<s.y)-1u;let e=.75/L[i].n.z;let c=vec2f(f32(t&k),f32((t>>s.y)&k));return Tile((c+clamp(u/m*.5+.5,vec2f(e),vec2f(1.-e)))/f32(k+1u),i32(s.x+(t>>(2u*s.y))),m);}
fn depthOf(i:i32,m:f32)->f32{let n=L[i].n.x;let f=L[i].n.y;return f/(f-n)-f*n/((f-n)*max(m,n));}
fn metres(i:i32,d:f32)->f32{let n=L[i].n.x;let f=L[i].n.y;return f*n/(f-d*(f-n));}
// one smooth tap. bias in metres
fn shTap(i:i32,p:vec3f,bias:f32)->f32{if(L[i].s.w==0u){return 1.;}let t=tileOf(i,p-L[i].p.xyz);return textureSampleCompareLevel(tShadow,sCmp,t.uv,t.layer,depthOf(i,t.m-bias));}
fn moonTap(p:vec3f)->f32{let q=F.uMoonVP*vec4f(p,1.);let s=vec3f(q.x*.5+.5,.5-q.y*.5,q.z);if(any(s<vec3f(0.))||any(s>vec3f(1.))){return 1.;}return textureSampleCompareLevel(tMoon,sCmp,s.xy,s.z-.05/F.uMoonK.z);}
// clouds pass before the moon, and the storm swallows it over the path: 1 in the clear, less elsewhere. The same for ground, fog and flakes
fn seg(p:vec2f,s:vec4f)->f32{let b=s.zw-s.xy;let c=p-s.xy;return length(c-b*sat(dot(c,b)/max(dot(b,b),1e-4)));}
fn cloud(p:vec3f)->f32{let q=(p.xz-F.uMoonDir.xz/max(F.uMoonDir.y,.2)*p.y)*F.uCl.z+F.uCl.xy;let n=noise(q).r*.72+noise(q*2.6+.3).g*.28;var d=1.;
 if(F.uMoonF.y>0.){d=min(min(seg(p.xz,F.uMoonA0),seg(p.xz,F.uMoonA1)),seg(p.xz,F.uMoonA2));d=max(smoothstep(F.uMoonF.x,F.uMoonF.y,d),smoothstep(F.uMoonF.z,F.uMoonF.w,-p.y));d=mix(F.uPathMoon.x,1.,d);}return d*(1.-F.uCl.w*(1.-smoothstep(.34,.56,n)));}
fn roof(p:vec3f)->f32{let q=F.uRoofVP*vec4f(p,1.);if(any(abs(q.xy)>vec2f(1.))){return -99.;}return textureLoad(tRoof,vec2i(vec2f(q.x*.5+.5,.5-q.y*.5)*vec2f(textureDimensions(tRoof))),0).r;}
// what the sky sends from a direction: a storm at night, a little less dark up where the moon stands behind it
fn sky(d:vec3f)->vec3f{let up=sat(d.y);return mix(F.uSkyH,F.uSkyZ,sqrt(up))*smoothstep(-.35,.10,d.y)*(1.+F.uHour.x*pow(sat(dot(d,F.uMoonDir)*.5+.5),6.));}
