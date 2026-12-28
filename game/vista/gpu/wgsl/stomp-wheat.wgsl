// The hole of the Stomp as the wheat knows it (relic-stomp.js): every stalk goes with the slab its root is in. In the middle nearly all are torn out as the ground bursts, towards the rim one of three stays on its slab, and what was torn out comes up again while the ground closes
@bind var<uniform> Pit:array<vec4f,4>;// as in stomp.wgsl: x,y,z of his foot, T | turn, how wide the map is, 0: there is no hole | -, -, since the last picture, when it begins to heal
@bind var tPitI:texture_2d<f32>;// which slab a spot belongs to
@bindU var tPitM:texture_2d<f32>;// where each of them is: now, and a frame ago
fn pitBack(x:vec2f)->vec2f{let d=x-Pit[0].xz;return vec2f(d.x*Pit[1].x+d.y*Pit[1].y,d.y*Pit[1].x-d.x*Pit[1].y);}
// root of the stalk, its own number, 0 now or 1 a frame ago. x: its slab, -1 without. y: how much of it is there
fn pitAt(x:vec2f,own:f32,ago:i32)->vec2f{if(Pit[1].w<=0.){return vec2f(-1.,1.);}let l=pitBack(x);if(max(abs(l.x),abs(l.y))>Pit[1].z*.5-.1){return vec2f(-1.,1.);}let id=round(textureLoad(tPitI,vec2i(floor((l/Pit[1].z+.5)*vec2f(textureDimensions(tPitI)))),0).r*255.);if(id>200.){return vec2f(-1.,1.);}
 let T=Pit[0].w-f32(ago)*Pit[2].z;let r=length(l);let h=fract(own*17.31+.37);var s=1.;if(h<mix(1.02,.62,smoothstep(2.6,6.9,r))){let t=.17+r/24.;let b=Pit[2].w+.9+1.5*fract(own*71.7);s=max(1.-smoothstep(t,t+.09,T),smoothstep(b,b+1.9,T));}return vec2f(id,s);}
fn pitRide(p:vec3f,id:f32,ago:i32)->vec3f{let l=pitBack(p.xz);let q=vec4f(l.x,p.y-Pit[0].y,l.y,1.);let i=i32(id);let o=ago*3;return vec3f(dot(textureLoad(tPitM,vec2i(o,i),0),q),dot(textureLoad(tPitM,vec2i(o+1,i),0),q),dot(textureLoad(tPitM,vec2i(o+2,i),0),q));}
