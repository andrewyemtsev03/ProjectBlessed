// WHAT LIES BEYOND THE LOST SHORE: its clear sky with the clouds over it, the sea as far as the eye goes, and the wooded hills behind the jungle, where the ground of the place ends. Drawn by the sea's own pass (shore-sea.wgsl), so only where nothing stands before it.
// What the probes and the fill light take for the sky is still sky() in shore-thru.wgsl: this here is what one sees, and what water and wet sand mirror
struct Heaven{top:vec4f,low:vec4f,sun:vec4f,k:vec4f,wood:vec4f}// the blue overhead | the sky at the horizon | sunlight on a cloud | how far the clouds have drifted (turns), how light their shade is, how bright the wood is, time | its haze
@bind var<uniform> Y:Heaven;
@bind var tCloud:texture_2d<f32>;// round the whole horizon (shore-cloud.wgsl): what of the sun reaches it, what of the sky, how thick it is, how much of it the haze leaves
@bind var tWood:texture_2d<f32>;// the roof of a wood from above (shore-wood.wgsl): height, tone of the crown, leaves, how open
const WOOD=42.;/* metres */const EDGE=vec3f(112.,-60.,40.);/* the place ends at x -+, z from, z to (js/place-shore.js: bounds) */
fn blueAt(y:f32)->vec3f{return mix(Y.top.rgb,Y.low.rgb,.30*exp(-max(y,0.)*3.)+.70*exp(-max(y,0.)*13.));}
fn cloudAt(r:vec3f,l:f32)->vec4f{let el=asin(clamp(r.y,0.,1.));return textureSampleLevel(tCloud,sRep,vec2f(atan2(r.x,-r.z)/(2.*PI)+Y.k.x,clamp(sqrt(el/1.3),.004,.996)),l);}
fn heaven(r:vec3f,l:f32)->vec3f{let s=sat(dot(r,F.uMoonDir)*.5+.5);var c=blueAt(r.y)+F.uSunA.rgb*(pow(s,18.)*.30+pow(s,300.)*1.4);let q=cloudAt(r,l);if(q.b>.002){let lit=(Y.sun.rgb*q.r+mix(Y.low.rgb,Y.top.rgb,.35)*q.g*Y.k.y)/max(q.b,.02);c=mix(c,mix(blueAt(r.y),lit,q.a),q.b);}return c;}
// what is drawn here has its own haze: the air of the place lays none over it (court-haze.wgsl: BARE)
/* THE WOOD behind the jungle. The plants of the place stand where he comes near; farther in, and beyond the end of the ground, the roof of the wood is a skin over the hills that each ray is led along. x: how high it is there, y: how closed (0: none) */
fn roofOf(p:vec2f)->vec2f{let L=landAt(p);let o=max(vec2f(abs(p.x)-EDGE.x,EDGE.y-p.y),vec2f(0.));let out=max(o.x,o.y);let n=noise(p*.0016+.37).rg;
 var k=smoothstep(-2.6+.9*n.g,-4.9+.9*n.g,L.w)*smoothstep(90.,84.,p.x)*smoothstep(-97.,-91.,p.x)*step(.05,L.x-L.y);var h=L.x;
 if(out>0.){k=smoothstep(0.,14.,out)*smoothstep(0.,10.,-14.-.30*o.x-34.*(n.g-.35)-p.y);if(o.x<=0.){k=max(k,smoothstep(90.,84.,abs(p.x-3.)));}/* high behind the cove and the lair, and low toward the headland: there the sky comes down to the horizon */h=mix(L.x,mix(3.5,-2.5,smoothstep(-25.,25.,p.x)),smoothstep(0.,40.,out))+smoothstep(10.,190.,o.y+o.x*.25)*mix(30.,1.5,smoothstep(-60.,55.,p.x-o.y*.25))*(.35+1.3*n.r);}
 return vec2f(h,k);}
