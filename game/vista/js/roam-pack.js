// A PACK: how several of one kind live in their part of a place, find the hero, hunt him together and give up again. Rules and numbers only: no three.js, no page (tools/vista/roam/bots.mjs runs it in Node). One of them, his body, his bite and his wounds are roam-beast.js; who fills a place is roam.js.
//   new Pack({id,area:{x,z,r},kind,W,beasts})   W: the world as they know it (roam.js: world)      step(dt)   every moment      struck(b)   one of them was hurt
//   mode   calm: they wander, feed, rest, one or two on watch      hunt      home: they have let him go and walk back      gone: none is left
// What is always so:
//   noticed   he is seen, by one of them, inside of that one's eyes and with nothing between; or heard from close by. It takes a moment, longer the farther off he is. That one calls, and the others take it up one after the other
//   turns     never more than `turns` strike at once. Those of one wave REACH him within .30 s, so that one roll answers all of them; between two waves at least `apart` seconds, never under .80, in the whole place. So every blow can be read. Who has struck falls back into the ring and another comes in
//   woken     as long as one pack hunts him the others do not come by sight: only if he walks into them, or strikes one
//   spread    who does not strike keeps the ring round him, each his own side of it, and one side stays open: the way he is going. They never close it
//   ledge     if none of them can come to his height for `level` seconds they let him go as well, and do not mind him up there
//   leash     so far beyond their own ground they follow him, no farther; after `patience` seconds out there they turn round
//   whole     nobody gets a wound back as long as the hero is about. At home again, and he gone, they are whole
import {landsAt,window_} from './roam-attack.js';import {len as hyp} from './len.js';
const TAU=Math.PI*2,cl=(x,a=0,b=1)=>Math.max(a,Math.min(b,x)),turn=(a,b)=>Math.atan2(Math.sin(a-b),Math.cos(a-b));
export const PACK={size:[4,8],
 late:null,                 // {many,below}: so many more keep out of sight, and come running when only that part of the others is left (.5: half)
 watch:[1,2],                // so many of them stand guard: one, and two of six and more
 roams:[8,17],               // seconds they stay in one spot of their ground before all of them move on
 call:[11,.35],              // the call goes through them at so many metres a second, and each needs up to so long to look up
 leash:15,patience:2.2,
 turns:2,                    // blows at once: a number, or how many for so many alive (n=>n>4?3:2), or {air:1,foot:1} for those who fly
 together:.2,apart:[1.1,1.6],// a wave reaches him within so many seconds (at most .3; 0: each blow by itself), and the next one so long after it (at least .8)
 sides:.9,                   // those of one wave stand at least so far from each other round him, radians
 does:['feed','rest'],       // what they pass the time with, besides the watch: words of `moves`
 hold:null,circle:null,      // {many,at:[from,to]} the next ones, close to him; {at:[from,to]} all the others run round farther out. Without them all share `ring`
 flinch:null,                // {within,sec,back}: one dies, and those near it start back a step
 from:'ground',              // what the leash is measured from: its ground, or 'water': the waterline (roam-places.js: water)
 level:5,                    // seconds he may stand where none of them comes up to him, before they have enough of it
 ring:[3.0,4.4],open:1.5,    // where they circle, metres from him; the side they leave free, radians
 seat:1.7};                  // how loosely they lie together, times the room one of them needs
export class Pack{
 constructor({id,area,kind,W,beasts}){this.id=id;this.area={...area};this.kind=kind;this.W=W;this.N={...PACK,...kind.pack};this.all=beasts;this.mode='calm';this.t=0;this.first=beasts.filter(b=>!b.absent).length;this.wave=[];this.nextUp=2;this.lost=0;this.think=W.rnd()*.2;this.at=[area.x,area.z];this.stay=this.between(this.N.roams)*W.rnd();this.quiet=99;for(const b of beasts)b.pack=this;this.settle();
  /* they are there already when he comes: each on his seat, looking his own way */for(const b of beasts){b.seat??=[area.x,area.z];b.x=b.seat[0];b.z=b.seat[1];b.y=W.y(b.x,b.z)??0;b.face=W.rnd()*TAU;b.pose(b.role)}}
 between([a,b]){return a+(b-a)*this.W.rnd()}
 get live(){return this.all.filter(b=>b.lives&&!b.absent)}
 get late(){return this.all.filter(b=>b.lives&&b.absent)}
 // how far the hero is from their ground (its edge)
 far(){const h=this.W.hero,a=this.area;const l=hyp(h.x-a.x,h.z-a.z)-a.r;/* along the shore the leash holds as well */return this.N.from==='water'&&this.W.water?Math.max(0,l,this.W.water(h.x,h.z)):l}
 note(k,d){this.W.note?.(k,{pack:this.id,...d})}

