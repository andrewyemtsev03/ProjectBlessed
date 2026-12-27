//#use blaze-list
// The light of the burning ring, under the name of wax-none.wgsl: about a hundred and thirty low flickering fires. Which of them reach a spot stands in a map of the ground (bg), made once: 32 x 32 squares of 1.6 m, a count and up to 31 numbers each.
// Six stretches are real lamps with shadow maps besides (place-field.js); for these here a figure, the post and the cart throw a shadow worked out from a round body
@bind var<storage,read> bg:array<u32>;
struct Wax3{d:vec3f,s:vec3f,c:vec3f}
fn waxes(px:vec2i,P:vec3f,N:vec3f,V:vec3f,nv:f32,f0:vec3f,a:f32,Nf:vec3f,nf:f32,fA:f32,fr:f32,rf:vec3f,clo:f32)->Wax3{var o=Wax3(vec3f(0.),vec3f(0.),vec3f(0.));let q=vec2i(floor((P.xz+25.6)/1.6));if(any(q<vec2i(0))||any(q>vec2i(31))||P.y>7.){return o;}
 let g=(q.y*32+q.x)*32;let n=i32(bg[g]);if(n==0){return o;}let fl=textureLoad(g1,px,0).w;let fol=fl>0.&&fl<1.5;let nb=i32(bz[0].y);var B:array<vec4f,4>;var m=0;for(var i=0;i<nb;i++){let b=bz[1+i];let e=b.xy-P.xz;if(m<4&&dot(e,e)<36.&&P.y<b.w){B[m]=vec4f(e,b.z,b.w);m++;}}
 /* wheat stands before wheat: outside the ring light only gets as far as the first rows, higher up farther */let deep=mix(.55,.10,smoothstep(.45,1.35,P.y))*smoothstep(13.2,15.5,length(P.xz));
 var d=0.;var s=0.;for(var k=1;k<=n;k++){let j=BZ+i32(bg[g+k])*2;let L0=bz[j];let c=bz[j+1].x;let D=L0.xyz-P;let d2=dot(D,D);if(d2>L0.w*L0.w){continue;}let dist=sqrt(d2);let l=D/dist;let nl=dot(N,l);if(!fol&&clo<=0.&&nl<=0.){continue;}var E=c*atten(d2+.10,L0.w)*exp(-deep*dist);if(E<4e-4){continue;}
  let h2=l.xz/max(length(l.xz),1e-3);let far=length(D.xz);for(var i=0;i<m;i++){let b=B[i];let t=dot(b.xy,h2);if(t<=b.z*.6||t>far){continue;}let off=abs(b.x*h2.y-b.y*h2.x);let w=.05+.09*t;let y=P.y+l.y/max(length(l.xz),1e-3)*t;E*=1.-(1.-smoothstep(b.z-w,b.z+w,off))*(1.-smoothstep(b.w-.15,b.w+.1,y))*.88;}
  if(fol){/* straw lets the light through: it glows before a flame */d+=E*(sat(nl*.6+.4)*.62+.95*pow(sat(dot(-V,l)*.5+.5),4.));continue;}
  d+=E*max(nl,0.);if(clo>0.){d+=E*clo*.5*sat(nl*.7+.3);if(nl<=0.){continue;}}let H=normalize(l+V);let al=sat(a+.16/(dist+.3));let nz=a/al;s+=E*max(nl,0.)*D_GGX(sat(dot(N,H)),max(al,.02))*nz*nz*V_Smith(nv,max(nl,.001),al)*F_Sch(f0,sat(dot(V,H))).x;}
 o.d=F.uWaxC.rgb*d/PI;o.s=F.uWaxC.rgb*min(s,20.);return o;}
