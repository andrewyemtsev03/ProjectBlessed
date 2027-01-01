//#use rays
// gi.wgsl as it was on 2 January 2027, for the open country, with one thing more: beyond the window of points that goes along with him (gpu/wild/probes.js) the outermost points no longer lend their light to what stands farther off. They know it up to a man's height only, and every far trunk had a pale foot with an edge ruled across it. There the sky and the ground round about take over (wild-thru.wgsl)
// The light nobody aimed: what the points of light know (rays.wgsl), and on top of it, from the screen, the close quarters no grid can see. Around every spot a half circle of 32 sectors per slice is
// filled by whatever stands before it; sectors that fill show its light, sectors that stay open let the room's light in (visibility bitmasks, Therrien 2023)
@bindU var hz:texture_2d<f32>;
@bind var hn:texture_2d<f32>;
@bind var g2:texture_2d<f32>;
@bind var g3:texture_2d<f32>;
@bind var tPrev:texture_2d<f32>;
@bind var oA:texture_storage_2d<rgba16float,write>;// near light, how open
@bind var oS:texture_storage_2d<rgba16float,write>;// the room's light: brightness by direction
@bind var oC:texture_storage_2d<rgba16float,write>;// and its colour
fn isHis(px:vec2i)->bool{let m=vec2i(F.uRes)-1;for(var i=0;i<4;i++){if(textureLoad(g3,min(px*2+vec2i(i&1,i>>1),m),0).w>=5.5){return true;}}return false;}// he (8), or what he holds (6)
fn sectors(a:f32,b:f32)->u32{let s=u32(sat(a)*32.);let n=u32(sat(b-a)*32.+.5);if(n==0u){return 0u;}return (0xffffffffu>>(32u-min(n,32u)))<<min(s,31u);}
fn ac(x:f32)->f32{let a=abs(x);let r=(1.5707963-.1565827*a)*sqrt(max(1.-a,0.));return select(PI-r,r,x>=0.);}
@compute @workgroup_size(8,8) fn main(@builtin(global_invocation_id) id:vec3u){let px=vec2i(id.xy);if(any(vec2f(px)>=F.uHalf)){return;}let z=textureLoad(hz,px,0).r;if(z>9e3){textureStore(oA,px,vec4f(0.,0.,0.,1.));textureStore(oS,px,vec4f(0.));textureStore(oC,px,vec4f(0.));return;}
 let uv=(vec2f(px)+.5)/F.uHalf;let P=viewZ(uv,z);let nw=octD(textureLoad(hn,px,0).xy);let N=normalize((F.uV*vec4f(nw,0.)).xyz);let V=normalize(-P);let W=(F.uIV*vec4f(P,1.)).xyz;
 // the room
 {let w=W+(nw*.35+normalize(F.uCam-W)*.12)*F.uGridC;let g=(w-F.uGridO)/F.uGridC;let n=vec3i(F.uGridN.xyz);var b=clamp(vec3i(floor(g)),vec3i(0),n-2);var f=clamp(g-vec3f(b),vec3f(0.),vec3f(1.));if(isHis(px)){let q=gridBelow(GridAt(b,f));b=q.b;f=q.f;}var r=vec4f(0.);var gg=vec4f(0.);var bb=vec4f(0.);var S=1e-6;
  for(var k=0;k<8;k++){let o=vec3i(k&1,(k>>1)&1,k>>2);let q=b+o;let D=textureLoad(pD,q,0);if(D.w<=0.){continue;}let t=mix(1.-f,f,vec3f(o));let d=W+nw*.05-(F.uGridO+vec3f(q)*F.uGridC);let l=length(d);let u=d/max(l,1e-3);let far=D.w+dot(D.xyz,u);let see=1.-smoothstep(far*1.05+.10,far*1.3+.35,l);
   let k2=max(t.x*t.y*t.z*max(see*see,.0015)*(.15+.85*sat(-dot(u,nw)*.5+.6)),1e-6);r+=textureLoad(pR,q,0)*k2;gg+=textureLoad(pG,q,0)*k2;bb+=textureLoad(pB,q,0)*k2;S+=k2;}
  /* at the foot of a steep face every point near by can lie under the ground: then none knows anything, and it was pitch black there. A shaded corner's share of sky and ground stands in */if(S<1.5e-6){let L=(mix(F.uSkyH,F.uSkyZ,.55)*.38+F.uSunB.rgb*.22);r=vec4f(0.,0.,0.,L.r)*S;gg=vec4f(0.,0.,0.,L.g)*S;bb=vec4f(0.,0.,0.,L.b)*S;}
  let mine=1.-outside(W);r*=mine;gg*=mine;bb*=mine;
  let sh=(r*.2126+gg*.7152+bb*.0722)/S;textureStore(oS,px,sh);textureStore(oC,px,vec4f(vec3f(r.w,gg.w,bb.w)/S/max(sh.w,1e-6),1.));}
 let R=1.15;let rp=min(R*F.uP[1].y*.5*F.uHalf.y/z,F.uHalf.y*.22);let sl=i32(F.uQ.x);let st=i32(F.uQ.y);let j0=blue(px,1);let j1=blue(px,2);var open=0.;var c=vec3f(0.);
 for(var s=0;s<sl;s++){let ph=(f32(s)+j0)*PI/f32(sl);let w=vec2f(cos(ph),sin(ph));let dir=vec3f(w.x,-w.y,0.);let od=dir-V*dot(dir,V);let ax=normalize(cross(dir,V));let pn=N-ax*dot(N,ax);let pl=max(length(pn),1e-4);let n=sign(dot(od,pn))*ac(clamp(dot(pn,V)/pl,-1.,1.));var bits=0u;
  for(var e=0;e<2;e++){let sg=f32(e)*2.-1.;for(var i=0;i<st;i++){let a=(f32(i)+.15+j1*.85)/f32(st);let l=1.2+a*a*rp;let q=vec2f(px)+.5-w*sg*l;/* sg -1: along w */if(any(q<vec2f(0.))||any(q>=F.uHalf)){break;}let qi=vec2i(q);let sz=textureLoad(hz,qi,0).r;let u=(vec2f(qi)+.5)/F.uHalf;let Q=viewZ(u,sz);let D=Q-P;let d2=dot(D,D);if(d2<1e-7||d2>R*R*3.){continue;}
    let dl=sqrt(d2);let L0=D/dl;let B=normalize(D-V*(.10+.25*dl));let hf=ac(clamp(dot(L0,V),-1.,1.));let hb=ac(clamp(dot(B,V),-1.,1.));let k=-sg;var x0=(k*hf-n)/PI+.5;var x1=(k*hb-n)/PI+.5;if(x0>x1){let t=x0;x0=x1;x1=t;}x0=sat(x0);x1=sat(x1);x0=x0*x0*(3.-2.*x0);x1=x1*x1*(3.-2.*x1);
    let m=sectors(x0,x1);let fresh=countOneBits(m&~bits);bits|=m;if(fresh>0u){let sn=normalize((F.uV*vec4f(octD(textureLoad(hn,qi,0).xy),0.)).xyz);let f=sat(dot(N,L0))*smoothstep(-.05,.35,dot(sn,-L0));if(f>0.){let vv=textureLoad(g2,min(qi*2,vec2i(F.uRes)-1),0).xy;var y=textureSampleLevel(tPrev,sCla,u-vv,0.).rgb;y*=min(1.,6./max(luma(y),1e-4));c+=y*(f32(fresh)/32.)*f*1.4;}}}}
  open+=1.-f32(countOneBits(bits))/32.;}
 open/=f32(sl);c/=f32(sl);let k=smoothstep(60.,30.,z);textureStore(oA,px,ok4(vec4f(c*k*F.uNearK,mix(1.,open,k))));}
