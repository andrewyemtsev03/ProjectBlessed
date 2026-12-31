//#use sprite
// FATE TAKES SOMEBODY (js/fate-fx.js: sever). A thread comes down out of the dark and stands taut in him; then it is cut. vsLine: the thread, and two hairs from the same place to his hands, as a puppet hangs. vsCut: the one straight line it is cut along, right through him
struct E{a:vec4f,b:vec4f,c:vec4f}// his feet, when it began | how tall, when it is cut, its own number, 1 a whole one, less: only the mark | which way the cut runs over the picture (sine, cosine), how far up it goes, 1 = by day
@bind var<storage,read> S:array<E>;
@bind var<uniform> A:vec4f;// now
@bind var<uniform> CH:array<vec4f,10>;
const N=40u;const TOP=8.5;
struct O{@builtin(position) p:vec4f,@location(0) q:vec2f,@location(1) @interpolate(flat) i:u32,@location(2) d:vec4f}
fn nacre(h:f32)->vec3f{let k=sin(h*6.2832);return mix(vec3f(1.),select(CH[9].rgb,CH[8].rgb,k>0.),abs(k));}
// l: 0 far up, 1 in him. j: which of the three
fn line(s:E,t:f32,l:f32,j:u32)->vec3f{let side=select(select(1.,-1.,j==2u),0.,j==0u);let foot=s.a.xyz+right()*side*.30*s.b.w+vec3f(0.,s.b.x*select(.52,.93,j==0u),0.);let head=s.a.xyz+vec3f(0.,TOP,0.);let after=t-s.b.y;let L=TOP-s.b.x;
 if(after<0.){var p=mix(head,foot,l);/* it trembles as it is drawn tight, and stands */let k=exp(-t*16.);p+=right()*sin(l*PI*3.+s.b.z)*sin(t*190.+f32(j)*2.)*.055*k*sin(l*PI);return p;}
 /* cut just over his head: what hangs from above whips away upward, curling */let up=mix(1.,.0,sat(after*9.))*(L-.35)/L;let x=l*max(up,.05);var p=mix(head,foot,x);let w=sat(after*14.)*l*l;p+=(right()*sin(l*9.+after*70.+f32(j))+upw()*0.+fwd()*cos(l*7.+after*50.))*.30*w;return p;}
@vertex fn vsLine(@builtin(vertex_index) v:u32,@builtin(instance_index) i:u32)->O{let no=O(OFF,vec2f(0.),i,vec4f(0.));let s=S[i];let t=A.x-s.a.w;let end=s.b.y+.15;if(s.b.x<=0.||t<0.||t>end){return no;}let j=v/(N*6u);if(j>0u&&s.b.w<.9){return no;}let k=v%(N*6u);let q=corner(k%6u);let l=(f32(k/6u)+q.y*.5+.5)/f32(N);let come=sat(t/.045);let at=l*come;
 let p=line(s,t,at,j);let e=line(s,t,at+.004,j);let C=F.uVPn*vec4f(p+normalize(F.uCam-p)*.35,1.);let D=F.uVPn*vec4f(e+normalize(F.uCam-e)*.35,1.);if(C.w<.4||D.w<.4){return no;}var d=(D.xy/D.w-C.xy/C.w)*F.uOut;d=d/max(length(d),1e-4);let px=F.uP[1].y*F.uOut.y*.5/C.w;let r=max(.060*px,4.)*select(.7,1.,j==0u);let o=vec2f(-d.y,d.x)*q.x*r/F.uOut*2.;
 return O(vec4f(C.xy+o*C.w,C.zw),vec2f(q.x,at),i,vec4f(t,r,f32(j),C.w));}
@fragment fn fsLine(o:O)->@location(0) vec4f{let s=S[o.i];let t=o.d.x;if(behind(o.p)<o.d.w-.7){discard;}let after=max(t-s.b.y,0.);let tight=smoothstep(.0,.05,t);let x=o.q.x*o.d.y;/* pixels from its middle */let w=select(.60,.85,o.d.z<.5);let core=exp(-x*x/(w*w));let halo=exp(-o.q.x*o.q.x*7.);let far=smoothstep(.12,.72,o.q.y);/* light runs down it into him */let run=exp(-pow((o.q.y-t*9.+.1)*3.,2.));let fade=pow(sat(1.-after/.15),1.5)*mix(.45,1.,tight)*mix(.0,1.,far)*select(.26,1.,o.d.z<.5)*mix(.6,1.,s.b.w)*smoothstep(1.,.85,abs(o.q.x));let k=mix(1.,1.9,s.c.w);
 let c=CH[0].rgb*core*(.55+run*.8)*k+CH[1].rgb*halo*.16*nacre(o.q.y*5.+t*2.)*k;return vec4f(c,sat(core*.95+halo*.20))*fade;}
@vertex fn vsCut(@builtin(vertex_index) v:u32,@builtin(instance_index) i:u32)->O{let no=O(OFF,vec2f(0.),i,vec4f(0.));let s=S[i];let t=A.x-s.a.w-s.b.y;if(s.b.x<=0.||t<0.||t>.20){return no;}let q=corner(v);let p0=s.a.xyz+vec3f(0.,s.b.x*s.c.z,0.);let p=p0+normalize(F.uCam-p0)*.55;let L=1.0*s.b.w*(1.+t*2.5);let a=right()*s.c.y+upw()*s.c.x;let b=upw()*s.c.y-right()*s.c.x;let C=F.uVPn*vec4f(p+a*q.x*L+b*q.y*.16*s.b.w,1.);if(C.w<.4){return no;}return O(C,q,i,vec4f(t,0.,0.,C.w));}
@fragment fn fsCut(o:O)->@location(0) vec4f{let s=S[o.i];let u=o.d.x/.20;if(behind(o.p)<o.d.w-.9){discard;}let x=abs(o.q.x);/* it opens from the one end to the other and closes behind itself */let on=smoothstep(u*7.,u*7.-.6,o.q.x+1.)*smoothstep(u*2.6-1.6,u*2.6-.9,o.q.x+.25);let w=.060*(1.-x*x)*(1.-u)+.006;let y=abs(o.q.y);let core=exp(-y*y/(w*w))*(1.-x*x);let halo=exp(-y*y*14.)*(1.-x*x)*smoothstep(1.,.7,y);let k=pow(1.-u,1.6)*on*mix(1.,1.8,s.c.w);
 return vec4f(CH[0].rgb*core*1.7*k+CH[1].rgb*halo*.30*nacre(o.q.x*.8+.2)*k,sat(core+halo*.25)*min(k,1.));}
