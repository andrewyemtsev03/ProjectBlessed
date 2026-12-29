//#use common
// Gathers a noisy picture over the last frames. Follows what moved, throws out what was not there, and keeps the old within the range of the new
@bind var tNow:texture_2d<f32>;
@bind var tHis:texture_2d<f32>;
@bindU var tHisZ:texture_2d<f32>;
@bindU var tZ:texture_2d<f32>;
@bind var g2:texture_2d<f32>;
@bind var oC:texture_storage_2d<rgba16float,write>;
@bind var oZ:texture_storage_2d<rg32float,write>;
@bind var<uniform> A:vec4f;// how much is kept at most, how far the old may stray, 1: a mirror (moves with what it shows), -
@bind var tRay:texture_2d<f32>;
@compute @workgroup_size(8,8) fn main(@builtin(global_invocation_id) id:vec3u){let p=vec2i(id.xy);let sz=vec2i(textureDimensions(tNow));if(any(p>=sz)){return;}let uv=(vec2f(p)+.5)/vec2f(sz);let c=textureLoad(tNow,p,0);let zs=vec2f(textureDimensions(tZ));let z=textureLoad(tZ,vec2i(uv*zs),0).r;
 var m=c;var m2=c*c;var n=1.;for(var y=-1;y<=1;y++){for(var x=-1;x<=1;x++){if(x==0&&y==0){continue;}let q=textureLoad(tNow,clamp(p+vec2i(x,y),vec2i(0),sz-1),0);m+=q;m2+=q*q;n+=1.;}}m/=n;/* no mirror here nor beside it: two thirds of the snow. There is nothing to remember */if(A.z>.5&&all(m2==vec4f(0.))){textureStore(oC,p,vec4f(0.));textureStore(oZ,p,vec4f(z,64.,0.,0.));return;}let sd=sqrt(max(m2/n-m*m,vec4f(0.)));
 var pv=uv-textureLoad(g2,vec2i(uv*F.uRes),0).xy;var pz=z;
 if(z<9e3){let W=(F.uIV*vec4f(viewZ(uv,z),1.)).xyz;if(A.z>.5){let r=textureLoad(tRay,vec2i(uv*vec2f(textureDimensions(tRay))),0);/* rough mirrors move with the surface, clear ones with the picture behind them */let k=smoothstep(.22,.06,r.w);if(k>0.){let q=F.uPVPn*vec4f(W+normalize(W-F.uCam)*r.z*k,1.);let b=F.uVPn*vec4f(W+normalize(W-F.uCam)*r.z*k,1.);pv=uv-(uvOf(b)-uvOf(q));}}}
 let hs=vec2f(textureDimensions(tHis));var h=vec4f(0.);var hw=0.;var age=0.;if(all(pv>vec2f(0.))&&all(pv<vec2f(1.))&&F.uCut<.5){let q=pv*hs-.5;let b=vec2i(floor(q));let f=fract(q);for(var k=0;k<4;k++){let o=vec2i(k&1,k>>1);let t=clamp(b+o,vec2i(0),vec2i(hs)-1);let d=textureLoad(tHisZ,t,0).rg;var w=select(1.-f.x,f.x,o.x==1)*select(1.-f.y,f.y,o.y==1);w*=step(abs(d.x-pz),pz*.04+.03);h+=textureLoad(tHis,t,0)*w;age+=d.y*w;hw+=w;}}
 var o=c;var a=1.;if(hw>.02){h/=hw;a=min(age/hw+1.,64.);let e=sd*A.y*mix(1.,2.5,smoothstep(0.,24.,a))+abs(m)*.02+1e-5;let g=clamp(h,m-e,m+e);o=mix(g,c,max(1./a,1.-A.x));}
 textureStore(oC,p,ok4(o));textureStore(oZ,p,vec4f(z,a,0.,0.));}
