// What he is given shows itself: the iron plate of the thing (item-cards.js) near the top of the window, then it goes into its pocket in the belt (ui-inventory.js). For a chest, a boss, whoever gives him something.
// Loaded by gpu-fight.html after ui-inventory.js. Needs FIGHT, ARMS and SHEET, holds nothing up and takes no key or click away from the fight.
//   LOOT.reveal({kind,id,uid,gunAffixes,at,chest,onFly})   call it when the thing is his already (ARMS.bag.grantWeapon gave back true). true: a card is up. false: it is not, and onFly will not come
//        id           the one that must be there. kind: 'weapon', or 'relic'. uid: which one, else the newest with that id. gunAffixes: only if the thing is not found
//        at           metres [x,y,z], or a function that gives them: the thing hangs there and the card keeps off it. chest: [x,y,z], where that stands: the card keeps off it too
//        onFly        called once, as the card sets off: after about three seconds, at any key, or at once if he strikes, rolls or is hurt
//        walks        true: he has his legs already (roam-chest.js): the keys he walks with do not send it away
//   LOOT.on           a card is up     LOOT.skip(quick)   it goes now
//   LOOT.look(s)      for pictures and tests: stands still at that second (null: runs on)
// The order of it stands in TIMES, in seconds.
import {CSS as CARDS,weaponCard,relicCard,strangeCard,sized,rarityColor} from './item-cards.js';
const TIMES={lands:.2,rim:[.16,.98],rivet:.17,sheen:[.96,1.62],lines:1.06,each:.26,fades:.2,stays:3,after:1.1/* the last line can be read */,flies:.45,away:.18,pulse:.62,belt:.34/* it stays that much longer */};
const HERE=new URL('../assets/ui/',import.meta.url),ui=n=>`url(${new URL(n+'.webp',HERE).href})`,cl=(x,a=0,b=1)=>Math.max(a,Math.min(b,x)),part=(t,a,b)=>cl((t-a)/(b-a)),soft=x=>x*x*(3-2*x);
// a rivet of card/frame.webp (628 x 1019, a pixel of it is .00125 --c): the middle of the one at the upper left, half its width
const RX=.03375,RY=.0313,RR=.0185;
const CSS=CARDS.replaceAll('#itemcard','#lootcard')+`
#lootcard,#lootcard:is(.stack,.band,.wide,.line){flex-direction:column;align-items:center;gap:calc(var(--c)*.012);z-index:9;transform-origin:0 0;transition:none!important}#lootcard:is(.stack,.band,.wide,.line){align-items:stretch;gap:2px}
#lootcard:not(.short){--pic:.42}#lootcard .got{border-image:${ui('belt/plate')} 46 fill/14px;padding:.3em 1.5em .38em;font-size:max(17px,calc(var(--c)*.054));line-height:1;color:#e6d8b6;white-space:nowrap;align-self:center}
#lootcard:not(.stack,.band,.wide,.line) .ic:after{display:none}#lootcard .cut{position:absolute;z-index:-1;inset:calc(var(--c)*.034);overflow:visible}#lootcard .cut path{fill:none}
#lootcard .rivet{position:absolute;z-index:-1;width:calc(var(--c)*${2*RR});height:calc(var(--c)*${2*RR});border-radius:50%;background:radial-gradient(#050403 50%,#120d09 78%,#0000)}#lootcard .rivet i{position:absolute;inset:0;border-radius:50%;background:${ui('card/frame')} calc(var(--c)*${(RR-RX).toFixed(5)}) calc(var(--c)*${(RR-RY).toFixed(5)})/calc(var(--c)*.785) calc(var(--c)*1.27375)}
#lootcard .sheen{position:absolute;z-index:-1;inset:calc(var(--c)*.006);border-radius:calc(var(--c)*.028);background:linear-gradient(108deg,#0000 40%,#d9853c1c 46%,#f0a85c3a 50%,#d9853c1c 54%,#0000 60%) no-repeat;background-size:300% 100%;mix-blend-mode:screen}
#lootcard:is(.stack,.band,.wide,.line) :is(.cut,.rivet,.sheen){display:none}
/* the pocket it goes into is empty until it is there */#inventory .at.coming i,#inventory .at.coming.ranked:before{opacity:0}
#inventory .at.lands.ranked:before{box-shadow:0 0 2px #000,inset 0 0 2px #000,inset 0 0 calc(var(--c)*.3) color-mix(in srgb,var(--tier) calc(38% + var(--beat)*50%),transparent);border-color:color-mix(in srgb,var(--tier),#fff0d2 calc(var(--beat)*62%));transform:scale(calc(1 + var(--beat)*.1))}
.bare #lootcard{display:none!important}`;

