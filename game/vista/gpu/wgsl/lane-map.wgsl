// What has gone through the wheat, as two pictures of the field from above, 128 m wide, 12.5 cm a point (field-lane.js, written by lane.wgsl).
//  L  where it lies flat and which way: x, z, as long as it is flat (0..1) | how white with frost | how far burnt
//  Q  what passes: who pushes it aside just now, x, z | how hard it burns | how fresh the frost is
@bind var tLane:texture_2d<f32>;
@bind var tPass:texture_2d<f32>;
const LANE=128.;
fn laneAt(x:vec2f)->vec4f{return textureSampleLevel(tLane,sCla,x/LANE+.5,0.);}
fn passAt(x:vec2f)->vec4f{return textureSampleLevel(tPass,sCla,x/LANE+.5,0.);}
