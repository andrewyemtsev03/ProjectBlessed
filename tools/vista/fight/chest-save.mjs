// What a chest has given is his for good, and the bonuses of its gun with it (rolls: js/gun-affixes.js): the bag's save (js/inventory-fight.js) with several windows open, with a browser that does not let us read or write, and with a damaged record. No browser and no graphics: the real rules, only bodies and pictures are stood in for.
//   node chest-save.mjs [folder with the js to test, default game/vista/js]
import {register} from 'node:module';import fs from 'node:fs';import path from 'node:path';import {pathToFileURL as url,fileURLToPath} from 'node:url';
const JS=path.resolve(process.argv[2]||fileURLToPath(new URL('../../../game/vista/js',import.meta.url))),at=f=>url(path.join(JS,f)).href;
const STUB={'./fight.js':'export const before=globalThis.BEFORE;','./held.js':'export const blank=(a,id)=>globalThis.BLANK(id);export const enterItem=()=>{};','./relic-bodies.js':'export const relicBody=async()=>({visible:true,removeFromParent(){}});'};
register('data:text/javascript,'+encodeURIComponent(`const S=${JSON.stringify(STUB)};export async function resolve(s,c,n){return c.parentURL?.includes('inventory-fight.js')&&S[s]?{url:'data:text/javascript,'+encodeURIComponent(S[s]),shortCircuit:true}:n(s,c)}export async function load(u,c,n){return n(u,u.startsWith('file:')?{...c,format:'module'}:c)}`));
/* the same dice every time */let dice=7;Math.random=()=>(dice=dice*16807%2147483647)/2147483647;
const {validGunAffixes:valid,gunStats}=await import(at('gun-affixes.js'));
const json=JSON.parse(fs.readFileSync(path.join(JS,'weapons.json'),'utf8'));
const {arsenal,TwoHands}=await import(at('weapons.js')),{Relics}=await import(at('relics.js'));

/* the browser */
const body=(ready=Promise.resolve())=>({visible:true,removeFromParent(){},userData:{ready}}),plainBody=()=>body();
let disk={},noRead=false,noWrite=false,writes=0;
globalThis.BEFORE=[];globalThis.BLANK=plainBody;globalThis.location={search:''};globalThis.fetch=async()=>({json:async()=>structuredClone(json)});
globalThis.localStorage={getItem:k=>{if(noRead)throw Error('SecurityError');return Object.hasOwn(disk,k)?disk[k]:null},setItem:(k,v)=>{if(noWrite)throw Error('QuotaExceededError');writes++;disk[k]=String(v)}};
await import(at('inventory-fight.js'));location.search='?bag=0';await import(at('inventory-fight.js')+'?off');const [ON,OFF]=BEFORE;
const K='vista-bag',C='shrine-path-01',GUN='pistol',J=JSON.stringify,save=()=>JSON.parse(disk[K]),raw=()=>disk[K],put=o=>{disk={};noRead=noWrite=false;if(o!==undefined)disk[K]=typeof o==='string'?o:J(o)};
// one window with the fight open. Loading the game again is one more of these
async function tab(hook=ON){
 const kit=arsenal(structuredClone(json),{}),H=new TwoHands(kit),R=new Relics({...json.relics}),F={ready:true,input:{live:true},paused:false,fallen:0,state:'free',pos:{x:0,y:0,z:0},face:0,arena:{on:()=>true,y:()=>0},hero:{o:{as:0}},snd:{play(){}},world:{},quiet(){}};
 for(const [h,id] of [['l','torch'],['r','longsword']])H.take(h,F.pos,H.put(id,{x:0,y:0,z:0}));
 const A={F,hands:H,skills:{relic:R},kit,items:new Map(H.things.map(t=>[t.uid,body()])),dress(){},tell(){},bears:{lies(){},write(){},bodies:new Map(),rest(){},cards:{pic(){}}},wield:{write(){}},torch:()=>'held',way:()=>({tip:[0,0,0]}),lying:{torch:{position:{set(){}}}},rest(){},free:true};
 globalThis.window={ARMS:A};await hook(F);return A.bag}
