// How much of a fire t metres away comes through her fog and steam: serpent-mist.wgsl left behind where on this ray they begin and where the middle of them lies. px: a pixel of the smaller picture the fire is drawn into, all: how many it has
@bind var tC:texture_2d<f32>;
@bind var tM:texture_2d<f32>;
fn before(px:vec2f,all:vec2f,t:f32)->f32{let q=vec2i(px/all*vec2f(textureDimensions(tC)));let m=textureLoad(tM,q,0).xy;if(m.x<=0.){return 1.;}return mix(1.,textureLoad(tC,q,0).a,smoothstep(m.x,max(2.*m.y-m.x,m.x+.3),t));}
