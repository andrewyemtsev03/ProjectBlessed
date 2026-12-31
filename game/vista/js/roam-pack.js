// A PACK: how several of one kind live in their part of a place, find the hero, hunt him together and give up again. Rules and numbers only: no three.js, no page (tools/vista/roam/bots.mjs runs it in Node). One of them, his body, his bite and his wounds are roam-beast.js; who fills a place is roam.js.
//   new Pack({id,area:{x,z,r},kind,W,beasts})   W: the world as they know it (roam.js: world)      step(dt)   every moment      struck(b)   one of them was hurt
//   mode   calm: they wander, feed, rest, one or two on watch      hunt      home: they have let him go and walk back      gone: none is left
// What is always so:
//   noticed   he is seen, by one of them, inside of that one's eyes and with nothing between; or heard from close by. It takes a moment, longer the farther off he is. That one calls, and the others take it up one after the other
//   turns     never more than `turns` strike at once, in the whole place, and never two in the same moment: so every blow can be read. Who has struck falls back into the ring and another comes in
//   spread    who does not strike keeps the ring round him, each his own side of it, and one side stays open: the way he is going. They never close it
//   leash     so far beyond their own ground they follow him, no farther; after `patience` seconds out there they turn round
//   whole     nobody gets a wound back as long as the hero is about. At home again, and he gone, they are whole
const TAU=Math.PI*2,cl=(x,a=0,b=1)=>Math.max(a,Math.min(b,x)),turn=(a,b)=>Math.atan2(Math.sin(a-b),Math.cos(a-b)),hyp=Math.hypot;
export const PACK={size:[4,8],
 watch:[1,2],                // so many of them stand guard: one, and two of six and more
 roams:[8,17],               // seconds they stay in one spot of their ground before all of them move on
 call:[11,.35],              // the call goes through them at so many metres a second, and each needs up to so long to look up
 leash:15,patience:2.2,
 turns:2,gap:[.42,.85],      // blows at once, and seconds between the beginnings of two
 ring:[3.0,4.4],open:1.5,    // where they circle, metres from him; the side they leave free, radians
 seat:1.7};                  // how loosely they lie together, times the room one of them needs
export class Pack{
 constructor({id,area,kind,W,beasts}){this.id=id;this.area={...area};this.kind=kind;this.W=W;this.N={...PACK,...kind.pack};this.all=beasts;this.mode='calm';this.t=0;this.lost=0;this.think=W.rnd()*.2;this.at=[area.x,area.z];this.stay=this.between(this.N.roams)*W.rnd();this.quiet=99;for(const b of beasts)b.pack=this;this.settle();
  /* they are there already when he comes: each on his seat, looking his own way */for(const b of beasts){b.x=b.seat[0];b.z=b.seat[1];b.y=W.y(b.x,b.z)??0;b.face=W.rnd()*TAU;b.pose(b.role)}}
 between([a,b]){return a+(b-a)*this.W.rnd()}
 get live(){return this.all.filter(b=>b.lives)}
 // how far the hero is from their ground (its edge)
 far(){const h=this.W.hero,a=this.area;return hyp(h.x-a.x,h.z-a.z)-a.r}
 note(k,d){this.W.note?.(k,{pack:this.id,...d})}

 step(dt){this.t+=dt;this.quiet+=dt;const L=this.live;if(!L.length){if(this.mode!=='gone'){this.mode='gone';this.note('cleared');this.W.say?.('cleared',null,{pack:this.id})}return}if((this.think-=dt)>0)return;const d=this.every-this.think||.1;this.think=this.every=this.mode==='calm'?this.far()>40?.5:.2:.1;this.gone=0;
  if(this.mode==='calm')this.calm(d,L);else if(this.mode==='home')this.home(d,L);else this.hunt(d,L)}

