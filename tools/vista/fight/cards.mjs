// The cards of the relics and the equipped icon (js/relic-cards.js). Taken into test.mjs. Names: <crow|serpent|pack>-card (two sizes of window: a card, two side by side, an enemy close by), pack-card-words (they can be read over noon sand), pack-icon.
// As if every relic's skill were there already: SKILL gives those that have none yet a stand-in that does nothing, for these tests alone.
import {RELIC,INTERACT} from '../controls.mjs';
import sharp from 'sharp';const J=JSON.stringify,T={};export default T;
const READY=async()=>{const F=FIGHT,A=ARMS,R=A.skills.relic;F.told.met=1;for(const k of ['regard','glance','crash'])F.told[k]=1;const out={kit:Object.keys(R.kit),lie:R.things.map(t=>t.id),coming:Object.entries(A.kit.coming).filter(([k])=>!R.kit[k]).map(([k,q])=>[k,q.card?.picture])};
 /* where its ground is not made (fight-arms.js) the Stomp is taken out of the list: it is only shown here */const soon={...A.kit.coming};if(!R.kit.stomp)soon.stomp=(await fetch(new URL('js/weapons.json',location.href)).then(r=>r.json())).relics.stomp;for(const [k,q] of Object.entries(soon))if(!R.kit[k])R.kit[k]={...q,cooldown:q.cooldown??50,events:[{t:9,do:'none'}],free:.1,end:.2,clip:'stagger_ring'};/* a relic nobody has heard of: only an entry */R.kit.newcomer={name:'A Very Long Name For So Small A Plate',cooldown:20,events:[{t:9,do:'none'}],free:.1,end:.2,clip:'stagger_ring',card:{picture:'assets/relics/cards/dead-king',text:'It is only an entry in the list.'}};
 for(const t of R.things)t.at.x+=500;for(const k of ['hanged_hand','newcomer'])await A.bears.put(k,[520,0,0]);window.CARD=A.bears.cards;for(const k of Object.keys(R.kit))CARD.pic(k);await new Promise(r=>{const w=()=>[...CARD.pics.values()].every(q=>q.there)?r():setTimeout(w,30);w()});
 window.LAY=(id,x,z)=>{for(const t of R.things)if(t.at&&t.at.x<400)t.at.x+=500;const t=R.things.find(t=>t.id===id&&t.at);Object.assign(t.at,{x,y:F.arena.y(x,z)??0,z});A.bears.lies()};
 window.HAS=id=>{const h=R.held;if(h&&!A.bears.bodies.has(h.uid))R.things.splice(R.things.indexOf(h),1);else if(h)h.at={x:560,y:0,z:0};R.held=null;F.hero.relic=null;if(id)A.skills.carry(id)};
 window.SEES=()=>{const b=e=>{const r=e.getBoundingClientRect();return[r.left,r.top,r.right,r.bottom].map(Math.round)},c=document.querySelector('#cards'),on=c.classList.contains('on'),q=F.pos,a=A.wield.at(q.x,q.y+1.8,q.z),d=A.wield.at(q.x,q.y,q.z),k=(d[1]-a[1])*.25;return{on,loot:document.querySelector('#fight').classList.contains('loot'),cls:c.className,W:innerWidth,H:innerHeight,names:[...document.querySelectorAll('#fight .tag.on')].map(t=>{const r=b(t);return r}),cards:on?[...c.children].map(r=>({slab:b(r.querySelector('.slab')),words:b(r.querySelector('.words')),name:r.querySelector('.name').innerText,fits:r.querySelector('.name span').offsetWidth<=r.querySelector('.name').clientWidth+1,whose:r.querySelector('.whose')?.innerText||'',text:r.querySelector('.words').innerText.replace(/\s+/g,' '),px:parseFloat(getComputedStyle(r.querySelector('.words')).fontSize)})):[],hero:[d[0]-k,a[1],d[0]+k,d[1]],tags:[...document.querySelectorAll('#fight .tag.relic.on')].map(t=>t.innerText.replace(/\s+/g,' ').trim()).concat(/* or the names of relic-drops.js: the one in reach has G before it */[...document.querySelectorAll('#fight [data-relic-uid]:not(.tag)')].filter(e=>e.checkVisibility()&&e.querySelector('kbd')?.checkVisibility()).map(e=>e.lastChild.textContent.trim()+' '+e.querySelector('kbd').textContent)),icon:(s=>({see:getComputedStyle(s).display!=='none',cls:s.className,text:s.innerText.replace(/\s+/g,' ').trim(),box:b(s),part:+s.style.getPropertyValue('--p')}))(document.querySelector('#socket')),bar:b(document.querySelector('#hp')),words:getComputedStyle(document.querySelector('#relic')).display!=='none'}};out.name=CARD.entry('hanged_hand').name;return out};
