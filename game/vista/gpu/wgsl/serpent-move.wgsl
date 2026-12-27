//#use serpent-gas
// One step of the gas: it is carried along, driven by her breath, by heat, weight, wind and what stands in its way, and fog and fire that meet become steam. The same shape of a breath as in js/serpent-air.js (lies, wide)
@bind var tV:texture_3d<f32>;
@bind var tG:texture_3d<f32>;
@bind var oV:texture_storage_3d<rgba16float,write>;
@bind var oG:texture_storage_3d<rgba16float,write>;
// read between the cells with a curve that keeps edges (as in smoke.wgsl)
fn sharp(u:vec3f,n:vec3f)->vec4f{let p=u*n;let c=floor(p-.5)+.5;let f=p-c;let w0=f*(-.5+f*(1.-.5*f));let w1=1.+f*f*(-2.5+1.5*f);let w2=f*(.5+f*(2.-1.5*f));let w3=f*f*(-.5+.5*f);let w=w1+w2;let a=(c-1.)/n;let b=(c+w2/w)/n;let d=(c+2.)/n;let m=textureSampleLevel(tG,sCla,b,0.);
 let k=vec4f(w.x*w.y*w.z,w.y*w.z,w.x*w.z,w.x*w.y);var s=m*k.x;s+=(textureSampleLevel(tG,sCla,vec3f(a.x,b.yz),0.)*w0.x+textureSampleLevel(tG,sCla,vec3f(d.x,b.yz),0.)*w3.x)*k.y;s+=(textureSampleLevel(tG,sCla,vec3f(b.x,a.y,b.z),0.)*w0.y+textureSampleLevel(tG,sCla,vec3f(b.x,d.y,b.z),0.)*w3.y)*k.z;s+=(textureSampleLevel(tG,sCla,vec3f(b.xy,a.z),0.)*w0.z+textureSampleLevel(tG,sCla,vec3f(b.xy,d.z),0.)*w3.z)*k.w;
 return clamp(s/(k.x+(w0.x+w3.x)*k.y+(w0.y+w3.y)*k.z+(w0.z+w3.z)*k.w),vec4f(0.),m*1.3+.02);}
