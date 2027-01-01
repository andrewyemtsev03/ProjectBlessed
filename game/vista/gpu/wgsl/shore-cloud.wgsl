// THE CLOUDS of the Lost Shore, all round the horizon in one picture: fair weather, white heads over a flat foot, each set where it stands by hand (shore-sky.js, CLOUDS). Every ray goes through them and asks at each step how much of the sun comes through to there.
// Written a tile at a time, and only when the sun has moved on. Across: the whole circle from the back (-z) to the right (+x). Up: the square root of the height, so that there are most points near the horizon.
// r what of the sun reaches the eye from it, g of the sky, b how thick it is, a how much of it the haze leaves
@bind var<uniform> C:Clouds;
@bind var tB:texture_3d<f32>;
@bind var sRep:sampler;
@bind var oC:texture_storage_2d<rgba8unorm,write>;
struct Clouds{n:vec4f,/* this tile's corner, how many, - */sun:vec4f,a:array<vec4f,64>}// each two: way (radians), how far (km), half as wide, half as deep | foot, how high (km), how whole, its own number
fn B(p:vec3f)->vec4f{return textureSampleLevel(tB,sRep,p,0.);}
// how much cloud at p (km from him), in cloud i
fn dens(p:vec3f,i:i32,fine:bool)->f32{let A=C.a[i*2];let D=C.a[i*2+1];let c=vec2f(sin(A.x),-cos(A.x))*A.y;let e=p.xz-c;let s=vec2f(cos(A.x),sin(A.x));let q=vec2f(dot(e,s)/A.z,dot(e,vec2f(s.y,-s.x))/A.w);let y=(p.y-D.x)/D.y;if(y<0.||y>1.25){return 0.;}let sd=D.w*vec3f(.37,.11,.73);
 /* towers: where it is high and where it is low along its length. A small cloud has small heads (k) */let k=clamp(3./A.z,1.,3.2);let low=B(vec3f(q.x*A.z*.095*k,.3,q.y*A.w*.095*k)+sd);let r=dot(q,q);let body=1.-r;if(body<=0.){return 0.;}let tall=pow(body,.45)*(.16+1.05*smoothstep(.30,.68,low.a));if(y>tall+.16){return 0.;}
 let b=B(p*.27*k+sd+(low.a-.5)*.25);var d=min(y*9.-.35,(tall-y)*2.4)+(b.r-.50)*1.5*smoothstep(0.,.2,y)-(1.-D.z)*(.3+.9*b.a);d=min(d,body*2.5);if(d<=0.){return 0.;}
 if(fine){let f=B(p*.80*k+sd*1.7+(b.a-.5)*.15);let g=B(p*2.3*k+sd*2.9);d-=(1.-f.g)*.36+(1.-g.b)*.17;}
 return clamp(d*3.,0.,1.);}
@compute @workgroup_size(8,8) fn main(@builtin(global_invocation_id) id:vec3u){let px=vec2i(id.xy)+vec2i(C.n.xy);let S=vec2f(textureDimensions(oC));if(any(vec2f(px)>=S)){return;}let uv=(vec2f(px)+.5)/S;let az=uv.x*6.2831853;let el=uv.y*uv.y*1.3;let r=vec3f(sin(az)*cos(el),sin(el),-cos(az)*cos(el));
 var sun=0.;var sky=0.;var T=1.;var hz=0.;let c=dot(r,C.sun.xyz);/* toward the sun their rims are bright, away from it they are evenly white */let ph=.78+.55*pow(max(c,0.),6.)+.10*(1.-c);let n=i32(C.n.z);
 for(var i=0;i<n;i++){/* from near to far */let A=C.a[i*2];let D=C.a[i*2+1];let da=abs(atan2(sin(az-A.x),cos(az-A.x)));if(da*A.y>A.z*1.05||el<(D.x*.9)/(A.y+A.w)||el>(D.x+D.y*1.3)/max(A.y-A.w,.3)){continue;}
  let t0=max((A.y-A.w)/cos(el),D.x/max(r.y,1e-4));let t1=min((A.y+A.w)/cos(el),(D.x+D.y*1.25)/max(r.y,1e-4));if(t1<=t0){continue;}let st=(t1-t0)/56.;let see=exp(-A.y*.021);
  for(var k=0;k<56;k++){let p=r*(t0+(f32(k)+.5)*st);let d=dens(p,i,true);if(d<=.003){continue;}var o=0.;var l=.035;var at=.02;for(var j=0;j<6;j++){o+=dens(p+C.sun.xyz*(at+l*.5),i,j<2)*l;at+=l;l*=1.75;}o*=7.;
   let y=sat01((p.y-D.x)/D.y);/* light goes on inside it: what one scattering loses the next brings */let s=exp(-o)*.72+exp(-o*.22)*.28;let a=1.-exp(-d*st*9.);sun+=T*a*s*ph;sky+=T*a*(.50+.50*y)*(.72+.28*(1.-d));hz+=T*a*see;T*=1.-a;if(T<.01){break;}}if(T<.01){break;}}
 let b=1.-T;textureStore(oC,px,vec4f(min(sun,1.),min(sky,1.),b,select(1.,hz/max(b,1e-4),b>1e-4)));}
fn sat01(x:f32)->f32{return clamp(x,0.,1.);}
