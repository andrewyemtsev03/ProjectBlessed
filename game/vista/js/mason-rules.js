// The Mason (id: mason), his rules. A giant of the Watch, alone, who cuts a step longer than all the others on the Sun Terraces. Card: design/world/first-green/creatures.md. The words of the table are explained in great-rules.js. No renderer in here: fight-mason.js puts him into the fight.
//   HE MAKES GUARDIANS, AND HIS FIGHT GOES ON MAKING THEM. Rough blocks stand round his place. Whatever his maul meets of them becomes more of a figure: first shoulders and a head, then the face that the Watch wears as its mask. That is where his chips come from.
//   A FINISHED FACE IS HOLY TO HIM. He bows to it, he takes no more chips from it, and he never sets a first blow on it. But in a blow he does not turn, and his three blows walk straight ahead: who stands before a finished guardian and steps aside in time has him break it himself. Then he goes down on his knees before it: that is the great opening of this fight, and each figure gives it once.
//   WHAT HE ASKS OF THE PLACE: level ground. H.blocks(home) -> [{x,z,yaw,stage}] where his blocks stand (fight-mason.js lays them round his spot, or the place says: place.masonBlocks)
//
// ==== THE OWNER'S NUMBERS: everything that says how hard he is. Times, places and damage are the card's; where a line says `proposal` the card is silent and nobody has played it. Change them here and nowhere else ====
export const MASON={
 hp:1500,
 half:.40,                 // below this share the third blow comes second
 walk:2,                   // metres a second. He never runs
 turn:{left:1.4,right:1.4},// radians a second; in a blow not at all
 wakes:7,wake:2.3,         // metres at which he leaves off and turns round, and how long that takes (proposal: how long)
 cool:[.9,.6],             // seconds between two of his moves, and below `half` (proposal)
 greed:99,                 // a rest is a rest: no number of blows ends it
 back:1.2,                 // what a blow on his back counts
 beside:1.5,               // so long behind or beside him, and he sweeps
 hugs:1.75,                // nearer than that before him counts as beside him: there none of the three blows can come down (proposal)
 bow:1.5,                  // so much longer he is open when a face is finished: he bows his head to it (proposal)
 knees:4.0,                // he has broken a guardian: so long he kneels (proposal)
 grief:1.5,                // what a blow on him counts while he kneels (proposal)
 blocks:{r:.95/* how thick one is */,strikes:2/* so many blows from a rough block to a face (proposal) */,stand:2.05/* he stands so far from it to strike chips */,far:11/* and goes no farther for one (proposal) */,again:3/* seconds between two (proposal) */},
 moves:{
  // wind: the whole tell   lock: how much of its end is fixed   out: the strike   rest: he is open
  one:{from:2,to:5,        wind:1.10,lock:.38,out:.16,rest:.30,shape:'spot',r:.65/* 1.3 m wide */,dmg:26,push:1.3},
  two:{                    wind:.80, lock:.38,out:.16,rest:.30,shape:'spot',r:.65,dmg:26,push:1.3},
  three:{                  wind:1.20,lock:.38,out:.16,rest:1.90,shape:'spot',r:.65,ring:{R:3,v:8/* m/s (proposal) */,dmg:12,push:.6},dmg:34,push:1.8},
  sweep:{to:3.8,           wind:1.00,lock:.36,out:.28,rest:1.10,shape:'sector',at:1.70/* the side the hero is on, and behind him (proposal) */,sided:true,sweep:-1,wide:.5,r:.8,R:3.8,half:1.6,dmg:22,push:1.5},
  chips:{from:8,           wind:1.10,lock:.40,out:.35,rest:1.20,shape:'sector',r:2,R:9,half:.25,dmg:14,push:.8}},
 step:1.3                  // metres from one of the three blows to the next
};
// ================================================================================================================================================
import {Great,cl,turn} from './great-rules.js';
const hyp=Math.hypot,ss=x=>{x=cl(x);return x*x*(3-2*x)};
export const LENGTH=1,REACH=2.25/* metres from his middle to where the stone of his maul comes down */,BLOWS=['one','two','three'];
const BODY={r:.62,near:2.5,zones:{body:{ahead:0,side:0,r:.62,h:2.5}},bumps:[{ahead:0,side:0,r:.48}]};
export class Mason extends Great{
 constructor(H,size=1,home){void size;/* where he walks: to the hero, or to a block */const own=Object.create(H);super(own,{...MASON,...BODY},1,home);own.route=(x,z,X,Z)=>this.goal?H.route(x,z,...this.goal):H.route(x,z,X,Z)}
 // what stays when he gives up: his wounds, and how far each block has come
 reset(){const k=this.keep_;if(!k)this.whole();super.reset();if(k)Object.assign(this.f,k)}
 whole(){this.keep_=null;this.blocks=(this.H.blocks?.(this.home)||[]).map((b,i)=>({i,x:b.x,z:b.z,yaw:b.yaw||0,stage:b.stage||0/* 0 rough 1 hewn 2 a face 3 broken */,n:0}));this.chain=0}
 clear(){super.clear();this.goal=null;this.quarry=null;this.aside=0;this.since=9;this.start=null;this.grieves=null;this.bows=null}
 get kneels(){return this.f.state==='kneel'}
 zones_(s){const q=this.W.zones.body;return[{...q,id:'body',takes:this.kneels?MASON.grief:Math.abs(s.back)<1.05?MASON.back:1}]}

