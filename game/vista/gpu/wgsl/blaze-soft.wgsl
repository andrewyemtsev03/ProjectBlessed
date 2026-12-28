// blaze-map.wgsl for the ring while she is there: drawn with her fire into a smaller picture (SMALL in foes/serpent-gas.js)
//#use before
@bind var tFire:texture_2d<f32>;
fn fire(x:vec2f)->vec2f{let m=textureSampleLevel(tFire,sCla,x/(2.*R.y)+.5,0.).rg;return vec2f(m.r*2.4,m.g);}
fn shown()->vec2f{return ceil(F.uOut*.5);}
fn thru(px:vec2f,t:f32)->f32{return before(px,shown(),t);}
