//#use sprite puff-veil
// How the grains of grain-move.wgsl look
struct G{p:vec3f,l:f32,v:vec3f,T:f32,s:f32,a:f32,k:f32,q:f32}
struct C{c:vec3f,u:f32}
@bind var<storage,read> S:array<G>;
@bind var<storage,read> K:array<C>;
@bind var g0:texture_2d<f32>;
@bind var g1:texture_2d<f32>;
struct O{@builtin(position) p:vec4f,@location(0) u:vec2f,@location(1) @interpolate(flat) c:vec4f,@location(2) @interpolate(flat) w:vec4f}
fn none()->O{return O(OFF,vec2f(0.),vec4f(0.),vec4f(0.));}
fn heat(h:f32)->vec3f{return mix(vec3f(1.,.10,.008),vec3f(1.,.60,.22),h*h)*h*h;}
fn hot(g:G,h:f32)->vec3f{if(g.k>1.1&&g.k<1.5){return mix(vec3f(1.,.05,-.01),vec3f(1.,.17,-.02),h*h)*h*.12;}return heat(h);}// 1.3: thrown off by a blade with embers in it (glow.sparks)
fn ember(g:G)->f32{return g.a*select(1.,.7+.3*sin(g.q*40.+g.l*(9.+g.q*13.)),g.k>2.5&&g.k<3.5);}
// clouds of snow: they cover what is behind them, take the lamps' colour, and are cut softly where they meet the ground
@vertex fn vPuff(@builtin(vertex_index) v:u32,@builtin(instance_index) i:u32)->O{let u=K[i].u;if(u<=0.){return none();}let g=S[i];let A=F.uVPn*vec4f(g.p,1.);if(A.w<.5){return none();}let q=corner(v);let r=g.s*(.45+1.5*pow(1.-u,.6));let al=g.a*min(1.,(1.-u)*7.+.25)*u*u*(3.-2.*u);let turn=(1.-u)*(g.q-.5)*2.;let a=g.q*6.283+turn;let vv=vec2f(dot(g.v,right()),dot(g.v,upw()));let vl=length(vv);let vd=select(vec2f(1.,0.),vv/max(vl,1e-4),vl>.01);let z=vd*q.x*(1.+min(vl*.22,1.3))+vec2f(-vd.y,vd.x)*q.y;let c=cos(a);let s=sin(a);
 var col=select(K[i].c*1.5,K[i].c*vec3f(.16,.13,.11),g.k>.5);if(g.k<.5){col=mix(col,luma(col)*vec3f(1.02,1.,.97),.34);}if(g.k>.2&&g.k<.5){col*=select(vec3f(.44,.34,.26)/* dust of dry earth */,vec3f(.66,.58,.46)/* .45: ground bone */,abs(g.k-.45)<.01);if(abs(g.k-.45)<.01){col=mix(col,luma(col)*vec3f(1.22,1.,.74),.65);}/* under a sun the lit sand all round shines into the shade: no cloud of it is black or blue there */let l=luma(col);let dim=smoothstep(4.,8.,F.uMoonCol.r)*smoothstep(.12,.04,l);if(dim>0.){col=mix(col,max(l,.07)*vec3f(1.55,.88,.55),dim);}}if(abs(g.k-.15)<.01){/* steam (js/fire-wet.js): white, and in the sun as bright as what lies in it */col=luma(K[i].c)*vec3f(3.5,3.55,3.6);}return O(F.uVPn*vec4f(g.p+(right()*z.x+upw()*z.y)*r,1.),vec2f(c*q.x+s*q.y,-s*q.x+c*q.y),vec4f(col,al),vec4f(A.w-r*.4,g.q,r,turn));}
