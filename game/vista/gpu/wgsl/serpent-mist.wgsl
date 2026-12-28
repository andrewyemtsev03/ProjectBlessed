//#use serpent-gas
// The eye looks through her fog, steam and soot, one ray for every four pixels. The cells are a hand's length wide; noise that is carried along by the same currents tears them into rags and rolls
@bind var tG:texture_3d<f32>;
@bind var tV:texture_3d<f32>;
@bind var tL:texture_3d<f32>;
@bind var hz:texture_2d<f32>;
@bind var oC:texture_storage_2d<rgba16float,write>;
@bind var oM:texture_storage_2d<rgba16float,write>;// where along the ray it begins to hide things, and where half of it lies: whatever burns behind it wants to know (before(), blaze-soft.wgsl)
fn open(b:vec4f,r:vec3f)->vec2f{if(b.w<=0.){return vec2f(0.);}let c=b.xyz+vec3f(0.,.95,0.)-F.uCam;let t=dot(c,r);var d=r*t-c;d.y-=clamp(d.y,-.85,.85);return vec2f(1.-smoothstep(.55,1.9,length(d)/b.w),t+.5);}
// Shape only the visible cold. Air.through uses horizontal metres and a cubic falloff
// across the jet. Its .25 damage threshold and Air.cold's .20 chill threshold are
// the middles of the two soft edges. Spent fog can still curl up in thin wisps.
fn frost(p:vec3f,gas:f32,n:f32,weight:f32)->f32{
 let J=A.j[0];let source=shed(p.xz);let h=p.y-source.w;let cold=under(p.xz).cold;
 let force=max(0.,A.k.w);
 let pool=smoothstep(.06,.24,cold); // 1-exp(-1.5*.149) = .20
 let roll=n-.5;
 let low=1.-smoothstep(.22,.86+.22*min(cold,1.),h-roll*1.35);
 // Leave the idle mist on the hide alone outside the cold footprint.
 var mist=gas*mix(.18+.40*low*pool,1.,source.r*(1.-pool));
 if(pool>0.){mist=max(mist,low*pool*(.29+.26*min(1.,cold)));}
 if(force>0.){
  let f=max(length(J.d.xz),.02);let axis=J.d.xz/f;let e=p.xz-J.o.xz;
  let l=dot(e,axis);let side=dot(e,vec2f(axis.y,-axis.x));
  let ends=min(l-J.r.x*f,J.r.y*f-l);
  let drop=J.o.y-J.o.w-.35+l*J.d.y/f;
  let after=select(0.,max(0.,-drop)*f/max(.001,-J.d.y),J.d.y<0.);
  let wide=.32+max(0.,l)*J.d.w+after*.16;
  let y=.35+max(0.,drop);let q=abs(side)/wide;
  let blast=(1.-q*q*q)*force*(1.-smoothstep(1.35,1.95,y-wide*.75));
  let edge=smoothstep(.04,.46,blast);
  // Keep the stream between the fangs compact. Its upper surface folds over
  // as it comes down and the sides spread along the soil.
  let landed=1.-smoothstep(.4,1.9,y);
  let height=mix(min(.95,wide*.77),.52,landed);
  let flow=cloud3(vec3f((l/f-A.k.x*9.)*.22,side*.63,(h-y)*.68))-.5;
  let run=flow.x+.45*flow.y;
  let rise=(h-y)/height-.92*run;
  let core=1.-smoothstep(.08,1.26,q*q+rise*rise-1.05*roll-.63*flow.y);
  let skirt=edge*(1.-smoothstep(.24,1.05,h-roll*1.45-run*.7));
  let span=smoothstep(-.24,.32,ends+roll*.42);
  let plume=core*force*mix(1.04,.42,smoothstep(.5,5.,l));
  mist=max(mist,span*max(plume,.48*skirt)*(.91+run*1.1));
 }
 return mix(gas,mist,weight*smoothstep(.005,.065,gas));
}
@compute @workgroup_size(8,8) fn main(@builtin(global_invocation_id) id:vec3u){let px=vec2i(id.xy);if(any(vec2f(px)>=F.uHalf)){return;}let uv=(vec2f(px)+.5)/F.uHalf;let E=worldAt(uv,.5)-F.uCam;let r=normalize(E);let zs=1./max(dot(r,-vec3f(F.uV[0].z,F.uV[1].z,F.uV[2].z)),1e-3);let far=textureLoad(hz,px,0).x*zs;
 let iv=1./select(r,vec3f(1e-5),abs(r)<vec3f(1e-5));let a=(A.a.xyz-F.uCam)*iv;let b=(A.z.xyz-F.uCam)*iv;let mn=min(a,b);let mx=max(a,b);let t0=max(max(mn.x,max(mn.y,mn.z)),.4);let t1=min(min(mx.x,min(mx.y,mx.z)),far);if(t1<=t0){textureStore(oC,px,vec4f(0.,0.,0.,1.));textureStore(oM,px,vec4f(0.));return;}
 let R=A.n.xyz*A.lo.w;let ds=clamp(.15+t0*.010,.17,.42);let j=blue(px,17);let T=A.k.x;/* two copies of the noise, each carried for a while and then begun again out of sight */let P=1.6;let f1=fract(T/P);let f2=fract(T/P+.5);let w1=1.-abs(f1*2.-1.);let o1=floor(T/P)*.37;let o2=floor(T/P+.5)*.37+.5;let sa=open(F.uDraft,r);
 let frostWeight=smoothstep(0.,.55,abs(A.k.w));
 var tr=1.;var S=vec3f(0.);var tf=0.;var tm=0.;var t=t0+ds*j;for(var i=0;i<92;i++){if(t>=t1){break;}let p=F.uCam+r*t;let u=(p-A.lo.xyz)/R;let l=textureSampleLevel(tL,sCla,u,0.);if(l.w<.006){t+=ds*2.6;continue;}/* the cells are smooth, and so would be its outline: over the ground the look goes through a slow warp, and it billows */let hw=.85*smoothstep(.5,2.6,p.y-A.lo.y-.4);let wp=cloud3(p*vec3f(.115,.10,.115)+vec3f(T*.012,-T*.05,0.)).rg-.5;var g=textureSampleLevel(tG,sCla,u+vec3f(wp.x,(wp.y-wp.x)*.6,wp.y)*2.*hw/R,0.);
  // A large warp can pull the narrow root of the breath away from the mouth.
  if(frostWeight>0. && hw>.01){g.x=mix(g.x,textureSampleLevel(tG,sCla,u,0.).x,.76*frostWeight);}if(g.x+g.z+g.w<.008){t+=ds;continue;}
  let v=textureSampleLevel(tV,sCla,u,0.).xyz;let q1=p-v*(f1-.5)*P*.8;let q2=p-v*(f2-.5)*P*.8;let n=mix(cloud3(q2*vec3f(.24,.34,.24)+o2).r,cloud3(q1*vec3f(.24,.34,.24)+o1).r,w1)*.60+mix(cloud3(q2*vec3f(.71,.95,.71)+o2).g,cloud3(q1*vec3f(.71,.95,.71)+o1).g,w1)*.40;
  if(frostWeight>0. && g.x>.005){g.x=frost(p,g.x,n,frostWeight);}
  let raw=g.x+g.z+g.w;let e=smoothstep(.0,1.,raw)*.62;let k=smoothstep(.62-e,1.02-e*.9,n+.18);/* the thicker it lies the more closed it is */var d=raw*mix(k*1.5,1.,smoothstep(.55,1.6,raw)*.55);d*=1.-(.86+.11*frostWeight*smoothstep(.01,.14,g.x+g.z))*sa.x*step(t,sa.y);/* the box has a lid: nobody may see it */d*=smoothstep(1.,.84,u.y+(n-.5)*.22);if(d>.002){let al=(vec3f(.40,.62,.92)*g.x+vec3f(.80,.79,.77)*g.z+vec3f(.150,.118,.092)*g.w)/max(raw,1e-4);let ext=d*(2.3*g.x+2.6*g.z+1.7*g.w)/max(raw,1e-4);let x=1.-exp(-ext*ds);/* what hangs lower lies in the shade of what is over it, and hollows are dark */S+=tr*x*al*l.rgb*(.26+1.25*smoothstep(.30,.74,n));if(tf==0.){tf=t;}tm+=tr*x*t;tr*=1.-x;if(tr<.015){tr=0.;break;}}t+=ds;}
 textureStore(oM,px,vec4f(tf,tm/max(1.-tr,1e-3),0.,0.));textureStore(oC,px,ok4(vec4f(min(S,vec3f(20.)),tr)));}
