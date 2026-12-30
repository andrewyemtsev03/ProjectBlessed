// THE ARSENAL: a weapon on trial. gpu-fight.html?enemy=dead&arsenal=1 puts the Widow's Hook into his left hand and the longsword into his right, in whatever fight the address names.
// Without arsenal=1 in the address nothing of it exists: the kit has no such weapon, no file of it is fetched, the save is the save.
// With it nothing is read from what is saved and nothing written there: what he has is kept in the page (box) and gone with it. The torch, and all he starts with otherwise, is in his bag.
//   recruit(json)     the weapon into what was read from weapons.json, before anybody makes a kit of it (fight-arms.js, inventory-fight.js)
//   prepare(F)        what has to be there before the kit is made: the clip in his bones
//   equip(A)          once he holds it: the rules, the chain and the effects (hook.js), and the words that say what to press
export const ARSENAL=new URLSearchParams(location.search).get('arsenal')==='1';
const Harvest=ARSENAL?await import('./harvester.js'):null;
export const HOOK='widowhook',HOLDS={l:HOOK,r:'longsword'};
// where what he has is written down: the browser's own store, or in a trial a slip of paper that is thrown away
const slip=new Map();
export const box=ARSENAL||/[?&]chest=fresh\b/.test(location.search)/* the shrine's chest shut again, to be looked at (shrine-chest.js) */?{getItem:k=>slip.get(k)??null,setItem:(k,v)=>void slip.set(k,String(v))}:{getItem:k=>localStorage.getItem(k),setItem:(k,v)=>localStorage.setItem(k,v)};
const CLIP='hook_l';
// The blade meets nobody (hit): whom the hook catches is reckoned in hook.js. flow: from then on his right hand can strike whoever comes flying
const ENTRY={name:"Widow's Hook",hands:'one',sound:'hook',thick:.2,reach:7.5,stand:.95,step:[0,0,0],damage:[34,44],weight:2,stop:.1,
 /* for the card (item-cards.js), as the rules have it (hook-rules.js: HOOK; tools/vista/weapons/widowhook/test.mjs holds the two together): how many it takes at once, how far round it goes, in degrees */catches:12,sweep:210,/* it hauls the dead unharmed: only who cannot be moved is hurt (and the small Wheels) */harms:'Boss damage',
 special:{name:'Widow\u2019s Haul',button:'Left click',says:'Tears through the crowd and drags them to your feet.'},
 moves:{l:[{clip:CLIP,dir:-1,step:.01,wind:.26,hit:99,cut:0,dodge:.27,flow:.95,move:1.15,again:1.45,end:1.7,far:0,fade:.08}]}};
const NONE={name:'Independent hands',kind:'independent',says:'each hand acts by itself',stages:[]};
export function recruit(json){if(!ARSENAL)return json;Harvest.recruit(json);
 json.weapons[HOOK]=ENTRY;/* both buttons at once: two weapons, two strokes, no move of the pair */for(const id of ['longsword','torch','dagger','pistol'])json.pairs[HOOK+'+'+id]=NONE;return json}
export async function prepare(F){/* fetched here and not at the head: without the flag this file brings nothing with it */const {ITEMS}=await import('../held.js');ITEMS[HOOK]??={url:'assets/weapons/widowhook.glb',base:0,tip:.16,lies:.05,o:{snow:.04,glaze:0,porous:0,film:.10,vary:.12,ground:false}};const {prepareHook}=await import('./hook.js');await prepareHook(F);await Harvest.prepare(F)}

const CSS=`#hookwords{position:absolute;left:26px;top:15%;width:290px;padding:13px 17px 15px;font:500 18px/1.32 Grenze,Georgia,serif;color:#d8ccb0;background:linear-gradient(#211e1bee,#100e0dee);border:1px solid;border-color:#857b6a #5b5346 #453e34;box-shadow:0 0 0 1px #050404,0 4px 14px #000a;transition:opacity .7s}#hookwords.cast{opacity:.08!important;transition:opacity .12s}#hookwords h2{margin:0 0 8px;font-size:23px;font-weight:500;color:#eee0bd}#hookwords h2 i{display:block;font-size:15px;font-style:normal;color:#e3b968;letter-spacing:.06em}#hookwords p{margin:7px 0 0}#hookwords b{color:#fff0c9;font-weight:500}#hookwords p.done{color:#8d836e}#hookwords p.done b{color:#a89d86}.bare #hookwords{display:none}@media(max-width:900px){#hookwords{width:230px;font-size:16px;left:12px}}`;
function words(A){const F=A.F,s=document.createElement('style');s.textContent=CSS;document.head.append(s);const e=document.createElement('div');e.id='hookwords';e.innerHTML='<h2><i>Unique</i>Widow\u2019s Hook</h2><p><b>Left click</b> casts it. The chain tears a burning arc through everyone before you, then hauls them in.</p><p><b>Right click</b> strikes with the longsword as they land at your feet.</p><p><b>Space</b> rolls out of the cast.</p>';F.hud.r.append(e);
 const P=e.querySelectorAll('p');let casts=0,cuts=0,back=0;
 /* the mind keeps them until both have been done, then they are in the way */const show=()=>{const on=!(casts>1&&cuts>0)&&A.hands.arms('l')?.id===HOOK;e.style.opacity=on?1:0;P[0].className=casts>1?'done':'';P[1].className=cuts?'done':''};
 A.on((k,d)=>{if(k==='swing'){if(d.weapon===HOOK)casts++;else if(casts)cuts++;/* out of the way of what it does */e.classList.add('cast');clearTimeout(back);back=setTimeout(()=>e.classList.remove('cast'),2200);show()}else if(k==='bag'||k==='took'||k==='laid')show()})}
export async function equip(A){const {widowHook}=await import('./hook.js');A.hook=await widowHook(A);words(A);await Harvest.equip(A);return A.hook}
