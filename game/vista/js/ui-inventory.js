// What he holds, wears and carries, on one sheet at the right edge: I opens and closes it, Escape closes it. The fight goes on behind it; every key stays the fight's. Only a click on the iron of the sheet itself is not a stroke.
// Loaded by gpu-fight.html after fight-arms.js. Needs FIGHT and ARMS, and changes nothing in them. It shows what is there (ARMS.hands, ARMS.skills.relic) and asks the bag for the rest (BAG, below). No rule stands in here: whether something can be done, and why not, the bag says.
//   window.SHEET       the sheet: open(), close(), on (is it open), say(words), box (#inventory), at(slot) and cell(i): the elements
//   body.sheet         while it is open. --sheet: how much of the right side it takes, in pixels
// The picture is assets/ui/inventory-panel.webp (design/approved/inventory-panel-empty.png). Every number in SLOT, COLS, ROWS was measured in that picture, in its pixels, and becomes a part of the whole: in whatever size the sheet is drawn, all of it stays in place. The pictures: tools/vista/ui/make.mjs and hero.mjs. The test: tools/vista/fight/inventory-ui.mjs
import {CSS as CARDS,rarityColor,tierLabel,weaponCard,relicCard,carried} from './item-cards.js';import {CELLS} from './inventory.js';

/* ==== THE BAG ==== all that is asked of the rules (js/inventory.js, js/inventory-fight.js), and the only place that knows their names. As long as there is no ARMS.bag the cells are empty and nothing can be put away.
   equip, stow, move and drop give back {ok:true} or {ok:false,why:'words to show'}. can says why not, or null, and does nothing. slots: 'l' 'r' 'relic' 'head' 'chest' 'hands' 'legs' 'boots' */
const NONE='There is no bag yet',nay=()=>({ok:false,why:NONE});
const BAG={
 there:A=>!!A.bag,
 cells:A=>A.bag?A.bag.cells():[],                             // [{kind:'weapon'|'relic',id,uid,name,two,usable,why,left,part,thing} or null,..]
 can:(A,cell,slot)=>A.bag?A.bag.can(cell,slot):NONE,
 equip:(A,cell,slot)=>A.bag?A.bag.equip(cell,slot):nay(),
 stow:(A,slot,cell)=>A.bag?A.bag.stow(slot,cell):nay(),       // without a cell: the first that is free
 move:(A,from,to)=>A.bag?A.bag.move(from,to):nay(),
 drop:(A,cell)=>A.bag?A.bag.drop(cell):nay(),
 armour:A=>Object.fromEntries((A.bag?.slots?.()||[]).filter(s=>s.armour).map(s=>[s.slot,s.item])),   // {head:item or null,..}. An item of armour says which set it is of: set:'<id>'
};
/* ==== THE PORTRAIT ==== which picture stands in the niche: the id of the armour set he wears -> its picture in assets/ui/ and how it stands there. The set is that of his breastplate, which is most of what is seen; without one, or without a picture of it: default.
   wide: how wide the picture is, in widths of the niche, x and top: where its middle and its upper edge are, in parts of the niche. What reaches past the niche stands behind its columns. tone: a CSS filter, if it needs one: a painting at most a little darker, to sit in the frame */
const PORTRAIT={
 default:{art:'portrait-default',wide:1.29,x:.47,top:.08,tone:'brightness(.88)'},       // the painting the owner chose (tools/vista/ui/make.mjs portraits). As large as it goes with the whole hood under the arch and the tip of the beak above the ring
};
const portrait=A=>{const set=BAG.armour(A).chest?.set;return Object.hasOwn(PORTRAIT,set||'')?set:'default'};

