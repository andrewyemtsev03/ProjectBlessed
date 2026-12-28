//#use common
// Whoever goes through the wheat lays it flat (field-lane.js). A body is a row of short pieces, each with a thickness at both ends and a number: 0 leaves frost, 1 leaves fire, .5 only a lane. Worked out for the stretch where something happens or has just happened
struct A{o:vec4f,s:array<vec4f,288>}// first point x, y, how many pieces (-1: nobody is here, only time goes by), seconds | three for a piece: from x, z, half its width, number | to, the same | the way it moves x, z (length: how sure), how heavy it is, 1 = the number counts
@bind var<uniform> B:A;
@bind var tL:texture_2d<f32>;
@bind var tQ:texture_2d<f32>;
@bind var oL:texture_storage_2d<rgba16float,write>;
@bind var oQ:texture_storage_2d<rgba16float,write>;
const N=1024.;const W=128.;const SIDE=array<vec2i,4>(vec2i(2,0),vec2i(-2,0),vec2i(0,2),vec2i(0,-2));
@compute @workgroup_size(8,8) fn main(@builtin(global_invocation_id) id:vec3u){let px=vec2i(id.xy)+vec2i(B.o.xy);if(any(px<vec2i(0))||any(px>=vec2i(i32(N)))){return;}let p=(vec2f(px)+.5)/N*W-W*.5;let dt=B.o.w;var l=textureLoad(tL,px,0);var q=textureLoad(tQ,px,0);
 /* a long fight must not lay the whole field flat for good: in some minutes it gets up again, not quite, the frost melts, and what is burnt stays longest */l=vec4f(l.xy*mix(1.,exp(-dt*.0085*(1.-.8*l.w)),smoothstep(.30,.42,length(l.xy))),l.z*exp(-dt*.0105),l.w*exp(-dt*.0026));if(B.o.z<0.){textureStore(oL,px,l);textureStore(oQ,px,q);return;}
 let n1=noise(p*.17);let n2=noise(p.yx*.83+.37);let rag=.80+.30*n1.r+.16*(n2.g-.5);
 var f=0.;var dir=vec2f(0.);var push=vec2f(0.);var kf=0.;var kv=.5;
 for(var i=0;i<i32(B.o.z);i++){let a=B.s[i*3];let b=B.s[i*3+1];let m=B.s[i*3+2];let e=b.xy-a.xy;let t=sat(dot(p-a.xy,e)/max(dot(e,e),1e-5));let r=mix(a.z,b.z,t);let d=p-a.xy-e*t;let s=length(d);if(s>r*2.4||r<=0.){continue;}let u=d/max(s,.02);
  let h=s/(r*rag);/* a flat bed, and a rim that leans out: over the rim one looks into the lane */let w=m.z*max(1.-smoothstep(.86,1.16,h),.62*(1.-smoothstep(1.,2.05,h)));if(w>f){f=w;/* under it the stalks lie the way it went, at its sides away from it */let g=u*(.18+.82*smoothstep(.15,.9,s/r))+m.xy*(1.1-.7*smoothstep(.3,1.,s/r));dir=g/max(length(g),.05);}
  /* and it pushes the air before it: farther out they only give way, and swing back */let v=(1.-smoothstep(.85,2.2,s/r))*min(.35+length(m.xy),1.);if(v>length(push)){push=u*v;}
  let k=m.w*(1.-smoothstep(.80,1.75,s/(r*(.80+.60*n2.r))));if(k>kf){kf=k;kv=mix(a.w,b.w,t);}}
 let had=length(l.xy);if(f>.02){var o=dir;if(had>.02){o=mix(l.xy/had,dir,f*(1.-exp(-dt*9.)));}o/=max(length(o),.05);l=vec4f(o*max(had,mix(had,max(had,f),1.-exp(-dt*17.))),l.zw);}
 let to=push;q=vec4f(mix(q.xy,to,1.-exp(-dt*select(3.2,22.,length(to)>length(q.xy)))),q.zw);
 // frost comes at once and stays, white over whatever was there. Fire takes a moment to catch, burns itself out, unevenly, and leaves it black
 let cold=smoothstep(.36,.08,kv)*kf;/* what has burnt does not burn again: under a body of fire that lies still it only glows */let hot=smoothstep(.64,.92,kv)*kf*(1.-.74*smoothstep(.45,.85,l.w));
 if(cold>.01){l.z=max(l.z,mix(l.z,cold,1.-exp(-dt*9.)));q.w=max(q.w,cold);q.z*=1.-cold;}
 var z=q.z;if(hot>.01){z=max(z,mix(z,hot*(.72+.40*n1.g),1.-exp(-dt*7.)));l.z*=1.-hot*(1.-exp(-dt*8.));}
 /* it creeps on into what has not burnt, a step here and there, and dies of itself */if(z<.5&&l.w<.12&&l.z<.4){var m=0.;for(var i=0;i<4;i++){m=max(m,textureLoad(tQ,clamp(px+SIDE[i],vec2i(0),vec2i(i32(N)-1)),0).z);}if(m>.56&&n2.b>.42){z+=(m*.94-z)*(1.-exp(-dt*2.6*n1.b));}}
 /* in the trodden circle there is only stubble: it is out in a moment (js/serpent-air.js, fuel) */z*=exp(-dt*.85*smoothstep(13.2,11.4,length(p)));
 /* it flares, and then smoulders for long */z*=exp(-dt*(.10+.24*n2.a*n2.a+.42*smoothstep(.34,.62,z)+.22*l.w*smoothstep(.5,1.,l.w)));z=max(z-dt*.012,0.);l.w=min(l.w+z*dt*(.55+.5*n1.r),1.);q.z=z;q.w=max(q.w*exp(-dt*.55)-dt*.01,0.);if(length(q.xy)<.004){q=vec4f(0.,0.,q.zw);}
 textureStore(oL,px,l);textureStore(oQ,px,q);}
