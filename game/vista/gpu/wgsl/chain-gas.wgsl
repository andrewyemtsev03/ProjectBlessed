//#use common
// One step of the fire of the torch's specials (js/chain-gas.js): a body of gas in a box of cells that stands where he struck, fed by whatever burns in his hand along the very way it went. A cousin of the thrown fire (pair-move.wgsl), but it has no nozzle: up to twelve short stretches a picture, each with a way of its own. x smoke, y heat, z what is still to burn
struct Src{a:vec4f,b:vec4f,v:vec4f}// from, how thick | to, how thick | which way and how fast it drives the gas; how hard it burns
struct Gas{n:vec4f,o:vec4f,x:vec4f,j:vec4f,d:vec4f,w:vec4f,b:array<vec4f,4>,s:array<Src,12>}
// cells, side of a cell | the middle of the near end of the box, on the ground; seconds of this step | sine and cosine of the way it looks, seconds, 1 = begin anew | element, so far from its near end it is spent, how fast it burns out, how strongly it rises | the way its tongues are drawn out | the wind in the box, age | who stands in it: x, z, how thick, how tall
@bind var<uniform> A:Gas;
@bind var tV:texture_3d<f32>;
@bind var tG:texture_3d<f32>;
@bind var oV:texture_storage_3d<rgba16float,write>;
@bind var oG:texture_storage_3d<rgba16float,write>;
fn sharp(u:vec3f,n:vec3f)->vec4f{let o=textureSampleLevel(tG,sCla,u,0.);if(o.x+o.y+o.z<4e-4){return o;}let p=u*n;let c=floor(p-.5)+.5;let f=p-c;let w0=f*(-.5+f*(1.-.5*f));let w1=1.+f*f*(-2.5+1.5*f);let w2=f*(.5+f*(2.-1.5*f));let w3=f*f*(-.5+.5*f);let w=w1+w2;let a=(c-1.)/n;let b=(c+w2/w)/n;let d=(c+2.)/n;let m=textureSampleLevel(tG,sCla,b,0.);
 let k=vec4f(w.x*w.y*w.z,w.y*w.z,w.x*w.z,w.x*w.y);var s=m*k.x;s+=(textureSampleLevel(tG,sCla,vec3f(a.x,b.yz),0.)*w0.x+textureSampleLevel(tG,sCla,vec3f(d.x,b.yz),0.)*w3.x)*k.y;s+=(textureSampleLevel(tG,sCla,vec3f(b.x,a.y,b.z),0.)*w0.y+textureSampleLevel(tG,sCla,vec3f(b.x,d.y,b.z),0.)*w3.y)*k.z;s+=(textureSampleLevel(tG,sCla,vec3f(b.xy,a.z),0.)*w0.z+textureSampleLevel(tG,sCla,vec3f(b.xy,d.z),0.)*w3.z)*k.w;
 return clamp(s/(k.x+(w0.x+w3.x)*k.y+(w0.y+w3.y)*k.z+(w0.z+w3.z)*k.w),vec4f(0.),m*1.3+.02);}
