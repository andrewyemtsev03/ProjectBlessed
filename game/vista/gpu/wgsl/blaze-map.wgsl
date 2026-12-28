@bind var tFire:texture_2d<f32>;// r: metres to the line of the fire / 2.4, g: how hard it burns there
fn fire(x:vec2f)->vec2f{let m=textureSampleLevel(tFire,sCla,x/(2.*R.y)+.5,0.).rg;return vec2f(m.r*2.4,m.g);}
fn shown()->vec2f{return F.uOut;}// how many pixels the picture has that is drawn into
fn thru(px:vec2f,t:f32)->f32{return 1.;}// what of it comes through her fog (blaze-soft.wgsl)
