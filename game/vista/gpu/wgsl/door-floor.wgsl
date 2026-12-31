//#use door-at
// What he does to the floor itself, in the G-buffer before any light falls on it: broken brick, soot, brick that glows, the water burnt off it. And the floor he is about to strike.
// The warning is his own: a door stands ajar under the whole works. Where he will strike, the very bricks of this floor (assets/door/bricks.bin) are broken out along the edge of the rule: some are gone and one looks down on what burns below, the next ones lie sunk or on their side, and the lamps and his fire light them so, for all of it is done before the light. A brick belongs to the place or it does not (its middle decides), so the edge is as crooked as the paving and never farther from the rule than half a brick.
// Inside the bricks lie as they lay, wet and dark; only cracks run through them, the way this very blow will go, and the fire follows them until it strikes. Where the roof will come down the floor shows what falls: cold light, broken up as glass breaks it
@bind var tD:texture_depth_2d;
@bind var c0:texture_2d<f32>;
@bind var c1:texture_2d<f32>;
@bind var c3:texture_2d<f32>;/* what shines there by itself */
@bind var tH:texture_2d<f32>;
@bindU var tB:texture_2d<f32>;/* which brick lies here, 0 none */
@bind var<storage,read> BR:array<vec4f>;/* two for each: its middle x,z, cos and sin of its long side | half its length, half its width, chance, its top */
struct DoG{@location(0) a:vec4f,@location(1) b:vec4f,@location(2) c:vec4f}
@vertex fn vs(@builtin(vertex_index) v:u32)->@builtin(position) vec4f{return vec4f(f32((v<<1u)&2u)*2.-1.,f32(v&2u)*2.-1.,0.,1.);}
fn lumAt(p:vec2i)->f32{let a=textureLoad(c0,clamp(p,vec2i(0),vec2i(F.uRes)-1),0).rgb;return luma(a);}
// a brick: its middle, how far inside its border (less than 0 in the joint), its two chances
struct Bk{c:vec2f,d:f32,h:vec2f}
fn brick(x:vec2f)->Bk{let n=vec2f(textureDimensions(tB));let i=i32(textureLoad(tB,clamp(vec2i((x-M.m.xy)*M.m.z*n),vec2i(0),vec2i(n)-1),0).r+.5);
 if(i>0){let A=BR[i*2-2];let B=BR[i*2-1];let e=x-A.xy;let q=abs(vec2f(dot(e,A.zw),e.y*A.z-e.x*A.w));return Bk(A.xy,min(B.x-q.x,B.y-q.y),vec2f(B.z,fract(B.z*61.7)));}
 /* bare ground, where no brick is left: clods */let w=x*4.6;let b=floor(w);let f=w-b;var d1=9.;var d2=9.;var g=vec2f(0.);var o1=b;for(var k=0;k<9;k++){let o=vec2f(f32(k%3),f32(k/3))-1.;let r=o+hash22(b+o+57.)*.8+.1-f;let d=dot(r,r);if(d<d1){d2=d1;d1=d;g=r;o1=b+o;}else{d2=min(d2,d);}}return Bk(x+g/4.6,(sqrt(d2)-sqrt(d1))*.10,hash22(o1+13.));}
