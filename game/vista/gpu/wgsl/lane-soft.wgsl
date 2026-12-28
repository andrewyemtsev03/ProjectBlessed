// lane-fire.wgsl for what her breath has set alight: a wide sheet of fire, drawn with the breath into a smaller picture (SMALL in foes/serpent-gas.js)
//#use before
@bind var tPass:texture_2d<f32>;
fn fire(x:vec2f)->vec2f{let h=textureSampleLevel(tPass,sCla,x/128.+.5,0.).z*smoothstep(11.9,13.7,length(x));return vec2f(1.1*(1.-smoothstep(.04,.34,h)),min(h*1.05,.95));}
fn shown()->vec2f{return ceil(F.uOut*.5);}
fn thru(px:vec2f,t:f32)->f32{return before(px,shown(),t);}
