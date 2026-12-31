// The opening round the hero, and round an enemy beside him, where walls, timber and racks of a place stand before them (court-open.js). The cut itself is in material.js (surface({see:'place'}), hole): the same shape in the other language, change both.
// uSeeA, uSeeB: his feet and head on the picture, uSeeA.w his distance | uSeeC, uSeeD: the same of the enemy, uSeeC.z half his width, uSeeD.z, .w how far it is open for him, for the enemy | uSeeE: the metres its edge is torn by, which stay with the ground, metres in one picture height, half his width | uSeeG: 1 the enemy is so near that the two openings are one
// SEE_IN: so much of half its width is quite open; SEE_SOFT, SEE_RAG: how broad its edge is, how far torn, for one metre of half its width. A wider one keeps the same edge in metres
const SEE_IN=.62;const SEE_SOFT=1.33;const SEE_RAG=1.8;
fn seeWay(m:vec2f,A:vec2f,B:vec2f,k:vec2f,w:f32)->f32{let a=A*k;let e=B*k-a;let p=m-a;return length(p-e*sat(dot(p,e)/max(dot(e,e),1e-6)))/max(w,1e-4);}
fn seeCut(d:f32,n:f32,on:f32,w:f32)->f32{let s=min(1.,1.5/max(w*F.uSeeE.z,.1));return on*(1.-smoothstep(SEE_IN,SEE_IN+SEE_SOFT*s,d+n*s*smoothstep(.25,.95,d)+(1.-on)*.8));}
// at a spot of the picture: for him, for the enemy; whatever its distance
fn seeHoles(uv:vec2f)->vec2f{if(F.uSeeD.z<=0.&&F.uSeeD.w<=0.){return vec2f(0.);}let k=vec2f(F.uSeeA.z,1.);let m=uv*k;let d=seeWay(m,F.uSeeA.xy,F.uSeeB.xy,k,F.uSeeE.w);let e=min(seeWay(m,F.uSeeC.xy,F.uSeeD.xy,k,F.uSeeC.z),seeWay(m,(F.uSeeA.xy+F.uSeeB.xy)*.5,(F.uSeeC.xy+F.uSeeD.xy)*.5,k,max(F.uSeeC.z,F.uSeeE.w)*1.5)+(1.-F.uSeeG)*3.);if(min(d,e)>2.9){return vec2f(0.);}
 let q=(m-F.uSeeA.xy*k)*F.uSeeE.z+F.uSeeE.xy;let n=(textureSampleLevel(tNoise,sRep,q*.13,3.).r-.5)*SEE_RAG;return vec2f(seeCut(d,n,F.uSeeD.z,F.uSeeE.w),seeCut(e,n,F.uSeeD.w,F.uSeeC.z));}
// and for a thing there that is z from the eye: only what is nearer than they are, and not all at once
fn seeAt(h:vec2f,z:f32)->f32{return 1.-(1.-h.x*smoothstep(.20,.70,F.uSeeA.w-z))*(1.-h.y*smoothstep(.20,.70,F.uSeeC.w-z));}
// Whoever fights him, and posts and pillars (material.js, body: change both): a smooth round close about him from foot to head. x how far it is open there, y how far from the eye he himself is at that height
fn seeBody(uv:vec2f)->vec2f{let k=vec2f(F.uSeeA.z,1.);let a=F.uSeeA.xy*k;let e=F.uSeeB.xy*k-a;let p=uv*k-a;let t=clamp(dot(p,e)/max(dot(e,e),1e-6),-.6,1.6);return vec2f(1.-smoothstep(.62,1.5,length(p-e*sat(t))/max(F.uSeeB.z,1e-4)),F.uSeeA.w-(t*1.62-.45)*F.uSeeB.w);}
// how far a thing z from the eye is open. what: 2 of the place, 3 an enemy, 4 a post (what material.js told; 5 to 6 one that is open by itself, so far (material.js, open), 8 he himself)
fn seeOf(what:f32,h:vec2f,b:vec2f,z:f32)->f32{if(what<1.5||what>7.){return 0.;}if(what<2.5){return seeAt(h,z);}return b.x*smoothstep(.25,.65,b.y-z)*select(select(F.uSee.x,F.uSee.y,what<3.5),what-5.,what>4.5);}
