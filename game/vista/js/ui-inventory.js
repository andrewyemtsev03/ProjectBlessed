// What he holds, wears and carries, in one low band along the foot of the window, between his health and his relic: I opens and closes it, Escape closes it. The fight goes on above it; every key stays the fight's. Only a click on the band itself is not a stroke.
// Loaded by gpu-fight.html after fight-arms.js. Needs FIGHT and ARMS, and changes nothing in them. It shows what is there (ARMS.hands, ARMS.skills.relic) and asks the bag for the rest (BAG, below). No rule stands in here: whether something can be done, and why not, the bag says.
//   window.SHEET       the band: open(), close(), on (is it open), say(words), box (#inventory), at(slot) and cell(i): the elements
//   body.sheet         while it is open. --band: how much of the foot of the window it takes, in pixels
// The layout is design/approved/inventory-belt-layout.png: eight slots in a row, then the bag, two rows of eighteen (size(): what becomes of it where that is too wide). How it looks stands in SKIN and nowhere else.
// The pictures: assets/ui/items/ (tools/vista/ui/items.mjs, painted), and the older ones of tools/vista/ui/make.mjs for what has none there yet. The test: tools/vista/fight/inventory-ui.mjs
import {CSS as CARDS,rarityColor,tierLabel,weaponCard,relicCard,carried} from './item-cards.js';import {CELLS} from './inventory.js';import {ITEMS,SIZES} from '../assets/ui/items/index.js';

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
};
const HERE=new URL('../assets/ui/',import.meta.url),art=n=>new URL(n+'.webp',HERE).href;
/* ==== THE SKIN ==== all of its surface: change these, and nothing of the layout or of what it does. A painted ground goes into --ground (url(...) center/100% 100%) or, as a frame that keeps its corners whatever the size of the band, into --frame (a whole border-image) with --frame-out (how far it reaches past the band). Lengths may use --c, the side of a cell */
const SKIN=`#inventory{
--ground:linear-gradient(#1b1714f2,#0d0b0af7);--ground-line:0 0 0 1px #050404,inset 0 0 0 1px #57493680,0 6px 22px #000a;--ground-round:3px;--frame:none;--frame-out:0px;
--rule:linear-gradient(transparent,#6b5a42 18% 82%,transparent);
--cell:radial-gradient(circle at 50% 48%,#3d362e,#1a1613 76%);--slot:radial-gradient(ellipse at 50% 48%,#433b32,#1a1613 78%);--line:#6e5e47;--round:0px;
--ink:#d8ccb0;--faint:#a3977d;--look:#e0b15e;--hint:grayscale(.9) sepia(.25) brightness(1.05);--hint-strength:.42;
--why:linear-gradient(#2c2219,#14100d);--why-ink:#e59a80;--time:#d9ad62}`;
const NAME={l:'Left hand',r:'Right hand',relic:'Relic',head:'Head',chest:'Chest',hands:'Hands',legs:'Legs',boots:'Boots'},LABEL={...NAME,l:'Left',r:'Right'},ARMOUR=['head','chest','hands','legs','boots'];
const TURNED=new Set(['dagger','longsword']);/* the older pictures of these point to the lower left; the painted ones all to the upper right */