const over=(a,b)=>a[0]<b[2]&&b[0]<a[2]&&a[1]<b[3]&&b[1]<a[3];
// fight.html excludes the serpent and selects Bellwraith instead (fight-foes.js).
// Use its actual drops before READY can add any test relics.
const legacyCards=async(p,ok,e)=>{
 const expected={ember_step:'Ember step',stagger_ring:'Stagger ring'},ids=Object.keys(expected).sort();
 const s=await p.evaluate(()=>{
  const F=FIGHT,R=ARMS.skills.relic;F.told.met=1;F.him.step=()=>{};F.auto=()=>[0,0];
  return {gl:!!F.V.r.isWebGLRenderer,foe:new URL(document.querySelector('#foes a.now').href).searchParams.get('enemy'),
   kit:Object.keys(R.kit).sort(),drops:R.things.filter(t=>t.at).map(t=>t.id).sort()}
 });
 ok('WebGL fight selected',s.gl&&s.foe===(e==='serpent'?'bellwraith':e),s.foe);
 ok('only Ember step and Stagger ring are available and each lies there once',J(s.kit)===J(ids)&&J(s.drops)===J(ids),J(s));
 const see=()=>p.evaluate(async()=>{
  await PLAY(.4);
  const tag=document.querySelector('#fight .tag.relic.on'),words=document.querySelector('#relic');
  return {tag:tag?.checkVisibility()?tag.innerText.replace(/\s+/g,' '):'',held:ARMS.skills.relic.held?.id,
   name:words.checkVisibility()?words.querySelector('b').innerText:'',card:!!document.querySelector('#cards.on'),icon:document.querySelector('#socket').checkVisibility(),pics:[...ARMS.bears.cards.pics.keys()]}
 });
 const plain=r=>!r.card&&!r.icon&&!r.pics.length;
 for(const [id,name] of Object.entries(expected)){
  if(!s.drops.includes(id))continue; // already reported above
  await p.evaluate(id=>{const {x,z}=ARMS.skills.relic.things.find(t=>t.id===id).at;FIGHT.reset([x+.3,z+.2,Math.PI])},id);
  const near=await see();
  ok(name+' in reach has its name and G without a card',near.tag.startsWith(name)&&/E$|E /.test(near.tag)&&near.tag.includes(near.held?'change relic':'take up')&&plain(near),J(near));
  await p.keyboard.press(INTERACT);const took=await see();
  ok(name+' taken with G keeps its plain name without a card or icon',took.held===id&&took.name===name&&plain(took),J(took))
 }
};
for(const e of ['crow','serpent','pack'])T[e+'-card']=async(p,ok)=>{
 if(new URL(p.url()).pathname.endsWith('/fight.html'))return legacyCards(p,ok,e);
 const k=await p.evaluate(READY);ok('only relics whose skill exists lie about',J(k.kit.filter(id=>id!=='frost_bind'/* it never lies there, he has it in his bag: fight-arms.js */).sort())===J([...k.lie].sort())&&k.coming.every(([id,pic])=>!k.lie.includes(id)&&pic),J(k));await p.addStyleTag({content:'#cards *,#socket{animation:none!important}'});
 for(const [w,h] of [[1280,720],[2560,1440]]){await p.setViewportSize({width:w,height:h});const r=await p.evaluate(async()=>{const F=FIGHT,M=F.him,R=ARMS.skills.relic,o={};M.step=()=>{};F.auto=()=>[0,0];HAS(null);F.reset(F.spots.again);const [x,z]=F.spots.again;LAY('hanged_hand',x+4,z);await PLAY(.5);o.far=SEES();LAY('hanged_hand',x+.5,z+.4);await PLAY(.8);o.one=SEES();o.pic=getComputedStyle(document.querySelector('#cards .slab')).backgroundImage;HAS('stomp');await PLAY(.5);o.two=SEES();R.held.left=20.2;await PLAY(.1);o.waits=SEES();HAS('stomp');LAY('newcomer',x+.5,z+.4);await PLAY(.5);o.newer=SEES();ARMS.skills.take();await PLAY(.5);o.took=SEES();o.held=R.held.id;const y=F.pos.x;F.pos.x+=2.2;await PLAY(.3);F.pos.x=y;await PLAY(.5);o.again=SEES();
   /* he wakes, close by */HAS(null);LAY('hanged_hand',x+.5,z+.4);await PLAY(.4);o.before=SEES();return o});
  const one=r.one.cards[0],two=r.two.cards,inside=(q,s)=>q.slab[0]>=0&&q.slab[1]>=0&&q.slab[2]<=s.W&&q.words[3]<=s.H-20;
  ok(`${w}: far off no card, beside it one`,!r.far.on&&r.one.on&&r.one.cards.length===1&&/hanged-hand\.webp/.test(r.pic)&&one.name===k.name&&(r.one.loot/* every relic keeps its name on the ground, beside its card too */||!r.one.tags.length),J([r.far.cls,r.one.cls,r.one.tags]));
  ok(`${w}: 55 parts of a hundred high, two to three, whole in the picture, clear of him`,Math.abs((one.slab[3]-one.slab[1])/h-.55)<.02&&Math.abs((one.slab[2]-one.slab[0])/(one.slab[3]-one.slab[1])-2/3)<.01&&inside(one,r.one)&&!over(one.slab,r.one.hero)&&!over(one.words,r.one.hero),J([one.slab,one.words,r.one.hero]));
  ok(`${w}: what it does, how long it waits, and the key`,/Ready again after 60 s.*seize the enemy.*E ?take up/.test(one.text)&&Math.abs(one.px-h*.024)<1.5,one.px+' '+one.text);
  ok(`${w}: with one in his possession two side by side, each marked, clear of him`,two.length===2&&two[0].whose==='You carry'&&two[0].name==='The Stomp'&&two[1].whose==='You would get'&&!/E ?(take|change)/.test(two[0].text)&&/E ?change relic/.test(two[1].text)&&!over(two[0].slab,two[1].slab)&&two.every(q=>inside(q,r.two)&&!over(q.slab,r.two.hero)/* names of weapons keep their place over their thing, whatever stands there (relic-drops.js), so one may reach under a card */),J([r.two.names,two.map(q=>[q.whose,q.name,q.slab,q.words])]));
  ok(`${w}: the one that still waits says so`,/Ready in 21 s/.test(r.waits.cards[0].text),r.waits.cards[0].text);
  ok(`${w}: a new relic is only an entry, and its name fits the plate`,r.newer.cards[1]?.name.startsWith('A Very Long')&&r.newer.cards.every(q=>q.fits),J(r.newer.cards.map(q=>[q.name,q.fits])));
  ok(`${w}: taken: the card goes, the other lies there with its small name, and opens when he comes back`,r.held==='newcomer'&&!r.took.on&&/The Stomp.*E/.test(r.took.tags.join())&&r.again.on&&r.again.cards[1].name==='The Stomp',J([r.took.cls,r.took.tags,r.again.cls]));
  ok(`${w}: nobody awake: the card stands`,r.before.on)}
 const f=await p.evaluate(async e=>{const F=FIGHT,M=F.him,R=ARMS.skills.relic,o={big:0,small:0,none:0};delete M.step;M.wake?.()||M.targets()[0]?.hurt({dmg:1,way:[1,0],weight:.1,p:[F.pos.x,1,F.pos.z],strike:{dir:1}});F.auto=()=>{F.hp=100;F.safe=9;const T=M.targets(),q=T.length?T.reduce((a,b)=>Math.hypot(a.x-F.pos.x,a.z-F.pos.z)<Math.hypot(b.x-F.pos.x,b.z-F.pos.z)?a:b):F.f,d=Math.hypot(q.x-F.pos.x,q.z-F.pos.z);return d>5?[(q.x-F.pos.x)/d,(q.z-F.pos.z)/d]:[0,0]};await RULES(20,()=>CARD.near()&&(M.shown()||M.s?.state==='fight'));F.auto=()=>{F.hp=100;F.safe=9;return[0,0]};
   for(let i=0;i<14;i++){LAY('hanged_hand',F.pos.x+.5,F.pos.z+.4);await PLAY(.3);const s=SEES();if(s.on)o.big++;else if(s.tags.join().startsWith(CARD.entry('hanged_hand').name)&&/E/.test(s.tags.join()))o.small++;else o.none++}/* he has beaten him */o.state=F.f.state;return o},e);ok('an enemy close by: never the card, only its small name with the key',!f.big&&f.small>11,J(f))};
