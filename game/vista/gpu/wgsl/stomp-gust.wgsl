//#use common
// The dust of the stomp as a map of the ground, forty-four metres wide: how much hangs over a spot, how high it stands, and how far it has come from where it was torn up (so that its rolls travel with it). The front sweeps outwards, picks up what lies there and leaves it hanging; then it is only carried by the wind and sinks.
struct D{at:vec4f,f:vec4f,k:vec4f,w:vec4f}// his foot x,y,z, metres of the map | where the front stands, stood a step ago; seconds of the step; seconds since | how much it picks up, how much the closing ground gives, how fast it sinks, how far it reaches | wind x,z
@bind var<uniform> A:D;
@bind var tD:texture_2d<f32>;
@bind var oD:texture_storage_2d<rgba16float,write>;
@compute @workgroup_size(8,8) fn main(@builtin(global_invocation_id) id:vec3u){let n=vec2f(textureDimensions(tD));let u=(vec2f(id.xy)+.5)/n;let p=(u-.5)*A.at.w;let r=length(p);let e=p/max(r,.05);let dt=A.f.z;let W=A.at.xz+p;
 let run=(A.f.x-A.f.y)/max(dt,1e-4);let b=r/max(A.f.x,.1);/* right behind the front everything goes with it, farther in the air has already stopped */let go=run*pow(min(b,1.),1.7)*smoothstep(1.10,1.0,b);
 let q=noise(W*.043+F.uTime*.012).rg-.5;let c=noise(W.yx*.11+vec2f(.3,F.uTime*-.02)).gb-.5;let v=e*go+A.w.xy+(q*2.6+c*2.2)*smoothstep(.2,1.2,A.f.w);
 let was=p-v*dt;var d=textureSampleLevel(tD,sCla,was/A.at.w+.5,0.);d=vec4f(d.xy,d.zw+v*dt*step(.0005,d.x));
 /* picked up: a band just behind the front, in lumps; more where the slabs broke */let s=noise(W*.13).r*.6+noise(W*.37+.4).g*.4;let ray=noise(vec2f(atan2(p.y,p.x)*.95,.37)).g;var m=0.;if(A.f.x>A.f.y){m=(A.f.x-A.f.y)/1.1*smoothstep(-1.5,-.3,r-A.f.x)*smoothstep(.25,-.05,r-A.f.x)*smoothstep(A.k.w,A.k.w*.62,r)*(.25+1.6*smoothstep(.34,.66,s*.6+ray*.4))*mix(1.,1.5,smoothstep(7.,4.,r))*A.k.x;}
 /* and what falls back, and what the closing ground lets go */m+=A.k.y*dt*smoothstep(6.6,4.6,r)*smoothstep(.35,.70,s);
 let h=.55+1.25*smoothstep(.3,.7,s);let M=d.x+m;d=vec4f(M,select(d.y,mix(d.y,h,m/max(M,1e-5)),m>0.),select(d.zw,d.zw*(d.x/max(M,1e-5)),m>0.));
 d.y+=dt*(1.5*exp(-A.f.w*1.1)+.16);d.x*=exp(-dt*A.k.z);d.x=max(d.x-dt*.004,0.);d.x*=smoothstep(1.,.92,max(abs(p.x),abs(p.y))*2./A.at.w);textureStore(oD,vec2i(id.xy),vec4f(d.x,min(d.y,5.),d.zw));}
