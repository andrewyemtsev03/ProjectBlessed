//#use carve
// The ground a blow is about to cover, for every enemy that says so with mark() (js/fight-show.js: F.uMark, F.uMarkA, F.uMarkB): a lane or a sector. The rule's own edge is torn open: a furrow, dark at the bottom, with the grit it threw outward lying beside it and heat in its cracks that kindles as the blow comes near.
// Inside of it the ground is raked the way the blow will go, from the beast outward; when the rakes have reached the far edge, it strikes. Nothing is a line, a frame or a sheet of colour: it is lit by the sun and the lamps like the ground it lies in (carve.wgsl).
// Lies on the ground alone (tGo), never over a leg, a stone or a man. The rule's edge is the middle of the furrow, everywhere to within a hand's breadth; the corners are worn round by no more than that
@bind var<uniform> R:array<vec4f,2>;
@bind var tGo:texture_2d<f32>;
@bind var tD:texture_depth_2d;
@bind var g0:texture_2d<f32>;
@bind var g1:texture_2d<f32>;
@vertex fn vs(@builtin(vertex_index) v:u32)->@builtin(position) vec4f{return vec4f(f32((v<<1u)&2u)*2.-1.,f32(v&2u)*2.-1.,0.,1.);}
fn ground(p:vec2f)->f32{let n=vec2f(textureDimensions(tGo));let u=(p-R[0].xy)*R[0].zw;if(any(u<vec2f(0.))||any(u>=vec2f(1.))){return -999.;}return textureLoad(tGo,vec2i(u*n),0).r;}
// the smaller of two, worn round where they meet
fn worn(a:f32,b:f32,k:f32)->f32{let h=max(k-abs(a-b),0.)/k;return min(a,b)-h*h*k*.25;}
// metres inside the rule's edge at e (on the ground, from where it is struck)
fn within(e:vec2f)->f32{let sn=sin(F.uMarkA.x);let cn=cos(F.uMarkA.x);let q=vec2f(e.x*cn-e.y*sn,e.x*sn+e.y*cn);if(F.uMark.w<1.5){return worn(F.uMarkB.x-abs(q.x),min(q.y-F.uMarkA.y,F.uMarkA.z-q.y),.42);}
 let r=length(e);let a=atan2(q.x,q.y);let s=select(min(a-F.uMarkB.x,F.uMarkB.y-a)*r,9.,F.uMarkB.y-F.uMarkB.x>6.2);return worn(s,min(r-F.uMarkA.y,F.uMarkA.z-r),.42);}