fn swirl(p:vec3f,f:f32,t:f32)->vec3f{let q=p*f+A.x.z*.013;let a=cloud3(q+vec3f(t*.11,-t*.17,t*.05)).rg;let b=cloud3(q.zxy*1.21+vec3f(.4,-t*.13,.2)).rg;return vec3f(a.x-.5,b.x-.5,a.y-.5)*2.;}
@compute @workgroup_size(4,4,4) fn main(@builtin(global_invocation_id) id:vec3u){let n=A.n.xyz;if(any(vec3f(id)>=n)){return;}let c=A.n.w;let dt=A.o.w;let T=A.x.z;let at=vec3f(id)+.5;let p=vec3f(at.x,at.y,at.z-n.z*.5)*c;var v=vec3f(0.);var g=vec4f(0.);
 if(A.x.w<.5){let b=(at-textureSampleLevel(tV,sCla,at/n,0.).xyz*dt/c)/n;if(all(b>vec3f(0.))&&all(b<vec3f(1.))){v=textureSampleLevel(tV,sCla,b,0.).xyz;g=sharp(b,n);}}
 let spent=smoothstep(A.j.y,A.j.y+1.7,p.x+(cloud3(p*.42+A.x.z*.31).r-.5)*3.);let drag=exp(-dt*(1.1+8.*spent));v.x*=drag;v.z*=mix(drag,1.,.5);v.y+=dt*(g.y*11.*A.j.w+g.x*1.1);let up=smoothstep(.1,1.8,p.y);v+=(A.w.xyz*up-v)*(1.-exp(-dt*(1.5+1.1*(1.-min(g.y,1.)))))*vec3f(1.,.45,1.);
 if(g.x+g.y+g.z>1e-3){v+=(swirl(p,.55,T*4.)*g.y*52.+swirl(p,1.6,T*7.)*(g.y*46.+g.x*5.))*dt;}
 /* what feeds it. It never burns evenly: in rolls, thicker and thinner along the stretch */
 for(var i=0;i<12;i++){let s=A.s[i];if(s.v.w<=0.){continue;}let ba=s.b.xyz-s.a.xyz;let h=sat(dot(p-s.a.xyz,ba)/max(dot(ba,ba),1e-5));let e=p-s.a.xyz-ba*h;let r=mix(s.a.w,s.b.w,h);let q=dot(e,e)/(r*r);if(q>=3.){continue;}
  let lump=cloud3(p*.55-s.v.xyz*T*.05+vec3f(0.,-T*.7,0.)).r*.6+cloud3(p*1.5+vec3f(T,-T*1.6,.3)).g*.4;let q1=q*mix(.40,2.2,smoothstep(.28,.74,lump));if(q1>=1.){continue;}
  let k=(1.-q1)*s.v.w;v=mix(v,s.v.xyz*(.70+.7*lump)+e/r*1.3,1.-exp(-dt*k*55.));let to=1.-exp(-dt*52.);g.y=max(g.y,mix(g.y,1.3*smoothstep(0.,.45,k),to));g.z=max(g.z,mix(g.z,1.08*smoothstep(0.,.5,k)*(.50+.95*lump),to));}
 /* whoever stands there: it parts before him, licks round him and up */
 for(var i=0;i<4;i++){let b=A.b[i];if(b.z<=0.||p.y>b.w){continue;}let h=p.xz-b.xy;let r=length(h);let R=b.z*.85;if(r<R){let k=(1.-smoothstep(R*.45,R,r))*(1.-exp(-dt*26.));let s=h/max(r,.02);let w=dot(v.xz,s);var u=v.xz;if(w<0.){u=v.xz-s*w*1.25;}v=mix(v,vec3f(u.x*.9+s.x*.8,v.y+abs(w)*.45+.6,u.y*.9+s.y*.8),k);}}
 /* it burns, and what has burnt out is smoke. All of it is over in the air */
 g.z=max(g.z*exp(-dt*(3.+7.*spent)*A.j.z)-dt*(.10+3.4*smoothstep(.42,.72,cloud3(p*.5-vec3f(T*.8,T*1.2,0.)).r))*A.j.z,0.);let y0=g.y;g.y=max(max(g.y*exp(-dt*5.2)-dt*(.5+1.3*cloud3(p*.7-vec3f(0.,T*2.,0.)).g),0.),min(g.z*1.9,1.25));g.x=max((g.x+max(y0-g.y,0.)*.80+g.z*dt*1.8)*exp(-dt*1.15)-dt*.10,0.);
 let swell=smoothstep(.25,.9,g.z)*1.5*step(.01,g.z);
 let u=at/n;let wn=max(cloud3(p*.62+vec3f(T*.2,.3,0.)).rg-.36,vec2f(0.))*.9;let wall=smoothstep(1.,.88,u.x+wn.x)*smoothstep(0.,.10,u.x)*smoothstep(0.,.14,u.z-wn.y)*smoothstep(1.,.86,u.z+wn.x)*smoothstep(1.,.80,u.y+wn.y*.6);g*=mix(vec4f(1.),vec4f(mix(wall,1.,.55),wall,wall,1.),min(dt*24.,1.));if(id.y==0u){v.y=max(v.y,0.);}
 textureStore(oV,vec3i(id),vec4f(clamp(v,vec3f(-20.),vec3f(20.)),swell));textureStore(oG,vec3i(id),min(g,vec4f(1.6,1.4,1.4,0.)));}