const HERE=new URL('../assets/ui/',import.meta.url),art=n=>new URL(n+'.webp',HERE).href;
const W=1122,H=1402,EDGE=[45,1077]/* where the iron begins and ends, left and right */;
const SLOT={l:[186,219,300,506],r:[822,219,936,506],head:[331,182,436,302],chest:[331,338,436,456],hands:[687,176,789,270],legs:[687,295,789,390],boots:[687,414,789,510],relic:[492,389,630,526]},NAME={l:'Left hand',r:'Right hand',relic:'Relic',head:'Head',chest:'Chest',hands:'Hands',legs:'Legs',boots:'Boots'},ARMOUR=['head','chest','hands','legs','boots'];
const COLS=[[224,331],[336,445],[450,558],[563,671],[676,786],[791,896]],ROWS=[[629,733],[738,843],[847,951],[956,1061],[1066,1170],[1173,1279]];
const PLATE=[[457,125,666,158],[457,566,666,601]],NICHE=[482,184,640,392];
// the outline of the iron: what is clicked outside of it is the world behind
const RIM=[[561,0],[700,38],[860,78],[1010,150],[1040,74],[1072,150],[1078,900],[1068,1200],[1052,1330],[1048,1386],[590,1386],[561,1402],[530,1386],[76,1386],[72,1310],[52,1130],[44,860],[50,150],[80,74],[112,150],[262,78],[422,38]];
const pc=(v,of)=>(v/of*100).toFixed(3)+'%',box=([l,u,r,d])=>`left:${pc(l,W)};top:${pc(u,H)};width:${pc(r-l,W)};height:${pc(d-u,H)}`,q=v=>`calc(var(--q)*${v})`;