const count=(b,id=GUN)=>[...b.hands.things,...b.relics.things,...b.away].filter(t=>t.id===id).length+b.over.filter(x=>x===id).length;
const stored=(id=GUN,s=save())=>[s.l,s.r,...s.bag,...s.over].filter(x=>x===id).length;
const cell=(b,id=GUN)=>b.cells().findIndex(c=>c?.id===id),pay=(b,id=GUN,chest=C)=>b.grantWeapon(id,chest),free=b=>b.cells().findLastIndex(c=>!c),stir=b=>b.move(cell(b,'dagger'),free(b));
const START={torch:1,longsword:1,dagger:2,thornblade:1},whole=b=>Object.entries(START).every(([id,n])=>count(b,id)===n);
let bad=0,all=0;const ok=(what,good,seen)=>{all++;if(!good)bad++;console.log(`${good?'  ok ':' BAD '} ${what}${!good&&seen!==undefined?'  '+J(seen):''}`)},part=t=>console.log('\n'+t);
// the next load: one gun, the chest open, nothing given again, the starters whole; and the one after that the same
const reload=async(what,n=1)=>{for(const w of ['','  and once more']){const N=await tab(),got={guns:count(N),claimed:N.claimed(C),again:pay(N),starters:whole(N)};ok(`${what}: loaded again${w}, ${n===1?'one gun':n+' guns'}, chest open, starters whole`,got.guns===n&&got.claimed&&!got.again&&got.starters&&count(N)===n,got);stir(N);ok(`${what}:   and it is written so${w}`,save().claimed[C]===GUN&&stored()===n,save())}};

part('A window from before');
{put();const A=await tab(),B=await tab();ok('A opens the chest',pay(A)&&save().claimed[C]===GUN&&stored()===1);ok('B moves a dagger, the claim stands',stir(B).ok&&save().claimed[C]===GUN,save().claimed);ok('B has learned of it, the chest is open there too',B.claimed(C)&&!pay(B)&&count(B)===0);await reload('stale move')}
{put();const A=await tab(),B=await tab();pay(A);ok('B asks the chest first: refused, nothing written',(()=>{const w=raw();return pay(B)===false&&raw()===w&&B.claimed(C)})());await reload('stale chest')}
{put();const A=await tab(),B=await tab();pay(A);ok('write({claimed:{}}) takes nothing back',B.write({claimed:{}})&&save().claimed[C]===GUN);B.write({claimed:{other:'dagger'}});ok('write({claimed}) adds to what is there',J(save().claimed)===J({[C]:GUN,other:'dagger'}),save().claimed);B.write({claimed:{[C]:'dagger'}});ok('and cannot make it another weapon',save().claimed[C]===GUN)}
{put();const A=await tab(),B=await tab();pay(A);stir(B);stir(A);ok('A writes after B: the gun is in the save again',stored()===1);await reload('there and back')}
{put();const A=await tab(),B=await tab();pay(A,GUN,'other-chest');ok('two chests in two windows: both pay',pay(B)&&save().claimed[C]===GUN&&save().claimed['other-chest']===GUN);await reload('two chests',2)}

part('A chest opened while another window loads');
for(const act of ['moves a dagger','only finishes loading']){put();const A=await tab();let go,seen;const gate=new Promise(r=>go=r),begun=new Promise(r=>seen=r);globalThis.BLANK=()=>{seen();return body(gate)};const p=tab();await begun;const early=window.ARMS.bag;globalThis.BLANK=plainBody;ok('the other window is still loading',early.restored===false&&early.write()===false);pay(A);go();const B=await p;ok('it knows of the chest as soon as it is there',B.claimed(C)&&!pay(B));if(act==='moves a dagger')stir(B);ok(`B ${act}: the claim stands`,save().claimed[C]===GUN,save().claimed);await reload('loading, '+act)}

