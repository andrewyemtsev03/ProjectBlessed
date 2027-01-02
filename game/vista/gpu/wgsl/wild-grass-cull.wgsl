//#use common wild-tuft
// WHERE GRASS STANDS round him, worked out anew in every picture: a net of cells that is fixed to the land, one tuft to a cell at a spot of its own. How thick, how high, how dry and with how many flowers a person has painted (js/wild/dress/*.js, grass); never on the paved way, in water or on rock. Far off fewer and wider ones, and the last shrinks away before it is gone
struct Arg{n:u32,k:atomic<u32>,f:u32,b:u32,i:u32}
@bind var<uniform> Lw:Lawn;
@bind var<storage,read_write> A:array<Arg>;// 0: near, 1: far
@bind var<storage,read_write> Tu:array<Tuft>;// the near ones from the front, the far ones from the middle
@bind var tGust:texture_2d<f32>;
@bind var tGrows:texture_2d<f32>;
@bind var tPlan:texture_2d<f32>;
@bindU var tLand:texture_2d<f32>;
fn land(q:vec2i)->vec2f{return textureLoad(tLand,q,0).rg;}
@compute @workgroup_size(8,8) fn main(@builtin(global_invocation_id) id:vec3u){let n=u32(Lw.o.z);if(id.x>=n||id.y>=n){return;}let c=vec2i(Lw.o.xy)+vec2i(id.xy);let own=stir((u32(c.x+40000)*73856093u)^(u32(c.y+40000)*19349663u));
 var p=(vec2f(c)+.5+(vec2f(die(own),die(own+1u))-.5)*.95)*Lw.r.y;let d=distance(p,Lw.h.xy);if(d>Lw.r.x){return;}let u=(p-Lw.m.xy)*Lw.m.zw;if(any(u<vec2f(0.))||any(u>vec2f(1.))){return;}let g=textureSampleLevel(tGrows,sCla,u,0.);
 let broad=textureSampleLevel(tGust,sRep,p*.043,0.).rgb;let fine=textureSampleLevel(tGust,sRep,p*.21+.4,0.).rg;
 /* the way and the river out of the plan's picture of distances: 16 to the metre, .502 the edge */let P0=p+vec2f(Lw.o.w,Lw.q.x);let edge=margin(tGust,P0);let plan=textureSampleLevel(tPlan,sCla,P0/(2.*Lw.q.y)+.5,0.);let way=(plan.r-.502)*16.+edge.x-edge.y*1.35+.42;let bed=(plan.g-.502)*16.;/* earth that was torn up: none in it, and only tufts at its edge */let torn=(plan.a-.502)*16.+edge.x-edge.y*1.1+.3;
 let x=d/Lw.r.x;let k=mix(1.,.15,pow(smoothstep(.08,.95,x),.7));var thick=g.r*Lw.r.w*mix(.55,1.25,smoothstep(.25,.70,broad.r*.6+fine.y*.4));thick=min(thick*1.5,1.);thick*=max(smoothstep(.10,-.45,way),.07*step(.5,fine.y))*smoothstep(.1,-.5,bed)*smoothstep(.15,-.55,torn);let size=clamp((thick*k-die(own+2u))*7.,0.,1.)*smoothstep(1.,.86,x);if(size<=.02){return;}
 /* TALL GRASS stands in tussocks, each bending outward from its own middle, with low dark grass between them: seen from above that is what tells it from a lawn */let tall=smoothstep(.40,.60,g.g*1.2);var out=0.;var lift=1.;let pulled=die(own+6u)<tall;if(pulled){let nest=.92;let k0=floor(p/nest);var best=9.;var mid=p;for(var i=-1;i<2;i++){for(var j=-1;j<2;j++){let e=k0+vec2f(f32(i),f32(j));let w=stir((u32(i32(e.x)+40000)*2654435u)^(u32(i32(e.y)+40000)*8191357u));let m=(e+.5+(vec2f(die(w),die(w+1u))-.5)*.8)*nest;let l=distance(m,p);if(l<best){best=l;mid=m;}}}let v=p-mid;let far=best/(nest*.6);out=1.+fract(atan2(v.x,v.y)/6.2832+1.)*.98;if(die(own+7u)<.30){lift=.34;out=0.;}else{p=mid+v*.42;lift=mix(1.25,.60,clamp(far,0.,1.));}}
 let q=(p-Lw.l.xy)*Lw.l.z;let i=vec2i(floor(q));if(any(i<vec2i(1))||any(i>=vec2i(i32(Lw.l.w)-2))){return;}let f=q-vec2f(i);let a=land(i);let b=land(i+vec2i(1,0));let e=land(i+vec2i(0,1));let h=land(i+vec2i(1,1));let y=mix(mix(a.x,b.x,f.x),mix(e.x,h.x,f.x),f.y);if(a.y>y-.02||y<1.1){return;}let lean=vec2f(mix(b.x-a.x,h.x-e.x,f.y),mix(e.x-a.x,h.x-b.x,f.x))*Lw.l.z;if(dot(lean,lean)>.72){return;}
 let high=max(g.g*1.2,.10)*mix(.55,1.30,die(own+3u))*lift*mix(.72,1.22,broad.g)*mix(1.,.5,smoothstep(-.9,.2,way));let P=vec3f(p.x,y,p.y);
 let s=F.uVPn*vec4f(P+vec3f(0.,high*.5,0.),1.);let R=high+.35;if(s.w<-R||abs(s.x)>s.w+R*length(vec2f(F.uP[0].x,1.))||abs(s.y)>s.w+R*length(vec2f(F.uP[1].y,1.))){return;}
 var flower=0.;/* flowers stand in companies of one kind */let bunch=smoothstep(.46,.66,fine.x*.5+broad.b*.5);if(die(own+4u)<g.a*bunch*1.6){flower=1.+floor(fract(broad.r*5.3+.2)*3.)*step(.18,die(own+5u));}
 let t=Tuft(P,own,vec4f(high,1./sqrt(k),g.b+(broad.b-.5)*.5,flower),vec4f(lean,size,floor(min(g.r+select(0.,.25,lift<.5),1.)*15.)+select(0.,16.+(out-1.),out>0.)));let far=distance(P,F.uCam)>Lw.r.z;let half=arrayLength(&Tu)/2u;if(far){let j=atomicAdd(&A[1].k,1u);if(j<half){Tu[half+j]=t;}}else{let j=atomicAdd(&A[0].k,1u);if(j<half){Tu[j]=t;}}}
