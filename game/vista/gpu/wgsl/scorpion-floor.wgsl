//#use scorpion-at
// What her blows do to the floor itself, in the G-buffer before any light falls on it: cracks and a hole where the sting broke the stone, venom that shines black and dries to a stain, scratches of a claw, sand driven over the stone.
// And the floor she is about to cover: sand creeps over it, driven into waves that the low sun picks out, until the carving under it is gone: pale on the pavement, turned up dark in the dunes. It ends where the blow ends, ragged, without a line drawn round it
@bind var tD:texture_depth_2d;
@bind var c0:texture_2d<f32>;
@bind var c1:texture_2d<f32>;
@bind var tH:texture_2d<f32>;
struct ScG{@location(0) a:vec4f,@location(1) b:vec4f}
@vertex fn vs(@builtin(vertex_index) v:u32)->@builtin(position) vec4f{return vec4f(f32((v<<1u)&2u)*2.-1.,f32(v&2u)*2.-1.,0.,1.);}
@fragment fn fs(@builtin(position) q:vec4f)->ScG{let px=vec2i(q.xy);let d=textureLoad(tD,px,0);if(d>=1.){discard;}let P=worldAt((vec2f(px)+.5)/F.uRes,d);let x=P.xz;let v=textureSampleLevel(tH,sCla,(x-M.m.xy)*M.m.z,0.);
 var Z=vec3f(-9.);if(M.k.x>0.){Z=sc_zone(x);}var near=false;for(var i=0;i<6;i++){near=near||(M.h[i].w<9.&&distance(x,M.h[i].xy)<M.h[i].z*1.3);}if(v.y+v.z+abs(v.w)<.004&&Z.x<-.3&&!near){discard;}
 let fl=sc_onFloor(P);if(fl<=0.){discard;}let a0=textureLoad(c0,px,0);let a1=textureLoad(c1,px,0);var N=octD(a1.xy);if(N.y<.35){discard;}var al=a0.rgb*a0.rgb;var ro=a1.z;var me=a0.a;/* 1 = it gives nothing back of the sky but its own colour: holes and venom stay dark even against the sun */let foot=length(P-F.uCam)*2./(F.uP[1].y*F.uRes.y);let t=M.a.x;let n1=noise(x*.115);let n2=noise(x*.43+.3);let n3=noise(x*1.9);var nudge=vec2f(0.);let sand=SC_SAND*(.84+.36*n3.g);
 /* is there sand already? It is bright and yellow, the stone is not */let old=luma(al);let isSand=smoothstep(.22,.34,old);
 // ---- a film of fresh sand
 let film=smoothstep(.10,.62,v.y+.55*(n3.b-.5)+.3*(n2.g-.5))*step(.02,v.y)*fl;al=mix(al,sand*mix(1.,.72,isSand),film*.88);ro=mix(ro,.95,film);nudge+=(n3.gb-.5)*.45*film;
 // ---- the warned floor
 if(M.k.x>0.&&Z.x>-.3){let p=M.z.w;let y1=sc_turn(x);let rag=(sc_val(y1*1.9)-.5)*.62+(sc_val(y1*6.1)-.5)*.22;let in0=smoothstep(-.04,.16,Z.x+rag*.8)*M.k.x*fl*select(1.,1.-smoothstep(.1,.5,moonTap(P+vec3f(0.,.05,0.))),M.k.z>.5);
  /* streaks run the way the blow will go: outward for a claw, on for a charge */let c=cos(M.y.x);let s=sin(M.y.x);let e=x-M.z.xy;let r=select(vec2f(dot(e,vec2f(c,-s)),dot(e,vec2f(s,c))),vec2f(atan2(Z.z,dot(e,vec2f(s,c)))*M.y.w*.7,Z.y),M.z.z<1.5);let all=M.y.y>3.2;let g=select(r,y1,all);let w=sc_val(sc_turn(vec2f(g.x*1.7,g.y*select(.45,1.3,all)-t*.8)))*.6+sc_val(vec2f(g.x*4.6,g.y*select(1.2,4.1,all)-t*1.9))*.4;
  let k=in0*smoothstep(.60-.46*p,.74-.46*p,w+.10*(n3.b-.5));let dune=smoothstep(12.4,13.6,length(x));let into=sand*mix(1.12,.50,dune);al=mix(al,into,k*mix(.84,.97,M.k.y));ro=mix(ro,.96,k);
  /* waves across the way of the blow, crooked, running the way it will go */let way=select(vec2f(s,c),e/max(length(e),.1),M.z.z<1.5);let ph=(Z.y+(sc_val(y1*1.15)-.5)*.75+(sc_val(y1*3.3)-.5)*.45)*13.-t*2.6;N=normalize(mix(N,vec3f(0.,1.,0.),k*.85));nudge+=(way*cos(ph)*(.24+.26*p)*(.5+n3.r)+(n3.gb-.5)*.5)*k;al*=1.-k*.16*smoothstep(.1,.95,sin(ph))*p;/* what is not yet covered is swept bare and darker */al*=1.-.42*in0*(1.-k)*smoothstep(0.,.35,p);}
 // ---- broken stone
 for(var i=0;i<6;i++){let H=M.h[i];let l=distance(x,H.xy);if(H.w>=9.||l>H.z*1.3){continue;}let g=smoothstep(9.,6.,H.w)*fl;let e=x-H.xy;let an=atan2(e.x,e.y);let u=e/max(l,1e-3);let open=smoothstep(0.,.07,H.w);let seed=hash2(floor(H.xy*7.)+3.);
  /* some run far, crooked, and thin out; between them the stone is in pieces near the middle */var line=0.;for(var j=0;j<7;j++){let a=6.2832*(f32(j)+.75*hash1(seed*91.+f32(j)))/7.;let len=H.z*(.65+.65*hash1(seed*37.+f32(j)*3.));let w=sc_wrapA(an-a-(noise(vec2f(l*.33+f32(j)*.37,seed)).r-.5)*.95)*l;line=max(line,smoothstep(max(.13*(1.-l/len)+.02,foot*1.6),0.,abs(w))*step(l,len));}
  let W=sc_plate(x*2.3+(n2.rg-.5)*.8);let pieces=smoothstep(max(.10,foot*3.),0.,W.x)*smoothstep(H.z*.55,H.z*.16,l+.2*(n3.r-.5));let hole=smoothstep(.24,.12,l+.12*(n3.g-.5));let dark=max(max(line,pieces),hole)*open*g;
  /* fresh stone is pale where flakes came off */let flake=smoothstep(H.z*.34,H.z*.14,l+.35*(n2.b-.5))*step(.45,W.y)*open*g;al=mix(al,vec3f(.46,.36,.25)*(.75+.5*n3.r),flake*.45*(1.-dark));let tilt=(hash22(vec2f(W.y*91.,W.y*37.))-.5)*.55*smoothstep(H.z*.6,H.z*.2,l)*open*g;nudge+=tilt+u*hole*.8;al=mix(al,vec3f(.018,.013,.010),dark*.95);me=mix(me,1.,dark);ro=mix(ro,1.,dark);}
 // ---- scratches: a dark cut with pale stone dust along its lips
 if(v.w>.01){let g=smoothstep(.35,.75,v.w+.35*(n3.r-.5))*fl;let lip=smoothstep(.05,.30,v.w)*(1.-g)*fl;al=mix(al,vec3f(.50,.34,.19),lip*.55);al=mix(al,vec3f(.035,.022,.013),g*.88*min(1.,v.w*2.));me=mix(me,1.,g*.8*min(1.,v.w*2.));}
 // ---- the print of a paw: pressed into sand, on the stone the dust it carried and the sand it pushed aside
 if(v.w<-.01){let k=smoothstep(.02,.45,-v.w)*fl;let e=.06*M.m.z;let u=(x-M.m.xy)*M.m.z;let g=vec2f(textureSampleLevel(tH,sCla,u+vec2f(e,0.),0.).w-textureSampleLevel(tH,sCla,u-vec2f(e,0.),0.).w,textureSampleLevel(tH,sCla,u+vec2f(0.,e),0.).w-textureSampleLevel(tH,sCla,u-vec2f(0.,e),0.).w);al=mix(mix(al,sand*1.05,.72*k),al*(1.-.50*k),isSand);nudge-=clamp(g,vec2f(-1.),vec2f(1.))*mix(.5,1.1,isSand)*fl;ro=mix(ro,.97,k);}
 // ---- venom
 if(v.z>.004){let e=(n3.r-.5)*.26+(n2.b-.5)*.12;let k=smoothstep(.02,.10,v.z+e*step(v.z,.95)*.4)*smoothstep(0.,.10,v.z)*fl;let wet=smoothstep(.28,.62,v.z);/* it dries from the rim, darkest there */let brim=smoothstep(.9,.35,v.z)*(1.-wet);al=mix(al,mix(mix(al*.22,vec3f(.030,.020,.010),.5),vec3f(.036,.017,.006),wet),k*mix(.80,.97,wet));ro=mix(ro,mix(.95,.80,wet),k);if(wet>.05){let flatN=normalize(mix(N,vec3f((n2.r-.5)*.10,1.,(n2.g-.5)*.10),wet*.4));N=normalize(mix(N,flatN,k));nudge*=1.-k*wet;}al*=1.-.25*brim*k;me=mix(me,1.,k*mix(.7,.55,wet));}
 N=normalize(N+vec3f(nudge.x,0.,nudge.y)*.8);let V=normalize(F.uCam-P);if(dot(N,V)<.03){N=normalize(N+V*(.03-dot(N,V)));}return ScG(vec4f(sqrt(clamp(al,vec3f(0.),vec3f(1.))),me),vec4f(octE(N),ro,a1.w));}
fn sc_wrapA(a:f32)->f32{return atan2(sin(a),cos(a));}
