// The light the ground of the open country throws on whoever stands on it, under the name of wax-none.wgsl: gathered as on the Lost Shore (shore-fill.wgsl), but with the colour of the ground he stands on just now (F.uBankD, gpu/wild/wild.js: ambient) and not of pale sand
// Every spot on him looks for itself: twelve ways out of it, down to the ground or up to the sky. Who is meant, and how much of it he takes, says the fourth number of the third picture (Wild.known)
struct Wax3{d:vec3f,s:vec3f,c:vec3f}
const WAYS:i32=12;
// what the ground at a spot sends out: the sun it has, and a little of the sky
fn sent(x:vec3f)->vec3f{return F.uBankD*(F.uMoonCol*max(F.uMoonDir.y,0.)*moonTap(x+vec3f(0.,.05,0.))/PI+mix(F.uSkyH,F.uSkyZ,.5)*.22);}
fn waxes(px:vec2i,P:vec3f,N:vec3f,V:vec3f,nv:f32,f0:vec3f,a:f32,Nf:vec3f,nf:f32,fA:f32,fr:f32,rf:vec3f,clo:f32)->Wax3{let none=Wax3(vec3f(0.),vec3f(0.),vec3f(0.));let g=textureLoad(g2,px,0);let top=roof(P);let under=top>P.y+1.2;/* a roof over his head */
 if(g.w<.1||F.uSand.z<=0.){return none;}let y0=select(min(P.y,F.uSubj.y),top,top<=P.y+.06&&top>P.y-3.);let h=max(P.y-y0,.02);let ao=g.w*min(textureLoad(tAO,px/2,0).a,1.)*mix(1.,g.z,.6);let up=select(1.,.45,under);
 let B=basis(N);let n=blue(px,21);var d=vec3f(0.);
 for(var i=0;i<WAYS;i++){let q=disk(i,WAYS,n);let w=normalize(B.t*q.x+B.b*q.y+N*sqrt(max(1.-dot(q,q),0.)));if(w.y<-.04){let t=min(h/-w.y,9.);d+=sent(P+w*t);}else{d+=mix(F.uSkyH,F.uSkyZ,sqrt(sat(w.y)))*up*1.05*smoothstep(-.04,.5,w.y);}}
 d*=ao*F.uSand.z/f32(WAYS);
 // seen edge on, cloth and leather mirror what lies behind him: bright ground there draws a thin line of its own light round the dark side
 let r=reflect(-V,N);var e=vec3f(0.);if(r.y<-.03){e=sent(P+r*min(h/-r.y,12.));}else{e=mix(F.uSkyH,F.uSkyZ,sat(r.y))*up*.5;}
 let k=pow(1.-nv,select(5.,3.2,clo>0.))*mix(.75,.30,sat(a*1.3));return Wax3(d,e*k*ao*F.uSand.w,vec3f(0.));}
