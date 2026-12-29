// What stands on the card of a thing that lies there: a weapon or a relic. Words and pictures only; when it opens and where it stands is item-hover.js.
//   weaponCard(A,id,{thing,whose})   relicCard(A,thing,{whose,small})   HTML of one card.   weaponRow(A,id,whose,thing): the same weapon small, its card beside its numbers
//   carried(A,thing)            what he has that would be compared with it, HTML or ''
// The numbers are those the fight reckons with (weapons.json through weapons.js: arsenal), nothing is written down twice but CHARGE.
// A new weapon needs its picture: tools/vista/weapon-cards/make.mjs. A relic has the card that relic-cards.js knows (entry, pic); one without a picture gets the plate and its words.
import {metadataFor,rarityFor} from './item-rarity.js';import {gunStats,gunAffixLines} from './gun-affixes.js';
// The bonuses of a gun belong to the thing (t.gunAffixes), never to its id: whoever draws a card passes the thing itself. bonuses(kit,id,t): what the card says of them; a weapon the kit does not know (away) speaks for itself
const bonuses=(kit,id,t)=>kit?.weapons[id]&&!kit.weapons[id].scatter?[]:gunAffixLines(t?.gunAffixes);
/* worn grey, moss, steel, deep violet, blood-gold: a rim on leather and a word on a card */const colors={Common:'#a39b8d',Uncommon:'#84994f',Rare:'#6a94bb',Mythic:'#9777c4',Unique:'#cb8236'};
export const rarityColor=(kind,id,t)=>colors[rarityFor(kind,id,t)];
const escapeText=s=>s.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;');
// What Chaos does with a weapon stands in the kit of the fight (weapons.js: arsenal, kit.chaos out of js/chaos-weapon.js). weapons.json has its damage without that
const chaosOf=(kit,id)=>kit?.weapons[id]?.infusion==='Chaos'&&kit.chaos||null;
// kit: of a weapon, for what its infusion costs. beside: what shares the line of the tier, so that a card is no higher for it: the larger the cards, the sooner what he holds has no room beside them (items.mjs: serpent-items-top-narrow)
const tierName=(rarity,tag='span')=>'<'+tag+' class="tier" style="color:'+colors[rarity]+'">'+rarity+'</'+tag+'>';
export function tierLabel(kind,id,t,kit,beside=''){
 const {rarity,affixes,infusion,uniqueMoves}=metadataFor(kind,id,t);
 const lines=affixes.map(escapeText);
 if(infusion)lines.unshift(infusion+' infused');
 const chaos=kind==='weapon'&&chaosOf(kit,id);
 if(chaos){
  const use=kit.weapons[id].scatter?'shot':'use';
  lines.push('&times;'+chaos.damageMultiplier+' damage, included below','Each '+use+' costs '+chaos.hpCost+' HP','Needs more than '+chaos.hpCost+' HP');
 }
 /* what a relic does stands on its card anyway */if(kind!=='relic')for(const move of uniqueMoves)lines.push('Special move &middot; '+escapeText(move));
 const tier=beside===null?'':tierName(rarity);
 return (beside?'<div class="head">'+tier+beside+'</div>':tier)+
  lines.map(s=>'<span class="property">'+s+'</span>').join(' ')/* a real space: in lines they stand side by side */+' '+(kind==='weapon'?bonuses(kit,id,t).map(s=>'<span class="property bonus">'+escapeText(s)+'</span> ').join(''):'');
}
export const tierCSS=scope=>`${scope} .property{display:block;text-wrap:balance;overflow-wrap:anywhere;line-height:1.15;margin-bottom:.18em;color:#dfcfaf}
${scope} .row .property{max-width:12em;text-align:left}
${scope}.stack:has(.bonus){width:max(calc(var(--c)*2/3),calc(var(--t)*17))}${scope}.stack .row .property{display:inline}${scope}.stack .row .property:not(:last-of-type):after{content:"\\a0\\b7  "}${scope}.stack .row .words>div{text-align:left}${scope} .bonus{color:#d3b6ee;margin-bottom:.1em}${scope} :not(.bonus)+.bonus{margin-top:.4em}${scope} .bonus+dl{margin-top:.4em!important}
${scope} .tier{display:flex;align-items:center;justify-content:center;gap:.45em;font-weight:500;letter-spacing:.06em;line-height:1.15;margin-bottom:.2em}
${scope} .tier:before,${scope} .tier:after{content:"";width:1.25em;height:1px;background:currentColor;opacity:.55}
${scope} .head{display:flex;justify-content:space-between;align-items:baseline;gap:.7em;white-space:nowrap}${scope} .head .tier{margin:0}${scope} .head .tier:before,${scope} .head .tier:after{display:none}${scope} .row .whose{display:flex;justify-content:space-between;align-items:baseline;gap:.4em;padding-left:.45em;padding-right:.45em}${scope} .row .tier{margin:0;font-size:max(14px,.86em);letter-spacing:0}${scope} .row .tier:before,${scope} .row .tier:after{display:none}`;
const HERE=new URL('../',import.meta.url),art=id=>new URL(`assets/weapons/cards/${id}.webp`,HERE).href;
// held down, the left click of this one is another stroke (js/thorn-cleave.js: 64 + 124 to 82 + 144 at its full size after three times .60 s). tools/vista/fight/items.mjs strikes it and compares
export const CHARGE={thornblade:{secs:1.8,damage:[188,226]}};