@fragment fn fPuff(o:O)->@location(0) vec4f{return puffOf(o)*puffVeil(o.p);}
fn puffOf(o:O)->vec4f{let z=behind(o.p);let d=length(o.u);if(d>1.){discard;}let n=noise(o.u*.13+o.w.y*7.3).r*.6+noise(o.u*.31-o.w.y*3.1).b*.4;let e=abs(o.w.w)*.5;let a=o.c.w*pow(1.-d*d,1.3)*smoothstep(.34+e*.3,.74+e*.2,n+.30*(1.-d))*sat((z-o.w.x)*2.2/max(o.w.z,.1));return vec4f(o.c.rgb*a*(.75+.5*n),a*select(.46,.72,dot(o.c.rgb,vec3f(1.))<.05));}
// grains of snow and sparks: drawn as long as the shutter sees them
@vertex fn vBit(@builtin(vertex_index) v:u32,@builtin(instance_index) i:u32)->O{let h=K[i].u;if(h<=0.){return none();}let g=S[i];let A=F.uVPn*vec4f(g.p,1.);let B=F.uVPn*vec4f(g.p-g.v*select(.011,.016,g.k>.5),1.);if(A.w<.3||B.w<.3){return none();}let q=corner(v);let pa=A.xy/A.w*F.uOut*.5;var e=pa-B.xy/B.w*F.uOut*.5;var l=length(e);e=select(vec2f(0.,1.),e/max(l,1e-5),l>.01);let r0=g.s*F.uP[1].y*F.uOut.y*.5/A.w;
 if(g.k>3.5){/* a straw is long whichever way it flies, and turns */let w=(1.-h)*(g.q-.5)*2.;let t=g.q*6.283+w*7.;e=vec2f(cos(t),sin(t));l=max(l*.4,r0*17.*(.35+.65*abs(cos(t*1.7+w*5.))));}
 let r=max(r0,.8);let th=min(r0/r,1.);var c=vec3f(0.);if(g.k>3.5){c=K[i].c*select(vec3f(1.,.72,.34),vec3f(.27,.15,.05),g.k>4.1)*th*min(h*3.,1.)*2.6*g.a;}else if(g.k>1.5&&g.k<2.5){c=K[i].c*select(vec3f(.5,.34,.2),vec3f(.80,.68,.50)/* crumbs of bone */,abs(g.k-2.4)<.01)*th*h*2.;}else if(g.k>.5){c=hot(g,h)*26.*th*ember(g);}else{c=K[i].c*th*min(h*2.5,1.)*2.1*g.a;}
 return O(vec4f(A.xy+(vec2f(-e.y,e.x)*q.x*r+e*(q.y*(r+l*.5)-l*.5))/F.uOut*2.*A.w,A.zw),q,vec4f(c,0.),vec4f(A.w-.03,0.,0.,0.));}
@fragment fn fBit(o:O)->@location(0) vec4f{if(behind(o.p)<o.w.x){discard;}return vec4f(o.c.rgb*sat(1.-dot(o.u,o.u)),0.);}
// Sparks are small fires: one in three lights what it flies past, for all three. Laid over the lit picture before anything else sees it, so mirrors, bounced light and the temporal pass have it too
const REACH=.95;
@vertex fn vGlow(@builtin(vertex_index) v:u32,@builtin(instance_index) n:u32)->O{let i=n*3u;let h=K[i].u;if(h<=0.){return none();}let g=S[i];if(g.k<.5||g.k>3.5||(g.k>1.5&&g.k<2.5)){return none();}let A=F.uVPn*vec4f(g.p,1.);if(A.w<.8){return none();}let q=corner(v);let c=hot(g,h)*ember(g);if(luma(c)<.004){return none();}return O(F.uVPn*vec4f(g.p+(right()*q.x+upw()*q.y)*REACH*1.05,1.),q,vec4f(c,0.),vec4f(g.p,g.s));}
@fragment fn fGlow(o:O)->@location(0) vec4f{let px=vec2i(o.p.xy);let d=textureLoad(tD,px,0);if(d>=1.){discard;}let P=worldAt(o.p.xy/F.uRes,d);let D=o.w.xyz-P;let d2=dot(D,D);if(d2>REACH*REACH){discard;}let a0=textureLoad(g0,px,0);let a1=textureLoad(g1,px,0);let N=octD(a1.xy);let l=D/sqrt(d2+1e-5);let sno=select(0.,sat(a1.w-2.),a1.w>=2.&&a1.w<3.5);let nl=sat(dot(N,l));let al=a0.rgb*a0.rgb;let w=sat(1.-d2/(REACH*REACH));let E=w*w*mix(nl,sat(nl*.75+.25),sno)/(d2+.006);
 let V=normalize(F.uCam-P);let H=normalize(l+V);let a=max(a1.z*a1.z,.03);return vec4f(o.c.rgb*E*(al*(1.-a0.a)/PI+mix(vec3f(.04),al,a0.a)*min(D_GGX(sat(dot(N,H)),a),30.)*.25)*.34,0.);}