 /* ---- the blocks ---- */
 // the one he would take chips from: unfinished, near, and the hero beyond it
 block(h){let best=null;for(const q of this.blocks){if(q.stage>1)continue;const d=hyp(q.x-this.f.x,q.z-this.f.z),e=hyp(q.x-h.x,q.z-h.z);if(d>MASON.blocks.far||e<2.5)continue;const v=d+Math.max(0,e-7)*1.5;if(!best||v<best.v)best={v,q}}return best?.q||null}
 // where he stands to strike it toward the hero
 stance(q,h){const x=q.x-h.x,z=q.z-h.z,l=hyp(x,z)||1,r=MASON.blocks.stand;return[q.x+x/l*r,q.z+z/l*r]}
 meetsStone(q,X,Z,r){return hyp(q.x-X,q.z-Z)<r+MASON.blocks.r-.15}
 // his maul has met one: it is more of a guardian now, or it was one
 struckStone(q,by){if(q.n===this.chain||q.stage>2)return false;q.n=this.chain;if(q.stage===2){q.stage=3;this.H.tell('breaks',{q,i:q.i,x:q.x,z:q.z,by});return true}q.stage++;this.H.tell('carves',{q,i:q.i,x:q.x,z:q.z,by,done:q.stage===2});if(q.stage===2)this.bows=q;return false}

