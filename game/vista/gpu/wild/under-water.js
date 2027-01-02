/* WATER UNDER THE GROUND: level rounds of it, laid over the lit picture as the crypt's is (gpu/pool.js). What a stretch says of it stands at the head of js/wild/under.js (waters). Floor and walls cut it where it ends; where there is no bed at all it is black and as deep as `body` says.
   It lets one see the floor through it, darker with every centimetre, mirrors what the picture has above it (a walk through the depth picture), shows the lamps that burn near by, and rings run out from his legs. swirl: it turns round its middle and sinks there. glow: light of its own, in threads */
const MOST=8,RINGS=24,HF='rgba16float';
const WGSL=`//#use lamps
struct Body{a:vec4f,b:vec4f,g:vec4f,t:vec4f}
struct Water{n:vec4f,w:array<Body,${MOST}>,r:array<vec4f,${RINGS}>}
@bind var<uniform> A:Water;
@bind var tNow:texture_2d<f32>;
@bind var tD:texture_depth_2d;
@bind var oC:texture_storage_2d<rgba16float,write>;
fn small(p:vec2f,t:f32)->vec2f{let a=noise(p*.105+vec2f(t*.011,t*.008)).rg-.5;let b=noise(p*.31+vec2f(-t*.019,t*.015)).gr-.5;let c=noise(p*.9+vec2f(t*.041,-t*.033)).rg-.5;return a*.022+b*.030+c*.020;}
@compute @workgroup_size(8,8) fn main(@builtin(global_invocation_id) id:vec3u){let px=vec2i(id.xy);if(any(vec2f(px)>=F.uRes)){return;}let now=textureLoad(tNow,px,0);let d=textureLoad(tD,px,0);let uv=(vec2f(px)+.5)/F.uRes;let P=worldAt(uv,min(d,.99999));let r=normalize(worldAt(uv,.5)-F.uCam);let far=select(length(P-F.uCam),1e6,d>=1.);
 var k=-1;var best=far;for(var i=0;i<i32(A.n.x);i++){let W=A.w[i].a;if(r.y>-.02){break;}let l=(W.y-F.uCam.y)/r.y;let q=F.uCam.xz+r.xz*l-W.xz;if(l>0.&&l<best&&dot(q,q)<W.w*W.w){best=l;k=i;}}
 /* shallow water has a floor under it, or it is none: it does not go out over the edge of the way */if(k>=0){let w=A.w[k];if(w.b.x<2.&&(d>=1.||w.a.y-P.y>w.b.x+.15)){k=-1;}}
 if(k<0){textureStore(oC,px,now);return;}
 let B=A.w[k];let S=F.uCam+r*best;let V=-r;let t=A.n.y;let e0=S.xz-B.a.xz;let R=max(length(e0),.05);/* how it lies there: still, going somewhere, or turning round a hole */
 var p=S.xz-B.b.zw*t;var sl=vec2f(0.);var arm=0.;if(B.b.y!=0.){let a=atan2(e0.y,e0.x);let turns=t*B.b.y*2.2/(.8+R*.16);let s0=a*3.+log(R)*5.+turns*2.2;arm=pow(.5+.5*sin(s0+noise(S.xz*.07).r*3.),4.);let an=a+turns*.5;p=vec2f(cos(an),sin(an))*R;let u=e0/R;sl+=u*.30*exp(-R*.35)+(u*.10+vec2f(-u.y,u.x)*.05)*cos(s0)*exp(-R*.07);}
 sl+=small(p,t);for(var i=0;i<i32(A.n.z);i++){let q=A.r[i];let e=S.xz-q.xy;let l=length(e);let age=t-q.z;if(age<0.||age>3.||l>5.){continue;}let w=.07+.07*age;let x=(l-.12-age*.95)/w;sl+=e/max(l,.05)*sin(x*3.)*exp(-x*x)*q.w*exp(-age*1.3)*.30;}
 let N=normalize(vec3f(-sl.x,1.,-sl.y));
 // through it
 let over=select(max(S.y-P.y,0.),B.b.x,d>=1.);let q=vec2i(clamp(uv+N.xz*min(over,.6)*vec2f(.03,.045),vec2f(.001),vec2f(.999))*F.uRes);let d2=textureLoad(tD,q,0);let P2=worldAt((vec2f(q)+.5)/F.uRes,min(d2,.99999));let bent=P2.y<S.y-.01||d2>=1.;let low=select(now.rgb,textureLoad(tNow,q,0).rgb,bent);let dq=select(d,d2,bent);let deep=select(max(S.y-select(P.y,P2.y,bent),0.),B.b.x,dq>=1.);
 let way=deep/max(V.y,.35)+deep*.5;let T=exp(-way*vec3f(1.9,1.05,.95)*B.t.w);var c=low*T*mix(1.,.80,sat(deep*14.));
 // what it mirrors: the picture itself, asked step by step along the ray that goes up from it
 let M=normalize(reflect(r,normalize(mix(vec3f(0.,1.,0.),N,.55))));var mir=F.uSkyZ*.6+F.uSkyA;{let j=blue(px,3);var l=.12+.25*j;for(var i=0;i<26;i++){let X=S+M*l;let cl=F.uVP*vec4f(X,1.);let u=uvOf(cl);if(cl.w<=0.||any(u<vec2f(0.))||any(u>vec2f(1.))){break;}let pz=textureLoad(tD,vec2i(u*F.uRes),0);if(pz<1.){let gap=cl.w-linZ(pz);if(gap>0.&&gap<.35+l*.14){let H=worldAt(u,pz);if(H.y>S.y+.02){let b=min(u,1.-u);mir=mix(mir,textureLoad(tNow,vec2i(u*F.uRes),0).rgb,smoothstep(0.,.06,min(b.x,b.y)));}break;}}l*=1.19;l+=.05;}}
 let fr=.02+.98*pow(1.-sat(dot(N,V)),5.);c+=B.t.rgb*(1.-exp(-way*1.2))*select(.5,.07,B.b.x>=2.);/* black water is black where no lamp stands over it */c=mix(c,mir,clamp(fr*2.6+.05*sat(deep*3.),0.,.85));
 // the lamps on its small waves, and what of their light the water itself gives back
 var lit=vec3f(0.);for(var i=0;i<i32(F.uLN);i++){let o=L[i].p.xyz-S;let d3=dot(o,o);let rg=L[i].c.w;if(d3>rg*rg*1.7||o.y<.05){continue;}let l=normalize(o);let E=L[i].c.rgb*atten(d3+.05,rg*1.3);let H=normalize(V+l);let m=220.;c+=E*pow(sat(dot(N,H)),m)*(m+2.)/25.*.02*5.;lit+=E*l.y;}
 c+=lit*B.t.rgb*(1.-exp(-way*1.4))*.55;
 // and its own
 if(B.g.w>0.){let v=noise(p*.21+t*.004).r*.6+noise(p*.57-t*.006).g*.4;let th=smoothstep(.10,.0,abs(v-.5))*.55+arm*.9+exp(-R*.45);c+=B.g.rgb*th;}
 /* the line where it ends on the floor */let rim=smoothstep(.03,.0,abs(over-.012))*step(.0005,over);c+=lit*rim*.05;
 textureStore(oC,px,ok4(vec4f(c,now.a)));}
`;
export class Waters{
 constructor(g,U){this.g=g;this.U=U;this.t=0;this.at=0;this.n=0;this.go=0;g.files['under-water']=WGSL;this.f=new Float32Array(4+MOST*16+RINGS*4);this.A=g.buf('under water',this.f,GPUBufferUsage.UNIFORM);this.k=g.kernel('under water',['under-water'])}
 ring(x,z,k=.5){const o=4+MOST*16+(this.at++%RINGS)*4;this.f.set([x,z,this.t,k],o);this.n=Math.min(RINGS,this.n+1)}
 // the rounds that may be in the picture, the nearest first
 list(p){return[...this.U.here].flatMap(s=>s.waters||[]).map(w=>[Math.hypot(w.x-p.x,w.z-p.z)-w.r+Math.max(0,Math.abs(w.y-p.y)-12)*.5,w]).filter(q=>q[0]<42).sort((a,b)=>a[0]-b[0]).slice(0,MOST).map(q=>q[1])}
 step(dt,p){const U=this.U;if(!U.down)return;this.t+=dt;const w=U.down.water?.(p.x,p.z)??null,q=this.was;if(w!==null&&q&&dt>0){const v=Math.hypot(p.x-q.x,p.z-q.z)/dt;if((this.go-=dt)<0&&v>.3&&v<15){this.go=.13;this.ring(p.x,p.z,Math.min(1,.25+v*.13))}}this.was={x:p.x,z:p.z}}
 draw(e,t,tD){const L=this.U.at_?this.list(this.U.at_):[];if(!L.length||!this.k.p)return null;const w=t.lit.width,h=t.lit.height,f=this.f;if(this.pw!==w||this.ph!==h){this.out?.destroy();this.out=this.g.tex('under water',this.pw=w,this.ph=h,HF,{draw:true})}f[0]=L.length;f[1]=this.t;f[2]=this.n;L.forEach((w,i)=>{const g=w.glow,c=w.tint||[.010,.030,.034];f.set([w.x,w.y,w.z,w.r,w.body??3,w.swirl||0,...(w.flow||[0,0]),...(g||[0,0,0]),g?1:0,...c,w.murk??1],4+i*16)});this.g.d.queue.writeBuffer(this.A,0,f);this.k.run(e,{A:this.A,tNow:t.lit,tD,oC:this.out},w/8,h/8);return this.out}
}
