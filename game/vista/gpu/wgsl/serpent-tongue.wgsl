// The tongue of a serpent's head: a flat forked ribbon of muscle, long as a man is tall. It slides out of its sheath in the floor of the mouth, over the lower lip and through the notch of the upper one (the mouth may be shut), and there it bends as it likes. It reaches past the snout, where her spine ends, so it is laid out here and not in serpent.wgsl.
struct Tongue{k:vec4u,a:vec4f,b:vec4f,c:vec4f}// k: corners, 1 = just put here, cross-sections, first corner | a: metres between two cross-sections, seat of the skull, which way it looks, how far the jaw is shut (radians) | b: out, side, rise, fork | c: beat, limp, hinge (y, z)
struct Cut{P:vec4f,X:vec4f,Y:vec4f}
@bind var<uniform> A:Tongue;
@bind var<storage,read> shape:array<vec4f>;
@bind var<storage,read> spine:array<vec4f>;
@bind var<storage,read_write> oP:array<f32>;
@bind var<storage,read_write> oN:array<f32>;
@bind var<storage,read_write> oW:array<f32>;
fn cut(s:f32)->Cut{let at=clamp(s/A.a.x,0.,f32(A.k.z)-1.001);let r=u32(at)*3u;let f=at-floor(at);return Cut(mix(spine[r],spine[r+3u],f),mix(spine[r+1u],spine[r+4u],f),mix(spine[r+2u],spine[r+5u],f));}
const OUT=1.55;const LONG=2.75;
fn jaw(p:vec2f)->vec2f{let r=p-A.c.zw;let c=cos(A.a.w);let s=sin(A.a.w);return A.c.zw+vec2f(r.x*c+r.y*s,r.y*c-r.x*s);}// (y, z)
@compute @workgroup_size(64) fn main(@builtin(global_invocation_id) id:vec3u){let i=id.x;if(i>=A.k.x){return;}let q=(A.k.w+i)*3u;let S=shape[i];let t=S.x;let split=S.w;let g=A.a.z;
 let C=cut(A.a.y+g*2.4);let R=normalize(C.X.xyz)*g;let U=normalize(C.Y.xyz-R*dot(R,C.Y.xyz));let F=cross(R,U);let down=vec3f(-R.y,-U.y,-F.y);
 // the way through the mouth. Shut, it dips under the chin of the upper lip
 let a=jaw(vec2f(-.68,1.50));let b=jaw(vec2f(-1.015,2.30));let shut=smoothstep(.20,.42,A.a.w);let x=mix(b+normalize(b-a)*.20,vec2f(-.235,2.70),shut);let l1=length(b-a);let l2=length(x-b);let way=l1+l2;let out=A.b.x;var s=mix(way-.90,way+OUT,out)-(1.-t)*LONG;let hid=s<=.02;s=max(s,0.);
 var p:vec3f;var T:vec3f;var turn=0.;if(s<way){let u=s/way;let m=mix(a,b,u);let n=mix(b,x,u);p=vec3f(0.,mix(m,n,u));T=vec3f(0.,normalize(n-m));}
 else{/* free: it bends from the notch toward where it tastes; every flick runs down it to the tips */let d0=normalize(x-b);let from_=atan2(d0.x,d0.y);let L=s-way;let to=A.b.z*.75-.12;p=vec3f(0.,x);let n=14;let ds=L/f32(n);for(var j=0;j<n;j++){let h=(f32(j)+.5)*ds;let e=smoothstep(0.,.42,h);let w=h/OUT;let pitch=mix(from_,to,e)+(.42*sin(A.c.x)*smoothstep(0.,.7,h)-1.25*sin(A.c.x-1.15)*w*w)*(1.-A.c.y);let yaw=/* + is her right; the frame's x is her left */-A.b.y*.85*smoothstep(0.,.6,h)+.10*sin(A.c.x*.5)*w*(1.-A.c.y);turn=yaw;T=vec3f(sin(yaw)*cos(pitch),sin(pitch),cos(yaw)*cos(pitch));T=normalize(T+down*A.c.y*2.6*smoothstep(-.05,.60,h));p+=T*ds;}}
 let right=vec3f(cos(turn),0.,-sin(turn));let up=normalize(cross(T,right));
 // the two tips
 let f=max(t-.70,0.)/.30;let apart=split*(.022+(.03+.30*A.b.w)*pow(f,1.35));let thin=select(1.,0.,hid)*smoothstep(.0,.25,s);let c=p+right*(apart+S.y*thin)+up*S.z*thin;let n=normalize(right*S.y/.0029+up*S.z/.0004+right*1e-4);
 var P=C.P.xyz+(R*c.x+U*c.y)*C.P.w+F*(c.z-2.4);let low=C.Y.w+.012;if(P.y<low){P.y=low+(S.z+.02)*.5;}
 let N=R*n.x+U*n.y+F*n.z;if(A.k.y==1u){oW[q]=P.x;oW[q+1u]=P.y;oW[q+2u]=P.z;}else{oW[q]=oP[q];oW[q+1u]=oP[q+1u];oW[q+2u]=oP[q+2u];}
 oP[q]=P.x;oP[q+1u]=P.y;oP[q+2u]=P.z;oN[q]=N.x;oN[q+1u]=N.y;oN[q+2u]=N.z;}