// 1 = this brick is gone. mc: metres its middle lies inside the rule's edge. Here two or three side by side, there none
fn gone(b:Bk,mc:f32,p:f32,much:f32)->f32{if(mc<0.){return 0.;}let n=noise(b.c*.31+.13);let r=rimAt(b,mc)*smoothstep(.38,.56,n.b*.7+b.h.y*.3);return step(b.h.x*.75+.12,r*much);}
// how far the edge has crumbled inward here, 1 at the edge: in tongues, a brick deep in one place and five in the next
fn rimAt(b:Bk,mc:f32)->f32{let n=noise(b.c*.21+.4);let m=noise(b.c*.74);let wide=.17+1.10*pow(smoothstep(.40,.74,n.r*.55+m.g*.45),1.5);return step(0.,mc)*sat(1.15-mc/wide);}
@fragment fn fs(@builtin(position) q:vec4f)->DoG{let px=vec2i(q.xy);let d=textureLoad(tD,px,0);if(d>=1.){discard;}let P=worldAt((vec2f(px)+.5)/F.uRes,d);let h=P.y-M.m.w;if(abs(h)>.17){discard;}let x=P.xz;let uv=(x-M.m.xy)*M.m.z;if(any(uv<vec2f(0.))||any(uv>=vec2f(1.))){discard;}
 let him=length(x-F.uSubj.xz);let fl=smoothstep(.17,.11,abs(h))*select(1.,smoothstep(.05,.025,h),him<.62);let v=textureSampleLevel(tH,sCla,uv,0.);
 var near=-9.;let n=i32(M.n.x);var Z:array<vec3f,24>;for(var i=0;i<n;i++){let z=d_shape(i,x);Z[i]=z;near=max(near,z.x);}if((dot(v,vec4f(1.))<.01&&near<-.42)||fl<=0.){discard;}
 let a0=textureLoad(c0,px,0);let a1=textureLoad(c1,px,0);var N=octD(a1.xy);if(N.y<.3){discard;}var al=a0.rgb*a0.rgb;var ro=a1.z;var me=a0.a;var em=textureLoad(c3,px,0).rgb;let n1=noise(x*.19);let n2=noise(x*.77+.3);let n3=noise(x*2.7);let t=M.a.x;
 /* the joints of this very floor: darker than what lies round them, a brick's width away */let foot=length(P-F.uCam)*2./(F.uP[1].y*F.uRes.y);let e=max(1.,.034/foot);let l0=luma(a0.rgb);let e1=i32(e);let e2=i32(e*2.);let mean=(lumAt(px+vec2i(e1,0))+lumAt(px-vec2i(e1,0))+lumAt(px+vec2i(0,e1))+lumAt(px-vec2i(0,e1))+lumAt(px+vec2i(e2,e1))+lumAt(px-vec2i(e2,e1)))/6.;let joint=smoothstep(.02,.24,(mean-l0)/max(mean,.02));
 // ---- burnt, broken, dry
 let wet=1.-v.w;ro=mix(ro,max(ro,.86),v.w*.9);let soot=v.x*(.55+.6*n2.g)*smoothstep(.0,.35,v.x+.5*(n3.r-.5));al*=1.-.86*sat(soot);
 var open=0.;if(v.z>.01){/* great slabs tilted against each other, small plates in them, black gaps between */let q=x+(n2.rg-.5)*.16;let g=d_plate(q*1.45);let w=d_plate(q*4.4+7.);let k=smoothstep(.10,.50,v.z+.35*(n1.b-.5));let deep=smoothstep(.035+.045*v.z,.012,g.x);let fine=smoothstep(.09,.02,w.x)*smoothstep(.30,.75,v.z+.5*(w.y-.5));open=max(deep,fine*.8)*k;let gone=smoothstep(.66,.92,v.z+.45*(w.y-.5))*step(.55,w.y)*k;let raw=mix(vec3f(.035,.016,.011),vec3f(.105,.047,.031),n3.g)*(.5+.8*n3.r);
  al=mix(al*mix(1.,.55,k)*mix(1.,.45,k*smoothstep(.20,.03,g.x)),raw,k*(.12+.55*step(.62,w.y))*fl);al=mix(al,vec3f(.0035,.0025,.002),max(open,gone*.7)*fl);ro=mix(ro,.96,k);me=mix(me,0.,k);let tl=(hash22(vec2f(g.y*91.,g.y*37.))-.5)*.62*k+(hash22(vec2f(w.y*53.,w.y*17.))-.5)*.50*k*smoothstep(.35,.8,v.z);N=normalize(N+vec3f(tl.x,0.,tl.y)+vec3f(n3.g-.5,0.,n3.b-.5)*.5*k);}
 // ---- it glows: first the whole brick, then only what lies deep
 /* but what he did last must not be taken for what he does next: while a place is shown, all that still glows elsewhere sinks */var told=0.;for(var i=0;i<n;i++){let C=M.z[i*3+2];if(C.z<.5||C.z>1.5){told=max(told,sat(C.x*6.)*C.y*(1.-sat(C.x-1.)));}}
 if(v.y>.01){let y=vec2f(x.x*.81-x.y*.59,x.x*.59+x.y*.81);let n4=noise(y*.61+(n1.rg-.5)*.9);let n5=noise(y*1.43+(n2.gb-.5)*.55);let vein=smoothstep(.32,.62,n4.r*.55+n5.b*.45);let whole=smoothstep(.22,.62,v.y);let k=v.y*(whole*(.24+.50*vein+.70*joint)+1.5*open)*(.90+.10*sin(t*7.+n2.g*19.));em+=d_heat(k*(1.-.35*told))*k*1.25*(1.-.80*told)*fl;}
 // ---- where he will strike
 if(near>-.42&&n>0){let V0=normalize(F.uCam-P);let b=brick(x);/* the ground a hand and a half below, seen past the brick's edge */let deep=.10;let xd=x-V0.xz/max(V0.y,.25)*deep;let bd=brick(xd);
  let raw=mix(vec3f(.030,.013,.009),vec3f(.115,.046,.028),n3.g)*(.5+.8*n3.r);let gap=smoothstep(.015+foot*.6,.002,b.d+(n3.b-.5)*.012);
  /* what all the places at once make of this spot */var hole=0.;var below=0.;var wall=0.;var tip=0.;var black=0.;var fire=0.;var glow=0.;var add=vec3f(0.);var dim=0.;var dry=0.;var glass=0.;
  for(var i=0;i<n;i++){let z=Z[i];if(z.x<-.42){continue;}let A=M.z[i*3];let B=M.z[i*3+1];let C=M.z[i*3+2];let p=min(C.x,1.);let past=sat(C.x-1.);let hot=(1.-past)*(1.-past);let k=C.y*fl;let st=i32(C.z+.5);let turned=C.w>1.5;let lock=C.w-select(0.,2.,turned);let zc=d_shape(i,b.c);let mc=zc.x;let ins=step(0.,mc);
   if(st==1){/* what falls out of the roof throws its light before it: cold light through broken panes, each a splinter of its own shape, none of them cut off at a border: a splinter lies in the place or it does not. They come from far apart and draw together */let o=x-A.xy;let far=1.+.9*(1.-p);let w=x*4.7+(n2.rg-.5)*.3;let bb=floor(w);let ff=w-bb;var d1=9.;var g1=vec2f(0.);var c1x=bb;for(var j=0;j<9;j++){let oo=vec2f(f32(j%3),f32(j/3))-1.;let r=oo+hash22(bb+oo+31.)-ff;let dd=dot(r,r);if(dd<d1){d1=dd;g1=r;c1x=bb+oo;}}var ed=9.;for(var j=0;j<9;j++){let oo=vec2f(f32(j%3),f32(j/3))-1.;let r=oo+hash22(bb+oo+31.)-ff;let s=r-g1;if(dot(s,s)>1e-4){ed=min(ed,dot(.5*(g1+r),normalize(s)));}}
    let h2=hash22(c1x+vec2f(f32(i)*3.1,7.));let ms=d_shape(i,x+g1/4.7).x;let on=step(-.02,ms);let rim=smoothstep(.34,.05,ms);let lit=smoothstep(.60-.38*p,.80-.38*p,h2.x+.52*rim);/* each splinter bends the light its own way: bright along one side, dark on the other */let dir=vec2f(cos(h2.y*6.283),sin(h2.y*6.283));let sl=sat(.35+1.4*dot(g1,dir))*(.25+.75*h2.x);let seam=smoothstep(.075,.0,ed)*smoothstep(.1,.5,dot(g1,dir)+.25)*step(.2,h2.y);let run=d_val(o*vec2f(2.1,5.3)*far+vec2f(0.,-t*(1.2+3.*p))+h2*9.);let wink=.72+.28*sin(t*(4.+9.*h2.y)+h2.x*40.);
    add+=(vec3f(.20,.46,.47)*(sl*sl*sl*(1.5+1.2*p*p)+.04)*(.45+.9*run)+vec3f(.62,.95,.92)*seam*(1.1+.7*p*p)*(.35+run)+vec3f(.75,1.,.96)*step(.80-.08*p,h2.x*.5+run*.5)*sl*(1.2+2.2*p*p))*on*lit*wink*k*hot;glass=max(glass,on*lit*k*hot);dim=max(dim,on*(.38+.34*p)*(.55+.6*(1.-sl))*k);continue;}
   /* how it is broken: a rim of bricks, here one deep, there three */let much=select(1.,.62,st==2);let rm=rimAt(b,mc);let rim=smoothstep(.10,.55,rm+(b.h.y-.5)*.5)*ins;let flung=(1.-ins)*step(-.21,mc)*step(.52,b.h.y);let mb=d_shape(i,bd.c).x;
   var kk=1.;/* THRESHOLD's wave is broken only where it ends */if(st==3&&B.z>.01){kk=smoothstep(B.z-.3,B.z+.5,z.y);}
   let g0=gone(b,mc,p,much)*kk;let open=g0*gone(bd,mb,p,much);
   /* the way of the blow: s 0..1 along it, and the cracks that run so */var s=0.;var w=vec2f(0.);let l=z.y;let u=z.z;let sp=max(B.w-B.z,.1);
   if(st==4){s=(u-B.x)/max(B.y-B.x,.1);if(turned){s=1.-s;}w=vec2f(l*.62,u*.34);/* a leaf that drags: along its own arc */}
   else if(st==5){s=(u-B.x)/max(B.y-B.x,.1);if(turned){s=1.-s;}w=vec2f(u*1.9,l*.055);/* light that is let out: straight away from him */}
   else if(st==6){s=1.-abs(u)/max(B.y,.1);w=vec2f(u*.9+sign(u)*l*.10,l*.17);/* two leaves that meet in the middle */}
   else if(st==7||st==8){s=(l-B.z)/sp;w=vec2f(u*.75,l*.12);}
   else if(st==2){s=1.-(l-B.z)/sp;w=vec2f(u*.8,l*.10);}
   else if(st==3){s=l/max(B.w,.1);w=vec2f(u*1.27324,l*.09);}
   else{s=(l-B.z)/sp;w=vec2f(u*.13,l*.55);/* he comes down flat: across */}
   let cr=noise(w+(n1.rg-.5)*.16+f32(st)*.21).r*.62+noise(w*2.3+(n2.gb-.5)*.12).g*.38;var way=smoothstep(.040,.012,abs(cr-.5+(b.h.x-.5)*.02));/* the ridge of the noise is one crooked line, and it goes from brick to brick */let cr2=noise(w*1.7+.37+(n2.rb-.5)*.16).b;way=max(way,.8*smoothstep(.045,.012,abs(cr2-.5)));
   if(st==7||st==8){/* a jet has one crack, and it is where it will come out */way=max(way*.5,smoothstep(.16,.05,abs(u+(noise(vec2f(l*.16,A.z)).r-.5)*.5*B.x*1.6+(n2.g-.5)*.10)));}if(st==6){way=max(way,smoothstep(.15,.04,abs(u)*l+(n2.g-.5)*.12)*smoothstep(.9,1.6,l));}
   let front=p*1.12-.05+(n2.b-.5)*.10;let been=smoothstep(front+.05,front-.10,s);let lead=exp(-pow((s-front)/.07,2.))*step(p,.999);way*=ins*kk;
   let cold=select(1.,.62,st==8);/* where it burns below: in nests, more of them the nearer the blow */let nest=smoothstep(.50-.16*p-.06*lock,.66-.12*p,n1.g*.38+n2.r*.40+n3.b*.22);let heat=.60+.12*lock;/* all of it is there from the first moment; what grows is what burns inside */
   hole=max(hole,g0*k);below=max(below,open*k*hot*cold*(.62+.40*p+.22*lock)*(.45+.55*nest));wall=max(wall,g0*(1.-open)*k*hot*cold*(.35+.65*nest)*(.60+.60*p));
   tip=max(tip,k*max(max(rim*.85,flung*.75),way*(.30+.45*been)*step(.35,b.h.x))*kk);black=max(black,k*max(rim*(.60+.2*n3.r),way*(.35+.35*been))*kk);
   let rg=rim*kk;fire=max(fire,k*hot*cold*max(rg*(.62+.38*nest)*(.62+.38*rm)*heat*1.25,way*(.42+.25*p+.40*been+.7*lead)*(.40+.70*nest+.4*lead)*heat*1.25));
   glow=max(glow,k*hot*cold*max(rg*(.55+.45*nest)*(.86+.10*p),max(flung*.5*nest,way*(.25+.40*been+.8*lead)))*(.5+.5*heat));
   if(st==0){/* under him it grows dark, soonest where he is nearest: the shadow of a gate */let sh=ins*(.34+.50*p)*smoothstep(1.25,.2,s-.6*p+(n2.g-.5)*.3);dim=max(dim,sh*k);}
   else{dim=max(dim,ins*(.44+.16*p)*(.30+1.3*smoothstep(.3,.7,n1.b*.5+n2.g*.5))*k);}
   if(st==5){/* the brick is parched before the light comes, in streaks from him outward */let ray=smoothstep(.42,.68,noise(vec2f(u*3.1831,l*.03+t*.06)).r*.6+noise(vec2f(u*1.27324,-t*.05)).g*.4);dry=max(dry,ins*k*ray*(.35+.6*p));add+=al*vec3f(1.,.42,.12)*ray*ins*k*hot*smoothstep(B.w,B.w*.35,l+(n1.r-.5)*3.)*(.10+1.5*p*p);}
   if(st==2){/* the draught: all that burns under this floor is drawn toward him, in long torn threads, faster and faster */let run=t*(1.6+6.5*p);let bend=(n1.r-.5)*1.4+(n2.r-.5)*.5;let ww=vec2f(u*6.+bend,l*.42+run);let th=smoothstep(.62-.12*p,.92,d_val(ww)*.55+d_val(ww*vec2f(2.7,1.7)+7.)*.45);let gust=smoothstep(.45,.80,d_val(vec2f(u*3.,l*.9+run*1.25)));add+=(d_heat(.24+.36*p)*th*(.16+.50*p)*(.35+.65*gust)+d_heat(.28+.32*p)*joint*gust*(.12+.50*p))*smoothstep(.02,.30,mc+(n3.r-.5)*.3)*k*hot;}
   if(st==3){/* THRESHOLD: the gate has left the floor, and what burns under it spills out in long unsteady streaks, short of the edge */let one=select(1.,0.,B.z>.01);let ray=smoothstep(.40,.72,noise(vec2f(u*1.27324+.05*sin(l*1.7),t*.11+l*.018)).r*.56+noise(vec2f(u*3.1831,-t*.17+l*.03)).g*.44);let reach=B.w*(.30+.22*p+.50*n1.g*ray);add+=al*vec3f(1.,.40,.115)*(.10+1.6*ray)*smoothstep(reach,reach*.35,l)*(1.2+10.*p*p)*(.86+.14*sin(t*13.+n1.b*9.))*k*hot*one;
    /* and when: brick after brick catches, from the edge inward; when it is under him he lands */let rc=length(b.c-A.xy);let c=rc-mix(B.w,1.35,pow(p,1.35))+(b.h.x-.5)*.7+(n1.r-.5)*.5;let on=one*step(p,.999)*ins*step(b.h.y,.72)*smoothstep(-.30,.0,c)*exp(-max(c,0.)*3.);glow=max(glow,on*k*hot*(.35+.65*p));fire=max(fire,on*k*hot*(.5+.5*p));}}
  /* ---- and that is what is there to see */
  hole=sat(hole);let r2=hash22(b.c*7.3)-.5;let q2=x-b.c;/* sunk, or up on one side: the lamps do the rest */let ti=sat(tip)*(1.-hole);N=normalize(N+vec3f(r2.x,0.,r2.y)*1.5*ti);al=mix(al,al*(.62+.75*b.h.x),ti);
  let gp=gap*sat(max(tip,black)*1.6);al*=1.-sat(max(black*.62,dim)*(.75+.5*n2.b));al=mix(al,raw,sat(ti*.30*step(.6,b.h.x)));al*=1.-.96*max(gp,hole);ro=mix(ro,.93,sat(max(max(gp,hole),max(black*.7,dry))));me*=1.-hole;if(hole>.5){N=normalize(mix(N,vec3f(0.,1.,0.),.8));}
  /* coals at the bottom, black crust on them and the cracks in it; and up the broken sides their light */let cn=noise(xd*1.55+vec2f(t*.012,0.));let cm=noise(xd*4.1-vec2f(0.,t*.02));let coal=smoothstep(.40,.66,cn.r*.55+cm.g*.45);let beat=.88+.12*sin(t*5.+cn.b*23.);
  em+=d_heat(.16+.50*coal*below+.08*below)*(.10+1.25*coal)*below*1.5*beat+raw*vec3f(1.,.30,.07)*wall*15.*smoothstep(.10,.0,b.d)+vec3f(1.,.17,.02)*wall*.05;
  em+=d_heat(min(fire,.80))*gap*min(fire,1.)*(1.-hole)*1.15*beat;
  /* and on the bricks beside: stronger on the side that is turned to it */em+=al*vec3f(1.,.32,.075)*glow*(1.-hole)*(3.2*exp(-max(b.d,0.)*26.)+.9*sat(.5+dot(r2,q2)*22.))*beat;
  ro=mix(ro,.12,sat(glass)*.6);em+=add*(1.-hole*.7);}
 let V=normalize(F.uCam-P);if(dot(N,V)<.03){N=normalize(N+V*(.03-dot(N,V)));}return DoG(vec4f(sqrt(clamp(al,vec3f(0.),vec3f(1.))),me),vec4f(octE(N),ro,a1.w),vec4f(em,textureLoad(c3,px,0).a));}
