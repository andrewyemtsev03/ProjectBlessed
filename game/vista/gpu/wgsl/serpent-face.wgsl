// The face of the two-headed serpent: flesh and bone of a head, moved by the numbers of js/serpent-face.js. It takes her rest list as it was made (from) and writes the one wgsl/serpent.wgsl bends along her spine (rest). At rest every corner comes out where it went in.
// Everything here is a field over the skull, not a list of places on it: whatever sits in it (hide, teeth, eyes, frost, icicles) goes along and nothing tears. Hard things (teeth, eyes) are carried whole by the place they are rooted in.
// Lengths in metres, in the frame of a skull: x to its right, y up, z outward to the snout. The jaw itself is turned by serpent.wgsl.
struct Face{k:vec4u,fold:vec4f,lids:vec4f,eye0:vec4f,mouth:vec4f,bone:vec4f,flesh:vec4f,at:array<vec4f,4>}// one for the ice head, one for the fire head. k: corners | fold: how far the long teeth lie back, how far they are pressed flat, seat of the skull, which way it looks | lids: angles of the upper and the lower one, brow, squeeze | eye0: how far the lids are torn open (upper, lower), nostril, jaw 0..1 | mouth: gape, lip, hinge (y, z) | bone: spread, skew, muscle, slack | flesh: throat, swallow, how far the long teeth are raised by themselves | at: middle and turning axis of the two eyes
@bind var<uniform> Both:array<Face,2>;
var<private> A:Face;// that of the head this corner belongs to
@bind var<storage,read> from_:array<vec4f>;
@bind var<storage,read> how:array<vec4u>;
@bind var<storage,read_write> rest:array<vec4f>;
fn sq(x:f32)->f32{return x*x;}
fn line(p:vec3f,a:vec3f,b:vec3f)->f32{let d=b-a;let q=p-a-d*clamp(dot(p-a,d)/dot(d,d),0.,1.);return dot(q,q);}
// where a place of the head goes. jaw: how much it goes with the lower one, lip: where it goes when the lips draw back
fn act(p:vec3f,jaw:f32,lip:vec3f)->vec3f{let ax=abs(p.x);let sd=p.x/(ax+.12);let up=1.-jaw;let m=vec3f(ax,p.y,p.z);var d=lip*A.mouth.y;let g=vec3f(sign(p.x),1.,1.);
 if(p.z>.7){
  // the ridge over the eye: heavy scales, they sink as one piece
  let b=min(line(m,vec3f(.77,.56,1.28),vec3f(.67,.53,1.75)),min(line(m,vec3f(.67,.53,1.75),vec3f(.57,.46,2.12)),line(m,vec3f(.57,.46,2.12),vec3f(.44,.33,2.42))));d+=A.lids.z*(exp(-b/.030)*vec3f(sd*.045,-.082,.030)+exp(-b/.16)*vec3f(0.,-.030,0.));
  // the flesh round the eye
  let r=m-vec3f(.512,.312,2.0);let n=vec3f(.925,.058,.375);let h=dot(r,n);let t=r-n*h;let l=length(t);let o=t/max(l,1e-4);let on=exp(-h*h/.05);
  d-=g*t*.42*A.lids.w*exp(-dot(r,r)/.075);d.y+=A.lids.w*.050*exp(-dot(r-vec3f(.03,-.20,-.02),r-vec3f(.03,-.20,-.02))/.030);
  d+=g*o*exp(-sq((l-.15)/.085))*on*select(A.eye0.y*.045,A.eye0.x*.060,t.y>0.);
  // the nostril, and the pit behind it a little
  let q=m-vec3f(.245,.062,2.925);let a=vec3f(.55,.02,.835);let e=dot(q,a);let u=q-a*e;let v=length(u);d+=A.eye0.z*(g*u/max(v,1e-4)*.052*exp(-sq((v-.085)/.060))*exp(-e*e/.018)+g*a*.030*exp(-dot(q,q)/.022)*step(0.,A.eye0.z));
  let w=m-vec3f(.43,.14,2.60);let wl=length(w);d+=g*w/max(wl,1e-4)*A.eye0.z*.018*exp(-sq((wl-.11)/.06));}
 // the muscles that shut the jaw: two fists behind the eye, over the corner of the mouth
 {let a=(m-vec3f(1.0,.33,.86))/vec3f(.46,.27,.44);let b=(m-vec3f(1.08,.0,.34))/vec3f(.42,.26,.34);d+=A.bone.z*(exp(-dot(a,a))*vec3f(sd*.150,.085,0.)+exp(-dot(b,b))*vec3f(sd*.105,.0,0.));}
 // the skin under the jaw: it fills, hangs, and grows broad
 {let w=smoothstep(-.45,-.92,p.y+.19*max(p.z,0.));let a=(p.z-.42)/.92;let f=exp(-a*a)*(A.flesh.x+.35*A.bone.w);d.y-=f*w*.36;d.x+=sd*f*.12*smoothstep(-.15,-.60,p.y+.19*max(p.z,0.))*smoothstep(-1.3,-.8,p.y+.05*p.z);}
 // what it swallows, on its way down
 if(A.flesh.y>.001&&A.flesh.y<.999){let q=A.flesh.y;let k=smoothstep(0.,.10,q)*smoothstep(1.,.85,q);let a=(p.z-1.0+q*9.)/.56;let w=.27*k*exp(-a*a)*mix(1.,smoothstep(.05,-.55,p.y),smoothstep(-.35,.45,p.z));d+=vec3f(p.x*w,p.y*w*select(.75,1.25,p.y<0.),0.);}
 // one half of the jaw before the other; and when nothing holds it any more it hangs aside
 d+=vec3f(.11*jaw*A.bone.y*smoothstep(.2,1.6,p.z),.07*sd*jaw*A.bone.y,sd*(jaw*.21+up*.03*smoothstep(.4,1.4,p.z))*A.bone.y);d+=A.bone.w*jaw*vec3f(.17*max(p.z-.3,0.),-.05-.10*p.x*.5,0.);d.y-=A.bone.w*.05*up*smoothstep(.45,.9,ax)*smoothstep(.45,-.1,p.y);
 var c=p+d;
 // the bones that carry the jaw swing out: behind it grows broad and flat, and the neck close behind looks thin
 if(A.bone.x>0.){let a=(p.z-.52)/select(.62,1.02,p.z>.52);let w=exp(-a*a)*A.bone.x;let b=(p.z+1.45)/.78;let n=exp(-b*b)*A.bone.x;c.x+=sd*w*.54*smoothstep(.10,.85,ax);c.y*=1.-.13*w;c.x*=1.-.15*n;c.y*=1.-.07*n;}
 // wider than wide: the upper half of the skull goes up on the neck as well
 let a=A.mouth.x*.36*up*smoothstep(-.45,1.25,p.z);if(a>0.){let y=c.y-A.mouth.z;let z=c.z-A.mouth.w;c.y=A.mouth.z+y*cos(a)+z*sin(a);c.z=A.mouth.w+z*cos(a)-y*sin(a);}
 return c;}