 step(dt){this.t+=dt;this.quiet+=dt;let n=0,late=0,due=false,L=null;for(const b of this.all){if(b.lives){if(b.absent)late++;else n++}if(b.due)due=true}if(late&&(!n||this.mode==='hunt'&&n<=this.first*(this.N.late?.below??.5))){L=this.live;this.comes();/* one blow ended all who were to be seen: the late ones are here now, and it is they who hunt him */if(!n&&!this.late.length&&(L=this.live).length){n=L.length;this.found(L[0],'late')}}if(!n){if(late&&this.late.length)return;if(this.mode!=='gone'){this.mode='gone';this.note('cleared');this.W.say?.('cleared',null,{pack:this.id})}return}if(due)this.begins();if((this.think-=dt)>0)return;const d=this.every?this.every-this.think:.1;this.think=this.every=this.mode==='calm'?this.far()>40?.5:.2:.1;this.gone=0;L??=this.live;
  if(this.mode==='calm')this.calm(d,L);else if(this.mode==='home')this.home(d,L);else this.hunt(d,L)}

 /* ---- among themselves ---- */
 // the rest of them, out of where nobody looks: from the edge of their ground farthest from him
 comes(){const {W,area:a}=this,h=W.hero,L=this.late,to=Math.atan2(a.x-h.x,a.z-h.z),hid=q=>!W.seen?.(q[0],(W.y(...q)??0)+this.kind.h/2,q[1],-.15);if(!W.seen||this.t>=(this.asks||0)){this.asks=this.t+.5;this.waits??=this.t}else return;
  /* nobody is to come into being before his eyes: where the place says, if that is out of the picture, else the nearest ground that is, rather behind their own. If there is none they wait, but not for ever */const out=[];if(a.late)for(let i=0;i<L.length;i++)out.push(this.place(a.late[0]+(i%2)*1.1,a.late[1]+(i>>1)*1.1));if(!a.late||W.seen&&!out.every(hid)){out.length=0;for(let r=a.r+4;r<a.r+26&&out.length<L.length;r+=1.2)for(let k=0;k<13&&out.length<L.length;k++){const w=to+(k%2?1:-1)*(k+1>>1)*.35,x=a.x+Math.sin(w)*r,z=a.z+Math.cos(w)*r;if(W.on(x,z,.45)&&hid([x,z])&&(W.line(x,z,a.x,a.z)||W.path(x,z,a.x,a.z))&&out.every(q=>hyp(q[0]-x,q[1]-z)>this.kind.apart))out.push([x,z])}if(out.length<L.length&&this.t-this.waits<8)return;for(let i=out.length;i<L.length;i++)out.push(this.place(a.x+Math.sin(to+i*.35)*(a.r+4),a.z+Math.cos(to+i*.35)*(a.r+4)))}
  L.forEach((b,i)=>{const q=out[i];b.absent=false;/* it was hidden until now (roam.js) */if(b.b?.root?.visible===false)b.b.hide(false);b.x=q[0];b.z=q[1];b.y=W.y(...q)??0;b.face=Math.atan2(h.x-b.x,h.z-b.z);b.seat=q;b.role='rest';b.pose('idle');b.cool=1.5;b.alerted(.1+i*.12)});this.note('late',{many:L.length})}
 // a new spot on their ground, and a seat for each round it: the watch outside, the others close together
 settle(){const {W,N,area:a}=this,L=this.live,R=this.kind.apart*N.seat;for(let i=0;i<14;i++){const w=W.rnd()*TAU,r=a.r*.62*Math.sqrt(W.rnd()),x=a.x+Math.sin(w)*r,z=a.z+Math.cos(w)*r;if(W.on(x,z,.6)){this.at=[x,z];break}}
  const n=Math.min(L.length-1,N.watch[L.length>=6?1:0]),order=[...L].sort((p,q)=>(p.kept||0)-(q.kept||0)||W.rnd()-.5);order.forEach((b,i)=>{const on=i<n;b.role=on?'watch':this.pass();if(on)b.kept=(b.kept||0)+1;const w=on?i/n*TAU+W.rnd()*1.2:(i-n)*2.4+W.rnd()*.5,r=on?R*(1.1+.62*Math.sqrt(L.length)):R*.62*Math.sqrt(i-n+.35);/* a seat of its own: by a wall or at the edge two could be sent to the same spot */let q;for(let k=0;k<14;k++){q=this.place(...this.inside(this.at[0]+Math.sin(w+k*.9)*(r+k*.12),this.at[1]+Math.cos(w+k*.9)*(r+k*.12)));if(order.slice(0,i).every(o=>hyp(o.seat[0]-q[0],o.seat[1]-q[1])>this.kind.apart*.8))break}b.seat=q;b.out=w;b.shift=this.between([4,11])})}
 inside(x,z){const a=this.area,l=hyp(x-a.x,z-a.z),k=l>a.r?a.r/l:1;return[a.x+(x-a.x)*k,a.z+(z-a.z)*k]}
 pass(){const D=this.N.does;return D[D.length*this.W.rnd()|0]}
 // good ground as near to there as may be
 place(x,z){const {W}=this;if(W.on(x,z,.45))return[x,z];for(let r=.5;r<4;r+=.5)for(let i=0;i<10;i++){const w=i*.628+r;if(W.on(x+Math.sin(w)*r,z+Math.cos(w)*r,.45))return[x+Math.sin(w)*r,z+Math.cos(w)*r]}return[this.area.x,this.area.z]}
 calm(d,L){const {W}=this;if((this.stay-=d)<0){this.stay=this.between(this.N.roams);this.settle()}
  const k=W.hunted?.(this)?0:1;for(const b of L){if(this.notices(b,d,k))return this.found(b);const e=hyp(b.seat[0]-b.x,b.seat[1]-b.z);if(e>(b.sat?1.1:.35)){b.sat=false;b.order={x:b.seat[0],z:b.seat[1],pace:'walk',stop:.3};continue}b.sat=true;
   /* a few steps now and then, and the other thing for a while */if((b.shift-=d)<0){b.shift=this.between([4,11]);if(b.role==='watch')b.out+=(W.rnd()-.5)*2.4;else{b.role=this.pass();const w=W.rnd()*TAU,q=this.inside(b.seat[0]+Math.sin(w)*.9,b.seat[1]+Math.cos(w)*.9);if(W.on(...q,.45)&&L.every(o=>o===b||hyp(o.seat[0]-q[0],o.seat[1]-q[1])>this.kind.apart)&&hyp(q[0]-this.at[0],q[1]-this.at[1])<this.kind.apart*4){b.seat=q;b.sat=false}}}
   b.order={pose:b.role,look:b.role==='watch'?b.out+.7*Math.sin(this.t*.55+b.out*3):null}}
  /* he is gone, and they are whole again */if(this.quiet>6&&this.far()>this.kind.sight.far)for(const b of L)b.mends()}
 // does this one find him? k: how keen they are just now
 notices(b,d,k){const {W}=this,h=W.hero,s=this.kind.sight,m=k*(b.role==='watch'?1.25:b.role==='rest'?.65:.85);if(b.iced||h.down||h.fresh)return false;/* up there they have given him up */if(this.ledge){if(Math.abs(h.y-b.y)>.9)return false;this.ledge=false}const dx=h.x-b.x,dz=h.z-b.z,l=hyp(dx,dz),near=s.near*(h.fast?1.7:1);let f=0;if(l<near)f=l<near*.6?9:5;else if(l<s.far*m&&Math.abs(turn(Math.atan2(dx,dz),b.face))<s.arc&&W.sees(b,h))f=1/(.12+.95*(l/(s.far*m))**2);b.sure=cl((b.sure||0)+(f?f*d:-.5*d));return b.sure>=1}
 // one of them has him: he calls
 found(b,why='sees'){const {W,N}=this,h=W.hero,was=this.mode;this.mode='hunt';this.lost=this.level=0;this.fell=this.ledge=false;this.quiet=0;this.next=0;this.note('notice',{id:b.id,why,far:+hyp(h.x-b.x,h.z-b.z).toFixed(1),from:was});W.say?.('calls',b,{why});for(const o of this.live){o.sure=0;o.sat=false;o.order=null;const l=o===b?0:hyp(o.x-b.x,o.z-b.z)/N.call[0]+N.call[1]*W.rnd()+.12;o.alerted(l,o===b);o.cool=Math.max(o.cool,l+.5+W.rnd()*.9);o.comes=false}}
 // one of them was hurt, or killed: that needs no eyes
 struck(b){this.quiet=0;if(this.mode==='calm'||this.mode==='home')this.found(b,'struck');if(!(this.level>this.N.level))this.lost=Math.min(this.lost,this.N.patience*.4)}