const LINES={stack:900,band:1200,wide:1200,lone:900,line:2400},ALONE=9000;/* what it costs to give up the pictures, and what he holds */
const CSS=CARDS.replaceAll('#itemcard','#sheetcard')/* the cards of js/item-cards.js, word for word, for a box of our own: #itemcard belongs to the names on the ground */+`
#sheetcard{z-index:9}
body.sheet:has(#sheetcard.on) :is(#keys,#cards,#hands){visibility:hidden}
#inventory{position:fixed;right:0;top:0;z-index:8;width:calc(var(--q)*${W});height:calc(var(--q)*${H});--q:.7px;margin-right:calc(var(--q)*-${W-EDGE[1]});font-family:Grenze,Georgia,serif;font-weight:500;color:#d8ccb0;text-shadow:0 1px 2px #000,0 0 3px #000;visibility:hidden;opacity:0;transform:translateX(${q(26)});transition:opacity .12s ease-in,transform .12s ease-in,visibility 0s .12s;pointer-events:none;user-select:none;-webkit-user-select:none;cursor:default}
#inventory.on{visibility:visible;opacity:1;transform:none;transition:opacity .14s ease-out,transform .16s ease-out}
#inventory .iron{position:absolute;inset:0;background:url(${art('inventory-panel')}) 0 0/100% 100% no-repeat;filter:drop-shadow(${q(-6)} ${q(4)} ${q(14)} #000a)}
#inventory .rim{position:absolute;inset:0;clip-path:polygon(${RIM.map(([x,y])=>pc(x,W)+' '+pc(y,H)).join(',')})}#inventory.on .rim,#inventory.on .at{pointer-events:auto}
#inventory h2{position:absolute;margin:0;display:flex;align-items:center;justify-content:center;font-weight:500;font-size:${q(29)};line-height:1;letter-spacing:.03em;color:#e6d8b6;transition:opacity .15s}#inventory h2 span{transform:translateY(-6%)}
#inventory .hero{position:absolute;clip-path:polygon(50% 0,64% 13%,79% 23%,90% 34%,98% 50%,99% 98%,93% 97%,84% 92%,74.5% 88.2%,63.5% 86%,50% 85.5%,38% 86%,27.5% 88.2%,17% 91.8%,7.5% 97%,1.5% 98%,2% 50%,10% 34%,21% 23%,36% 13%);background:radial-gradient(ellipse at 50% 42%,#33281e66,transparent 58%)}
#inventory .hero i{position:absolute;background:50% 0/100% auto no-repeat;-webkit-mask:linear-gradient(#000 66%,#0009 88%);mask:linear-gradient(#000 66%,#0009 88%)}
#inventory .at.ranked:before{content:"";position:absolute;top:4%;left:32%;width:36%;height:max(2px,${q(4)});background:var(--tier);box-shadow:0 1px 2px #000;z-index:1;pointer-events:none}
#inventory .at{position:absolute;border-radius:${q(2)}}#inventory .at.relic,#inventory .relic i{border-radius:50%}
#inventory .at i{position:absolute;inset:4%;background:center/contain no-repeat;pointer-events:none}#inventory .hand i{inset:3% 5% 3%}
#inventory .at .thing{filter:drop-shadow(${q(3)} ${q(5)} ${q(4)} #000c)}#inventory .at .cloth{mix-blend-mode:lighten;filter:none}
#inventory .at .second{filter:grayscale(.75) brightness(.55);opacity:.5}/* not to be used in this place: its picture, or its name, and its tier alike */#inventory .at.barred :is(.thing,b),#inventory .at.barred:before{filter:grayscale(.85) brightness(.6)}
#inventory .at .hint{inset:7% 7% 15%;opacity:.5;filter:grayscale(.8) sepia(.3) brightness(.85)}#inventory .hand .hint{background:none}
/* pointed at, or something is being carried over it: the inner edge of the frame catches the light */#inventory .at:after{content:"";position:absolute;inset:0;border-radius:inherit;pointer-events:none;box-shadow:inset 0 0 0 max(1px,${q(2)}) #c98f3c,inset 0 0 ${q(16)} #c98f3c2e;opacity:0;transition:opacity .1s}#inventory .at.look:after,#inventory .at.may:after{opacity:.85}#inventory .at.may:not(.look):after{opacity:.3}#inventory .at.from i{opacity:.25}
#inventory .at b{position:absolute;left:-30%;right:-30%;bottom:0;text-align:center;font-weight:500;font-size:max(11px,${q(19)});line-height:1.1;color:#b9ad92;pointer-events:none;white-space:nowrap;text-shadow:0 1px 2px #000,0 0 4px #000,0 0 6px #000}#inventory .hand b{top:calc(100% + ${q(9)});bottom:auto;font-size:max(12px,${q(23)});color:#d8ccb0}
/* the relic: dark while it waits, and the gold comes up from below with the time that is over */
#inventory .relic i{inset:0}#inventory .relic .pic{inset:11%;border-radius:0;mix-blend-mode:lighten}#inventory .relic .gold{background:linear-gradient(#8d6a35,#57401f 60%,#3a2a15);opacity:.46;clip-path:inset(var(--dry,0%) 0 0 0)}#inventory .relic .gold+.pic{filter:grayscale(.7) brightness(.45)}#inventory .relic .lit{clip-path:inset(calc((var(--dry,0%) - 11%)/.78) -20% -20% -20%)}
#inventory .relic .line{inset:auto 0 auto 0;top:var(--dry,0%);height:max(1px,${q(2.5)});border-radius:0;background:linear-gradient(90deg,transparent,#e2be7a 30% 70%,transparent);clip-path:circle(200% at 50% 50%);display:none}#inventory .relic.waits .line{display:block}#inventory .relic s,#inventory .cell b{position:absolute;inset:0;display:flex;align-items:center;justify-content:center;text-align:center;white-space:normal;text-decoration:none;font-size:max(11px,${q(21)});line-height:1.05;color:#e0d4b7;padding:0 8%;pointer-events:none}#inventory.tight .cell b{display:block;inset:50% 0 auto;transform:translateY(-50%);padding:0;font-size:0;line-height:1}#inventory.tight .cell b:first-letter{font-size:17px}#inventory .relic.waits s{opacity:.35}#inventory .relic em{position:absolute;inset:0;display:none;align-items:center;justify-content:center;font-style:normal;font-size:max(17px,${q(50)});line-height:1;color:#fff2d7;text-shadow:0 0 2px #000,0 2px 4px #000,0 0 10px #000,0 0 14px #000;pointer-events:none}#inventory .relic.waits em{display:flex}
#inventory .relic kbd{position:absolute;left:50%;bottom:${q(-9)};transform:translateX(-50%);font:500 max(12px,${q(21)})/1.15 Grenze,Georgia,serif;padding:0 .4em;color:#ffe6b0;border:1px solid #987854;border-radius:2px;background:linear-gradient(#33281d,#100e0d 65%);box-shadow:0 1px 2px #080605;text-shadow:none;pointer-events:none}#inventory .relic.none kbd{display:none}#inventory .relic:not(.none) b{display:none}#inventory .relic.none b{bottom:40%;color:#8f846d}
/* why not, over the name of the bag */#inventory .why{position:absolute;left:50%;top:${pc(583,H)};transform:translate(-50%,-50%);width:max-content;max-width:78%;padding:.22em .9em .34em;font-size:max(14px,${q(29)});line-height:1.1;text-align:center;color:#e59a80;background:linear-gradient(#2c2219,#14100d);box-shadow:0 0 0 1px #050404,inset 0 0 0 1px #7f6a45,0 2px 6px #000a;opacity:0;transition:opacity .25s;pointer-events:none}#inventory .why.on{opacity:1;transition:none}
#sheetdrag{position:fixed;left:0;top:0;z-index:10;pointer-events:none;background:center/contain no-repeat;filter:drop-shadow(0 4px 6px #000c);display:none}#sheetdrag.on{display:block}#sheetdrag.cloth{border-radius:50%;filter:none}/* one that has no picture goes by its name */#sheetdrag.named{display:none;align-items:center;justify-content:center;text-align:center;font:500 max(12px,1.6vh)/1.05 Grenze,Georgia,serif;color:#e0d4b7;text-shadow:0 1px 2px #000,0 0 4px #000}#sheetdrag.named.on{display:flex}#sheetdrag.barred{filter:grayscale(.85) brightness(.6)}
/* what the fight says stands in what is left of the window */body.sheet.side #fight.vitals #say{left:calc((100vw - var(--sheet))/2);max-width:min(680px,100vw - var(--sheet) - 40px)}body.sheet #panel,body.sheet.low #keys,body.sheet.low #hands{visibility:hidden}body.sheet.side #hands{left:calc((100vw - var(--sheet))/2)}@media(max-width:1150px){body.sheet #hands{visibility:hidden}}body.sheet.side #cards:not(.compact){right:auto;left:max(28px,3vw)}
.bare #inventory,.bare #sheetdrag{display:none!important}
@media(prefers-reduced-motion:reduce){#inventory{transform:none;transition:none!important}}`;

