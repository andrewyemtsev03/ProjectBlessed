// THE SUN CATS of a roaming place: a pride of six to ten light hunters. They lie in the short grass and on the warm stone; when he comes near they get up, all of them, and run at him from where they lie. Each has one thing it does: it crouches, and springs. The fight is him cutting through them. How a pack finds him is roam-pack.js, what becomes of one of them roam-beast.js, the animal itself suncats.js, its voice suncats-snd.js.
//   NOTHING MARKS THE GROUND: the crouch is the warning. No circling, no breath to be waited for, no going home wounded
//   WHERE THEY LIE: `perches` beside the anchor of the pack, [[x,z,h],..]: one cat to each, h metres over the ground (a flat stone; 0: in the grass). Who has none finds a place in the anchor's radius. `size`: how many
//   THE BIG ONE (js/suncat.js, suncat-rules.js, fight-suncat.js, roam-suncat.js, ?enemy=suncat) is another animal with rules of its own, and stays as it was
//
// ==== THE OWNER'S NUMBERS: everything that says how hard they are. ALL OF THEM ARE PROPOSALS, nobody has played them. Change them here and nowhere else ====
export const NUMBERS={
 pack:[6,10],       // so many of them, where the spot does not say
 health:45,         // two light strokes of the longsword, one good one. The hero has 100
 size:1,            // 1: 1.9 metres from nose to rump, .95 at the shoulder
 varies:.08,        // one is so much larger or smaller than another
 coughs:40,         // metres at which one of them lifts its head and coughs, once: the first he knows of them. It coughs again only after he has been half as far away again
 wakes:10,          // metres at which they have him, lying; from `hears` on also behind a wall
 hears:6,
 rises:.28,         // seconds it takes one to get on its feet
 spreads:45,        // metres a second the alarm goes through the pride: all at once, as good as
 walk:1.6,run:7.2,  // metres a second. He runs 4.6, sprints 7.5
 turns:9,           // radians a second
 leash:34,patience:4, // so far beyond their ground they follow him, and so many seconds out there before they let him go
 spring:{from:3.0,damage:5,push:.15,warns:.42,locks:.12,goes:.26,lands:.20,rests:.34,reach:1.30,arc:.75,high:.18,graze:.45}, // warns: the crouch; it turns with him until the last `locks` of it. graze: a bite does not stop the stroke he is in the middle of, and for so many seconds no other bite counts
 again:[.25,.7]};   // seconds before the same one springs again
// ================================================================================================================================================
import {Herd} from './roam-hog.js';import {Sound} from './suncats-snd.js';import {createCat} from './suncats.js';
const N=NUMBERS,A=N.spring,R=Math.random,cl=(x,a=0,b=1)=>Math.max(a,Math.min(b,x)),hyp=Math.hypot,HOP=.42;
export const SUNCATS={id:'suncats',name:'Sun cat',r:.40,h:.85,hp:N.health,light:true/* dead by the table of the light ones: it flies five metres, not eighteen (hit-force.js) */,open:true,apart:.85,varies:N.varies,back:.7,bowls:14,lies:7,sinks:1.8,down:.5,rises:.4,alert:N.rises,steps:1e9/* its feet tell for themselves */,
 pace:{walk:N.walk,run:N.run,turn:N.turns,quick:26},sight:{far:N.wakes/.65/* lying they see only so much of it: Pack.notices */,arc:2.6,near:N.hears},
 /* ALL OF THEM AT ONCE, as far as the shared rules let them: every one comes in, every one may strike; a wave at least .8 s after the last is the one clock of the place (roam-attack.js: Turns) */
 pack:{size:N.pack,watch:[0,0],turns:n=>n,together:.25,apart:[.8,.8],sides:0,ring:[1.3,2.0],open:0,call:[N.spreads,.12],leash:N.leash,patience:N.patience,roams:[1e6,1e6],does:['rest','rest','rest','looks']},
 moves:{idle:'idle',walk:'walk',run:'run',rest:'rest',looks:'looks',alert:'alert',hurt:'hurt',fly:'fly',down:'down',up:'up',die:'die'},
 attacks:[{name:'spring',times:[A.warns,A.locks,A.goes,A.rests],at:A.lands,from:A.from,inner:0,reach:A.reach,arc:A.arc,step:1,high:A.high,dmg:A.damage,push:A.push,graze:A.graze,cool:N.again}]};