T['pack-icon']=async(p,ok)=>{
 await p.evaluate(READY);await p.setViewportSize({width:1280,height:720});
 const paired=await p.evaluate(()=>{
  window.ICON=()=>{
   const view=SEES();
   if(!FIGHT.V.r.isWebGPURenderer)return view;
   // Measure the actual liquid mask against the glass, independently of the cooldown variable.
   const k=document.querySelector('#socket'),reading=k.querySelector('.reading'),lit=k.querySelector('.lit');
   const glass=document.querySelector('#hp-glass path').getBBox(),level=k.querySelector('#relic-level path').getBBox();
   const bottom=glass.y+glass.height,fill=level.y+level.height>=bottom?Math.min(1,(bottom-level.y)/glass.height):0;
   const timer=k.querySelector('em'),cue=getComputedStyle(reading,'::after').content;
   Object.assign(view.icon,{fill,label:k.getAttribute('aria-label'),key:reading.querySelector('kbd').checkVisibility()?reading.querySelector('kbd').innerText:'',
    seconds:timer.checkVisibility()?timer.innerText:'',ready:reading.checkVisibility()&&cue==='"Ready"',
    picture:lit.checkVisibility()?getComputedStyle(lit).backgroundImage:'',named:getComputedStyle(k,'::after').content});
   return view
  };
  return !!FIGHT.V.r.isWebGPURenderer
 });
 const r=await p.evaluate(async()=>{const F=FIGHT;F.him.step=()=>{};F.auto=()=>[0,0];HAS(null);F.reset(F.spots.again);await PLAY(.2);
  const none=ICON();HAS('hanged_hand');await PLAY(.2);return{none,has:ICON(),name:CARD.entry('hanged_hand').name,oldName:CARD.entry('stagger_ring').name}});
 /* the hand is spent only when it comes out of the ground (weapons.json: "spends") */await p.keyboard.press(RELIC);const u=await p.evaluate(async()=>{const R=ARMS.skills.relic,e=R.kit.hanged_hand.events.find(e=>e.spends);await PLAY((e?.t||0)+.1);return{used:ICON()}});
 await p.keyboard.press(RELIC);const no=await p.evaluate(()=>document.querySelector('#socket').classList.contains('no'));
 const q=await p.evaluate(async()=>{
  const R=ARMS.skills.relic;await PLAY(.4);R.held.left=30;await PLAY(.02);const half=ICON();R.held.left=.1;
  let flashes=0,was=false;const k=document.querySelector('#socket'),watch=new MutationObserver(()=>{const c=k.classList.contains('ready');if(c&&!was)flashes++;was=c});
  watch.observe(k,{attributes:true,attributeFilter:['class']});await PLAY(1.5);watch.disconnect();
  const ready=ICON();HAS('stagger_ring');await PLAY(.2);return{half,ready,flashes,old:ICON()}
 });
 if(paired){
  const {bar,W,H,icon:empty}=r.none,held=r.has.icon,used=u.used.icon,half=q.half.icon,ready=q.ready.icon,old=q.old.icon;
  const edge=(a,b)=>Math.abs(a-b)<=5,full=k=>k.see&&k.key==='Q'&&k.ready&&!k.seconds&&k.fill===1&&k.part===1;
  ok('health and relic glass stay in opposite bottom corners',edge(bar[0],0)&&edge(bar[3],H)&&edge(empty.box[2],W)&&edge(empty.box[3],H)&&
   J(bar)===J(r.has.bar)&&J(empty.box)===J(held.box)&&!over(bar,held.box)&&held.box[2]-held.box[0]>=64,J([bar,empty.box,held.box]));
  ok('empty glass has no icon, key, countdown or ready cue',empty.see&&empty.cls==='empty'&&empty.label==='No relic'&&!empty.picture&&!empty.key&&!empty.ready&&!empty.seconds&&!empty.fill&&!r.none.words,J(empty));
  ok('equipped glass shows the painted icon, F and Ready',full(held)&&held.label===r.name&&held.picture.includes('items/hanged_hand.webp')&&!r.has.words,J(held));
  const waiting=(k,n)=>k.see&&k.key==='Q'&&k.seconds===n+'s'&&!k.ready&&/waits/.test(k.cls)&&Math.abs(k.fill-k.part)<.02;
  ok('Q drains the glass and starts the countdown',waiting(used,60)&&used.part<.02,J(used));
  ok('Q too soon: a red blink',no);
  ok('half the cooldown fills half the glass',waiting(half,30)&&Math.abs(half.part-.5)<.01,J(half));
  ok('one ready transition, full glass and no countdown',q.flashes===1&&/ready/.test(ready.cls)&&full(ready),J([q.flashes,ready]));
  ok('a relic without a card shows its name in the glass',full(old)&&/named/.test(old.cls)&&old.label===r.oldName&&old.named===J(r.oldName)&&!old.picture&&!q.old.words,J(old));
  return
 }
 // WebGL keeps the bar and the separate icon.
 ok('without a relic no icon, the bar where it always was',!r.none.icon.see&&r.none.words&&r.none.bar[0]===46,J([r.none.icon.see,r.none.bar]));ok('with one: at least 64 pixels, with its key, beside the bar and not over it, the words over his hands step back',r.has.icon.see&&r.has.icon.text==='Q'&&r.has.icon.box[2]-r.has.icon.box[0]>=64&&!over(r.has.icon.box,r.has.bar)&&!r.has.words,J([r.has.icon,r.has.bar]));
 ok('used: dark, empty, the seconds',/waits/.test(u.used.icon.cls)&&u.used.icon.text.startsWith('60')&&u.used.icon.part<.02,J(u.used.icon));ok('Q too soon: a red blink',no);ok('it fills from below',Math.abs(q.half.icon.part-.5)<.01&&q.half.icon.text.startsWith('30'),J(q.half.icon));ok('ready: one flash, no number',q.flashes===1&&/ready/.test(q.ready.icon.cls)&&q.ready.icon.text==='Q'&&q.ready.icon.part===1,J([q.flashes,q.ready.icon]));ok('a relic without a card keeps the plain words',!q.old.icon.see&&q.old.words,J(q.old.icon))};
