//#use sprite town-at
// The falls under the town, seen from far above (gpu/town-water.js). Three loose sheets one before the other give a fall its body; clumps of water that tear off and go down like comets give it its weight; round its foot hangs a slow cloud of spray. All of it soft, lit by the sun where the sun gets down there and by the open sky
@bind var<storage,read> W:array<vec4f>;// thirteen falls (MOST in town-water.js), three numbers of four each: side x,z, out x,z | half width, how much wider below, seconds, spray | foot, seed; then 33 places down each
struct Fa{s:vec3f,o:vec3f,half:f32,grow:f32,T:f32,size:f32,foot:vec3f,seed:f32}
fn fa(i:u32)->Fa{let a=W[i*3u];let b=W[i*3u+1u];let c=W[i*3u+2u];return Fa(vec3f(a.x,0.,a.y),vec3f(a.z,0.,a.w),b.x,b.y,b.z,b.w,c.xyz,c.w);}
// where the middle of a fall is, u of its seconds after the lip
fn way(i:u32,u:f32)->vec3f{let q=clamp(u,0.,1.)*32.;let k=min(u32(q),31u);let at=39u+i*33u+k;return mix(W[at].xyz,W[at+1u].xyz,q-f32(k));}
fn back(p:vec4f)->f32{return linZ(textureLoad(tD,vec2i(p.xy),0));}
fn skyOn(p:vec3f)->vec3f{return mix(F.uSkyH,F.uSkyZ,.35)*mix(.44,.95,smoothstep(-46.,-3.,p.y-TOWN.y));}
struct O{@builtin(position) p:vec4f,@location(0) u:vec2f,@location(1) k:vec4f,@location(2) sun:vec3f,@location(3) sky:vec3f}
fn off()->O{return O(OFF,vec2f(0.),vec4f(0.),vec3f(0.),vec3f(0.));}
@vertex fn vSheet(@builtin(vertex_index) v:u32,@builtin(instance_index) n:u32)->O{let i=n/3u;let l=f32(n%3u);let c=v/6u;let q=corner(v%6u)*.5+.5;let x=(f32(c%10u)+q.x)/10.*2.-1.;let u=pow((f32(c/10u)+q.y)/40.,1.25);let f=fa(i);let t=u*f.T;
 let wob=(noise(vec2f(x*.11+l*.31+f.seed,(t-F.uTime)*.16)).rg-.5)*u;let h=f.half*mix(1.,f.grow,u*u)*(1.-.10*l);let p=way(i,u)+f.s*(x*h+wob.x*1.6)+f.o*((l-.6)*.75*u*(1.+f.half*.18)+cos(x*1.5)*.5*u+wob.y*1.8);
 let P=F.uVP*vec4f(p,1.);if(P.w<.4){return off();}return O(P,vec2f(x*h,t),vec4f(x,u,l*.37+f.seed*3.,P.w),F.uMoonCol/PI*moonTap(p),skyOn(p));}
@fragment fn fSheet(o:O)->@location(0) vec4f{let u=o.k.y;let q=o.u.y-F.uTime;let s=o.k.z;/* strands that lean and part on the way */let x=o.u.x+(noise(vec2f(o.u.x*.05+s,q*.13)).g-.5)*3.2*u;
 let a=noise(vec2f(x*.10+s,q*.145)).r;let b=noise(vec2f(x*.27+s*1.7,q*.31+.2)).g;let c=noise(vec2f(x*.83+s*.6,q*.66+.4)).b;let n=a*.42+b*.36+c*.22;
 let e=1.-abs(o.k.x);let rag=noise(vec2f(sign(o.k.x)*.21+s,q*.27)).r*.55+noise(vec2f(o.u.x*.12+s,q*.8)).g*.3;let edge=smoothstep(0.,.5,e-rag*mix(.10,.62,u)+.06);
 let d=smoothstep(mix(.22,.43,u),mix(.50,.64,u),n+edge*.06)*edge;var al=d*mix(.94,.80,u)*smoothstep(0.,.02,u+.012);al*=sat((back(o.p)-o.k.w)*1.6+.25);if(al<.004){discard;}
 /* clear and dark at the lip, white as soon as it is torn; the strands shade each other */let w=smoothstep(.0,.16,u);let lift=mix(.55,1.12,smoothstep(.34,.66,b*.55+c*.45));let col=mix(vec3f(.20,.27,.27),vec3f(.80,.84,.85),w)*(o.sun*.62+o.sky)*lift;return vec4f(col*al,al);}
