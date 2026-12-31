//#use sprite
// Lightning, stretch by stretch (js/unique/mjolnir-fx.js draws the way of it). A stretch has its own thickness and strength at either end, so that a channel swells and thins and its forks run out to nothing. All of it is laid over the picture by the brighter of the two: stretches that meet and bolts that cross never burn a blot into it.
//   0  the channel: a thread of white far brighter than the picture can hold (the glare of the lens makes the rest), in a tight sheath of blue and violet. Every stroke of a bolt is written by itself, with its own hour; it stands at full strength for an instant and falls
//   3  the air it lights up: long soft capsules along the rough way of it, uneven as wet air is
//   4  what is left where it went: air that was white hot goes out bead by bead
//   2  (vAir, fAir) the light round the head of the hammer, only as strong as what is in it
struct B{a:vec4f,b:vec4f,k:vec4f,m:vec4f}// from, when | to, how long | half as thick (metres) at either end, how bright at either end | which, its own number
@bind var<storage,read> S:array<B>;
@bind var<uniform> A:vec4f;// now, 1 = by day
struct O{@builtin(position) p:vec4f,@location(0) q:vec3f,@location(1) @interpolate(flat) r:vec4f,@location(2) w:f32,@location(3) @interpolate(flat) m:vec4f}// q: along, across, how long, in pixels | r: how thick at either end (pixels), how bright | m: which, number, age 0..1, how thick a pixel is, metres
@vertex fn vs(@builtin(vertex_index) v:u32,@builtin(instance_index) i:u32)->O{return go(v,i,false);}
@vertex fn vAir(@builtin(vertex_index) v:u32,@builtin(instance_index) i:u32)->O{return go(v,i,true);}
fn go(v:u32,i:u32,air:bool)->O{var o:O;o.p=OFF;let s=S[i];let t=A.x-s.a.w;let kind=s.m.x;if((abs(kind-2.)<.5)!=air||s.b.w<=0.||t<0.||t>=s.b.w){return o;}let P=F.uVPn*vec4f(s.a.xyz,1.);let Q=F.uVPn*vec4f(s.b.xyz,1.);if(P.w<.3||Q.w<.3){return o;}
 let h=F.uOut*.5;let a=P.xy/P.w*h;let b=Q.xy/Q.w*h;let l=length(b-a);let d=select(vec2f(0.,1.),(b-a)/max(l,1e-4),l>1e-3);let u=t/s.b.w;let one=F.uP[1].y*F.uOut.y*.5/P.w;let px=s.k.xy*one;
 /* thinner than a pixel is a pixel, and paler for it */let r=max(px,vec2f(select(.5,1.,kind>1.5)));var I=s.k.zw*min(vec2f(1.),px/r+.12);
 if(kind<.5){/* the stroke stands, then falls; no two pictures of it are the same */I*=mix(1.,exp(-(u-.3)*3.2),step(.3,u))*(.82+.36*hash1(floor(t*60.)+s.m.y));}
 else if(kind>3.5){I*=(1.-u)*(1.-u);}
 else if(kind>2.5){I*=exp(-u*2.6);}
 let m=max(r.x,r.y);let R=select(select(m*6.+3.,m,kind>2.5&&kind<3.5),m*1.6,air);let R1=select(R,m*2.+1.5,kind>3.5);
 let q=corner(v);let y=select(-R1,l+R1,q.y>0.);let c=mix(P,Q,select(0.,1.,q.y>0.));let at=a+d*y+vec2f(-d.y,d.x)*q.x*R1;o.p=vec4f(at/h*c.w,c.zw);o.q=vec3f(y,q.x*R1,l);o.r=vec4f(r,I);o.w=c.w;o.m=vec4f(kind,s.m.y,u,1./one);return o;}
@fragment fn fs(o:O)->@location(0) vec4f{let kind=o.m.x;let z=behind(o.p);let deep=select(.22,.6,kind>2.5&&kind<3.5);if(z<o.w-deep){discard;}let soft=sat((z-o.w+deep)*select(8.,2.2,kind>2.5&&kind<3.5));let u=sat(o.q.x/max(o.q.z,.01));let d=length(vec2f(o.q.y,max(max(-o.q.x,o.q.x-o.q.z),0.)));let r=mix(o.r.x,o.r.y,u);let I=mix(o.r.z,o.r.w,u)*mix(1.,1.7,A.y);
 if(kind>3.5){/* beads: here it still glows, there it is out */let n=hash1(floor((o.p.x+o.p.y*1.7)*o.m.w*22.)+o.m.y);let on=smoothstep(o.m.z*.9,o.m.z*.9+.25,n);let e=exp(-d*d/(r*r*1.1+.25));return vec4f(mix(vec3f(.62,.34,1.05),vec3f(1.2,1.1,2.3),on*(1.-o.m.z))*e*I*on*soft,0.);}
 if(kind>2.5){let g=sat(1.-d/r);let x=d/(r*.22+1.);/* the snow and the wet in the air, not an even light */let n=noise(o.p.xy*o.m.w*.11+o.m.y*.37).r*.65+noise(o.p.xy*o.m.w*.43+o.m.y*.71).g*.35;return vec4f(vec3f(.27,.37,.72)*I*g*g*(.16+.84/(1.+x*x))*(.35+1.3*n)*soft,0.);}
 let core=exp(-pow(d/(r+.25),2.)*1.15);let sheath=exp(-d/(r*1.5+.9));let fade=sat((r*6.+3.-d)/(r*3.+1.5));let hot=smoothstep(.10,.75,I);
 return vec4f((mix(vec3f(1.5,1.7,4.4),vec3f(25.,27.,31.),hot)*core*I+(vec3f(2.6,3.0,5.2)*sheath*sheath+vec3f(.44,.54,1.25)*sheath)*fade*I)*soft,0.);}
@fragment fn fAir(o:O)->@location(0) vec4f{let z=behind(o.p);let d=length(o.q.xy)/o.r.x;let g=exp(-d*d*3.2)-.006;let n=noise(o.p.xy*o.m.w*.23+o.m.y).r;return vec4f(vec3f(.46,.62,1.7)*max(g,0.)*o.r.z*(.5+n)*sat((z-o.w+.5)*3.),0.);}