// how much brighter the letters are than what lies right behind them, as in pack-words (faults.mjs): 4.5 is the common measure
T['pack-card-words']=async(p,ok)=>{await p.evaluate(READY);await p.addStyleTag({content:'*{transition:none!important;animation:none!important}'});const low=[];for(const [W,H] of [[1280,720],[2560,1440]]){await p.setViewportSize({width:W,height:H});for(const [s,card] of [[[-6,6,3.14],1],[[-9,1,3.14],1],[null,1],[[-6,6,3.14],0],[[-9,1,3.14],0],[null,0]])for(const own of card?['stomp',null]:['stomp']/* no card: the seconds in the glass alone */){const at=await p.evaluate(async([s,own,card])=>{const F=FIGHT;F.him.step=()=>{};F.auto=()=>[0,0];HAS(own);F.reset(s||F.spots.again);LAY('hanged_hand',F.pos.x+(card?.4:500),F.pos.z+.3);await PLAY(.8);if(own){ARMS.skills.relic.held.left=20;await PLAY(.02)}return[...document.querySelectorAll('#cards .whose,#cards .name,#cards .tier,#cards p,#socket em')].filter(e=>e.tagName!=='EM'?card:+getComputedStyle(e.closest('#socket')).opacity===1/* a card on its side fades the glass on purpose (fight-orb.js) */).map(e=>{const r=e.getBoundingClientRect();return[(e.closest('.his')?'his ':'')+(e.className||e.tagName),r.left,r.top,r.right,r.bottom].map((v,i)=>i?Math.round(v):v)})},[s,own,card]);
  const a=await sharp(await p.screenshot()).removeAlpha().raw().toBuffer(),css=await p.addStyleTag({content:'#cards *,#socket *{color:transparent!important;border-color:transparent!important}'}),b=await sharp(await p.screenshot()).removeAlpha().raw().toBuffer();await css.evaluate(n=>n.remove());const lin=v=>{v/=255;return v<.04045?v/12.92:((v+.055)/1.055)**2.4},L=(d,i)=>.2126*lin(d[i])+.7152*lin(d[i+1])+.0722*lin(d[i+2])+.05;
  for(const [q,l,t,r,u] of at){if(r-l<2||u-t<2)continue;const v=[];for(let y=Math.max(0,t);y<Math.min(H,u);y++)for(let x=Math.max(0,l);x<Math.min(W,r);x++){const i=(y*W+x)*3,d=Math.abs(a[i]-b[i])+Math.abs(a[i+1]-b[i+1])+Math.abs(a[i+2]-b[i+2]);if(d>20)v.push([d,L(a,i)/L(b,i)])}v.sort((x,y)=>y[0]-x[0]);const c=v.slice(0,Math.ceil(v.length*.4)).map(x=>x[1]).sort((x,y)=>x-y);low.push([q,W,c.length?+c[c.length*.2|0].toFixed(1):0])}}}
 low.sort((x,y)=>x[2]-y[2]);ok('every word on and under the cards stands out at least 4.5 to 1 over noon sand',low.length>40&&low.filter(q=>q[0]==='EM').length>=6&&low[0][2]>=4.5,low.length+' '+J(low.slice(0,6))+' seconds '+J(low.filter(q=>q[0]==='EM')))};

