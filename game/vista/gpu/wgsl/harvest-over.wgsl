//#use sprite harvest-now
// Death laid over the scene. He is a place where light goes: what stands behind him is seen through him, dimmed and bent; round him the picture is drawn in toward him, lanterns smear his way, and the ground he stands on goes dark, darker toward his foot and in fingers that creep inward. In the sun his shade lies on the ground as well
@bind var tC:texture_2d<f32>;// himself
@bind var tB:texture_2d<f32>;// the finished picture without him
fn pic(u:vec2f)->vec3f{return textureSampleLevel(tB,sCla,u,0.).rgb;}
fn him(u:vec2f)->f32{return textureSampleLevel(tC,sCla,u,0.).a;}
fn onto(p:vec3f)->vec2f{let c=F.uVPn*vec4f(p,1.);return c.xy/c.w*vec2f(.5,-.5)+.5;}
@vertex fn vs(@builtin(vertex_index) v:u32)->@builtin(position) vec4f{return vec4f(f32((v<<1u)&2u)*2.-1.,f32(v&2u)*2.-1.,0.,1.);}
@fragment fn fs(@builtin(position) p:vec4f)->@location(0) vec4f{let uv=p.xy/F.uOut;let as_=vec2f(F.uOut.x/F.uOut.y,1.);let c=textureSampleLevel(tC,sCla,uv,0.);let on=smoothstep(0.,.8,A.i.x);
 let d=textureLoad(tD,vec2i(uv*F.uRes),0);let P=worldAt(uv,min(d,.99999));let e=P-A.f.xyz;let r=length(e.xz);let hq=P-F.uDraft.xyz;let hero=smoothstep(.75,.40,length(hq.xz))*smoothstep(-.1,.05,hq.y)*smoothstep(2.4,2.1,hq.y);
 /* where he is on the screen: from his foot to his crest */let a=onto(A.f.xyz)*as_;let b=onto(A.f.xyz+vec3f(0.,A.i.z*.85,0.))*as_;let H=max(length(b-a),.05);let q=uv*as_;let k=sat(dot(q-a,b-a)/dot(b-a,b-a));let to=a+(b-a)*k-q;let l=length(to);let dir=to/max(l,1e-4);let s=l/H;
 let pull=on*exp(-s*s*3.2)*(1.-hero);let gx=vec2f(him(uv+vec2f(5.,0.)/F.uOut)-him(uv-vec2f(5.,0.)/F.uOut),him(uv+vec2f(0.,5.)/F.uOut)-him(uv-vec2f(0.,5.)/F.uOut));let bent=uv-(dir*H*.050*pull*smoothstep(.02,.35,s)+gx*.020*H)/as_;var sc=pic(bent);
 /* what is bright beyond is drawn out toward him */if(pull>.02){var m=vec3f(0.);let j=blue(vec2i(p.xy),61);for(var i=0;i<5;i++){let u=(f32(i)+j)/5.;let x=pic(uv-dir*H*(.05+.30*u)/as_);m+=x*smoothstep(.25,1.6,luma(x))*(1.-u);}sc+=m*.16*pull;/* and all of it is dimmer round him */sc*=1.-.42*pull*smoothstep(.9,.1,s);}
 /* the ground loses its light */var dark=0.;if(d<1.){let n=noise(vec2f(atan2(e.x,e.z)*.95493,r*.10+A.i.y*.10)).r;let rr=r*(.72+.62*n);dark=on*(.62*exp(-rr*rr/4.5)+.42*exp(-rr*rr/20.))*smoothstep(3.6,.2,abs(e.y));
  /* and the sun does not come through him */let sun=smoothstep(2.5,6.,luma(F.uMoonCol));if(sun>0.&&F.uMoonDir.y>.05){let D=F.uMoonDir;var o=0.;for(var i=0;i<5;i++){let y=A.i.z*(.12+.19*f32(i))*mix(.4,1.,A.i.x);let t=(y-e.y)/D.y;if(t<0.){continue;}let x=e.xz+D.xz*t;let g=(.55+.18*f32(min(i,3)))*(.75+.5*noise(x*.13+A.i.y*.02).r);o=max(o,smoothstep(g+.45,g-.35,length(x)));}dark=max(dark,o*.72*sun*on);}
  dark*=1.-.92*hero;}
 let T=1.-c.a;/* thin shadow takes the warm light first */sc*=pow(vec3f(max(T,1e-4)),vec3f(1.12,1.10,.92));let all=max(max(c.a,dark),max(pull*.9,0.));if(all<.004){discard;}return vec4f(sc*(1.-dark)+c.rgb,1.);}