class Loot{
 constructor(F,A,S){this.F=F;this.A=A;this.S=S;this.on=false;this.still=null;const s=document.createElement('style');s.textContent=CSS;document.head.append(s);const b=this.box=document.createElement('div');b.id='lootcard';b.setAttribute('role','status');document.body.append(b);
  this.calm=matchMedia('(prefers-reduced-motion:reduce)');for(const n of ['belt/plate','card/frame'])new Image().src=ui(n).slice(4,-1);
  /* heard, not taken: the fight gets every one of them as well */addEventListener('keydown',e=>{if(this.on&&!e.repeat&&!(this.d.walks&&/^(Key[WASD]|Arrow.*|Shift.*)$/.test(e.code)))this.skip(e.code==='Space')},true);addEventListener('pointerdown',e=>{if(e.button===0||e.button===2)this.skip(true);else if(e.button===1&&this.on)this.skip()/* the inventory: it flies there */},true);A.on(k=>{if(k==='swing')this.skip(true)});addEventListener('resize',()=>{if(this.on&&this.leaves===null){this.stand();this.draw()}})}
 get may(){const F=this.F;return!!F.ready&&F.rig.mode==='game'&&!F.fallen&&F.hp>0&&!document.body.classList.contains('bare')}
 // where it is: {o: what stands there, e: its pocket}
 find({kind,id,uid}){const S=this.S;S.held=this.A.bag?.cells()||[];const L=[...S.bag,S.slots.l,S.slots.r,S.slots.relic].map(e=>({e,o:S.has(e)})).filter(q=>q.o&&q.o.kind===kind&&q.o.id===id);return uid===undefined?L.sort((a,b)=>(b.o.uid??0)-(a.o.uid??0))[0]:L.find(q=>q.o.uid===uid)}
 html(d,o){const A=this.A,k=d.kind,known=k==='relic'?A.bears?.cards.entry(d.id):A.kit.weapons[d.id];if(!known)return o?strangeCard(o,'',''):'';if(k==='relic')return relicCard(A,o?.thing||{id:d.id,uid:d.uid,left:0});return weaponCard(A,d.id,{thing:o?.thing||(d.gunAffixes?{id:d.id,gunAffixes:d.gunAffixes}:null)})}
 reveal(d={}){d={kind:'weapon',...d};if(!d.id||!this.may)return false;this.end();const q=this.find(d),html=this.html(d,q?.o);if(!html)return false;
  this.d=d;this.uid=q?.o.uid??d.uid;this.on=true;this.t=0;this.leaves=null;this.landed=false;this.last=null;this.hp=this.F.hp;const b=this.box;b.innerHTML=`<div class="got">You received</div>${html}`;const ic=this.ic=b.querySelector('.ic');b.style.setProperty('--tier',rarityColor(d.kind,d.id,q?.o.thing));
  /* what comes one after the other */this.lines=[...b.querySelectorAll('.special,.bonus')];this.until=Math.max(TIMES.stays,TIMES.lines+(this.lines.length-1)*TIMES.each+TIMES.fades+TIMES.after);
  this.rivets=[0,1,2,3].map(i=>{const r=document.createElement('span');r.className='rivet';r.innerHTML='<i></i>';r.style[i%2?'right':'left']=`calc(var(--c)*${(RX-RR).toFixed(5)})`;r.style[i>1?'bottom':'top']=`calc(var(--c)*${(RY-RR).toFixed(5)})`;ic.append(r);return r.firstChild});
  ic.insertAdjacentHTML('beforeend','<svg class="cut" aria-hidden="true"></svg><span class="sheen"></span>');this.cut=ic.querySelector('.cut');this.sheen=ic.querySelector('.sheen');
  this.stand();b.classList.add('on');this.draw();if(!this.runs){this.runs=true;this.was=performance.now();requestAnimationFrame(t=>this.loop(t))}return true}
 skip(quick=false){if(!this.on||this.leaves!==null)return;this.leaves=this.t;this.quick=quick;/* in the middle of a blow no band comes up */if(!quick&&!this.calm.matches){this.S.peek(true);this.pocket()?.e.classList.add('coming')}const f=this.d.onFly;this.d.onFly=null;try{f?.()}catch(e){console.error(e)}}
 pocket(){return this.find({...this.d,uid:this.uid})}
 land(){this.landed=true;this.box.classList.remove('on');for(const e of document.querySelectorAll('#inventory .coming'))e.classList.remove('coming');if(this.quick)return this.end();if(this.calm.matches)this.S.peek(true);const q=this.pocket();if(!q)return this.end();this.lit=q.e;q.e.classList.add('lands');this.down=this.t}
 end(){if(!this.on)return;const f=this.d.onFly;this.on=false;this.d.onFly=null;this.box.classList.remove('on');this.box.innerHTML='';for(const e of document.querySelectorAll('#inventory :is(.coming,.lands)'))e.classList.remove('coming','lands');this.S.peek(false);this.lit=null;try{f?.()}catch(e){console.error(e)}}
 look(s){this.still=s;if(s!==null&&this.on){this.t=s;this.draw()}}
 loop(now){const dt=Math.min(.1,Math.max(0,(now-this.was)/1000));this.was=now;if(!this.on){this.runs=false;return}requestAnimationFrame(t=>this.loop(t));if(!this.may)return this.end();if(this.F.hp<this.hp-.01)this.skip(true);this.hp=this.F.hp;if(this.still!==null||this.F.paused)return;this.t+=dt;if(this.leaves===null&&this.t>=this.until)this.skip();this.draw()}

