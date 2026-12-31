// The ground a blow is about to cover, torn open (wgsl/ground-mark.wgsl): what the numbers of mark() (js/fight-show.js) do not say. How long it has been there, the dust that lifts along its edge as it opens, the grit a blow on a spot throws out of it, and where in it there is water.
//  mark({...,half})        a lane      mark({...,a,b})  a sector      mark({...,a:-PI,b:PI,spot:true})  a place something comes down on: pressed in and cracked. Only whoever asks for it so; tell() is the ring of the bells, as ever
//  mark({...,a,b,parts:[{a,b,r,R}]})  a sector of which only these pieces are struck (js/mark-parts.js), at most four about its middle: drawn as one area with one edge
//  mark({...,spot:true,ring:R,out:r})  and what runs on outward from the spot, as far as R, weaker than the blow itself (the Tyrant's stamp): a second, thinner furrow there and cracks that reach for it. out: it has landed, and has run so far; behind that nothing is left
//  place.depth(x,z)        a place with water says how deep it stands there, metres, 0 on dry land. There nothing is scorched: foam breaks along the edge and ripples run from it
import {frame} from './frame.js';
const S=32,TAU=Math.PI*2,R=Math.random,pn=()=>R()*2-1,T='rgba16float';
export class Torn{
 constructor(w){this.w=w;this.f=new Float32Array(24);this.at=null;this.age=9}
 async load(){const w=this.w,g=w.g;await g.load(['carve','ground-mark']);this.A=g.buf('mark on the ground',this.f,GPUBufferUsage.UNIFORM);this.tW=g.tex('water under the mark',S,S,'r32float');this.d=g.draw('marks on the ground',['ground-mark'],{targets:[T],blend:'over'});
  w.lays.push(p=>{const W=w.fight;if(!(frame.uMarkB.value.z>0)||this.off)return;g.d.queue.writeBuffer(this.A,0,this.f);this.d.use(p,{A:this.A,tW:this.tW,R:W.R,tGo:W.go,tD:w.pipe.gD,g0:w.pipe.g0,g1:w.pipe.g1});p.draw(3)});return this}
 // the water in the square round it, asked once and again only when it has gone on
 wets(q){const D=this.w.place.depth,f=this.f;if(!D){f[1]=0;return}const c=this.at,h=Math.max(q.R+3,(q.ring||0)+.8);if(c&&c.h===h&&Math.hypot(c.x-q.x,c.z-q.z)<2)return;this.at={x:q.x,z:q.z,h};const a=this.a??=new Float32Array(S*S),n=2*h/S;let any=0;for(let j=0;j<S;j++)for(let i=0;i<S;i++){const v=a[j*S+i]=Math.max(0,D(q.x-h+(i+.5)*n,q.z-h+(j+.5)*n)||0);if(v>.02)any=1}f[1]=any;f[4]=q.x-h;f[5]=q.z-h;f[6]=1/(2*h);if(any)this.w.g.d.queue.writeTexture({texture:this.tW},a,{bytesPerRow:S*4},[S,S])}
 // a place on its edge, and which way is out. The end under the beast is left out
 rim(q){if(q.parts?.length){const L=q.parts.map(p=>this.long({...q,...p,parts:null}));let u=R()*L.reduce((a,b)=>a+b,0),i=0;while(i<L.length-1&&u>L[i])u-=L[i++];const e=this.rim({...q,...q.parts[i],parts:null}),x=e[0]-q.x+e[2]*.05,z=e[1]-q.z+e[3]*.05,d=Math.hypot(x,z),A=Math.atan2(x,z)-q.face,o=Math.atan2(Math.sin(A),Math.cos(A));/* not where it lies inside its neighbour */return q.parts.some(p=>d>p.r&&d<p.R&&o>p.a&&o<p.b)?null:e}
  const s=Math.sin(q.face),c=Math.cos(q.face);if(q.half!==undefined){const L=q.R-q.r,u=R()*(2*L+2*q.half);let x,y,X=0,Y=0;if(u<2*L){X=u<L?1:-1;x=X*q.half;y=q.r+u%L}else{Y=1;x=u-2*L-q.half;y=q.R}return[q.x+s*y+c*x,q.z+c*y-s*x,s*Y+c*X,c*Y-s*X]}
  const w=q.b-q.a,arc=w*q.R,L=w>6.2?0:q.R-q.r,u=R()*(arc+2*L);if(u<arc){const a=q.face+q.a+u/q.R,S=Math.sin(a),C=Math.cos(a);return[q.x+S*q.R,q.z+C*q.R,S,C]}const e=u-arc<L?-1:1,a=q.face+(e<0?q.a:q.b),r=q.r+(u-arc)%L,S=Math.sin(a),C=Math.cos(a);return[q.x+S*r,q.z+C*r,C*e,-S*e]}
 long(q){return q.parts?.length?q.parts.reduce((s,p)=>s+this.long({...q,...p,parts:null}),0):q.half!==undefined?2*(q.R-q.r+q.half):(q.b-q.a)*q.R+(q.b-q.a>6.2?0:2*(q.R-q.r))}
 damp(x,z){return!!this.f[1]&&(this.w.place.depth(x,z)||0)>.03}
 // every moment, after the show has taken up the numbers. q: what mark() was told last
 step(raw,fx,q){const was=this.q;if(raw<=0||this.w.own?.pool)return;
  if(!q){this.age+=raw;this.f[0]=this.age;if(was?.spot&&was.p>.98&&was.out===undefined)this.lands(fx,was);this.q=null;return}
  if(q.out!==undefined&&was&&was.out===undefined)this.lands(fx,was);if(!was||was.R!==q.R||(was.half===undefined)!==(q.half===undefined)||q.p<was.p-.3){this.age=0;this.due=0}this.age+=raw;this.f[0]=this.age;this.f[3]=q.ring||0;this.f[7]=q.out||0;this.wets(q);this.q=q;const P=q.parts||[],n=this.f[2]=Math.min(4,P.length);for(let i=0;i<n;i++)this.f.set([P[i].a,P[i].b,P[i].r,P[i].R],8+i*4);
  /* as it opens the loose ground jumps along the whole of it; after that a crumb here and there, more as the blow comes near */const open=this.age<.16,L=q.out!==undefined?0:this.long(q)+(q.ring||0)*2.5;this.due+=L*raw*(open?17:.7+2.6*q.p);
  for(;this.due>=1;this.due--){const e=this.rim(q.ring&&R()*(q.R+q.ring)>q.R?{...q,R:q.ring}:q);if(!e)continue;const [x,z,X,Z]=e,y=fx.y(x,z);if(y===null||Math.abs(y-q.y)>1.2)continue;const v=.3+R()*.9;if(this.damp(x,z)){fx.g.puff(x,y+this.w.place.depth(x,z)+.03,z,X*v*.6,.5+R()*.7,Z*v*.6,.22+R()*.2,.05+R()*.06,.22);continue}
   if(open&&R()<.55)fx.g.puff(x+X*.05,y+.05,z+Z*.05,X*v+pn()*.2,.35+R()*.5,Z*v+pn()*.2,.35+R()*.3,.09+R()*.10,.26,.3);else fx.g.bit(x,y+.02,z,X*v+pn()*.3,.7+R()*(open?1.5:.6+1.2*q.p),Z*v+pn()*.3,.28+R()*.3,.005+R()*.008,2,1)}}
 // it has come down: the rim bursts outward, low and heavy
 lands(fx,q){for(let i=0;i<150;i++){const a=R()*TAU,s=Math.sin(a),c=Math.cos(a),r=q.R*(.75+R()*.3),x=q.x+s*r,z=q.z+c*r,y=fx.y(x,z);if(y===null||Math.abs(y-q.y)>1.2)continue;const v=1.6+R()*3.4;if(this.damp(x,z)){if(i%2)fx.g.puff(x,y+this.w.place.depth(x,z)+.05,z,s*v*.6,1.6+R()*2.6,c*v*.6,.4+R()*.35,.06+R()*.11,.34);continue}
   if(i%5)fx.g.bit(x,y+.03,z,s*v,1.4+R()*3.4,c*v,.4+R()*.5,.008+R()*.016,2,1);else fx.g.puff(x,y+.06,z,s*v*.8,.4+R()*.7,c*v*.8,.5+R()*.3,.16+R()*.14,.34,.3);/* grit is drawn as light and cannot be seen on bright sand: clods, dark against it */fx.g.puff(x,y+.05,z,s*v*(.5+R()),1.2+R()*2.4,c*v*(.5+R()),.4+R()*.35,.07+R()*.10,1.15,1)}}
}