part('Reading fails');
{put();pay(await tab());const was=raw();noRead=true;const B=await tab();ok('at the load: he starts with the bare kit, no chest pays',whole(B)&&!pay(B)&&count(B)===0);stir(B);ok('nothing is written over what cannot be read',raw()===was);noRead=false;stir(B);ok('it can be read again: the bare kit does not replace his bag',raw()===was);ok('and the chest is known to be open',B.claimed(C)&&!pay(B)&&raw()===was);await reload('failed load')}
{put();noRead=true;const B=await tab();noRead=false;ok('at the load, but nothing was there: he goes on as usual',stir(B).ok&&pay(B)&&stored()===1);await reload('failed first load')}
{put();const A=await tab(),B=await tab();pay(A);const was=raw();noRead=true;ok('in the middle: write says no, the record is untouched',B.write({flags:1})===false&&raw()===was);ok('a chest gives nothing then',!pay(B)&&count(B)===0&&raw()===was);noRead=false;ok('then it is tried again: written, the claim with it',B.write()&&save().claimed[C]===GUN);await reload('failed read')}
{put();const A=await tab();noRead=true;const r=pay(A);noRead=false;ok('at an unopened chest: refused, shut, and the next try pays once',!r&&!A.claimed(C)&&pay(A)&&!pay(A)&&stored()===1);await reload('retried read')}

part('Writing fails, refusals');
{put();const A=await tab();A.write({flags:{one:true}});const was=raw(),cells=J(A.cells()),things=A.hands.things.length;noWrite=true;ok('the chest does not pay, nothing is left of it',!pay(A)&&!A.claimed(C)&&J(A.cells())===cells&&A.hands.things.length===things&&raw()===was);noWrite=false;ok('the next try pays, once',pay(A)&&!pay(A)&&count(A)===1&&stored()===1);ok('other fields are kept',save().flags.one===true);await reload('retried write')}
{put();const A=await tab(),B=await tab();pay(A);const was=raw();noWrite=true;stir(B);ok('a stale window that cannot write changes nothing',raw()===was);noWrite=false;await reload('stale failed write')}
{put();const A=await tab();A.write();const was=raw(),F=A.F,no=(w,on,un)=>{on();const r=pay(A);un();ok(`refused while ${w}`,!r&&raw()===was&&count(A)===0&&!A.claimed(C))};
 no('paused',()=>F.paused=true,()=>F.paused=false);no('fallen',()=>F.fallen=1,()=>F.fallen=0);no('held',()=>F.state='held',()=>F.state='free');no('in a move',()=>A.A.free=false,()=>A.A.free=true);no('not yet loaded',()=>A.restored=false,()=>A.restored=true);
 const n=[];while(A.room){const t=A.hands.put('dagger',null);A.put(t);n.push(t)}ok('refused with a full bag',!pay(A)&&raw()===was&&!A.claimed(C));const t=n.pop();A.bag[A.bag.findIndex(c=>c?.uid===t.uid)]=null;A.hands.things.splice(A.hands.things.indexOf(t),1);ok('and paid when there is room',pay(A)&&count(A)===1)}

part('He lays it down');
{put();const A=await tab();pay(A);ok('it is out of the save, the claim stays',A.drop(cell(A)).ok&&stored()===0&&save().claimed[C]===GUN);ok('it lies there and the chest gives no other',count(A)===1&&!pay(A)&&count(A)===1);await reload('left lying')}
{put();const A=await tab();pay(A);A.drop(cell(A));const t=A.hands.things.find(t=>t.id===GUN);ok('he picks it up: one',A.pick({thing:t,kind:'weapon'}).ok&&count(A)===1&&stored()===1);await reload('picked up')}