 /* ---- among themselves ---- */
 // a new spot on their ground, and a seat for each round it: the watch outside, the others close together
 settle(){const {W,N,area:a}=this,L=this.live,R=this.kind.apart*N.seat;for(let i=0;i<14;i++){const w=W.rnd()*TAU,r=a.r*.62*Math.sqrt(W.rnd()),x=a.x+Math.sin(w)*r,z=a.z+Math.cos(w)*r;if(W.on(x,z,.6)){this.at=[x,z];break}}
  const n=Math.min(L.length-1,N.watch[L.length>=6?1:0]),order=[...L].sort((p,q)=>(p.kept||0)-(q.kept||0)||W.rnd()-.5);order.forEach((b,i)=>{const on=i<n;b.role=on?'watch':W.rnd()<.5?'feed':'rest';if(on)b.kept=(b.kept||0)+1;const w=on?i/n*TAU+W.rnd()*1.2:(i-n)*2.4+W.rnd()*.5,r=on?R*(1.1+.62*Math.sqrt(L.length)):R*.62*Math.sqrt(i-n+.35);b.seat=this.place(...this.inside(this.at[0]+Math.sin(w)*r,this.at[1]+Math.cos(w)*r));b.out=w;b.shift=this.between([4,11])})}
 inside(x,z){const a=this.area,l=hyp(x-a.x,z-a.z),k=l>a.r?a.r/l:1;return[a.x+(x-a.x)*k,a.z+(z-a.z)*k]}
 // good ground as near to there as may be
 place(x,z){const {W}=this;if(W.on(x,z,.45))return[x,z];for(let r=.5;r<4;r+=.5)for(let i=0;i<10;i++){const w=i*.628+r;if(W.on(x+Math.sin(w)*r,z+Math.cos(w)*r,.45))return[x+Math.sin(w)*r,z+Math.cos(w)*r]}return[this.area.x,this.area.z]}
 calm(d,L){const {W}=this;if((this.stay-=d)<0){this.stay=this.between(this.N.roams);this.settle()}
  for(const b of L){if(this.notices(b,d,1))return this.found(b);const e=hyp(b.seat[0]-b.x,b.seat[1]-b.z);if(e>(b.sat?1.1:.35)){b.sat=false;b.order={x:b.seat[0],z:b.seat[1],pace:'walk',stop:.3};continue}b.sat=true;
   /* a few steps now and then, and the other thing for a while */if((b.shift-=d)<0){b.shift=this.between([4,11]);if(b.role==='watch')b.out+=(W.rnd()-.5)*2.4;else{b.role=W.rnd()<.55?'feed':'rest';const w=W.rnd()*TAU,q=this.inside(b.seat[0]+Math.sin(w)*.9,b.seat[1]+Math.cos(w)*.9);if(W.on(...q,.45)&&L.every(o=>o===b||hyp(o.seat[0]-q[0],o.seat[1]-q[1])>this.kind.apart)&&hyp(q[0]-this.at[0],q[1]-this.at[1])<this.kind.apart*4){b.seat=q;b.sat=false}}}
   b.order={pose:b.role,look:b.role==='watch'?b.out+.7*Math.sin(this.t*.55+b.out*3):null}}
  /* he is gone, and they are whole again */if(this.quiet>6&&this.far()>this.kind.sight.far)for(const b of L)b.mends()}
 // does this one find him? k: how keen they are just now
 notices(b,d,k){const {W}=this,h=W.hero,s=this.kind.sight,m=k*(b.role==='watch'?1.25:b.role==='rest'?.65:.85);if(b.iced||h.down||h.fresh)return false;const dx=h.x-b.x,dz=h.z-b.z,l=hyp(dx,dz),near=s.near*(h.fast?1.7:1);let f=0;if(l<near)f=l<near*.6?9:5;else if(l<s.far*m&&Math.abs(turn(Math.atan2(dx,dz),b.face))<s.arc&&W.sees(b,h))f=1/(.12+.95*(l/(s.far*m))**2);b.sure=cl((b.sure||0)+(f?f*d:-.5*d));return b.sure>=1}
 // one of them has him: he calls
 found(b,why='sees'){const {W,N}=this,h=W.hero,was=this.mode;this.mode='hunt';this.lost=0;this.quiet=0;this.next=0;this.note('notice',{id:b.id,why,far:+hyp(h.x-b.x,h.z-b.z).toFixed(1),from:was});W.say?.('calls',b,{why});for(const o of this.live){o.sure=0;o.sat=false;o.order=null;const l=o===b?0:hyp(o.x-b.x,o.z-b.z)/N.call[0]+N.call[1]*W.rnd()+.12;o.alerted(l,o===b);o.cool=Math.max(o.cool,l+.5+W.rnd()*.9);o.comes=false}}
 // one of them was hurt, or killed: that needs no eyes
 struck(b){this.quiet=0;if(this.mode==='calm'||this.mode==='home')this.found(b,'struck');this.lost=Math.min(this.lost,this.N.patience*.4)}

