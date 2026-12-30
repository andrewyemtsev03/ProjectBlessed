//#use sprite
// Lightning, stretch by stretch (js/unique/mjolnir-fx.js draws the way of it), and the streak of iron that goes by. The bolts are laid over the picture by the brighter of the two, so that stretches that meet and bolts that cross never burn a blot into it; the iron's streaks are a little light upon it.
//   0  a bolt: at once at its brightest, a gap, a second stroke down the same way, then only a thread that the eye has kept, and that is cut off, not faded for long
//   2  the light of it in the wet air round the head: soft, and only as strong as what is in it
//   1  iron (vAir, fAir): torn air, many fine lines side by side, each with its own strength from end to end
struct B{a:vec4f,b:vec4f,k:vec4f}// from, when | to, how long | half as thick as it is (metres), how bright, which, its own number
@bind var<storage,read> S:array<B>;
@bind var<uniform> A:vec4f;// now, 1 = by day
struct O{@builtin(position) p:vec4f,@location(0) q:vec3f,@location(1) @interpolate(flat) k:vec4f,@location(2) w:f32}// q: along, across, how long, all in pixels | k: how thick (pixels), how bright, which, age 0..1
@vertex fn vs(@builtin(vertex_index) v:u32,@builtin(instance_index) i:u32)->O{return go(v,i,0.);}
@vertex fn vAir(@builtin(vertex_index) v:u32,@builtin(instance_index) i:u32)->O{return go(v,i,1.);}
fn go(v:u32,i:u32,kind:f32)->O{var o:O;o.p=OFF;let s=S[i];let t=A.x-s.a.w;if((s.k.z>.5)!=(kind>.5)||s.b.w<=0.||t<0.||t>=s.b.w){return o;}let P=F.uVPn*vec4f(s.a.xyz,1.);let Q=F.uVPn*vec4f(s.b.xyz,1.);if(P.w<.3||Q.w<.3){return o;}
 let h=F.uOut*.5;let a=P.xy/P.w*h;let b=Q.xy/Q.w*h;let l=length(b-a);let d=select(vec2f(0.,1.),(b-a)/max(l,1e-4),l>1e-3);let u=t/s.b.w;let px=s.k.x*F.uP[1].y*F.uOut.y*.5/P.w;let r=max(px,.55);let R=select(select(r*9.+3.,r+1.,s.k.z>.5),r*1.6,s.k.z>1.5);let q=corner(v);let e=select(R,min(r*.4,l*.5),s.k.z>.5&&s.k.z<1.5);let y=select(-e,l+e,q.y>0.);let c=mix(P,Q,select(0.,1.,q.y>0.));
 let at=a+d*y+vec2f(-d.y,d.x)*q.x*R;o.p=vec4f(at/h*c.w,c.zw);o.q=vec3f(y,q.x*R,l);o.k=vec4f(r,s.k.y*min(1.,px/r+.25),s.k.z,u);o.w=c.w;let n=s.k.w;
 if(s.k.z<.5){/* the strokes: all of one bolt together (its number) */let f=.72+.28*hash1(floor(t*70.)+n);var I=select(select(select(.05,.85,u>.46),.10,u>.62),1.,u<.34)*f;I=max(I,.10*smoothstep(1.,.55,u));o.k.y*=I;o.k.x*=select(.62,1.,I>.4);}else if(s.k.z<1.5){o.k.y*=(1.-u)*(1.-u);o.k.w=n;}return o;}
@fragment fn fs(o:O)->@location(0) vec4f{let z=behind(o.p);if(z<o.w-.22){discard;}let soft=sat((z-o.w+.22)*8.);let d=length(vec2f(o.q.y,max(max(-o.q.x,o.q.x-o.q.z),0.)));let r=o.k.x;
 let I=o.k.y;let core=smoothstep(r+.65,max(r-.6,0.),d);let near=exp(-d/(r*.95+.45));let far=1./(1.+pow(d/(r*2.2+1.),2.));let edge=smoothstep(r*9.+3.,r*4.,d);let hot=smoothstep(.12,.5,I);
 return vec4f((mix(vec3f(.9,1.3,4.2),vec3f(9.5,11.5,15.),hot)*core*I+vec3f(.95,1.70,4.4)*near*I*.60+vec3f(.10,.18,.55)*far*edge*I*.50)*soft,0.);}
@fragment fn fAir(o:O)->@location(0) vec4f{let z=behind(o.p);if(o.k.z>1.5){let d=length(o.q.xy)/o.k.x;let g=exp(-d*d*3.2)-.006;return vec4f(vec3f(.42,.72,1.7)*max(g,0.)*o.k.y*sat((z-o.w+.5)*3.),0.);}if(z<o.w-.12){discard;}let c=o.q.y/o.k.x;var n=0.;for(var j=0;j<2;j++){let x=(c+1.)*select(3.3,9.7,j==1)+c*c*1.7;let i=floor(x);let f=fract(x);n+=mix(hash1(i+o.k.w+f32(j)*31.),hash1(i+1.+o.k.w+f32(j)*31.),f*f*(3.-2.*f))*select(.62,.38,j==1);}let m=max(min(o.k.x*.4,o.q.z*.5),.01);/* one stretch goes over into the next: together they are always one */let edge=(1.-smoothstep(.45,1.,abs(c)))*sat((o.q.x+m)/(2.*m))*sat((o.q.z+m-o.q.x)/(2.*m));return vec4f(vec3f(.60,.68,.80)*o.k.y*edge*(.06+n*n*n*n*1.3)*sat((z-o.w+.12)*8.),0.);}
