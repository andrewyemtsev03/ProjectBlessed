// The ossuary has no window. Its roof is a tangle of roots with holes in it, laid by hand here: where on the floor the light of each hole lands (x, z), how wide it is, how strong. Night comes in through them along one line; a hundred small lamps light the rest.
// Stands in for thru.wgsl (ossuary.js), so that every shader that asks for the moon gets the holes
const HOLES=10;
const HOLE=array<vec4f,10>(vec4f(-5.2,-6.2,1.95,1.),vec4f(-2.3,-3.7,1.15,.62),vec4f(-7.6,-1.6,1.0,.40),vec4f(2.6,-6.6,.85,.26),vec4f(-3.6,2.4,1.45,.50),vec4f(4.6,-1.0,1.1,.34),vec4f(1.6,5.0,1.2,.36),vec4f(7.4,-4.6,.8,.20),vec4f(-6.4,6.2,.95,.24),vec4f(6.6,4.6,.9,.20));
// where on the floor the light that passes here ends up
fn landing(p:vec3f)->vec2f{return p.xz-F.uMoonDir.xz/F.uMoonDir.y*p.y;}
// every hole is ragged: threads of root run across it, and they stir a little
fn ragged(q:vec2f)->f32{let s=vec2f(sin(F.uTime*.23),cos(F.uTime*.19))*.004;let a=noise(q*.105+s).r;let b=noise(q.yx*.31+.4-s).g;return a*.58+b*.42;}
fn hole(q:vec2f,k:i32)->f32{let H=HOLE[k];let l=length(q-H.xy)/H.z;if(l>1.35){return 0.;}/* the lip of the hole is torn, and as far up as it is its edge comes down a hand wide, no wider */let g=ragged(q);let w=smoothstep(1.30,.55,l+(.5-g)*1.3);return .86*H.w*w*mix(.12,1.,roots(q))*(.50+.50*smoothstep(.36,.60,g+.1));}
// the same hole as it stands in the air before the wall of jars: soft, so that the jars stay what one looks at
fn holeSoft(q:vec2f,k:i32)->f32{let H=HOLE[k];let l=length(q-H.xy)/H.z;if(l>1.35){return 0.;}let w=smoothstep(1.35,.25,l);return H.w*w*smoothstep(.36,.60,ragged(q)+w*.16);}
// and across it hang the roots themselves, thick ones and threads: their shadows are what tells the eye that this light comes from above, through them
fn roots(q:vec2f)->f32{let s=vec2f(sin(F.uTime*.23),cos(F.uTime*.19))*.0016;let a=abs(noise(q*.071+s).r-.5);let b=abs(noise(q.yx*.133+.27-s).g-.5);return smoothstep(.008,.060,a)*smoothstep(.004,.040,b);}
fn cloud(p:vec3f)->f32{if(p.y>13.){return 1.;}let q=landing(p);let r=length(q);/* outside the hall, over the lip of the pit, the night falls where it likes */if(r>12.4){return .30*smoothstep(12.4,17.,r)*smoothstep(.30,.62,ragged(q*.7));}var c=0.;for(var k=0;k<HOLES;k++){c=max(c,hole(q,k));}return c;}
// the same holes in a polished floor: where the mirrored look goes up into the roof it finds pale rags of night between the roots. b: how blurred the mirror is
fn roofIn(p:vec3f,r:vec3f,b:f32)->f32{if(r.y<.08){return 0.;}let q=p.xz+r.xz/r.y*8.5;let s=vec2f(sin(F.uTime*.23),cos(F.uTime*.19))*.004;let l=2.6+b*4.5;let n=textureSampleLevel(tNoise,sRep,q*.041+s,l).r;let m=textureSampleLevel(tNoise,sRep,q.yx*.137+.2-s,l+1.).g;/* most of it over there where the big holes are */let w=smoothstep(14.,3.,length(q-vec2f(-3.,-11.)));return smoothstep(.56,.86,n*.70+m*.36+w*.055)*(.30+.70*w);}
fn moonHue(p:vec3f)->vec3f{return vec3f(1.);}
// what a look finds that leaves the stone: earth and roots, and between them a little night
fn sky(d:vec3f)->vec3f{return mix(F.uSkyH,F.uSkyZ,sat(d.y*1.2-.2))+F.uMoonCol*.016*smoothstep(.55,.98,dot(d,F.uMoonDir));}
// all lamps together, laid out in the room: xyz light by where it comes from, w all of it (wax-room.wgsl)
fn waxAt(p:vec3f)->vec4f{let u=(p-F.uWaxO.xyz)*F.uWaxS.xyz;if(any(u<vec3f(0.))||any(u>vec3f(1.))){return vec4f(0.);}return textureSampleLevel(tWax,sCla,u,0.)*(.84+.42*noise(p.xz*.043+vec2f(F.uTime*.031,-F.uTime*.023)).r);}
fn waxOn(p:vec3f,n:vec3f)->vec3f{let q=waxAt(p+n*.12);return F.uWaxC.rgb*(max(dot(q.xyz,n),0.)+max(q.w-length(q.xyz),0.)*.25);}
fn waxIn(p:vec3f)->vec3f{return F.uWaxC.rgb*waxAt(p).w;}
// The four strongest shafts stand in the room like pale lamps as long as themselves: dust sends their light sideways, on arches, piers and bones. It is what shows the carving where no lamp reaches. Irradiance over pi
fn aglow(p:vec3f,n:vec3f)->vec3f{var e=0.;let d=F.uMoonDir/F.uMoonDir.y;for(var i=0;i<4;i++){let H=HOLE[array<i32,4>(0,1,4,5)[i]];for(var k=0;k<2;k++){let v=vec3f(H.x,0.,H.y)+d*(2.1+3.6*f32(k))-p;let d2=dot(v,v);e+=H.w*H.z*sat(dot(n,v)/sqrt(d2)*.70+.30)/(d2+4.);}}/* and a breath of the night on whatever looks up */return F.uMoonCol*F.uGlint*(e*.30+mix(.080,.085,smoothstep(12.5,16.,length(p.xz)))*sat(n.y*.6+.4));}
