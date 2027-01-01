// ONE TUFT OF GRASS: wild-grass-cull.wgsl finds where they stand, wild-grass.wgsl draws them
struct Tuft{p:vec3f,own:u32,b:vec4f,c:vec4f}// where, its own number | how high, how much wider its blades, how dry, a flower (0 none, 1 2 3 its kind) | how the ground leans x z, its size as it comes and goes, how thick it stands there
// r: how far it goes, metres between two of them, from where on they are drawn plainly, how thick (by quality) | m: the picture of where it grows, corner x z, one by its size | l: the near picture of the land, corner x z, one by its point, points | h: the hero x z, height of his feet, seconds | w: where the wind goes x z, its fronts now and a frame ago | o: first cell x z, cells to a side, the plan's nought x | q: the plan's nought z, half the plan, strength of the wind, seconds of this frame
struct Lawn{r:vec4f,m:vec4f,l:vec4f,h:vec4f,w:vec4f,o:vec4f,q:vec4f}
fn stir(n:u32)->u32{let s=n*747796405u+2891336453u;let w=((s>>((s>>28u)+4u))^s)*277803737u;return(w>>22u)^w;}
fn die(n:u32)->f32{return f32(stir(n)>>8u)/16777216.;}
fn gusts(p:vec2f,o:f32,w:vec2f)->f32{return smoothstep(.40,.80,textureSampleLevel(tGust,sRep,vec2f((dot(p,w)-o)*.0125,dot(p,vec2f(-w.y,w.x))*.0085+o*.0011),0.).r);}
