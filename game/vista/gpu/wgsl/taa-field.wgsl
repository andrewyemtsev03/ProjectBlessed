//#use common
// taa.wgsl for the burning field, under its name. One thing differs: where the wheat blows, every stalk goes its own way. The nearest neighbour tells nothing about it, so a pixel that moves by itself follows its own motion, and it forgets sooner; that keeps the stalks sharp in the wind
@bind var tNow:texture_2d<f32>;
@bind var tHis:texture_2d<f32>;
@bind var g2:texture_2d<f32>;
@bind var tD:texture_depth_2d;
@bind var oC:texture_storage_2d<rgba16float,write>;
fn Y(c:vec3f)->vec3f{return vec3f(dot(c,vec3f(.25,.5,.25)),dot(c,vec3f(.5,0.,-.5)),dot(c,vec3f(-.25,.5,-.25)));}
fn IY(c:vec3f)->vec3f{let t=c.x-c.z;return vec3f(t+c.y,c.x+c.z,t-c.y);}
// nothing is darker than black, save the blue in a flame (blaze-draw.wgsl), and only as far as it is red
fn low(c:vec3f)->vec3f{let r=max(c,vec3f(0.));return vec3f(r.rg,max(c.b,-.034*r.r));}
const K=6.;// dark pictures need the curve to bite early
fn tm(c:vec3f)->vec3f{return c*K/(1.+K*max(c.r,max(c.g,c.b)));}
fn itm(c:vec3f)->vec3f{return c/max(1.-max(c.r,max(c.g,c.b)),1e-3)/K;}
// never brighter than the brightest thing really there. A dark link before lit snow has a wide spread, and close to 1 the curve unfolds to a hundred times too much: chains glowed
fn cap(c:vec3f,top:f32)->vec3f{let r=low(c);let k=max(r.r,max(r.g,r.b));return r*min(1.,top/max(k,1e-5));}
fn cat(uv:vec2f)->vec3f{let sz=F.uOut;let p=uv*sz;let c=floor(p-.5)+.5;let f=p-c;let w0=f*(-.5+f*(1.-.5*f));let w1=1.+f*f*(-2.5+1.5*f);let w2=f*(.5+f*(2.-1.5*f));let w3=f*f*(-.5+.5*f);let w12=w1+w2;let a=(c-1.)/sz;let b=(c+w2/w12)/sz;let d=(c+2.)/sz;
 var r=vec4f(tm(textureSampleLevel(tHis,sCla,vec2f(b.x,a.y),0.).rgb),1.)*w12.x*w0.y;r+=vec4f(tm(textureSampleLevel(tHis,sCla,vec2f(a.x,b.y),0.).rgb),1.)*w0.x*w12.y;r+=vec4f(tm(textureSampleLevel(tHis,sCla,b,0.).rgb),1.)*w12.x*w12.y;r+=vec4f(tm(textureSampleLevel(tHis,sCla,vec2f(d.x,b.y),0.).rgb),1.)*w3.x*w12.y;r+=vec4f(tm(textureSampleLevel(tHis,sCla,vec2f(b.x,d.y),0.).rgb),1.)*w12.x*w3.y;return low(r.rgb/r.a);}
@compute @workgroup_size(8,8) fn main(@builtin(global_invocation_id) id:vec3u){let p=vec2i(id.xy);if(any(vec2f(p)>=F.uOut)){return;}let uv=(vec2f(p)+.5)/F.uOut;let ip=uv*F.uRes;let c0=vec2i(floor(ip));let mx=vec2i(F.uRes)-1;var m=vec3f(0.);var m2=vec3f(0.);var s=vec3f(0.);var w=0.;var best=0.;var dm=2.;var dp=c0;var top=0.;
 for(var y=-1;y<=1;y++){for(var x=-1;x<=1;x++){let q=clamp(c0+vec2i(x,y),vec2i(0),mx);let c3=tm(textureLoad(tNow,q,0).rgb);top=max(top,max(c3.r,max(c3.g,c3.b)));let c=Y(c3);let dl=vec2f(q)+.5-F.uJit-ip;let k=exp(-2.29*dot(dl,dl));s+=c*k;w+=k;best=max(best,k);m+=c;m2+=c*c;let d=textureLoad(tD,q,0);if(d<dm){dm=d;dp=q;}}}
 s/=w;m/=9.;let sd=sqrt(max(m2/9.-m*m,vec3f(0.)));var v=textureLoad(g2,dp,0).xy;if(dm>=1.){v=uv-uvOf(F.uPVPn*vec4f(worldAt(uv,.99999),1.));}
 {let d=textureLoad(tD,c0,0);if(d<1.){let W=vec4f(worldAt((vec2f(c0)+.5)/F.uRes,d),1.);let u=textureLoad(g2,c0,0).xy;if(length((u-(uvOf(F.uVPn*W)-uvOf(F.uPVPn*W)))*F.uOut)>.04){v=u;dp=c0;dm=d;}}}
 var own=0.;if(dm<1.){let W=vec4f(worldAt((vec2f(dp)+.5)/F.uRes,dm),1.);own=step(.08,length((v-(uvOf(F.uVPn*W)-uvOf(F.uPVPn*W)))*F.uOut));}// moves by itself
 let pv=uv-v;if(F.uCut>.5||any(pv<vec2f(0.))||any(pv>vec2f(1.))){textureStore(oC,p,ok4(vec4f(itm(low(IY(s))),own)));return;}
 if(own<.5&&textureLoad(tHis,vec2i(pv*F.uOut),0).a>.5){textureStore(oC,p,ok4(vec4f(itm(low(IY(s))),0.)));return;}
 var h=Y(cat(pv));let mv=length(v*F.uOut);let g=mix(mix(2.6,1.05,sat(mv*.6)),.95,own);let e=sd*mix(g,.7,F.uCut*2.5)+1e-4;let q=h-m;let u=abs(q/e);let mu=max(u.x,max(u.y,u.z));if(mu>1.){h=m+q/mu;}/* a light that is suddenly there (uCut below a half): what is kept from the dark would stand in it as black squares */let quick=F.uCut*2.5*sat(mu*2.-.6);
 let a=mix(mix(mix(.035,.11,sat(mv*.12)),.20,own)*mix(.35,1.,best),.6,quick);textureStore(oC,p,ok4(vec4f(itm(cap(IY(mix(h,s,a)),top)),own)));}
