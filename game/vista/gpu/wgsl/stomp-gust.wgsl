//#use common
// The dust of the stomp as a map of the ground, forty-four metres wide: how much hangs over a spot, how high it stands, and how far it has come from where it was torn up (so that its rolls travel with it). The front sweeps outwards in tongues, tears up what lies there and carries it along; the heavy part of it falls out again behind the front within a second, the fine part stays hanging, drifts with the wind and sinks.
struct D{at:vec4f,f:vec4f,k:vec4f,w:vec4f,c:vec4f,e:vec4f/* no dust where x is less */}// his foot x,y,z, metres of the map | where the front stands, stood a step ago; seconds of the step; seconds since | how much it picks up, how much the closing ground gives, how fast it sinks, how far it reaches | wind x,z
@bind var<uniform> A:D;
@bind var tD:texture_2d<f32>;
@bind var oD:texture_storage_2d<rgba16float,write>;
@compute @workgroup_size(8,8) fn main(@builtin(global_invocation_id) id:vec3u){let n=vec2f(textureDimensions(tD));let u=(vec2f(id.xy)+.5)/n;let p=(u-.5)*A.at.w;let r=length(p);let e=p/max(r,.05);let dt=A.f.z;let W=A.at.xz+p;
 /* no circle: the front runs ahead in tongues and hangs back between them */let ray=noise(e*.21+A.at.xz*.03+.3).rg;let s=noise(W*.13).r*.6+noise(W*.37+.4).g*.4;let lag=.66+.42*smoothstep(.25,.75,ray.r*.65+s*.35);let R=A.f.x*lag;let R0=A.f.y*lag;
 let run=(R-R0)/max(dt,1e-4);let b=r/max(R,.1);/* right behind the front everything goes with it, farther in the air has already stopped */let go=run*pow(min(b,1.),2.2)*smoothstep(1.12,1.0,b);
 let q=noise(W*.043+F.uTime*.012).rg-.5;let c=noise(W.yx*.11+vec2f(.3,F.uTime*-.02)).gb-.5;let v=e*go+A.w.xy+(q*2.6+c*2.4)*smoothstep(.2,1.2,A.f.w);
 let was=p-v*dt;var d=textureSampleLevel(tD,sCla,was/A.at.w+.5,0.);d=vec4f(d.xy,d.zw+v*dt*step(.0005,d.x));
 /* torn up: a band just behind the front, in lumps; more where the slabs broke */var m=0.;if(R>R0){m=(R-R0)*smoothstep(-1.3,-.2,r-R)*smoothstep(.3,-.1,r-R)*smoothstep(A.k.w,A.k.w*.60,r)*(.12+1.5*smoothstep(.38,.66,s*.55+ray.g*.45))*mix(1.,1.35,smoothstep(7.,4.,r))*A.k.x;}
 /* and what falls back, and what the closing ground lets go */m+=A.k.y*dt*smoothstep(6.6,4.6,r)*smoothstep(.35,.70,s);
 let h=.35+.95*smoothstep(.32,.72,s*.5+ray.g*.5);let M=d.x+m;d=vec4f(M,select(d.y,mix(d.y,h,m/max(M,1e-5)),m>0.),select(d.zw,d.zw*(d.x/max(M,1e-5)),m>0.));
 d.y+=dt*(1.1*exp(-A.f.w*1.3)+.10);/* soil falls, dust hangs *//* the farther it is spread, the thinner */d.x*=exp(-dt*1.7*run/max(R,1.)*pow(min(b,1.),1.2)*step(b,1.12));/* and it clears in patches: between the clouds one sees the ground again */let lump=smoothstep(.40,.60,noise((W-d.zw*.6)*.071+.17).g*.6+s*.4);let stay=min(d.x,.001+.013*lump);d.x=stay+(d.x-stay)*exp(-dt*(4.2*smoothstep(1.4,3.6,R-r)+3.4*smoothstep(.55,1.2,A.f.w)));d.x*=exp(-dt*A.k.z);d.x=max(d.x-dt*.0015,0.);d.x*=smoothstep(1.,.92,max(abs(p.x),abs(p.y))*2./A.at.w);d.x*=step(A.e.x,W.x);textureStore(oD,vec2i(id.xy),vec4f(d.x,min(d.y,2.6),d.zw));}
