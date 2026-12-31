// THE ARSENAL: a weapon on trial. gpu-fight.html?enemy=dead&arsenal=1 puts the Widow's Hook into his hands, both of them, in whatever fight the address names.
// Without arsenal=1 in the address nothing of it exists: the kit has no such weapon, no file of it is fetched, the save is the save.
// With it nothing is read from what is saved and nothing written there: what he has is kept in the page (box) and gone with it. The torch, and all he starts with otherwise, is in his bag.
//   recruit(json)     the weapon into what was read from weapons.json, before anybody makes a kit of it (fight-arms.js, inventory-fight.js)
//   prepare(F)        what has to be there before the kit is made: the clips in his bones
//   equip(A)          once he holds it: the rules, the chain and the effects (hook.js), and the words that say what to press
export const ARSENAL=new URLSearchParams(location.search).get('arsenal')==='1';
const Harvest=ARSENAL?await import('./harvester.js'):null,Hammer=ARSENAL?await import('./mjolnir.js'):null;
export const HOOK='widowhook',HOLDS={l:HOOK};
// where what he has is written down: the browser's own store, or in a trial a slip of paper that is thrown away
const slip=new Map();
// ?demo=1 (gpu-fight.html sets arsenal=1 with it): the slip is not empty but a save with everything on it, two of each one-handed weapon. It is read like any other (inventory-fight.js: back), which adds what is missing: the iron. His own save is neither read nor written. claimed: so that both guns have their bonuses, and the shrine's chest still gives its own
if(ARSENAL&&/[?&]demo=1\b/.test(location.search))slip.set('vista-bag',JSON.stringify({v:1,l:'longsword',r:'pistol',relic:'frost_bind',bag:['longsword','pistol','fategun','dagger','dagger','torch','torch','thornblade',HOOK,'harvester','mjolnir','hanged_hand','giants_bone','stomp','ember_step','stagger_ring'],over:[],claimed:{'demo-1':'pistol','demo-2':'pistol','demo-3':'fategun'}}));else if(ARSENAL&&/[?&]hold=fategun\b/.test(location.search))/* on trial by its name, with its bonuses */slip.set('vista-bag',JSON.stringify({v:1,l:'torch',r:null,bag:[],claimed:{trial:'fategun'}}));
export const box=ARSENAL||/[?&]chest=fresh\b/.test(location.search)/* the shrine's chest shut again, to be looked at (shrine-chest.js) */?{getItem:k=>slip.get(k)??null,setItem:(k,v)=>void slip.set(k,String(v))}:{getItem:k=>localStorage.getItem(k),setItem:(k,v)=>localStorage.setItem(k,v)};
// The blade meets nobody (hit): whom the iron meets is reckoned in hook.js. flow: from then on the other button's move can follow. Times: hook-rules.js (SWING, DASH); test.mjs holds the two together
const swing=(clip,dir)=>({clip,dir,step:.01,wind:.17,hit:99,cut:0,dodge:.02,flow:.46,move:.60,again:.50,end:.86,far:.9,fade:.07});
// (its reach stands in the words: a number here would be mixed into the card's reach of the swings)
// the dash: until the hook has left his hand he may still roll out of it (wind); everything after that hangs on how far it goes, and hook.js sets it (settles). These are the longest
const DASH={clip:'hook_d',dir:1,step:.01,wind:.17,hit:99,cut:0,dodge:.72,flow:.94,move:.92,again:.98,end:1.14,far:0,fade:.06,damage:[70,92],weight:3,stop:.12,walk:false};
const ENTRY={name:"Widow's Hook",hands:'two'/* a Unique fills both, like the Thorn-iron; the chain runs from his left fist to his right */,fist:'l',sound:'hook',thick:.2,reach:4.8,stand:.95,step:[0,0,0],damage:[28,38],weight:1.5,stop:.075,walk:true,
 /* for the card (item-cards.js), as the rules have it: how far round a swing goes, in degrees */sweep:200,
 special:{name:'Widow\u2019s Reap',button:'Left click',says:'Swings the burning hook round before you on 4.8 m of chain, left, then right, and strikes everyone it meets. Hold to keep swinging, and walk while you do. Right click hurls the hook up to 8.5 m to where you point and drags you after it, through everyone in the way, into a crash. Ready again after 2 seconds.'},
 moves:{l:[swing('hook_a',-1),swing('hook_b',1)],r:[DASH]}};
export function recruit(json){if(!ARSENAL)return json;
 json.weapons[HOOK]=ENTRY;Harvest.recruit(json);Hammer.recruit(json);return json}
export async function prepare(F){/* fetched here and not at the head: without the flag this file brings nothing with it */const {ITEMS}=await import('../held.js');ITEMS[HOOK]??={url:'assets/weapons/widowhook.glb',base:0,tip:.16,lies:.05,o:{snow:.04,glaze:0,porous:0,film:.10,vary:.12,ground:false}};const {prepareHook}=await import('./hook.js');await prepareHook(F);await Harvest.prepare(F);await Hammer.prepare(F)}

const CSS=`#hookwords{position:absolute;left:26px;top:15%;width:290px;padding:13px 17px 15px;font:500 18px/1.32 Grenze,Georgia,serif;color:#d8ccb0;background:linear-gradient(#211e1bee,#100e0dee);border:1px solid;border-color:#857b6a #5b5346 #453e34;box-shadow:0 0 0 1px #050404,0 4px 14px #000a;transition:opacity .7s}#hookwords.cast{opacity:.08!important;transition:opacity .12s}#hookwords h2{margin:0 0 8px;font-size:23px;font-weight:500;color:#eee0bd}#hookwords h2 i{display:block;font-size:15px;font-style:normal;color:#e3b968;letter-spacing:.06em}#hookwords p{margin:7px 0 0}#hookwords b{color:#fff0c9;font-weight:500}#hookwords p.done{color:#8d836e}#hookwords p.done b{color:#a89d86}.bare #hookwords{display:none}@media(max-width:900px){#hookwords{width:230px;font-size:16px;left:12px}}`;
function words(A){const F=A.F,s=document.createElement('style');s.textContent=CSS;document.head.append(s);const e=document.createElement('div');e.id='hookwords';e.innerHTML='<h2><i>Unique</i>Widow\u2019s Hook</h2><p><b>Left click</b> swings the burning chain round before you, left, then right. Hold to keep swinging. You can walk while you do.</p><p><b>Right click</b> hurls it to where you point and drags you after it, through everyone in the way.</p>';F.hud.r.append(e);
 const P=e.querySelectorAll('p');let swings=0,cuts=0,back=0;
 /* the mind keeps them until both have been done, then they are in the way */const show=()=>{const on=!(swings>2&&cuts>0)&&A.hands.arms('l')?.id===HOOK;e.style.opacity=on?1:0;[swings>2,cuts>0].forEach((v,i)=>P[i].className=v?'done':'')};
 A.on((k,d)=>{if(k==='swing'){if(d.weapon===HOOK)d.hand==='r'?cuts++:swings++;/* out of the way of what it does */e.classList.add('cast');clearTimeout(back);back=setTimeout(()=>e.classList.remove('cast'),2200);show()}else if(k==='bag'||k==='took'||k==='laid')show()})}
export async function equip(A){const {widowHook}=await import('./hook.js');A.hook=await widowHook(A);words(A);await Harvest.equip(A);await Hammer.equip(A);return A.hook}
