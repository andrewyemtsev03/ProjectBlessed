//#use frost
// His own skin, frozen. Nothing is laid round him: what he is made of (bone, hide, cloth, iron) is changed where it stands in the picture's own surfaces, before any light falls on it, so his shape stays his to the pixel and everything is lit as the snow and the stone beside him are. In layers, from below:
//  glaze   all of him is wet dark ice, thin as varnish: his own colour colder and a little deeper, under a clear film that throws the lamps back (the film every wet stone has: g4). It stays bare in the hollows
//  rime    white needles, most on edges and on what looks up, in patches and feathers
//  snow    a dusting on what looks up
// It runs over him from the side the cold came from, feather by feather (delay2), and goes the same way when he thaws. The crack that kills him is laid over the finished picture (frost-crack)
@bindU var tM:texture_2d<f32>;
@bind var tD:texture_depth_2d;
@bind var c0:texture_2d<f32>;// his surface as it was: colour, metal
@bindU var c1:texture_2d<f32>;// which way it looks, how rough, what kind
@bind var c4:texture_2d<f32>;// the wet film on it
struct O{@builtin(position) p:vec4f,@location(0) @interpolate(flat) i:u32}
struct G{@location(0) a:vec4f,@location(1) b:vec4f,@location(2) c:vec4f}
@vertex fn vs(@builtin(vertex_index) v:u32,@builtin(instance_index) i:u32)->O{let f=A.f[i];if(f.d.w<.5||(f.t.w>1.5&&f.t.z>f.b.w+.03)){return O(vec4f(2.,2.,2.,1.),i);}let c=vec2f(select(0.,1.,v==1u||v==2u||v==4u),select(0.,1.,v==2u||v==4u||v==5u));let q=mix(f.s.xy-4.,f.s.zw+4.,c)/F.uOut;return O(vec4f(q.x*2.-1.,1.-q.y*2.,.5,1.),i);}
fn wide(p:vec2i)->vec3f{return worldAt((vec2f(p)+.5)/F.uRes,textureLoad(tD,p,0));}
@fragment fn fs(o:O)->G{let px=vec2i(o.p.xy);let d=textureLoad(tD,px,0);if(d>=1.){discard;}let f=A.f[o.i];let P=worldAt(o.p.xy/F.uRes,d);
 /* is it he? his mask was drawn without the tremble of the picture */let c=F.uVPn*vec4f(P,1.);let q=vec2i(vec2f(c.x/c.w*.5+.5,.5-c.y/c.w*.5)*F.uOut);var he=false;for(var k=0;k<9;k++){let t=textureLoad(tM,q+vec2i(k%3-1,k/3-1),0).xy;if(t.x>.5&&i32(t.x+.5)-1==i32(o.i)&&abs(t.y-c.w)<.035+.004*c.w){he=true;break;}}if(!he){discard;}
 let a0=textureLoad(c0,px,0);let a1=textureLoad(c1,px,0);let a4=textureLoad(c4,px,0);let N0=octD(a1.xy);let L=P-f.m.xyz;let m=F.uP[1].y*F.uRes.y*.5/c.w;/* pixels a metre */
 let n4=cloud3(L*17.);let n5=cloud3(L.yzx*9.+.3);let K=L+(vec3f(n4.r,n5.g,n4.g)-.5)*.045+(vec3f(n5.r,n4.r,n5.g)-.5)*.05;/* bent, or the grid the noise is kept on would show as squares */let n1=cloud3(K*.8+.13);let n2=cloud3(K*2.7+.41);let n3=cloud3(K*7.3);let fine=smoothstep(60.,420.,m);let mid=smoothstep(25.,160.,m);
 /* the frost's edge: it shoots ahead in feathers and fills in behind */let V=normalize(F.uCam-P);let nv=sat(dot(N0,V));let s=delay2(f,P);let on=f.t.y-s-((n2.r-.5)*.14+(n3.g-.5)*.16*mid);var grow=smoothstep(0.,.05,on);let full=smoothstep(.0,.45,on);if(f.t.z>=0.&&f.t.w<1.5){grow*=1.-smoothstep(0.,.42,f.t.z+(n2.g-.5)*.3);}if(grow<=0.){discard;}
 /* edges and hollows of him, a finger's width about each point */let r=clamp(m*.017,1.2,9.);let tw=blue(px,21);var cv=0.;for(var k=0;k<6;k++){let an=(f32(k)+tw)*1.0472;let e=px+vec2i(round(vec2f(cos(an),sin(an))*r*mix(.55,1.,fract(tw*7.+f32(k)*.38))));let Q=wide(e)-P;let l=length(Q);if(l>.12||l<1e-4){continue;}cv+=clamp(dot(octD(textureLoad(c1,e,0).xy)-N0,Q/l),-1.,1.);}cv*=.33;
 /* a beast of ten metres: patches as wide as a man's chest would be spots on it. There it lies closer, and only its grain is broken */let great=f.d.w>1.5;let up=N0.y;let nz=select((n2.g-.5)*1.5+(n3.r-.5)*1.6*mid+(n4.r-.5)*1.1*fine+(n1.r-.5)*mix(3.2,1.8,mid),(n2.g-.5)*.4+(n3.r-.5)*1.0*mid+(n4.r-.5)*1.1*fine+.36,great);
 /* thickest on his outline */let rim=pow(1.-nv,1.6);/* the front itself: a bright crust of new needles that runs on over him and settles */let run=select(0.,smoothstep(0.,.03,on)*smoothstep(.30,.06,on),f.t.z<0.);let rime=max(smoothstep(.02,.40,nz*.9+up*.55+cv*.45+rim*1.0-.46)*mix(.35,1.,full),run);let snow=max(smoothstep(.62,1.0,up+nz*.55)*full,run*.8);
 /* glaze */var al=a0.rgb*a0.rgb;let g=luma(al);al=vec3f(sqrt(g))*pale(vec3f(.014,.060,.32))*vec3f(.9,1.,1.)*mix(1.,.40,sat(-cv*1.5))+vec3f(.003,.014,.060);
 /* rime: needles, so its white is broken. Colder than snow is: in the light of a torch snow looks like bone, and he must be seen to be frozen from where the player stands *//* on dark cloth it lies thinner and the dark shows through */let own=mix(.50,1.,smoothstep(.015,.11,g));let ndl=(.72+.56*mix(.5,n4.g,fine))*own;al=mix(al,pale(vec3f(.085,.255,.74))*ndl,rime*.90);al=mix(al,pale(vec3f(.31,.55,1.))*mix(own,1.,.2),snow*.94);
 let w=max(rime*.8,snow);var ro=mix(a1.z,.42,.5);ro=mix(ro,.86,w);var N=normalize(N0+(vec3f(n3.r,n3.g,n2.r)-.5)*.5*mid*w+(vec3f(n4.r,n4.g,fract(n4.r+n4.g))-.5)*.75*fine*w+vec3f(0.,.35,0.)*snow);
 /* the film: it has run and frozen in drops */var Nf=normalize(N0+(vec3f(n2.r,n1.g,n2.g)-.5)*.9+(vec3f(n3.g,n2.r,n3.r)-.5)*2.2*mid+(vec3f(n4.g,n5.r,n4.r)-.5)*1.0*fine);var film=(1.-.85*w);/* not smoother than .30: below that the light throws back only the picture of a flame and no lamp (light.wgsl: mb) */let fr=mix(.36,.31,mid);
 var me=a0.a*(1.-w);var fl=select(a1.w,2.+.9*w*own,w>.30);
 let k=grow;return G(mix(a0,vec4f(sqrt(clamp(al,vec3f(0.),vec3f(1.))),me),k),vec4f(octE(normalize(mix(N0,N,k))),mix(a1.z,ro,k),select(a1.w,fl,k>.5)),mix(a4,vec4f(octE(Nf)*.5+.5,fr,film),k));}