export const CSS=tierCSS("#itemcard")+`#itemcard{position:fixed;left:0;top:0;z-index:6;font-family:Grenze,Georgia,serif;text-shadow:0 1px 2px #000;display:flex;align-items:flex-end;gap:calc(var(--c)*.045);visibility:hidden;opacity:0;pointer-events:none;will-change:transform;--c:300px;--t:max(14px,calc(var(--c)*.049))}#itemcard.on{visibility:visible;opacity:1;transition:opacity .1s ease-out}
#itemcard .ic{width:max(calc(var(--c)*2/3),calc(var(--t)*9.9));position:relative;text-align:center;flex:none;filter:drop-shadow(0 .5vh 1.2vh #000c)}#itemcard .ic.small{--c:calc(var(--k)*.84)}
#itemcard .slab{position:relative;aspect-ratio:2/3;background:center/100% 100% no-repeat;box-shadow:0 0 0 1px #000}#itemcard .slab.plate{aspect-ratio:auto;height:calc(var(--c)*.158);background-position:50% 98.4%;background-size:100% auto}
#itemcard .name{position:absolute;left:10%;right:10%;top:87%;height:9.6%;display:flex;align-items:center;justify-content:center;white-space:nowrap;font-weight:500;font-size:calc(var(--c)*.066);letter-spacing:.01em;color:#e2d5b4;text-shadow:0 -1px 1px #000,0 1px 2px #000,0 0 6px #000}#itemcard .plate .name{top:18%;height:62%}
#itemcard .whose{font-size:max(15px,calc(var(--c)*.054));line-height:1;padding:.32em 0 .36em;color:#f0e2bf;background:linear-gradient(#2a2622,#14110f);box-shadow:0 0 0 1px #000,inset 0 1px #6d604b}#itemcard .small .whose{color:#c6ba9d}
#itemcard .words{font-size:var(--t);line-height:1.2;color:#e0d4b7;padding:.5em .6em .55em;background:linear-gradient(#17130f,#0c0a08);box-shadow:0 0 0 1px #000,inset 0 0 0 1px #4d4232}#itemcard .small .words{color:#c3b698}
#itemcard p{margin:0;text-wrap:balance}#itemcard p+p,#itemcard dl+p{margin-top:.4em}#itemcard .soft{color:#b8ab8e}#itemcard .not{color:#d08c70}
#itemcard dl{display:grid;grid-template-columns:auto auto;margin:0;text-align:left;row-gap:.12em;column-gap:.5em}#itemcard dt{color:#a99c80}#itemcard dd{margin:0;text-align:right;color:#f0e2bf}#itemcard .small dd,#itemcard .row dd{color:#d3c7aa}#itemcard dt,#itemcard dd{white-space:nowrap}
#itemcard .his{display:flex;flex-direction:column;gap:calc(var(--c)*.03);flex:none}#itemcard .row{width:max-content;align-self:stretch}#itemcard .row .whose{color:#c6ba9d}#itemcard .row .words{display:flex;gap:.6em;align-items:center;color:#c3b698}#itemcard .mini{flex:none;width:calc(var(--t)*4.1);height:calc(var(--t)*6.15);background:center/100% 100% no-repeat;box-shadow:0 0 0 1px #000}#itemcard .row dl{flex:1}#itemcard.slim .mini,#itemcard.plain .mini,#itemcard.lone .ic:not(:last-child),#itemcard.lone .his,#itemcard.least .ic:not(:last-child),#itemcard.least .his,#itemcard.line .ic:not(:last-child),#itemcard.line .his{display:none}#itemcard.slim .row .words>div,#itemcard.plain .row .words>div{flex:1}#itemcard.plain .slab{aspect-ratio:auto;height:calc(var(--c)*.158);background-position:50% 98.4%;background-size:100% auto}#itemcard.plain .slab .name{top:18%;height:62%}#itemcard.stack{flex-direction:column;align-items:stretch;width:calc(var(--t)*9.7)}#itemcard.stack .ic,#itemcard.stack .ic.small{width:auto}#itemcard.stack .mini{display:none}#itemcard.stack .words{padding-left:.42em;padding-right:.42em}#itemcard.stack .row .words>div{flex:1}#itemcard.stack .slab,#itemcard.least .slab{aspect-ratio:auto;height:calc(var(--c)*.158);background-position:50% 98.4%;background-size:100% auto}#itemcard.stack .slab .name,#itemcard.least .slab .name{top:18%;height:62%}#itemcard .row p{color:#ddd0ae;text-align:left;font-size:1.08em;margin-bottom:.1em}
/* in lines: whose it is, its name, its rank and all its numbers run on like a sentence, each thing a strip of its own. Names lie side by side and leave low gaps where no column fits (items.mjs: serpent-items-menu-narrow, -top-tiny) */
#itemcard:is(.band,.wide,.line){flex-direction:column;align-items:stretch;gap:1px;width:min(100vw - 16px,calc(var(--t)*24.5))}#itemcard.wide{width:min(100vw - 16px,calc(var(--t)*44.5))}#itemcard:is(.band,.wide,.line) .his{gap:1px}
#itemcard:is(.band,.wide,.line) .ic,#itemcard:is(.band,.wide,.line) .ic.small{width:auto;text-align:left;font-size:var(--t);line-height:1.02;padding:.02em .3em .2em;background:linear-gradient(#17130f,#0c0a08);box-shadow:0 0 0 1px #000,inset 0 0 0 1px #4d4232}
#itemcard:is(.band,.wide,.line) .mini{display:none}#itemcard:is(.band,.wide,.line) :is(.whose,.slab,.name,.words,.head,.tier,.property,.words>div,.words p,dl,dt,dd),#itemcard:is(.band,.wide,.line) .row :is(.whose,.words){display:inline;position:static;margin:0;padding:0;background:none!important;box-shadow:none;font-size:1em!important;line-height:inherit;letter-spacing:0;white-space:normal;text-align:left}
#itemcard:is(.band,.wide,.line) :is(.name,.row .words p){color:#f0e2bf;font-weight:500}#itemcard:is(.band,.wide,.line) .whose{color:#b8ab8e}#itemcard:is(.band,.wide,.line) :is(.tier,.head .tier):is(:before,:after){display:none}#itemcard:is(.band,.wide,.line) .words:before{content:" "}
#itemcard:is(.band,.wide,.line) :is(.whose,.slab,.head>*,.words>.tier,.row p,dd,.words>p:not(:last-child)):after{content:" \\b7  ";display:inline;color:#8d8063;font-weight:400;width:auto;height:auto;background:none}#itemcard:is(.band,.wide,.line) .property:after{content:"\\a0\\b7";color:#8d8063;font-weight:400}#itemcard:is(.band,.wide,.line) .whose>.tier:before{content:" \\b7  ";display:inline;width:auto;height:auto;background:none;color:#8d8063}#itemcard:is(.band,.wide,.line) dt:after{content:" "}#itemcard:is(.band,.wide,.line) dl:last-child dd:last-child:after{content:none}
.bare #itemcard{display:none!important}#fight [data-relic-uid].look{filter:brightness(1.35) drop-shadow(0 0 2px #f0d08c)}`;