 /* ---- after him ---- */
 // he is let go
 leaves(L=this.live){this.mode='home';this.wave=[];this.ledge=this.level>this.N.level;for(const b of L)b.due=null;this.note('gives up',{far:+this.far().toFixed(1),left:L.length});this.W.say?.('gives_up',L[0]);this.settle();for(const b of L)b.order={x:b.seat[0],z:b.seat[1],pace:'walk',stop:.4}}
 hunt(d,L){const {W,N}=this,h=W.hero;/* he fell, and is up again somewhere else: nobody hunts him there */if(h.down)this.fell=true;else if(this.fell)return this.leaves(L);this.level=L.every(b=>Math.abs(h.y-b.y)>.9)?(this.level||0)+d:0;const out=h.down||this.far()>N.leash||this.level>N.level;this.quiet=0;this.lost=out?this.lost+d*(h.down?1.5:1):Math.max(0,this.lost-d*2);if(this.lost>=N.patience)return this.leaves(L);
  for(const b of L){b.ang_=Math.atan2(b.x-h.x,b.z-h.z);b.dist_=hyp(b.x-h.x,b.z-h.z)}const F=L.filter(b=>b.free),ang=b=>b.ang_,dist=b=>b.dist_;
  /* the way out that stays his: where he is going, else away from the middle of them */const v=hyp(h.vx,h.vz);let ox=0,oz=0;if(v>1.2){ox=h.vx/v;oz=h.vz/v}else for(const b of L){const l=dist(b)||1;ox-=(b.x-h.x)/l;oz-=(b.z-h.z)/l}const to=Math.atan2(ox,oz);this.way=this.way===undefined?to:this.way+cl(turn(to,this.way),-3*d,3*d);
  /* who comes in: as many as may strike and one more. The nearest who are rested, and rather from a side where none of them is */const turns=this.turns(L),most=N.hold?turns:turns+1,busy=L.filter(b=>!b.free&&b.striking),full=N.hold?busy.filter(b=>b.threat):busy;/* where a wave is wanted, those who are done with their blow keep nobody waiting */this.flies(d,L);const G=F.filter(b=>!b.winged);for(const b of F)if(b.comes&&(b.cool>1.1||b.tired)){b.comes=b.tired=false}let come=F.filter(b=>b.comes);while(come.length+full.length<most){let best=null,k=1e9;for(const b of G){if(b.comes||b.cool>.9)continue;const a=ang(b);let side=Math.PI;for(const o of come)side=Math.min(side,Math.abs(turn(a,ang(o))));for(const o of busy)side=Math.min(side,Math.abs(turn(a,ang(o))));const c=dist(b)-1.6*side+b.cool*2;if(c<k){k=c;best=b}}if(!best)break;best.comes=true;come.push(best)}
  /* those who come in stand off from each other as well */const reach=this.close??=Math.max(.9,...this.live[0].A.filter(A=>!A.air&&!A.turned).slice(0,1).map(A=>(A.from??A.reach)*.86));come.sort((a,b)=>ang(a)-ang(b));for(const [i,b] of come.entries()){let a=ang(b);for(const o of [...come.slice(0,i),...busy]){const e=turn(a,o.side??ang(o));if(Math.abs(e)<.95)a+=(e<0?-1:1)*(.95-Math.abs(e))}b.side=a;const l=dist(b),q=l>reach+1.4?.35:1;b.order={x:h.x+Math.sin(b.side)*reach*q+(l>5?h.vx*.35:0),z:h.z+Math.cos(b.side)*reach*q+(l>5?h.vz*.35:0),pace:'run',stop:.22,look:'hero',hero:true};if(!W.on(b.order.x,b.order.z,.3)){b.order.x=h.x;b.order.z=h.z;b.order.stop=reach}}
  /* the ring: a place for each, in the order in which they stand about him already, so that nobody crosses over */const near=N.hold?[...G].filter(b=>!b.comes).sort((a,b)=>dist(a)-dist(b)).slice(0,Math.max(0,N.hold.many-busy.length+full.length)):[];const rings=(list,at,swing,side)=>{const R=list.map(b=>[b,(turn(ang(b),this.way)+TAU)%TAU]).sort((a,b)=>a[1]-b[1]),span=TAU-N.open;R.forEach(([b],i)=>{const a=this.way+cl(N.open/2+span*(i+.5)/R.length+swing(i),N.open/2,TAU-N.open/2),r=at[0]+(at[1]-at[0])*(i%2),q=this.place(h.x+Math.sin(a)*r,h.z+Math.cos(a)*r);b.order={x:q[0],z:q[1],pace:hyp(q[0]-b.x,q[1]-b.z)>2.6?'run':'walk',stop:.45,look:'hero',side}})};const sway=i=>.22*Math.sin(this.t*.7+i*2);if(N.hold||N.circle){rings(near,N.hold?.at||N.ring,sway,true);/* and round they go, and back: never through the side that is his */rings(G.filter(b=>!b.comes&&!near.includes(b)),N.circle?.at||N.ring,i=>1.1*Math.sin(this.t*.8+(i>>2)),true)}else rings(G.filter(b=>!b.comes),N.ring,sway,false);
  /* none of them goes much farther out than the leash, however quick they are */const a=this.area,m=a.r+N.leash+3,wet=N.from==='water'&&W.water;for(const b of F){const o=b.order;if(o?.x===undefined||b.winged)continue;if(wet){/* they stay by the water: back towards their ground until it is near enough */for(let i=0,k=b.comes||!N.circle?N.leash:N.circle.wet??N.leash;i<12&&W.water(o.x,o.z)>k;i++){o.x+=(a.x-o.x)*.12;o.z+=(a.z-o.z)*.12}}const x=o.x-a.x,z=o.z-a.z,l=hyp(x,z);if(l>m){o.x=a.x+x/l*m;o.z=a.z+z/l*m}}
  this.strike(come)}
 // how many of them may strike at once now
 turns(L,group){const t=this.N.turns;return typeof t==='function'?t(L.length):typeof t==='object'?group?t[group]:t.air+t.foot:t}
 // whose turn it is: a wave is put together, and each begins so that all of them reach him together
 strike(come){const {W,N}=this,h=W.hero,T=W.turns,L=this.live,by=typeof N.turns==='object',group=b=>b.winged?'air':'foot',threat=(g)=>L.filter(b=>(b.threat||b.due)&&(!g||group(b)===g)).length;if(h.down||h.held)return;
  const free=(b)=>!b.due&&b.cool<=0&&!b.iced&&b.free,dist=b=>b.dist_,C=[...come,...L.filter(b=>b.winged)].filter(free).map(b=>[b,b.pick()]).filter(q=>q[1]).sort((a,b)=>b[0].waited-a[0].waited);if(!C.length){this.gather=0;return}
  const room=this.turns(L)-Math.max(threat(),T.busy());if(room<=0)return;const wave=[],single=new Set();for(const [b,A] of C){if(wave.length>=(N.together>0?room:1))break;if(by&&threat(group(b))+wave.filter(q=>group(q[0])===group(b)).length>=this.turns(L,group(b)))continue;if(A.single&&single.has(A))continue;/* who runs through a lane meets him sooner or later than reckoned: alone, then */const long=q=>{const w=window_(q);return w[1]-w[0]>.15};if(wave.length&&(long(A)||long(wave[0][1])))continue;const a=b.ang_;if(wave.some(([o])=>Math.abs(turn(a,o.ang_))<N.sides))continue;single.add(A);wave.push([b,A])}if(!wave.length)return;
  /* another is nearly there: they wait for it a moment */if(N.together>0&&wave.length<room&&come.length>wave.length&&(this.gather=(this.gather||0)+.1)<.5)return;
  const on=wave.map(([b,A])=>landsAt(A,dist(b))),last=Math.max(...on),jit=on.map(()=>Math.min(.3,N.together)*W.rnd()*.9);const at=wave.map(([,A],i)=>window_(A).map(v=>v+last-on[i]+jit[i])),soon=Math.min(...at.map(v=>v[0])),late=Math.max(...at.map(v=>v[1]));if(W.t+last<(T.land??-9)+Math.max(.8,this.pause??0)||T.fits&&!T.fits(soon))return;T.says?.(late);this.gather=0;this.pause=this.between(N.apart);T.land=W.t+last+Math.max(...jit);wave.forEach(([b,A],i)=>{b.due={t:W.t+last-on[i]+jit[i],A};b.waited=0});this.begins()}
 begins(){for(const b of this.all){const q=b.due;if(!q||this.W.t<q.t)continue;b.due=null;if(!b.free||this.mode!=='hunt'||this.W.hero.down||this.W.hero.held)continue;this.note('strikes',{id:b.id,busy:this.live.filter(o=>o.threat).length+1});b.strikes(q.A);b.tired=true}}
 /* ---- those who fly: never more than part of them in the air, and none stays up for long. Up there they go round him, and each in its turn dives ---- */
 flies(d,L){const {W}=this,K=this.kind.fly;if(!K)return;const h=W.hero,up=L.filter(b=>b.winged||b.state==='rise'),most=Math.ceil(L.length*(K.most??.5));this.nextUp-=d;
  if(up.length<most&&this.nextUp<0){let best=null;for(const b of L)if(!b.winged&&!b.lame&&b.free&&!b.due&&(b.grounded??9)>2.5&&(!best||(b.grounded??9)>(best.grounded??9)))best=b;if(best?.takesOff()){best.comes=false;this.nextUp=1.4}}
  /* some have died on the ground: those longest aloft come down */const over=up.length>most?up.filter(b=>b.winged).sort((a,b)=>b.aloft-a.aloft).slice(0,up.length-most):[];
  for(const b of up){if(!b.winged||!b.free)continue;/* its time is over: it dives as soon as it may, or comes down */if((b.aloft>(K.stays??6)||b.lame||over.includes(b))&&!b.due){/* not where nothing would bear it */if(!b.lands()){const q=this.place(b.x,b.z);b.order={x:q[0],z:q[1],pace:'run',stop:.2}}continue}/* round him where the player sees it */const a=Math.atan2(b.x-h.x,b.z-h.z)+.5,y=h.y+K.height+this.kind.h/2;let r=K.ring;while(r>4&&W.seen&&!W.seen(h.x+Math.sin(a)*r,y,h.z+Math.cos(a)*r,.15))r-=.25;b.order={x:h.x+Math.sin(a)*r,z:h.z+Math.cos(a)*r,pace:'run',stop:.2}}}
 // one of them is dead: those beside it start back
 died(b){const f=this.N.flinch;if(f)for(const o of this.live)if(o!==b&&hyp(o.x-b.x,o.z-b.z)<(f.within??2.5))o.flinches(f,b)}

 /* ---- and back ---- */
 home(d,L){const near=this.far()<this.N.leash*.55;for(const b of L){if(b.winged&&hyp(b.seat[0]-b.x,b.seat[1]-b.z)<3)b.lands();if(near&&this.notices(b,d,.8))return this.found(b);const e=hyp(b.seat[0]-b.x,b.seat[1]-b.z);b.order=e>.5?{x:b.seat[0],z:b.seat[1],pace:'walk',stop:.4}:{pose:'idle'}}
  if(L.every(b=>hyp(b.x-this.area.x,b.z-this.area.z)<this.area.r+1.5||hyp(b.x-b.seat[0],b.z-b.seat[1])<1)){this.mode='calm';this.stay=this.between(this.N.roams);this.note('home',{left:L.length})}}
}