part('Damaged records');
const kept={v:1,l:'torch',r:'longsword',relic:null,bag:['dagger',GUN,'dagger','thornblade',...Array(32).fill(null)],over:[],flags:{two:2}};
for(const [w,claimed] of [['a list',[7]],['a number',7],['missing',undefined],['of the wrong kind',{[C]:7,later:{x:1}}]])for(const where of ['bag','over','hand']){const s=structuredClone({...kept,claimed});if(where!=='bag')s.bag[1]=null;if(where==='over')s.over=[GUN];if(where==='hand')s.r=GUN,s.bag[4]='longsword';put(s);const A=await tab(),r=pay(A);ok(`claims ${w}, the gun in his ${where}: no second one, and it is written down again`,!r&&count(A)===1&&A.claimed(C)&&save().claimed[C]===GUN&&stored()===1&&save().flags.two===2,save());if(w==='of the wrong kind')ok('  what is not understood is left there',save().claimed.later?.x===1);await reload('repaired '+where)}
{put({...kept,claimed:[7]});const A=await tab();noWrite=true;ok('it cannot be written down: still no second one, the chest stays shut',!pay(A)&&count(A)===1&&!A.claimed(C));noWrite=false;ok('  the next try does it',!pay(A)&&A.claimed(C)&&count(A)===1)}
{put({...kept,claimed:[7]});const A=await tab();A.drop(cell(A));ok('the gun lies on the ground: no second one',!pay(A)&&count(A)===1&&A.claimed(C))}
{put();const A=await tab();pay(A);const s=save();delete s.claimed;const B=await tab();put(s);ok('the claim is lost while he plays: the window that knows puts it back',stir(A).ok&&save().claimed[C]===GUN)}
{put();const A=await tab();ok('a chest that gives a dagger gives it, though he has two',pay(A,'dagger','test-chest')&&count(A,'dagger')===3&&save().claimed['test-chest']==='dagger'&&!pay(A,'dagger','test-chest'));ok('and the gun chest is still shut and pays',!A.claimed(C)&&pay(A)&&count(A)===1)}
for(const [w,s] of [['not JSON','{"v":1,"bag":['],['null','null'],['a number','7'],['a list','[1,2]'],['text','"x"']]){put(s);const A=await tab();ok(`the record is ${w}: he starts afresh, the chest pays once`,whole(A)&&!A.claimed(C)&&pay(A)&&!pay(A)&&stored()===1&&!('0' in save()));}
{const s={...kept,bag:kept.bag.slice(0,24),extra:[1]};s.bag[1]=null;put(s);const A=await tab();ok('an old record without claims: shut, pays, the rest is kept',!A.claimed(C)&&pay(A)&&J(save().extra)==='[1]'&&save().flags.two===2&&save().v===1);await reload('old record')}
{put({...kept,claimed:{[C]:GUN}});const was=raw(),A=await tab(OFF);ok('?bag=0 gives and writes nothing',!pay(A)&&!A.write()&&(stir(A),raw()===was))}

