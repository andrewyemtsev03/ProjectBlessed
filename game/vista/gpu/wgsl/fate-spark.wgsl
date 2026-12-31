//#use sprite
// What flies of a Fate gun (js/fate-fx.js: tear, bit). Two kinds. Threads: straight, white, gone. And splinters of nacre (k.w below nought): they fly out, stop where they were meant to, hang there a moment as if held, and then all of them fall. Each has two faces, one pale and one dark, and flashes as it turns
struct T{p:vec4f,v:vec4f,k:vec4f}// where, when it begins | which way, how long it lives | how thick (a splinter: how long), how hot, the ground under it, how long the eye holds it (a splinter: minus the moment it falls)
@bind var<storage,read> S:array<T>;
@bind var<uniform> A:vec4f;// now, whose drag, 1 = by day
@bind var<uniform> CH:array<vec4f,10>;// maw-fx.js, FATE
struct O{@builtin(position) p:vec4f,@location(0) u:vec2f,@location(1) @interpolate(flat) c:vec4f,@location(2) @interpolate(flat) z:f32,@location(3) @interpolate(flat) d:vec4f}// c: colour, how solid | d: which kind (0 thread), facing, its own number, light on it
fn nacre(h:f32)->vec3f{let k=sin(h*6.2832);return mix(vec3f(1.),select(CH[9].rgb,CH[8].rgb,k>0.),abs(k));}
fn way(s:T,t:f32)->vec3f{let d=A.y;let f=(1.-exp(-d*t))/d;var p=s.p.xyz+s.v.xyz*f;p.y-=4.*(t-f)/d;p.y=max(p.y,s.k.z);return p;}
fn hung(s:T,t:f32)->vec3f{let f=(1.-exp(-7.*t))/7.;var p=s.p.xyz+s.v.xyz*f;let g=max(t+s.k.w,0.);p.y-=g*g*4.9/(1.+g*.5);p.y=max(p.y,s.k.z);return p;}
@vertex fn vs(@builtin(vertex_index) v:u32,@builtin(instance_index) i:u32)->O{let s=S[i];let t=A.x-s.p.w;let no=O(OFF,vec2f(0.),vec4f(0.),0.,vec4f(0.));if(t<0.||t>s.v.w){return no;}let u=t/s.v.w;let q=corner(v);let id=hash1(f32(i)*1.37+s.p.w*3.1);
 if(s.k.w<0.){let p=hung(s,t);let C=F.uVPn*vec4f(p,1.);if(C.w<.3){return no;}let down=p.y<=s.k.z+.004;let sp=select(5.+9.*id,0.,down);let a=id*40.+min(t,-s.k.w+.45)*sp;let face_=cos(a*1.31);let L=s.k.x*mix(1.,0.,smoothstep(.72,1.,u))*select(1.,.55,down);let ax=vec2f(cos(a*.5+id*9.),sin(a*.5+id*9.));/* never thinner than the eye can hold */let px=F.uP[1].y*F.uOut.y*.5/C.w;let l=max(L,1.6/px);let w=max(l*(.16+.22*fract(id*7.3))*(.35+.65*abs(face_)),.8/px);let o=ax*q.y*l+vec2f(-ax.y,ax.x)*q.x*w;
  let dark=step(fract(id*13.7),.30);let lit=glow(p,.4)*2.2+vec3f(.02);let flash_=pow(abs(face_),14.);let h=(1.-u)*(1.-u);let c=(lit*.55*(1.-dark*.85)+CH[2].rgb*h*s.k.y*(1.-dark)*1.5)*nacre(id*3.+a*.05)+CH[1].rgb*flash_*(.25+h)*s.k.y*nacre(id*5.);
  return O(F.uVPn*vec4f(p+right()*o.x+upw()*o.y,1.),q,vec4f(c,min(1.,L*px/1.1)*smoothstep(1.,.85,u)),C.w,vec4f(1.,face_,id,dark));}
 let st=streak(way(s,t),way(s,max(t-s.k.w,0.)),s.k.x*(1.-.55*u),q);if(st.thin<=0.){return no;}
 let h=(1.-u)*s.k.y;let c=mix(CH[2].rgb,mix(CH[1].rgb,CH[0].rgb,smoothstep(.55,1.05,h)),smoothstep(.14,.50,h))*nacre(id*4.);return O(st.p,q,vec4f(c*(h*h*1.1+.03)*st.thin*2.3,st.thin*smoothstep(1.,.75,u)*mix(.30,.80,A.z)),st.p.w,vec4f(0.));}
@fragment fn fs(o:O)->@location(0) vec4f{if(behind(o.p)<o.z-.05){discard;}
 if(o.d.x>.5){/* a sliver: a long kite, broken along its back */let y=o.u.y;let peak=-.35+.7*fract(o.d.z*3.1);let w=select((1.-y)/(1.-peak),(1.+y)/(1.+peak),y<peak);let x=abs(o.u.x)/max(w,.02);if(x>1.){discard;}let side=step(0.,o.u.x+.25*y*sign(o.d.y));let rim=smoothstep(.55,.95,x);let c=o.c.rgb*mix(.28,1.15,side)+o.c.rgb*rim*.5*side;return vec4f(c,.92)*o.c.a*smoothstep(1.,.86,x);}
 let k=sat(1.-o.u.x*o.u.x)*smoothstep(1.,.80,abs(o.u.y));return vec4f(o.c.rgb,o.c.a)*k;}
