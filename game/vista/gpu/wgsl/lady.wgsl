//#use surf
//#use medium-at
//#use window
// What Our Lady of the Fallen Window brings along in light (foes/lady-gl.js): colours where a lamp's way crosses her window, on snow, stone, wet ground and in the haze; her gaze, a wide lamp with the shadows of whatever stands in it; the burning tears.
@bind var tW:texture_2d<f32>;
@bind var tM:texture_3d<f32>;
@vertex fn vs(@builtin(vertex_index) v:u32)->@builtin(position) vec4f{return vec4f(f32((v<<1u)&2u)*2.-1.,f32(v&2u)*2.-1.,0.,1.);}
// light of the fire inside her on its way to P: through which colour
fn stained(P:vec3f)->vec3f{let q=wTurn(P-W.h.xyz);let D=length(q);let e=vec2f(atan2(q.x,q.z)*.15915494+.5,clamp(asin(clamp(q.y/max(D,1e-3),-1.,1.))/PI+.5,.004,.996)*.5);let a=textureSampleLevel(tW,sRep,e,0.);if(D<a.w+.03){return vec3f(0.);}let k=sat((1.-a.w/D)*1.25);return mix(a.rgb,textureSampleLevel(tW,sRep,e+vec2f(0.,.5),0.).rgb,k*k)*sat((D-a.w-.03)*12.);}
// light of any other lamp: in through one side, out through the other, or only out, when she stands over it. xyz: colour, w: where on the way it goes in (seen from P)
fn passed(P:vec3f,Lp:vec3f,R:f32)->vec4f{let a=wIn(P);let b=wIn(Lp);let d=b-a;let o=a.xz-W.a.xy-W.s.xy*.4;let A=dot(d.xz,d.xz);if(A<1e-4){return vec4f(0.);}let over=wAt(b).w<0.;let tm=select(clamp(-dot(o,d.xz)/A,0.,1.),1.,over);let m=a+d*tm;if(m.y>3.7||m.y<-.4){return vec4f(0.);}if(wAt(m).w>-.02||wAt(a).w<.02){return vec4f(0.);}
 var c=vec3f(1.);var lo=0.;var hi=tm;for(var i=0;i<8;i++){let t=(lo+hi)*.5;if(wAt(a+d*t).w>0.){lo=t;}else{hi=t;}}var h=wAt(a+d*lo);let len=length(d);var n=0.;if(h.z>0.){c*=wTint(h.xyz,R*lo);n+=1.;}if((a+d*lo).y>3.76){return vec4f(0.);}if(over){return vec4f(select(vec3f(0.),c,n>0.),1.);}
 lo=tm;hi=1.;for(var i=0;i<8;i++){let t=(lo+hi)*.5;if(wAt(a+d*t).w<0.){lo=t;}else{hi=t;}}h=wAt(a+d*hi);if((a+d*hi).y>3.76){return vec4f(0.);}if(h.z>0.){c*=wTint(h.xyz,R*hi);n+=1.;}return vec4f(select(vec3f(0.),c,n>0.),hi);}
