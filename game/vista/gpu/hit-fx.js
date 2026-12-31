// WHAT IS SEEN WHERE A BLOW LANDS, on everybody, from every weapon that is swung: one place for it. js/weapons-fight.js tells of each (land); here it is said what he who was struck is made of, and the card does the rest (wgsl/hit-*.wgsl):
//   hit-find    the point of his skin that was met, and the light there      hit-spray   blood in ropes and drops, burning scale off iron      hit-bits   splinters: bone, oak, horn, glass, straw
//   hit-dust    what goes up as a breath, and from the ground under a heavy one      hit-mark   the wound itself, on his own surface, for as long as the eye needs
// Nothing of it is seen longer than LIFE seconds. It decides nothing: damage, range and time are the rules'. A gun has its own fire (js/scattergun-fx.js), ice its own shards (frost-bind.js): neither comes here.
import {stage} from '../js/fight-cast.js';import {wet as drowned} from '../js/fire-wet.js';
export const FILES=['hit-at','hit-find','hit-spray','hit-bits','hit-dust','hit-mark'];
export const KINDS={flesh:0,bone:1,oak:2,iron:3,glass:4,horn:5,straw:6};
const LIFE=1.4,MOST=10,N=44,U=globalThis.GPUBufferUsage,cl=(x,a=0,b=1)=>Math.max(a,Math.min(b,x)),R=Math.random;
// what each fight's enemy is made of; m: the target that was struck (its id, and whose it is)
const MADE={dead:()=>'bone',pack:()=>'oak',wheel:()=>'oak',door:()=>'oak',lady:()=>'glass',hand:()=>'glass',crow:()=>'straw',bellwraith:()=>'iron',serpent:()=>'flesh',scorpion:m=>m.id==='tail'?'horn':'flesh',roam:m=>/^dead/.test(m.id)?'bone':/^wheel/.test(m.id)?'oak':m.lone?.kind?.id==='clubtail'&&!m.open?'horn':'flesh'};
export const madeOf=m=>m.made==='straw'||m.straw?'straw':(MADE[stage.who]||MADE.roam)(m);
// the picture it is drawn over: glow() goes on the lit picture, shine() on the finished one
export class Hits{
 constructor(w){const g=this.g=w.g,T='rgba16float',D=(n,o)=>g.draw('hit '+n,['hit-'+n],{targets:[T],blend:'over',...o});this.w=w;this.find=g.kernel('hit find',['hit-find']);this.spray=D('spray');this.bits=D('bits');this.dust=D('dust');this.mark=D('mark');this.f=new Float32Array(MOST*N);this.B=g.storage('hits',MOST*N*4);this.G=g.storage('hits found',MOST*64);this.A=g.buf('hits all',new Float32Array([MOST,0,0,0]),U.UNIFORM);/* each keeps its place as long as it lasts: what the card found out about it lies there */this.L=Array(MOST).fill(null);this.at=0;this.live=false}
 // every blow that is laid on somebody, before and after: who he is has to be asked while he still is
 listen(A){if(this.F)return;this.F=A.F;this.AR=A;const land=A.land;A.land=b=>{const m=A.find(b.target),ice=m&&this.iced(m);land.call(A,b);if(m&&!ice&&!b.strike.gun)this.met(b,m)}}
 iced(m){const M=this.F.him;return!!(M.iced||m.q?.ice||m.q?.iced)}
 clear(){this.L.fill(null);this.last=null}
 // the bone under the place that was struck, or the nearest thing of his that moves as one piece
 seat(m,p){const root=m.q?.b?.root||m.lone?.body?.root||(m.id==='enemy'||m.one?stage.enemy?.root:null),J=m.q?.b?.J;let best=null,far=1.6;const see=o=>{const e=o.matrixWorld.elements,d=Math.hypot(e[12]-p[0],e[13]-p[1],e[14]-p[2]);if(d<far){far=d;best=o}};if(J)J.forEach(o=>o?.matrixWorld&&see(o));else root?.traverse(o=>{if(o.isBone)see(o)});return best||(J?null:root)||null}
 met(b,m){const F=this.F,S=b.strike,whole=m.one??m.lone?.id??m.q?.id??m.id;/* one stroke through several parts of one body is one wound */if(this.last&&this.last[0]===S&&this.last[1]===whole&&this.now-this.last[2]<.3)return;this.last=[S,whole,this.now];
  const p=[b.p[0],b.p[1]??F.pos.y+1,b.p[2]],k=madeOf(m),kill=m.hp<=0,w=cl(b.weight??1,.4,3)*(b.crit?1.25:1),D=S.dir??1,x=Math.sin(F.face),z=Math.cos(F.face),l=Math.hypot(...b.way)||1,way=[b.way[0]/l*.96,.26,b.way[1]/l*.96],/* the way the edge ran over him: across, and a little down */e=[z*D*.93,-.34*(R()<.5?1:-.6),-x*D*.93],el=Math.hypot(...e),y=F.arena.y(p[0],p[2])??m.y??F.pos.y,o=this.seat(m,p);let st={base:[0,-90,0],tip:[0,-90,0]};try{st=this.AR.way(S.two?'r':S.hand||'r')}catch{}
  this.at=(this.at+1)%MOST;this.L[this.at]={t:0,new:true,p,way,w,y:Math.min(y,p[1]-.1),k:KINDS[k],seed:R()*97,kill,base:st.base,tip:st.tip,wetness:drowned(this.w,p[0],p[2])?1:0,e:e.map(v=>v/el),long:cl(.34+.24*w,.3,.95)*(m.r<.45?.8:1),o,m,from:[m.x,m.y,m.z],r:m.r}}
 step(raw){this.now=(this.now||0)+raw;this.L.forEach((h,i)=>{if(h&&!h.new&&(h.t+=raw)>=LIFE)this.L[i]=null})}
 // into the encoder, before the scene is drawn: the numbers of this picture
 move(){const f=this.f;this.live=this.L.some(h=>h);if(!this.live)return;f.fill(0);const P=this.F.pos;this.L.forEach((h,i)=>{if(!h)return;const j=i*N;f.set([...h.p,h.t,...h.way,h.w,h.y,h.k,h.seed,h.kill?1:0,P.x,P.y,P.z,h.t<=0&&h.new?1:0,...h.base,1,...h.tip,h.wetness,...h.e,h.long,h.from[0],h.from[1],h.from[2],h.r],j);if(h.o&&h.o.matrixWorld){/* as it stands in this very picture */h.o.updateWorldMatrix(true,false);h.m0??=h.o.matrixWorld.clone().invert();const M=this.m4??=h.o.matrixWorld.clone(),E=M.multiplyMatrices(h.o.matrixWorld,h.m0).elements;f.set([E[0],E[4],E[8],E[12],E[1],E[5],E[9],E[13],E[2],E[6],E[10],E[14]],j+32)}else{const x=h.m.x-h.from[0],y=h.m.y-h.from[1],z=h.m.z-h.from[2],ok=Math.hypot(x,z)<6;f.set([1,0,0,ok?x:0, 0,1,0,ok?y:0, 0,0,1,ok?z:0],j+32)}});this.g.d.queue.writeBuffer(this.B,0,f)}
 // depth is known: where he was met
 look(e){if(!this.live)return;const P=this.w.pipe;this.find.run(e,{H:this.B,G:this.G,tD:P.gD,g1:P.g1,A:this.A},MOST);for(const h of this.L)if(h)h.new=false}
 glow(p,tD,g0,g1){if(!this.live)return;this.mark.use(p,{H:this.B,G:this.G,tD,g0,g1});p.draw(6,MOST)}
 shine(p,tD){if(!this.live)return;/* only as far as the last one that is there */let n=MOST;while(!this.L[n-1])n--;const B={H:this.B,G:this.G,tD};this.dust.use(p,B);p.draw(6,n*14);this.bits.use(p,B);p.draw(24,n*48);this.spray.use(p,B);p.draw(42,n*96)}
}
