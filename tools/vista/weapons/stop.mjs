// Hit-stop (game/vista/js/hit-stop.js), without a browser: what each weapon's blow holds, with the game's own moves and its own Armed.land. node tools/vista/weapons/stop.mjs
import fs from 'node:fs';import {registerHooks} from 'node:module';
const G=new URL('../../../game/vista/',import.meta.url);registerHooks({resolve:(s,c,n)=>s==='three'?{url:new URL('gpu/lib/three.core.js',G).href,format:'module',shortCircuit:true}:n(s,c),load:(u,c,n)=>n(u,u.endsWith('.js')?{...c,format:'module'}:c)});
globalThis.location={search:'?arsenal=1',href:'http://127.0.0.1/'};globalThis.localStorage??={getItem:()=>null,setItem(){}};
const js=f=>import(new URL('js/'+f,G)),{arsenal,TwoHands}=await js('weapons.js'),{recruit}=await js('unique/arsenal.js'),{hitStop,STOP}=await js('hit-stop.js'),{Armed}=await js('weapons-fight.js');
const read=f=>JSON.parse(fs.readFileSync(new URL(f,G),'utf8')),kit=arsenal(recruit(read('js/weapons.json')),read('assets/hero/hero.json').clips);
let bad=0;const near=(a,b)=>Math.abs(a-b)<1e-9,ok=(t,c,x='')=>{console.log((c?'  ok    ':'  FAILS ')+t+(x!==''?'  '+x:''));if(!c)bad++};
// a Fight with nothing in it but its clock; the blow goes through the real Armed.land. hurt: what an enemy's own code does to F.stop when he is struck
function fight(mode){const foes=[],heard=[],H=new TwoHands(kit,()=>.5),F={stop:0,clock:10,pos:{x:0,y:0,z:0},face:0,st:0,note(){},snd:{hold:s=>heard.push(s)},fx:{g:{},jolt(){}},him:{step(){F.stop=Math.max(F.stop,.1)}},wound(){F.stop=.07},ripple(){F.wound()}};
 const A={F,kit,hands:H,fire:{light(){}},tell(){},whole:i=>i,find:id=>foes.find(f=>f.id===id),land:Armed.prototype.land};hitStop(F,A,mode);
 const foe=(id,hp=1000,hurt=()=>{})=>{const g={id,x:0,y:0,z:1,r:.4,h:1.8,hp,max:hp,hurt(b){g.hp-=b.dmg;hurt(b)}};foes.push(g);return g},swing=(w,m={},o={})=>H.now={...m,damage:m.damage||[10,10],weapon:w,dir:1,weight:1,id:++H.count,struck:new Set(),...o},hit=(s,g,o={})=>{s.struck.add(g.id);const b=Object.assign(H.blow(s,g,[0,1,.6],.4,0),o);A.land(b);return b},wait=t=>{F.clock+=t;if(F.stop>0)F.stop-=t};
 return{F,A,foe,swing,hit,wait,heard}}
console.log('Every move of every weapon, the first it meets');
const want={dagger:.03,longsword:.05,torch:.05,widowhook:.05,pistol:0,fategun:0,thornblade:.08,mjolnir:.08,harvester:.08};ok('no weapon without its line in the table',Object.keys(kit.weapons).every(w=>w in STOP&&w in want),Object.keys(kit.weapons).join(' '));
for(const [w,k] of Object.entries(kit.weapons)){const got={};for(const mode of ['new','old','0'])got[mode]=[...new Set(Object.values(k.moves).flat().map(m=>{const T=fight(mode);T.hit(T.swing(w,m,k.scatter?{gun:{}}:{}),T.foe('a'));return T.F.stop}))].sort();const own=[...new Set(Object.values(k.moves).flat().map(m=>m.stop))].sort();
 ok(w.padEnd(10),got.new.length===1&&near(got.new[0],want[w])&&got['0'].join()==='0'&&got.old.join()===own.join(),`table ${got.new}   stop=old ${got.old.join(' ')}   stop=0 ${got['0']}`)}
for(const w of ['fist','dagger','longsword','pistol']){const T=fight('new');T.hit(T.swing(w,{stop:.17},{how:'giant'}),T.foe('a'));ok('Giant\'s Bone, '+w,near(T.F.stop,.08),T.F.stop)}
console.log('Killing, and several at once');
{let T=fight('new');T.hit(T.swing('longsword',{stop:.095}),T.foe('a',5,()=>T.F.stop=Math.max(T.F.stop,.16)));ok('a killing blow: .02 more, and the .16 of a dying boss does not get through',near(T.F.stop,.07),T.F.stop);
 T=fight('new');T.hit(T.swing('pistol',{stop:.06},{gun:{}}),T.foe('a',5,()=>T.F.stop=.16));ok('a shot that kills: none',T.F.stop===0);
 T=fight('new');let s=T.swing('thornblade',{stop:.13}),total=0;for(const id of 'abcde'){T.hit(s,T.foe(id));total+=T.F.stop;T.wait(.1)}ok('five in one cut, one after the other: one stop',near(total,.08),total);
 T=fight('new');s=T.swing('dagger',{stop:.045});const a=T.foe('a');T.hit(s,a);T.wait(.1);s.struck.clear();T.hit(s,a);ok('the second stab of one move holds again',near(T.F.stop,.03));
 T=fight('new');T.hit(T.swing('dagger',{stop:.045}),T.foe('a'));ok('and the sound of the swing waits no longer than the blade',near(Math.max(...T.heard),.03*.97),Math.max(...T.heard));
 T=fight('new');s=T.swing('harvester');T.F.stop=Math.max(T.F.stop,.12);ok('what a weapon does to the ground alone: at most its own',near(T.F.stop,.08));T.F.stop=0;T.hit(s,T.foe('a'));T.wait(.09);T.F.stop=Math.max(T.F.stop,.07);ok('and not a second time right after a blow that held',T.F.stop<=0)}
console.log('What the enemy does');for(const [mode,w,e] of [['new',.07,.1],['old',.07,.1],['0',0,0]]){const T=fight(mode);T.F.wound();const got=T.F.stop;T.F.stop=0;T.F.ripple();const ring=T.F.stop;T.F.stop=0;T.F.him.step();ok(`stop=${mode}: wounded ${got}, by a ring ${ring}, his own stamp ${T.F.stop}`,near(got,w)&&near(ring,w)&&near(T.F.stop,e))}
console.log('The address');for(const [q,m] of [['','new'],['?enemy=dead&stop=0','0'],['?stop=old','old'],['?stop=1','new']]){location.search=q;const {MODE}=await import(new URL('js/hit-stop.js?'+encodeURIComponent(q),G));ok((q||'(nothing)')+' -> '+MODE,MODE===m)}
console.log(bad?bad+' FAIL':'all well');process.exit(bad?1:0);
