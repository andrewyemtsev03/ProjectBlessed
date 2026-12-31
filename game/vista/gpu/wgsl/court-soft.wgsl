// The edge of the sun's shadow on what is seen, in place of moon-soft: sharp where a pole meets the sand, a hand wide under an awning, half a metre soft where the rim of the canyon throws it from seventy metres up.
// uMoonSoft: half the sun's width as a slope. What stands in the way only counts if it lies within the cone towards the sun, so that a near thing and the far rim do not blur each other
const SB:i32=10;const SP:i32=14;
fn moonSh(P:vec3f,N:vec3f,px:vec2i)->f32{let q=F.uMoonVP*vec4f(P+N*.022,1.);let s=vec3f(q.x*.5+.5,.5-q.y*.5,q.z);if(s.z>1.||s.z<0.){return 1.;}let nl=max(dot(N,F.uMoonDir),.02);
 let k=F.uMoonK.xy;let iz=1./F.uMoonK.z;let sl=min(sqrt(1.-nl*nl)/nl,4.);let W=vec2f(FINE,1.);
 if(any(s.xy<vec2f(.012))||any(s.xy>vec2f(.988))){let w=wideAt(s);if(w.z<.5){return 1.;}var v=0.;let r=.0011;for(var i=0;i<4;i++){let d=vec2f(f32(i&1)-.5,f32(i>>1)-.5)*r;let u=clamp(w.xy+d,vec2f(.0007),vec2f(.9993));v+=textureSampleCompareLevel(tMoon,sCmp,vec2f(FINE+u.x*(1.-FINE),u.y*.5),s.z-(.10+.12*sl)*iz);}return v*.25;}
 let n=blue(px,15);let so=F.uMoonSoft;let R=min(70.*so,.55);let ts=vec2f(textureDimensions(tMoon));var bd=0.;var bn=0.;
 for(var i=0;i<SB;i++){/* closer together towards the middle */let a=(f32(i)+.5)/f32(SB);let e=f32(i)*2.39996323+n*2.*PI;let r=R*a*a;let d=vec2f(cos(e),sin(e))*r;let z=textureLoad(tMoon,vec2i((s.xy+d*k)*W*ts),0);let g=(s.z-z)*F.uMoonK.z;if(g>.016+r*sl&&r<g*so*1.6+.06){bd+=g;bn+=1.;}}
 if(bn<.5){return 1.;}/* never narrower than a point of the map, or each of them stands as a tooth in the edge: under a low sun one is five centimetres long on the ground */let r=max(vec2f(clamp(bd/bn*so,.0085,.55)),1.3/(k*W*ts));var v=0.;
 for(var i=0;i<SP;i++){let d=disk(SP-1-i,SP,n)*r;v+=textureSampleCompareLevel(tMoon,sCmp,(s.xy+d*k)*W,s.z-(.013+length(d)*sl)*iz);if(i==4){if(v<.004){return 0.;}if(v>4.996){return 1.;}}}return v/f32(SP);}