fn swirl(p:vec3f,f:f32,t:f32)->vec3f{let q=p*f;let a=cloud3(q+vec3f(t*.11,-t*.17,t*.05)).rg;let b=cloud3(q.zxy*1.21+vec3f(.4,-t*.13,.2)).rg;return vec3f(a.x-.5,b.x-.5,a.y-.5)*2.;}
@compute @workgroup_size(4,4,4) fn main(@builtin(global_invocation_id) id:vec3u){let n=A.n.xyz;if(any(vec3f(id)>=n)){return;}let c=A.lo.w;let dt=A.n.w;let T=A.k.x;let p=A.lo.xyz+(vec3f(id)+.5)*c;let at=vec3f(id)+.5+A.go.xyz;var v=vec3f(0.);var g=vec4f(0.);
 if(A.go.w<.5){let b=(at-textureSampleLevel(tV,sCla,at/n,0.).xyz*dt/c)/n;if(all(b>vec3f(0.))&&all(b<vec3f(1.))){v=textureSampleLevel(tV,sCla,b,0.).xyz;g=sharp(b,n);}}
 let m=under(p.xz);let s=shed(p.xz);let h=p.y-s.w;/* the ground, and she herself: nothing goes through her */if(h<-.1||(m.top>.1&&h<m.top*.94)){textureStore(oV,vec3i(id),vec4f(0.));textureStore(oG,vec3i(id),vec4f(0.));return;}
 let up=smoothstep(0.,3.4,h);let gu=gust(p.xz);
 /* what it weighs: fire and steam rise, freezing fog falls and creeps */v.y+=dt*(g.y*13.+g.z*2.6+g.w*1.2-g.x*5.);
 let w=F.uWd.xy*(F.uWd.z+F.uWd.w*gu)*(.10+.62*up);let hold=1.-exp(-dt*(.45+.7*up)/(1.+g.x*1.6));v.x+=(w.x-v.x)*hold;v.z+=(w.y-v.z)*hold;v.y*=exp(-dt*.7);
 v+=(swirl(p,.33,T*2.2)*g.y*46.+swirl(p,.85,T*3.)*g.y*34.+swirl(p,.20,T)*(g.z*12.+g.x*3.)+swirl(p,.52,T*1.4)*(g.z*9.+g.x*3.5))*dt;
 /* the breaths */for(var i=0;i<2;i++){let J=A.j[i];if(J.r.z<=0.||J.r.y<=J.r.x){continue;}let f=max(length(J.d.xz),.02);let dh=J.d.xz/f;let e=p.xz-J.o.xz;let l=dot(e,dh);if(l<J.r.x*f-.25||l>J.r.y*f){continue;}let hit=select(99.,(J.o.y-J.o.w-.35)/max(-J.d.y,.001)*f,J.d.y<0.);let after=max(l-hit,0.);let wide=.32+max(l,0.)*J.d.w+after*.16;
  let ice=i==0;let cy=max(J.o.y+J.d.y/f*l,s.w+.35);let side=dot(e,vec2f(dh.y,-dh.x));let tall=mix(wide,wide*.62,min(after*.6,1.));let q=(side*side)/(wide*wide)+(p.y-cy)*(p.y-cy)/(tall*tall);/* it does not leave her mouth evenly: it comes in rolls that run along it */let run=l-T*J.r.w*.8;let lump=cloud3(vec3f(run*.16,side*.30+f32(i)*.5,p.y*.30)).r*.62+cloud3(vec3f(run*.42,side*.7,p.y*.7+T*.6)).g*.38;let q1=q*mix(.45,2.1,smoothstep(.28,.74,lump));if(q1>=1.){continue;}let k=(1.-q1)*J.r.z;
  let slow=1.-select(.55,.62,ice)*l/11.;var u=J.d.xyz;if(after>0.){u=vec3f(dh.x,.02,dh.y)+vec3f(dh.y,0.,-dh.x)*side/wide*.34;}let sure=(1.-exp(-dt*k*select(34.,20.,ice)))*mix(1.,.5,smoothstep(2.,9.,l));v=mix(v,u*J.r.w*slow,sure);
  if(ice){g.x=max(g.x,mix(g.x,1.15*k*(.55+.9*lump),1.-exp(-dt*22.)));}else{let hot=1.35*smoothstep(0.,.55,k)*(1.-.58*l/11.);g.y=max(g.y,mix(g.y,hot,1.-exp(-dt*30.)));}}
 /* fog and fire: both go, steam bursts from between them */let r=min(g.x*1.2,g.y)*(1.-exp(-dt*11.));g.x=max(g.x-r,0.);g.y=max(g.y-r*.8,0.);g.z+=r*2.6;var swell=r/max(dt,.001)*.10;
 for(var i=0;i<6;i++){let b=A.b[i*2];let k=A.b[i*2+1];if(k.x<=0.||k.y>.5){continue;}let d=p-b.xyz;let l=length(d)/b.w*mix(.75,1.9,cloud3(vec3f(p.x*.33,p.y*.24-T*.5,p.z*.33)).r);if(l<1.){let a=(1.-l)*k.x*exp(-k.y*7.);let up=select(26.,7.,k.z==1.||k.z==3.);v+=d*vec3f(1.,select(1.,.35,k.z==1.),1.)/max(length(d),.1)*a*70.*dt+vec3f(0.,a*up*dt,0.);let q=a*9.*dt*(.4+1.2*cloud3(p*.3+T).r);if(k.z<.5){g.z=min(g.z+q,2.6);}else if(k.z<1.5){g.w=min(g.w+q*.8,1.5);}else if(k.z<2.5){g.y=min(g.y+q*2.4,1.5);}else{g.x=min(g.x+q,1.8);}swell+=a*2.2;}}
 /* a cry drives everything before it, and dust with it */{let c=shock(p.xz,0.);let cl=length(c);if(cl>.02){let k=exp(-h*.45);v+=vec3f(c.x,.10*cl,c.y)*k*150.*dt;if(h<1.5&&cl>.25){g.w+=(cl-.25)*dt*1.5*cloud3(vec3f(p.xz*.21,T*.4)).r;}}}
 /* what lies on the ground, as the fight knows it: the picture never shows less than that, and hardly more */{let low=h+(cloud3(vec3f(p.x*.11+T*.012,h*.2,p.z*.11)).r-.5)*1.3;let want=min(m.cold,1.5)*(1.-smoothstep(.35,1.25,low));g.x+=max(want-g.x,0.)*(1.-exp(-dt*4.5));let st=min(m.steam,1.8)*(1.-smoothstep(.9,3.0,low));g.z+=max(st-g.z,0.)*(1.-exp(-dt*6.));
  if(m.burn>.05&&h<1.){g.w+=m.burn*dt*.9*cloud3(vec3f(p.xz*.25,T*.3)).r;v.y+=m.burn*dt*7.;}}
 /* mist rolls off her cold end, her middle steams in puffs */if(s.r+s.g+s.b>.01){let a=1.-smoothstep(.10,.55,abs(h-max(m.top,.35)-.12));let pf=cloud3(vec3f(p.x*.21,h*.2-T*.10,p.z*.21)).rg;g.x+=s.r*a*dt*A.k.y*(.25+1.9*smoothstep(.42,.72,pf.x));let q=s.g*a*dt*A.k.z*(.12+3.*smoothstep(.50,.74,pf.y));g.z+=q;v.y+=q*9.;g.w+=s.b*a*dt*.9*(.2+1.5*pf.x);v.y+=s.b*a*dt*4.;}
 /* over the ground it is soon gone, sooner here, later there: its top is no lid */let lay=min(m.cold,1.);let hi=h+(cloud3(vec3f(p.x*.075+T*.02,.3,p.z*.075)).r-.5)*3.4;g.x=max(g.x*exp(-dt*(.22+.55*(1.-lay)+1.5*smoothstep(.7,2.6,hi)))-dt*(.018+.05*(1.-lay)),0.);
 let y0=g.y;g.y=max(g.y*exp(-dt*1.7)-dt*(.55+1.5*cloud3(p*.27-vec3f(0.,T*.8,0.)).r),0.);g.w=max((g.w+(y0-g.y)*.30*step(.02,y0))*exp(-dt*.85)-dt*.035,0.);g.z=max(g.z*exp(-dt*.42)-dt*.055,0.);
 /* at the walls of the box it thins out, so that nobody sees them */let e=(vec3f(id)+.5)/n;let wall=smoothstep(0.,.05,e.x)*smoothstep(1.,.95,e.x)*smoothstep(0.,.05,e.z)*smoothstep(1.,.95,e.z)*smoothstep(1.,.86,e.y);g*=mix(1.,wall,min(dt*20.,1.));if(h<c*.6){v.y=max(v.y,0.);}
 textureStore(oV,vec3i(id),vec4f(clamp(v,vec3f(-34.),vec3f(34.)),swell));textureStore(oG,vec3i(id),min(g,vec4f(2.2,1.6,3.,2.)));}
