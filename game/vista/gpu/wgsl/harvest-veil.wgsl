// puff-veil.wgsl while the Chaos Harvester strikes: dust is only as thick as Death and the wake of the blade leave room for (js/unique/harvester-fx.js: behind)
@bind var harvB:texture_2d<f32>;// the scythe
@bind var harvF:texture_2d<f32>;// the fire in its wake
fn puffVeil(p:vec4f)->f32{let u=p.xy/F.uOut;let c=(1.-sat(textureSampleLevel(harvB,sCla,u,0.).a))*(1.-sat(textureSampleLevel(harvF,sCla,u,0.).a));return c*c;}