const cl=(x,a,b)=>Math.max(a,Math.min(b,x)),cut=(a,b)=>Math.max(0,Math.min(a[2],b[2])-Math.max(a[0],b[0]))*Math.max(0,Math.min(a[3],b[3])-Math.max(a[1],b[1])),rect=e=>{const r=e.getBoundingClientRect();return[r.left,r.top,r.right,r.bottom]};
class Sheet{
 constructor(F,A){this.F=F;this.A=A;this.on=false;this.now=null/* what the mouse is on */;this.drag=null;this.key=null;const s=document.createElement('style');s.textContent=CSS;document.head.append(s);
  const e=this.box=document.createElement('div');e.id='inventory';e.setAttribute('role','dialog');e.setAttribute('aria-label','Inventory');e.innerHTML=`<div class="iron"></div><div class="rim"></div><h2 style="${box(PLATE[0])}"><span>Armour</span></h2><h2 style="${box(PLATE[1])}"><span>Bag</span></h2><div class="hero" style="${box(NICHE)}"><i></i></div>`
   +Object.entries(SLOT).map(([k,r])=>`<div class="at ${k==='l'||k==='r'?'hand':k==='relic'?'relic none':'worn'}" data-slot="${k}" style="${box(r)}">${ARMOUR.includes(k)?`<i class="hint" style="background-image:url(${art('hint-'+k)})"></i>`:''}<b>${NAME[k]}</b></div>`).join('')
   +Array.from({length:CELLS},(_,i)=>{const [l,r]=COLS[i%6],[u,d]=ROWS[i/6|0];return`<div class="at cell" data-cell="${i}" style="${box([l,u,r,d])}"></div>`}).join('')+'<div class="why" role="status"></div>';document.body.append(e);
  this.why=e.querySelector('.why');this.slots=Object.fromEntries([...e.querySelectorAll('[data-slot]')].map(n=>[n.dataset.slot,n]));this.bag=[...e.querySelectorAll('.cell')];
  this.card=document.createElement('div');this.card.id='sheetcard';this.ghost=document.createElement('div');this.ghost.id='sheetdrag';document.body.append(this.card,this.ghost);
  /* fetched before it is asked for */this.keep=['inventory-panel',...Object.values(PORTRAIT).map(p=>p.art),...ARMOUR.map(k=>'hint-'+k),...Object.keys(A.kit.weapons).flatMap(id=>['weapon-'+id,`weapon-${id}-tall`])].map(n=>{const i=new Image();i.src=art(n);i.decode().catch(()=>console.warn('ui-inventory: no picture '+n));return i});
  A.on(k=>{if(k==='bag'||k==='took'||k==='laid'||k==='relic took'){this.key=null;/* at once, not a picture later: the next click may come before that. (In the middle of a change only the bag's own word, the last, is waited for) */if(this.on&&(k==='bag'||!BAG.there(A)))this.write()}});this.keys();this.mouse();addEventListener('resize',()=>{if(this.on){this.size();this.over(null)}})}
 at(slot){return this.slots[slot]}
 cell(i){return this.bag[i]}
 // he stands, he is looked at from above, and there is something on the glass
 get may(){const F=this.F;return!!F.ready&&F.rig.mode==='game'&&!F.fallen&&!document.body.classList.contains('bare')}
 keys(){addEventListener('keydown',e=>{if(e.repeat||e.ctrlKey||e.metaKey||e.altKey)return;if(e.code==='KeyI')this.on?this.close():this.open();else if(e.code==='Escape'&&this.on)this.drag?this.let():this.close()})}
 open(){if(this.on||!this.may)return false;this.on=true;this.key=null;this.size();this.write();this.box.classList.add('on');document.body.classList.add('sheet');const loop=()=>{if(!this.on)return;if(!this.may)return this.close();this.write();this.round();requestAnimationFrame(loop)};requestAnimationFrame(loop);return true}
 close(){if(!this.on)return;this.on=false;this.let();this.over(null);this.hush();this.box.classList.remove('on');document.body.classList.remove('sheet','side','low')}