 // As large as there is room for, as near to the middle of the top as it can be, off him, the thing and its chest, off both glasses and under the row of the bars. Where the window is small: half the picture, none, one column, lines
 stand(){const b=this.box,S=this.S,W=this.A.wield,w=innerWidth,h=innerHeight;S.size();const R=q=>{const e=document.querySelector(q);if(!e)return null;const r=e.getBoundingClientRect();return r.width?[r.left,r.top,r.right,r.bottom]:null},glass=['#hp','#hp .reading','#socket','#socket .reading','#gotgold.on'].map(R).filter(Boolean),words=['#keys','#hands'].map(R).filter(Boolean),roof=Math.max(S.roof,...(W.crown||[]).map(g=>g[3]+4)),me=S.him();
  const round=(p,[x,y0,y1,z])=>{const P=[];for(const i of [-x,x])for(const j of [y0,y1])for(const k of [-z,z]){const q=W.at(p[0]+i,p[1]+j,p[2]+k);if(q)P.push(q)}return P.length?[Math.min(...P.map(q=>q[0])),Math.min(...P.map(q=>q[1])),Math.max(...P.map(q=>q[0])),Math.max(...P.map(q=>q[1]))]:null},at=typeof this.d.at==='function'?this.d.at():this.d.at,off=[me,at&&round(at,[.55,-.3,.3,.2]),this.d.chest&&round(this.d.chest,[.95,0,1.6,.7])].filter(Boolean);
  const over=(a,q)=>Math.max(0,Math.min(a[2],q[2])-Math.max(a[0],q[0]))*Math.max(0,Math.min(a[3],q[3])-Math.max(a[1],q[1])),base=cl(h*.46,250,720);let best=null;
  for(const [i,[z,mode]] of [[1],[.9],[.8],[.7],[.76,'short'],[.62,'short'],[.52,'short'],[.62,'plain'],[.5,'plain'],[.5,'stack'],[.5,'band'],[.5,'wide']].entries()){sized(b,base*z,mode);const cw=b.offsetWidth,ch=b.offsetHeight,xs=[w/2-cw/2,8,w-8-cw,...[...off,...glass].flatMap(g=>[g[0]-12-cw,g[2]+12])];
   for(const x of xs)for(const y of [roof,...off.flatMap(g=>[g[1]-10-ch,g[3]+10]),...glass.map(g=>g[1]-8-ch)]){if(x<6||x+cw>w-6||y<4||y+ch>h-6)continue;const a=[x,y,x+cw,y+ch],cost=off.reduce((n,g)=>n+over(a,g)*8,0)+glass.reduce((n,g)=>n+over(a,g)*14,0)+words.reduce((n,g)=>n+over(a,g)*.05,0)+(y<roof-.5?20000:0)+Math.abs(x+cw/2-w/2)*.7+(y-roof)*1.1+i*h*.05+(i>6?i*h*.12:0);if(!best||cost<best.cost)best={cost,x,y,z,mode}}}
  if(!best){sized(b,base*.5,'band');best={x:Math.max(4,(w-b.offsetWidth)/2),y:roof}}else sized(b,base*best.z,best.mode);this.x=Math.round(best.x);this.y=Math.round(best.y);this.w=b.offsetWidth;this.h=b.offsetHeight;this.mode=best.mode||'';this.off=off;this.engrave(base*best.z)}
 // the line of the rank, as item-cards.js draws it (line), in one stroke from the middle of the top down both sides, so that it can be cut round the plate
 engrave(c){const u=c*.002,g=this.ic,W=(g.offsetWidth-c*.068)/u,H=(g.offsetHeight-c*.068)/u,n=v=>v.toFixed(1),m=W/2;this.long=[m/(2*m+H),(m+H)/(2*m+H)];
  const d=`M${n(m)} 1.5H${n(W-26)}L${n(W-21)} 4C${n(W-18.5)} 10.5 ${n(W-10.5)} 18.5 ${n(W-4)} 21L${n(W-1.5)} 26V${n(H-26)}L${n(W-4)} ${n(H-21)}C${n(W-10.5)} ${n(H-18.5)} ${n(W-18.5)} ${n(H-10.5)} ${n(W-21)} ${n(H-4)}L${n(W-26)} ${n(H-1.5)}H${n(m)}`,side=t=>['#080504','var(--tier)','#f2deb6'].map((s,i)=>`<path pathLength="1" d="${d}" transform="${i?'':'translate(0 1.3) '}${t}" stroke="${s}" stroke-width="${i===2?2.3:1.9}"/>`).join('');
  this.cut.setAttribute('viewBox',`0 0 ${n(W)} ${n(H)}`);this.cut.setAttribute('width',W*u);this.cut.setAttribute('height',H*u);this.cut.innerHTML=side('')+side(`translate(${n(W)}) scale(-1 1)`);this.paths=[...this.cut.children]}
 draw(){const T=TIMES,t=this.t,b=this.box,calm=this.calm.matches,end=this.leaves;
  if(this.landed){const p=Math.max(0,t-this.down)/T.pulse;this.lit?.style.setProperty('--beat',p>=1?0:calm?.7:Math.sin(Math.PI*Math.sqrt(p))**2);if(t>=this.down+T.pulse+T.belt)this.end();return}
  let k=calm?1:.94+.06*soft(part(t,0,T.lands)),o=part(t,0,T.lands*.8),x=this.x+this.w*(1-k)/2,y=this.y+this.h*(1-k)/2;
  if(end!==null){const q=calm?null:this.pocket(),r=q?.e.getBoundingClientRect(),p=part(t,end,end+(this.quick||calm?T.away:T.flies));if(p>=1)return this.land();
   if(this.quick||calm||!r){k=calm?1:1-.45*p;o*=1-p;x=this.x+this.w*(1-k)/2;y=this.y+this.h*(1-k)/2+(calm?0:this.h*.35*p*p)}
   else{const e=soft(p),z=Math.min(r.width/this.w,r.height/this.h)*.9;k=1+(z-1)*e;const mx=this.x+this.w/2,my=this.y+this.h/2;x=mx+(r.left+r.width/2-mx)*e**1.25-this.w*k/2;y=my+(r.top+r.height/2-my)*e**1.6-this.h*k/2;o=1-part(p,.86,1)*.85}}
  b.style.opacity=o;b.style.transform=k===1?`translate(${x}px,${y}px)`:`translate(${x.toFixed(1)}px,${y.toFixed(1)}px) scale(${k.toFixed(4)})`;
  const g=calm?1:soft(part(t,...T.rim)),tip=.05;this.paths.forEach((p,i)=>{i%=3;if(i===2){p.style.strokeDasharray=`${tip} 3`;p.style.strokeDashoffset=tip-g;p.style.opacity=g>0&&g<1?.9:0}else p.style.strokeDasharray=`${g} 3`});
  /* the line goes past a corner, and the rivet there is driven home */const when=f=>{let a=0,z=1;for(let i=0;i<14;i++){const m=(a+z)/2;if(soft(m)<f)a=m;else z=m}return T.rim[0]+a*(T.rim[1]-T.rim[0])};this.rivets.forEach((r,i)=>{const s=when(this.long[i>1?1:0]),p=calm?1:part(t,s,s+T.rivet),up=1-p*p;r.style.opacity=cl(p*5);r.style.transform=`scale(${(1+up*1.1).toFixed(3)})`;r.style.filter=up?`drop-shadow(${(up*5).toFixed(1)}px ${(up*8).toFixed(1)}px ${(up*4).toFixed(1)}px #000)`:''});
  const s=part(t,...T.sheen);this.sheen.style.backgroundPosition=`${(100-s*100).toFixed(1)}% 0`;this.sheen.style.visibility=!calm&&s>0&&s<1?'':'hidden';
  this.lines.forEach((l,i)=>{const p=calm?1:part(t,T.lines+i*T.each,T.lines+i*T.each+T.fades);l.style.opacity=p;l.style.transform=p<1?`translateX(${((p-1)*this.w*.03).toFixed(1)}px)`:''})}
}
const go=()=>window.SHEET&&window.FIGHT?.ready?window.LOOT=new Loot(FIGHT,ARMS,SHEET):setTimeout(go,100);go();
