// Ground that breaks into plates, or paving into slabs, under a warning: ground-mark.wgsl, lady-marks.wgsl, wheel-mark.wgsl. One net over the whole floor, so that two warnings that overlap break the same plates
// A broken net. xy what plate this is (two dice), z how far to where it ends, w how thick the seam may get there; n which way that is, all in the measures of u
struct Plate{at:vec4f,n:vec2f}

fn slabAt(u:vec2f)->Plate{let i=floor(u);let f=u-i;var best=9.;var r0=vec2f(0.);var g0=vec2f(0.);for(var y=-1;y<2;y++){for(var x=-1;x<2;x++){let g=vec2f(f32(x),f32(y));let r=g+.12+.76*hash22(i+g)-f;let d=dot(r,r);if(d<best){best=d;r0=r;g0=g;}}}
 var d=9.;var n=vec2f(0.,1.);var o=vec2f(0.);for(var y=-2;y<3;y++){for(var x=-2;x<3;x++){let g=g0+vec2f(f32(x),f32(y));if(x==0&&y==0){continue;}let r=g+.12+.76*hash22(i+g)-f;let v=r-r0;let e=dot(.5*(r+r0),v/length(v));if(e<d){d=e;n=v/length(v);o=g;}}}
 let c=i+g0;return Plate(vec4f(hash22(c+17.3),d,hash22((i+o)+c).x),n);}

