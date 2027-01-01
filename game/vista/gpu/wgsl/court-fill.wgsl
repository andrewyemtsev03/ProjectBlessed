// The light of the ground on whoever moves about in the court, under the name of wax-none.wgsl. The points of light (probes.wgsl) stand nearly a metre apart: good enough for a wall, too coarse for a man at the edge of the shade.
// So every spot on him looks for itself: twelve ways out of it, down to the sand or up to the sky. Sand in the sun sends its light back, sand in the shade next to nothing: the side he turns to the sun's patch glows, the other stays dark.
// It is nothing but the place's own light, gathered finely. No outline, no lamp that is not there: where no sun lies near him he stays as dark as the wall behind him.
// Who is meant, and how much of it he takes, says the fourth number of the third picture (Court.known in court.js); snow, which uses it elsewhere, never lies here
//#use see
struct Wax3{d:vec3f,s:vec3f,c:vec3f}
const SANDB=vec3f(.50,.285,.140);// what this ground gives back
const WAYS:i32=12;
const INSIDE=.30;// how much of the sky comes in through a roof that is cut away
// what the ground at a spot sends out: the sun it has, and a little of the sky
fn sent(x:vec3f)->vec3f{return SANDB*(F.uMoonCol*max(F.uMoonDir.y,0.)*moonTap(x+vec3f(0.,.05,0.))/PI+mix(F.uSkyH,F.uSkyZ,.5)*.22);}
fn waxes(px:vec2i,P:vec3f,N:vec3f,V:vec3f,nv:f32,f0:vec3f,a:f32,Nf:vec3f,nf:f32,fA:f32,fr:f32,rf:vec3f,clo:f32)->Wax3{let none=Wax3(vec3f(0.),vec3f(0.),vec3f(0.));let g=textureLoad(g2,px,0);let top=roof(P);let under=top>P.y+1.2;/* a roof over his head */
 // where court-open.js has cut a roof away for the eye, the sky looks in as well: what lies in the opening is not a black hole. Nobody sees it come, for outside the opening it is not there
 if(g.w<.1&&(F.uSeeD.z<=0.||!under)){return none;}var hole=0.;if(F.uSeeD.z>0.&&under){hole=seeHoles((vec2f(px)+.5)/F.uRes).x;}
 if(g.w<.1){let n=blue(px,21);var o=0.;for(var i=0;i<4;i++){let q=disk(i,4,n)*1.1;o+=step(P.y+1.2,roof(P+vec3f(q.x,0.,q.y)));}let l=length(P.xz-F.uSubj.xz);return Wax3(mix(F.uSkyH,F.uSkyZ,.35)*vec3f(1.16,.94,.72)*INSIDE*hole*o*.25*exp(-l*l*.16)*min(textureLoad(tAO,px/2,0).a,1.)*(.55+.45*N.y),vec3f(0.),vec3f(0.));}if(F.uSand.z<=0.){return none;}let y0=select(min(P.y,F.uSubj.y),top,top<=P.y+.06&&top>P.y-3.);let h=max(P.y-y0,.02);let ao=g.w*mix(.40,1.,min(textureLoad(tAO,px/2,0).a,1.))*mix(1.,g.z,.35);let up=select(1.,mix(.45,.9,hole),under);
 let B=basis(N);let n=blue(px,21);var d=vec3f(0.);
 for(var i=0;i<WAYS;i++){let q=disk(i,WAYS,n);let w=normalize(B.t*q.x+B.b*q.y+N*sqrt(max(1.-dot(q,q),0.)));if(w.y<-.04){let t=min(h/-w.y,9.);d+=sent(P+w*t);}else{d+=mix(F.uSkyH,F.uSkyZ,sqrt(sat(w.y)))*up*1.05*smoothstep(-.04,.5,w.y);}}
 d*=ao*F.uSand.z/f32(WAYS);
 // his cloak is cloth: with the sun behind it, it burns red from within where nothing of him stands in between
 // And whoever stands between the eye and the sun has it in the fringe of what he wears
 var fringe=vec3f(0.);if(F.uMoonDir.y>0.){let b=select(0.,sat(-dot(N,F.uMoonDir)*.8+.25)*clo*.22,clo>0.);let z=pow(1.-nv,2.6)*sat(.35-dot(V,F.uMoonDir))*.16;if(b+z>.004){let su=F.uMoonCol*moonTap(P+F.uMoonDir*.12+N*.05);d+=su*b;fringe=su*z*(f0*4.+.25);}}
 // seen edge on, cloth and leather mirror what lies behind him: bright ground there draws a thin line of its own light round the dark side
 let r=reflect(-V,N);var e=vec3f(0.);if(r.y<-.03){e=sent(P+r*min(h/-r.y,12.));}else{e=mix(F.uSkyH,F.uSkyZ,sat(r.y))*up*.5;}
 let k=pow(1.-nv,select(5.,3.2,clo>0.))*mix(.75,.30,sat(a*1.3));return Wax3(d,e*k*ao*F.uSand.w+fringe*g.w,vec3f(0.));}
