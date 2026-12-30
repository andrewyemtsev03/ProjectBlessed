//#use sprite
// The instant the iron goes in: torn spikes of ember red fire, longest the way the hook was going, and gone before the eye can count them; red shreds stand a moment longer
struct B{p:vec4f,d:vec4f,k:vec4f}// where, when | which way, how strong | how long, its own number, how many red shreds (1 all, 0 none), -
@bind var<storage,read> S:array<B>;
@bind var<uniform> A:vec4f;
// under a high sun the ground is so bright that light laid over it is lost: there everything covers more and burns deeper. 0 by night, 1 in the desert
fn day()->f32{return sat((F.uMoonCol.r-3.5)/8.);}
struct O{@builtin(position) p:vec4f,@location(0) u:vec2f,@location(1) @interpolate(flat) d:vec4f,@location(2) @interpolate(flat) k:vec4f}
@vertex fn vs(@builtin(vertex_index) v:u32,@builtin(instance_index) i:u32)->O{var o:O;o.p=OFF;let s=S[i];let t=A.x-s.p.w;if(s.k.x<=0.||t<0.||t>s.k.x){return o;}let q=corner(v);let R=2.0*s.d.w;/* a hand's breadth nearer to the eye: he who is struck must not hide it */let e=normalize(F.uCam-s.p.xyz);let p=s.p.xyz+e*.45;let c=F.uVPn*vec4f(p,1.);if(c.w<.6){return o;}o.p=F.uVPn*vec4f(p+(right()*q.x+upw()*q.y)*R,1.);let w=vec2f(dot(s.d.xyz,right()),dot(s.d.xyz,upw()));let l=length(w);o.u=q;o.d=vec4f(select(vec2f(1.,0.),w/max(l,1e-4),l>.05),sat(l),c.w);o.k=vec4f(t/s.k.x,s.k.y,R,s.k.z);return o;}
fn h(n:f32)->f32{return fract(sin(n*91.17+3.1)*43758.55);}
@fragment fn fs(o:O)->@location(0) vec4f{let r=length(o.u);if(r>1.){discard;}let t=o.k.x;let sd=o.k.y;let soft=sat((behind(o.p)-o.d.w+.7)*3.);let an=atan2(o.u.y,o.u.x);let on=dot(o.u/max(r,1e-3),o.d.xy);
 /* twenty-two spikes, no two alike, bunched the way of the blow */var spike=0.;for(var i=0;i<22;i++){let n=f32(i)+sd*31.;let a0=atan2(o.d.y,o.d.x)+(h(n)-.5)*select(6.28,1.9,i<13);var d=abs(an-a0);d=min(d,abs(d-6.2832));let L=(.30+.70*h(n+7.))*select(.62,1.,i<13)*(.40+.85*smoothstep(0.,.30,t));let w=(.026+.040*h(n+3.))*(1.-.6*t)*min(1.,2./o.k.z);let x=d*r;let y=r/L;spike=max(spike,smoothstep(w*(1.-y),0.,x)*smoothstep(1.,.55,y)*smoothstep(t*1.5-.35,t*1.5+.05,y+.25));}
 let flash=pow(sat(1.-t*4.2),2.);/* small and short: he who is struck is behind it */let heart=exp(-r*r*420.)*flash*.8+exp(-r*r*70.)*flash*.10;let white=spike*pow(sat(1.-t*1.9),1.6);
 let n=noise(vec2f(an*2.1+sd,r*.45-t*.30)).r*.5+noise(vec2f(an*5.5+sd*3.,r*.8-t*.4)).g*.5;/* and torn across as well, or they would be rays */let rip=noise(vec2f(r*.9+an*.5+sd*5.,an*1.4-r*.6)).b;let shred=o.k.w*smoothstep(.38,.66,rip)*smoothstep(.95,.45,r)*smoothstep(.56+.26*t,.76+.20*t,n+.12*on)*smoothstep(1.,.35,r)*smoothstep(t*.75-.10,t*.75+.12,r)*pow(1.-t,1.3);
 let g=heart+white;let c=vec3f(20.,7.,2.2)*heart+mix(vec3f(7.5,.42,.03),vec3f(19.,5.2,1.0),smoothstep(.2,.9,white)*smoothstep(.75,.1,r)*smoothstep(.0,.16,r))*white*mix(.35,1.,smoothstep(.0,.14,r))+vec3f(1.9,.022,.006)*(1.+1.2*day())*shred;return vec4f(c,sat(g*(.55+1.05*day())+shred*mix(.75,1.1,day())))*soft;}