const LINES={stack:900,band:1200,wide:1200,lone:900,line:2400},ALONE=9000;/* what it costs to give up the pictures, and what he holds */
const CSS=CARDS.replaceAll('#itemcard','#sheetcard')/* the cards of js/item-cards.js, word for word, for a box of our own: #itemcard belongs to the names on the ground */+SKIN+`
#sheetcard{z-index:9}
#inventory{position:fixed;left:50%;z-index:8;box-sizing:border-box;display:flex;align-items:flex-end;justify-content:center;padding:var(--pad);gap:var(--pad);background:var(--ground);box-shadow:var(--ground-line);border-radius:var(--ground-round);font-family:Grenze,Georgia,serif;font-weight:500;color:var(--ink);text-shadow:0 1px 2px #000,0 0 3px #000;visibility:hidden;opacity:0;transform:translate(-50%,14px);transition:opacity .12s ease-in,transform .12s ease-in,visibility 0s .12s;pointer-events:none;user-select:none;-webkit-user-select:none;cursor:default}
#inventory.on{visibility:visible;opacity:1;transform:translate(-50%,0);transition:opacity .14s ease-out,transform .16s ease-out;pointer-events:auto}
#inventory:before{content:"";position:absolute;inset:calc(var(--frame-out)*-1);border:solid transparent;border-image:var(--frame);pointer-events:none}
#inventory.high{flex-direction:column;align-items:center}#inventory .gear{display:flex;gap:var(--gap)}#inventory .rule{align-self:stretch;width:1px;background:var(--rule)}#inventory.high .rule{display:none}
#inventory .gear label{display:block;height:var(--label);text-align:center;font-size:var(--words);line-height:1;white-space:nowrap;color:var(--ink)}#inventory .gear .worn label{color:var(--faint)}
#inventory .bag{display:grid;grid-template-columns:repeat(var(--cols),var(--c));grid-auto-rows:var(--c)}
#inventory .at{position:relative;border-radius:var(--round);background:var(--cell);box-shadow:0 0 0 .5px var(--line),inset 0 0 0 .5px var(--line)}#inventory .gear .at{width:var(--sw);height:var(--sh);background:var(--slot);box-shadow:inset 0 0 0 1px var(--line)}
#inventory .at.ranked:before{content:"";position:absolute;bottom:2px;left:26%;width:48%;height:max(2px,calc(var(--c)*.04));background:var(--tier);box-shadow:0 0 2px #000,0 0 3px #000;z-index:1;pointer-events:none}#inventory .relic.waits:before{display:none}/* there the time runs along the foot */
#inventory .at i{position:absolute;inset:2% 2% 6%;background:center/contain no-repeat;pointer-events:none}
#inventory .at .thing{filter:drop-shadow(1px 2px 2px #000c)}#inventory .at .turned{transform:rotate(180deg);filter:drop-shadow(-1px -2px 2px #000c)}#inventory .at .cloth{mix-blend-mode:screen;filter:none;inset:5% 7% 11%}
#inventory .at .second{filter:grayscale(.75) brightness(.55);opacity:.5}/* not to be used in this place: its picture, or its name, and its tier alike */#inventory .at.barred :is(.thing,b),#inventory .at.barred:before{filter:grayscale(.85) brightness(.6)}
#inventory .at .hint{inset:8%;opacity:var(--hint-strength);filter:var(--hint)}
/* pointed at, or something is being carried over it */#inventory .at:after{content:"";position:absolute;inset:0;border-radius:inherit;pointer-events:none;box-shadow:inset 0 0 0 max(1.5px,calc(var(--c)*.035)) var(--look);opacity:0;transition:opacity .1s;z-index:2}#inventory .at.look:after,#inventory .at.may:after{opacity:1}#inventory .at.may:not(.look):after{opacity:.45}#inventory .at.from i{opacity:.25}
/* a thing without a picture goes by its name */#inventory .at :is(b,s){position:absolute;inset:0;display:flex;align-items:center;justify-content:center;text-align:center;text-decoration:none;font-weight:500;font-size:max(11px,calc(var(--c)*.245));line-height:1.05;color:var(--ink);pointer-events:none}#inventory.tight .cell b{display:block;inset:50% 0 auto;transform:translateY(-50%);font-size:0;line-height:1}#inventory.tight .cell b:first-letter{font-size:17px}
/* the relic: dark while it waits, the seconds over it, and along its foot the time that is over. The glass in the corner shows the same in full */
#inventory .relic.waits .pic{filter:grayscale(.6) brightness(.62)}#inventory .relic s{padding:0 4%}#inventory .relic.waits s{opacity:.35}#inventory .relic .line{inset:auto 1px 1px;height:max(2px,calc(var(--c)*.06));background:var(--time);transform-origin:0;transform:scaleX(calc(1 - var(--part,0)));display:none}#inventory .relic.waits .line{display:block}#inventory .relic em{position:absolute;inset:0;display:none;align-items:center;justify-content:center;font-style:normal;font-size:max(17px,calc(var(--c)*.5));line-height:1;color:#fff2d7;text-shadow:0 0 2px #000,0 2px 4px #000,0 0 10px #000,0 0 14px #000;pointer-events:none}#inventory .relic.waits em{display:flex}
/* why not, over the band */#inventory .why{position:absolute;left:50%;bottom:calc(100% + 8px);transform:translateX(-50%);width:max-content;max-width:92%;padding:.22em .9em .34em;font-size:clamp(15px,2vh,26px);line-height:1.1;text-align:center;color:var(--why-ink);background:var(--why);box-shadow:0 0 0 1px #050404,inset 0 0 0 1px var(--line),0 2px 6px #000a;opacity:0;transition:opacity .25s;pointer-events:none;z-index:3}#inventory .why.on{opacity:1;transition:none}
#sheetdrag{position:fixed;left:0;top:0;z-index:10;pointer-events:none;background:center/contain no-repeat;filter:drop-shadow(0 4px 6px #000c);display:none}#sheetdrag.on{display:block}#sheetdrag.turned{scale:-1 -1}#sheetdrag.cloth{border-radius:50%;filter:none}/* one that has no picture goes by its name */#sheetdrag.named{display:none;align-items:center;justify-content:center;text-align:center;font:500 max(12px,1.6vh)/1.05 Grenze,Georgia,serif;color:#e0d4b7;text-shadow:0 1px 2px #000,0 0 4px #000}#sheetdrag.named.on{display:flex}#sheetdrag.barred{filter:grayscale(.85) brightness(.6)}
/* what stands at the foot of the window gives way: the names of his weapons, the keys of the page, and what the fight says goes above the band */
body.sheet :is(#hands,#panel),body.sheet.over #keys,body.sheet:has(#sheetcard.on) :is(#keys,#cards,#say){visibility:hidden}body.sheet #fight.vitals #say{top:auto;bottom:calc(var(--band) + 14px)}
.bare #inventory,.bare #sheetdrag{display:none!important}
@media(prefers-reduced-motion:reduce){#inventory{transform:translate(-50%,0);transition:none!important}}`;

