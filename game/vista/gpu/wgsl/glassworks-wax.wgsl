//#use glassworks-kilns
// The mouths of the kilns in the wet floor, and the night sky. A lamp is a point to the light on the bricks, but a mouth is as big as a door: the skin of water, broken up by every brick, draws it out into a long burning streak towards the eye
struct Wax3{d:vec3f,s:vec3f,c:vec3f}
fn waxes(px:vec2i,P:vec3f,N:vec3f,V:vec3f,nv:f32,f0:vec3f,a:f32,Nf:vec3f,nf:f32,fA:f32,fr:f32,rf:vec3f,clo:f32)->Wax3{var o=Wax3(vec3f(0.),vec3f(0.),vec3f(0.));if(fA<.03){return o;}
 /* a streak is long because water leans every way a little: what leans towards the fire is seen */let still=smoothstep(.20,.06,fr);let R=normalize(mix(rf,reflect(-V,normalize(Nf+vec3f(0.,.35,0.))),.35*(1.-still)));let fw=.05+.95*pow(1.-nf,5.);
 for(var k=0;k<3;k++){let D=L[k].p.xyz-P;let d2=dot(D,D);if(d2>150.||dot(D,MOUTH[k].d)>.3){continue;}let b=mix(.20,.035,still);let m=mouthSeen(k,P,R,b,mix(1.45,.05,still));if(m<=.002){continue;}let s=mix(.25,1.,shTap(k,P+N*.05,.06));o.c+=L[k].c.rgb*m*s*fw*fA*mix(2.5,.07,still)*sat(1.4-sqrt(d2)*.085);}
 /* the pale night over the open roof, spread out by every brick: strongest where the look is thrown towards the moon behind its clouds */let hall=smoothstep(13.4,11.5,abs(P.x));let e=noise(rf.xz/(rf.y+.4)*.11-F.uWd.xy*F.uTime*.0035);o.c+=F.uMoonCol*hall*smoothstep(.12,.6,rf.y)*(.034+.36*pow(sat(dot(rf,F.uMoonDir)),5.)*smoothstep(.25,.75,e.r*.6+e.g*.4))*fw*fA*mix(1.,.35,still)*3.6;
 return o;}