export class Pride extends Herd{
 /* half of what the sunlit ground throws back at whoever moves: with all of it their pale undersides outshone their backs (gpu/court.js: known) */enter(w,prime){const o=w.own;if(!o?.known)return super.enter(w,prime);for(const r of this.L){w.join(r.b);o.known(r.root,.45)}this.w=w;if(!o.soil)try{o.soil=true}catch{}for(const r of this.L)prime(w,r.root)}
 begin(F,host){super.begin(F,host);for(const c of this.L){c.cam=F.rig?.cam||null;c.ground=(x,z)=>F.arena.y(x,z);c.on((n,d)=>{const q=c.q;if(!q||hyp(d.x-F.pos.x,d.z-F.pos.z)>20)return;q.voice?.hear('steps',{id:q.id,...d});this.w?.trail?.press(d.x,d.z,.06,d.run?.5:.35)})}return this}
 body(i){const c=this.L[i];c.whole();c.hide(false);return c}
 // it belongs to this one now, and lies where the place has a bed for it
 meets(q){const b=q.b,P=q.pack;b.q=q;P.close=1.15;const i=P.all.indexOf(q),s=P.area.perches?.[i];if(s&&P.mode==='calm'){b.bed={x:s[0],z:s[1],h:s[2]||0};q.seat=[s[0],s[1]];q.x=s[0];q.z=s[1];q.sat=true}q.shift=1e6;b.jump=true}
 // lying on a stone it is where nobody can walk: as long as it has its bed it is kept there, and leaves it in one leap
 beds(q,dt){const b=q.b,B=b.bed,W=q.W;if(!B)return;if(!q.lives){b.bed=b.hop=b.pin=null;return}if(q.iced)return;
  if(!b.hop){if(q.pack.mode!=='calm'&&q.free&&dt>0){if(!(B.h>.2)){b.bed=b.pin=null;return}const h=W.hero,a=Math.atan2(h.x-B.x,h.z-B.z);let to=null;for(let r=1.6;r<6&&!to;r+=.3)for(const e of[0,.35,-.35,.7,-.7,1.1,-1.1]){const x=B.x+Math.sin(a+e)*r,z=B.z+Math.cos(a+e)*r;if(W.y(x,z)!==null&&W.on(x,z,.45)&&W.near(q).every(o=>hyp(o.x-x,o.z-z)>.6)){to=[x,z];break}}b.hop={t:0,to:to||q.pack.place(B.x,B.z)};q.voice?.hear('hops',{id:q.id,x:q.x,z:q.z})}
   q.x=B.x;q.z=B.z;q.y=W.y(B.x,B.z)??B.y??(B.y=this.level(q,B));q.high=B.h}
  if(b.hop){const o=b.hop,k=o.t=Math.min(1,o.t+dt/HOP);q.x=B.x+(o.to[0]-B.x)*k;q.z=B.z+(o.to[1]-B.z)*k;const y=W.y(...o.to)??q.y;q.y=y;q.high=Math.max(0,B.h*(1-k*k)+.9*k*(1-k));q.face=Math.atan2(o.to[0]-B.x,o.to[1]-B.z);if(k>=1){b.bed=b.hop=b.pin=null;q.high=0;q.speed=N.run*.8;return}}
  b.pin={x:q.x,y:q.y,z:q.z,high:q.high,face:b.hop?q.face:undefined}}
 level(q,B){const p=q.pack.place(B.x,B.z);return q.W.y(...p)??0}
 // how far this spring has to carry it: to his side, not through him
 aims(q){const h=q.W.hero;if(q.state!=='strike'||!q.now?.times||q.t>=q.now.wind-q.now.lock&&q.b.set===q.now)return;if(q.b.set!==q.now)q.b.set=q.now={...q.now};q.now.step=cl((hyp(h.x-q.x,h.z-q.z)-.95)*q.now.strike/q.now.at,.15,2.9)}
 told(n,q,e,v){if(n==='steps'||n==='alert'||n==='swipes')return;
  if(n==='struck'&&e.b){const P=e.b.push,w=P?.way||e.b.way||[0,1];if(!e.iced&&!q.iced)this.bleeds(e.p||e.b.p,w,e.dies?1:.6);if(!e.dies)q.b.hit(w[0],w[1],cl(.6+(P?.metres||0)*.3,.5,1.3))}
  if(n==='lands'){if(q.b.air)q.b.lands();this.earth(q.x,q.y,q.z,0,0,cl((e.v||3)/7,.3,.8))}
  (q?.voice||v)?.hear(n,q?{id:q.id,x:q.x,z:q.z,...e}:e)}
 // off its stone, dead, it comes down beside it
 ends(q,b){const B=q.b.bed;super.ends(q,b);if(B?.h>.2&&q.fly){const to=q.pack.place(q.x+q.fly.v[0]*.4,q.z+q.fly.v[2]*.4),t=.45;q.fly.to=to;q.fly.up=Math.max(q.fly.up,B.h);q.fly.v=[(to[0]-q.x)/t,1.6,(to[1]-q.z)/t]}q.b.bed=q.b.hop=q.b.pin=null}
 step(dt,raw,beasts){for(const q of beasts)if(q.b.q!==q)this.meets(q);super.step(dt,raw,beasts);if(!(dt>0))return;this.warns(beasts);for(const q of beasts){const b=q.b;if(q.lives){if(b.bed)this.beds(q,dt);this.aims(q);const on=q.state==='strike'&&q.t>=q.now?.wind;if(on&&!b.sprung){q.voice?.hear('springs',{id:q.id,x:q.x,z:q.z});this.earth(q.x,q.y,q.z,-Math.sin(q.face),-Math.cos(q.face),.25)}b.sprung=on}}}
 // long before they have him: one cough over the open ground
 warns(beasts){for(const P of new Set(beasts.map(q=>q.pack))){if(P.mode!=='calm')continue;const h=P.W.hero,d=hyp(h.x-P.area.x,h.z-P.area.z);if(d>N.coughs*1.5)P.coughed=false;if(P.coughed||d>N.coughs||h.down)continue;const L=P.live,q=L[L.length*R()|0];/* before the page may sound nobody would hear it */if(!q?.voice?.c)continue;P.coughed=true;q.role='looks';q.voice.hear('coughs',{id:q.id,x:q.x,z:q.z});P.note('coughs',{id:q.id,far:+d.toFixed(1)})}}
 show(){}
}
export default {...SUNCATS,
 async load({ctx,n}){const {prime}=await import('./fight-fx.js'),L=await Promise.all(Array.from({length:n},()=>createCat({assets:ctx.assets}))),H=new Pride(L,{...N,toss:null,pairs:null,circles:1.15});
  return{root:L[0].root,size:N.size,Sound,enter:w=>H.enter(w,prime),begin:(F,host)=>H.begin(F,host),body:i=>H.body(i),frame:q=>q.b,step:(dt,raw,b)=>H.step(dt,raw,b),show(){},herd:H}},
 own:{hears:(n,q,e,v)=>q?.b?.q===q&&q.herd?.herd?q.herd.herd.told(n,q,e,v):undefined,dies:(q,b)=>q.herd.herd.ends(q,b)}};
