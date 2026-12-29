//#use shadow
// The frozen bodies once more, seen from the eye: which of them each pixel belongs to and how far off it is. The same corners as for the shadow maps
struct M{@builtin(position) p:vec4f,@location(0) @interpolate(flat) id:f32,@location(1) w:f32}
@vertex fn vMask(@builtin(vertex_index) v:u32,@builtin(instance_index) i:u32)->M{let s=v*O.k.x;var w=vec4f(pos[s],pos[s+1],pos[s+2],1.);if(O.k.y==1u){w=many[i]*w;}let c=E.m*vec4f((O.m*w).xyz,1.);return M(c,E.l.x,c.w);}
@fragment fn fMask(o:M)->@location(0) vec4f{return vec4f(o.id+1.,o.w,0.,0.);}
