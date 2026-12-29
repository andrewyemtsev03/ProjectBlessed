// The numbers behind the Frog Medusa's gaze and leap, without a browser:   node tools/vista/medusa/tells.mjs
import {Tells,RAYS,LINGER} from '../../../game/vista/js/medusa-tells.js';import {readFileSync} from 'node:fs';
let bad=0;const ok=(s,v)=>{console.log((v?'ok   ':'FAIL ')+s);if(!v)bad++},near=(a,b,e=1e-5)=>Math.abs(a-b)<e;
const G={eyes:[[-.4,2.2,-1],[.4,2.2,-1]],x:0,z:-2,yaw:0,half:.61,near:0,range:11,warn:1,live:1,from:-.5,to:.5},T=new Tells();
ok('nothing to show at first',!T.any);T.gaze({...G,live:0});T.step(1/60);ok('a warning hurts nobody',!T.sees(0,5));
T.gaze(G);ok('straight ahead is seen',T.sees(0,5));ok('behind her is not',!T.sees(0,-6));ok('just inside the border',T.sees(Math.sin(.605)*8,-2+Math.cos(.605)*8));ok('just outside it',!T.sees(Math.sin(.615)*8,-2+Math.cos(.615)*8));ok('inside the range',T.sees(0,8.9));ok('beyond it',!T.sees(0,9.1));
T.gaze({...G,yaw:Math.PI-.05,from:Math.PI-.4,to:-Math.PI+.4});ok('over the seam behind her',T.sees(-.5,-8));ok('the sweep goes the short way there',near(T.G.to-T.G.from,.8));
const clip=Array.from({length:32},(_,i)=>i<16?3:11);T.gaze({...G,clip});ok('a ruin hides on its side',!T.sees(Math.sin(-.3)*6,-2+Math.cos(-.3)*6)&&T.sees(Math.sin(.3)*6,-2+Math.cos(.3)*6));ok('before the ruin one is seen',T.sees(Math.sin(-.3)*2.5,-2+Math.cos(-.3)*2.5));
T.gaze({...G,clip:[4]});ok('one ray counts for all',!T.sees(0,3)&&T.sees(0,1.5));
{const f=T.numbers();ok('every number is a number',f.every(Number.isFinite));ok('as many as the shader reads',f.length===(12+8)*4&&/c:array<vec4f,8>/.test(readFileSync(new URL('../../../game/vista/gpu/wgsl/medusa-at.wgsl',import.meta.url),'utf8')));ok('gaze stands in its rows',f[4]===0&&f[5]===-2&&near(f[7],.61)&&f[9]===11&&f[11]===1&&f[15]===1&&f[36]===Math.fround(-.4)&&f[48]===4)}
// standing time
{const t=T.t,o=T.owed;T.step(0);T.step(NaN);ok('nothing moves in a pause',T.t===t&&T.owed===o)}
T.gaze(null);ok('closed eyes hurt nobody at once',!T.sees(0,1));for(let i=0;i<20;i++)T.step(1/60);ok('her light is gone in a third of a second',!T.G);ok('the crust lingers',T.any);for(let i=0;i<LINGER*60+2;i++)T.step(1/60);ok('and then nothing is drawn',!T.any);
T.leap({x:3,z:4,r:2.6,p:.3,air:false});let f=T.numbers();ok('the ring is as wide as the blow, loose',near(f[18],2.6)&&f[21]===0&&f[20]===1);T.leap({x:3,z:4,r:2.6,p:.8,air:true});f=T.numbers();ok('and firm in the air',f[21]===1);
T.land({x:3,z:4,r:2.6,power:1});ok('landing takes the ring away',!T.J&&T.hits.length===1);T.land({x:-3,z:4,r:2.6,power:1});T.land({x:0,z:4,r:2.6});ok('two landings at most',T.hits.length===2);f=T.numbers();ok('the newest first, exact',f[32]===0&&f[44]===-3&&near(f[34],2.6)&&f[35]===0);for(let i=0;i<90;i++)T.step(1/60);ok('and they go',!T.hits.length&&!T.any);
T.stone({x:1,z:1,k:.5});ok('stone round his feet',near(T.numbers()[22],.5));T.stone({x:1,z:1,k:1,broken:true});ok('gone when it breaks',T.numbers()[22]===0);
T.gaze(G);T.leap({x:1,z:1,r:2,p:.5});T.land({x:1,z:1,r:2});T.step(1/60);T.clear();ok('reset leaves nothing, and wipes the map',!T.any&&T.wipe&&T.numbers().slice(0,24).every(v=>v===0)&&T.numbers()[27]===1&&T.numbers()[35]===99);
console.log(bad?bad+' failed':'all well');process.exit(bad?1:0);
