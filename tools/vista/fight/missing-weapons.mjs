// A weapon whose model does not come must not stop the fight, cost him anything or be written down as lost.
//   node missing-weapons.mjs            the loading alone (js/assets.js: gear). No browser, no graphics
//   node missing-weapons.mjs game [folder for stills]   the real WebGPU fight, hidden: the answers of the server are spoiled, his save is one of this browser alone
import {inventory,INTERACT} from '../controls.mjs';
import {register} from 'node:module';import {pathToFileURL as url,fileURLToPath as P} from 'node:url';import fs from 'node:fs';
const V=P(new URL('../../../game/vista/',import.meta.url)),J=JSON.stringify;let bad=0,all=0;const ok=(what,good,seen)=>{all++;if(!good)bad++;console.log(`${good?'  ok ':' BAD '} ${what}${!good&&seen!==undefined?'  '+J(seen):''}`)};
let stray=0;process.on('unhandledRejection',e=>{stray++;console.log('  stray rejection:',e?.message)});

async function loading(){
 register('data:text/javascript,'+encodeURIComponent(`const three=${J(url(V+'lib/three.module.js').href)};export async function resolve(s,c,n){if(s==='three')s=${J(url(fs.existsSync(V+'lib/three.module.js')?V+'lib/three.module.js':V+'lib/'+fs.readdirSync(V+'lib').find(f=>/^three(\.module)?(\.min)?\.js$/.test(f))).href)};if(/^\\.\\/(material|bounce)\\.js$/.test(s))return{url:'data:text/javascript,export const surface=0,fromGLTF=0,loadBounce=0;',shortCircuit:true};return n(s,c)}export async function load(u,c,n){return n(u,u.startsWith('file:')&&u.includes('/vista/')?{...c,format:'module'}:c)}`));
 const {Assets,GEAR}=await import(url(V+'js/assets.js').href);Object.assign(GEAR,{quiet:.2,unpack:.4,most:1.2,rest:.02,tick:.02});
 const never=s=>new Promise((_,no)=>s.addEventListener('abort',()=>no(Error('broken off'))));let asked,broken;
 const says={good:async()=>new Response('glTF'),torn:async()=>new Response('torn'),s503:async()=>new Response('',{status:503}),s404:async()=>new Response('',{status:404}),net:async()=>{throw TypeError('Failed to fetch')},silent:(u,o)=>{o.signal.addEventListener('abort',()=>broken++);return never(o.signal)},
  half:async(u,o)=>{o.signal.addEventListener('abort',()=>broken++);return new Response(new ReadableStream({start(c){c.enqueue(new Uint8Array(3))}}))},drip:async()=>{let t;return new Response(new ReadableStream({start(c){t=setInterval(()=>c.enqueue(new Uint8Array(1)),30)},cancel(){clearInterval(t)}}))},
  slow:async()=>{let n=0;return new Response(new ReadableStream({async pull(c){await new Promise(r=>setTimeout(r,120));if(n<4)c.enqueue(new TextEncoder().encode('glTF'[n++]));else c.close()}}))}};
 const go=async(...L)=>{asked=[];broken=0;const A=new Assets(null,false);A.g={parseAsync:async b=>{if(new TextDecoder().decode(b)!=='glTF')throw Error('not a model');return{scene:{clone:()=>({traverse(){}}),traverse(){}}}}};globalThis.fetch=(u,o)=>{const k=L[Math.min(asked.length,L.length-1)];asked.push(o.cache);return says[k](u,o)};const t=Date.now(),try_=()=>A.glb('w.glb',{},{},true).then(()=>true,e=>e.message),got=await Promise.all([try_(),try_()]);return{A,try_,got,n:asked.length,kept:A.c.has('gw.glb'),t:Date.now()-t}};
 let q=await go('good');ok('it comes: asked once for two, kept',q.got.every(g=>g===true)&&q.n===1&&q.kept,q);
 for(const k of ['s503','net','torn','silent','half']){q=await go(k,'good');ok(k+', then good: the second try has it, past the cache',q.got.every(g=>g===true)&&q.n===2&&q.kept&&asked[1]==='reload',[q.got,q.n]);if(k==='silent'||k==='half')ok('  the silent request was broken off',broken>=1,broken)}
 for(const k of ['s503','net','torn','silent','half','drip']){q=await go(k);ok(k+' for good: two tries, an end, nothing kept',q.got.every(g=>typeof g==='string')&&q.n===2&&!q.kept&&q.t<8000,[q.got,q.n,q.kept,q.t]);globalThis.fetch=says.good;ok('  asked again later it comes',await q.try_()===true&&q.A.c.has('gw.glb'))}
 q=await go('s404');ok('404: one try, nothing kept',q.n===1&&!q.kept&&typeof q.got[0]==='string',q.n);
 q=await go('slow');ok('slow but coming is waited for: one try',q.n===1&&q.got[0]===true&&q.t>400,[q.got,q.n,q.t]);
 await new Promise(r=>setTimeout(r,60));ok('no stray rejection',!stray);await words()}

