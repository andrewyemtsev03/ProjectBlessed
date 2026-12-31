//#use common moon-tap
// How much of the sun reaches an animal: five spots about a place, asked of the same shadow picture as the light itself. gpu/foes/flyer-shade.js
@bind var<storage,read> P:array<vec4f>;// a place, and how far about it
@bind var<storage,read_write> oS:array<f32>;
@compute @workgroup_size(32) fn main(@builtin(local_invocation_index) i:u32){let q=P[i];if(q.w<=0.||F.uMoonCol.y<=0.){oS[i]=0.;return;}var s=moonTap(q.xyz);for(var k=0;k<4;k++){let a=f32(k)*1.5708;s+=moonTap(q.xyz+vec3f(cos(a),0.,sin(a))*q.w);}oS[i]=s*.2;}
