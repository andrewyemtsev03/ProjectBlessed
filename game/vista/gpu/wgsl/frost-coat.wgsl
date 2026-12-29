//#use frost
// Ice on the frozen: laid over their finished surface in the G-buffer before any light falls on it, so lamps, moon and mirrors find it there like anything else.
//  rime    white and matt, thick on the side the breath came from, on what looks up and low down; it leaves the hollows free, so that a face stays a face
//  glaze   a clear skin with a shape of its own (the film of light.wgsl) over what the rime leaves open; the thing below goes darker and colder
//  cracks  a few white planes in it; before it lets go they run through all of it, and then it comes away piece by piece
@bindU var tM:texture_2d<f32>;
@bind var tD:texture_depth_2d;
@bind var c0:texture_2d<f32>;
@bind var c1:texture_2d<f32>;
@bind var c4:texture_2d<f32>;
struct G{@location(0) a:vec4f,@location(1) b:vec4f,@location(2) e:vec4f}
@vertex fn vs(@builtin(vertex_index) i:u32)->@builtin(position) vec4f{return vec4f(f32(i32(i&1u)*4-1),f32(i32(i>>1u)*4-1),0.,1.);}
struct Cell{e:f32,id:f32}
// crooked pieces some centimetres wide: how far to the nearest border, and which piece
fn piece(x:vec3f)->Cell{let b=floor(x);let f=x-b;var d1=9.;var g1=vec3f(0.);var n1=vec3f(0.);for(var k=0;k<27;k++){let o=vec3f(f32(k%3),f32(k/3%3),f32(k/9))-1.;let r=o+h33(b+o+97.)-f;let d=dot(r,r);if(d<d1){d1=d;g1=r;n1=b+o;}}
 var e=9.;for(var k=0;k<27;k++){let o=vec3f(f32(k%3),f32(k/3%3),f32(k/9))-1.;let r=o+h33(b+o+97.)-f;let s=r-g1;if(dot(s,s)>1e-4){e=min(e,dot(.5*(g1+r),normalize(s)));}}return Cell(e,h31(n1+13.));}
@fragment fn fs(@builtin(position) q:vec4f)->G{let px=vec2i(q.xy);let z=linZ(textureLoad(tD,px,0));
 /* the bodies of the mask are a little coarser than those one sees */var m=textureLoad(tM,px,0);if(m.x<.5||abs(m.y-z)>.05){for(var k=0;k<8;k++){let a=f32(k)*.785;let t=textureLoad(tM,px+vec2i(vec2f(cos(a),sin(a))*select(2.,4.,(k&1)==1)),0);if(t.x>.5&&abs(t.y-z)<abs(m.y-z)+select(0.,9.,m.x<.5)){m=t;}}}
 if(m.x<.5||abs(m.y-z)>.10){discard;}let i=i32(m.x+.5)-1;let f=A.f[i];let P=worldAt((vec2f(px)+.5)/F.uRes,textureLoad(tD,px,0));let L=P-f.m.xyz;
 let a0=textureLoad(c0,px,0);let a1=textureLoad(c1,px,0);let a4=textureLoad(c4,px,0);let N=octD(a1.xy);let V=normalize(F.uCam-P);var al=a0.rgb*a0.rgb;
 let n1=cloud3(L*.42+.17);let n2=cloud3(L*1.35+.6);let n3=cloud3(L*4.1);let n=n1.g*.42+n2.g*.36+n3.r*.22;
 let far=(f.t.y-delay(i,P)-.04*n2.r)/.07;if(far<=0.){discard;}var on=sat(far);let W=piece(L*mix(9.5,6.,sat(f.at.w*.8))+(n3.rgr-.5)*.35);
 /* it lets go */let rel=f.t.z;if(rel>=0.){if(f.t.w>1.5){if(rel>select(.01+.15*W.id,.012+.05*W.id,f.b.w>.5)){discard;}}else{/* nobody died: it melts off him, thin places first */let k=smoothstep(rel*3.6-.35,rel*3.6,n*.9+.12);if(k<=.004){discard;}on*=k;}}
 let up=N.y;let wind=dot(N.xz,f.d.xy);let low=smoothstep(.55,.0,(P.y-f.at.y)/max(f.t.x,.5));let old=luma(al);
 let r0=n+.16*max(up,0.)+.13*wind+.15*low+.07*smoothstep(.02,.16,old)-.05*smoothstep(.35,.9,(P.y-f.at.y)/max(f.t.x,.5));let R=smoothstep(.455,.60,r0)*on;let thin=smoothstep(.36,.52,r0)*on;
 /* what is below the clear ice */let grey=vec3f(old)*vec3f(.80,.96,1.10);let sunny=1.+.55*A.k.w;var c=mix(al,mix(al,grey,.62)*vec3f(.76,.92,1.12)+vec3f(.018,.028,.038),on*.85);c=mix(c,vec3f(.13,.22,.38),thin*.46*sunny);
 /* rime in feathers */let grain=cloud3(L*9.3).r;/* on bone it must not come out darker than the bone */let rime=(sunny+.55*smoothstep(.14,.40,old))*mix(vec3f(.37,.45,.61),vec3f(.27,.43,.70),smoothstep(.14,.40,old)*(1.-A.k.w))*(.55+.80*grain)*mix(.70,1.12,n3.g)*mix(.32,1.12,smoothstep(.01,.13,old));c=mix(c,rime,R*(.86-.22*smoothstep(.40,.62,grain)));
 /* cracks */let strain=sat(f.t.w);let line=smoothstep(.028+.035*strain,.004,W.e)*mix(step(.72,fract(W.id*7.3)),1.,smoothstep(.05,.8,strain))*on;let pane=step(.80,fract(W.id*5.1))*smoothstep(.25,.0,W.e);c=mix(c,vec3f(.50,.58,.74),line*mix(.42,.9,strain)*.8);c=mix(c,c*1.25+.03,pane*.35*on);
 var fl=a1.w;let bright=R*smoothstep(.25,.8,on);if(bright>.45){fl=2.+min(bright*.62,.94);}else if(fl>=4.){fl=0.;}
 let ro=mix(mix(a1.z,.42,on*.5),.74,R);let bump=vec3f(n2.r-.5,n3.g-.5,n2.g-.5)*1.25+vec3f(n3.r-.5,n1.r-.5,cloud3(L*3.1+.4).g-.5)*.8;var N2=normalize(N+bump*(.28+.35*R)*on);if(dot(N2,V)<.03){N2=normalize(N2+V*(.03-dot(N2,V)));}
 /* the clear skin: smoother than what it covers, in lumps, each pane a little turned */let tilt=(h33(vec3f(W.id*97.,W.id*31.,3.))-.5)*.34;var Nf=normalize(mix(N,V,.10)+bump*.42+tilt);if(dot(Nf,V)<.03){Nf=normalize(Nf+V*(.03-dot(Nf,V)));}
 let ice=on*(1.-.72*R)*mix(.62,.96,smoothstep(.35,.6,n1.r))*(1.-line*.5);
 return G(vec4f(sqrt(clamp(c,vec3f(0.),vec3f(1.))),a0.a*(1.-.8*on)),vec4f(octE(N2),ro,fl),vec4f(octE(Nf)*.5+.5,mix(.20,.09,n2.g),max(a4.w*(1.-on),ice*.92)));}