 /* ---- how large, and where ---- */
 // At the right edge from under his enemy's bars to the foot of the window, and never nearer to the middle than he and a stroke of his need. Where that leaves too little (a window higher than wide) it lies below him, beside his health, if it is larger there
 size(){const w=innerWidth,h=innerHeight,G=this.box,wide=EDGE[1]-EDGE[0],D=document;let roof=6;/* the row of the fights, his name and his bar, or her two: they come and go in one place, and the sheet does not jump with them */for(const e of D.querySelectorAll('#foes,#foe,#two .bar')){const r=e.getBoundingClientRect();if(r.height)roof=Math.max(roof,r.bottom+8)}
  const hp=D.querySelector('#hp')?.getBoundingClientRect(),free=Math.max(44,h*.105),side=Math.min((h-roof)/H,(w/2-free)/wide),low=Math.min((h/2-Math.max(60,Math.min(h,w)*.12))/H,(w-(hp?.right||0)-4)/wide),below=low>side*1.15,k=below?low:side;
  G.style.setProperty('--q',k.toFixed(4)+'px');G.style.top=Math.round(h-k*H)+'px';D.body.classList.toggle('side',!below);D.body.classList.toggle('low',below);G.classList.toggle('tight',107*k<35)/* no word fits in a cell */;D.body.style.setProperty('--sheet',Math.ceil(k*wide)+'px')}