const cl=(x,a,b)=>Math.max(a,Math.min(b,x)),cut=(a,b)=>Math.max(0,Math.min(a[2],b[2])-Math.max(a[0],b[0]))*Math.max(0,Math.min(a[3],b[3])-Math.max(a[1],b[1])),rect=e=>{const r=e.getBoundingClientRect();return[r.left,r.top,r.right,r.bottom]};
class Sheet{
 constructor(F,A){this.F=F;this.A=A;this.on=false;this.now=null/* what the mouse is on */;this.drag=null;this.key=null;const s=document.createElement('style');s.textContent=CSS;document.head.append(s);
  const e=this.box=document.createElement('div');e.id='inventory';e.setAttribute('role','dialog');e.setAttribute('aria-label','Inventory');e.innerHTML=`<div class="gear">${Object.entries(LABEL).map(([k,n])=>`<div class="${ARMOUR.includes(k)?'worn':'held'}"><label>${n}</label><div class="at ${k==='relic'?'relic none':ARMOUR.includes(k)?'':'hand'}" data-slot="${k}">${ARMOUR.includes(k)?`<i class="hint" style="background-image:url(${art('hint-'+k)})"></i>`:''}</div></div>`).join('')}</div><div class="rule"></div><div class="bag">${Array.from({length:CELLS},(_,i)=>`<div class="at cell" data-cell="${i}"></div>`).join('')}</div><div class="why" role="status"></div>`;document.body.append(e);
  this.why=e.querySelector('.why');this.slots=Object.fromEntries([...e.querySelectorAll('[data-slot]')].map(n=>[n.dataset.slot,n]));this.bag=[...e.querySelectorAll('.cell')];
  this.card=document.createElement('div');this.card.id='sheetcard';this.ghost=document.createElement('div');this.ghost.id='sheetdrag';document.body.append(this.card,this.ghost);
  /* fetched before it is asked for */this.keep=[...ARMOUR.map(k=>'hint-'+k),...ITEMS.map(id=>'items/'+id),...Object.keys(A.kit.weapons).filter(id=>!ITEMS.includes(id)).map(id=>'weapon-'+id)].map(n=>{const i=new Image();i.src=art(n);i.decode().catch(()=>console.warn('ui-inventory: no picture '+n));return i});this.size();
  A.on(k=>{if(k==='bag'||k==='took'||k==='laid'||k==='relic took'){this.key=null;/* at once, not a picture later: the next click may come before that. (In the middle of a change only the bag's own word, the last, is waited for) */if(this.on&&(k==='bag'||!BAG.there(A)))this.write()}});this.keys();this.mouse();addEventListener('resize',()=>{if(this.on){this.size();this.over(null)}})}
 at(slot){return this.slots[slot]}
 cell(i){return this.bag[i]}
 // he stands, he is looked at from above, and there is something on the glass
 get may(){const F=this.F;return!!F.ready&&F.rig.mode==='game'&&!F.fallen&&!document.body.classList.contains('bare')}
 keys(){addEventListener('keydown',e=>{if(e.repeat||e.ctrlKey||e.metaKey||e.altKey)return;if(e.code==='KeyI')this.on?this.close():this.open();else if(e.code==='Escape'&&this.on)this.drag?this.let():this.close()})}
 open(){if(this.on||!this.may)return false;this.on=true;this.key=null;this.size();this.write();this.box.classList.add('on');document.body.classList.add('sheet');const loop=()=>{if(!this.on)return;if(!this.may)return this.close();this.write();this.round();requestAnimationFrame(loop)};requestAnimationFrame(loop);return true}
 close(){if(!this.on)return;this.on=false;this.let();this.over(null);this.hush();this.box.classList.remove('on');document.body.classList.remove('sheet','over')}

