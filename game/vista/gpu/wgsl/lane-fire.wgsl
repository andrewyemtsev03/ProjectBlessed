// Where a lane through the wheat burns, in the words the flames of the ring understand (blaze-map.wgsl): metres to the fire, how hard it burns there
@bind var tPass:texture_2d<f32>;
fn fire(x:vec2f)->vec2f{let h=textureSampleLevel(tPass,sCla,x/128.+.5,0.).z;return vec2f(1.1*(1.-smoothstep(.04,.34,h)),min(h*1.05,.95));}
