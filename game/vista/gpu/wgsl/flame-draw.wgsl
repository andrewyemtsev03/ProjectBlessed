//#use flame
@bind var tD:texture_depth_2d;
struct O{@builtin(position) p:vec4f,@location(0) w:vec3f}
@vertex fn vs(@builtin(vertex_index) i:u32)->O{var C=array<vec3f,14>(vec3f(0.,1.,1.),vec3f(1.,1.,1.),vec3f(0.,0.,1.),vec3f(1.,0.,1.),vec3f(1.,0.,0.),vec3f(1.,1.,1.),vec3f(1.,1.,0.),vec3f(0.,1.,1.),vec3f(0.,1.,0.),vec3f(0.,0.,1.),vec3f(0.,0.,0.),vec3f(1.,0.,0.),vec3f(0.,1.,0.),vec3f(1.,1.,0.));let S=A.n.xyz*A.n.w;let w=A.at.xyz+(C[i]-vec3f(.5,0.,.5))*S;return O(F.uVPn*vec4f(w,1.),w);}
@fragment fn fs(o:O,@builtin(front_facing) ff:bool)->@location(0) vec4f{if(ff){discard;}let S=A.n.xyz*A.n.w;let d0=normalize(o.w-F.uCam);let z=linZ(textureLoad(tD,vec2i(o.p.xy/F.uOut*F.uRes),0));let fw=-vec3f(F.uV[0].z,F.uV[1].z,F.uV[2].z);let zl=z/dot(d0,fw);let lo=A.at.xyz-vec3f(S.x*.5,0.,S.z*.5);let iv=1./(d0+sign(d0)*1e-6);let a=(lo-F.uCam)*iv;let b=(lo+S-F.uCam)*iv;let mn=min(a,b);let mx=max(a,b);let t0=max(max(mn.x,max(mn.y,mn.z)),.05);let t1=min(min(mx.x,min(mx.y,mx.z)),zl);if(t1<=t0){discard;}
 let N=select(64,120,A.k.w>0.);let ds=(t1-t0)/f32(N);let j=textureLoad(tBlue,vec2i(o.p.xy)&vec2i(63),0).r;/* the same grain in every frame: nothing smooths flames over time */var e=vec4f(0.);for(var i=0;i<N;i++){let q=(F.uCam+d0*(t0+(f32(i)+j)*ds)-lo)/S;let h=hot(q);if(h.x<.012&&h.y<.03){continue;}e=burnt(e,h,q.y,ds/A.s.x);if(e.a>.985){break;}}
 return vec4f(e.rgb*A.k.y,e.a*.85);}
