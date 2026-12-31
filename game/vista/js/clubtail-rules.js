// THE CLUB-TAIL (id: clubtail), its rules: design/shore/DINOSAURS.md, section 7. Eight metres of horn that does not hunt: it warns, and punishes whoever strikes the wrong end. The words of the table are explained in great-rules.js; numbers are the design's, for a body of LENGTH metres.
import {Great,cl,inside} from './great-rules.js';
export const LENGTH=8;
export const CLUBTAIL={hp:1800,half:.4,r:1.3,walk:1.6,near:4.2,turn:{left:1.1,right:1.1},cool:[1.6,1.1],greed:99/* it bears it */,
 armour:{front:{until:1.00/* radians */,takes:.35},side:{until:2.10,takes:.70},back:{takes:1.20},belly:1.50,club:1,hunker:.20},
 sag:{blows:15,pause:2.5,sec:1.0},back:4/* blows from behind, and it goes round once */,beside:1/* s close at its side */,hunker:{every:14,blows:3},
 alarm:{sec:1.6,at:[.55,1.25]/* the club on the sand */,pause:1.8,bend:1.0/* radians its tail reaches round */,beside:.6/* so far beside him it comes down */},
 zones:{body:{ahead:0,side:0,r:1.3,h:2.6},head:{ahead:2.9,side:0,r:.6,h:1.4},haunch:{ahead:-1.4,side:0,r:1.1,h:2.4},club:{r:.6,h:1.4}},
 bumps:[{ahead:0,side:0,r:1.15},{ahead:-1.4,side:0,r:.95},{ahead:1.6,side:0,r:.95},{ahead:2.9,side:0,r:.5}],
 moves:{
  sweep:{from:1.8,wind:1.00,lock:.38,out:.36,rest:1.10,shape:'sector',at:Math.PI,hub:{ahead:-1.76}/* its tail swings round its own root, not round its middle: r, R and half count from there. Measured on the body, tools/vista/roam/reach.mjs */,r:0,R:3.45,half:2.00,early:.3/* radians more on the side where the club begins */,sweep:1,wide:.32,dmg:26,push:1.6,again:.85},
  hammer:{from:3.5,to:6,off:1.0,reach:5.95,bent:{from:.7,reach:4.2}/* no farther may it be aimed, and beyond `from` radians to the side less and less: so far the club comes down within .2 m of its mark (reach.mjs) */,wind:1.15,lock:.42,out:.12,rest:1.60,free:.5/* the last of the rest: it pulls the club out */,shape:'spot',r:1.1,ring:{R:3.0,v:8,dmg:10,push:.6},dmg:34,push:1.4},
  circle:{to:6.6,wind:1.30,lock:.45,out:.60,rest:1.50,shape:'sector',at:Math.PI,r:2.6,R:5.27/* the tip of its club (reach.mjs) */,half:Math.PI,sweep:1,wide:.34,coil:{until:.2,by:1.3,short:2.2}/* wound up beside its flank it begins so far round and so much shorter, and is stretched out after that part of the blow */,dmg:30,push:1.8},
  shove:{from:2.6,to:6,off:.5,wind:1.00,lock:.40,out:.52,rest:1.00,shape:'lane',len:7,nose:3.36,half:1.3,dazed:1.8,dmg:22,push:1.8},
  drop:{to:2.8,wind:.95,lock:.35,out:.18,rest:2.00,rises:.5/* the last of the rest */,shape:'sector',at:Math.PI/2,sided:true,r:.8,R:3.0,half:.80,dmg:24,push:1.0},
  hunker:{to:7,wind:.60,lock:0,out:2.50,rest:0,shape:'none',dmg:0,push:0,stays:true,leaves:.5/* it gets up again, if nobody is there to be struck */}}};
