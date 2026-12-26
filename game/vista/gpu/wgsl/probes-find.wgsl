//#use rays
// Once at the start: which points of the grid are worth asking (near a surface, not inside the rock), and how open to the sky every triangle is, so that snow lies on the right ones
@bind var<storage,read_write> near:array<vec4f>;// per point: distance to the nearest surface, share of rays that see the back of one
@compute @workgroup_size(4,4,4) fn main(@builtin(global_invocation_id) id:vec3u){let n=vec3u(F.uGridN.xyz);if(any(id>=n)){return;}let at=F.uGridO+vec3f(id)*F.uGridC;var m=99.;var back=0.;
 for(var i=0u;i<40u;i++){let z=1.-2.*(f32(i)+.5)/40.;let r=sqrt(1.-z*z);let a=f32(i)*2.39996323;let d=vec3f(r*cos(a),z,r*sin(a));let h=trace(at,d,6.,false);if(h.i<0){continue;}m=min(m,h.t);let T=tris[h.i];if(dot(cross(T.e.xyz,T.f.xyz),d)>0.){back+=1./40.;}}
 near[(id.z*n.y+id.y)*n.x+id.x]=vec4f(m,back,0.,0.);}