 /* ---- what there is ---- */
 // what stands in a slot or a cell, one shape for both: {kind,id,uid,name,two,thing,usable,why} or null
 has(e){if(!e)return null;const A=this.A;if(e.dataset.cell!==undefined)return this.held?.[+e.dataset.cell]||null;const k=e.dataset.slot,H=A.hands,R=A.skills.relic;if(k==='l'||k==='r'){const t=H[k].thing,w=t&&A.kit.weapons[t.id];return t?{kind:'weapon',id:t.id,uid:t.uid,name:w.name,two:w.hands==='two',usable:true,thing:t}:null}
  if(k==='relic'&&R.held)return{kind:'relic',id:R.held.id,uid:R.held.uid,name:R.relic?.name,usable:true,thing:R.held};return null}
 // the picture of it, HTML. The icons of the relics lie on black cloth (relic-cards.js), those of the weapons are cut out
 icon(o){return o.kind==='relic'?this.A.bears?.cards.pic(o.id)?.icon||null:art('weapon-'+o.id)}
 write(){const A=this.A,H=A.hands,R=A.skills.relic,E=this.slots,pic=R.held&&this.icon({kind:'relic',id:R.held.id}),key=[H.l.thing?.uid,H.r.thing?.uid,H.two,R.held?.uid,!!pic].join();
  if(key!==this.key){this.key=key;this.face();for(const h of ['l','r']){const o=this.has(E[h]),second=o&&H.two&&h==='r';this.put(E[h],o?`<i class="thing${second?' second':''}" style="background-image:url(${art('weapon-'+o.id+'-tall')})"></i>`:'');E[h].setAttribute('aria-label',NAME[h]+': '+(o?o.name:'empty'))}
   const e=E.relic;e.classList.toggle('none',!R.held);this.put(e,R.held?`<i class="gold"></i>${pic?`<i class="pic" style="background-image:url(${pic})"></i><i class="pic lit" style="background-image:url(${pic})"></i>`:/* one that has no painted card */`<s>${R.relic.name}</s>`}<i class="line"></i><em></em><kbd>F</kbd>`:'');e.setAttribute('aria-label','Relic: '+(R.held?R.relic.name:'empty'));this.part=this.secs=null;
   this.held=BAG.cells(A);
   for(const el of [E.l,E.r,E.relic,...this.bag]){
    const o=this.has(el);
    el.classList.toggle('ranked',!!o);el.classList.toggle('barred',o?.usable===false);
    if(o)el.style.setProperty('--tier',rarityColor(o.kind,o.id,o.thing));
    else el.style.removeProperty('--tier');
   }
   let waits=false;this.bag.forEach((c,i)=>{const o=this.held[i],p=o&&this.icon(o);if(o?.kind==='relic'&&!p&&A.bears.cards.entry(o.id)?.card)waits=true;const html=p?`<i class="thing${o.kind==='relic'?' cloth':''}" style="background-image:url(${p})"></i>`:o?`<b>${o.name}</b>`:'';if(c.html!==html)c.innerHTML=c.html=html;c.setAttribute('aria-label',o?o.name:'empty')});if(waits)this.key=null/* its picture is still on its way */;
   if(this.now)this.over(this.now,true)}
  const n=R.held?Math.ceil(R.left):0,p=R.held?R.part.toFixed(3):0;if(p!==this.part){this.part=p;E.relic.style.setProperty('--dry',((1-p)*100).toFixed(1)+'%')}if(n!==this.secs){this.secs=n;E.relic.classList.toggle('waits',n>0);const em=E.relic.querySelector('em');if(em)em.textContent=n||'';if(this.now&&this.has(this.now)?.kind==='relic')this.over(this.now,true)}}
 // the picture in the niche, by what he wears
 face(){const k=portrait(this.A);if(k===this.wears)return;this.wears=k;const p=PORTRAIT[k],i=this.box.querySelector('.hero i');i.style.cssText=`background-image:url(${art(p.art)});left:${pc(p.x-p.wide/2,1)};width:${pc(p.wide,1)};top:${pc(p.top,1)};bottom:0;filter:${p.tone||'none'}`;this.box.dataset.armour=k}
 // everything in a slot but its name and its hint
 put(e,html){for(const n of [...e.children])if(n.tagName!=='B')n.remove();e.insertAdjacentHTML('afterbegin',html)}