// what he is told of it (js/weapons-fight.js: miss), with a clock of our own: it waits for the fight to begin, and no longer than there is one to wait for. How a start fails is taken from fight.js itself
async function words(){
 const {Armed}=await import(url(V+'js/weapons-fight.js').href),end=/boot\(\)\.catch\((e=>\{.*\})\);/.exec(fs.readFileSync(V+'js/fight.js','utf8'))?.[1],real=globalThis.setTimeout;
 const scene=()=>{const said=[],load={is:new Set(['gone']),classList:{add:c=>load.is.add(c),remove:c=>load.is.delete(c)},querySelector:()=>({})};globalThis.document={querySelector:q=>q==='#load'||q==='#load.bad'&&load.is.has('bad')?load:null};
  const A=Object.assign(Object.create(Armed.prototype),{F:{ready:false,hud:{shown:'',caption(...a){said.push(a);this.shown=a[0]}}},missing:new Set(),kit:{weapons:{pistol:{name:'Cinder Maw'},dagger:{name:'Dagger'}}}});let due=[];globalThis.setTimeout=(f,t)=>due.push(f);
  return{A,said,load,due:()=>due.length,tick(n=1){for(;n--;){const d=due;due=[];for(const f of d)f()}},fails(){const e=console.error;console.error=()=>{};try{Function('return '+end)()(Error('broken'))}finally{console.error=e}}}};
 try{
  let s=scene();s.A.miss('pistol');s.A.miss('dagger');s.tick(50);ok('while the fight loads: one clock for both, nothing said yet',s.due()===1&&!s.said.length,[s.due(),s.said]);s.A.F.ready=true;s.tick();ok('it begins: said once, both named, the clock stands',s.said.length===1&&s.said[0][0]==='Cinder Maw and Dagger'&&/still working/.test(s.said[0][1])&&!s.due(),[s.said,s.due()]);
  s.A.found('pistol');s.A.miss('dagger');s.tick();ok('missing again later: said again',s.said.length===2&&s.said[1][0]==='Dagger'&&!s.due(),s.said);
  s=scene();s.A.miss('pistol');s.tick(5);s.fails();ok('fight.js marks a start that failed',s.load.is.has('bad'));s.tick();ok('the start fails: the clock stands, nothing is said',!s.due()&&!s.said.length,[s.due(),s.said]);s.A.miss('dagger');s.tick(3);ok('and nothing sets it going again',!s.due()&&!s.said.length,[s.due(),s.said]);
  s=scene();s.fails();s.A.miss('pistol');s.tick();ok('it had failed before the first word: the same',!s.due()&&!s.said.length,s.due());
 }finally{globalThis.setTimeout=real;delete globalThis.document}}

