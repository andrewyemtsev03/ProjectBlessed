// The two-headed serpent, bent along her spine. The processor says how she lies as a row of cross-sections (js/serpent-spine.js, Spine); every corner of plates, skulls and icicles finds its place between two of them here.
// A plate is stiff: all its corners follow nearly the same cross-section, so the armour slides over itself in a bend instead of stretching.
struct Now{k:vec4u,a:vec4f,ice:vec4f,ice2:vec4f,fire:vec4f,fire2:vec4f}// k: corners, 1 = just put here, cross-sections | a: metres between two, seconds, how far the icicles hang to the ground's side | ice, fire: hinge of the jaw (y, z), how far it is shut, seat of the skull | ice2, fire2: tongue out 0..1, its beat, its curl
@bind var<uniform> A:Now;
@bind var<storage,read> rest:array<vec4f>;
@bind var<storage,read> spine:array<vec4f>;
@bind var<storage,read_write> oP:array<f32>;
@bind var<storage,read_write> oN:array<f32>;
@bind var<storage,read_write> oW:array<f32>;
@compute @workgroup_size(64) fn main(@builtin(global_invocation_id) id:vec3u){let i=id.x;if(i>=A.k.x){return;}let q=i*3u;let a=rest[i*2u];let b=rest[i*2u+1u];let bits=bitcast<u32>(b.w);let W=unpack4x8unorm(bits);let kind=bits>>24u;
 var c=a.xyz;var n=b.xyz;var hold=.35;
 if(kind>0u){let fire=kind==2u;let J=select(A.ice,A.fire,fire);let T=select(A.ice2,A.fire2,fire);let g=select(-1.,1.,fire);var y=c.y;var z=(c.z-J.w)*g;let m=W.x*J.z;let cs=cos(m);let sn=sin(m);
  let t=W.y;if(t>0.){let t2=t*t;z-=(1.-T.x)*t*1.05;y+=(sin(T.y*1.7-t*4.2)*.16*T.x-(1.-T.x)*.05)*t2+T.z*t2*.35;c.x+=sin(T.y-t*3.4)*.20*t2*T.x;}
  let y1=y-J.x;let z1=z-J.y;y=J.x+y1*cs+z1*sn;z=J.y+z1*cs-y1*sn;c=vec3f(c.x,y,J.w+z*g);if(kind!=3u){let nz=n.z*g;n=vec3f(n.x,n.y*cs+nz*sn,(nz*cs-n.y*sn)*g);}hold=1.;}
 let s=mix(a.w,c.z,hold);let at=clamp(s/A.a.x,0.,f32(A.k.z)-1.001);let r=u32(at)*3u;let f=at-floor(at);
 let P=mix(spine[r],spine[r+3u],f);let X=mix(spine[r+1u],spine[r+4u],f);let Y=mix(spine[r+2u],spine[r+5u],f);let R=normalize(X.xyz);let U=normalize(Y.xyz-R*dot(R,Y.xyz));let F=cross(R,U);let l=length(c.xy);var v=c.xy*P.w;
 // angry: the plates stand up, the tips most
 v+=c.xy/max(l,.01)*W.z*X.w;var p=P.xyz+R*v.x+U*v.y+F*(c.z-s);var m=R*n.x+U*n.y+F*n.z;let low=Y.w+.015;
 if(kind==3u){let d=normalize(mix(-U,vec3f(0.,-1.,0.),A.a.z));let o=R*n.x+F*n.z;p+=d*n.y+o;m=normalize(o+d*.15);if(p.y<low){p.y=low;}}
 // what lies on the ground is pressed flat by the weight above it, and gives way to the sides
 else if(kind==0u&&p.y<low){let d=low-p.y;p.y=low-min(d*.04,.012);p+=R*(sign(v.x)*min(d*.30,.09));}
 if(A.k.y==0u){oW[q]=oP[q];oW[q+1u]=oP[q+1u];oW[q+2u]=oP[q+2u];}else{oW[q]=p.x;oW[q+1u]=p.y;oW[q+2u]=p.z;}
 oP[q]=p.x;oP[q+1u]=p.y;oP[q+2u]=p.z;oN[q]=m.x;oN[q+1u]=m.y;oN[q+2u]=m.z;}