@fragment fn fs(@builtin(position) c:vec4f)->@location(0) vec4f{let px=vec2i(c.xy);let d=textureLoad(tD,px,0);if(d>=1.){discard;}let P=worldAt(c.xy/F.uRes,d);let e=P.xz-F.uMark.xz;let r=length(e);let lane=F.uMark.w<1.5;let far=F.uMarkA.z;if(r>far+select(.7,F.uMarkB.x+.7,lane)||abs(P.y-F.uMark.y)>1.4){discard;}
 let m0=within(e);if(m0<-.62){discard;}let N=octD(textureLoad(g1,px,0).xy);let on=smoothstep(.35,.62,N.y)*smoothstep(.42,.24,abs(P.y-ground(P.xz)));if(on<=0.){discard;}
 let p=F.uMarkA.w;let foot=length(P-F.uCam)*2./(F.uP[1].y*F.uRes.y);let sn=sin(F.uMarkA.x);let cn=cos(F.uMarkA.x);let q=vec2f(e.x*cn-e.y*sn,e.x*sn+e.y*cn);let an=atan2(q.x,q.y);let n1=noise(P.xz*.62+.17);let n2=noise(P.xz*1.9);let n3=noise(P.xz*5.3+.4);
 /* it begins somewhere under the beast, not at a line */let t=select(r,q.y,lane);let k=on*F.uMarkB.z*smoothstep(F.uMarkA.y-.1,F.uMarkA.y+.7,t+(n1.g-.5)*.4);if(k<=.002){discard;}
 /* which way is inward */let g=vec2f(within(e+vec2f(.04,0.))-m0,within(e+vec2f(0.,.04))-m0)/.04;let m=m0+(n1.r-.5)*.13+(n2.g-.5)*.07;
 /* the furrow: here broad, there narrow, here and there a crumb has fallen back into it */let w=max(.075+.18*n1.b*n1.b+.035*n2.r,foot*1.6);let open=mix(.78,1.,smoothstep(0.,.35,p))*(.74+.26*smoothstep(.30,.46,n2.b));let x=m/w;let cut=hum(x)*open;
 /* what was thrown out of it, all to the outside */let y=(m+w*1.75)/(w*1.05);let heap=hum(y)*open*smoothstep(.32,.62,n2.r*.55+n3.g*.5);let crumbs=smoothstep(.60,.72,n3.r)*smoothstep(-.55,-.10,m)*smoothstep(.04,-.04,m)*open;
 /* raked inside, the way it will go: along a lane, round in a sector */let R1=max(far-F.uMarkA.y,.1);let run=F.uMarkA.y+R1*smoothstep(0.,.98,p);let been=smoothstep(run+.12,run-.45,t+(n1.g-.5)*.7);let sideways=select(vec2f(r*1.05+n1.r*.35,an*.79577),vec2f(q.x*.95+n1.r*.22,t*.10),lane);let v=noise(sideways).r*.62+noise(sideways*vec2f(2.7,3.)+.31).g*.38;let inner=smoothstep(.03,.30,m);let rake=smoothstep(.50,.63,v)*been*inner*(.5+.5*n2.g);
 /* slopes, metres up for each metre */let across=select(e/max(r,.01),vec2f(cn,-sn),lane);let dv=(noise(sideways+vec2f(.012,0.)).r-noise(sideways-vec2f(.012,0.)).r)*(rake+.25*been*inner);
 var dn=g*(2.3*x*cut-1.5*y*heap)+across*dv*-5.;let gr=vec2f(noise(P.xz*5.3+.4+vec2f(.03,0.)).r-n3.r,noise(P.xz*5.3+.4+vec2f(0.,.03)).r-n3.r);dn+=gr*(3.6*(heap+crumbs)+1.3*rake);
 let shine=moonTap(P+N*.03)*cloud(P);let a0=textureLoad(g0,px,0).rgb;let T=tilt(P,N,a0*a0,shine,dn*k,sat(cut*.72+rake*.30)*k);
 /* heat, down in the cracks of it. By day dark counts and light does not */let day=sat(luma(F.uMoonCol)*max(F.uMoonDir.y,0.)*shine*1.2);let sp=F.uTime*(.5+2.2*p);let crack=smoothstep(.40,.70,noise(P.xz*.8+vec2f(sp*.05,-sp*.03)).r*.5+noise(P.xz*2.6-vec2f(sp*.04,sp*.07)).b*.5);let core=hum(m/max(w*.52,foot))*open;let hot=.10+.35*p+.75*p*p;
 var give=T.rgb+k*mix(1.,3.4,day)*hot*(mix(vec3f(.85,.045,.005),vec3f(1.,.30,.045),crack*crack)*core*(.16+1.25*crack)+vec3f(1.,.15,.02)*rake*crack*.30+vec3f(1.,.24,.04)*been*inner*hum((t-run+.12+(n1.g-.5)*.7)/.16)*(.10+.30*crack)*step(p,.995));
 /* and the ground is scorched where it is hot: soot, in clouds, never a sheet */let soot=k*max(cut*(.76+.14*p),max(rake*.58,been*inner*(.16+.20*p)*(.35+1.2*n1.b)));
 let take=1.-(1.-T.a)*(1.-sat(soot));if(take<=.003&&luma(give)<=.0005){discard;}return ok4(vec4f(min(give,vec3f(24.)),sat(take)));}