async function game(out){
 const {open}=await import('../gpu/lib.mjs');if(out)fs.mkdirSync(out,{recursive:true});
 const how={},asked={},errors=[],C='shrine-path-01',GUN='pistol';
 const g=await open({page:null,size:out?'1600x900':'960x540',max:60,cut:300}),{p}=g;
 try{
  p.on('pageerror',e=>errors.push(e.message));await p.addInitScript(()=>{window.strays=[];addEventListener('unhandledrejection',e=>{strays.push(String(e.reason?.message||e.reason));console.error('stray rejection')})});
  await p.route('**/assets/weapons/*.glb',r=>{const id=/(\w+)\.glb/.exec(r.request().url())[1],n=asked[id]=(asked[id]||0)+1,h=how[id];if(h==='503'||h==='once'&&n===1)return r.fulfill({status:503,body:''});if(h==='404')return r.fulfill({status:404,body:''});if(h==='torn')return r.fulfill({status:200,body:'torn',contentType:'model/gltf-binary'});if(h==='silent')return;/* no answer, ever */return r.continue()});
  const load=async(h={},query='')=>{for(const k in how)delete how[k];for(const k in asked)delete asked[k];Object.assign(how,h);const t=Date.now();await p.goto(g.url+'gpu-fight.html?enemy='+(process.env.ENEMY||'bellshrine')+'&dpr=1&shake=0&tier='+(out?'High':'Low')+query);await p.waitForFunction(()=>window.VISTA?.ready||document.querySelector('#load.bad'),null,{timeout:120000});const v=Date.now();await p.waitForFunction(()=>window.FIGHT?.ready&&window.ARMS,null,{timeout:40000});process.emit('director:test-active');await p.waitForTimeout(300);return{all:v-t,arms:Date.now()-v}};
  const raw=()=>p.evaluate(()=>localStorage.getItem('vista-bag')),state=()=>p.evaluate(()=>{const A=ARMS,B=A.bag,H=A.hands,full=id=>H.things.filter(t=>t.id===id).map(t=>!!A.items.get(t.uid)?.userData.full);return{full:{dagger:full('dagger'),thornblade:full('thornblade'),pistol:full('pistol')},l:H.l.thing?.id,r:H.r.thing?.id,bag:B?.cells().filter(Boolean).map(c=>c.id),missing:[...A.missing],heat:!!A.thorn?.heat,say:FIGHT.hud.shown,sub:FIGHT.hud.say.children[1].textContent,lit:FIGHT.hud.say.style.opacity,strays,restored:B?.restored}});
  const stats=()=>p.evaluate(()=>{const t=ARMS.hands.things.find(t=>t.id==='pistol'),w=ARMS.hands.rolled(t);return JSON.stringify([w.damage,w.cooldown,w.scatter,t.chest,t.gunAffixes])});
  const still=async n=>{if(out)await p.screenshot({path:`${out}/${n}.png`});process.emit('director:test-active')};
  const cell=id=>p.evaluate(id=>ARMS.bag.cells().findIndex(c=>c?.id===id),id),equip=async(id,h='r')=>{const c=await cell(id);const q=await p.evaluate(([c,h])=>{const F=FIGHT;F.safe=99;const q=ARMS.bag.equip(c,h);return[q.ok,q.why]},[c,h]);await p.waitForTimeout(350);return q};
  // he aims away from everybody, on the real mouse of the page
  const hear=()=>p.evaluate(()=>{window.heard=[];window.off?.();window.off=ARMS.on((k,d)=>{if(['chaosBlast','cleave','buries','empty','swing','ready'].includes(k))heard.push([k,k==='cleave'?{full:d.charged,power:+d.power.toFixed(2),reach:d.growth}:0,FIGHT.hp])});FIGHT.hp=100;FIGHT.safe=99}),told=()=>p.evaluate(()=>heard);
  const charge=async n=>{await hear();await p.mouse.move(700,300);await p.mouse.down({button:'left'});await p.waitForFunction(()=>ARMS.hands.now?.ready,null,{timeout:15000}).catch(()=>{});const top=await p.evaluate(()=>[ARMS.thorn.size,FIGHT.hero.at_tip_r.position.y,ARMS.thorn.heat?.value??null]);await still(n);await p.mouse.up({button:'left'});await p.waitForFunction(()=>heard.some(h=>h[0]==='buries')&&FIGHT.state==='free',null,{timeout:15000}).catch(()=>{});await p.waitForTimeout(500);return{top,heard:await told(),end:await p.evaluate(()=>[ARMS.thorn.size,FIGHT.hero.at_tip_r.position.y])}};
  const shoot=async()=>{await hear();await p.mouse.click(700,300,{button:'right'});await p.waitForFunction(()=>heard.some(h=>h[0]==='ready'),null,{timeout:15000}).catch(()=>{});return told()};

  console.log('\nAs it should be: the chest pays once');
  await load();const paid=await p.evaluate(([g,c])=>[ARMS.bag.grantWeapon(g,c),ARMS.bag.grantWeapon(g,c)],[GUN,C]);ok('paid once',paid[0]&&!paid[1],paid);await p.waitForFunction(()=>[...ARMS.items.values()].some(o=>o.name==='pistol'&&o.userData.full),null,{timeout:20000});const save=await raw(),mine=await stats();ok('the bonuses are written down',JSON.parse(save).gunRolls[C]?.length>=2,save);

  console.log('\nThe gun gets 503, the Thorn-iron no answer at all, the daggers fail once');
  let t=await load({pistol:'503',thornblade:'silent',dagger:'once'}),s=await state();console.log('  ',J(t),J(asked));
  ok('the fight begins, the weapons keep it waiting less than 16 s',s.restored&&t.arms<16000,t);ok('two tries each, no third at the beginning',/* the gun: two for him, two for the one shown in the chest (shrine-chest-show.js) */[2,4].includes(asked.pistol)&&asked.thornblade===2&&asked.dagger===2,asked);ok('the daggers came with the second',s.full.dagger.length>1&&s.full.dagger.every(Boolean),s.full);
  ok('he has all he had',J(s.bag)===J(JSON.parse(save).bag.filter(Boolean))&&s.l==='torch'&&s.r==='longsword',s);ok('his save is letter for letter the same',await raw()===save,await raw());ok('the bonuses of his gun count',await stats()===mine);
  ok('he is told',/Cinder Maw/.test(s.say)&&/Thorn/.test(s.say)&&+s.lit===1&&/safe/.test(s.sub),s);console.log('  ',s.say,'/',s.sub);await still('1-told');
  await inventory(p);await p.waitForTimeout(700);ok('the middle button opens the bag',await p.evaluate(()=>SHEET.on));await still('2-bag');await inventory(p);
  const at=await p.evaluate(()=>{FIGHT.safe=99;return FIGHT.pos.toArray()});await p.keyboard.down('KeyS');await p.waitForTimeout(700);await p.keyboard.up('KeyS');ok('he walks',await p.evaluate(a=>Math.hypot(FIGHT.pos.x-a[0],FIGHT.pos.z-a[2])>.5,at));

  ok('Thorn-iron into both hands',(await equip('thornblade','l'))[0]);let q=await charge('3-charge-unseen');console.log('  ',J(q));ok('its charge without a body: full, long, and into the ground',q.heard.some(h=>h[0]==='cleave'&&h[1].full&&h[1].reach>1.7)&&q.heard.some(h=>h[0]==='buries')&&q.top[0]>1.7&&q.top[1]>3,q);ok('and small again after it',!q.end[0]&&Math.abs(q.end[1]-1.70)<.01,q.end);
  await hear();await p.mouse.click(700,300,{button:'right'});await p.waitForTimeout(1500);ok('its other stroke',(await told()).some(h=>h[0]==='swing'));
  await p.waitForFunction(()=>ARMS.missing.has('thornblade')&&![...ARMS.items.values()].some(o=>o.userData.busy),null,{timeout:20000});ok('taken up it was asked for twice more, and no more',asked.thornblade===4,asked);
  ok('taken up a third time while the file is still missing',(await p.evaluate(()=>ARMS.bag.stow('l').ok))&&(await equip('thornblade','l'))[0]);ok('the gun into his right hand',(await equip(GUN))[0]);q=await shoot();ok('one shot, five health, loaded again',q.filter(h=>h[0]==='chaosBlast').length===1&&q.find(h=>h[0]==='ready')?.[2]===95,q);
  const no=await p.evaluate(async()=>{FIGHT.hp=5;heard.length=0;ARMS.press('r');ARMS.hands.release('r');await new Promise(r=>setTimeout(r,500));const o=[FIGHT.hp,heard.map(h=>h[0])];FIGHT.hp=100;return o});ok('at five health it refuses',no[0]===5&&no[1].join()==='empty',no);

  console.log('\nLaid down, taken up, and the file is there again');
  await p.waitForFunction(()=>![...ARMS.items.values()].some(o=>o.userData.busy),null,{timeout:20000});const before=asked.pistol;
  await p.evaluate(()=>{const B=ARMS.bag,at=id=>B.cells().findIndex(c=>c?.id===id);B.stow('r');B.drop(at('pistol'));B.equip(at('dagger'),'l')});await p.waitForFunction(()=>!ARMS.hands.r.thing&&ARMS.free,null,{timeout:8000}).catch(()=>{});ok('out of the bag it lies at his feet',await p.evaluate(()=>!!ARMS.hands.things.find(t=>t.id==='pistol').at&&!ARMS.hands.r.thing));await p.waitForTimeout(300);await still('4-laid');
  const claim=JSON.parse(await raw());ok('the claim and the bonuses stand while it lies there',claim.claimed[C]===GUN&&J(claim.gunRolls)===J(JSON.parse(save).gunRolls),claim);
  delete how.pistol;delete how.thornblade;await p.keyboard.press(INTERACT);await p.waitForFunction(()=>ARMS.hands.r.thing?.id==='pistol',null,{timeout:8000}).catch(()=>{});await p.waitForFunction(()=>ARMS.items.get(ARMS.hands.r.thing?.uid)?.userData.full,null,{timeout:20000}).catch(()=>{});await p.waitForTimeout(900);s=await state();ok('E takes it up, and now it has its body',s.r===GUN&&s.full.pistol.join()==='true'&&asked.pistol===before+1,[s,asked.pistol,before]);
  const seen=()=>p.evaluate(()=>{const A=ARMS,o=A.items.get(A.hands.r.thing.uid),L=[];o.traverse(m=>m.isMesh&&L.push([m.visible,!!m.userData.inPlace,VISTA.world.dynamic.includes(m)]));let q=o;while(q.parent)q=q.parent;return{n:L.length,good:L.every(x=>x.every(Boolean)),held:FIGHT.hero.holds.r===o,root:!!q.isScene}});let w=await seen();ok('drawn, in his fist',w.n>0&&w.good&&w.held,w);ok('and the words about it are gone',!/Cinder/.test((await state()).say));ok('the bore is the model\'s own',await p.evaluate(()=>!!ARMS.items.get(ARMS.hands.r.thing.uid).userData.muzzle));await still('5-gun-back');q=await shoot();ok('and it fires',q.filter(h=>h[0]==='chaosBlast').length===1,q);
  // the Thorn-iron comes while he is charging it
  how.thornblade='silent';let let_;await p.route('**/assets/weapons/thornblade.glb',async r=>{await new Promise(r=>let_=r);await r.continue()});await equip('thornblade','l');await hear();await p.mouse.move(700,300);await p.mouse.down({button:'left'});await p.waitForFunction(()=>ARMS.thorn.size>1,null,{timeout:15000});const un=await p.evaluate(()=>!ARMS.thorn.heat);let_();await p.waitForFunction(()=>ARMS.thorn.heat,null,{timeout:20000});await p.waitForFunction(()=>ARMS.hands.now?.ready&&ARMS.thorn.iron,null,{timeout:15000}).catch(()=>{});await p.waitForTimeout(400);
  const mid=await p.evaluate(()=>[ARMS.thorn.size,ARMS.thorn.heat.value,ARMS.thorn.iron?.parts.length]);await still('6-iron-back-mid-charge');await p.mouse.up({button:'left'});await p.waitForTimeout(2500);ok('its model comes in the middle of a charge: it grows and glows from then on',un&&mid[0]>1.7&&mid[1]===1&&mid[2]>0,[un,mid]);w=await seen();ok('drawn, in his fists',w.n>0&&w.good&&w.held,w);
  q=await charge('7-charge');ok('the next charge is the same as ever',q.heard.some(h=>h[0]==='cleave'&&h[1].full)&&q.top[2]===1&&!q.end[0],q);s=await state();ok('nothing is missing any more',!s.missing.length&&Object.values(s.full).flat().every(Boolean),s);await p.unroute('**/assets/weapons/thornblade.glb');

  console.log('\nFiles that are not there or torn, a hand that is empty to the eye from the start');
  const held=JSON.parse(await raw());ok('he goes with the Thorn-iron in his hands',held.l==='thornblade',held);const was=await raw();
  await load({pistol:'404',thornblade:'torn',dagger:'404'});s=await state();ok('404 is asked for once, a torn file twice',[1,2].includes(asked.pistol)/* him, and the one in the chest */&&asked.dagger===1&&asked.thornblade===2,asked);ok('he holds it all the same, his save is as it was',s.l==='thornblade'&&s.restored&&await raw()===was,s);ok('all three are named',/Cinder Maw/.test(s.say)&&/agger/.test(s.say)&&/Thorn/.test(s.say),s.say);await still('8-three');
  await p.evaluate(()=>{FIGHT.reset(FIGHT.spots.again)});await p.waitForTimeout(400);q=await charge('9-again');ok('after a fall it still charges',q.heard.some(h=>h[0]==='cleave'&&h[1].full),q);
  ok('the bag says no a second time to the chest',await p.evaluate(([g,c])=>!ARMS.bag.grantWeapon(g,c)&&ARMS.bag.claimed(c),[GUN,C]));

  console.log('\nThe next load, all there');
  await load();s=await state();ok('everything has its body, nothing is said',Object.values(s.full).flat().every(Boolean)&&!s.missing.length&&!/Cinder|Thorn/.test(s.say),s);ok('one gun, the same bonuses, the same save',await stats()===mine&&await raw()===was&&s.full.pistol.length===1,s);
  await load({thornblade:'503',dagger:'503'},'&bag=0');s=await state();ok('and without a bag (?bag=0) the fight begins too',s.full.thornblade.join()==='false'&&s.missing.length===2&&asked.thornblade===2,[s,asked]);

  ok('no error of the page, no stray rejection',!errors.length&&!s.strays.length,[errors,s.strays]);
 }finally{await g.end()}}

const [what,out]=process.argv.slice(2);await(what==='game'?game(out):loading());console.log(`\n${all-bad} of ${all} good`);process.exit(bad?1:0);
