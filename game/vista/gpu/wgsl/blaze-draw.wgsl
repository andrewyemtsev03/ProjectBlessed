//#use sprite blaze-list
// The flames of the ring: cards that stand in the ashes, turn to the eye and overlap. No picture lies on them: each reckons its own tongues, so they stay sharp however near one stands. Gas climbs fast, noise tears it into tongues that get thinner the higher they are, let go of their tips and lie over in the wind; how high they stand is how hard it burns there just now
@bind var<storage,read> S:array<vec4f>;// spots: x, z, how hard at most, which light it belongs to
@bind var<uniform> R:vec4f;// rows, how bright, -
struct O{@builtin(position) p:vec4f,@location(0) u:vec2f,/* metres to the side, metres up */@location(1) @interpolate(flat) k:vec4f,/* own number, half the width, distance, lean */@location(2) @interpolate(flat) q:vec4f/* how hard, how high, which way it leans in the picture, own beat */}
@vertex fn vs(@builtin(vertex_index) v:u32,@builtin(instance_index) i:u32)->O{let n=u32(bz[0].z);let s=S[i%n];let row=i/n;let r=hash22(vec2f(f32(i)*.731+3.1,f32(row)*7.7+1.9));let r2=hash22(r*91.7+f32(i)*.13);let c=corner(v);var o=O(OFF,c,vec4f(0.),vec4f(0.));
 let now=bz[BZ+i32(s.w)*2+1].y;let k=s.z*now*(.34+1.02*r2.x)*select(1.,.6,row>0u);if(k<.22){return o;}let h=.07+.62*pow(k-.10,1.35);let w=.17+.34*h+.08*r2.y;let at=vec3f(s.x+(r.x-.5)*.95,-.03,s.y+(r.y-.5)*.95);
 let to=normalize(vec3f(F.uCam.x-at.x,0.,F.uCam.z-at.z));let x=vec3f(to.z,0.,-to.x);let g=gust(at.xz);let W=vec3f(F.uWd.x,0.,F.uWd.y);let lean=(.18+.55*g)*(.45+1.1*r2.y);let side=dot(W,x);let t=c.y*.5+.5;
 /* the card is wide enough for what the wind lays over inside of it; toward the eye or away the card itself leans */let wide=w+abs(side)*lean*h*.75;let X=c.x*wide+side*lean*h*.5;let Y=t*h*1.25;let p=at+x*X+vec3f(0.,Y,0.)+to*(dot(W,to)*lean*.6*Y);o.p=F.uVPn*vec4f(p,1.);o.u=vec2f(X,Y);o.k=vec4f(r.x*7.3+f32(i%37u)*1.71,w,o.p.w,side*lean);o.q=vec4f(k,h,0.,r2.y);return o;}
// less than no blue: the film lets a strong colour bleed into its neighbours, and a fire whose blue starts at nought comes out peach. This takes back just what it adds
fn ramp(t:f32)->vec3f{return mix(mix(vec3f(.34,.012,-.010),vec3f(1.02,.085,-.030),smoothstep(.05,.40,t)),vec3f(2.1,.40,-.045),smoothstep(.42,1.,t));}
@fragment fn fs(o:O)->@location(0) vec4f{let z=behind(o.p);let soft=sat((z-o.k.z+.12)*5.);if(soft<=0.){discard;}let h=o.q.y;let Y=o.u.y;let t=Y/h;/* the wind bends it, more the higher */let X=o.u.x-o.k.w*Y*(.35+.75*t);
 let sz=.20+.80*h;/* small fire has small tongues */let q=vec2f(X,Y)/sz;let up=F.uTime*(1.35+.35*o.q.w)/sz;let s=o.k.x;
 /* slow sway, then tongues: narrow side by side, long upward */let a=noise(vec2f(q.x*.16+s*.37,(q.y-up*.62)*.13+s)).gb-.5;let x2=q.x+a.x*(.10+.62*t)+a.y*.30*t;
 let n1=noise(vec2f(x2*.50+s*.61,(q.y-up)*.17+s*.23)).g;let n2=noise(vec2f(x2*1.05+a.y*.2,(q.y-up*1.35)*.34+s*.71)).b;let n=n1*.64+n2*.36;
 let e=X/o.k.y;let bow=1.-e*e;if(bow<=0.){discard;}/* most at the foot, and in the middle; the noise decides how far up a tongue gets */var f=(.38+.46*bow)-t*.86/(.45+.55*bow)+(n-.50)*(1.35+1.25*t);f*=smoothstep(0.,.32,bow)*smoothstep(1.25,.95,t);
 f*=smoothstep(-.02,.10,Y/sz-.07*(1.-bow)-.05*n2);let T=sat(f);if(T<=.01){discard;}var ho=1.;if(F.uSee.z>0.){let k=vec2f(F.uSeeA.z,1.);let A=F.uSeeA.xy*k;let G=F.uSeeB.xy*k-A;let m=o.p.xy/F.uOut*k-A;ho-=.80*F.uSee.z*(1.-smoothstep(.62,1.35,length(m-G*sat(dot(m,G)/max(dot(G,G),1e-6)))/F.uSeeB.z))*step(o.k.z,F.uSeeA.w);}
 let al=smoothstep(.02,.22,T);let c=ramp(T*(1.05-.45*t));return vec4f(c*al*R.y,al*.72)*soft*ho;}