 /* ---- the card beside the sheet ---- */
 over(e,again=false){if(e===this.now&&!again)return;this.now?.classList.remove('look');this.now=e;const b=this.card;if(!e||!this.on||this.drag){if(e)e.classList.add('look');b.classList.remove('on');return}e.classList.add('look');const html=this.words(e);if(!html){b.classList.remove('on');b.html='';return}if(html!==b.html||!b.classList.contains('on')){b.innerHTML=b.html=html;this.place(e)}}
 words(e){const A=this.A,o=this.has(e),k=e.dataset.slot;if(!o){if(!k)return'';/* in the slots for armour there is nothing yet, whatever he does */return`<div class="ic note"><div class="whose">${NAME[k]}</div><div class="words"><p>${ARMOUR.includes(k)?'Nothing yet':k==='relic'?'No relic':'Empty hand'}</p></div></div>`}
  if(k){if(o.kind==='relic')return relicCard(A,o.thing,{whose:'You carry'});const H=A.hands,one=k==='l'?{l:{thing:null},r:H.r}:{l:H.l,r:{thing:null}};/* with himself he makes no pair */return weaponCard(Object.create(A,{hands:{value:{kit:H.kit,two:H.two,...one}}}),o.id,{thing:o.thing,whose:H.two?'In both hands':'In your '+NAME[k].toLowerCase()})}
  /* a thing this fight does not know still has its name, and why */const plain=()=>`<div class="ic note"><div class="whose">In your bag</div><div class="words">${tierLabel(o.kind,o.id,o.thing)}<p>${o.name}</p></div></div>`,C=A.bears.cards;let c=plain();if(o.kind==='relic'?C.entry(o.id):A.kit.weapons[o.id])c=o.kind==='relic'?relicCard(A,o.thing,{whose:'In your bag'}):weaponCard(A,o.id,{thing:o.thing,whose:'In your bag'});if(o.usable===false)return c.replace(/<\/div><\/div>$/,`<p class="not">${o.why||''}</p></div></div>`);return carried(A,o.thing)+c}
 scale(c,slim){const b=this.card;for(const k of ['slim','plain','stack','band','wide','lone','line'])b.classList.toggle(k,slim===k);b.style.setProperty('--c',c.toFixed(1)+'px');b.style.setProperty('--k',c.toFixed(1)+'px');for(const n of b.querySelectorAll('.name')){n.style.fontSize='';const w=n.firstChild.offsetWidth;if(w>n.clientWidth)n.style.fontSize=`calc(var(--c)*${(.065*n.clientWidth/w).toFixed(4)})`}return[b.offsetWidth,b.offsetHeight]}
 // where he stands in the picture, with some air
 him(){const w=innerWidth/2,h=innerHeight/2,W=this.A.wield,p=this.F.pos,a=W.at(p.x,p.y+2.15,p.z),b=W.at(p.x,p.y,p.z);if(!a||!b)return[w-60,h-110,w+60,h+60];const k=(b[1]-a[1])*.45;W.body();const B=W.bound;/* his cloak and what he holds, as they are now */return[Math.min(b[0]-k,B[0]-10),Math.min(a[1]-4,B[1]-8),Math.max(b[0]+k,B[2]+10),Math.max(b[1]+8,B[3]+8)]}
 // In a narrow window the things stand under each other or as strips of lines (item-cards.js: stack, band, wide, line), and only where no comparison fits what he holds is left off
 // As large as there is room for, right beside the sheet, off him, off his health and off the bars; never on what the mouse is on. Before it stands over him it grows smaller, goes to his other side, or leaves off pictures
 place(e){const b=this.card,G=rect(this.box),k=parseFloat(this.box.style.getPropertyValue('--q')),iron=[G[0]+EDGE[0]*k,G[1],innerWidth,G[3]],s=rect(e),me=this.him(),hp=rect(document.querySelector('#hp')),num=document.querySelector('#hp .reading'),low=num?[hp[0],Math.min(hp[1],rect(num)[1]),Math.max(hp[2],rect(num)[2]),hp[3]]:hp/* with the number over it */,roof=document.body.classList.contains('side')?iron[1]:Math.max(8,...(this.A.wield.crown||[]).map(g=>g[3]+4)),w=innerWidth,h=innerHeight,note=!!b.querySelector('.note'),base=cl(h*.38,240,560),two=b.querySelectorAll('.ic').length>1;let best=null;
  for(const [i,[z,slim]] of (note?[[1]]:[[1],[.88],[.76],[.66],[.76,'slim'],[.62,'slim'],[.76,'plain'],[.62,'plain'],[.62,'stack'],[.62,'band'],[.62,'wide'],[.76,'lone'],[.55,'lone'],[.62,'line']]).entries()){const [cw,ch]=this.scale(base*z,slim),mid=cl((s[1]+s[3])/2-ch*.45,roof,Math.max(roof,h-8-ch));for(const x of [iron[0]-10-cw,me[0]-10-cw,me[2]+10,s[0]-12-cw,s[2]+12,8,w-8-cw])for(const y of [mid,h-8-ch,roof,me[1]-8-ch,me[3]+8,iron[1]-8-ch,s[1]-10-ch,s[3]+10,...(LINES[slim]||w<900?[low[1]-4-ch]:[])]){if(x<4||y<4||x+cw>w-4||y+ch>h-4)continue;const c=[x,y,x+cw,y+ch];if(cut(c,[s[0]-4,s[1]-4,s[2]+4,s[3]+4]))continue;const cost=cut(c,me)*3+(LINES[slim]||w<900?cut(c,low)*12:cut(c,hp)*3)+(y<roof-.5?LINES[slim]?16000:6000:0)+(note?0:cut(c,iron)*.06)+Math.abs(y+ch*.45-(s[1]+s[3])/2)*.8+(note?Math.abs(x+cw/2-(s[0]+s[2])/2)*3:Math.max(0,iron[0]-10-cw-x)*3)+i*150+(slim?600:0)+(LINES[slim]||0)+(two&&(slim==='lone'||slim==='line')?ALONE:0);if(!best||cost<best.cost)best={cost,x,y,z,slim}}}
  if(!best){this.scale(base*.55,note?undefined:'line');best={x:4,y:roof}}else this.scale(base*best.z,best.slim);b.style.transform=`translate(${Math.round(best.x)}px,${Math.round(best.y)}px)`;b.classList.add('on')}

