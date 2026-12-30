// The opening of the shrine's chest (js/shrine-chest-show.js) against its rules: it shows only what is already saved, and says so once.  node tools/vista/fight/chest-show.mjs
// What the bag does is shrine-chest.mjs and chest-save.mjs.
import {start} from './shrine-chest-lib.mjs';
const J=JSON.stringify;let bad=0;const ok=(w,y,m)=>{if(!y)bad++;console.log(`  ${y?'ok  ':'FAIL'} ${w}${y||m===undefined?'':' ('+J(m)+')'}`)},KEY='vista-bag';
const g=await start({size:'640x360',tier:'Low'}),{p,go}=g,q=(f,a)=>p.evaluate(f,a),U=()=>p.keyboard.press('u');
const run=s=>q(async s=>{for(let n=Math.round(s*60);n>0;n-=6){VISTA.frames(Math.min(6,n),1/60);await new Promise(r=>setTimeout(r))}},s);
const see=()=>q(k=>{let lid,gift,heap;VISTA.world.solid.traverse(o=>{if(o.name==='lid')lid=o;if(o.name==='the gift')gift=o});const L=VISTA.world.lamps.filter(l=>l.fight==='chest').map(l=>+(l.p.y>-80?l.colU.value.x:0).toFixed(2)),s=JSON.parse(localStorage.getItem(k)||'null');return{lid:+lid.rotation.x.toFixed(2),lamps:L,gift:!!gift?.visible,got:GOT.length,claimed:!!s?.claimed?.['shrine-path-01'],guns:ARMS.hands.things.filter(t=>t.id==='pistol').length}},KEY);
const begin=async(at=[9.75,7.15])=>{await go('enemy=bellshrine');await q(at=>{FIGHT.him.step=()=>{};FIGHT.wound=()=>false;window.GOT=[];addEventListener('chest-reward',e=>{const d=e.detail,s=JSON.parse(localStorage.getItem('vista-bag'));GOT.push({kind:d.kind,id:d.id,uid:d.uid,aff:d.gunAffixes,from:d.from,at:d.at(),saved:s?.claimed?.['shrine-path-01']})});FIGHT.reset([...at,2.8])},at);await run(2.5)};
const again=()=>q(k=>localStorage.removeItem(k),KEY);
try{
 console.log('Shut');await begin([-6.2,-3.3]);let s=await see();ok('far away it is dark',s.lid===0&&s.lamps.every(v=>v===0),s);
 await q(()=>FIGHT.reset([9.75,7.15,2.8]));await run(2.5);s=await see();ok('near it the little light leaks out, the big one is out',s.lid===0&&s.lamps[0]===0&&s.lamps[1]>.5,s);
 console.log('The save fails');await q(()=>{window.SET=Storage.prototype.setItem;Storage.prototype.setItem=function(k,v){if(k!=='vista-bag')return SET.call(this,k,v);window.WHO??=Error().stack;throw new DOMException('Full','QuotaExceededError')}});await U();await run(1);s=await see();ok('shut and dark, nothing shown, nothing given',s.lid===0&&s.lamps[0]===0&&s.lamps[1]<.1&&s.got===0&&s.guns===0&&!s.claimed,s);
 await q(()=>{Storage.prototype.setItem=SET;return WHO});await run(4);s=await see();ok('then it draws the eye again',s.lid===0&&s.lamps[1]>.5,s);
 console.log('It opens');await U();s=await see();ok('given and saved before anything moves',s.claimed&&s.guns===1&&s.got===0,s);
 const way=[],from=await q(()=>FIGHT.pos.toArray());for(let i=0;i<12;i++){await run(.1);way.push(await see())}ok('the lid is thrown back, never through its stops',way.at(-1).lid===-1.75&&Math.min(...way.map(w=>w.lid))>=-1.82,way.map(w=>w.lid));ok('light floods out',Math.max(...way.map(w=>w.lamps[0]))>90,way.map(w=>w.lamps));
 await q(()=>{const f=FIGHT;for(let i=0;i<30;i++)f.step(1/60,f.clock,-1,.3)});const to=await q(()=>({p:FIGHT.pos.toArray(),paused:!!FIGHT.paused}));ok('he can walk meanwhile, the fight goes on',Math.hypot(to.p[0]-from[0],to.p[2]-from[2])>.8&&!to.paused,[from,to]);
 await run(.6);s=await see();const got=await q(()=>GOT[0]),thing=await q(()=>{const t=ARMS.hands.things.find(t=>t.id==='pistol');return{uid:t.uid,aff:t.gunAffixes}});
 ok('said once, with the gun and the bonuses that are saved',s.got===1&&got.id==='pistol'&&got.uid===thing.uid&&J(got.aff)===J(thing.aff)&&got.aff.length>=2&&got.aff.length<=6&&got.saved==='pistol'&&got.from==='shrine-path-01',[got,thing]);ok('it hangs at the height of his head',s.gift&&got.at[1]+2.535>1.3&&got.at[1]+2.535<2.1,got.at);
 await run(2.5);s=await see();ok('gone into the bag',!s.gift&&s.guns===1,s);await run(4);s=await see();ok('open, a low glow',s.lid===-1.75&&s.lamps[0]>1&&s.lamps[0]<8&&s.got===1,s);
 console.log('Later');await begin();s=await see();ok('open from the first, quiet, the same low glow, nothing shown or said again',s.lid===-1.75&&!s.gift&&s.got===0&&s.guns===1&&s.lamps[0]>1&&s.lamps[0]<8&&s.lamps[1]===0,s);ok('and no sound of it',await q(()=>!Object.keys(FIGHT.snd.n||{}).some(k=>/^chest/.test(k)&&FIGHT.snd.n[k]>0)));
 console.log('Somebody shows a card');for(const [how,fn] of [['it says yes: the gun hangs until it lets go',()=>{window.LOOT={reveal:w=>{window.HELD=w;return true}}}],['it says no: the gun goes by itself',()=>{window.LOOT={reveal:()=>false}}],['it breaks: the gun goes by itself',()=>{window.LOOT={reveal:()=>{throw Error('no card')}}}]]){
  await again();await begin();await q(fn);await U();await run(4);s=await see();if(/yes/.test(how)){const hung=s.gift;await q(()=>HELD.onFly());await run(.8);s=await see();ok(how,hung&&!s.gift&&s.guns===1,[hung,s])}else ok(how,!s.gift&&s.guns===1&&s.claimed,s)}
 await again();await begin();await q(()=>{window.LOOT={reveal:()=>true}});await U();await run(8.6);s=await see();ok('it says yes and never lets go: the gun goes all the same',!s.gift&&s.guns===1,s);
 const E=g.errors.filter(e=>!/404/.test(e));ok('no errors on the page',!E.length,E);
}catch(e){bad++;console.log('  FAILED',e.stack?.slice(0,900))}finally{await g.close()}
console.log(bad?`\n${bad} FAILED`:'\nall good');process.exit(bad?1:0);
