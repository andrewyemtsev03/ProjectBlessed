//#use ember-at
// One step of the gas: carried along, risen by its own heat, torn into rolls, parted by whoever stands in it (after pair-move.wgsl). What feeds it: he himself while he tears through, the burst where he goes and where he comes out, and then the ground of his way. x smoke, y heat, z what is still to burn, w steam
@bind var tV:texture_3d<f32>;
@bind var tG:texture_3d<f32>;
@bind var oV:texture_storage_3d<rgba16float,write>;
@bind var oG:texture_storage_3d<rgba16float,write>;
fn sharp(u:vec3f,n:vec3f)->vec4f{let o=textureSampleLevel(tG,sCla,u,0.);if(o.x+o.y+o.z+o.w<4e-4){return o;}let p=u*n;let c=floor(p-.5)+.5;let f=p-c;let w0=f*(-.5+f*(1.-.5*f));let w1=1.+f*f*(-2.5+1.5*f);let w2=f*(.5+f*(2.-1.5*f));let w3=f*f*(-.5+.5*f);let w=w1+w2;let a=(c-1.)/n;let b=(c+w2/w)/n;let d=(c+2.)/n;let m=textureSampleLevel(tG,sCla,b,0.);
 let k=vec4f(w.x*w.y*w.z,w.y*w.z,w.x*w.z,w.x*w.y);var s=m*k.x;s+=(textureSampleLevel(tG,sCla,vec3f(a.x,b.yz),0.)*w0.x+textureSampleLevel(tG,sCla,vec3f(d.x,b.yz),0.)*w3.x)*k.y;s+=(textureSampleLevel(tG,sCla,vec3f(b.x,a.y,b.z),0.)*w0.y+textureSampleLevel(tG,sCla,vec3f(b.x,d.y,b.z),0.)*w3.y)*k.z;s+=(textureSampleLevel(tG,sCla,vec3f(b.xy,a.z),0.)*w0.z+textureSampleLevel(tG,sCla,vec3f(b.xy,d.z),0.)*w3.z)*k.w;
 return clamp(s/(k.x+(w0.x+w3.x)*k.y+(w0.y+w3.y)*k.z+(w0.z+w3.z)*k.w),vec4f(0.),m*1.3+.02);}
