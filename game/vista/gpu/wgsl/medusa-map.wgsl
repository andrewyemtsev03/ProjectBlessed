//#use medusa-at
// How far each spot of the ground has turned to pale stone, 352 x 352 over 44 m. It climbs while her eyes lie on it, a little already while she winds up (from her feet outward, so the front is the clock), and crumbles by itself. dt is the game's: standing time, standing stone
@bindU var tO:texture_2d<f32>;
@bind var oN:texture_storage_2d<rgba16float,write>;
@compute @workgroup_size(8,8) fn main(@builtin(global_invocation_id) id:vec3u){let n=vec2f(textureDimensions(tO));if(any(vec2f(id.xy)>=n)){return;}let x=M.m.xy+(vec2f(id.xy)+.5)/n/M.m.z;let was=select(textureLoad(tO,vec2i(id.xy),0).rg,vec2f(0.),M.m.w>.5);var r=was.x;/* y: is it still in her light, or only what she left */let dt=M.w.w;
 var to=0.;let q=wedge(x);let on=M.s.w*smoothstep(-.02,.10,q.deep);to=max(to,on*sat(M.h.w)*1.);let front=M.h.x+(M.h.y-M.h.x)*M.h.z;to=max(to,on*.46*smoothstep(front,front-1.6,q.l)*step(.01,M.h.z));
 if(M.k.z>0.){let l=length(x-M.w.xy);let w=.28+.75*M.k.z;to=max(to,smoothstep(w,w*.55,l)*(.35+.65*M.k.z));}
 r=select(max(to,r-dt/1.15),min(to,r+dt/.42),to>r);textureStore(oN,vec2i(id.xy),vec4f(r,select(max(0.,was.y-dt/.30),1.,to>.01),0.,1.));}
