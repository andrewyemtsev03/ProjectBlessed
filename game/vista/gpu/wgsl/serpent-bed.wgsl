// Where the serpent lies: the soil she has pushed up against her sides, and the straw she has crushed into it. Laid along the same row of cross-sections as her body (serpent.wgsl), but it belongs to the field: its lumps stand still in the world while she draws over them.
// Where she rises from the ground it sinks back into it.
struct Now{k:vec4u,a:vec4f}// k: corners, 1 = just put here, cross-sections, rows for which the ground was asked | a: metres between two cross-sections, how far she has slid over the ground, her length, metres between two rows of the ground
struct Cut{P:vec4f,low:f32}
@bind var<uniform> A:Now;
@bind var<storage,read> rest:array<vec4f>;// two for every corner. soil: along her, side, how far out in radii, how high | 0, her girth here, -, - . straw: along her, side, how far out, how high its middle stands | 1, along itself -.5...5 times its length, across itself, its turn
@bind var<storage,read> spine:array<vec4f>;
@bind var<storage,read> land:array<vec4f>;// for every row and side: how high the ground lies .62, .95, 1.30 and 1.72 radii out
@bind var<storage,read_write> oP:array<f32>;
@bind var<storage,read_write> oN:array<f32>;
@bind var<storage,read_write> oW:array<f32>;
fn cut(s:f32)->Cut{let at=clamp(s/A.a.x,0.,f32(A.k.z)-1.001);let r=u32(at)*3u;let f=at-floor(at);return Cut(mix(spine[r],spine[r+3u],f),mix(spine[r+2u].w,spine[r+5u].w,f));}
fn sat01(x:f32)->f32{return clamp(x,0.,1.);}
fn h2(p:vec2f)->f32{let q=fract(p*vec2f(.1031,.1030));let d=dot(q,q.yx+33.33);return fract((q.x+q.y+2.*d)*(q.x*q.y+d));}
fn n2(p:vec2f)->f32{let i=floor(p);let f=p-i;let u=f*f*(3.-2.*f);return mix(mix(h2(i),h2(i+vec2f(1.,0.)),u.x),mix(h2(i+vec2f(0.,1.)),h2(i+1.),u.x),u.y);}
struct Spot{p:vec3f,on:f32,t:vec2f,r:vec2f}
// a place beside her: s along her, out in radii (its sign is the side), h the height it would have
fn spot(s:f32,out:f32,h:f32,girth:f32)->Spot{let C=cut(s);let e=cut(s-.3);let f=cut(s+.3);let t=normalize(f.P.xz-e.P.xz+vec2f(1e-5,0.));let r=vec2f(-t.y,t.x);let R=girth*C.P.w;let o=abs(out);let q=C.P.xz+r*out*R;
 let at=clamp(s/A.a.w,0.,f32(A.k.w)-1.001);let i=u32(at);let j=select(0u,1u,out>0.);let g=mix(land[i*2u+j],land[i*2u+2u+j],at-floor(at));let y=mix(mix(mix(g.x,g.y,sat01((o-.62)/.33)),g.z,sat01((o-.95)/.35)),g.w,sat01((o-1.30)/.42))+.012;
 /* nor under her heads: they only rest on it */let on=(1.-smoothstep(1.02,1.38,(C.P.y-C.low)/R))*smoothstep(2.6,3.9,s)*smoothstep(2.6,3.9,A.a.z-s);let big=n2(q*.75+7.);let mid=n2(q*2.7);let fine=n2(q*8.3);
 let lump=(.30+1.35*big*big+.55*(mid-.5))+(fine-.5)*.45;return Spot(vec3f(q.x,y+(h*lump+(mid-.5)*.05*smoothstep(.0,.05,h))*on-(1.-on)*.9,q.y),on,t,r);}
@compute @workgroup_size(64) fn main(@builtin(global_invocation_id) id:vec3u){let i=id.x;if(i>=A.k.x){return;}let q=i*3u;let a=rest[i*2u];let b=rest[i*2u+1u];var p:vec3f;var m=vec3f(0.,1.,0.);var new_=A.k.y==1u;
 if(b.x<.5){let c=spot(a.x,a.y*a.z,a.w,b.y);let d=spot(a.x+.12,a.y*a.z,a.w,b.y);/* the slope of the profile itself goes along in b.z */let e=spot(a.x,a.y*(a.z+.10),max(a.w+b.z*.10,0.),b.y);p=c.p;let u=d.p-c.p;let v=e.p-c.p;m=normalize(cross(u,v));if(m.y<0.){m=-m;}}
 else{let s0=a.x-A.a.y;let s=s0-floor(s0/A.a.z)*A.a.z;let cs=cos(b.w);let sn=sin(b.w);let g=.93;let c=spot(s,a.y*a.z,.10*smoothstep(1.35,.75,a.z),g);let o=c.t*cs+c.r*sn;let w=vec2f(-o.y,o.x);let e=spot(s+cs*b.y,a.y*a.z+sn*b.y/g,.10*smoothstep(1.35,.75,abs(a.y*a.z+sn*b.y/g)),g);
  let bend=a.w*(1.-pow(abs(b.y)*2.4,1.6));p=vec3f(c.p.x+o.x*b.y+w.x*b.z,mix(c.p.y,e.p.y,.8)+.012+max(bend,-.01),c.p.z+o.y*b.y+w.y*b.z);m=normalize(vec3f(w.x*sign(b.z)*.6,1.,w.y*sign(b.z)*.6));if(c.on<.5){p.y-=.6;}let was=vec3f(oP[q],oP[q+1u],oP[q+2u]);if(distance(was,p)>1.2){new_=true;}}
 if(new_){oW[q]=p.x;oW[q+1u]=p.y;oW[q+2u]=p.z;}else{oW[q]=oP[q];oW[q+1u]=oP[q+1u];oW[q+2u]=oP[q+2u];}
 oP[q]=p.x;oP[q+1u]=p.y;oP[q+2u]=p.z;oN[q]=m.x;oN[q+1u]=m.y;oN[q+2u]=m.z;}
