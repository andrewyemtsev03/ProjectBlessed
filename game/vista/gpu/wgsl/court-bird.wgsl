// One vulture (court-birds.js): head, wings, legs and feathers are bent out of the pose it was modelled in, then it is set where it sits or flies. It looks along +x
struct Now{at:vec4f,/* place, size */y:vec4f,/* which way: cos, sin | time | 1 = was not there before */neck:vec4f,head:vec4f,/* turned, up, tilted */wing:vec4f,/* left: at the shoulder, at the wrist | right */body:vec4f,/* roll, pitch, breath, how the wind and its own shaking stir the feathers */more:vec4f/* off its feet, how far the flight feathers give way, legs drawn in */,q:vec4f/* wings folded, how the hand is turned, crouching */}
@bind var<uniform> A:Now;
@bind var<storage,read> rest:array<f32>;
@bind var<storage,read_write> oP:array<f32>;
@bind var<storage,read_write> oN:array<f32>;
@bind var<storage,read_write> oW:array<f32>;
struct PN{p:vec3f,n:vec3f}
fn rX(v:vec3f,a:f32)->vec3f{let c=cos(a);let s=sin(a);return vec3f(v.x,v.y*c-v.z*s,v.y*s+v.z*c);}
fn rY(v:vec3f,a:f32)->vec3f{let c=cos(a);let s=sin(a);return vec3f(v.x*c+v.z*s,v.y,v.z*c-v.x*s);}
fn rZ(v:vec3f,a:f32)->vec3f{let c=cos(a);let s=sin(a);return vec3f(v.x*c-v.y*s,v.x*s+v.y*c,v.z);}
@compute @workgroup_size(64) fn main(@builtin(global_invocation_id) id:vec3u){let i=id.x;let o=i*16u;if(o>=arrayLength(&rest)){return;}let q=i*3u;var p=vec3f(rest[o],rest[o+1u],rest[o+2u]);var n=vec3f(rest[o+3u],rest[o+4u],rest[o+5u]);let he=rest[o+6u];let bo=rest[o+7u];let wi=rest[o+8u];let wo=rest[o+9u];let lo=rest[o+10u];let le=rest[o+11u];let sd=rest[o+12u];let t=A.y.z;
 // legs, drawn up under the tail
 if(le>0.&&A.more.z>0.){let a=-1.75*le*A.more.z;let h=vec3f(.02,.30,p.z);p=h+rZ(p-h,a);n=rZ(n,a);}
 // wings: first the hand at the wrist, then all of it at the shoulder
 if(wi!=0.){let s=sign(wi);let w=abs(wi);let a=select(A.wing.zw,A.wing.xy,s>0.);let W=vec3f(.12,.96,s*.58);let u=-s*a.y*wo;p=W+rX(p-W,u);n=rX(n,u);let h=A.q.y*wo;p=W+rZ(p-W,h);n=rZ(n,h);let H=vec3f(p.x,.74,s*.15);let v=-s*a.x*w;p=H+rX(p-H,v);n=rX(n,v);
  /* the flight feathers give way */p.y+=A.more.y*wo*-.6;
  /* folded: in to its side and back along it */let f=A.q.x*w;let r=max(abs(p.z)-.15,0.);p=vec3f(p.x-.62*r*f,mix(p.y,.42+(p.y-.42)*.55,f),p.z-s*r*.80*f);}
 // feathers
 if(lo>0.){let g=A.body.w;let f=sin(t*(17.+9.*sd)+sd*40.+p.x*11.)*.6+sin(t*(9.+5.*sd)+sd*17.+p.y*7.);p+=n*lo*(.0035*A.body.z+.0065*g*(.5+f*.5))+vec3f(0.,1.,0.)*lo*g*.004*f;n=normalize(n+vec3f(f,.3*f,-f)*.07*lo*g);}
 if(he>0.){let N=A.neck.xyz;let h=A.head.xyz*he;p=N+rY(rZ(rX(p-N,h.z),h.y),h.x);n=rY(rZ(rX(n,h.z),h.y),h.x);}
 // the body leans over its feet, or lies in the air. Crouching it sinks between its legs; pushing off they are stretched
 p.y-=A.q.z*.15*bo;
 let b=mix(bo,1.,A.more.x);let c=vec3f(0.,.45,0.)*A.more.x;p=c+rX(rZ(p-c,A.body.y*b),A.body.x*b);n=rX(rZ(n,A.body.y*b),A.body.x*b);
 p*=A.at.w;p=vec3f(p.x*A.y.x+p.z*A.y.y,p.y,p.z*A.y.x-p.x*A.y.y)+A.at.xyz;n=vec3f(n.x*A.y.x+n.z*A.y.y,n.y,n.z*A.y.x-n.x*A.y.y);
 let was=select(vec3f(oP[q],oP[q+1u],oP[q+2u]),p,A.y.w>.5);oW[q]=was.x;oW[q+1u]=was.y;oW[q+2u]=was.z;oP[q]=p.x;oP[q+1u]=p.y;oP[q+2u]=p.z;oN[q]=n.x;oN[q+1u]=n.y;oN[q+2u]=n.z;}
