//#use sprite
// The way of the giant scythe through the air (js/unique/harvester-fx.js): a broad torn sheet of violet fire, white-lilac where the edge is now, black smoke inside it, frayed the longer ago. It covers as well as shines, or snow would drown it
struct K{a:vec4f,b:vec4f}// the inner end of the blade, how long ago 0..1 | the outer end, how strong
@bind var<storage,read> S:array<K>;
@bind var<uniform> CH:array<vec4f,8>;// core hot body deep edge smoke soot glow (js/maw-fx.js)
struct O{@builtin(position) p:vec4f,@location(0) u:vec4f,@location(1) w:vec3f}
@vertex fn vs(@builtin(vertex_index) v:u32)->O{var o:O;o.p=OFF;let j=v/6u;let c=v%6u;let i=j+select(0u,1u,c==1u||c==3u||c==4u);let y=select(0.,1.,c==2u||c==4u||c==5u);let k=S[i];if(S[j].b.w<0.||(S[j].a.w>=1.&&S[j+1u].a.w>=1.)){return o;}
 let out=k.b.xyz-k.a.xyz;let p=k.a.xyz+out*(y*1.12);let q=F.uVPn*vec4f(p,1.);o.p=q;o.u=vec4f(y,k.a.w,abs(k.b.w),q.w);o.w=p;return o;}
@fragment fn fs(o:O)->@location(0) vec4f{let y=o.u.x;let a=sat(o.u.y);let old=1.-a;let s=abs(o.u.z)-1.;let soft=sat((behind(o.p)-o.u.w)*2.5+.6);let p=o.w*.17;let t=F.uTime;
 let n=cloud3(p*1.0+vec3f(0.,-t*.10,t*.05)).r*.55+cloud3(p*2.7+vec3f(t*.09,-t*.22,0.)).g*.32+cloud3(p*7.+vec3f(0.,-t*.5,0.)).r*.13;let hw=y+(n-.5)*.16;let hair=noise(vec2f(hw*1.10+.3,s*.045)).r*.5+noise(vec2f(hw*2.3,s*.11+.4)).g*.5;
 // smoke with fire in it: the older the narrower, drawn out to a thread at the outer edge, and torn all along. Never an even sheet
 let yw=y+(n-.5)*.34+(cloud3(p*.45+vec3f(0.,t*.03,2.)).r-.5)*.30;let from_=mix(.22,.90,pow(a,.65));
 let rim=smoothstep(1.,.86+.08*n,y);let inn=smoothstep(from_-.12,from_+.34,yw);let body=smoothstep(.36+.34*a,.66+.36*a,n*.78+hair*.22+.22*inn-.04)*rim*inn;
 let edge=exp(-pow((y-.88+(n-.5)*.22)*mix(30.,60.,a),2.))*pow(old,2.2)*smoothstep(.44,.66,n*.75+hair*.25+.22*old*old)*mix(.25,1.,smoothstep(.35,.65,cloud3(p*4.+vec3f(0.,-t*.3,0.)).r));let lead=smoothstep(.16,0.,a)*smoothstep(.1,.8,y)*rim;let tongue=smoothstep(.55,.74,n+.25*(y-.5))*rim*inn*pow(old,1.3);
 var c=mix(CH[3].rgb*.35,CH[2].rgb*.13,smoothstep(.54,.80,hair*.5+n*.5)*inn*old)*body*old;c+=(CH[2].rgb*.16+CH[1].rgb*.035)*tongue*smoothstep(.46,.66,hair)*inn;c+=CH[0].rgb*(edge*.028*smoothstep(.35,.75,n)+lead*.02*n)+CH[1].rgb*edge*.045*smoothstep(.2,.7,n)+CH[2].rgb*edge*.13;
 let al=sat(body*.72*sqrt(old)+edge*.45+lead*.5);return vec4f(c,al)*soft*mix(.22,1.,smoothstep(.02,.20,a));}
