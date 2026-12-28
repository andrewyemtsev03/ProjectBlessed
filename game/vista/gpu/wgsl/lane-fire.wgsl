// Where a lane through the wheat burns, in the words the flames of the ring understand (blaze-map.wgsl): metres to the fire, how hard it burns there
@bind var tPass:texture_2d<f32>;
// Inside the ring there is no straw to burn (field-lane.js gives those places no room): the flames sink toward it
fn fire(x:vec2f)->vec2f{let h=textureSampleLevel(tPass,sCla,x/128.+.5,0.).z*smoothstep(11.9,13.7,length(x));return vec2f(1.1*(1.-smoothstep(.04,.34,h)),min(h*1.05,.95));}
fn shown()->vec2f{return F.uOut;}
fn thru(px:vec2f,t:f32)->f32{return 1.;}// what of it comes through her fog (blaze-soft.wgsl)
