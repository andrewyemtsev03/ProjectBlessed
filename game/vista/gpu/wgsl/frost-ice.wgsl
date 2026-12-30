//#use frost
// The blocks of ice one of the frozen dead stands in, and falls into (js/frost-break.js). Each is a body with flat faces, and every pixel knows all of them: so it knows how far the eye looks into the ice there, where the far side is, and whether a bone stands in between.
//  old outside   what was his skin of ice: rounded, lumpy, white with rime
//  broken face   flat, with the shallow ripples of a break, wet and smooth, sharp at its rims, which are crushed white; it frosts over while it lies
//  inside        clear blue grey where it froze slowly, clouded where it is full of air; what lies behind is seen through it, the darker and bluer the deeper
// Nothing here gives light: colour, roughness and a clear film go into the G-buffer, and the place's own lamps, torch and moon do the rest
struct Tri{a:vec4f,b:vec4f,c:vec4f}// three corners as he stood, and: which block, which of its faces, 1: a broken one
struct Pc{m0:vec4f,m1:vec4f,m2:vec4f,p0:vec4f,p1:vec4f,p2:vec4f,k:vec4f,c:vec4f,h:vec4f,e:vec4f}// where it is now, and a picture ago | how much of it is left, seconds since the blow (-1: it holds), how many faces (old ones + 64 x all), 0..1 frosted over | the point it melts towards, a number of its own | its middle, spare | where the blow met him, seconds until this block came away
@bind var<storage,read> T:array<Tri>;
@bind var<storage,read> Q:array<Pc>;
@bind var<storage,read> E:array<vec4f>;// the faces: 24 for each block, n x = w
@bindU var c0:texture_2d<f32>;
@bindU var tK:texture_depth_2d;// what stood there before the ice was drawn
const SLOT=2048u;
struct O{@builtin(position) p:vec4f,@location(0) w:vec3f,@location(1) a:vec4f,@location(2) b:vec4f,@location(3) l:vec3f,@location(4) @interpolate(flat) q:vec3u}
fn to(a:vec4f,b:vec4f,c:vec4f,p:vec3f)->vec3f{return vec3f(dot(a.xyz,p)+a.w,dot(b.xyz,p)+b.w,dot(c.xyz,p)+c.w);}
@vertex fn vs(@builtin(vertex_index) v:u32,@builtin(instance_index) n:u32)->O{var o:O;o.p=vec4f(0.,0.,2.,1.);let t=T[n];let pc=n/SLOT*32u+u32(t.a.w+.5);let q=Q[pc];if(q.k.x<=.02){return o;}
 let f=E[pc*24u+u32(t.b.w+.5)];let g=(t.a.xyz+t.b.xyz+t.c.xyz)/3.;let wn=vec3f(dot(q.m0.xyz,f.xyz),dot(q.m1.xyz,f.xyz),dot(q.m2.xyz,f.xyz));if(dot(wn,normalize(F.uCam-to(q.m0,q.m1,q.m2,g)))<-.30){return o;}
 /* nine small triangles for each large one */var tb=array<vec2u,27>(vec2u(0,0),vec2u(1,0),vec2u(0,1),vec2u(1,0),vec2u(1,1),vec2u(0,1),vec2u(1,0),vec2u(2,0),vec2u(1,1),vec2u(2,0),vec2u(2,1),vec2u(1,1),vec2u(2,0),vec2u(3,0),vec2u(2,1),vec2u(0,1),vec2u(1,1),vec2u(0,2),vec2u(1,1),vec2u(1,2),vec2u(0,2),vec2u(1,1),vec2u(2,1),vec2u(1,2),vec2u(0,2),vec2u(1,2),vec2u(0,3));
 let u=vec2f(tb[v])/3.;var p=t.a.xyz+(t.b.xyz-t.a.xyz)*u.x+(t.c.xyz-t.a.xyz)*u.y;/* uneven: by the place alone, so that two faces keep the rim they share */let r=p-q.h.xyz;let c=cloud3(p*2.6);p+=normalize(r+vec3f(1e-4))*((c.r-.5)*.060+(cloud3(p*6.1+.3).g-.5)*.022)*min(length(r)*9.,1.);
 let s=q.c.xyz+(p-q.c.xyz)*q.k.x;let w=to(q.m0,q.m1,q.m2,s);let w0=to(q.p0,q.p1,q.p2,s);o.p=F.uVP*vec4f(w,1.);o.a=F.uVPn*vec4f(w,1.);o.b=F.uPVPn*vec4f(w0,1.);o.w=w;o.l=p;o.q=vec3u(pc,u32(t.b.w+.5),u32(t.c.w+.5));return o;}
