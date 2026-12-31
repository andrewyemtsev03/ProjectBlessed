//#use common
// What all fire of the torch has in common, so that it is one family: the Ember step (ember-fire.wgsl), what is thrown (pair-fire.wgsl), the specials (chain-gas-fire.wgsl) and whoever burns (pair-burn.wgsl)
// 0 at night .. 1 where the sun stands on it
fn day()->f32{return sat((F.uMoonCol.x-3.5)/8.);}
fn torchlight(t:f32)->vec3f{return mix(mix(vec3f(.34,.012,-.009),vec3f(1.15,.115,-.030),smoothstep(.02,.32,t)),mix(vec3f(2.4,.52,-.035),vec3f(4.2,1.75,.12),smoothstep(.58,.98,t)),smoothstep(.28,.64,t));}
// The sun drowns a flame, and what is only bright looks cut out and laid on. So by day it stands in its own soot, dark round every tongue. f: how deep in the flame, below nought outside of it; g: how hot and how smoky the gas is there. How much soot
fn husk(f:f32,g:f32)->f32{return smoothstep(-.75,.05,f)*(1.-smoothstep(.10,.45,f))*smoothstep(.02,.12,g);}
const HUSK=vec3f(.075,.027,.012);
const DAYSMOKE=vec3f(.36,.28,.22);
