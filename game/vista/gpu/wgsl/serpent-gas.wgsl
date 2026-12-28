//#use common shock
// What the serpent breathes, as one body of gas in a box of cells that goes along with the fight (foes/serpent-gas.js): freezing fog, fire, steam and soot, one number each, and the way they go
struct Jet{o:vec4f,d:vec4f,r:vec4f}// where it leaves her mouth, how high the ground is there | which way, tangent of half its width | from, to: metres along it, how hard, how fast
struct Gas{n:vec4f,lo:vec4f,go:vec4f,k:vec4f,j:array<Jet,2>,b:array<vec4f,12>,a:vec4f,z:vec4f,f0:vec4f,f1:vec4f}
// cells, seconds of this step | corner of the box, side of a cell | how many cells the box has moved since, 1 = begin anew | seconds, how much mist she sheds, how much she steams, - | the breaths, 0 ice, 1 fire | six bursts: x,y,z, how wide; how hard, seconds, what of: 0 steam, 1 dust, 2 fire, 3 fog | what of the box is worth looking into: from, to | and where fire is
@bind var<uniform> A:Gas;
const MAPS=128.;
struct Under{cold:f32,burn:f32,steam:f32,top:f32}
@bind var tMap:texture_2d<f32>;// js/serpent-air.js: fog, how hard it burns, steam; and how high her body lies there
@bind var tSrc:texture_2d<f32>;// what she sheds there: mist, steam, smoke and dust; and the height of the ground
fn under(x:vec2f)->Under{let m=textureSampleLevel(tMap,sCla,x/MAPS+.5,0.);return Under(m.r*2.,m.g,m.b*3.,m.a*4.);}
fn shed(x:vec2f)->vec4f{let s=textureSampleLevel(tSrc,sCla,x/MAPS+.5,0.);return vec4f(s.rgb,s.a*8.-3.);}
