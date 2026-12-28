// node serpent-look.mjs [name ...] [--size 1280x720] [--out dir] [--tier High]   Stills of the serpent fight from the game camera. Without names: all. SHOTS says how each is set up
import {open,args,OUT} from './lib.mjs';import {fileURLToPath as P} from 'node:url';import fs from 'node:fs';import sharp from 'sharp';
process.env.FIGHT_PAGE='gpu-fight.html';const [o,names]=args({size:'1280x720',out:OUT+'/serpent',tier:'High'});fs.mkdirSync(o.out,{recursive:true});
// how it is set up; then after so many seconds a picture is taken
const go=(x,z)=>`F.reset([${x},${z},Math.PI]);M.told.met=1;s.ready();M.wait=99;s.move({mode:'still'});F.auto=G=>{G.hp=100;return[0,0]};await PLAY(1.6);`;
const S={sleep:[`F.reset([-.6,15.6,Math.PI]);F.auto=()=>[0,0];await PLAY(1)`,[.2]],
 wake:[`F.reset([-.6,15,Math.PI]);F.auto=G=>G.pos.z>10.5?[0,-1]:[0,0];await PLAY(5,()=>s.state==='wake')`,[2.6,4.6,6.9]],
 bite:[go(-.6,10)+`M.next=['bite'];M.wait=0`,[.55,.95,1.7]],
 ice:[go(-.6,10)+`s.play('breath',{head:'ice'})`,[1.8,3.4,5.6]],fire:[go(-.6,10)+`s.play('breath',{head:'fire'})`,[1.8,3.4,5.6]],
 cross:[go(-.6,10)+`M.strike('cross')`,[1.8,3,4.4]],slam:[go(-.6,9)+`s.play('slam')`,[1,1.6]],sweep:[go(-.6,9)+`s.play('sweep')`,[1,1.5]],loop:[go(-.6,10)+`s.play('loop')`,[1.6,3.2]],
 climb:[go(-.6,8)+`let q=s.near(p.x,p.z);const b=s.body,m=128*4,l=Math.hypot(b[m],b[m+2])||1;/* inside her ring, before the middle of her, and she has given in */F.pos.x=b[m]-b[m]/l*2;F.pos.z=b[m+2]-b[m+2]/l*2;F.auto=()=>{F.hp=100;s.puff=0;M.let=true;M.rests=0;return[b[m]/l,b[m+2]/l]};await PLAY(4,()=>M.climb)`,[.12,.3,.75]],second:[go(-.6,8)+`M.f.head=s.heads.ice;M.f.part='open';M.hurt(700,1,0)`,[.8,1.5,3.6]],down:[go(-.6,10)+`M.f.head=s.heads.fire;M.f.part='open';M.hurt(9999,1,0)`,[2.2]],drag:[go(-.6,10)+`M.f.head=s.heads.fire;M.f.part='open';M.hurt(9999,1,0);delete M.hunt.ground;s.move({mode:'chase'});F.auto=G=>{G.hp=100;G.safe=9;const a=G.clock*.5;return[Math.sin(a),Math.cos(a)]}`,[4,6,8]],die:[go(-.6,12)+`for(const h of [s.heads.ice,s.heads.fire]){M.f.head=h;M.f.part='open';M.hurt(9999,1,0)}`,[3.4,6,11]]};
const g=await open({tier:o.tier,size:o.size,quiet:true,query:'enemy=serpent&shake=0'});let bad=0;
try{for(const n of names.length?names:Object.keys(S)){const [set,at]=S[n];await g.p.evaluate(`(async()=>{const F=FIGHT,M=F.him,s=M.s,p=F.pos;${set}})()`);let t=0;for(const T of at){await g.p.evaluate(T=>PLAY(T),T-t);t=T;const f=`${o.out}/${n}${at.length>1?'_'+at.indexOf(T):''}.png`,b=await g.p.screenshot();await sharp(b).toFile(f)}console.log(n,await g.p.evaluate(()=>JSON.stringify({s:FIGHT.f.state,log:FIGHT.log.slice(-6).map(l=>l.k+(l.by||l.n||l.s||''))})))}}finally{await g.close()}
if(g.errors.length){bad=1;console.log('ERRORS',g.errors.slice(0,5))}process.exit(bad);
