//#use hit-at toll
// Where a blow has really met him. The rules know a round thing of so many metres; here is the point of his skin that can be seen and lies nearest to it: not the steel, not the hero, not the floor. And the light that falls there, for all that flies off him
@bind var<storage,read> H:array<Hit>;
@bind var<storage,read_write> G:array<Got>;
@bind var g1:texture_2d<f32>;
@bind var<uniform> A:vec4f;// how many places there are
fn toLine(p:vec3f,a:vec3f,b:vec3f)->f32{let u=b-a;let t=sat(dot(p-a,u)/max(dot(u,u),1e-4));return distance(p,a+u*t);}
@compute @workgroup_size(1) fn main(@builtin(global_invocation_id) id:vec3u){let i=id.x;if(i>=u32(A.x)){return;}let h=H[i];if(h.b.w<=0.){return;}var g=G[i];
 if(h.h.w>.5){g=Got(vec4f(h.a.xyz,0.),vec4f(normalize(vec3f(-h.b.x,.7,-h.b.z)),1.),vec4f(0.),vec4f(0.));let C=F.uVPn*vec4f(h.a.xyz,1.);if(C.w>.5){let c=uvOf(C);let big=h.u.w>.5;let k=select(.95,1.35,big)*F.uP[1].y*.5/C.w;let r=vec2f(k*F.uRes.y/F.uRes.x,k);let eye=normalize(F.uCam-h.a.xyz);var best=select(.85,1.40,big);let far0=distance(h.a.xz,h.h.xz);if(h.u.y>.5){best=0.;}
   for(var y=-12;y<=12;y++){for(var x=-12;x<=12;x++){let u=c+vec2f(f32(x),f32(y))/12.*r;if(any(u<=vec2f(0.))||any(u>=vec2f(1.))){continue;}let px=vec2i(u*F.uRes);let d=textureLoad(tD,px,0);if(d>=1.){continue;}let p=worldAt(u,d);if(p.y<h.c.x+.16||(big&&distance(p.xz,h.h.xz)<.66&&p.y<h.h.y+2.)||(distance(p.xz,h.h.xz)<.72&&p.y<h.h.y+2.1&&distance(p.xz,h.m.xz)-h.m.w>distance(p.xz,h.h.xz)-.34)||toLine(p,h.s.xyz,h.t.xyz)<.09){continue;}
    /* rather on the side he struck from and not under the belly */let N=octD(textureLoad(g1,px,0).xy);/* a great one hangs over the place where he was struck: then it is seen where he covers it */let v=p-h.a.xyz;let up=dot(v,eye);let q=select(length(v)+.12*max(dot(N,h.b.xyz),0.)+.6*max(distance(p.xz,h.h.xz)-far0-.12,0.),length(v-eye*up)+.12*abs(up)+select(0.,9.,up>5.||up<-1.),big);if(q<best){best=q;g.p=vec4f(p,1.);g.n=vec4f(N,1.);}}}}}
 /* and the light, anew in each picture: the lamp of the blow itself goes out fast */let p=sits(h,g.p.xyz)+turns(h,g.n.xyz)*.12+vec3f(0.,.08,0.);var c=vec3f(0.);var d=vec3f(0.,1e-3,0.);
 for(var j=0;j<i32(F.uLA);j++){let q=L[j].p.xyz-p;let d2=dot(q,q);let rg=L[j].c.w;if(d2>rg*rg){continue;}let e=L[j].c.rgb*atten(d2+.12,rg)*(.10+.90*shTap(j,p,.03));c+=e;d+=normalize(q)*luma(e);}c+=ringAir(p)*3.;
 let l=luma(c);g.l=vec4f(c/sqrt(1.+l*l/25.),l)/* close to a flame it must not burn itself */;let s=length(d);g.d=vec4f(d/max(s,1e-4),sat(s/max(l,1e-4)));g.n.w=1.;G[i]=g;}
