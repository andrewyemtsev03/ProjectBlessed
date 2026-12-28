// The front of a cry as it runs over the field (foes/serpent-fx.js): which way and how hard it blows at a spot. back: seconds ago. Sharp before, a long breath behind, and then everything swings back once
fn cry(s:vec4f,x:vec2f,back:f32)->vec2f{if(s.w<=0.){return vec2f(0.);}let d=x-s.xy;let l=max(length(d),.3);let b=s.z-back*SHOCK-l;let f=select(exp(-b*b*1.6),exp(-b*.30),b>0.)-.42*exp(-(b-9.)*(b-9.)*.05)*step(0.,b);return d/l*f*s.w*(1.-smoothstep(26.,46.,l));}
fn shock(x:vec2f,back:f32)->vec2f{return cry(F.uShock,x,back)+cry(F.uShockB,x,back);}
// for stalks and flames: also the wave of the Stomp, which stands in the second one with a minus (relic-stomp.js). Her mist and the smoke do not hear of that one, or they would lie over the whole blow
fn gale(x:vec2f,back:f32)->vec2f{return shock(x,back)+cry(vec4f(F.uShockB.xyz,-F.uShockB.w),x,back);}
const SHOCK=27.;// metres a second
