//#use sprite
// Death is walked through on every other pixel only, as on the black squares of a chessboard (harvest-death.wgsl: `at`). Here the white ones are filled in from the four beside them, along the way in which those differ least, so that edges stay sharp.
// And how far away everything is, Death with it: he writes no depth of his own, and the dust and splinters of the fight (fight-fx.js) would be drawn over him wherever they fly. NEAR metres before him they give way as well
@bind var tB:texture_2d<f32>;
@bind var tZ:texture_2d<f32>;
const NEAR=1.1;
struct Out{@location(0) c:vec4f,@location(1) z:vec4f,@builtin(frag_depth) d:f32}
@vertex fn vs(@builtin(vertex_index) v:u32)->@builtin(position) vec4f{return vec4f(f32((v<<1u)&2u)*2.-1.,f32(v&2u)*2.-1.,0.,1.);}
@fragment fn fs(@builtin(position) p:vec4f)->Out{let i=vec2i(p.xy);let m=vec2i(textureDimensions(tB))-1;let o=i.y&1;let k=i.x-o;let x=clamp(k>>1u,0,m.x);var c:vec4f;var b:vec4f;
 if((k&1)==0){c=textureLoad(tB,vec2i(x,i.y),0);b=textureLoad(tZ,vec2i(x,i.y),0);}
 else{let l=vec2i(x,i.y);let r=vec2i(min(x+1,m.x),i.y);let q=clamp((i.x-(1-o))>>1u,0,m.x);let u=vec2i(q,max(i.y-1,0));let d=vec2i(q,min(i.y+1,m.y));let cl=textureLoad(tB,l,0);let cr=textureLoad(tB,r,0);let cu=textureLoad(tB,u,0);let cd=textureLoad(tB,d,0);let h=abs(cl-cr);let v=abs(cu-cd);let H_=max(max(h.x,h.y),h.z)*3.+h.a+.004;let V_=max(max(v.x,v.y),v.z)*3.+v.a+.004;let w=V_*V_/(H_*H_+V_*V_);
  c=mix((cu+cd)*.5,(cl+cr)*.5,w);b=mix((textureLoad(tZ,u,0)+textureLoad(tZ,d,0))*.5,(textureLoad(tZ,l,0)+textureLoad(tZ,r,0))*.5,w);}
 let d0=textureLoad(tD,i,0);var d=d0;if(b.a>=.45){let n=(p.xy/F.uRes*2.-1.)*vec2f(1.,-1.);let v=vec3f(n.x/F.uP[0].x,n.y/F.uP[1].y,-1.);let z=max(b.r/b.a/length(v)-NEAR,F.uNear*2.);d=min(d0,(F.uFar-F.uNear*F.uFar/z)/(F.uFar-F.uNear));}
 return Out(c,b,d);}