 /* ---- the mouse ---- */
 // Clicked: out of the bag into the hand of that button, a relic to his belt; out of a slot into the bag. Dragged: from anywhere to anywhere, and out of the bag past the sheet onto the ground. No event of the canvas is held back, and none that says a button or key was let go
 mouse(){const G=this.box,on=t=>t?.closest?.('#inventory .at')||null;/* no word is marked, no picture dragged by the browser */G.addEventListener('mousedown',e=>{e.preventDefault();const s=on(e.target);this.drag=null;if(e.button!==0&&e.button!==2||!s)return;this.down={s,b:e.button,x:e.clientX,y:e.clientY,o:this.has(s)}});G.addEventListener('dragstart',e=>e.preventDefault());
  addEventListener('mousemove',e=>{if(!this.on)return;this.mx=e.clientX;this.my=e.clientY;const d=this.down;if(d&&!this.drag&&d.o&&d.b===0&&Math.hypot(e.clientX-d.x,e.clientY-d.y)>7)this.lift(d);if(this.drag)this.ghost.style.transform=`translate(${e.clientX}px,${e.clientY}px) translate(-50%,-50%)`;this.over(on(e.target))},true);
  addEventListener('mouseup',e=>{const d=this.down,g=this.drag;if(!d||e.button!==d.b)return;this.down=null;if(!this.on)return;const s=on(e.target);if(g){this.let();this.lay(g,s,!!e.target.closest?.('#inventory'))}else if(s===d.s)this.click(s,d)},true);
  document.documentElement.addEventListener('mouseleave',()=>this.over(null));addEventListener('blur',()=>{this.let();this.over(null)})}
 // the things under a mouse that rests can change; where it is itself cannot
 round(){if(this.drag&&!this.same(this.drag))this.let()}
 same({s,o}){return this.has(s)?.thing===o.thing}
 click(s,d){const A=this.A,o=this.has(s),k=s.dataset.slot;/* it is another thing by now: he took something up in the same moment */if(o?.thing!==d.o?.thing)return;if(!o){return}
  if(k)return this.done(BAG.stow(A,k));this.done(BAG.equip(A,+s.dataset.cell,o.kind==='relic'?'relic':d.b===2?'r':'l'))}
 lift(d){this.drag=d;const g=this.ghost,o=d.o,k=parseFloat(this.box.style.getPropertyValue('--q'));const pic=this.icon(o);g.style.backgroundImage=pic?`url(${pic})`:'none';g.textContent=pic?'':o.name;g.classList.toggle('named',!pic);g.classList.toggle('barred',o.usable===false);g.style.width=g.style.height=104*k+'px';g.classList.toggle('cloth',o.kind==='relic');g.classList.add('on');d.s.classList.add('from');const c=d.s.dataset.cell;for(const [n,e] of Object.entries(this.slots))e.classList.toggle('may',c!==undefined&&!BAG.can(this.A,+c,n));this.over(null)}
 let(){this.down=null;if(!this.drag)return;this.drag.s.classList.remove('from');this.drag=null;this.ghost.classList.remove('on');for(const e of Object.values(this.slots))e.classList.remove('may')}
 lay(g,to,inside){const A=this.A,{s:from,o}=g,a=from.dataset,b=to?.dataset;if(!this.same(g)||to===from)return;
  if(!to)return a.cell!==undefined&&!inside?this.done(BAG.drop(A,+a.cell)):undefined;/* past everything, but on the iron: he thought better of it */
  if(a.cell!==undefined)return this.done(b.cell!==undefined?BAG.move(A,+a.cell,+b.cell):BAG.equip(A,+a.cell,b.slot));
  if(b.cell===undefined){/* from hand to hand there is no one move in the rules */return this.say('Put it in the bag first')}
  /* onto a full cell: that thing comes out into this slot, and what was there takes its place, if it may */if(this.held[+b.cell])return this.done(BAG.equip(A,+b.cell,a.slot));this.done(BAG.stow(A,a.slot,+b.cell))}
 done(r){if(r?.ok){this.key=null;this.write();this.hush()}else if(r)this.say(r.why)}
 say(t){if(!t)return;this.why.textContent=t;this.why.classList.add('on');clearTimeout(this.sayT);this.sayT=setTimeout(()=>this.hush(),2200)}
 hush(){clearTimeout(this.sayT);this.why.classList.remove('on')}
}
const go=()=>window.FIGHT?.ready?window.ARMS&&(window.SHEET=new Sheet(FIGHT,ARMS)):setTimeout(go,100);go();
