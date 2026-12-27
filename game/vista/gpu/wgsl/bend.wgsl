// An enemy's body, bent by his joints and his own loose cloth: the loops of the Bend classes in js/, point for point (see bend.js for who brings what).
// KIND 0: joints only. 1: the Bellwraith's rags. 2: the man on the wheel. 3: the Scythecrow, whose coat hangs from a ring of pendulums.
override KIND:i32=0;override STRIDE:u32=12u;
struct Now{last:mat4x4f,k:vec4u,a:array<vec4f,10>,ring:array<vec4f,58>,bone:array<vec4f,384>}// k: how many points, 1 = he has just been put here, 1 = where he was is told in his own space | bone: three rows each
@bind var<uniform> A:Now;
@bind var<storage,read> rest:array<u32>;
@bind var<storage,read_write> oP:array<f32>;
@bind var<storage,read_write> oN:array<f32>;
@bind var<storage,read_write> oW:array<f32>;
fn f(i:u32)->f32{return bitcast<f32>(rest[i]);}
fn v3(i:u32)->vec3f{return vec3f(f(i),f(i+1u),f(i+2u));}
fn low(i:u32)->f32{return A.a[5u+(i>>2u)][i&3u];}
fn ring(i:u32)->vec2f{return vec2f(A.ring[i>>2u][i&3u],A.ring[(i+1u)>>2u][(i+1u)&3u]);}
fn put(i:u32,w:vec3f){oW[i]=w.x;oW[i+1u]=w.y;oW[i+2u]=w.z;}
@compute @workgroup_size(64) fn main(@builtin(global_invocation_id) id:vec3u){let i=id.x;if(i>=A.k.x){return;}let o=i*STRIDE;let q=i*3u;
 if(A.k.y==0u){let x=vec3f(oP[q],oP[q+1u],oP[q+2u]);put(q,select((A.last*vec4f(x,1.)).xyz,x,A.k.z==1u));}
 let J=rest[o+6u];var r0=vec4f(0.);var r1=vec4f(0.);var r2=vec4f(0.);for(var k=0u;k<4u;k++){let w=f(o+7u+k);if(w<=0.){continue;}let j=((J>>(k*8u))&255u)*3u;r0+=A.bone[j]*w;r1+=A.bone[j+1u]*w;r2+=A.bone[j+2u]*w;}
 var x=v3(o);var n=v3(o+3u);let kind=f(o+11u);
 if(KIND==3&&kind>1.5){// hangs from the waist: angle from straight down and way round, given by the pendulums around it
  let sc=v3(o);let s0=sc.x;let c0=sc.y;let sth=sc.z;let cth=f(o+3u);let R=f(o+4u);let nr=f(o+5u);let na=f(o+12u);let cn=f(o+13u);let th=f(o+14u);let g=vec4f(f(o+16u),f(o+17u),f(o+18u),f(o+19u));let l=f(o+20u);let e=rest[o+25u];let P=ring(e)*g.x+ring(e+2u)*g.y+ring(e+58u)*g.z+ring(e+60u)*g.w;
  let fl=A.a[2].y;let rm=th*A.a[2].w;var D=th*(fl-1.)*l+P.x*select(.35,1.-.65*rm,rm<1.);let t2=th+D;let dz=P.y-A.a[2].z*l*R;if(t2>1.98){D=(1.98-th)*l;}else if(t2<.045){D=.045-th;}
  let ss=sin(D);let cc=cos(D);let s1=sin(dz);let c1=cos(dz);let sz=s0*c1+c0*s1;let cz=c0*c1-s0*s1;let rs=(sth*cc+cth*ss)*R;let n2=nr*cc-cn*ss;x=A.a[3].xyz+vec3f(sz*rs,-(cth*cc-sth*ss)*R,cz*rs);n=vec3f(sz*n2+cz*na,cn*cc+nr*ss,cz*n2-sz*na);}
 let x4=vec4f(x,1.);var p=vec3f(dot(r0,x4),dot(r1,x4),dot(r2,x4));let m=vec3f(dot(r0.xyz,n),dot(r1.xyz,n),dot(r2.xyz,n));
 if(KIND==1&&kind>.002){let l=kind;let a=A.a[0];let u=A.a[2];let v=A.a[3];let S=vec4f(f(o+12u),f(o+13u),f(o+14u),f(o+15u));let T=vec4f(f(o+16u),f(o+17u),f(o+18u),f(o+19u));let s=u.x*S.y+u.y*S.x;let g=(u.z*S.w+u.w*S.z)*.35;
  p+=vec3f(a.x*(1.+.35*s)+a.w*(s+g),a.y+a.w*.35*(v.x*T.y+v.y*T.x),a.z*(1.+.35*s)+a.w*(v.w*T.w-v.z*T.z+g))*l;p.y=max(p.y,A.a[1].x);}
 if(KIND==2&&kind>.002){let a=A.a[0];let u=A.a[1];let S=vec2f(f(o+12u),f(o+13u));let g=u.x*S.y-u.y*S.x;let e=(u.z*S.y-u.w*S.x)*.5;p+=vec3f(max(-.012,a.x*(1.+.3*g)+a.w*(g+e+.6)),a.y+a.w*.4*e,a.z*(1.+.3*e)+a.w*(e-g*.6))*kind;}
 if(KIND==3&&kind>.5){let e=f(o+21u);let v=f(o+22u);let a=A.a[0];let w=A.a[1];
  if(e>.01||kind<1.5){let s2=sin(a.y+v*1.9);let k=e*(.0095+.0045*sin(a.x+v+f(o+23u)));let h=e*a.w*(.0022+.0030*a.z)*s2*w.w;p+=vec3f(w.x*k-w.z*h,w.y*k*.8+e*((.004+.010*a.z)*s2-a.w*.0012),w.z*k+w.x*h);}
  // the hems lie on the ground, they do not go through it
  if(p.y<.9){var g=A.a[3].w;if(A.a[4].z<.5){let t=(atan2(p.x-A.a[4].x,p.z-A.a[4].y)+3.14159265)/6.2831853*8.;let c=u32(clamp(t,0.,7.));g=mix(low(c),low(c+1u),t-f32(c));}let G=.03+.05*e+A.a[2].x+g;if(p.y<G){p.y=G+(p.y-G)*f(o+24u);}}}
 oP[q]=p.x;oP[q+1u]=p.y;oP[q+2u]=p.z;oN[q]=m.x;oN[q+1u]=m.y;oN[q+2u]=m.z;if(A.k.y==1u){put(q,select((A.last*vec4f(p,1.)).xyz,p,A.k.z==1u));}}
