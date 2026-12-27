//#use toll
//#use serpent-gas
// How much light arrives in the gas, on half as many cells: the fire in it lights whatever is near, step by step from cell to cell; the lamps, her eyes and mouths, the ring and the moon come on top. Fog shades fog
@bind var tG:texture_3d<f32>;
@bind var tQ:texture_3d<f32>;
@bind var oQ:texture_storage_3d<r32float,write>;
@bind var oL:texture_storage_3d<rgba16float,write>;// light; how much there is at the most in these cells and their neighbours
fn q(p:vec3i,m:vec3i)->f32{if(any(p<vec3i(0))||any(p>m)){return 0.;}return textureLoad(tQ,p,0).x;}
fn gas(p:vec3f)->vec4f{return textureSampleLevel(tG,sCla,(p-A.lo.xyz)/(A.n.xyz*A.lo.w),0.);}
@compute @workgroup_size(4,4,4) fn main(@builtin(global_invocation_id) id:vec3u){let n=vec3i(textureDimensions(tQ));let i=vec3i(id);if(any(i>=n)){return;}let m=n-1;let c=A.lo.w*2.;let p=A.lo.xyz+(vec3f(id)+.5)*c;let u=(vec3f(id)+.5)/vec3f(n);let g=textureSampleLevel(tG,sCla,u,0.);let j=i+vec3i(round(A.go.xyz*.5));
 var s=(q(j+vec3i(1,0,0),m)+q(j-vec3i(1,0,0),m)+q(j+vec3i(0,1,0),m)+select(q(j-vec3i(0,1,0),m),q(j,m)*.5,i.y==0)+q(j+vec3i(0,0,1),m)+q(j-vec3i(0,0,1),m))/6.;if(A.go.w>.5){s=0.;}let f=s*.9955*exp(-.05*(g.x+g.z+g.w*2.))+g.y*g.y*.34;textureStore(oQ,i,vec4f(min(f,40.),0.,0.,0.));
 var o=0.;let N=A.n.xyz;for(var k=0;k<8;k++){let d=vec3f(f32(k&1),f32((k>>1)&1),f32(k>>2))-.5;let t=textureSampleLevel(tG,sCla,u+d*2.6/N,0.);o=max(o,t.x+t.z+t.w+t.y*.02);}
 var L0=vec3f(0.);if(o>.004){L0=vec3f(1.,.33,.075)*f*.9;for(var l=0;l<i32(F.uLN);l++){let d=p-L[l].p.xyz;let d2=dot(d,d);let rg=L[l].c.w;if(d2>rg*rg){continue;}L0+=L[l].c.rgb*atten(d2+.35,rg)*.09;}
  var t=0.;for(var k=1;k<=5;k++){let a=gas(p+F.uMoonDir*(f32(k)*.55-.1));t+=a.x+a.z+a.w;}L0+=F.uMoonCol*moonTap(p)*cloud(p)*exp(-t*.5)*.19;/* the sky from above, thinned by what lies over it */let ab=gas(p+vec3f(0.,.7,0.));L0+=(F.uSkyA*1.6+F.uSkyH)*exp(-(ab.x+ab.z+ab.w)*.6)+waxIn(p)*.06;}
 textureStore(oL,i,vec4f(min(L0,vec3f(30.)),o));}