 /* ---- himself ---- */
 senses(dt,h,s){const f=this.f,S=f.state;this.since+=dt;if(S==='sleep'||S==='home'||S==='wake'||S==='kneel'){this.aside=0;this.goal=null;return}
  /* behind or beside him, or right at his belt */if(!h.out&&s.d<MASON.moves.sweep.to&&(Math.abs(s.off)>.95||s.d<MASON.hugs)){if(S!=='wind'&&S!=='strike'||BLOWS.includes(f.move))this.aside+=dt}else this.aside=Math.max(0,this.aside-dt*2);
  if(S!=='hunt'){return}
  /* too far for the maul, and a block stands there: he goes round it, until it is between them */const M=MASON.moves,C=MASON.blocks;let q=this.quarry;if(q&&(q.stage>1||s.d<M.one.to||h.out))q=null;if(!q&&s.d>=M.chips.from&&this.since>C.again&&!h.out)q=this.block(h);if(q!==this.quarry){this.quarry=q;f.pt=0;this.took=0}
  if(q){this.took+=dt;const g=this.stance(q,h),d=hyp(g[0]-f.x,g[1]-f.z),on=this.H.stands(g[0],g[1],.45);if(!on||this.took>7){this.quarry=null;this.goal=null;this.since=0;this.W.near=BODY.near;return}this.goal=g;/* the last stretch he steps sideways, his eyes on the hero: else he would walk round it for ever */const beside=d<(this.beside_?1.9:1.4);this.beside_=beside;this.W.near=beside?99:0;if(beside&&d>.05){const m=Math.min(d,1.3*dt)/d,was={x:f.x,z:f.z};f.x+=(g[0]-f.x)*m;f.z+=(g[1]-f.z)*m;this.H.keep(f,f.r*.8,was)}}else{this.goal=null;this.W.near=BODY.near}}
 decide(h,s){const f=this.f;if(f.cool>0)return;const M=MASON.moves,off=Math.abs(s.off);
  if(this.aside>=MASON.beside&&s.d<=M.sweep.to){this.begin('sweep',{side:s.off<0?-1:1});if(f.state==='wind')this.aside=0;return}
  if(this.quarry){const q=this.quarry,d=hyp(q.x-f.x,q.z-f.z),a=Math.abs(turn(Math.atan2(q.x-f.x,q.z-f.z),f.face));if(this.goal&&hyp(this.goal[0]-f.x,this.goal[1]-f.z)<=.34&&off<.12&&a<.30&&d<3&&s.d>6){this.begin('chips');if(f.state==='wind'){this.from_=q;this.since=0}}return}
  if(s.d>=M.one.from*.8&&s.d<=M.one.to&&off<.16){/* not the first blow on a finished face: he looks for a way round it */const r=cl(s.d,2,3.4),x=f.x+Math.sin(f.face)*r,z=f.z+Math.cos(f.face)*r;if(this.blocks.some(q=>q.stage===2&&this.meetsStone(q,x,z,M.one.r))){const k=this.way??=this.H.rnd()<.5?-1:1;this.around=(this.around||0)+1;if(this.around<150){this.goal=[h.x+Math.cos(f.face)*k*3.2,h.z-Math.sin(f.face)*k*3.2];this.W.near=0;return}}this.around=0;this.way=undefined;this.begin('one',{r})}}
 began(n,o){const f=this.f;this.goal=null;if(n==='one'||n==='sweep'||n==='chips')this.chain++;this.beside_=false;/* the blows walk straight ahead: one step farther each time, and he goes after them */
  if(BLOWS.includes(n)){if(n==='one')this.line={x:f.x,z:f.z,a:f.face,r:o.r??cl(this.see().d,2,3.4)};else this.line.r+=MASON.step;const L=this.line,s=Math.sin(L.a),c=Math.cos(L.a);this.spot=[L.x+s*L.r,L.z+c*L.r];const m=Math.max(0,L.r-REACH);this.start={x:f.x,z:f.z,X:L.x+s*m,Z:L.z+c*m}}}
 faces(){return null}
 // the spot is where the last one was, and a step: not where the hero is
 step(dt){super.step(dt);const f=this.f,g=this.start;if(g&&f.state==='wind'&&BLOWS.includes(f.move)){const k=ss((f.st-.12*this.T)/(.80*this.T)),x=g.x+(g.X-g.x)*k,z=g.z+(g.Z-g.z)*k,was={x:f.x,z:f.z};f.x=x;f.z=z;this.H.keep(f,f.r*.8,was)}}
 ends(h){const A=this.A,f=this.f,n=f.move;if(A.shape==='spot'){const [x,z]=this.spot;let broke=null;for(const q of this.blocks)if(q.stage<3&&this.meetsStone(q,x,z,A.r)&&this.struckStone(q,n))broke=q;if(broke){/* it is no more sand than stone: what flies there hurts as ever, but he does nothing after it */this.H.tell('land',{x,z,r:A.r,move:n});this.meets(h,this.hit);return this.mourns(broke)}}
  else if(n==='sweep'){const s=this.side;let broke=null;for(const q of this.blocks){if(q.stage!==2)continue;const d=hyp(q.x-f.x,q.z-f.z),o=turn(Math.atan2(q.x-f.x,q.z-f.z),f.face+A.at*s);if(d<REACH+.25+MASON.blocks.r&&Math.abs(o)<A.half&&this.struckStone(q,n))broke=q}if(broke)return this.mourns(broke)}
  else if(n==='chips'&&this.from_){this.struckStone(this.from_,n);this.from_=null}
  super.ends(h);if(this.bows&&f.state==='rest'&&n==='chips'){this.len+=MASON.bow;this.bowed=this.bows}this.bows=null}
 mourns(q){this.grieves=q;this.rings=[];this.falls('kneel',MASON.knees)}
 follows(){const n=this.f.move,next=n==='one'?this.low?'three':'two':n==='two'?'three':null;if(!next)return null;/* what he rests between two of them is part of the next one's tell: the ground shows it from the first moment on */return{n:next,wind:MASON.moves[n].rest+MASON.moves[next].wind}}
 over(m){this.start=null;super.over(m)}
}
