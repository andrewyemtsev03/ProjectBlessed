//#use sprite
// THE FLAME of the lamp in the hall of the sea cave, and THE DROP that falls from the lintel beside it (gpu/shore-lamp.js). Both are worked out from the time alone.
//  vs, fs    the flame: oil that burns as broad as two hands and an arm high. A body and no card, for it is seen from high up: the look goes through it step by step, and where it ends on the oil it finds it there once more. It leans where the air goes: in toward the stair, and a little back again
//  vH, fH    what of it hangs in the wet air round it
//  vD, fD    the drop, drawn out along its way as the eye sees it
struct Q{at:vec4f,lean:vec4f,drop:vec4f,hue:vec4f}// the foot of the flame, how high it is | which way its tip leans, of its height (x, z), how bright (1: by day), its own number | where the drop let go, how long ago in seconds (below nought: none falls) | the light of the lamp on the drop
@bind var<uniform> A:Q;
struct O{@builtin(position) p:vec4f,@location(0) w:vec3f,@location(1) @interpolate(flat) z:f32}
@vertex fn vs(@builtin(vertex_index) v:u32)->O{let q=corner(v);let h=A.at.w;let P=A.at.xyz+vec3f(A.lean.x*.34,.50,A.lean.y*.34)*h+(right()*q.x*.56+upw()*q.y*.68)*h;let c=F.uVPn*vec4f(P,1.);return O(c,P,c.w);}
// One tongue of it. All lengths in heights of the flame, from its foot: where it stands on the oil (c), how high it climbs, how thick it is, its own number. It thins out upward, folds run round it and climb, and no two of them keep time
fn tongue(q:vec3f,c:vec2f,high:f32,thick:f32,s:f32)->f32{let t=F.uTime;let y=q.y;let k=y/(high*(1.+(noise(vec2f(t*.9,s+.61)).r-.5)*.9));if(k>1.06){return 0.;}let n=noise(vec2f(y*.34-t*.55,s)).rg-.5;let m=noise(vec2f(y*.92-t*1.15,s+.37)).gr-.5;
 let p=q.xz-c*(1.-.55*smoothstep(0.,.9,k))-A.lean.xy*y*y*(1.35-.35*y)-(n*.62+m*.36)*y*(.3+.7*y);let fold=noise(vec2f(atan2(p.y,p.x)*.159+s,y*.55-t*.85)).b-.5;let r=thick*(1.+.8*fold*smoothstep(.05,.5,k))*sqrt(sat(k*5.+.35))*pow(sat(1.05-k),.72);if(r<.004){return 0.;}return sat(1.-length(p)/r)*smoothstep(1.06,.50,k+fold*.5);}
// how hot it is at a place: 1 the heart of it, 0 none. Three tongues, one of them the great one, and at their foot they are one fire
fn heat(q:vec3f)->f32{if(q.y<-.02||q.y>1.3||dot(q.xz,q.xz)>.40){return 0.;}let s=A.lean.w;return 1.-(1.-tongue(q,vec2f(0.),1.,.205,s))*(1.-tongue(q,vec2f(.13,.06),.66,.135,s+.23))*(1.-tongue(q,vec2f(-.09,.12),.54,.125,s+.51));}
// its colours, as the film of the shore takes them by day: deep orange at the rim, gold, and the heart pale; where the oil only just turns to gas it is blue
fn hue(e:f32,y:f32)->vec3f{var c=mix(vec3f(1.20,.070,.004),vec3f(2.3,.36,.022),smoothstep(.05,.36,e));c=mix(c,vec3f(5.4,2.15,.32),smoothstep(.36,.90,e+.20*(.40-y)));return mix(vec3f(.05,.09,.30),c,smoothstep(-.01,.08,y+.14*e));}
const OIL=-.032;// so much lower than its foot the oil stands
@fragment fn fs(o:O)->@location(0) vec4f{let far=behind(o.p);if(far<o.z-.6){discard;}let h=A.at.w;let d=normalize(o.w-F.uCam);let to=dot(A.at.xyz+vec3f(0.,.5*h,0.)-F.uCam,d)-.66*h;let a=(F.uCam+d*to-A.at.xyz)/h;/* as far as the look goes */let end=(far/max(dot(d,fwd()),.1)-to)/h;let j=blue(vec2i(o.p.xy),4);let ds=.033;var c=vec3f(0.);var w=0.;
 for(var i=0;i<40;i++){let l=(f32(i)+j)*ds;if(l>end){break;}let q=a+d*l;let e=heat(q);if(e>0.){let g=smoothstep(0.,.30,e)*ds;c+=hue(e,q.y)*g;w+=g;}}
 let cover=sat(w*7.);var col=c/max(w,1e-5)*cover;
 /* the oil is a black mirror: what ends on it goes on upward from there */let at=a+d*end;if(abs(at.y-OIL)<.03&&dot(at.xz,at.xz)<.145&&cover<.99){c=vec3f(0.);w=0.;for(var i=0;i<9;i++){let q=vec3f(at.x,0.,at.z)+vec3f(d.x,-d.y,d.z)*(f32(i)+j)*.11;let e=heat(q);if(e>0.){let g=smoothstep(0.,.30,e)*.11;c+=hue(e,q.y)*g;w+=g;}}col+=c/max(w,1e-5)*sat(w*6.)*.16*(1.-cover);}
 if(cover<.003&&col.r<.003){discard;}return vec4f(col*A.lean.z,cover);}
struct H{@builtin(position) p:vec4f,@location(0) q:vec2f,@location(1) @interpolate(flat) z:f32}
@vertex fn vH(@builtin(vertex_index) v:u32)->H{let q=corner(v);let P=A.at.xyz+vec3f(0.,.35*A.at.w,0.)+(right()*q.x+upw()*q.y)*1.25;let c=F.uVPn*vec4f(P,1.);return H(c,q,c.w);}
@fragment fn fH(o:H)->@location(0) vec4f{let r=length(o.q);if(r>1.){discard;}let g=pow(1.-r,3.)*(.85+.3*noise(o.q*.13+vec2f(0.,-F.uTime*.05)).r)*sat((behind(o.p)-o.z+1.1)*.9);return vec4f(vec3f(1.,.38,.09)*A.lean.z*.24*g,0.);}
struct D{@builtin(position) p:vec4f,@location(0) q:vec2f,@location(1) @interpolate(flat) c:vec4f}
fn fell(t:f32)->vec3f{return A.drop.xyz-vec3f(0.,4.905*t*t,0.);}
@vertex fn vD(@builtin(vertex_index) v:u32)->D{let t=A.drop.w;if(t<0.){return D(OFF,vec2f(0.),vec4f(0.));}let p=fell(t);let q=corner(v);let s=streak(p,fell(max(t-.018,0.)),.0065,q);let l=A.at.xyz+vec3f(0.,.2,0.)-p;let c=F.uVPn*vec4f(p,1.);return D(s.p,q,vec4f((F.uSkyH*.75+A.hue.rgb/(dot(l,l)+.25))*s.thin,c.w));}
@fragment fn fD(o:D)->@location(0) vec4f{if(behind(o.p)<o.c.w-.04){discard;}let a=sat(1.25*(1.-dot(o.q,o.q)));return vec4f(o.c.rgb*a,a*.55);}
