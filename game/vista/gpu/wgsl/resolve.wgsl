//#use common
// Every full pixel gathers the mirror rays of its neighbours that fit its own surface. a: how much of a mirror there is
@bindU var hz:texture_2d<f32>;
@bind var tD:texture_depth_2d;
@bind var g1:texture_2d<f32>;
@bind var g4:texture_2d<f32>;
@bind var tC:texture_2d<f32>;
@bind var tR:texture_2d<f32>;
@bind var oC:texture_storage_2d<rgba16float,write>;
@compute @workgroup_size(8,8) fn main(@builtin(global_invocation_id) id:vec3u){let p=vec2i(id.xy);if(any(vec2f(p)>=F.uRes)){return;}let d=textureLoad(tD,p,0);if(d>=1.){textureStore(oC,p,vec4f(0.));return;}let f=textureLoad(g4,p,0);let b=textureLoad(g1,p,0);let film=f.w>.04;let ro=select(b.z,f.z,film);if(ro>.52){textureStore(oC,p,vec4f(0.));return;}
 let N=octD(select(b.xy,f.xy*2.-1.,film));let uv=(vec2f(p)+.5)/F.uRes;let P=worldAt(uv,d);let V=normalize(F.uCam-P);let nv=max(dot(N,V),.03);let a=max(ro*ro,.002);let z=linZ(d);let an=blue(p,6)*6.2831853;let cs=vec2f(cos(an),sin(an));let sp=mix(.7,2.6,sat(ro*2.6));let base=uv*F.uHalf;var s=vec3f(0.);var w=0.;
 for(var i=0;i<6;i++){var o=vec2f(0.);if(i>0){let e=f32(i-1)*2.39996;o=vec2f(cos(e),sin(e))*sqrt(f32(i)/5.)*sp;o=vec2f(o.x*cs.x-o.y*cs.y,o.x*cs.y+o.y*cs.x);}let q=vec2i(base+o);if(any(q<vec2i(0))||any(vec2f(q)>=F.uHalf)){continue;}let r=textureLoad(tR,q,0);if(r.z<=0.){continue;}if(abs(textureLoad(hz,q,0).r-z)>z*.02+.03){continue;}
  let c=textureLoad(tC,q,0);let L=octD(r.xy);let nl=dot(N,L);if(nl<=0.){continue;}let H=normalize(L+V);var k=min(D_GGX(sat(dot(N,H)),max(a,.012))*V_Smith(nv,nl,a)*nl*c.a,6.)+2e-3;k/=1.+luma(c.rgb)*.12;s+=c.rgb*k;w+=k;}
 textureStore(oC,p,ok4(vec4f(s/max(w,1e-5),select(0.,1.,w>0.)*smoothstep(.52,.40,ro))));}
