//#use common
//#use see
// join.wgsl for the pictures in which something stands open round the hero: a wall, a pillar, an enemy (see-fade.js). material.js cuts the opening grain by grain, so that it and what lies behind it stand side by side in the picture; here, after the light, they are told apart again and laid over each other as if the wall were thinner there.
// Without this the edge is a sieve while he walks, and a ring of dots while he stands
@bind var tNow:texture_2d<f32>;
@bind var tVol:texture_2d<f32>;
@bindU var tZ:texture_2d<f32>;
@bind var tD:texture_depth_2d;
@bind var g3:texture_2d<f32>;
@bind var oC:texture_storage_2d<rgba16float,write>;
@bind var tOver:texture_2d<f32>;// the mark on the ground a great beast opens over (see-mark.js)
@bind var tHim:texture_depth_2d;// he alone (see-fade.js: him)
override BIG:bool=false;// one of them is in the picture (see-fade.js)
@bind var oD:texture_storage_2d<r32float,write>;// one clear distance for every spot of the edge (see-depth.wgsl); 0: leave it as it is
var<private> thin:f32=1.;// how much of the glow in the air before him is left (js/fight-look.js: air)
fn plain(p:vec2i,z:f32,c:vec3f){textureStore(oC,p,vec4f(air(p,z,c),1.));textureStore(oD,p,vec4f(0.));}
fn air(p:vec2i,z:f32,c:vec3f)->vec3f{let q=(vec2f(p)+.5)/F.uRes*F.uAirR-.5;let b=vec2i(floor(q));let f=fract(q);let mx=vec2i(F.uAirR)-1;var v=vec4f(0.);var w=0.;
 for(var k=0;k<4;k++){let o=vec2i(k&1,k>>1);let t=clamp(b+o,vec2i(0),mx);var g=select(1.-f.x,f.x,o.x==1)*select(1.-f.y,f.y,o.y==1)+.002;g/=.02+abs(min(textureLoad(tZ,t,0).r,400.)-z)/z;v+=textureLoad(tVol,t,0)*g;w+=g;}v/=w;return c*v.a+v.rgb*thin;}