// the glowing window itself, seen from outside along a ray (in wet stone): colour of the glass there, how squarely the fire stands behind it
fn mirrorWin(P:vec3f,R:vec3f)->vec3f{let a=wIn(P);let d=wTurn(R);let o=a.xz-W.a.xy;let A=max(dot(d.xz,d.xz),1e-4);let tm=-dot(o,d.xz)/A;if(tm<=.05||tm>9.){return vec3f(0.);}let m=a+d*tm;if(m.y>3.9||m.y<0.||wAt(m).w>-.01||wAt(a).w<.02){return vec3f(0.);}var lo=0.;var hi=tm;for(var i=0;i<9;i++){let t=(lo+hi)*.5;if(wAt(a+d*t).w>0.){lo=t;}else{hi=t;}}let x=a+d*lo;let h=wAt(x);if(h.z<=0.){return vec3f(0.);}let f=normalize(wIn(W.h.xyz)-x);let g=max(dot(f,d),0.);return wTint(h.xyz,.03)*(.05+.5*pow(g,4.));}
// ---- her gaze
fn turned(a:f32,b:f32)->f32{let d=a-b;return abs(atan2(sin(d),cos(d)));}
fn fan(P:vec3f)->f32{let q=P-W.ga.xyz;let d=length(q);let a=turned(atan2(q.x,q.z),W.ga.w);let w=.10+.03/max(d,.3);/* no light has a ruler's edge: haze frays it, and it is brightest where she looks */var k=(.52+.48*smoothstep(W.gb.x,W.gb.x*.15,a))*smoothstep(W.gb.x+w,W.gb.x-w,a)*smoothstep(.05,.5,d);if(W.gb.w>0.){k=max(k,smoothstep(W.gb.w+.25,W.gb.w-.25,length(P.xz-W.gc.xy))*.75);}return k*smoothstep(W.gc.w,W.gc.w*.8,d);}
/* the same in the air. On the ground the edge is a line; in haze a light has none: it thins out, sideways and above, and the circle at her feet is a glow round her, no drum */fn fanAir(P:vec3f)->f32{let q=P-W.ga.xyz;let d=length(q);let a=turned(atan2(q.x,q.z),W.ga.w);let w=.05+min(.42,W.gb.x*.30);var k=smoothstep(W.gb.x+.03,W.gb.x-w,a)*smoothstep(.05,.5,d);if(W.gb.w>0.){let r=length(P.xz-W.gc.xy)/W.gb.w;let y=max(P.y-W.ga.y+1.6,0.);k=max(k,pow(sat(1.-r),1.35)*.62*exp(-y*y*.10));}return k*smoothstep(W.gc.w,W.gc.w*.6,d);}
fn rays(P:vec3f)->f32{let q=P-W.ga.xyz;let a=atan2(q.x,q.z);let e=atan2(q.y,length(q.xz));/* lashes and drifting haze cut it into lanes */return .30+.95*smoothstep(.22,.78,noise(vec2f(a*1.9+F.uTime*.008,e*.7)).r)+.60*(noise(vec2f(a*6.1-F.uTime*.013,e*1.3)).g-.35);}
fn gazeSh(P:vec3f)->f32{let i=i32(W.gc.z);if(i<0){return 1.;}if(length(P-W.ga.xyz)>L[i].n.y-.4){return 1.;}return shTap(i,P,.06);}
@fragment fn fs(@builtin(position) q:vec4f)->@location(0) vec4f{let px=vec2i(q.xy);let uv=q.xy/F.uRes;let s=surf(px);let z=textureLoad(tD,px,0);let P=worldAt(uv,min(z,.99995));let V=P-F.uCam;let far=length(V);let v=V/far;var c=vec3f(0.);let j=blue(px,9);let heart=i32(W.h.w);let inner=W.l.w;
 if(s.hit>0.){
  // the fire inside her, through the window: colours on whatever stands round her, with the shadows of whoever stands between
  if(heart>=0&&W.s.w>.004){let D=W.h.xyz-P;let d2=dot(D,D);let rg=L[heart].c.w;if(d2<rg*rg){let dl=sqrt(d2);let l=D/dl;let k=stained(P+s.N*.02);if(luma(k)>1e-3){let E=L[heart].c.rgb*atten(d2,rg);let sh=shSoft(inner,P,s.N,.05,px);if(sh>0.){c+=E*k*sh*(spread(s,l)*13.+mirrored(s,l,.30)*2.2);}}
    /* and the window as wet ground and ice show it */if(s.fA>.05&&d2<45.){let n=s.Nf;let r=reflect(v,n);let g=mirrorWin(P+n*.02,r);c+=min(g*L[heart].c.rgb,vec3f(5.))*(.05+.95*pow(1.-max(dot(n,-v),0.),5.))*s.fA*1.2;}}}
  // lamps outside: in through one side of her, out through the other
  if(W.s.w>.004){for(var k=0;k<3;k++){let i=W.l[k];if(i<0){continue;}let D=L[i].p.xyz-P;let d2=dot(D,D);let rg=L[i].c.w;if(d2>rg*rg){continue;}let l=D/sqrt(d2);if(dot(s.N,l)<-.3){continue;}let E=L[i].c.rgb*atten(d2,rg);if(luma(E)<2e-3){continue;}let g=passed(P+s.N*.02,L[i].p.xyz,max(L[i].p.w,.06));if(g.w<=0.){continue;}c+=E*g.rgb*select(shTap(i,mix(P,L[i].p.xyz,min(g.w,.98))+l*.14,.05),1.,g.w>=1.)*(spread(s,l)*12.+mirrored(s,l,.2)*1.8);}}
  // burning tears light what they fly over
  for(var i=0;i<W.n.x;i++){let D=W.t[i].xyz-P;let d2=dot(D,D);if(d2>36.||(d2<1.6&&luma(s.df)<.012)){continue;}/* not the drop itself */let l=D/sqrt(d2);c+=vec3f(1.,.50,.16)*W.t[i].w*13.*atten(d2+.10,6.)*(spread(s,l)+mirrored(s,l,.12));}
  // the gaze
  let on=W.gb.y+W.gb.z*.02;if(on>.0006){let k=fan(P);if(k>.001){let D=W.ga.xyz-P;let d=length(D);let l=D/max(d,.01);let lo=spread(s,l);let mi=mirrored(s,l,.05);if(luma(lo+mi)>0.){let sh=select(shSoft(i32(W.gc.z),P,s.N,.030+.006*d,px),1.,W.gc.z>=0.&&d>L[max(i32(W.gc.z),0)].n.y-.4);c+=W.gk.rgb*on*k*sh*rays(P)*15./(1.+d*.22+d*d*.012)*(lo+mi*.35);}}}}
 // ---- and in the air on the way there. Where she opens round the hero (skirt.wgsl) the glow between him and the eye clears as well, or he would stand behind a wall of light
 var veil=1.;/* a little of it always: he is never to drown in her colours */if(F.uSeeA.w>0.){let k=vec2f(F.uSeeA.z,1.);let a=F.uSeeA.xy*k;let e=F.uSeeB.xy*k-a;let m=uv*k-a;veil=1.-.85*max(F.uSee.y,.65)*(1.-smoothstep(.5,1.6,length(m-e*sat(dot(m,e)/max(dot(e,e),1e-6)))/F.uSeeB.z));}let him=F.uSeeA.w;
 let end=min(far,34.);
 for(var i=0;i<W.n.x;i++){let e=W.t[i].xyz-F.uCam;let m=dot(e,v);if(m<0.||m>end+.3){continue;}let h2=dot(e,e)-m*m;c+=vec3f(1.,.46,.13)*W.t[i].w*(.055*exp(-h2*14.)+.075*exp(-h2*1.6));}
 // the colours hang in the haze: broad shafts from every pane
 if(heart>=0&&W.s.w>.01){let H=W.h.xyz-F.uCam;let m=dot(H,v);let h2=dot(H,H)-m*m;const R2=22.;if(h2<R2){let hh=sqrt(R2-h2);let a=max(0.,m-hh);let b=min(end,m+hh);if(b>a){let h=sqrt(h2+.3);let a0=atan((a-m)/h);let a1=atan((b-m)/h);const n=8;var t3=vec3f(0.);for(var i=0;i<n;i++){let an=mix(a0,a1,(f32(i)+j)/f32(n));let t=m+h*tan(an);let p=F.uCam+v*t;let k=stained(p);if(luma(k)<=1e-3){continue;}let me=textureSampleLevel(tM,sCla,vec3f(uv,mediumS(t)),0.);let D=p-W.h.xyz;let r2=dot(D,D);let sm=cloud3((p-W3(F.uTime*1.2))*.23+vec3f(0.,-F.uTime*.03,0.)).r;t3+=k*select(1.,veil,t<him)*shTap(inner,p,.03)*(me.r*1.1+.012)*(.35+1.8*smoothstep(.34,.70,sm))*sat(1.-r2/R2)*(h2+.3+(t-m)*(t-m))/(h*(r2+.25));}
    c+=t3*(a1-a0)/f32(n)*L[heart].c.rgb*1.1;}}}
 // the gaze: a wall of light, thickest at her eyes, with dark lanes behind whatever stands in it
 if(W.gb.y>.003){var t0=0.;var t1=end;/* between the two upright edges of the fan */let o=F.uCam.xz-W.ga.xz;let near=W.gb.w>0.;if(W.gb.x<1.5){for(var i=0;i<2;i++){let a=W.ga.w+select(-1.,1.,i==0)*(W.gb.x+.06);let n=select(1.,-1.,i==0)*vec2f(-cos(a),sin(a));let f0=dot(o,n);let f1=dot(v.xz,n);if(abs(f1)<1e-5){if(f0<0.){t1=-1.;}}else{let t=-f0/f1;if(f1>0.){t0=max(t0,t);}else{t1=min(t1,t);}}}}
  let Q=W.ga.xyz-F.uCam;if(near){let e=vec2f(W.gc.x,W.gc.y)-F.uCam.xz;let A=max(dot(v.xz,v.xz),1e-5);let B=dot(e,v.xz);let dd=B*B-A*(dot(e,e)-W.gb.w*W.gb.w);if(dd>0.){let r=sqrt(dd);let a=max((B-r)/A,0.);let b=min((B+r)/A,end);if(b>a){if(t1>t0){t0=min(t0,a);t1=max(t1,b);}else{t0=a;t1=b;}}}}
  if(t1>t0){let m=dot(Q,v);let h=sqrt(max(dot(Q,Q)-m*m,0.)+.5);let a0=atan((t0-m)/h);let a1=atan((t1-m)/h);const n=12;var g=0.;for(var i=0;i<n;i++){let an=mix(a0,a1,(f32(i)+j)/f32(n));let t=m+h*tan(an);let p=F.uCam+v*t;let k=fanAir(p);if(k<.002){continue;}let sh=gazeSh(p);if(sh<=0.){continue;}let r2=dot(p-W.ga.xyz,p-W.ga.xyz);let me=textureSampleLevel(tM,sCla,vec3f(uv,mediumS(t)),0.);let du=cloud3(p*vec3f(.16,.22,.16)+vec3f(F.uTime*.02,-F.uTime*.01,0.)).r;/* dust and blown snow stand in it */
    g+=k*select(1.,veil,t<him)*sh*rays(p)*(me.r*.8+me.g*F.uAmbK*.25+.012)*(.30+1.7*smoothstep(.30,.72,du))/(1.+r2*.085)*(1.+5.*exp(-r2*1.4))*(h*h+(t-m)*(t-m))/h;}
   c+=W.gk.rgb*g*(a1-a0)/f32(n)*W.gb.y*1.05;}}
 return ok4(vec4f(min(c,vec3f(30.)),0.));}