 /* ---- how large, and where ---- */
 // Between the two glasses, eight slots and beside them the bag, two rows of eighteen. Where a cell of that would be too small to see anything in it, the slots stand above the bag, there or above the glasses, with as many cells in a row as leave them largest: 18, 12 or 9. It never comes up to where he stands
 size(){const w=innerWidth,h=innerHeight,G=this.box,D=document,R=q=>{const r=D.querySelector(q)?.getBoundingClientRect();return r?.width?r:null},hp=R('#hp'),so=R('#socket'),num=[R('#hp .reading'),R('#socket .reading')].filter(Boolean),side=Math.max(hp?hp.right:0,so?w-so.left:0,8),foot=Math.round(cl(h*.017,6,26)),pad=Math.round(cl(h*.0105,6,16)),gap=Math.max(2,Math.round(h*.0037)),words=cl(h*.0157,14,23),label=Math.round(words*1.3),top=Math.min(h-8,...[hp,so,...num].filter(Boolean).map(r=>r.top)),most=h/2-Math.max(60,Math.min(h,w)*.12),free=w-2*(side+4);let best=null;
  /* beside each other: 18 cells, 8 slots a little wider than a cell and as high as leaves the bag and them on one foot */const c1=Math.floor(Math.min((free-4*pad-1-7*gap)/27.6,h*.06));if(c1>=30)best={c:c1,cols:18,sw:Math.floor(c1*1.2),sh:2*c1-label,foot};
  else for(const over of [false,true])for(const cols of [18,12,9]){const wide=(over?w-12:free)-2*pad,c=Math.floor(Math.min(wide/cols,46,h*.075)),rows=CELLS/cols,sw=Math.floor(Math.min((Math.max(wide*.9,cols*c)-7*gap)/8,c*1.3,60)),sh=Math.min(sw,Math.round(c*1.25)),at=over?h-top+6:foot,high=rows*c+sh+label+3*pad;if(c<14||sw<24)continue;const worth=Math.min(c,40)-(over?5:0)-(at+high)/h*22-(sw<34?(34-sw)*1.2/* its word needs room */:0)-(at+high>most?100+(at+high-most)*.2:0);if(!best||worth>best.worth)best={worth,c,cols,sw,sh,foot:at,high:true,over}}
  best??={c:20,cols:12,sw:28,sh:28,foot,high:true};this.c=best.c;for(const [n,v] of [['c',best.c],['sw',best.sw],['sh',best.sh],['pad',pad],['gap',gap],['label',label],['words',words]])G.style.setProperty('--'+n,v+'px');G.style.setProperty('--cols',best.cols);G.style.bottom=best.foot+'px';G.classList.toggle('high',!!best.high);G.classList.toggle('tight',best.c<44)/* no word fits in a cell */;D.body.classList.toggle('over',!!best.over&&this.on);this.key=null;
  /* the row of the fights, his name and his bar, or her two: they come and go in one place, and no card stands there */this.roof=8;for(const e of D.querySelectorAll('#foes,#foe,#two .bar')){const r=e.getBoundingClientRect();if(r.height)this.roof=Math.max(this.roof,r.bottom+8)}
  D.body.style.setProperty('--band',Math.ceil(best.foot+G.offsetHeight)+'px')}