// what stands right before a lamp of the body that opens is far too bright for the eye that looks through it: it is held back as an eye does it, brightness only, so that red stays red. It is the light all about that is held back and not each stone by itself: else bricks beside the lamp run together into one flat patch, and the folds of his coat too
fn lit(c:vec3f)->f32{return max(luma(c),max(c.r,max(c.g,c.b))*.45);}
// how bright it is about here: on him, or on what lies behind him. Whoever stands open is left out
fn about(p:vec2i,he:bool)->f32{let R=F.uSeeB.z*F.uRes.y*.55;let mx=vec2i(F.uRes)-1;var s=0.;var n=0.;for(var i=0;i<20;i++){let k=sqrt((f32(i)+.5)/20.);let a=f32(i)*2.399963;let q=clamp(p+vec2i(vec2f(cos(a),sin(a))*k*R),vec2i(0),mx);let m=textureLoad(g3,q,0).w;if(select(m>2.5,m<7.5,he)){continue;}let w=exp(-k*k*1.6);s+=log(clamp(lit(textureLoad(tNow,q,0).rgb),1e-3,60.))*w;n+=w;}return select(lit(textureLoad(tNow,p,0).rgb),exp(s/max(n,1e-4)),n>.01);}
fn held(p:vec2i,c:vec3f,k:f32,he:f32)->vec3f{if(k<=.001){return c;}let L=max(about(p,he>.5),1e-3);let l=max(lit(c),1e-4);let o=max(L-.02,0.);let r=l/L;let to=(min(L,.02)+o/(1.+o*30.))*1.25*pow(r,.9)/(1.+.25*r);return c*mix(1.,min(to/l,1.),k*smoothstep(.015,.06,max(L,l)));}
fn air1(p:vec2i,z:f32,c:vec3f)->vec3f{thin=1.;return air(p,z,c);}
// the body laid over what lies behind it as the eye weighs light, by how many times brighter: added up plainly, half a dark flank before bright sand is no more than a breath of it, and half a bright stone hides him
fn veil(b:vec3f,f:vec3f,a:f32)->vec3f{let o=vec3f(.004);let r=max(exp2(mix(log2(max(b,vec3f(0.))+o),log2(max(f,vec3f(0.))+o),a))-o,vec3f(0.));/* but where it is dim behind a dark body, added up plainly and only half of it: else the little light there is about him is gone */let l=luma(b);return mix(r,mix(b,f,a*.5),(1.-smoothstep(.02,.1,l))*smoothstep(0.,.5,1.-luma(f)/max(l,1e-4)));}
// how far a great beast is open over the mark at this spot of the picture: x there on the ground, y how far from the eye the ground is. material.js, over: change both
fn overAt(uv:vec2f)->vec2f{if(F.uOver.w<=0.){return vec2f(0.);}let w=worldAt(uv,.5)-F.uCam;if(w.y>-1e-5){return vec2f(0.);}let g=F.uCam+w*((F.uOver.y-F.uCam.y)/w.y);let e=g.xz-F.uOver.xz;let q=(vec2f(e.x*F.uOverA.y-e.y*F.uOverA.x,e.x*F.uOverA.x+e.y*F.uOverA.y)-F.uOverB.xy)*F.uOverB.zw;return vec2f(textureSampleLevel(tOver,sCla,q,0.).r*F.uOver.w,-(F.uV*vec4f(g,1.)).z);}
// how far a body z from the eye is open over his own shape. what: as in see.wgsl. material.js, shape: change both
fn heAt(q:vec2i,what:f32,z:f32)->f32{if(what<2.5||what>7.||(what>3.5&&what<4.5)){return 0.;}let d=textureLoad(tHim,q,0);if(d>=1.){return 0.;}return .84*smoothstep(0.,.05,linZ(d)-z)*smoothstep(0.,.5,select(F.uSee.y,what-5.,what>4.5&&what<6.4));}
fn heNear(p:vec2i)->bool{let m=vec2i(F.uRes)-1;for(var i=0;i<9;i++){if(textureLoad(tHim,clamp(p+vec2i(i%3-1,i/3-1)*2,vec2i(0),m),0)<1.){return true;}}return false;}
// the grain material.js cut with
fn grain(p:vec2i)->f32{let b=textureLoad(tBlue,(p+vec2i(322,518))&vec2i(63),0).r;return fract(b+(F.uFrame+98.)*.61803399)*.98+.01;}
@compute @workgroup_size(8,8) fn main(@builtin(global_invocation_id) id:vec3u){let p=vec2i(id.xy);if(any(vec2f(p)>=F.uRes)){return;}let c=textureLoad(tNow,p,0).rgb;let z=min(linZ(textureLoad(tD,p,0)),400.);
 let uv=(vec2f(p)+.5)/F.uRes;let H=seeHoles(uv);let B=seeBody(uv);var V=vec3f(0.);var O=vec2f(0.);if(BIG){V=seeVast(uv);O=overAt(uv);}if(max(max(max(H.x,H.y),max(B.x,B.y*step(.004,F.uSee.x))),max(V.x,O.x))<.004&&!heNear(p)){plain(p,z,c);return;}
 let k=F.uSee.w*smoothstep(0.,.30,B.x);thin=1.-k;/* all of it at once: else a bright ring is left round the edge */let mx=vec2i(F.uRes)-1;var f=vec4f(0.);var b=vec4f(0.);var fz=0.;var fh=0.;var bz=0.;var him=0.;var here=0.;var free:array<vec2f,25>;
 for(var i=0;i<25;i++){let o=vec2i(i%5-2,i/5-2);let q=clamp(p+o,vec2i(0),mx);let zq=min(linZ(textureLoad(tD,q,0)),400.);let r=f32(dot(o,o));let w=exp(-r*1.2);let near=exp(-r*.30);let a=vec4f(min(textureLoad(tNow,q,0).rgb,vec3f(60.)),1.)*w;
  let mk=textureLoad(g3,q,0).w;var hq=seeOf(mk,H,B,zq);if(BIG&&mk>6.4&&mk<6.9){hq=(1.-(mk-6.5)*1.6/* its thin tail opens less: thin() in material.js */)*max(V.x*smoothstep(.12,.42,V.z-zq)*F.uSee.y,O.x*smoothstep(.70,2.00,O.y-zq));}hq=max(hq,heAt(q,mk,zq));if(hq>.003){f+=a;fz+=zq*w;fh+=hq*w;here+=near;free[i]=vec2f(0.);}else{b+=a;him+=w*step(7.5,mk);bz+=zq*w;free[i]=vec2f(near,grain(q));}}
 if(f.a<=0.||b.a<=0.){/* wholly open: only he and what lies behind is left */plain(p,z,select(c,held(p,c,k*step(f.a,0.),him/max(b.a,1e-4)),f.a<=0.));return;}fz/=f.a;bz/=b.a;
 // how much of the spot the wall covers: it is there where it was let stand. Where it would have been let stand and is not, there is none
 let h=fh/f.a;var none=0.;for(var i=0;i<25;i++){none+=free[i].x*step(h+.02,free[i].y);}
 /* no veil on him himself, only on the ground beside him */let a=(1.-h)*here/(here+none)*(1.-him/b.a);textureStore(oC,p,vec4f(veil(air(p,bz,held(p,b.rgb/b.a,k,him/b.a)),air1(p,fz,f.rgb/f.a),a),1.));/* from the one to the other as softly as the picture: else dust, drawn later, fills the opening and ends at a line */textureStore(oD,p,vec4f((F.uFar-F.uNear*F.uFar/mix(bz,fz,select(a,smoothstep(.60,.95,a),BIG/* under a great beast the arc of his blade and his fire are seen as he is: wherever it is thin */)))/(F.uFar-F.uNear)));}