// a clump that has torn off: a ragged head and behind it, above, its tail
@vertex fn vClump(@builtin(vertex_index) v:u32,@builtin(instance_index) n:u32)->O{let i=n/150u;let f=fa(i);let j=f32(n%150u);let T=f.T*1.12;let q=F.uTime/T+hash1(j*1.37+f.seed*9.);let c=floor(q);let u=fract(q)*1.12;let h=hash22(vec2f(j*.731+f.seed,c*1.31));let g=hash22(vec2f(c*.77+j,f.seed*5.));
 let w=f.half*mix(1.,f.grow,u*u);let p=way(i,min(u,1.))+f.s*((h.x+h.y-1.)*w*1.05)+f.o*((g.x-.35)*(.3+2.2*u))+vec3f(0.,select(0.,(u-1.)*-9.,u>1.),0.);let r=(.20+.55*g.y*g.y+.95*u)*mix(.6,1.25,sat(f.half/4.));let e=corner(v);
 let b=normalize(cross(vec3f(0.,1.,0.),F.uCam-p));let P=F.uVP*vec4f(p+b*e.x*r+vec3f(0.,1.,0.)*(e.y*r*(1.5+1.6*u)+r*.6),1.);if(P.w<.4){return off();}return O(P,e,vec4f(h.x*7.,u,.55*smoothstep(.06,.3,u)*smoothstep(1.12,.98,u)*(.5+.5*g.x),P.w),F.uMoonCol/PI*moonTap(p),skyOn(p));}
@fragment fn fClump(o:O)->@location(0) vec4f{let e=o.u;let n=cloud3(vec3f(e.x*.19+o.k.x,e.y*.10+o.k.y*.35,o.k.x*3.)).r*.6+cloud3(vec3f(e.x*.51+o.k.x,e.y*.27+o.k.y*.8,o.k.x)).g*.4;/* narrow above, full below */let y=e.y*.5+.5;let d=length(vec2f(e.x*mix(1.,2.6,y),max(-e.y,0.)*1.1+max(e.y,0.)*.95));let a=o.k.z*smoothstep(.38,.72,n+(1.-d)*.42-.06)*smoothstep(1.,.5,d)*sat((back(o.p)-o.k.w)*1.2+.2);if(a<.004){discard;}return vec4f(vec3f(.84,.87,.88)*(o.sun*.66+o.sky)*(.72+.55*n)*a,a);}
// the spray: born where it strikes, it rolls outward, climbs a little way back up along the fall and thins out
@vertex fn vPuff(@builtin(vertex_index) v:u32,@builtin(instance_index) n:u32)->O{let i=n/34u;let f=fa(i);let j=f32(n%34u);let T=5.5+4.*hash1(j*3.1+f.seed);let q=F.uTime/T+hash1(j*1.9+f.seed*7.);let c=floor(q);let u=fract(q);let h=hash22(vec2f(j*.531+f.seed,c*1.17));let g=hash22(vec2f(c*.57+j,f.seed*3.));let an=h.x*6.283;let low=step(.42,g.y);let far=1.-pow(1.-u,2.2);
 let R=f.size;let p=f.foot+f.s*(h.y*2.-1.)*f.half*f.grow*.8+(f.o*(.45+.55*cos(an))+f.s*sin(an)*.8)*R*far*mix(.35,1.15,low)+vec3f(0.,R*.10+far*R*mix(1.15,.22,low),0.)+vec3f(F.uWd.x,0.,F.uWd.y)*u*u*2.5;let r=R*(.16+.62*far)*(.7+.5*g.x);let e=corner(v);let a=(g.x-.5)*u*1.6+an;let cs=vec2f(cos(a),sin(a));let w=vec2f(e.x*cs.x-e.y*cs.y,e.x*cs.y+e.y*cs.x)*r;
 let P=F.uVP*vec4f(p+right()*w.x+upw()*w.y,1.);if(P.w<.4){return off();}return O(P,e,vec4f(h.x*5.+j,r,.40*smoothstep(0.,.10,u)*pow(1.-u,1.35),P.w),F.uMoonCol/PI*moonTap(p+vec3f(0.,r*.3,0.)),skyOn(p));}
@fragment fn fPuff(o:O)->@location(0) vec4f{let d=length(o.u);if(d>1.){discard;}let n=cloud3(vec3f(o.u*.17+o.k.x*.3,o.k.x+F.uTime*.021)).r*.6+cloud3(vec3f(o.u*.43+o.k.x*.7,o.k.x*2.+F.uTime*.034)).g*.4;let a=o.k.z*smoothstep(.30,.74,n+(1.-d)*.40-.10)*smoothstep(1.,.30,d)*sat((back(o.p)-o.k.w)/(o.k.y*.55+.2)+.12);if(a<.003){discard;}return vec4f(vec3f(.84,.87,.89)*(o.sun*.55+o.sky*.95)*(.80+.35*n)*a,a);}