 /* ---- what there is ---- */
 // what stands in a slot or a cell, one shape for both: {kind,id,uid,name,two,thing,usable,why} or null
 has(e){if(!e)return null;const A=this.A;if(e.dataset.cell!==undefined)return this.held?.[+e.dataset.cell]||null;const k=e.dataset.slot,H=A.hands,R=A.skills.relic;if(k==='l'||k==='r'){const t=H[k].thing,w=t&&A.kit.weapons[t.id];return t?{kind:'weapon',id:t.id,uid:t.uid,name:w.name,two:w.hands==='two',usable:true,thing:t}:null}
  if(k==='relic'&&R.held)return{kind:'relic',id:R.held.id,uid:R.held.uid,name:R.relic?.name,usable:true,thing:R.held};return null}
 // the picture of it, for a place px wide: the painted one, or the older. The older ones of the relics lie on black cloth (relic-cards.js)
 icon(o,px=this.c||48){if(ITEMS.includes(o.id)){const n=px*(devicePixelRatio||1),s=SIZES.find(s=>s>=n*.98)||SIZES.at(-1);return art('items/'+o.id+(s===SIZES.at(-1)?'':'-'+s))}return o.kind==='relic'?this.A.bears?.cards.pic(o.id)?.icon||null:art('weapon-'+o.id)}
 look(o){return ITEMS.includes(o.id)?'':o.kind==='relic'?' cloth':TURNED.has(o.id)?' turned':''}
 write(){const A=this.A,H=A.hands,R=A.skills.relic,E=this.slots,rel=R.held&&{kind:'relic',id:R.held.id},px=parseFloat(this.box.style.getPropertyValue('--sw')),pic=rel&&this.icon(rel,px),key=[H.l.thing?.uid,H.r.thing?.uid,H.two,R.held?.uid,!!pic].join();
  if(key!==this.key){this.key=key;for(const h of ['l','r']){const o=this.has(E[h]),second=o&&H.two&&h==='r',p=o&&this.icon(o,px);this.put(E[h],o&&!p?`<s>${o.name}</s>`:o?`<i class="thing${this.look(o)}${second?' second':''}" style="background-image:url(${p})"></i>`:'');E[h].setAttribute('aria-label',NAME[h]+': '+(o?o.name:'empty'))}
   const e=E.relic;e.classList.toggle('none',!R.held);this.put(e,R.held?`${pic?`<i class="thing pic${this.look(rel)}" style="background-image:url(${pic})"></i>`:/* one that has no painted card */`<s>${R.relic.name}</s>`}<i class="line"></i><em></em>`:'');e.setAttribute('aria-label','Relic: '+(R.held?R.relic.name:'empty'));this.part=this.secs=null;
   this.held=BAG.cells(A);
   for(const el of [E.l,E.r,E.relic,...this.bag]){
    const o=this.has(el);
    el.classList.toggle('ranked',!!o);el.classList.toggle('barred',o?.usable===false);
    if(o)el.style.setProperty('--tier',rarityColor(o.kind,o.id,o.thing));
    else el.style.removeProperty('--tier');
   }
   let waits=false;this.bag.forEach((c,i)=>{const o=this.held[i],p=o&&this.icon(o);if(o?.kind==='relic'&&!p&&A.bears.cards.entry(o.id)?.card)waits=true;const html=p?`<i class="thing${this.look(o)}" style="background-image:url(${p})"></i>`:o?`<b>${o.name}</b>`:'';if(c.html!==html)c.innerHTML=c.html=html;c.setAttribute('aria-label',o?o.name:'empty')});if(waits)this.key=null/* its picture is still on its way */;
   if(this.now)this.over(this.now,true)}
  const n=R.held?Math.ceil(R.left):0,p=R.held?R.part.toFixed(3):0;if(p!==this.part){this.part=p;E.relic.style.setProperty('--dry',((1-p)*100).toFixed(1)+'%');E.relic.style.setProperty('--part',1-p)}if(n!==this.secs){this.secs=n;E.relic.classList.toggle('waits',n>0);const em=E.relic.querySelector('em');if(em)em.textContent=n||'';if(this.now&&this.has(this.now)?.kind==='relic')this.over(this.now,true)}}
 put(e,html){e.innerHTML=html}