fn treesAt(p:vec2f,l:f32)->vec4f{return textureSampleLevel(tWood,sRep,p/WOOD+(noise(p*.004).rg-.5)*.12,l);}
fn topAt(p:vec2f,l:f32)->f32{let b=roofOf(p);if(b.y<=0.){return -50.;}/* low scrub toward the headland, so that the sky stands over it */return b.x+b.y*(1.3+3.5*treesAt(p,l).r+1.6*noise(p*.011).b)*mix(1.,.66,smoothstep(0.,42.,p.x))-.6*smoothstep(.20,0.,b.y);}
struct Beyond{c:vec3f,t:f32}
// t<0: the ray meets none of it
fn woods(r:vec3f,near:f32,far:f32,px:f32)->Beyond{var o=Beyond(vec3f(0.),-1.);if(r.y>.26){return o;}let E=F.uCam;var t=max(near,9.);var a=t;/* he may stand before it or behind it: what would hide him is left out */var hit=false;var spent=true;
 for(var i=0;i<80;i++){let p=E+r*t;if(t>far||p.y<-.5||(r.y>0.&&p.y>58.)){spent=false;break;}let g=p.y-topAt(p.xz,clamp(log2(t*px*24.)-.5,0.,7.));if(g<0.){hit=true;break;}a=t;t+=clamp(min(g,30.)*.55,.25+t*.011,16.);if(t>620.){spent=false;break;}}hit=hit||spent;/* led along so close over it for so long: it is the wood */
 if(!hit){return o;}var b=t;for(var i=0;i<5;i++){let m=(a+b)*.5;let p=E+r*m;if(p.y<topAt(p.xz,clamp(log2(m*px*24.)-.5,0.,7.))){b=m;}else{a=m;}}t=b;let p=E+r*t;let l=clamp(log2(t*px*24.)-.7,0.,7.);let e=max(.16,t*px*1.3);
 let h=topAt(p.xz,l);let hx=max(topAt(p.xz+vec2f(e,0.),l),h-e*3.);let hz=max(topAt(p.xz+vec2f(0.,e),l),h-e*3.);let N=normalize(vec3f(h-hx,e*.60,h-hz));/* down a front the picture would be drawn out into stripes: there it goes on with the height */let side=p.xz+(p.y-h+p.y*.8)*vec2f(.62,-.48);let w=treesAt(side,l);let fine=textureSampleLevel(tWood,sRep,side/9.3+p.y*.07,max(l-2.2,0.)).b;
 let open=smoothstep(.12,.80,w.r)*(.35+.65*w.a);var al=mix(vec3f(.010,.020,.004),vec3f(.064,.088,.017),sat(w.g*.75+(fine-.5)*1.3+.10));al=mix(al,al*vec3f(1.22,1.02,.75),smoothstep(.72,.95,w.g)*.6);
 let nl=dot(N,F.uMoonDir);let sun=F.uMoonCol/PI*(sat(nl)*smoothstep(.10,.55,open+fine*.25)+.16*sat(nl*.5+.5)*open);o.c=al*(sun+blueAt(.5)*(.25+.55*sat(N.y))*(.18+.82*open))*Y.k.z*(.35+1.3*fine)*mix(.55,1.,smoothstep(25.,130.,t));
 o.c=mix(Y.wood.rgb,o.c,exp(-max(t-25.,0.)*Y.wood.a));o.t=t;return o;}
// the open sea beyond the picture of the ground. near: what shore-sea.wgsl makes of the water there, which the eye soon cannot tell apart any more
fn offing(near:vec3f,r:vec3f,P:vec3f,t:f32)->vec3f{let p=P.xz;let tm=F.uTime;/* wind on it: long darker and lighter streaks, and the nearer swell as lines */let a=noise(vec2f(p.x*.0021+tm*.0011,p.y*.0068-tm*.0007)).r-.5;let b=noise(vec2f(p.x*.011-tm*.004,p.y*.034+tm*.006)).g-.5;let c=noise(vec2f(p.x*.060+tm*.012,p.y*.17-tm*.02)).b-.5;
 let w=a*.55+b*.60*exp(-t*.0022)+c*.9*exp(-t*.011);let day=F.uMoonCol*max(F.uMoonDir.y,0.)/PI;let body=(mix(vec3f(.006,.118,.215),vec3f(.004,.062,.165),smoothstep(60.,420.,t))*(day*.62+blueAt(.5)*.4))*(1.+w*.9);let up=blueAt(.16)*(.20+.16*w)*smoothstep(0.,120.,t);
 var s=mix(near,body+up,smoothstep(34.,105.,t));/* and where it meets the sky the haze of the sea takes it in */s=mix(s,mix(Y.low.rgb,blueAt(.02),.25),1.-exp(-t*.00052));return s;}