const gunOf=b=>[...b.hands.things,...b.away].filter(t=>t.id===GUN),roll=b=>gunOf(b)[0]?.gunAffixes,rolls=()=>save().gunRolls;
part('The bonuses of the gun');
{put();const A=await tab(),t0=writes;let told=null;const tell=A.A.tell;A.A.tell=(k,d)=>{tell(k,d);if(d.what==='grant')told=J(d.thing.gunAffixes)};pay(A);const q=J(roll(A));ok('two to six, in the one write that writes the claim, and there when it is told',valid(roll(A))&&writes===t0+1&&J(rolls())===J({[C]:roll(A)})&&told===q,save());
 const same=async w=>{ok(w+': the same',J(roll(A))===q&&J(rolls()[C])===q,rolls());const N=await tab();ok('  and loaded again',count(N)===1&&J(roll(N))===q&&J(rolls()[C])===q,roll(N))},arr=roll(A);
 A.equip(cell(A),'r');await same('into the right hand');A.equip(cell(A,'longsword'),'r');await same('changed for the sword');A.equip(cell(A),'l');A.stow('l');A.move(cell(A),30);await same('left hand, away, another cell');A.drop(cell(A));await same('laid down');const H=A.hands,g=gunOf(A)[0];H.take('r',A.F.pos,g);A.A.tell('took',{});await same('taken up from the ground');A.equip(cell(A,'dagger'),'r');A.equip(cell(A),'r');A.equip(cell(A,'thornblade'),'r');await same('changed for a blade for both hands');ok('all that time it was one array',roll(A)===arr);
 const S=await tab();ok('a window that asks for it again gets none and changes nothing',!pay(S)&&J(rolls()[C])===q);S.write({gunRolls:{},claimed:{}});ok('write({gunRolls:{}}) takes nothing back',J(rolls()[C])===q)}
{put();const A=await tab(),B=await tab();pay(A);const q=J(rolls());stir(B);ok('an older window writes: the bonuses stand',J(rolls())===q);B.write();const N=await tab();ok('  and the gun comes back with them',count(N)===1&&J({[C]:roll(N)})===q);stir(N);stir(A);ok('  whoever writes next',J(rolls())===q)}
{put();const A=await tab(),B=await tab();pay(A);const q=J(rolls());delete B.rolls;B.rolls={[C]:[{id:'damage',value:5},{id:'range',value:5}]};stir(B);ok('what is written is worth more than what a window believes',J(rolls())===q&&J({[C]:B.rolls[C]})===q)}
{put();const A=await tab();noWrite=true;const no=pay(A),kept=J(A.rolls[C]);const no2=pay(A);noWrite=false;ok('the chest cannot be written: nothing given, no bonuses saved',!no&&!no2&&count(A)===0&&!raw());ok('  the try that succeeds takes the first ones, not new ones',pay(A)&&J(rolls()[C])===kept&&J(roll(A))===kept)}
{put();const A=await tab();while(A.room)A.put(A.hands.put('dagger',null));ok('full bag: refused, no bonuses',!pay(A)&&!raw()&&!A.rolls[C])}
{put();const A=await tab();pay(A);const q=J(rolls()),s=save();s.bag=Array(36).fill('dagger');s.over=[GUN];put(s);const B=await tab();ok('no room for the gun at the load: it waits, its bonuses too',count(B)===1&&!gunOf(B).length);B.drop(3);B.write();ok('  written so',J(rolls())===q&&save().over.includes(GUN));B.drop(4);B.drop(5);const N=await tab();ok('  it comes at the next load, with them',J({[C]:roll(N)})===q,save())}
part('A gun from before there were bonuses');
const OLD={v:1,l:'torch',r:'longsword',relic:null,bag:['dagger','dagger','thornblade',null,null,GUN,...Array(30).fill(null)],over:[],flags:{two:2},claimed:{[C]:GUN}};
for(const [w,f] of [['in his bag',s=>s],['in his hand',s=>{s.r=GUN;s.bag[5]='longsword';return s}],['waiting for room',s=>{s.bag[5]=null;s.over=[GUN];return s}],['left lying',s=>{s.bag[5]=null;return s}],['beside bonuses nobody knows',s=>{s.gunRolls={other:'?'};return s}]]){
 const s=f(structuredClone(OLD));put(s);const t0=writes,A=await tab(),q=J(roll(A)),now=save();ok(w+': given some at the load, written down at once, no second gun',valid(roll(A))&&count(A)===1&&writes===t0+1&&J(now.gunRolls[C])===q&&J(now.claimed)===J({[C]:GUN}));const {gunRolls:_,...rest}=now,{gunRolls:o,...was}=s;ok('  nothing else in the record is touched',J(rest)===J(was)&&(!o||now.gunRolls.other==='?'));stir(A);let all=true;for(let i=0;i<4;i++){const N=await tab();all&&=J(roll(N))===q&&count(N)===1&&whole(N);stir(N)}ok('  the same for ever after, in four more loads',all&&J(rolls()[C])===q)}
{put(OLD);const [A,B]=await Promise.all([tab(),tab()]);ok('two windows at once: they agree',J(roll(A))===J(roll(B))&&J(rolls()[C])===J(roll(A)))}
{put(OLD);noWrite=true;const was=raw(),A=await tab();ok('it cannot be written: he plays on, the gun has none yet',count(A)===1&&roll(A)===undefined&&raw()===was);const mine=J(A.rolls[C]);stir(A);noWrite=false;stir(A);ok('  the next write that succeeds gives them, once',J(roll(A))===mine&&J(rolls()[C])===mine);const B=await tab();ok('  and they stay',J(roll(B))===mine)}
{put(OLD);noWrite=true;const A=await tab();noWrite=false;const B=await tab(),q=J(roll(B));stir(A);ok('another window was quicker: its bonuses are taken',J(roll(A))===q&&J(rolls()[C])===q)}
{put(OLD);noRead=true;const A=await tab();noRead=false;stir(A);ok('it cannot be read: nothing is given and nothing written',!gunOf(A).length&&J(save())===J(OLD))}
{const s=structuredClone(OLD);s.claimed=[7];put(s);const A=await tab();ok('no claim to be read: no bonuses yet',roll(A)===undefined);ok('  the chest writes it down again and the gun has its own',!pay(A)&&count(A)===1&&valid(roll(A))&&J(rolls()[C])===J(roll(A)))}
{put();const A=await tab();pay(A);const s=save(),q=J(s.gunRolls);s.claimed=[7];put(s);const B=await tab();pay(B);ok('the claim is lost, the bonuses are not: the same again',J(rolls())===q&&J({[C]:roll(B)})===q)}
{put();const A=await tab();ok('a dagger from a chest has none',pay(A,'dagger','test-chest')&&!('gunRolls' in save())&&gunOf(A).length===0)}
part('He shoots with the plain gun and its bonuses, once');
for(const [w,s] of [['from the chest',null],['from before there were bonuses',OLD]]){put(s??undefined);let A=await tab();if(!s)pay(A);const q=J(roll(A)),plain=J(json.weapons.pistol);let good=true,kit=true,fixed=true;for(let i=0;i<6;i++){const H=A.hands,base=H.kit.weapons.pistol,b=J(base),hand=i%2?'l':'r';A.equip(cell(A),hand);A.write();const want=J(gunStats(base,JSON.parse(q)));good&&=J(H.arms(hand))===want&&want!==b&&H.arms(hand)!==base;kit&&=J(base)===b&&J(A.names.weapons.pistol)===plain;const a=roll(A);for(const f of [()=>a.push({id:'range',value:20}),()=>{a[0].value++},()=>{a.length=0}])try{f();fixed=false}catch{}A.stow(hand);A.write();fixed&&=J(roll(A))===q&&J(rolls()[C])===q;A=await tab()}
 ok(w+': six fights, either hand, always the plain gun with this one roll',good);ok('  the plain gun stays plain',kit);ok('  a roll cannot be changed by anybody, on the gun or in the save',fixed&&J(rolls()[C])===q)}
