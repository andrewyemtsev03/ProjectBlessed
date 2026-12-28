//#use sprite bone-coal
struct Ember{@builtin(position) p:vec4f,@location(0) uv:vec2f,@location(1) glow:vec2f}
fn was(t:f32)->vec4f{
 let i=max(0.,(t-A.air.w)*60.)+1.;
 return mix(A.history[u32(i)],A.history[u32(i)+1u],fract(i));
}
fn flight(p:vec3f,v:vec3f,t:f32,k:f32)->vec3f{
 let flutter=noise(vec2f(k*.331,t*.73)).xy-.5;
 return p+v*((1.-exp(-4.*t))*.25)+vec3f(A.air.x,0.,A.air.z)*t*t*1.5
  +vec3f(flutter.x*t,t*(1.3+k*.95-.98*t),flutter.y*t);
}
@vertex fn vs(@builtin(vertex_index) v:u32,@builtin(instance_index) i:u32)->Ember{
 let uv=corner(v);let id=f32(i);
 let s=hash22(vec2f(id,11.31));
 let life=.31+.64*s.x;
 let phase=A.air.y/life+s.y;
 let t=fract(phase)*life;
 if(t>A.air.y){return Ember(OFF,uv,vec2f(0.));}
 let seed=hash22(vec2f(id+3.,floor(phase)));
 let b=was(t);
 let velocity=(b.xyz-was(t+.035).xyz)/.035;
 let size=sat(b.w*3.);
 if(seed.x>.25+size*.39+min(.36,length(velocity)*.026)){return Ember(OFF,uv,vec2f(0.));}
 let dir=vec3f(cos(seed.y*6.28),s.y,sin(seed.y*6.28));
 let origin=b.xyz+dir*size*.24*s.x;
 let kick=velocity*min(.28,5./max(length(velocity),.01))+dir*(.58+seed.x*1.75);
 let p=flight(origin,kick,t,s.y);let prev=flight(origin,kick,max(0.,t-.011-.019*seed.x),s.y);
 let streaked=streak(p,prev,.0015+.0035*size*seed.x,uv);
 let hot=1.-t/life;
 let intensity=smoothstep(0.,.055,t)*min(1.,hot*2.8)*min(1.,streaked.thin+.20)*size*mix(.25,1.,A.span.w);
 return Ember(streaked.p,uv,vec2f(hot,intensity));
}
@fragment fn fs(o:Ember)->@location(0) vec4f{
 if(behind(o.p)<1./o.p.w){discard;}
 let shape=(1.-smoothstep(.08,1.,abs(o.uv.x)))*smoothstep(-1.,-.65,o.uv.y)*(1.-smoothstep(-.7,1.,o.uv.y));
 let c=mix(vec3f(.8,.035,-.015),vec3f(3.4,.66,-.036),o.glow.x);
 return vec4f(c*shape*o.glow.y,0.);
}
