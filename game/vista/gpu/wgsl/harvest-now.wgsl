// What the shaders of the great scythe know of it just now (js/unique/harvester-spirit.js, tell). It is the hero's own scythe grown large, so its measure is that one's: metres of the real one, the grip at nought, y up the haft, x the way the three blades point and cut, z across them
const SHAPES=7;
struct Sp{x:vec4f,y:vec4f,z:vec4f,/* world to it */i:vec4f,/* 0..1 how much of it is there, seconds, how many times as large, 0..1 it strikes */n:vec4f,/* 1 it gathers or is whole, 0 it goes; how the blow burns up; by day; how many shapes */f:vec4f,/* the ground under the hero, pixels drawn to pixels shown */
 g:array<vec4f,21>}/* it to the world, three rows for each shape: where it went since the last picture, oldest first, and last where it is */
@bind var<uniform> A:Sp;
@bind var tM:texture_2d<f32>;// assets/harvester/great.bin
fn great(q:vec2f,l:f32)->vec4f{let u=vec2f((q.x+.25)/1.1,1.-(q.y-.3)/1.1);let m=textureSampleLevel(tM,sCla,u,l);return m*step(0.,u.x)*step(u.x,1.)*step(0.,u.y)*step(u.y,1.);}
