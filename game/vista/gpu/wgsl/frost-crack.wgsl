//#use clear medium-at frost
// The blow that kills him: a crack races from where it met him through all of him, and for the few pictures until he flies apart he stands there in pieces. Drawn on the finished picture and not into his surface: the smoothing over time would need longer to show it than it lasts. Black gaps, crushed white beside them, a crust of torn frost where the crack is just now, and every piece has sprung a little and takes the light its own way
@bindU var tM:texture_2d<f32>;// who is seen there, how far off (frost-mask)
struct O{@builtin(position) p:vec4f,@location(0) @interpolate(flat) i:u32}
@vertex fn vs(@builtin(vertex_index) v:u32,@builtin(instance_index) i:u32)->O{let f=A.f[i];if(f.d.w<.5||f.t.w<1.5||f.t.z<0.||f.t.z>f.b.w+.005){return O(OFF,i);}let c=vec2f(select(0.,1.,v==1u||v==2u||v==4u),select(0.,1.,v==2u||v==4u||v==5u));let q=mix(f.s.xy,f.s.zw,c)/F.uOut;return O(vec4f(q.x*2.-1.,1.-q.y*2.,.5,1.),i);}
struct Cell{e:f32,id:f32}
fn piece(x:vec3f)->Cell{let b=floor(x);let f=x-b;var d1=9.;var g1=vec3f(0.);var n1=vec3f(0.);for(var k=0;k<27;k++){let o=vec3f(f32(k%3),f32(k/3%3),f32(k/9))-1.;let r=o+h33(b+o+97.)-f;let d=dot(r,r);if(d<d1){d1=d;g1=r;n1=b+o;}}
 var e=9.;for(var k=0;k<27;k++){let o=vec3f(f32(k%3),f32(k/3%3),f32(k/9))-1.;let r=o+h33(b+o+97.)-f;let s=r-g1;if(dot(s,s)>1e-4){e=min(e,dot(.5*(g1+r),normalize(s)));}}return Cell(e,h31(n1+13.));}
@fragment fn fs(o:O)->@location(0) vec4f{let t=textureLoad(tM,vec2i(o.p.xy),0);if(t.x<.5||i32(t.x+.5)-1!=i32(o.i)){discard;}let f=A.f[o.i];let P=spotAt(o.p.xy,t.y);
 if(linZ(textureLoad(tD,vec2i(o.p.xy/F.uOut*F.uRes),0))<t.y-.12){discard;}/* somebody stands before him */
 let L=P-f.m.xyz;let m=F.uP[1].y*F.uOut.y*.5/t.y;/* pixels a metre */let wob=vec3f(cloud3(L*1.1),cloud3(L.yzx*1.1+.4).r)-.5;let h=distance(P,f.h.xyz)/max(f.m.w,.8);/* it is at his feet and his crown before he flies apart, however long that takes */let go=sat(f.t.z/max(f.b.w*.8,.02))*1.80+.12-h-wob.x*.3;let ran=smoothstep(0.,.10,go);if(ran<=0.){discard;}
 let thick=sat(f.at.w*.8);let k=mix(7.5,3.6,thick)*mix(1.35,1.,smoothstep(.15,.5,h));let W=piece((L+wob*.10)*k);let w=max(.030,1.35*k/m);let gap=smoothstep(w,w*.45,W.e)*ran;let white=smoothstep(w*3.4,w*1.0,W.e)*ran*(1.-gap);
 let crust=ran*.8*smoothstep(.28,.05,go)+.8*exp(-h*h*34.)*ran;let chip=sat(crust*1.3*smoothstep(.35,.60,cloud3(L*9.).r+.25*crust));
 let V=normalize(F.uCam-P);let N=normalize(h4(W.id*917.+3.).xyz-.5+V*.55+vec3f(0.,.25,0.));var E=lit(P,N)+bounce(P,N,V).rgb;E=mix(E,luma(E)*vec3f(.90,1.,1.12),.35)*exp(-tau(F.uCam,-V,t.y));
 let snow=sat(max(white*.8,chip));let turn=ran*.24;/* the sprung pieces */let tone=mix(.10,.78,smoothstep(.25,.75,fract(W.id*5.3)));var c=E*tone*turn;var a=turn;let s2=snow*(.50+.45*cloud3(L*21.).g);c=mix(c,E*.80,s2);a=mix(a,1.,s2);c=mix(c,E*.012,gap);a=mix(a,1.,gap*.93);return ok4(vec4f(c*select(1.,.93,gap>.5),a));}
