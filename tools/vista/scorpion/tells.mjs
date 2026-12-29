// The numbers behind the scorpion's warnings, without a browser:   node tools/vista/scorpion/tells.mjs
import {Tells,JOINTS,HITS,OPS,TILES,TILE,SIDE,VENOM,CRATER,SCRAPE} from '../../../game/vista/js/scorpion-tells.js';import {readFileSync} from 'node:fs';
let bad=0;const ok=(s,v)=>{console.log((v?'ok   ':'FAIL ')+s);if(!v)bad++},near=(a,b,e=1e-5)=>Math.abs(a-b)<e,D=1/60,wgsl=readFileSync(new URL('../../../game/vista/gpu/wgsl/scorpion-at.wgsl',import.meta.url),'utf8');
const sun={x:-.476,y:.438,z:-.763},T=new Tells({sun:()=>sun}),run=(n,f)=>{for(let i=0;i<n;i++){f?.(i);T.step(D)}},foot=p=>[p.x-sun.x/sun.y*p.y,p.z-sun.z/sun.y*p.y];
ok('nothing to show at first',!T.any);
ok('as many numbers as the shader reads',T.numbers().length===(6+JOINTS+HITS+OPS*2)*4&&wgsl.includes(`j:array<vec4f,${JOINTS}>`)&&wgsl.includes(`h:array<vec4f,${HITS}>`)&&wgsl.includes(`o:array<vec4f,${OPS*2}>`)&&SIDE===TILE*TILES);
{const a=foot(T.over(2,7,0)),b=foot(T.over(2,7,.9)),c=T.over(2,7,1);ok('the sting hangs where its shadow falls on the spot',near(a[0],2)&&near(a[1],7)&&near(b[0],2)&&near(b[1],7));ok('and comes down onto it',near(c.x,2,.06)&&near(c.z,7,.06)&&c.y<.05)}
run(63,i=>T.sting({x:1,z:6,r:1,p:i/63,locked:i>41,bx:0,bz:-1}));{const j=T.tail.at(-2),f=foot({x:j[0],y:j[1],z:j[2]});ok('locked: the shadow of the bulb stands still on the spot',Math.hypot(f[0]-1,f[1]-6)<.05)}
T.sting({x:1,z:6,r:1,p:.5,joints:[[0,1.4,-1,.4],[0,5,0,.3],[1,4,3,.1]]});T.step(D);ok('a real tail is taken as it is',near(T.tail[0][1],1.4)&&near(T.tail.at(-1)[2],3));T.sting(null);T.step(D);ok('no tail, no shadow',!T.tail);
T.struck({x:1,z:6,dx:0,dz:1});ok('on the dial it cracks the stone',T.hits.length===1&&T.ops.at(-1)[3]===VENOM);T.clear();T.struck({x:1,z:16});ok('beyond it only sand flies',T.hits.length===0&&T.ops.some(o=>o[3]===CRATER));
T.clear();T.sweep({x:0,z:0,yaw:Math.PI,half:1.35,r0:1,r1:5,p:.5});ok('sector: inside, across the seam',T.inside(.2,-4)&&T.inside(-.2,-4));ok('sector: borders',!T.inside(0,-.9)&&!T.inside(0,-5.1)&&T.inside(Math.sin(Math.PI-1.33)*4,Math.cos(Math.PI-1.33)*4)&&!T.inside(Math.sin(Math.PI-1.37)*4,Math.cos(Math.PI-1.37)*4));T.snap(null);ok('one null does not take back another warning',T.zone.on);
T.sweep(null);ok('nobody is warned any more at once',!T.inside(0,-4));run(12);ok('and the sand stops being drawn as a warning',!T.zone);
T.charge({x:2,z:2,yaw:Math.PI/2,half:1.35,len:9.9,p:1});ok('lane',T.inside(11,3.3)&&!T.inside(12,2)&&!T.inside(6,3.4)&&!T.inside(1.9,2));
T.clear();T.lash({x:0,z:0,yaw:0,half:1.9,r0:.9,r1:5.2,p:1});ok('lash: flanks and rear, not in front',T.inside(0,4)&&T.inside(4,-1)&&T.inside(-4,-1)&&!T.inside(0,-4)&&!T.inside(0,.5));
T.lash(null);T.pounce({x:3,z:4,r:2.4,p:1});ok('pounce: all round the spot, as far as it hurts',[0,1,2,3,4,5].every(a=>T.inside(3+2.3*Math.sin(a),4+2.3*Math.cos(a))&&!T.inside(3+2.5*Math.sin(a),4+2.5*Math.cos(a))));run(30,()=>T.pounce({x:3,z:4,r:2.4,p:1,locked:true}));ok('and stays while it flies',T.zone?.on);T.land({x:3,z:4,r:2.4,stone:true});ok('landing breaks slabs and ends the warning',T.hits.length===1&&!T.zone.on);T.clear();T.land({x:3,z:20,r:2.4});ok('in the dunes it only throws sand',T.hits.length===0&&T.ops.length===1);
T.clear();run(22,i=>T.scrape({x:0,z:0,yaw:-1.35+i*.123,r0:1,r1:5,dir:1}));ok('scratches reach from step to step',T.ops.every(o=>o[3]!==SCRAPE||o[6]>=.123*3.8/2-.01));ok('never more work than the shader takes',T.ops.length<=OPS&&T.numbers()[3]<=OPS);
T.clear();run(60,i=>T.burrow({x:-6+i*.105,z:3,yaw:Math.PI/2,speed:6.3,k:1}));ok('the ridge leaves its squares behind',T.tiles.size>=8&&T.tiles.size<40);
{const t=T.t,o=T.owed;T.step(0);T.step(NaN);ok('nothing moves in a pause',T.t===t&&T.owed===o)}
T.taken();T.burrow(null);run(60*11);ok('all sand is gone in the end',!T.any&&!T.tiles.size);
T.sting({x:NaN,z:undefined,p:3,r:-1});T.sweep({});T.swell({x:1,z:1,p:.5});T.wake({x:0,z:0,yaw:NaN});T.step(D);ok('odd numbers do not reach the card',T.numbers().every(Number.isFinite));
for(let i=0;i<12;i++)T.hits.length<9&&T.struck({x:i,z:0});ok('at most '+HITS+' cracks',T.hits.length===HITS);T.clear();ok('reset leaves nothing, and wipes the map',!T.any&&T.numbers()[2]===1&&T.numbers()[23]===0);
console.log(bad?bad+' failed':'all well');process.exit(bad?1:0);
