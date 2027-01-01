// The same for a country of kilometres: from the eye out and not from nought, so that it is as exact a kilometre from nought as beside it
fn worldAt(uv:vec2f,d:f32)->vec3f{return F.uCam+m3(F.uIV)*viewZ(uv,linZ(d));}