part('Bonuses this page cannot read');
for(const [w,g] of [['a value beyond the known ones',{[C]:[{id:'damage',value:999},{id:'range',value:5}]}],['a kind it does not know',{[C]:[{id:'echo',value:3},{id:'range',value:5}]}],['another form',{[C]:{v:2,list:[1]}}],['none in the list',{[C]:[]}],['not even a list of chests',[7]]]){
 const s=structuredClone(OLD);s.gunRolls=g;put(s);const was=raw(),q=J(g),A=await tab();ok(w+': a plain gun, one, nothing written at the load',count(A)===1&&roll(A)===undefined&&raw()===was);stir(A);A.equip(cell(A),'r');A.stow('r');A.drop(cell(A));A.write({gunRolls:{}});const N=await tab();stir(N);ok('  it is left as it is, whatever he does',J(rolls())===q&&count(N)===1&&roll(N)===undefined&&!pay(N),save())}
{put();const A=await tab();pay(A);const s=save();s.gunRolls[C]=[{id:'later',value:1}];put(s);stir(A);ok('written so by another window while he plays: left, and the gun is plain',J(rolls()[C])===J(s.gunRolls[C])&&roll(A)===undefined)}
{/* the page before this one: it knows only names in claimed, and carries over what it does not know */put();const A=await tab();pay(A);const q=J(rolls()[C]),s=save(),old={v:1,...s,claimed:Object.fromEntries(Object.entries(s.claimed).filter(e=>typeof e[1]==='string')),bag:s.bag.map(x=>x===GUN?null:x)};put(old);const N=await tab();ok('an older page writes without the gun: claim and bonuses stand, one gun with the same',s.claimed[C]===GUN&&count(N)===1&&J(roll(N))===q&&!pay(N))}
part('Two guns, each with its own');
{put();const A=await tab();pay(A,GUN,'first');pay(A);const by=b=>Object.fromEntries(gunOf(b).map(t=>[t.chest,J(t.gunAffixes)])),q=by(A),place=b=>J([b.hands.l.thing,b.hands.r.thing,...b.bag.map(c=>b.thing(c))].map(t=>t?.id===GUN?t.gunAffixes:0)),step=async(w,f)=>{f();const p=place(A),N=await tab();ok(w+': each has its own, where it was',place(N)===p&&J(Object.entries(by(N)).sort())===J(Object.entries(q).sort()),[by(N),q])};
 ok('different ones',q.first!==q[C]);const cells=()=>A.cells().map((c,i)=>c?.id===GUN?i:-1).filter(i=>i>=0);await step('as given',()=>{});await step('changed about in the bag',()=>A.move(...cells()));await step('one in the hand',()=>A.equip(cells()[0],'r'));await step('one in each',()=>A.equip(cells()[0],'l'));await step('hands changed',()=>{A.stow('l');A.stow('r');A.equip(cells()[1],'l');A.equip(cells()[0],'r')});
 A.stow('l');A.drop(cells()[0]);const N=await tab();ok('one left lying: both are back with their own',J(Object.entries(by(N)).sort())===J(Object.entries(q).sort()))}