@compute @workgroup_size(64) fn main(@builtin(global_invocation_id) id:vec3u){let i=id.x;if(i>=Both[0].k.x){return;}let X=how[i*2u];let kind=X.w&255u;if(kind==0u){return;}A=Both[(X.w>>16u)&1u];let Y=how[i*2u+1u];let a=from_[i*2u];let b=from_[i*2u+1u];let g=A.fold.w;let seat=A.fold.z;let W=unpack4x8unorm(bitcast<u32>(b.w));let k=f32((X.w>>8u)&255u)/255.;
 var p=vec3f(a.x*g,a.y,(a.z-seat)*g);if(kind==8u&&p.y< -.205){/* the swollen gum round the roots of the teeth */p.y+=(-.205-p.y)*.92*max(A.fold.x,0.)/1.3;}var n=vec3f(b.x*g,b.y,b.z*g);let root=bitcast<vec3f>(X.xyz);let lip=vec3f(unpack2x16float(Y.x),unpack2x16float(Y.y).x);
 if(kind==1u||kind==8u){/* hide, bone, and the flesh between: three places side by side say how the surface turns, and how far it is drawn out (the length of the normal) */
  let n0=normalize(n+unpack4x8snorm(Y.z).xyz*A.mouth.y);let e=.008;let q=normalize(select(vec3f(0.,1.,0.),vec3f(1.,0.,0.),abs(n0.y)>.8)-n0*select(n0.y,n0.x,abs(n0.y)>.8));let t=cross(n0,q);let o=act(p,W.x,lip);let N=cross(act(p+q*e,W.x,lip)-o,act(p+t*e,W.x,lip)-o)/(e*e);let l=length(N);
  /* hide that is held by both halves of the jaw is drawn out between them */let web=4.*W.x*(1.-W.x);let far=clamp(l,.45,1.8)*(1.+web*(.45*smoothstep(.55,1.,A.eye0.w)+.55*A.mouth.x));n=N/max(l,1e-5)*far;p=o;
 }else{
  if(kind==5u||kind==6u){/* a lid turns about its eye */let s=select(0u,2u,k>.5);let ce=A.at[s].xyz;let ax=A.at[s+1u].xyz;let w=select(-A.lids.y,A.lids.x,kind==5u);let r=p-ce;let cs=cos(w);let sn=sin(w);p=ce+r*cs+cross(ax,r)*sn+ax*dot(ax,r)*(1.-cs);n=n*cs+cross(ax,n)*sn+ax*dot(ax,n)*(1.-cs);}
  if(kind==2u||kind==3u||kind==4u){/* THE LONG TEETH fold: with the mouth shut they lie back along the palate, as it opens they swing down and forward. */
   let w=A.fold.x;let cs=cos(w*k);let sn=sin(w*k);let y=p.y-root.y;let z=p.z-root.z;let back=max(w,0.);p.x*=1.+k*back*(.80*A.flesh.z-.16);var h=root.y+y*cs-z*sn+.07*k*back;if(h< -.205){h+=(-.205-h)*.92*smoothstep(.30,1.,back/1.3);}/* in the last of the closing the ice is pressed a little higher: shut, none of it shows */if(kind!=2u&&h< -.150){h+=(-.150-h)*A.fold.y;}p.y=h;p.z=root.z+z*cs+y*sn;
   if(kind==4u){n*=1.-.70*back;}else{n=vec3f(n.x,n.y*cs-n.z*sn,n.z*cs+n.y*sn);}}
  // hard things: carried whole
  let e=.02;let o=act(root,W.x,lip);let ex=normalize(act(root+vec3f(e,0.,0.),W.x,lip)-o);var ey=act(root+vec3f(0.,e,0.),W.x,lip)-o;ey=normalize(ey-ex*dot(ex,ey));let ez=cross(ex,ey);let r=p-root;p=o+ex*r.x+ey*r.y+ez*r.z;if(kind!=4u&&kind!=7u){n=ex*n.x+ey*n.y+ez*n.z;}}
 rest[i*2u]=vec4f(p.x*g,p.y,seat+p.z*g,select(a.w,seat+p.z*g,abs(a.z-a.w)<.0005));rest[i*2u+1u]=vec4f(n.x*g,n.y,n.z*g,b.w);}
