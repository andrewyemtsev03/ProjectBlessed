// The two-headed serpent, bent along her spine. The processor says how she lies as a row of cross-sections (js/serpent-spine.js, Spine); every corner of scales, skulls and icicles finds its place between two of them here.
// A scale keeps its length: it is held at its root and laid along her hide from there, as far as it is long. On the outside of a bend the rows draw apart, on the inside they run in under each other; nothing stretches.
struct Now{k:vec4u,a:vec4f,ice:vec4f,ice2:vec4f,fire:vec4f,fire2:vec4f,lid:vec4f,gulp:vec4f,eye:array<vec4f,8>}// k: corners, 1 = just put here, cross-sections | a: metres between two, seconds, how far the icicles hang to the ground's side, how much her weight presses her flat | ice, fire: hinge of the jaw (y, z), how far it is shut, seat of the skull | ice2, fire2: tongue out 0..1, its beat, its curl, how hard the scales of that neck rattle | lid: how far the upper and the lower lids have turned, ice, fire | gulp: what swells in the throats, ice, fire | eye: middle and turning axis of the four eyes, in the frame of their skull; their fourth numbers are the flesh of the two heads, js/serpent.js writes them (flesh())
struct Cut{P:vec4f,X:vec4f,Y:vec4f}
@bind var<uniform> A:Now;
@bind var<storage,read> rest:array<vec4f>;
@bind var<storage,read> spine:array<vec4f>;
@bind var<storage,read_write> oP:array<f32>;
@bind var<storage,read_write> oN:array<f32>;
@bind var<storage,read_write> oW:array<f32>;
fn cut(s:f32)->Cut{let at=clamp(s/A.a.x,0.,f32(A.k.z)-1.001);let r=u32(at)*3u;let f=at-floor(at);return Cut(mix(spine[r],spine[r+3u],f),mix(spine[r+1u],spine[r+4u],f),mix(spine[r+2u],spine[r+5u],f));}
fn on(q:Cut,v:vec2f)->vec3f{return q.P.xyz+q.X.xyz*v.x+q.Y.xyz*v.y;}
/* THE FLESH OF A HEAD, c in the frame of its skull (y up, z toward the snout), of everything that sits on it alike: hide, teeth, eyes, lids, icicles. jaw: how much a corner goes with the lower one.
   fl: x the muscles that shut it are hard 0..1, y how far one half of the jaw has walked before the other -1..1, z the skin of the throat hangs full 0..1, w how far it gapes 0..1.3 */
fn flesh(c0:vec3f,J:vec2f,jaw:f32,fl:vec4f)->vec3f{var c=c0;let gape=max(fl.w-.12,0.);let y=c.y-J.x;let z=c.z-J.y;let side=c.x/(abs(c.x)+.12);
 /* the upper half swings up as well, the snout most: a snake's face is not one piece */let w=(1.-jaw)*smoothstep(-.25,1.15,z);let a=-.17*gape*gape*w;c.y-=z*a;c.z+=y*a;
 /* the lower one hangs from the skull by bones that swing out: it drops, its halves go apart, and the hide between them follows */let g2=gape*gape;c.y-=jaw*g2*.10;c.x*=1.+jaw*g2*(.10+.16*smoothstep(-.2,.7,z)*smoothstep(1.7,.6,z));
 let walk=fl.y*side*(jaw*.15+(1.-jaw)*.045*smoothstep(.1,.9,z));c.z+=walk;c.y+=fl.y*side*jaw*.05;c.x+=fl.y*.035*jaw;
 /* the cheeks: two fists of muscle behind and over the corner of the mouth */let q=vec2f(z+.18,y-.16);let m=exp(-dot(q,q)*3.4)*smoothstep(.18,.62,abs(c.x));let hard=fl.x*.13-gape*.05;c.x+=side*m*hard;c.y+=m*hard*.35;
 /* the throat: skin that hangs between the halves of the jaw and fills with breath */let t=exp(-(z-.10)*(z-.10)*1.1)*smoothstep(-.10,-.85,y);c.y-=t*(fl.z*.17+g2*.07);c.x*=1.+t*fl.z*.10;return c;}
