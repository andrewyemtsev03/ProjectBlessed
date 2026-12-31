import {inventory} from '../controls.mjs';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {arsenal} from '../../../game/vista/js/weapons.js';
import {RARITIES,rarityFor,metadataFor,validMetadata} from '../../../game/vista/js/item-rarity.js';
import {tierLabel,carried,weaponCard,weaponRow,relicCard} from '../../../game/vista/js/item-cards.js';
assert.deepEqual(RARITIES,['Common','Uncommon','Rare','Mythic','Unique']);
for(const [kind,id,expected] of [['weapon','torch','Common'],['weapon','dagger','Common'],['weapon','thornblade','Rare'],['weapon','longsword','Uncommon'],['relic','giants_bone','Mythic'],['relic','hanged_hand','Rare'],['relic','frost_bind','Rare'],['relic','stomp','Uncommon'],['relic','dead_king','Unique'],['relic','ember_step','Common'],['relic','constructor','Common'],['weapon','missing','Common']]){
 assert.equal(rarityFor(kind,id),expected);
 assert.equal(rarityFor(kind,id,{rarity:'invalid'}),expected);
 assert.match(tierLabel(kind,id),new RegExp('>'+expected+'<'));
}
for(let count=0;count<=7;count++){
 const affixes=Array(count).fill('Test');
 for(const rarity of RARITIES)for(const infusion of [null,'Chaos','Bless','Fate','Other',['Chaos','Bless']]){
  const allowed=rarity==='Mythic'?count<=6&&['Chaos','Bless','Fate'].includes(infusion):
   infusion===null&&({Common:count===0,Uncommon:count===1,Rare:count<=6,Unique:false})[rarity];
  assert.equal(validMetadata({rarity,affixes,infusion}),allowed);
 }
}
assert.equal(validMetadata({rarity:'Unique',uniqueMoves:['Cut']}),true);
assert.equal(validMetadata({rarity:'Mythic',infusion:'Chaos',uniqueMoves:['Cut']}),false);
assert.equal(validMetadata({rarity:'Uncommon',affixes:[' ']}),false);
assert.equal(validMetadata({rarity:'pistol'}),false);
assert.equal(rarityFor('weapon','Mythic'),'Common');
assert.equal(rarityFor('relic','pistol'),'Common');
assert.deepEqual(metadataFor('weapon','pistol'),{rarity:'Mythic',infusion:'Chaos',affixes:[],uniqueMoves:[]});
assert.match(tierLabel('relic','stomp',{rarity:'Uncommon',affixes:['A < B']}),/Uncommon.*A &lt; B/);
assert.match(tierLabel('weapon','dagger',{rarity:'Unique',uniqueMoves:['Test cut']}),/Special move.*Test cut/);
// Chaos on the card. weapons.json holds the damage before Chaos, the kit says what Chaos does, the card multiplies once.
const shot={damage:[42,49],again:.4,reach:0};
const gunKit={pairs:{any:{name:'Any',says:'any'}},chaos:{damageMultiplier:2,hpCost:5},weapons:{
 pistol:{name:'Cinder Maw',hands:'one',infusion:'Chaos',cooldown:1.35,scatter:{range:6,full:2,edge:.32},damage:[42,49],moves:{l:[shot],r:[shot]}},
 dagger:{name:'Dagger',hands:'one',moves:{l:[{damage:[1,2],again:1,reach:1}],r:[{damage:[1,2],again:1,reach:1}]}}}};