// The automatic WebGPU card has to leave the names reachable before the first hover.
T['serpent-proximity']=async(p,ok)=>{
 // every fight there is stands in the menu, however many there will be
 const fights=await p.evaluate(async()=>Object.values((await import(new URL('js/fight-foes.js',location.href))).FOES).filter(f=>!f.aside).length);
 await p.evaluate(async()=>{
  const F=FIGHT,A=ARMS,R=A.skills.relic,W=A.wield;
  F.auto=()=>[0,0];F.told.met=1;
  window.approach=async id=>{
   const t=R.things.find(t=>t.id===id),{x,z}=t.at;
   F.reset([x+3,z,0]);await PLAY(.1);F.reset([x+.3,z+.25,0]);await PLAY(.45)
  };
  window.proximity=()=>{
   const box=e=>{const r=e.getBoundingClientRect();return[r.left,r.top,r.right,r.bottom]},visible=s=>[...document.querySelectorAll(s)].filter(e=>e.checkVisibility({opacityProperty:true}));
   const labels=visible('#fight .tag.on,#relic-drops [data-relic-uid]'),menu=visible('#foes a'),cards=visible('#cards.on .rc'),near=visible('#relic-drops .near')[0];
   const missing=R.things.filter(t=>{if(!t.at)return false;const a=W.at(t.at.x,t.at.y,t.at.z);
    return a&&a[0]>0&&a[0]<innerWidth&&a[1]>0&&a[1]<innerHeight&&!labels.some(e=>e.dataset.relicUid===String(t.uid))});
   for(const t of A.hands.things){
    const r=t.at&&W.at(t.at.x,t.at.y,t.at.z);
    if(r&&r[0]<innerWidth&&r[0]>=0&&r[1]<innerHeight&&r[1]>=0&&!labels.includes(W.tags.get(t.uid)))missing.push(t)
   }
   const hit=([l,u,r,d])=>W.him.some(([x,y,s])=>Math.hypot(Math.max(0,l-x,x-r),Math.max(0,u-y,y-d))<s);
   return {menu:menu.map(box),labels:labels.map(box),missing:missing.map(t=>t.id),near:near&&box(near),hero:cards.some(e=>hit(box(e))),
    hud:visible('#hp,#socket,#keys,#hands,.reading').map(box),held:R.held?.id,hover:A.hover.thing?.id,
    cards:cards.map(e=>{const title=e.querySelector('.name'),words=e.querySelector('.words');
     return {name:title.innerText,text:words.innerText,rect:box(e),size:parseFloat(getComputedStyle(words).fontSize),
      fits:title.firstChild.offsetWidth<=title.clientWidth+1&&[...words.children].every(p=>p.scrollWidth<=p.clientWidth+1)}})}
  }
 });
 for(const [width,height] of [[360,800],[640,900],[960,540],[1920,1080]]){
  await p.setViewportSize({width,height});const off=()=>p.mouse.move(width/2,2);await off();
  for(const [id,name] of [['hanged_hand',"Hanged Man's Hand"],['giants_bone',"Giant's Bone"]]){
   await p.evaluate(id=>approach(id),id);
   // The menu fades back in on the browser clock after a restart.
   await p.waitForFunction(()=>+getComputedStyle(document.querySelector('#foes')).opacity>.95,null,{timeout:5000});
   await p.evaluate(()=>PLAY(.05));
   const s=await p.evaluate(()=>proximity()),primary=s.cards.at(-1),n=width+' '+name+' ';
   const clear=s.cards.every(c=>c.rect[0]>=0&&c.rect[2]<=width&&c.rect[3]<=height&&
    ![...s.menu,...(width<1180?s.hud:[])].some(b=>over(c.rect,b)));
   ok(n+'automatic card and G prompt before hover',!s.hover&&s.near&&primary?.name===name&&primary.size>=14&&primary.fits&&
    primary.text.includes(s.held?'change relic':'take up')&&s.cards.length===(s.held&&width>=600?2:1),J(s.cards));
   ok(n+'automatic card clears the menu and hero, labels present',s.menu.length===fights&&clear&&!s.hero&&!s.missing.length&&s.labels.length>=4,J([s.menu.length,clear,s.missing,s.hero,s.labels.map(r=>r.map(Math.round))]));
   if(s.near){
    const [l,u,r,d]=s.near;await p.mouse.move((l+r)/2,(u+d)/2);await p.evaluate(()=>PLAY(.35));
    const hovered=await p.evaluate(()=>[ARMS.hover.thing?.id,ARMS.hover.box.classList.contains('on'),ARMS.bears.cards.up?.id]);
    await off();await p.evaluate(()=>PLAY(.4));
    ok(n+'hover replaces it and leaving restores it',hovered[0]===id&&hovered[1]&&!hovered[2]&&await p.evaluate(id=>ARMS.bears.cards.up?.id===id,id),J(hovered))
   }
   await p.keyboard.press(INTERACT);await p.evaluate(()=>PLAY(.25));
   ok(n+'E takes or swaps and closes the card',await p.evaluate(id=>ARMS.skills.relic.held?.id===id&&!ARMS.bears.cards.up,id))
  }

  // Awake but still distant, so the automatic card can stand under the two live bars.
  const fight=await p.evaluate(async()=>{
   const F=FIGHT,B=ARMS.bears,t=B.R.things.find(t=>t.id==='stomp'),home=t.at;
   F.reset([0,39,Math.PI]);t.at={x:.2,y:F.arena.y(0,39),z:39.2};B.lies();F.him.again();
   await PLAY(.55);await new Promise(requestAnimationFrame);await PLAY(.1);
   const state=proximity(),two=document.querySelector('#two');
   const bars=[...two.querySelectorAll('.bar')].map(e=>{const r=e.getBoundingClientRect();return [r.left-9,r.top-4,r.right+9,r.bottom+4]});
   t.at=home;B.lies();
   return {active:+two.style.opacity>0,id:B.cards.up?.id,bars,panels:state.cards.map(c=>c.rect),labels:state.labels}
  });
  ok(width+' automatic card below both active bars',fight.active&&fight.bars.length===2&&fight.id==='stomp'&&fight.panels.length&&
   fight.panels.every(r=>!fight.bars.some(b=>over(r,b))),J(fight))
 }
};
