//#use serpent-gas
// The eye looks through her fog, steam and soot, one ray for every four pixels. The cells are a hand's length wide; noise that is carried along by the same currents tears them into rags and rolls
@bind var tG:texture_3d<f32>;
@bind var tV:texture_3d<f32>;
@bind var tL:texture_3d<f32>;
@bind var hz:texture_2d<f32>;
@bind var oC:texture_storage_2d<rgba16float,write>;
fn open(b:vec4f,r:vec3f)->vec2f{if(b.w<=0.){return vec2f(0.);}let c=b.xyz+vec3f(0.,.95,0.)-F.uCam;let t=dot(c,r);var d=r*t-c;d.y-=clamp(d.y,-.85,.85);return vec2f(1.-smoothstep(.55,1.9,length(d)/b.w),t+.5);}
@compute @workgroup_size(8,8) fn main(@builtin(global_invocation_id) id:vec3u){let px=vec2i(id.xy);if(any(vec2f(px)>=F.uHalf)){return;}let uv=(vec2f(px)+.5)/F.uHalf;let E=worldAt(uv,.5)-F.uCam;let r=normalize(E);let zs=1./max(dot(r,-vec3f(F.uV[0].z,F.uV[1].z,F.uV[2].z)),1e-3);let far=textureLoad(hz,px,0).x*zs;
 let iv=1./select(r,vec3f(1e-5),abs(r)<vec3f(1e-5));let a=(A.a.xyz-F.uCam)*iv;let b=(A.z.xyz-F.uCam)*iv;let mn=min(a,b);let mx=max(a,b);let t0=max(max(mn.x,max(mn.y,mn.z)),.4);let t1=min(min(mx.x,min(mx.y,mx.z)),far);if(t1<=t0){textureStore(oC,px,vec4f(0.,0.,0.,1.));return;}
 let R=A.n.xyz*A.lo.w;let ds=clamp(.15+t0*.010,.17,.42);let j=blue(px,17);let T=A.k.x;/* two copies of the noise, each carried for a while and then begun again out of sight */let P=1.6;let f1=fract(T/P);let f2=fract(T/P+.5);let w1=1.-abs(f1*2.-1.);let o1=floor(T/P)*.37;let o2=floor(T/P+.5)*.37+.5;let sa=open(F.uDraft,r);
 var tr=1.;var S=vec3f(0.);var t=t0+ds*j;for(var i=0;i<92;i++){if(t>=t1){break;}let p=F.uCam+r*t;let u=(p-A.lo.xyz)/R;let l=textureSampleLevel(tL,sCla,u,0.);if(l.w<.006){t+=ds*2.6;continue;}let g=textureSampleLevel(tG,sCla,u,0.);let raw=g.x+g.z+g.w;if(raw<.008){t+=ds;continue;}
  let v=textureSampleLevel(tV,sCla,u,0.).xyz;let q1=p-v*(f1-.5)*P*.8;let q2=p-v*(f2-.5)*P*.8;let n=mix(cloud3(q2*vec3f(.24,.34,.24)+o2).r,cloud3(q1*vec3f(.24,.34,.24)+o1).r,w1)*.60+mix(cloud3(q2*vec3f(.71,.95,.71)+o2).g,cloud3(q1*vec3f(.71,.95,.71)+o1).g,w1)*.40;
  let e=smoothstep(.0,1.,raw)*.62;let k=smoothstep(.62-e,1.02-e*.9,n+.18);/* the thicker it lies the more closed it is */var d=raw*mix(k*1.5,1.,smoothstep(.55,1.6,raw)*.55);d*=1.-.86*sa.x*step(t,sa.y);/* the box has a lid: nobody may see it */d*=smoothstep(1.,.84,u.y+(n-.5)*.22);if(d>.002){let al=(vec3f(.40,.62,.92)*g.x+vec3f(.80,.79,.77)*g.z+vec3f(.150,.118,.092)*g.w)/max(raw,1e-4);let ext=d*(2.3*g.x+2.6*g.z+1.7*g.w)/max(raw,1e-4);let x=1.-exp(-ext*ds);/* what hangs lower lies in the shade of what is over it, and hollows are dark */S+=tr*x*al*l.rgb*(.26+1.25*smoothstep(.30,.74,n));tr*=1.-x;if(tr<.015){tr=0.;break;}}t+=ds;}
 textureStore(oC,px,ok4(vec4f(min(S,vec3f(20.)),tr)));}