@compute @workgroup_size(64) fn main(@builtin(global_invocation_id) id:vec3u){let i=id.x;if(i>=A.k.x){return;}let q=i*3u;let a=rest[i*2u];let b=rest[i*2u+1u];let bits=bitcast<u32>(b.w);let W=unpack4x8unorm(bits);let kind=bits>>24u;let who=bits&255u;
 var c=a.xyz;var n=b.xyz;var stiff=kind==1u||kind==2u||kind>3u||(kind==3u&&abs(c.z-a.w)<.0005);var lies=1.;
 if(kind>4u){/* a lid turns about its eye */let ce=A.eye[who*2u].xyz;let ax=A.eye[who*2u+1u].xyz;let w=select(-A.lid[(who/2u)*2u+1u],A.lid[(who/2u)*2u],kind==5u);let cs=cos(w);let sn=sin(w);let g=select(-1.,1.,who>1u);let seat=select(A.ice.w,A.fire.w,who>1u);let k=vec3f(ax.x*g,ax.y,ax.z*g);let o=vec3f(ce.x*g,ce.y,seat+ce.z*g);let r=c-o;c=o+r*cs+cross(k,r)*sn+k*dot(k,r)*(1.-cs);n=n*cs+cross(k,n)*sn+k*dot(k,n)*(1.-cs);}
 if(kind>3u){let fire=who>1u;let g=select(-1.,1.,fire);let J=select(A.ice,A.fire,fire);let o=select(0u,4u,fire);let k=flesh(vec3f(c.x,c.y,(c.z-J.w)*g),J.xy,0.,vec4f(A.eye[o].w,A.eye[o+1u].w,A.eye[o+2u].w,A.eye[o+3u].w));c=vec3f(k.xy,J.w+k.z*g);}
 if(kind>0u&&kind<4u){let fire=kind==2u||(kind==3u&&W.y>.5);let J=select(A.ice,A.fire,fire);let T=select(A.ice2,A.fire2,fire);let g=select(-1.,1.,fire);var y=c.y;var z=(c.z-J.w)*g;let m=W.x*J.z;let cs=cos(m);let sn=sin(m);
  let t=select(W.y,0.,kind==3u);if(t>0.){let t2=t*t;let in=(1.-T.x)*t;/* drawn in: back along the floor of the jaw, and down onto it */let press=select(.62,.40,fire);z-=in*(select(1.15,.92,fire)*.57+press*.85);y+=in*(select(1.15,.92,fire)*.82-press*.52);y+=sin(T.y*1.7-t*4.2)*.16*T.x*t2+T.z*t2*.35;c.x+=sin(T.y-t*3.4)*.20*t2*T.x;}
  let y1=y-J.x;let z1=z-J.y;y=J.x+y1*cs+z1*sn;z=J.y+z1*cs-y1*sn;{let o=select(0u,4u,fire);let k=flesh(vec3f(c.x,y,z),J.xy,W.x,vec4f(A.eye[o].w,A.eye[o+1u].w,A.eye[o+2u].w,A.eye[o+3u].w));c=vec3f(k.xy,J.w+k.z*g);y=k.y;z=k.z;}if(kind!=3u){let nz=n.z*g;n=vec3f(n.x,n.y*cs+nz*sn,(nz*cs-n.y*sn)*g);}/* breath wells up under the jaw */let sw=select(A.gulp.x,A.gulp.y,fire);if(sw>0.&&kind<3u&&y<0.){let f=exp(-(z-.25)*(z-.25)*1.3)*smoothstep(0.,.75,-y)*sw*.17*(1.-t);y-=f;c.x*=1.+f*.8;}if(stiff){lies=clamp(-z/2.6,0.,1.);}}
 if(kind>3u){lies=0.;}
 var v=c.xy;var s=c.z;var far=1.;
 if(!stiff){let e=cut(a.w-.12);let f=cut(a.w+.12);let d=on(f,v)-on(e,v);let ahead=normalize(f.P.xyz-e.P.xyz);let g=clamp(dot(d,ahead)/.24,.35,2.3);far=mix(1.,g,.88);s=a.w+(c.z-a.w)/far;}
 let C=cut(s);let R=normalize(C.X.xyz);let U=normalize(C.Y.xyz-R*dot(R,C.Y.xyz));let F=cross(R,U);let l=max(length(v),.01);let dir=v/l;
 // angry: the scales stand up, the tips most, and those of an angry neck rattle
 var up=C.X.w;if(kind==0u&&W.z>0.){let k=A.ice2.w*smoothstep(15.,6.,a.w)+A.fire2.w*smoothstep(15.,6.,f32(A.k.z-1u)*A.a.x-a.w);let h=fract(sin(a.w*91.7+floor(atan2(c.x,c.y)*3.2)*17.3)*4375.5);up+=k*(.028+.075*max(0.,sin(A.a.y*(74.+h*21.)+h*6.283)));}
 v=v*C.P.w+dir*W.z*up;
 /* muscle: on the inside of a bend it is short and thick, on the outside it is drawn out flat. Not at the skull: that is bone. By place along her, whatever piece it belongs to: where the neck of a skull ends and the hide begins there is no step */if(kind<4u){let e=cut(s-.85);let f=cut(s+.85);let k=(f.P.xyz+e.P.xyz-2.*C.P.xyz)/.7225;let K=vec2f(dot(k,R),dot(k,U));let b=clamp(dot(K,dir)*l,-.9,.9);let tail=f32(A.k.z-1u)*A.a.x;v*=1.+(max(b,0.)*.13+min(b,0.)*.05)*smoothstep(3.1,4.8,min(s,tail-s));}
 // what lies on the ground bears her weight: flat below, broad at the sides, and the back sinks a little
 let r0=clamp(l,.6,1.2);let load=A.a.w*lies*(1.-smoothstep(.98,1.45,(C.P.y-C.Y.w)/r0));if(load>0.){let y=v.y/r0;v.x*=1.+load*(.13-.10*y*y);v.y*=select(1.-.07*load,1.-.22*load,y<0.);}
  /* where a raised neck stands on her, all of its weight goes down through a few metres: there she is broad and pressed together, and what is held up grows narrow toward the skull */if(kind<4u){let end=f32(A.k.z-1u)*A.a.x;let fire=s>end*.5;let d=select(s,end-s,fire);if(d>4.&&d<22.){let g=select(-1.,1.,fire);let q=cut(s+g*2.2);let r=cut(s+g*4.4);let up=max(q.P.y-C.P.y,.6*(r.P.y-C.P.y));let bears=smoothstep(.25,2.4,up)*smoothstep(1.5,.35,C.P.y-C.Y.w-r0)*smoothstep(4.,6.5,d)*smoothstep(22.,18.,d);v*=vec2f(1.+.19*bears,1.-.09*bears);let held=smoothstep(1.2,3.2,C.P.y-C.Y.w)*smoothstep(4.,6.5,d);v*=1.-.05*held;}}
 var p=C.P.xyz+R*v.x+U*v.y;var m=R*n.x+U*n.y+F*n.z;/* how far the rows have drawn apart here goes along as the length of the normal: the surface wants to know where the scale above ends now */if(kind==0u&&!stiff){m=normalize(m)*far;}let low=C.Y.w+.012;
 if(kind==3u){let d=normalize(mix(-U,vec3f(0.,-1.,0.),A.a.z));if(W.y>.5){/* molten drool: it grows, beads run down it, and when the drop has gone it draws up again. A shut mouth holds it back */let sd=fract(sin(dot(a.xyz,vec3f(37.1,91.7,17.3)))*4375.5);let q0=fract(A.a.y*(.17+.13*sd)+sd*7.);let long=mix(1.,.10,smoothstep(.05,.8,A.fire.z/.62))*(.42+.58*smoothstep(0.,.86,q0)*(1.-smoothstep(.87,.97,q0)));let b=(1.+.9*exp(-pow((W.z-q0*1.15)*8.,2.)))*smoothstep(.13,.36,long);n=vec3f(n.x*b/sqrt(max(long,.35)),n.y*long,n.z*b/sqrt(max(long,.35)));}let o=R*n.x+F*n.z;p+=d*n.y+o;m=normalize(o/max(length(o),1e-5)+d*.15);if(p.y<low){p.y=low;}}
 // and what would still go into it gives way to the sides
 else if(lies>0.&&p.y<low){let d=low-p.y;p.y=low-min(d*.04,.012);p+=R*(sign(v.x)*min(d*.30,.09));}
 if(A.k.y==0u){oW[q]=oP[q];oW[q+1u]=oP[q+1u];oW[q+2u]=oP[q+2u];}else{oW[q]=p.x;oW[q+1u]=p.y;oW[q+2u]=p.z;}
 oP[q]=p.x;oP[q+1u]=p.y;oP[q+2u]=p.z;oN[q]=m.x;oN[q+1u]=m.y;oN[q+2u]=m.z;}
