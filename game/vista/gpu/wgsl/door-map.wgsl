//#use door-at
// What his blows leave on the floor, as a map, 1024 x 1024 over 28 m (2.7 cm): x soot, y heat (glowing brick), z broken (1 crushed .. 0), w how dry the wet floor was burnt. The ops of this step work on it, then it settles by itself. The time is the game's
@bindU var tO:texture_2d<f32>;
@bind var oN:texture_storage_2d<rgba16float,write>;
@compute @workgroup_size(8,8) fn main(@builtin(global_invocation_id) id:vec3u){let n=vec2f(textureDimensions(tO));if(any(vec2f(id.xy)>=n)){return;}let x=M.m.xy+(vec2f(id.xy)+.5)/n/M.m.z;var v=select(textureLoad(tO,vec2i(id.xy),0),vec4f(0.),M.a.z>.5);let dt=M.a.y;
 v.x=max(0.,v.x-dt/55.);v.y=max(0.,v.y*exp(-dt*.62)-dt*.035);v.z=max(0.,v.z-dt/70.);v.w=max(0.,v.w-dt/13.);
 let rim=min(min(f32(id.x),f32(id.y)),min(n.x-1.-f32(id.x),n.y-1.-f32(id.y)))/n.x/M.m.z;let edge=smoothstep(.1,.8,rim);if(M.a.w<.5){textureStore(oN,vec2i(id.xy),v*edge);return;}
 let n1=noise(x*.23);let n2=noise(x*.91+.2);let n3=noise(x*3.1);
 for(var i=0;i<i32(M.a.w);i++){let A=M.o[i*2];let B=M.o[i*2+1];let e=x-A.xy;let l=length(e);let s=sin(A.z);let c=cos(A.z);let t=dot(e,vec2f(s,c));let u=dot(e,vec2f(c,-s));let kind=i32(A.w+.5);
  if(kind==1){/* a blow: B radius, how hard, 0..1 heat. Broken in the middle, thrown out in tongues */if(l>B.x*1.6){continue;}let q=l/B.x+.34*(n1.r-.5)+.26*(n2.g-.5);v.z=max(v.z,B.y*smoothstep(1.05,.25,q));v.y=max(v.y,B.z*smoothstep(.95,.2,q));v.x=max(v.x,B.z*.6*smoothstep(1.35,.4,q));}
  else if(kind==2){/* fire ran along a lane: B half, from, to, how hot */if(t<B.y-.4||t>B.z+.4||abs(u)>B.x*1.8){continue;}let w=B.x*(.75+.5*n1.g);let q=abs(u+(n2.r-.5)*.30)/w;let k=smoothstep(1.15,.35,q)*smoothstep(B.y-.3,B.y+.15,t)*smoothstep(B.z+.3,B.z-.15,t);v.y=max(v.y,B.w*k*(.55+.75*n3.g));v.x=max(v.x,k*(.45+.6*n2.b));v.w=max(v.w,smoothstep(1.7,.6,q)*k);}
  else if(kind==3){/* the light went over it from angle face to face+B.x: B sweep, r0, R, how hot */if(l<B.y-.2||l>B.z+.3){continue;}let a=d_wrap(atan2(e.x,e.y)-A.z-B.x*.5);let h=abs(B.x)*.5;let pad=.16/max(l,.5);let k=smoothstep(h+pad,h,abs(a))*smoothstep(B.y-.2,B.y+.5,l)*smoothstep(B.z+.1+.5*(n2.r-.5),B.z-.5,l+.4*(n1.g-.5));let vein=smoothstep(.34,.62,n2.g*.55+n3.r*.45);v.y=max(v.y,B.w*k*(.42+.58*vein));v.x=max(v.x,k*(.30+.5*n2.b));v.w=max(v.w,k);}
  else if(kind==4){/* so much oak fell flat on it: B half, from, to */let d=max(abs(u)-B.x,max(B.y-t,t-B.z));if(d>1.6){continue;}let q=d+(n1.r-.5)*.9+(n2.g-.5)*.5;v.z=max(v.z,.95*smoothstep(.35,-.25,q)*(.35+.65*smoothstep(-1.2,-.1,d)));}
  else if(kind==5){/* a leaf bit into it, or a foot: a short deep cut. B half length, width, how deep */let d=length(vec2f(u,max(abs(t)-B.x,0.)));v.z=max(v.z,B.z*smoothstep(B.y,B.y*.4,d+B.y*.8*(n3.r-.5)));}}
 textureStore(oN,vec2i(id.xy),min(v,vec4f(1.,1.3,1.,1.))*edge);}