const two=v=>+v.toFixed(2),one=v=>(Math.round(v*10)/10).toFixed(1),mean=a=>a.reduce((s,v)=>s+v,0)/a.length,span=L=>{const a=Math.round(Math.min(...L.map(m=>m.damage[0]))),b=Math.round(Math.max(...L.map(m=>m.damage[1])));return`${a} to ${b}`},table=L=>`<dl>${L.map(([a,b])=>`<dt>${a}</dt><dd>${b}</dd>`).join('')}</dl>`;
// what a weapon does, out of the moves it has: rows [what, how much]. t: the thing itself, for the bonuses of a gun. kit.weapons is always the plain weapon, so they are reckoned in once, and Chaos (by) once after them
export function facts(kit,id,charge=false,t=null){const w=gunStats(kit.weapons[id],t?.gunAffixes),both=w.hands==='two',l=w.moves.l||[],r=w.moves.r||[],all=[...l,...r],c=charge&&CHARGE[id],R=[],by=chaosOf(kit,id)?.damageMultiplier||1;
 if(w.scatter){const {range,full,edge,halfDegrees}=w.scatter,at=k=>span(all.map(m=>({damage:m.damage.map(v=>v*by*k)})));return[['Damage',at(1)],...(range>full?[['Full up to',two(full)+' m'],[`At ${two(range)} m`,at(edge)]]:[]),...(halfDegrees?[['Spread',two(halfDegrees*2)+'°']]:[]),['Reloads in',two(w.cooldown)+' s']]}
 if(both){R.push(['Left click',span(l)]);if(c)R.push([`Held ${one(c.secs)} s`,`${c.damage[0]} to ${c.damage[1]}`]);R.push(['Right click',span(r)])}else R.push(['Damage',span(all.map(m=>({damage:m.damage.map(v=>v*by)})))]);
 R.push(['Strikes every',one(mean(all.map(m=>m.again)))+' s'],['Reach',one(mean(all.map(m=>m.reach)))+' m']);const b=all.find(m=>m.burn)?.burn;if(b)R.push(['Burns on',`${b.each*b.for} in ${b.for} s`]);return R}