fn swirl(p:vec3f,f:f32,t:f32)->vec3f{let q=p*f+A.p.w*.13;let a=cloud3(q+vec3f(t*.11,-t*.17,t*.05)).rg;let b=cloud3(q.zxy*1.21+vec3f(.4,-t*.13,.2)).rg;return vec3f(a.x-.5,b.x-.5,a.y-.5)*2.;}
struct Gas{v:vec3f,g:vec4f,swell:f32}
// he bursts out of the air, or into it: a ball of it at q, thrown wide
fn burst(i:Gas,p:vec3f,q:vec3f,k0:f32,go:vec3f,dt:f32)->Gas{var o=i;let e=(p-q)*vec3f(1.,.72,1.);let r=length(e);let n=cloud3(p*.55+A.x.z*2.+A.p.w).r;let k=smoothstep(.74,.16,r+(n-.62)*.7)*k0;if(k>0.){o.v=mix(o.v,e/max(r,.05)*(6.5+9.*n)+go+vec3f(0.,1.4,0.),1.-exp(-dt*k*70.));o.g.y=max(o.g.y,1.35*k);o.g.z=max(o.g.z,.80*k*(.5+n));o.swell+=3.*k;}return o;}
@compute @workgroup_size(4,4,4) fn main(@builtin(global_invocation_id) id:vec3u){let n=A.n.xyz;if(any(vec3f(id)>=n)){return;}let c=A.n.w;let dt=A.o.w;let T=A.x.z;let at=vec3f(id)+.5;let p=vec3f(at.x,at.y,at.z-n.z*.5)*c;let u=p.x-M;let out_=A.s.w;/* it stands up once, in the rush, and is down again within the second: what goes on burning after that burns low, on the ground */let low_=smoothstep(.40,1.15,T);var o=Gas(vec3f(0.),vec4f(0.),0.);
 if(A.x.w<.5){let b=(at-textureSampleLevel(tV,sCla,at/n,0.).xyz*dt/c)/n;if(all(b>vec3f(0.))&&all(b<vec3f(1.))){o.v=textureSampleLevel(tV,sCla,b,0.).xyz;o.g=sharp(b,n);}}
 o.v.y+=dt*(o.g.y*mix(13.,5.5,low_)+o.g.x*1.2+o.g.w*2.4);let up=smoothstep(.1,1.8,p.y);o.v+=(A.w.xyz*vec3f(1.,0.,1.)*up-o.v)*(1.-exp(-dt*(1.4+1.2*(1.-min(o.g.y,1.)))))*vec3f(1.,.42,1.);
 if(o.g.x+o.g.y+o.g.z+o.g.w>1e-3){o.v+=(swirl(p,.55,T*4.)*(o.g.y*46.+o.g.w*6.)+swirl(p,1.6,T*7.)*(o.g.y*44.+(o.g.x+o.g.w)*6.))*dt;}
 // he himself, tearing through: a torn stream of fire behind him, dragged along
 if(A.s.y>0.){let x0=A.e.w;let x1=A.s.x;let e=vec3f(u-clamp(u,x0,x1),(p.y-.95)*.46,p.z);let r=length(e);let l=cloud3(vec3f(u*.38-T*3.,p.y*.8,p.z*.9)).r*.6+cloud3(vec3f(u*1.1,p.y*1.9,p.z*1.9+T)).g*.4;let k=smoothstep(.30,.05,r+(l-.60)*1.5);if(k>0.){o.v=mix(o.v,vec3f(6.5,.5,0.)+vec3f(0.,e.y,e.z)/max(r,.05)*2.2,1.-exp(-dt*k*60.));o.g.y=max(o.g.y,1.10*k);o.g.z=max(o.g.z,.20*k);}}
 // the two bursts
 if(T<.075){o=burst(o,p,vec3f(M,.85,0.),1.,vec3f(-1.5,0.,0.),dt);}let ta=T-A.e.x;if(ta>=0.&&ta<.075){o=burst(o,p,vec3f(M+A.p.x,.85,0.),1.,vec3f(3.,0.,0.),dt);}
 // and the ground, which goes on burning: it catches with a rush, stands up in hearths, and breathes
 if(p.y<.42&&A.s.z>0.){let b=bed(u,p.z,T)*A.s.z;if(b>.01){let low=smoothstep(.42,.06,p.y);let rush=1.+.55*exp(-max(T-.15,0.)*2.6);let puffs=.62+.75*cloud3(vec3f(p.x*.34,T*.55,p.z*.5+A.p.w)).r;let k=sat(b*1.35)*low*mix(1.,.56,low_);o.g.y=max(o.g.y,mix(o.g.y,1.15*sat(k*1.4),1.-exp(-dt*30.)));o.g.z=max(o.g.z,mix(o.g.z,sat(k*1.5)*puffs*1.18*rush,1.-exp(-dt*26.)));o.v.y+=dt*k*mix(7.,2.,low_);}
  /* what is wet there goes up as steam: most of it at once */let sz=p.z-bow(u);let w=A.w.w*smoothstep(A.v.y-.3,A.v.y+.3,u)*smoothstep(A.v.z+.3,A.v.z-.3,u)*smoothstep(1.05,.80,abs(sz))*smoothstep(.10,.45,abs(sz))*smoothstep(-.3,.1,u)*smoothstep(A.p.x+.3,A.p.x-.1,u)*step(A.e.x*sat(u/A.p.x),T)*smoothstep(.40,.05,p.y);o.g.w=min(o.g.w+dt*w*(1.1+20.*exp(-max(T-.12,0.)*3.6))*smoothstep(.35,.80,cloud3(vec3f(p.x*.33,T*.9,p.z*.5)).g)*1.9,1.3);let th=w*exp(-max(T-.12,0.)*3.6);o.v+=vec3f(0.,9.,sign(sz)*16.)*th*dt;}
 // whoever stands there: it parts before him, licks round him and climbs
 for(var i=0;i<4;i++){let b=A.b[i];if(b.z<=0.||p.y>b.w){continue;}let h=p.xz-b.xy;let r=length(h);let R=b.z*.90;if(r<R){let k=(1.-smoothstep(R*.45,R,r))*(1.-exp(-dt*34.));let s=h/max(r,.02);let w=dot(o.v.xz,s);var q=o.v.xz;if(w<0.){q=o.v.xz-s*w*1.25;}o.v=mix(o.v,vec3f(q.x*.9+s.x*.8,o.v.y+abs(w)*.45+.8,q.y*.9+s.y*.8),k);}}
 // it burns, and what has burnt out is smoke. Once the ground is out the rest goes in half a second
 let end=smoothstep(0.,.12,out_);var g=o.g;g.z=max(g.z*exp(-dt*(2.7+9.*end+low_*12.*smoothstep(.12,.70,p.y)))-dt*(.10+3.*smoothstep(.42,.72,cloud3(p*.5-vec3f(T*.4,T*1.2,0.)).r)),0.);let y0=g.y;g.y=max(max(g.y*exp(-dt*(4.7+2.2*end+low_*12.*smoothstep(.12,.70,p.y)))-dt*(.45+1.3*cloud3(p*.7-vec3f(0.,T*2.,0.)).g),0.),min(g.z*1.9,1.25));g.x=max((g.x+max(y0-g.y,0.)*.42+g.z*dt*.9)*exp(-dt*(1.25+1.6*end))-dt*.10,0.);g.w=max(g.w*exp(-dt*(1.05+1.6*end))-dt*.10,0.);
 let swell=smoothstep(.25,.9,g.z)*1.2*step(.01,g.z)+o.swell;
 let q=at/n;let wn=max(cloud3(p*.62+vec3f(T*.2,.3,0.)).rg-.36,vec2f(0.))*.6;let wall=smoothstep(0.,.05,q.x)*smoothstep(1.,.95,q.x)*smoothstep(0.,.12,q.z-wn.y*.4)*smoothstep(1.,.88,q.z+wn.x*.4)*smoothstep(1.,.80,q.y+wn.y*.6);g*=mix(1.,wall,min(dt*24.,1.));if(id.y==0u){o.v.y=max(o.v.y,0.);}
 textureStore(oV,vec3i(id),vec4f(clamp(o.v,vec3f(-20.),vec3f(20.)),swell));textureStore(oG,vec3i(id),min(g,vec4f(1.6,1.4,1.4,1.4)));}
