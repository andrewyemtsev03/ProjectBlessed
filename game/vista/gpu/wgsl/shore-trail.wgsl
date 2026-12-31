// The footprints of the Lost Shore (gpu/shore-trail.js): a strip of the map is wiped clean before new ground comes to lie in it.
@vertex fn vs(@builtin(vertex_index) v:u32)->@builtin(position) vec4f{return vec4f(f32(v&1u)*4.-1.,f32(v>>1u)*4.-1.,0.,1.);}
@fragment fn fs()->@location(0) vec4f{return vec4f(1.);}
