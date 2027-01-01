//#use scorpion-at
// Two shadows the sun's map does not hold, taken out of the lit picture: that of her tail as long as no real one stands there, and that of the raised sand. Only where the sun shines and on what faces it; what lies in shade already does not get darker
//  the tail is a chain of rods seen from the sun: whatever it falls on, floor, ridge or hero, is cut by the same rods. Its edge is as soft as the sun is wide, so it hardens as the sting comes down
@bind var tD:texture_depth_2d;
@bind var g0:texture_2d<f32>;
@bind var g1:texture_2d<f32>;
@bind var tH:texture_2d<f32>;
@vertex fn vs(@builtin(vertex_index) v:u32)->@builtin(position) vec4f{return vec4f(f32((v<<1u)&2u)*2.-1.,f32(v&2u)*2.-1.,0.,1.);}
@fragment fn fs(@builtin(position) q:vec4f)->@location(0) vec4f{let px=vec2i(q.xy);let d=textureLoad(tD,px,0);if(d>=1.){discard;}let P=worldAt(q.xy/F.uRes,d);let L=F.uMoonDir;let nl=dot(octD(textureLoad(g1,px,0).xy),L);if(nl<=0.||L.y<.03){discard;}var s=0.;
 let n=i32(M.n.x);if(n>1){let B=basis(L);for(var i=0;i<n-1;i++){let a=M.j[i];let b=M.j[i+1];if(b.w<0.){continue;}let A=vec2f(dot(a.xyz-P,B.t),dot(a.xyz-P,B.b));let D=vec2f(dot(b.xyz-P,B.t),dot(b.xyz-P,B.b))-A;let u=sat(-dot(A,D)/max(dot(D,D),1e-6));let up=dot(mix(a.xyz,b.xyz,u)-P,L);if(up<.02){continue;}
   /* a joint is thick, the place between two is not */let bead=1.-.22*select(cos(6.2832*u)*.5+.5,0.,i>=n-3||n>10);let r=mix(abs(a.w),b.w,u)*bead;let w=max(up*F.uMoonSoft*1.4,.012);s=max(s,smoothstep(r+w,r-w,length(A+D*u)));}}
 if(M.m.w>.5&&P.y<2.2){let far=.95/max(L.y,.12)*1.;let dir=normalize(L.xz);let slope=L.y/max(length(L.xz),1e-3);let j=blue(px,33);let low=sc_floorAt(P.xz);/* over the low stones that is the ramp he steps up on, half a metre round each of them and never drawn: the sand below it is not in its shade */let base=min(low,P.y+.006);if(low>-900.&&P.y-base<1.2){var o=0.;for(var i=0;i<14;i++){let l=min(far,2.6)*pow((f32(i)+j)/14.,1.4)+.03;let x=P.xz+dir*l;let top=base-.006+textureSampleLevel(tH,sCla,(x-M.m.xy)*M.m.z,0.).r;let over=top-(P.y+l*slope);o=max(o,smoothstep(.012,.05+l*.02,over));}s=max(s,o*.96);}}
 if(s<=.004){discard;}let lit=moonTap(P+vec3f(0.,.03,0.));/* he stands in it, but he is not lost in it */let him=smoothstep(1.1,.5,length(P.xz-F.uSubj.xz))*smoothstep(.05,.25,P.y-F.uSubj.y);let k=s*lit*smoothstep(0.,.10,nl)*(1.-.45*him);let al=textureLoad(g0,px,0).rgb;
 /* what the sky and the warm ground still give there, as in the place's own shadows */return vec4f(al*al*luma(F.uMoonCol)*vec3f(.027,.0145,.009)*k,k*.94);}