 /* ---- after him ---- */
 hunt(d,L){const {W,N}=this,h=W.hero,out=h.down||this.far()>N.leash;this.quiet=0;this.lost=out?this.lost+d*(h.down?1.5:1):Math.max(0,this.lost-d*2);if(this.lost>=N.patience){this.mode='home';this.note('gives up',{far:+this.far().toFixed(1),left:L.length});W.say?.('gives_up',L[0]);this.settle();for(const b of L)b.order={x:b.seat[0],z:b.seat[1],pace:'walk',stop:.4};return}
  const F=L.filter(b=>b.free),ang=b=>Math.atan2(b.x-h.x,b.z-h.z),dist=b=>hyp(b.x-h.x,b.z-h.z);
  /* the way out that stays his: where he is going, else away from the middle of them */const v=hyp(h.vx,h.vz);let ox=0,oz=0;if(v>1.2){ox=h.vx/v;oz=h.vz/v}else for(const b of L){const l=dist(b)||1;ox-=(b.x-h.x)/l;oz-=(b.z-h.z)/l}const to=Math.atan2(ox,oz);this.way=this.way===undefined?to:this.way+cl(turn(to,this.way),-3*d,3*d);
  /* who comes in: as many as may strike and one more. The nearest who are rested, and rather from a side where none of them is */const most=N.turns+1,busy=L.filter(b=>!b.free&&b.striking);for(const b of F)if(b.comes&&(b.cool>1.1||b.tired)){b.comes=b.tired=false}let come=F.filter(b=>b.comes);while(come.length+busy.length<most){let best=null,k=1e9;for(const b of F){if(b.comes||b.cool>.9)continue;const a=ang(b),side=[...come,...busy].reduce((m,o)=>Math.min(m,Math.abs(turn(a,ang(o)))),Math.PI),c=dist(b)-1.6*side+b.cool*2;if(c<k){k=c;best=b}}if(!best)break;best.comes=true;come.push(best)}
  /* those who come in stand off from each other as well */const A=this.kind.attacks[0],reach=(A.from??A.reach)*.86;come.sort((a,b)=>ang(a)-ang(b));for(const [i,b] of come.entries()){let a=ang(b);for(const o of [...come.slice(0,i),...busy]){const e=turn(a,o.side??ang(o));if(Math.abs(e)<.95)a+=(e<0?-1:1)*(.95-Math.abs(e))}b.side=a;const l=dist(b),q=l>reach+1.4?.35:1;b.order={x:h.x+Math.sin(b.side)*reach*q+(l>5?h.vx*.35:0),z:h.z+Math.cos(b.side)*reach*q+(l>5?h.vz*.35:0),pace:'run',stop:.22,look:'hero',hero:true};if(!W.on(b.order.x,b.order.z,.3)){b.order.x=h.x;b.order.z=h.z;b.order.stop=reach}}
  /* the ring: a place for each, in the order in which they stand about him already, so that nobody crosses over */const R=F.filter(b=>!b.comes).map(b=>[b,(turn(ang(b),this.way)+TAU)%TAU]).sort((a,b)=>a[1]-b[1]),span=TAU-N.open;R.forEach(([b],i)=>{const a=this.way+N.open/2+span*(i+.5)/R.length+.22*Math.sin(this.t*.7+i*2),r=N.ring[i%2],q=this.place(h.x+Math.sin(a)*r,h.z+Math.cos(a)*r);b.order={x:q[0],z:q[1],pace:hyp(q[0]-b.x,q[1]-b.z)>2.6?'run':'walk',stop:.45,look:'hero'}});
  /* none of them goes much farther out than the leash, however quick they are */const a=this.area,m=a.r+N.leash+3;for(const b of F){const o=b.order;if(o?.x===undefined)continue;const x=o.x-a.x,z=o.z-a.z,l=hyp(x,z);if(l>m){o.x=a.x+x/l*m;o.z=a.z+z/l*m}}
  this.strike(come)}
 // whose turn it is
 strike(come){const {W,N}=this,h=W.hero,T=W.turns;if(h.down||h.held||T.busy()>=N.turns||W.t<T.next)return;let best=null;for(const b of come){if(b.cool>0||b.iced||!b.free)continue;const A=b.pick();if(!A)continue;if(!best||b.waited>best[0].waited)best=[b,A]}if(!best)return;const [b,A]=best;T.next=W.t+this.between(N.gap);b.waited=0;this.note('strikes',{id:b.id,busy:T.busy()+1});b.strikes(A);b.tired=true}

 /* ---- and back ---- */
 home(d,L){const near=this.far()<this.N.leash*.55;for(const b of L){if(near&&this.notices(b,d,.8))return this.found(b);const e=hyp(b.seat[0]-b.x,b.seat[1]-b.z);b.order=e>.5?{x:b.seat[0],z:b.seat[1],pace:'walk',stop:.4}:{pose:'idle'}}
  if(L.every(b=>hyp(b.x-this.area.x,b.z-this.area.z)<this.area.r+1.5||hyp(b.x-b.seat[0],b.z-b.seat[1])<1)){this.mode='calm';this.stay=this.between(this.N.roams);this.note('home',{left:L.length})}}
}
