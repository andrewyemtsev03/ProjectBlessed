//#use sprite
// What flies of a Fate gun (js/fate-fx.js: tear, bit, ember). Two kinds. Streaks: scrap iron and sparks, pale, gone at once. And embers of pearl (k.w below nought): a push, then they slow, rise, waver, and go out. Nothing of it lies on the ground
struct T{p:vec4f,v:vec4f,k:vec4f}// where, when it begins | which way, how long it lives | how thick, how hot, the ground under it, how long the eye holds it (an ember: minus how fast it rises)
@bind var<storage,read> S:array<T>;
@bind var<uniform> A:vec4f;// now, whose drag, 1 = by day
struct O{@builtin(position) p:vec4f,@location(0) u:vec2f,@location(1) @interpolate(flat) c:vec4f,@location(2) @interpolate(flat) z:f32}
fn way(s:T,t:f32)->vec3f{let d=A.y;let f=(1.-exp(-d*t))/d;var p=s.p.xyz+s.v.xyz*f;p.y-=4.*(t-f)/d;p.y=max(p.y,s.k.z);return p;}
fn rises(s:T,t:f32,id:f32)->vec3f{let f=(1.-exp(-5.*t))/5.;var p=s.p.xyz+s.v.xyz*f;p.y+=-s.k.w*(t-f);let a=t*(5.+5.*id)+id*40.;p+=vec3f(sin(a),.35*sin(a*1.7),cos(a*.83))*.050*sat(t*3.);p.y=max(p.y,s.k.z);return p;}
@vertex fn vs(@builtin(vertex_index) v:u32,@builtin(instance_index) i:u32)->O{let s=S[i];let t=A.x-s.p.w;let no=O(OFF,vec2f(0.),vec4f(0.),0.);if(t<0.||t>s.v.w){return no;}let u=t/s.v.w;let q=corner(v);let id=hash1(f32(i)*1.37+s.p.w*3.1);
 if(s.k.w<0.){let st=streak(rises(s,t,id),rises(s,max(t-.022,0.),id),s.k.x*(1.-.6*u),q);if(st.thin<=0.){return no;}
  /* it breathes as it goes: bright, dull, bright, out */let h=s.k.y*(1.-u)*(.62+.38*sin(t*(17.+15.*id)+id*50.));return O(st.p,q,vec4f(mix(CH[2].rgb,CH[1].rgb,sat(h*1.2))*mix(vec3f(1.),skin(id*3.+t*.5),.40)*h*2.4*st.thin,st.thin*.55*smoothstep(1.,.7,u)),st.p.w);}
 let st=streak(way(s,t),way(s,max(t-s.k.w,0.)),s.k.x*(1.-.55*u),q);if(st.thin<=0.){return no;}
 let h=(1.-u)*s.k.y;let c=mix(CH[2].rgb,mix(CH[1].rgb,CH[0].rgb,smoothstep(.55,1.05,h)),smoothstep(.14,.50,h));return O(st.p,q,vec4f(c*(h*h*1.1+.03)*st.thin*2.3,st.thin*smoothstep(1.,.75,u)*mix(.30,.80,A.z)),st.p.w);}
@fragment fn fs(o:O)->@location(0) vec4f{if(behind(o.p)<o.z-.05){discard;}let k=sat(1.-o.u.x*o.u.x)*smoothstep(1.,.80,abs(o.u.y));return vec4f(o.c.rgb,o.c.a)*k;}