const gun={kit:gunKit,hands:{kit:gunKit,l:{thing:{id:'dagger'}},r:{}}};
for(const html of [weaponCard(gun,'pistol'),weaponRow(gun,'pistol','Left hand')]){
 assert.match(html,/Mythic.*One hand.*Chaos<.*Damage.*84\u201398.*Full up to.*2 m.*Reloads in.*1\.35 s.*At 6 m.*27\u201331.*&times;2 damage from Chaos, included.*class="warn".*Each shot costs 5 HP.*Needs more than 5 HP/s);
 assert.doesNotMatch(html,/Unique|Special move|42\u201349|168|Reach|Strikes every|Both clicks/);
 assert.equal(html.match(/&times;2/g).length,1);
}
// Arrows stand only on what differs from the thing it is compared with: up or down is the number, good whether that is better.
{
 const s=(damage,again,reach)=>({name:'A',hands:'one',moves:{l:[{damage,again,reach}],r:[]}}),kit={pairs:{},weapons:{a:s([10,20],.4,2),b:s([12,20],.6,2)}},B={kit,hands:{kit,l:{},r:{}}};
 const seen=(id,than)=>[...weaponRow(B,id,'In your left hand',{id},{id:than}).matchAll(/<dt>([^<]*)<\/dt> <dd>[^<]*(?:<i class="([a-z ]+)")?/g)].map(m=>[m[1],m[2]]);
 assert.deepEqual(seen('b','a'),[['Damage','up good'],['Strikes every','up'],['Reach',undefined]]);
 assert.deepEqual(seen('a','b'),[['Damage','down'],['Strikes every','down good'],['Reach',undefined]]);
 const roll=v=>['reload','range','spread'].map((id,i)=>({id,value:v[i]})),gunOf=v=>({id:'pistol',gunAffixes:roll(v)}),K=arsenal(JSON.parse(readFileSync(new URL('../../../game/vista/js/weapons.json',import.meta.url),'utf8'))),guns=weaponRow({kit:K,hands:{kit:K,l:{},r:{}}},'pistol','',gunOf([15,5,12]),gunOf([5,20,4]));
 assert.match(guns,/Reloads in<\/dt> <dd>[^<]*<i class="down good"/);assert.match(guns,/Spread<\/dt> <dd>[^<]*<i class="up"/);assert.match(guns,/At [\d.]+ m<i class="down"/);assert.doesNotMatch(guns,/(Damage|Full up to)<\/dt> <dd>[^<]*<i/);
 assert.doesNotMatch(weaponCard(B,'a'),/<i class="(up|down)/);
}
assert.doesNotMatch(weaponCard({kit:gunKit,hands:{kit:gunKit,l:{thing:{id:'pistol'}},r:{}}},'dagger'),/HP|&times;|Both clicks/);
// The special move of a Unique stands in a block of its own under its rank: in the words of the weapon, else in those of the tier data. Without any, nothing is said of one.
{
 const s={hands:'one',moves:{l:[{damage:[34,44],again:1.45,reach:3}],r:[]}},own={...s,name:'Hook',reach:7.5,catches:12,sweep:210,special:{name:'Haul',button:'Left click',says:'Drags <them>.'}},k={pairs:{},weapons:{widowhook:own,dagger:{...s,name:'D'}}},A={kit:k,hands:{kit:k,l:{},r:{}}};
 assert.match(weaponCard(A,'widowhook'),/class="rank".*Unique.*class="special".*Special move.*Left click.*Haul.*Drags &lt;them&gt;\..*class="main".*Damage.*34\u201344.*Reach.*7\.5 m.*Pulls up to.*>12<.*class="more".*Strikes every.*Sweeps.*210/s);
 delete own.special;assert.match(weaponCard(A,'widowhook'),/class="special".*Special move.*The burning chain reaps everyone round you\./s);assert.doesNotMatch(weaponCard(A,'dagger'),/special/i);
 const bears={cards:{entry:id=>({name:id,cooldown:9,card:{text:'Calls the dead.'}}),usable:()=>true}};assert.doesNotMatch(relicCard({bears},{id:'dead_king',left:0}),/special/i);
}
// The card follows the fight's numbers.
const other={...gunKit,chaos:{damageMultiplier:3,hpCost:7}};
assert.match(weaponCard({kit:other,hands:{kit:other,l:{},r:{}}},'pistol'),/126\u2013147.*&times;3.*costs 7 HP.*more than 7 HP/s);

// The game's own weapons and the tier data say the same of every infusion, and whatever has Chaos has its numbers.
// The owner's ranks: a rank promises no bonus: nothing has affixes or special moves of its own yet.
const json=JSON.parse(readFileSync(new URL('../../../game/vista/js/weapons.json',import.meta.url),'utf8')),real=arsenal(json);
for(const [kind,ids] of [['weapon',Object.keys(json.weapons)],['relic',[...Object.keys(json.relics),...Object.keys(json.coming||{})]]])for(const id of ids){
 const m=metadataFor(kind,id);assert.equal(m.rarity,{longsword:'Uncommon',thornblade:'Rare',pistol:'Mythic',fategun:'Mythic',stomp:'Uncommon',hanged_hand:'Rare',frost_bind:'Rare',giants_bone:'Mythic',dead_king:'Unique'}[id]??'Common',id);assert.deepEqual([m.affixes,m.uniqueMoves],[[],[]],id);
}
for(const [id,w] of Object.entries(real.weapons)){
 assert.equal(metadataFor('weapon',id).infusion,w.infusion??null,id+': infusion in weapons.json and item-rarity.js');
 if(w.infusion==='Chaos'){assert.ok(real.chaos,'arsenal() gives no chaos');assert.match(weaponCard({kit:real,hands:{kit:real,l:{},r:{}}},id),new RegExp('costs '+real.chaos.hpCost+' HP'))}
}
if(real.weapons.pistol){
 const {CHAOS,affords}=await import('../../../game/vista/js/'+'chaos-weapon.js');
 assert.equal(real.weapons.pistol.name,'Cinder Maw');assert.deepEqual(CHAOS,{damageMultiplier:2,hpCost:5});assert.equal(real.chaos,CHAOS);
 assert.equal(affords(real.weapons.pistol,5),false);assert.equal(affords(real.weapons.pistol,5.1),true);
 console.log('Cinder Maw: card and fight agree.');
}else console.log('No pistol in weapons.json yet: only the example was checked.');

const t=Object.freeze({id:'dagger',rarity:'Unique',uniqueMoves:['Test cut']});
assert.equal(rarityFor('weapon',t.id,t),'Unique');
const A={skills:{relic:{things:[]}},hands:{l:{thing:t},r:{thing:{id:t.id}}},kit:{weapons:{dagger:{name:'Dagger',moves:{l:[{damage:[1,2],again:1,reach:1}]}}}}};
assert.match(carried(A,{id:t.id}),/Unique/);
assert.doesNotMatch(carried(A,t),/Unique/);
console.log('Rarity order, defaults, fallback and same-id comparison passed.');
if(!process.argv.includes('--game'))process.exit(0);

process.env.FIGHT_PAGE='gpu-fight.html';
const {open,OUT}=await import('./lib.mjs');
const {p,close,errors}=await open({tier:'Low',query:'enemy=serpent&bag=1'});
try{
 const play=s=>p.evaluate(s=>PLAY(s),s),key=k=>p.keyboard.press(k),cell=id=>p.evaluate(id=>'[data-cell="'+ARMS.bag.cells().findIndex(c=>c?.id===id)+'"]',id);
 const shot=async name=>{if(process.argv.includes('--shots'))await p.screenshot({path:OUT+'/rarity-'+name+'.jpg',quality:92})};
 await p.waitForFunction('window.SHEET');
 await p.evaluate(async()=>{
  const A=ARMS,F=FIGHT;
  F.him.step=()=>{};F.auto=null;F.told.met=1;
  for(const t of [...A.hands.things,...A.skills.relic.things])if(t.at)A.bag.keep([t]);
  A.dress();A.bears.lies();A.tell('bag',{what:'pick'});await PLAY(.3);
 });
 console.log(await p.evaluate(()=>ARMS.bag.cells().filter(Boolean).map(c=>c.id)));
 const check=async (box,expected)=>{
  const labels=await p.evaluate(box=>{
   const b=document.querySelector(box+'.on');if(!b)return [];
   return [...b.querySelectorAll('.tier')].filter(e=>e.offsetWidth).map(e=>{
    const r=e.getBoundingClientRect();
    if(r.left<0||r.top<0||r.bottom>innerHeight||r.right>innerWidth||e.scrollWidth>e.clientWidth+1||parseFloat(getComputedStyle(e).fontSize)<14)throw Error(e.outerHTML);
    return e.innerText;
   });
  },box);
  console.log(box,labels);assert.deepEqual(labels,expected);
 };
 await inventory(p);await play(.1);
 const hover=async sel=>{await p.locator(sel).hover({timeout:2500});await p.waitForTimeout(180)};
 await hover('[data-slot=l]');await check('#sheetcard',['Common']);
 const dagger=await cell('dagger');
 await hover(dagger);await shot('bag');await check('#sheetcard',['Common','Uncommon','Common']);
 await p.locator(await cell('hanged_hand')).click({timeout:2500});await play(.1);
 const bone=await cell('giants_bone');
 await p.setViewportSize({width:2560,height:1440});await play(.1);
 await hover(bone);await shot('relic');await check('#sheetcard',['Rare','Mythic']);
 await p.setViewportSize({width:1280,height:720});await play(.1);
 async function drop(sel,id,expected){
  await hover(sel);await p.mouse.down();await p.mouse.move(480,360,{steps:5});await p.mouse.up();await play(.1);
  await inventory(p);await play(.25);
  assert.equal(await p.evaluate(()=>SHEET.on),false);
  if(id==='giants_bone'){
   // A dropped relic waits for the hero to leave and return.
   for(const k of ['a','d']){await p.keyboard.down(k);await play(.55);await p.keyboard.up(k);await play(.25)}
   await p.waitForTimeout(400);await shot('near');await check('#cards',['Rare','Mythic'])}
  await p.keyboard.down('a');await play(.68);await p.keyboard.up('a');await play(.25);
  const plates=await p.evaluate(()=>ARMS.hover.plates().map(([t,,r])=>[t.id,r]));
  console.log(plates);
  const [x,y,X,Y]=plates.find(([k])=>k===id)[1];
  await p.mouse.move((x+X)/2,(y+Y)/2);await play(.38);await p.waitForTimeout(160);
  await shot(id);await check('#itemcard',expected);
 }
 await drop(bone,'giants_bone',['Rare','Mythic']);
 await inventory(p);await play(.1);
 await drop(dagger,'dagger',['Common','Uncommon','Common']);
 await p.mouse.down({button:'right'});await play(.08);await p.mouse.up({button:'right'});
 assert.equal(await p.evaluate(()=>FIGHT.state),'slash');
 assert.deepEqual(errors.filter(e=>!/404/.test(e)),[]);
}finally{await close()}