part('2000 random histories: windows, loads, chests, moves, drops, picks, and a browser that fails now and then');
{let s=41;const r=n=>(s=s*16807%2147483647)%n,sum={rerolled:0,wrong:0,bare:0,erased:0,twice:0,savedTwice:0,heldTwice:0,starters:0,end:0},t0=writes;
 for(let i=0;i<2000;i++){/* every other one with a gun from before there were bonuses */const old=i%2;put(old?OLD:undefined);const T=[await tab(),await tab()];let paid=old,its=null;
  for(let j=0;j<24;j++){const x=r(T.length),b=T[x],k=r(8);noWrite=r(10)===0;noRead=r(10)===0;
   if(k===0)T[x]=await tab();else if(k===1&&T.length<4)T.push(await tab());else if(k===2){if(pay(b)&&++paid>1)sum.twice++}else if(k===3)stir(b);else if(k===4){const c=cell(b);if(c>=0)b.drop(c)}else if(k===5){const t=b.hands.things.find(t=>t.id===GUN&&t.at);if(t)b.pick({thing:t,kind:'weapon'})}else if(k===6){const c=cell(b);if(c>=0)b.equip(c,'r')}else b.write({claimed:{}});
   if(raw()){if(paid&&save().claimed[C]!==GUN)sum.erased++;if(stored()>1)sum.savedTwice++}{const q=raw()&&save().gunRolls?.[C];if(q){its??=J(q);if(J(q)!==its)sum.rerolled++}else if(its)sum.rerolled++;for(const w of T){const g=gunOf(w)[0];if(g&&g.gunAffixes&&J(g.gunAffixes)!==its)sum.wrong++}}if(count(b)>1)sum.heldTwice++;if(!whole(b))sum.starters++}
  noRead=noWrite=false;const N=await tab();if(paid&&(!valid(roll(N))||its&&J(roll(N))!==its||J(rolls()[C])!==J(roll(N))))sum.bare++;if(count(N)!==(paid?1:0)||N.claimed(C)!==!!paid||!whole(N))sum.end++}
 ok(`nothing lost, nothing twice (${writes-t0} writes)`,Object.values(sum).every(n=>!n),sum)}
console.log(bad?`\n${bad} of ${all} BAD`:`\nall ${all} good`);process.exit(bad?1:0);