// what both clicks together would be with this in one hand and what he holds in the other: [how, the move's name]
export function pairs(H,id){const kit=H.kit,P=kit.pairs,w=kit.weapons[id],of=(a,b)=>P[a+'+'+b]||P[b+'+'+a]||P.any;if(w.scatter)return[];/* a gun has no move with the other hand */if(w.hands==='two')return P[id]?[['Both clicks',P[id].name,P[id].says]]:[];if(H.two)return[];
 const out=[];for(const [h,o] of [['l','r'],['r','l']]){const t=H[o].thing;if(!t||!w.moves[h]||kit.weapons[t.id].scatter)continue;const p=of(id,t.id);if(p&&!out.some(q=>q[3]===t.id))out.push([`Both clicks, with ${kit.weapons[t.id].name}`,p.name,p.says,t.id])}return out}

const slab=(url,name,plain)=>`<div class="slab${plain?' plate':''}" style="background-image:url(${url})"><div class="name"><span>${name}</span></div></div>`,card=(cls,whose,top,words)=>`<div class="ic ${cls}">${whose?`<div class="whose">${whose}</div>`:''}${top}<div class="words">${words}</div></div>`;
export function weaponCard(A,id,{thing,whose=''}={}){const kit=A.kit,w=kit.weapons[id];return card('',whose,slab(art(id),w.name),`${tierLabel("weapon",id,thing,kit,`<span class="soft">${w.hands==='two'?'Needs both hands':'One hand'}</span>`)}${table(facts(kit,id,!!A.thorn,thing))}${pairs(A.hands,id).map(([a,b,c])=>`<p><span class="soft">${a}:</span> ${b}${w.hands==='two'?`, ${c}`:''}</p>`).join('')}`)}
export const weaponRow=(A,id,whose,thing)=>`<div class="ic row"><div class="whose"><span>${whose}</span>${tierName(rarityFor('weapon',id,thing))}</div><div class="words"><div class="mini" style="background-image:url(${art(id)})"></div><div><p>${A.kit.weapons[id].name}</p>${tierLabel("weapon",id,thing,A.kit,null)}${table(facts(A.kit,id,!!A.thorn,thing))}</div></div></div>`;
export function relicCard(A,t,{whose='',small=false}={}){const C=A.bears.cards,r=C.entry(t.id),q=C.pic(t.id),n=Math.ceil(t.left);return card(small?'small':'',whose,q?slab(q.card,r.name):slab(art('longsword'),r.name,true),`${tierLabel("relic",t.id,t)}<p>${r.card?.text||(r.says?r.says[0].toUpperCase()+r.says.slice(1)+'.':'')}</p>${n>0?`<p class="soft">Ready in ${n} s</p>`:r.cooldown?`<p class="soft">Ready again after ${r.cooldown} s</p>`:''}${C.usable(t.id)||t.away/* the bag says why */?'':'<p class="not">Not usable yet</p>'}`)}
export const isRelic=(A,t)=>A.skills.relic.things.includes(t);
export function carried(A,t){if(isRelic(A,t)){const h=A.skills.relic.held;return h?relicCard(A,h,{whose:'You carry',small:true}):''}
 const H=A.hands,l=H.l.thing,r=H.r.thing,same=(a,b)=>a&&b&&a.id===b.id&&JSON.stringify(metadataFor('weapon',a.id,a))===JSON.stringify(metadataFor('weapon',b.id,b))&&bonuses(A.kit,a.id,a).join()===bonuses(A.kit,b.id,b).join();
 const L=H.two?[[l,'In both hands']]:same(l,r)?[[l,'In each hand']]:[[l,'Left hand'],[r,'Right hand']];
 const his=L.filter(([h])=>h&&!same(h,t)).map(([h,whose])=>weaponRow(A,h.id,whose,h)).join('');return his&&`<div class="his">${his}</div>`}
// all pictures are fetched before the first card opens
export const fetchArt=A=>{const keep=Object.keys(A.kit.weapons).map(id=>{const i=new Image();i.src=art(id);i.decode().catch(()=>console.warn('item-cards: no picture of '+id));return i});return keep};