 /* ---- the card above the band ---- */
 over(e,again=false){if(e===this.now&&!again)return;this.now?.classList.remove('look');this.now=e;const b=this.card;if(!e||!this.on||this.drag){if(e)e.classList.add('look');b.classList.remove('on');return}e.classList.add('look');const html=this.words(e);if(!html){b.classList.remove('on');b.html='';return}if(html!==b.html||!b.classList.contains('on')){b.innerHTML=b.html=html;this.place(e)}}
 words(e){const A=this.A,o=this.has(e),k=e.dataset.slot;if(!o){if(!k)return'';/* in the slots for armour there is nothing yet, whatever he does */return`<div class="ic note"><div class="whose">${NAME[k]}</div><div class="words"><p>${ARMOUR.includes(k)?'Nothing yet':k==='relic'?'No relic':'Empty hand'}</p></div></div>`}
  if(k){if(o.kind==='relic')return relicCard(A,o.thing,{whose:'You carry'});const H=A.hands,one=k==='l'?{l:{thing:null},r:H.r}:{l:H.l,r:{thing:null}};/* with himself he makes no pair */return weaponCard(Object.create(A,{hands:{value:{kit:H.kit,two:H.two,...one}}}),o.id,{thing:o.thing,whose:H.two?'In both hands':'In your '+NAME[k].toLowerCase()})}
  /* a thing this fight does not know still has its name, and why */const plain=()=>`<div class="ic note"><div class="whose">In your bag</div><div class="words">${tierLabel(o.kind,o.id,o.thing)}<p>${o.name}</p></div></div>`,C=A.bears.cards;let c=plain();if(o.kind==='relic'?C.entry(o.id):A.kit.weapons[o.id])c=o.kind==='relic'?relicCard(A,o.thing,{whose:'In your bag'}):weaponCard(A,o.id,{thing:o.thing,whose:'In your bag'});if(o.usable===false)return c.replace(/<\/div><\/div>$/,`<p class="not">${o.why||''}</p></div></div>`);return carried(A,o.thing)+c}
 scale(c,slim){const b=this.card;for(const k of ['slim','plain','stack','band','wide','lone','line'])b.classList.toggle(k,slim===k);b.style.setProperty('--c',c.toFixed(1)+'px');b.style.setProperty('--k',c.toFixed(1)+'px');for(const n of b.querySelectorAll('.name')){n.style.fontSize='';const w=n.firstChild.offsetWidth;if(w>n.clientWidth)n.style.fontSize=`calc(var(--c)*${(.065*n.clientWidth/w).toFixed(4)})`}return[b.offsetWidth,b.offsetHeight]}
 // where he stands in the picture, with some air
 him(){const w=innerWidth/2,h=innerHeight/2,W=this.A.wield,p=this.F.pos,a=W.at(p.x,p.y+2.15,p.z),b=W.at(p.x,p.y,p.z);if(!a||!b)return[w-60,h-110,w+60,h+60];const k=(b[1]-a[1])*.45;W.body();const B=W.bound;/* his cloak and what he holds, as they are now */return[Math.min(b[0]-k,B[0]-10),Math.min(a[1]-4,B[1]-8),Math.max(b[0]+k,B[2]+10),Math.max(b[1]+8,B[3]+8)]}
 // In a narrow window the things stand under each other or as strips of lines (item-cards.js: stack, band, wide, line), and only where no comparison fits what he holds is left off
 // As large as there is room for, above the band and over what the mouse is on, off him, off both glasses and off the bars. Before it stands over him it goes to his side, grows smaller, or leaves off pictures
 place(e){const b=this.card,G=rect(this.box),s=rect(e),me=this.him(),R=q=>{const e=document.querySelector(q);return e&&e.getBoundingClientRect().width?rect(e):null},glass=['#hp','#socket'].map(q=>{const r=R(q),n=R(q+' .reading');return r&&(n?[Math.min(r[0],n[0]),Math.min(r[1],n[1]),Math.max(r[2],n[2]),r[3]]:r)/* with the number over it */}).filter(Boolean),roof=Math.max(this.roof,...(this.A.wield.crown||[]).map(g=>g[3]+4)),w=innerWidth,h=innerHeight,note=!!b.querySelector('.note'),base=cl(h*.38,240,560),two=b.querySelectorAll('.ic').length>1,mid=(s[0]+s[2])/2,foot=G[1]-10;let best=null;
  for(const [i,[z,slim]] of (note?[[1]]:[[1],[.88],[.76],[.66],[.76,'slim'],[.62,'slim'],[.76,'plain'],[.62,'plain'],[.62,'stack'],[.62,'band'],[.62,'wide'],[.76,'lone'],[.55,'lone'],[.62,'line']]).entries()){const [cw,ch]=this.scale(base*z,slim);for(const x of [cl(mid-cw/2,8,Math.max(8,w-8-cw)),me[0]-10-cw,me[2]+10,...glass.flatMap(g=>[g[2]+8,g[0]-8-cw]),8,w-8-cw])for(const y of [foot-ch,...glass.map(g=>g[1]-4-ch),me[1]-8-ch,me[3]+8,roof]){if(x<4||y<4||x+cw>w-4||y+ch>foot+.5)continue;const c=[x,y,x+cw,y+ch],cost=cut(c,me)*6+glass.reduce((n,g)=>n+cut(c,g)*12,0)+(y<roof-.5?16000:0)+Math.abs(x+cw/2-mid)*1.2+(foot-ch-y)*.8+i*150+(slim?600:0)+(LINES[slim]||0)+(two&&(slim==='lone'||slim==='line')?ALONE:0);if(!best||cost<best.cost)best={cost,x,y,z,slim}}}
  if(!best){const [,ch]=this.scale(base*.55,note?undefined:'line');best={x:4,y:Math.max(4,foot-ch)}}else this.scale(base*best.z,best.slim);b.style.transform=`translate(${Math.round(best.x)}px,${Math.round(best.y)}px)`;b.classList.add('on')}

