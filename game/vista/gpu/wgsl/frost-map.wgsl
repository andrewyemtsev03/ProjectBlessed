//#use frost
// The breath as a map of the ground: how thick the cold air lies over a spot, how high, how high the ground is there, how far it has come. It runs out low and fast behind a rolling head, stops where something stands in its way, sinks and thins; round whoever is frozen a little of it goes on rolling down
@bindU var tGo:texture_2d<f32>;
@bind var<uniform> R:array<vec4f,2>;
@bind var oD:texture_storage_2d<rgba16float,write>;
fn ground(p:vec2f)->f32{let u=(p-R[0].xy)*R[0].zw;if(any(u<vec2f(0.))||any(u>=vec2f(1.))){return -999.;}return textureLoad(tGo,vec2i(u*vec2f(textureDimensions(tGo))),0).r;}
fn ray(a:f32)->f32{let x=clamp((a/A.v.z*.5+.5)*31.,0.,31.);let i=i32(x);let j=min(i+1,31);return mix(A.c[i/4][i%4],A.c[j/4][j%4],fract(x));}
@compute @workgroup_size(8,8) fn main(@builtin(global_invocation_id) id:vec3u){let u=(vec2f(id.xy)+.5)/vec2f(textureDimensions(oD));let mid=A.w.xz+vec2f(sin(A.w.w),cos(A.w.w))*3.4;let W=mid+(u-.5)*A.k.z;
 var y=ground(W);var wet=1.;if(y<-900.){/* no floor here: beside the path it pours over the edge */var c=0.;var s=0.;for(var k=0;k<8;k++){let a=f32(k)*.785;let g=ground(W+vec2f(cos(a),sin(a))*.45);if(g>-900.){s+=g;c+=1.;}}if(c<.5){textureStore(oD,vec2i(id.xy),vec4f(0.,.2,A.w.y,0.));return;}y=s/c-.10;wet=.16*c;}
 var d=0.;var h=.2;var go=0.;let t=A.v.x;
 if(A.v.w>.5){let q=W-A.w.xz;let r=length(q);let e=q/max(r,.05);let a=atan2(q.x,q.y)-A.w.w;let an=atan2(sin(a),cos(a));let n=noise(e*.33+A.w.xz*.07).rg;let n2=noise(W*.17+.2).g;let lag=.80+.28*smoothstep(.3,.7,n.r*.6+n2*.4);let reach=min(A.v.y,ray(an));let run=1.-pow(1.-sat(t/.34),2.3);let front=A.v.y*run*lag;
  let edge=smoothstep(A.v.z+.05,A.v.z-.13,abs(an)+(n2-.5)*.22*sat(r*.4));let open=smoothstep(reach+.30,reach-.05,r)*smoothstep(.30,.95,r);let come=smoothstep(front+.05,front-.45,r);let fresh=sat(1.-t/1.0);
  let head=exp(-pow((front-.45-r)/.62,2.))*fresh;let age=max(t-.34*(1.-pow(max(1.-r/A.v.y,0.),.43)),0.);let lump=smoothstep(.36,.62,noise((W-e*front*.35)*.115+.3).g*.6+n2*.4);
  d=edge*open*come*(head*.95+.55*exp(-age*3.4)+.30*mix(.10,1.,lump)*exp(-age*1.25));h=.11+.010*r+.26*head+.10*lump+.05*sat(age);go=front*.62+age*.25;}
 for(var i=0;i<16;i++){let f=A.f[i];if(f.d.w<.5){continue;}let q=W-f.at.xz;let r=length(q);let w=f.at.w;
  if(f.b.w>.5&&f.t.z>=0.){/* thrown by the blow that broke it: a little dust goes with it, thin, so that the slabs are seen; then cold air rolls low over the ground from there, and lies a while */let T=f.t.z;let far=f.b.z*2.6*(1.-exp(-3.2*T));let e=vec2f(dot(q,f.b.xy),dot(q,vec2f(-f.b.y,f.b.x)));let l=clamp(e.x,0.,far);let W1=.38+.20*l+.75*(1.-exp(-3.*T));let n0=noise(vec2f(e.x*.23-far*.16,e.y*.29)+vec2f(f32(i)*.37)).rg;let b=smoothstep(W1,W1*.35,length(vec2f(e.x-l,e.y)))*(.45*exp(-T*6.)+1.45*smoothstep(.06,.45,T)*exp(-T*.62)*smoothstep(5.2,3.6,T))*(.40+1.10*smoothstep(.32,.62,n0.r*.6+n0.g*.4));if(b>.002){let m=b/(b+d+1e-4);h=mix(h,.24+.36*exp(-T*5.),m);go=mix(go,far,m);d+=b*(1.-min(d,1.));}continue;}
  if(r>w+1.6){continue;}let g=smoothstep(.1,.7,f.t.y)*select(exp(-f.t.z*2.4),1.,f.t.z<0.);/* he died in the ice: its dust is flung out round him, and sinks */if(f.t.w>1.5&&f.t.z>=0.){let R=w+1.5*(1.-exp(-f.t.z*5.));let b=smoothstep(R,R-.5,r)*exp(-f.t.z*3.2)*(.35+1.1*smoothstep(.35,.62,noise(q/max(r,.1)*.31+A.w.xz*.1).g))*.8;if(b>.002){h=mix(h,.25+.55*exp(-f.t.z*4.),b/(b+d+1e-4));go=mix(go,R,b/(b+d+1e-4));d+=b*(1.-min(d,1.));}}
  let n=noise(q/max(r,.1)*.21+vec2f(f32(i)*.37,A.k.x*.021)).r*.6+noise(W*.21-q/max(r,.1)*A.k.x*.030).g*.4;let m=.80*g*smoothstep(w+.35+1.25*smoothstep(.35,.65,n),w*.5,r)*smoothstep(.30,.60,n);if(m>.002){h=mix(h,.13+.20*n,m/(m+d+1e-4));go=mix(go,A.k.x*.16,m/(m+d+1e-4));d+=m*(1.-d);}}
 d*=wet*smoothstep(1.,.94,max(abs(u.x-.5),abs(u.y-.5))*2.);textureStore(oD,vec2i(id.xy),vec4f(d,h,y,go));}