// crooked cells: how near the closest border is (a crack)
struct G{@location(0) a:vec4f,@location(1) b:vec4f,@location(2) c:vec4f,@location(3) d:vec4f,@location(4) e:vec4f}
@fragment fn fs(o:O)->G{let q=Q[o.q.x];let R=transpose(mat3x3f(q.m0.xyz,q.m1.xyz,q.m2.xyz));let L=o.l;let V=normalize(F.uCam-o.w);let rd=-(vec3f(dot(R[0],V),dot(R[1],V),dot(R[2],V)));
 let cn=u32(q.k.z+.5);let old=cn%64u;let all=cn/64u;let base=o.q.x*24u;let broken=o.q.z==1u;let me=E[base+o.q.y];let seed=q.c.w;
 let n1=cloud3(L*1.7+seed);let n2=cloud3(L*5.3+seed*3.);let n3=cloud3(L*17.+seed);
 /* the rims: how near the next face is; how far it is through to the other side */var N=me.xyz*1e-3;var rim=9.;var scar=9.;var out=9.;var far=0u;let wd=select(.016,.0045,broken)*(.6+.9*n2.r);let on=dot(me.xyz,L)-me.w;for(var k=0u;k<all;k++){let e=E[base+k];let d=e.w-dot(e.xyz,L)+min(on,0.);if(k!=o.q.y){rim=min(rim,abs(d));if(k>=old){scar=min(scar,abs(d));}}N+=e.xyz*exp(-max(d,0.)/wd);let c=dot(e.xyz,rd);if(c>1e-4){let t=max(d,0.)/c;if(t<out){out=t;far=k;}}}
 if(broken){scar=9.;}out=min(out,.7);
 /* the far side: its rims shine through as pale lines */var line=9.;{let p=L+rd*out;for(var k=0u;k<all;k++){if(k!=far){let e=E[base+k];line=min(line,abs(e.w-dot(e.xyz,p)));}}}
 out*=q.k.x;var n=normalize(N);let bump=vec3f(n2.r-.5,n3.r-.5,n2.g-.5);
 if(broken){/* a shell break: ripples that run out from one place on its rim */let c0h=h33(vec3f(seed*31.,f32(o.q.y)*3.1,7.))-.5;let r=L-(q.h.xyz+c0h*.30);let l=length(r);n=normalize(n+r/max(l,.02)*sin(l*(110.+60.*c0h.x)+n1.r*9.)*.055+bump*.20+(cloud3(L*3.1+seed).rgr-.5)*.42);}else{n=normalize(n+(vec3f(n1.r,n2.g,n1.g)-.5)*.55+bump*.35+(n3.grg-.5)*.12);}
 var Nw=normalize(vec3f(dot(q.m0.xyz,n),dot(q.m1.xyz,n),dot(q.m2.xyz,n)));if(dot(Nw,V)<.04){Nw=normalize(Nw+V*(.04-dot(Nw,V)));}
 /* what stands behind, a little bent */let px=vec2i(o.p.xy);let z=o.a.w;let vn=(F.uV*vec4f(Nw,0.)).xy;let m=F.uP[1].y*F.uRes.y*.5/z;var qx=clamp(px+vec2i(vec2f(-vn.x,vn.y)*min(out,.10)*.16*m),vec2i(0),vec2i(F.uRes)-1);var zb=linZ(textureLoad(tK,qx,0));if(zb<z){qx=px;zb=linZ(textureLoad(tK,qx,0));}let fw=-vec3f(F.uV[0].z,F.uV[1].z,F.uV[2].z);let away=(zb-z)/max(dot(-V,fw),.1);let bone=away<out+.004;let deep=clamp(min(away,out),0.,.7);let back=textureLoad(c0,qx,0).rgb;
 let holds=q.k.y<0.;let cloudy=smoothstep(.36,.80,n1.r*.55+n2.g*.45+select(0.,.05,broken))*select(1.,.55,holds);let dim=mix(2.2,11.,cloudy);let thru=exp(-dim*(deep+.006));
 let core=mix(vec3f(.052,.120,.215),vec3f(.022,.066,.140),smoothstep(.04,.25,deep));let milk=vec3f(.13,.24,.40)*(.80+.4*n2.r);var al=mix(core,milk,cloudy*(1.-exp(-14.*deep))*.8);
 al=mix(al,back*back*select(vec3f(.34,.42,.52),vec3f(.98,1.0,.98),bone),thru*select(.34,1.,bone));al+=vec3f(.09,.15,.22)*smoothstep(.006,.001,line)*exp(-9.*out)*.7*(1.-cloudy)*(1.-select(0.,.8,bone));/* the faces on the far side throw the light back, each at its own slant: some stand blue in the depth */if(!holds){let g=h33(vec3f(f32(far)*1.7,seed*9.,2.));let toward=sat(dot(E[base+far].xyz,rd));al+=vec3f(.05,.17,.36)*g.x*g.x*smoothstep(.35,.95,toward)*exp(-4.*out)*(1.-cloudy*.6)*(1.-select(0.,.85,bone));}
 /* old cracks and air in it */let vein=smoothstep(.035,.0,abs(cloud3(L*2.3+seed*5.).g-.5))*smoothstep(.45,.6,n1.g);al=mix(al,vec3f(.24,.32,.43),vein*.4);
 var white=0.;var gap=0.;var shut=0.;/* rims are crushed */white=max(white,smoothstep(select(.0055,.011,broken),.0010,rim-.007*(n3.r-.4))*select(.22,.90,broken));
 /* rime on what was outside; on what is broken only with time */var cover=select(smoothstep(.47,.66,n1.g*.60+n2.r*.32+n3.g*.08+.10*max(Nw.y,0.)-.03)*select(.78,.42,bone&&deep<.10),smoothstep(1.05,.55,n2.r*.5+n3.g*.5+(1.-q.k.w)*.62)*q.k.w*.85,broken);
 /* the blow: white lines run out from where it met him, along the faces it will part at and all through between */if(!broken&&!holds){let d=distance(L,q.e.xyz);let r=q.k.y*20.-d;let ran=smoothstep(0.,.05,r);if(ran>0.){/* each a dark gap between two white lips: by any light one of them shows */let w=max(.007+.006*exp(-d*3.),2.9/m)/* never thinner than the picture can show */;shut=ran;/* a star of breaks that all go through the spot he was hit */var c=9.;for(var k=0;k<5;k++){let a=f32(k)*.628+(hash1(f32(k)*3.7)-.5)*.30;let g=normalize(vec3f(cos(a),sin(a),(hash1(f32(k)*5.1)-.5)*.9));c=min(c,abs(dot(L-q.e.xyz,g)+(n1.g-.5)*.16*sat(d*3.)+(n2.g-.5)*.05));}let open=1.;let lips=max(smoothstep(w*2.1,w*1.6,scar),smoothstep(w*2.,w*1.5,c)*open);gap=ran*max(smoothstep(w*1.5,w*.9,scar),smoothstep(w*1.15,w*.7,c)*open);white=max(white,ran*lips*.8);white=max(white,ran*smoothstep(.07,.02,d)*.7);}}
 if(broken){/* a fresh break is bruised: white patches, most where the blade met him */let d=distance(L,q.e.xyz);white=max(white,smoothstep(.22,.04,d+.14*n2.r)*.8);}
 let rime=vec3f(.24,.34,.48)*(.75+.40*n3.r)*(.8+.4*n2.g);
 cover*=select(1.,.55,!broken);al=mix(al,rime,cover*select(.88,.8,broken));/* no light goes through him any more: he darkens behind the front, and the lips of the cracks stand out */al*=1.-.60*shut;al=mix(al,vec3f(.50,.61,.74),white);al=mix(al,vec3f(.010,.022,.045),gap);let matt=max(cover,white)*(1.-gap);let e=octE(Nw);/* the film: ice is wet where it has just broken */let film=select(.95*(1.-.80*matt),.97*(1.-.85*cover)*(1.-.45*white),broken);let slick=select(.24+.12*n2.r,.075+.10*n2.g+.10*n3.r*n3.r,broken);
 /* cloudy ice and rime pass light on inside themselves, clear ice hardly */let soft=2.+mix(.10+.40*cloudy*(1.-thru),.70,matt);
 return G(vec4f(sqrt(clamp(al,vec3f(0.),vec3f(1.))),0.),vec4f(e,mix(.42,.80,matt),soft),vec4f((o.a.xy/o.a.w-o.b.xy/o.b.w)*vec2f(.5,-.5),1.,0.),vec4f(0.),vec4f(e*.5+.5,slick,film));}
