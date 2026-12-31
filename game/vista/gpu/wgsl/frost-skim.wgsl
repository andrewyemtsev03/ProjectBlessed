//#use common moon-tap thru frost-way
// The Still Heart's cold on water (the Lost Shore's river and its shallows; gpu/frost-bind.js: skim): a skin of ice shoots over it as the frost does over the ground, breaks into plates that drift apart and rock, and is gone as fast. Round whoever stands frozen in the water it holds as long as he does. Laid over the lit picture right after the sea (shore-sea.wgsl), so it brings its light with it
@bind var tD:texture_depth_2d;
@bind var tLand:texture_2d<f32>;// as in shore-sea.wgsl: height, still water
@vertex fn vs(@builtin(vertex_index) v:u32)->@builtin(position) vec4f{return vec4f(f32(v&1u)*4.-1.,f32(v>>1u)*4.-1.,.5,1.);}
fn landAt(p:vec2f)->vec4f{return textureSampleLevel(tLand,sCla,(p-A.l.xy+.1)*A.l.zw,0.);}
@fragment fn fs(@builtin(position) o:vec4f)->@location(0) vec4f{let d=textureLoad(tD,vec2i(o.xy),0);let P=worldAt(o.xy/F.uRes,min(d,.99999));let G=landAt(P.xz);let still=max(G.y,0.);let up=still-P.y;if(d>=1.||up<.005||up>3.||P.y-G.x>.12){discard;}
 let V=normalize(F.uCam-P);let Q=P+V*(up/max(V.y,.2));let L=landAt(Q.xz);let deep=max(L.y,0.)-L.x;if(deep<.015){discard;}let w=linZ(d)/(F.uP[1].y*F.uRes.y*.5);
 var on=A.v.w>.5&&A.v.x<GONE+.05&&near(Q.xz);if(!on){for(var k=0;k<16;k++){let f=A.f[k];if(f.d.w>.5&&distance(Q.xz,f.at.xz)<f.at.w+2.3){on=true;break;}}}if(!on){discard;}let y=way(Q.xz);let go=smoothstep(.6,1.5,A.v.x);let out=normalize(Q.xz-A.w.xz+vec2f(1e-3));/* the small waves under it carry it: it gives a little, and the pieces drift apart */let sway=vec2f(sin(Q.z*1.9+F.uTime*2.3),cos(Q.x*1.7+F.uTime*2.0))*.035;let q=Q.xz-out*go*.30+sway;let R=rime(q,w,.86,true);if(R.much<.03||R.left>=1.||R.age<0.){discard;}
 let n=noise(q*.62).r*.55+noise(q*2.4+.3).g*.45;let broke=smoothstep(.45,1.0,A.v.x)*step(A.v.x,GONE+.2);let gap=.012+.10*broke+.50*R.left;/* no straight cut: the edges are chipped */let e=R.edge+(noise(q*1.6).g-.5)*.10-gap;let slab=smoothstep(0.,w*1.3+.01,e)*smoothstep(.30,.50,n+.30*sqrt(R.much)*(1.-exp(-R.age/.10))-.35*R.left);
 let rim=smoothstep(.06+w,.0,e)*slab;/* each leans its own way */let tilt=sin(F.uTime*4.3+R.id*37.)*broke;let lean=dot(R.slab,vec2f(cos(R.id*50.),sin(R.id*50.)))*tilt*1.6+tilt*.22;
 let ice=slab*(.20+.34*smoothstep(.40,.70,n)+.36*rim)*(1.-.8*R.left);let k=sat(max(ice,R.fern*.86*(1.-.5*broke))*smoothstep(.015,.05,deep));if(k<.004){discard;}
 let tap=moonTap(Q+vec3f(0.,.04,0.))*cloud(Q);let sun=F.uMoonCol*max(F.uMoonDir.y,0.)/PI;let air=mix(F.uSkyH,F.uSkyZ,.5);let white=mix(vec3f(.52,.70,.78),vec3f(.74,.80,.84),max(R.fern,rim));let H=normalize(V+F.uMoonDir);let glint=pow(sat(dot(H,normalize(vec3f(lean*.35+(n-.5)*.3,1.,tilt*.2)))),90.)*slab*.35;
 let c=white*(sun*mix(.10,1.,tap)*clamp(1.+lean,.55,1.4)+air*.70)+F.uMoonCol*tap*glint*.25;return ok4(vec4f(c*k,k));}