export class Clubtail extends Great{
 constructor(H,size=1,home){super(H,CLUBTAIL,size,home)}
 clear(){super.clear();this.behind=0;this.near=0;this.shut=99;this.into=0;this.spin=false;this.round=this.beaten=0;this.beat=-1;this.bend=0}
 // how much a blow counts by where he stands. One count, never two
 takes(s){const A=this.W.armour,o=Math.abs(s.off);return this.lying?A.belly:this.hidden?A.hunker:o<A.front.until?A.front.takes:o<A.side.until?A.side.takes:A.back.takes}
 get lying(){const f=this.f;return f.state==='rest'&&f.move==='drop'&&f.st<this.len-this.W.moves.drop.rises}
 get hidden(){const f=this.f;return f.state==='strike'&&f.move==='hunker'}
 // the club in the sand, while it is stuck there: {x,z}
 get stuck(){const f=this.f;return f.state==='rest'&&f.move==='hammer'&&this.club&&f.st<this.len-this.W.moves.hammer.free?this.club:null}
 zones_(s){const Z=this.W.zones,takes=this.takes(s),L=['body','head','haunch'].map(id=>({...Z[id],id,takes})),c=this.stuck;if(c)L.push({...Z.club,id:'club',x:c.x,z:c.z,takes:this.W.armour.club,open:true});return L}
 struck(s){const f=this.f,S=this.W.sag;if(this.hidden){if(++this.into>=this.W.hunker.blows){this.spin=true;f.st=Math.max(f.st,this.out)}return}if(Math.abs(s.off)<this.W.armour.side.until)return;this.behind++;this.blows++;this.pause=S.pause;if(this.blows>=S.blows&&['hunt','wind','rest'].includes(f.state)){this.H.tell('sags');this.falls('sag',S.sec)}}
 senses(dt,h,s){const A=this.W.armour,o=Math.abs(s.off);this.shut+=dt;this.near=!h.out&&o>A.front.until&&o<A.side.until&&s.d<this.W.moves.drop.to?this.near+dt:Math.max(0,this.near-dt*2);if(!this.cracked&&this.low){this.cracked=true;this.H.tell('half')}}
 reset(){this.cracked=false;super.reset()}
 decide(h,s){if(this.f.cool>0)return;const M=this.W.moves,W=this.W,L=[],add=n=>L.push(n);
  if(this.behind>=W.back&&s.d<M.circle.to)return this.begin('circle');
  if(this.low&&this.shut>=W.hunker.every&&s.d<M.hunker.to)return this.begin('hunker');
  if(this.near>=W.beside)return this.begin('drop',{side:s.off>=0?1:-1});
  if(Math.abs(s.off)<M.shove.off&&s.d>M.shove.from&&s.d<=M.shove.to)add('shove');if(Math.abs(s.back)<M.hammer.off&&s.d>=M.hammer.from&&s.d<=M.hammer.to)add('hammer');if(this.sweeps(h)&&s.d>M.sweep.from&&!(this.near>0/* it is about to drop on him */))add('sweep');
  if(L.length)this.begin(L[this.H.rnd()*L.length|0])}
 began(n){if(n==='circle')this.behind=0;if(n==='hunker'){this.shut=0;this.into=0}if(n==='drop')this.near=0;if(n==='hammer')this.spot=null}
 // the club comes down where he stood, as far round as its tail goes
 aims(A,h,s){if(this.f.move!=='hammer')return;const f=this.f,most=A.off+.2,b=cl(s.back,-most,most),far=A.reach-(A.reach-A.bent.reach)*cl((Math.abs(b)-A.bent.from)/(most-A.bent.from)),a=f.face+Math.PI+b,d=cl(s.d,A.from-.8*this.size,far);this.spot=[f.x+Math.sin(a)*d,f.z+Math.cos(a)*d]}
 // the sweep and its mark lie round the root of the tail
 shape(A,h,s,l){const q=super.shape(A,h,s,l);if(q&&A.hub)[q.x,q.z]=this.at(A.hub);if(q&&A.early){if(this.side>0)q.b+=A.early;else q.a-=A.early}return q}
 // does he stand where a sweep would meet him
 sweeps(h){const A=this.W.moves.sweep;return inside(this.shape({...A,early:0},h),h.x,h.z)}
 // where its club is in a sweep as its body counts: radians from straight behind its middle, + to its right
 get swung(){const A=this.W.moves.sweep,L=this.hit.lead,r=A.R-.55*this.size;return Math.atan2(Math.sin(L)*r,-A.hub.ahead+Math.cos(L)*r)}
 // it goes round with its tail: from where the club lies coiled, and back to straight behind
 leads(A,k){return this.f.move==='circle'?turnTo(this.side*(Math.PI*2*(-k)+A.coil.by*this.coiled(A,k)**1.5)):super.leads(A,k)}
 coiled(A,k){return Math.max(0,1-k/A.coil.until)}
 blow(dt,h,s){super.blow(dt,h,s);if(this.f.move==='circle')this.f.face=this.from.face-this.side*Math.PI*2*Math.min(1,this.f.st/this.A.out)}
 now(){const q=super.now(),A=this.A;if(!q||this.f.move!=='circle')return q;const k=cl(this.f.st/A.out),on=Math.min(A.wide,Math.PI*2*(1-k)+.1)/* and it stops where it stops */;return{...q,face:q.face+q.lead,a:-(this.side>0?on:A.wide),b:this.side>0?A.wide:on,R:q.R-A.coil.short*this.size*this.coiled(A,k)**2}}
 follows(h,s){const n=this.f.move;if(n==='circle')this.f.face=this.from.face;if(n==='hammer')this.club={x:this.hit.x,z:this.hit.z};if(n==='sweep'&&this.low&&!this.twice){this.twice=true;return{n:'sweep',wind:this.W.moves.sweep.again,side:-this.side}}this.twice=false;if(n==='hunker'){if(this.spin||s.d<this.W.moves.circle.to&&!h.out){this.spin=false;return{n:'circle'}}this.extra=this.A.leaves}return null}
 over(m){this.twice=false;super.over(m)}
 falls(...a){this.twice=false;this.spin=false;return super.falls(...a)}
 finds(){return false}
 // it only warns. It turns its tail to him; as soon as the tail can be bent toward him the club comes down on the sand twice, and again every now and then as long as he stays: without a pause if he is near. on: false when he has gone
 warns(on,at,dt=0,near=false){const f=this.f,A=this.W.alarm;if(f.dead)return;this.look=at;if(on&&f.state==='sleep'){this.round=0;this.beaten=0;this.beat=-1;this.go('warn')}else if(!on&&f.state==='warn')this.go('sleep');if(f.state!=='warn'||!at)return;const back=this.see({x:at[0],z:at[1]}).back;/* beside him, not on him: it only warns */if(this.beat<0)this.by=back>=0?1:-1;this.bend=cl(back-this.by*A.beside,-A.bend,A.bend);if(this.beat<0){if(Math.abs(back)<=A.bend+.05){this.beat=0;this.round++;this.H.tell('warns',{round:this.round})}return}
  const was=this.beat;this.beat+=dt;for(const t of A.at)if(was<t&&this.beat>=t){this.beaten++;this.H.tell('beats',{bend:this.bend})}if(this.beat>=A.sec+(near?0:A.pause))this.beat=-1}
 // has he been told? Before that nobody is attacked for standing too near
 get warned(){return this.beaten>=2}
}
const turnTo=a=>Math.atan2(Math.sin(a),Math.cos(a));
