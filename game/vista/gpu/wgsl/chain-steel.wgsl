//#use sprite
// What bare steel leaves in the air for a few pictures (js/chain-fx.js: steel, called by js/hero-chain.js). Every edge of it falls off softly and it is gone before the eye can hold it
//   0 glint   the way the point has just gone, brightest where it is now, as a shutter would have caught it
//   1 pierce  one thread of light running through everybody who stands in line, torn behind its head
//   2 burst   where it goes in: spikes, longest the way of the blade, over a small white heart
struct K{a:vec4f,b:vec4f,k:vec4f}// from, when | to (burst: which way), how long | how thick or how big, which, its own number, element | 
@bind var<storage,read> S:array<K>;
@bind var<uniform> A:vec4f;// now, -, 1 = by day
@bind var<uniform> CH:array<vec4f,40>;
struct O{@builtin(position) p:vec4f,@location(0) q:vec2f,@location(1) @interpolate(flat) i:u32,@location(2) @interpolate(flat) d:vec4f}// d: age 0..1, how thin it is, the way of it on the screen
@vertex fn vs(@builtin(vertex_index) v:u32,@builtin(instance_index) i:u32)->O{let no=O(OFF,vec2f(0.),i,vec4f(0.));let s=S[i];let t=A.x-s.a.w;if(s.b.w<=0.||t<0.||t>=s.b.w){return no;}let q=corner(v);let u=t/s.b.w;
 if(s.k.y<1.5){let e=normalize(F.uCam-s.b.xyz)*.35;let r=streak(s.a.xyz+e,s.b.xyz+e,s.k.x*4.,q);if(r.thin<=0.){return no;}return O(r.p,vec2f(q.x,q.y*.5+.5),i,vec4f(u,r.thin,0.,0.));}
 /* nearer to the eye, or he who is struck would hide it */let p=s.a.xyz+normalize(F.uCam-s.a.xyz)*.45;let c=F.uVPn*vec4f(p,1.);if(c.w<.6){return no;}let w=vec2f(dot(s.b.xyz,right()),dot(s.b.xyz,upw()));let l=length(w);return O(F.uVPn*vec4f(p+(right()*q.x+upw()*q.y)*s.k.x,1.),q,i,vec4f(u,1.,select(vec2f(1.,0.),w/max(l,1e-4),l>.05)));}
fn h(n:f32)->f32{return fract(sin(n*91.17+3.1)*43758.55);}
@fragment fn fs(o:O)->@location(0) vec4f{let s=S[o.i];let u=o.d.x;let j=u32(s.k.w)*8u;let core=CH[j].rgb;let hot=CH[j+1u].rgb;let body=CH[j+2u].rgb;let z=1./o.p.w;let soft=sat((behind(o.p)-z+.55)*4.);if(soft<=0.){discard;}
 if(s.k.y<1.5){let l=o.q.y;let pierce=s.k.y>.5;let x=o.q.x*mix(1.9,1.,smoothstep(0.,.8,l));/* thinner towards its tail */
  var a=0.;var n=1.;if(pierce){let head=1.-pow(1.-sat(u*2.6),2.);let tail=smoothstep(.10,.95,u);n=noise(vec2f(l*1.1+s.k.z,s.k.z*3.)).r*.6+noise(vec2f(l*3.1,s.k.z+o.q.x*.12)).g*.5;a=smoothstep(tail-.05,tail+.45,l)*smoothstep(head+.015,head-.05,l)*smoothstep(u*.9-.1,u*.9+.35,n+.12);a*=.45+.75*smoothstep(head-.4,head,l);}
  else{a=pow(l,2.4)*smoothstep(1.,.86,l)*smoothstep(u*.95-.25,u*.95+.35,l);}
  a*=pow(1.-u,1.3)*o.d.y;let line=exp(-x*x*46.)*a;let halo=exp(-x*x*7.)*a*n;let fade=smoothstep(1.,.7,abs(o.q.x));
  return vec4f((core*line*1.25+hot*halo*.30)*fade,sat(line*1.1+halo*.38)*fade)*soft;}
 let r=length(o.q);if(r>1.){discard;}let an=atan2(o.q.y,o.q.x);let aw=atan2(o.d.w,o.d.z);var spike=0.;
 for(var i=0;i<17;i++){let m=f32(i)+s.k.z*31.;let ahead=i<10;let a0=aw+(h(m)-.5)*select(6.28,1.35,ahead);var d=abs(an-a0);d=min(d,abs(d-6.2832));let L=(.28+.72*h(m+7.))*select(.42,1.,ahead)*(.45+.75*smoothstep(0.,.35,u));let w=(.016+.030*h(m+3.))*(1.-.65*u);let y=r/L;spike=max(spike,smoothstep(w*(1.-y),0.,d*r)*smoothstep(1.,.35,y)*smoothstep(u*1.35-.30,u*1.35+.10,y+.22));}
 let f=pow(sat(1.-u*2.6),2.);let heart=exp(-r*r*260.)*f;let glow_=exp(-r*r*26.)*f*.16;let w=spike*pow(1.-u,1.4);
 let c=core*heart*1.6+hot*glow_+mix(body*2.2,core*.85,smoothstep(.15,.85,w))*w;return vec4f(c,sat(heart+glow_*.8+w*.9))*soft;}
