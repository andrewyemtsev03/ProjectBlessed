//#use rays
// Mirrors. One ray per half size pixel, spread the way the surface is rough. It first runs over the screen, where everything is known in full detail, and where the screen ends it goes on through the
// shrine itself (rays.wgsl): what stands behind the camera or behind a wall still lies in the ice.
@bindU var hz:texture_2d<f32>;
@bind var hc:texture_2d<f32>;
@bind var hn:texture_2d<f32>;
@bind var g2:texture_2d<f32>;
@bind var g3:texture_2d<f32>;
@bind var tPrev:texture_2d<f32>;
@bind var oC:texture_storage_2d<rgba16float,write>;// light, 1/probability
@bind var oR:texture_storage_2d<rgba16float,write>;// direction, length of the way, roughness
override THIN:f32=0.;// a film that throws back less than this share of what it mirrors gets no ray: the soft light in the room stands in, as for rough things (pipeline.js, spare)
override EVERY:i32=0;// where that soft light is not what the film would show (the crypt's rocks lie under the open sky): it does get its ray, in one of so many pixels, 2 or 4, in turns, and the neighbours stand in
fn isHis(px:vec2i)->bool{let m=vec2i(F.uRes)-1;for(var i=0;i<4;i++){if(textureLoad(g3,min(px*2+vec2i(i&1,i>>1),m),0).w>=5.5){return true;}}return false;}// he (8), or what he holds (6)
fn vndf(V:vec3f,a:f32,u:vec2f)->vec3f{let Vh=normalize(vec3f(a*V.x,a*V.y,V.z));let ph=6.2831853*u.x;let z=(1.-u.y)*(1.+Vh.z)-Vh.z;let s=sqrt(sat(1.-z*z));let c=vec3f(s*cos(ph),s*sin(ph),z)+Vh;return normalize(vec3f(a*c.x,a*c.y,max(c.z,1e-4)));}/* Dupuy, Benyoub 2023 */
@compute @workgroup_size(8,8) fn main(@builtin(global_invocation_id) id:vec3u){let px=vec2i(id.xy);if(any(vec2f(px)>=F.uHalf)){return;}let z=textureLoad(hz,px,0).r;let s=textureLoad(hc,px,0);
 if(z>9e3||s.z>.52||s.w<.04){textureStore(oC,px,vec4f(0.));textureStore(oR,px,vec4f(0.,0.,0.,1.));return;}
 let uv=(vec2f(px)+.5)/F.uHalf;let P=(F.uIV*vec4f(viewZ(uv,z),1.)).xyz;if(P.y<F.uWater.x-.004){/* under water: pool.wgsl mirrors for it */textureStore(oC,px,vec4f(0.));textureStore(oR,px,vec4f(0.,0.,0.,1.));return;}let V=normalize(F.uCam-P);let N=octD(s.xy);let G=octD(textureLoad(hn,px,0).xy);if(THIN>0.&&s.w<.999&&(.05+.95*pow(1.-max(dot(N,V),.03),5.))*s.w<THIN&&(EVERY<2||((px.x+px.y+i32(F.uFrame))&1)==1||(EVERY>2&&((px.x+(i32(F.uFrame)>>1))&1)==1))){textureStore(oC,px,vec4f(0.));textureStore(oR,px,vec4f(0.,0.,0.,1.));return;}let a=max(s.z*s.z,.0008);
 let B=basis(N);let vl=vec3f(dot(V,B.t),dot(V,B.b),max(dot(V,N),.02));var u=vec2f(blue(px,3),blue(px,9)*.88);var H=vec3f(0.,0.,1.);if(s.z>.07){H=vndf(vl,a,u);}let hw=normalize(B.t*H.x+B.b*H.y+N*H.z);var R=reflect(-V,hw);if(dot(R,G)<.01){R=normalize(R+G*(.02-dot(R,G)));}
 let nh=max(H.z,1e-3);let pdf=max(D_GGX(nh,a)/(4.*max(vl.z*2.,.1)),1e-3);
 var c=vec3f(0.);var t=40.;var hit=false;
 // over the screen, evenly in pixels
 {let O=P+N*(.006+z*.0012);let q0=F.uVP*vec4f(O,1.);let vr=(F.uV*vec4f(R,0.)).z;let len=select(24.,min(24.,(z-F.uNear*2.)/max(vr,1e-4)),vr>0.);let q1=F.uVP*vec4f(O+R*len,1.);let k0=1./q0.w;let k1=1./q1.w;let a0=vec3f(uvOf(q0),k0);let d=vec3f(uvOf(q1),k1)-a0;var cl=1.;if(d.x>0.){cl=min(cl,(1.-a0.x)/d.x);}else{cl=min(cl,-a0.x/min(d.x,-1e-6));}if(d.y>0.){cl=min(cl,(1.-a0.y)/d.y);}else{cl=min(cl,-a0.y/min(d.y,-1e-6));}
  let D=d*cl;let n=i32(clamp(length(D.xy*F.uHalf)*.42,6.,F.uQ.z));let j=blue(px,4);var tp=0.;for(var i=0;i<n;i++){var q=(f32(i)+.25+j*.75)/f32(n);q*=mix(q,1.,.5);let w=a0+D*q;let sz=textureLoad(hz,vec2i(w.xy*F.uHalf),0).r;let rz=1./w.z;let pz=1./(a0.z+D.z*tp);
   if(sz<9e3&&rz>sz&&min(pz,rz)<sz+.10+sz*.02+abs(rz-pz)*.5){var lo=tp;var hi=q;for(var k=0;k<5;k++){let m=(lo+hi)*.5;let e=a0+D*m;if(1./e.z>textureLoad(hz,vec2i(e.xy*F.uHalf),0).r){hi=m;}else{lo=m;}}let e=a0+D*hi;let y=textureLoad(hz,vec2i(e.xy*F.uHalf),0).r;
    if(abs(1./e.z-y)<.03+y*.006+abs(rz-pz)*.05){let Q=(F.uIV*vec4f(viewZ(e.xy,y),1.)).xyz;let sn=octD(textureLoad(hn,vec2i(e.xy*F.uHalf),0).xy);if(dot(sn,R)<.15){let vv=textureLoad(g2,vec2i(e.xy*F.uRes),0).xy;c=textureSampleLevel(tPrev,sCla,e.xy-vv,0.).rgb;t=length(Q-P);hit=F.uCut<.5;break;}}}tp=q;}}
 if(!hit){/* the screen does not know: ask the stone. Where the mirror is blurred anyway, every other frame, and the neighbours stand in. What lies farther than 11 metres is night, and a mirror rougher than .3 shows no shapes: the light in the room will do */if(s.z>.06&&((px.x+px.y+i32(F.uFrame))&1)==1){textureStore(oC,px,vec4f(0.));textureStore(oR,px,vec4f(0.,0.,0.,s.z));return;}
  if(F.uQ2.w>.5&&s.z<.30){let h=trace(P+G*.02+R*.02,R,11.,false);if(h.i<0){c=sky(R);t=30.;}else{t=h.t;let q=P+G*.02+R*(.02+t);let w=F.uVPn*vec4f(q,1.);let e=uvOf(w);/* seen in the last picture after all? */let y=textureLoad(hz,vec2i(e*F.uHalf),0).r;c=radiance(h,P+G*.02+R*.02,R);
   if(w.w>0.&&all(e>vec2f(.01))&&all(e<vec2f(.99))&&abs(y-w.w)<.05+w.w*.006&&F.uCut<.5){let sn=octD(textureLoad(hn,vec2i(e*F.uHalf),0).xy);if(dot(sn,R)<.1){let vv=textureLoad(g2,vec2i(e*F.uRes),0).xy;c=textureSampleLevel(tPrev,sCla,e-vv,0.).rgb;}}}}
  else{c=bounceAt(P,R,V,isHis(px)).rgb;t=2.;}}
 c*=min(1.,14./max(luma(c),1e-4));textureStore(oC,px,ok4(vec4f(c,1./pdf)));textureStore(oR,px,vec4f(octE(R),min(t,60.),s.z));}