 /* ---- the mouse ---- */
 // Clicked: out of the bag into the hand of that button, a relic to his belt; out of a slot into the bag. Dragged: from anywhere to anywhere, and out of the bag past the band onto the ground. No event of the canvas is held back, and none that says a button or key was let go
 mouse(){const G=this.box,on=t=>t?.closest?.('#inventory .at')||null;/* no word is marked, no picture dragged by the browser */G.addEventListener('mousedown',e=>{e.preventDefault();const s=on(e.target);this.drag=null;if(e.button!==0&&e.button!==2||!s)return;this.down={s,b:e.button,x:e.clientX,y:e.clientY,o:this.has(s)}});G.addEventListener('dragstart',e=>e.preventDefault());
  addEventListener('mousemove',e=>{if(!this.on)return;this.mx=e.clientX;this.my=e.clientY;const d=this.down;if(d&&!this.drag&&d.o&&d.b===0&&Math.hypot(e.clientX-d.x,e.clientY-d.y)>7)this.lift(d);if(this.drag)this.ghost.style.transform=`translate(${e.clientX}px,${e.clientY}px) translate(-50%,-50%)`;this.over(on(e.target))},true);
  addEventListener('mouseup',e=>{const d=this.down,g=this.drag;if(!d||e.button!==d.b)return;this.down=null;if(!this.on)return;const s=on(e.target);if(g){this.let();this.lay(g,s,!!e.target.closest?.('#inventory'))}else if(s===d.s)this.click(s,d)},true);
  document.documentElement.addEventListener('mouseleave',()=>this.over(null));addEventListener('blur',()=>{this.let();this.over(null)})}
 // the things under a mouse that rests can change; where it is itself cannot
 round(){if(this.drag&&!this.same(this.drag))this.let()}
 same({s,o}){return this.has(s)?.thing===o.thing}
 click(s,d){const A=this.A,o=this.has(s),k=s.dataset.slot;/* it is another thing by now: he took something up in the same moment */if(o?.thing!==d.o?.thing)return;if(!o){return}
  if(k)return this.done(BAG.stow(A,k));this.done(BAG.equip(A,+s.dataset.cell,o.kind==='relic'?'relic':d.b===2?'r':'l'))}
 lift(d){this.drag=d;const g=this.ghost,o=d.o,k=Math.round(this.c*1.4),pic=this.icon(o,k);g.style.backgroundImage=pic?`url(${pic})`:'none';g.textContent=pic?'':o.name;g.classList.toggle('named',!pic);g.classList.toggle('barred',o.usable===false);g.style.width=g.style.height=k+'px';for(const n of ['cloth','turned'])g.classList.toggle(n,!!pic&&this.look(o)===' '+n);g.classList.add('on');d.s.classList.add('from');const c=d.s.dataset.cell;for(const [n,e] of Object.entries(this.slots))e.classList.toggle('may',c!==undefined&&!BAG.can(this.A,+c,n));this.over(null)}
 let(){this.down=null;if(!this.drag)return;this.drag.s.classList.remove('from');this.drag=null;this.ghost.classList.remove('on');for(const e of Object.values(this.slots))e.classList.remove('may')}
 lay(g,to,inside){const A=this.A,{s:from,o}=g,a=from.dataset,b=to?.dataset;if(!this.same(g)||to===from)return;
  if(!to)return a.cell!==undefined&&!inside?this.done(BAG.drop(A,+a.cell)):undefined;/* past everything, but on the band: he thought better of it */
  if(a.cell!==undefined)return this.done(b.cell!==undefined?BAG.move(A,+a.cell,+b.cell):BAG.equip(A,+a.cell,b.slot));
  if(b.cell===undefined){/* from hand to hand there is no one move in the rules */return this.say('Put it in the bag first')}
  /* onto a full cell: that thing comes out into this slot, and what was there takes its place, if it may */if(this.held[+b.cell])return this.done(BAG.equip(A,+b.cell,a.slot));this.done(BAG.stow(A,a.slot,+b.cell))}
 done(r){if(r?.ok){this.key=null;this.write();this.hush()}else if(r)this.say(r.why)}
 say(t){if(!t)return;this.why.textContent=t;this.why.classList.add('on');clearTimeout(this.sayT);this.sayT=setTimeout(()=>this.hush(),2200)}
 hush(){clearTimeout(this.sayT);this.why.classList.remove('on')}
}
const go=()=>window.FIGHT?.ready?window.ARMS&&(window.SHEET=new Sheet(FIGHT,ARMS)):setTimeout(go,100);go();
