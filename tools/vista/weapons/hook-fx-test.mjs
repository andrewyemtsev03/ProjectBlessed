// The rules of js/unique/hook-fx.js without a card: rings stay in bounds, nothing is written at rest, pause, clear, dispose.   node tools/vista/weapons/hook-fx-test.mjs
import assert from 'node:assert/strict';
globalThis.GPUBufferUsage={UNIFORM:64};const {HookFx,FILES}=await import('../../../game/vista/js/unique/hook-fx.js');
let writes=0,draws=0,killed=0,grains=0;const queue={writeBuffer(b,o,f,a=0,n=f.length){writes++;assert(a+n<=f.length&&o+n*4<=b.size,b.label+' written past its end')},onSubmittedWorkDone:async()=>{}};
const buf=(label,d)=>({label,size:typeof d==='number'?d:d.byteLength,destroy(){killed++}});
const g={d:{queue},files:{},async load(n){for(const f of n)this.files[f]=''},async ready(){},storage:buf,buf,draw:l=>({p:{},use(){},l})};
const pair={flash:null,light(p,color,k,out,stand){assert(p.every(Number.isFinite)&&k>0);this.flash={p,color,k,out,stand,t:0}}};
const n=(...a)=>{grains++;assert(a.slice(0,8).every(Number.isFinite))};
const w={g,shine:[],lays:[],tier:{name:'High'},pipe:{gD:{}},fx:{pair,cam:{shake:0},g:{puff:n,bit:n}},trail:{press(){}},haze:[],ground:()=>0};
assert.equal(await HookFx.load({}),null);const fx=await HookFx.load(w,{ground:(x,z)=>x>50?null:0});assert.equal(w.hookFx,fx);assert.deepEqual(Object.keys(g.files),FILES);
const pass={draw(v,i=1){draws++;assert(v>0&&i>0)}},pic=()=>{w.lays[0](pass);w.shine[0](pass,{})},tip=u=>{const a=(105-210*u)*Math.PI/180;return[Math.sin(a)*6.2,.9,Math.cos(a)*6.2]};
fx.step(1/60,1/60);pic();assert.equal(writes+draws,0,'at rest nothing');
const play=(hz,sub)=>{fx.begin({power:1});const T=.34;for(let t=0;t<T;t+=1/hz){for(let i=0;i<sub;i++){const d=(sub-1-i)/sub/hz;fx.sample({hook:tip((t-d)/T),hand:[0,1.2,0],k:1,dt0:d})}fx.step(1/hz,1/hz);pic()}fx.end();
 const P=Array.from({length:64},(_,i)=>[i*.1,1,0]);fx.chain(P);fx.taut();for(let i=0;i<8;i++)fx.bite({id:i,p:tip(i/8),dir:[1,0],kill:i===3});fx.refuse({p:[3,1,3],dir:[1,0],power:1});fx.scrape({p:[3,1,3]});fx.hurl({p:[0,1.6,1],dir:[0,1]});fx.glow(.8);
 for(let i=0;i<30;i++){fx.chain(P.flat());for(let j=0;j<40;j++)fx.drag({id:j,p:[6-i*.2,0,j*.2],v:[-12,0]});fx.step(1/60,i<5?0:1/60);pic()}assert(fx.held.size<=24);for(let j=0;j<12;j++)fx.letGo({id:j,p:[1,0,j*.2],power:1.5});fx.slam({p:[0,0,1.4],power:1.3,n:12});fx.slam({p:[0,0,2.6],power:1.2,n:6,cracks:4,flash:.55});fx.rift({p:[0,0,.9],dir:[0,1],len:4.8});fx.glow(0)};
for(const [hz,sub] of [[144,10],[60,8],[30,1]]){play(hz,sub);assert(fx.live);assert(fx.ways.every(w=>w.h.length<=300));}
for(const f of [fx.fk,fx.fc,fx.fs,fx.fb,fx.fm,fx.fr])assert(f.every(Number.isFinite));
/* the line is long enough and has no jump */fx.clear();fx.begin();for(let i=0;i<=60;i++){fx.sample({hook:tip(i/60),hand:[0,1.2,0],k:1,dt0:0});fx.step(.34/60,.34/60)}pic();let L=0,m=0;for(let i=1;i<128;i++){const d=Math.hypot(fx.fk[i*12]-fx.fk[i*12-12],fx.fk[i*12+2]-fx.fk[i*12-10]);L+=d;m=Math.max(m,d);const r=Math.hypot(fx.fk[i*12],fx.fk[i*12+2]);assert(Math.abs(r-6.2)<.03,'off the circle')}assert(L>22&&L<23,'length '+L);assert(m<.4);
/* not stepped: it stands */const was=[fx.now,fx.wt,fx.ways.map(w=>w.h.length)+''];fx.step(0,0);pic();assert.deepEqual([fx.now,fx.wt,fx.ways.map(w=>w.h.length)+''],was);
fx.show=false;let d0=draws;pic();assert.equal(draws,d0);fx.show=true;
fx.clear();assert(!fx.live);assert.equal(pair.flash,null);d0=draws;pic();assert.equal(draws,d0,'nothing after clear');play(60,8);for(let i=0;i<60*8;i++)fx.step(1/60,1/60);assert(!fx.live,'dies by itself');d0=draws;let w0=writes;pic();assert.equal(draws+writes,d0+w0);
/* loosed in the middle of it: nobody hangs on it, nothing glows, and what burns burns out */fx.begin();fx.sample({hook:tip(.2),hand:[0,1.2,0]});fx.sample({hook:tip(.3),hand:[0,1.2,0]});fx.drag({id:1,p:[3,0,0]});fx.glow(1);fx.loose();assert(!fx.held.size&&!fx.heat&&!fx.jerk&&!fx.ways.some(w=>w.on));for(let i=0;i<60*8;i++)fx.step(1/60,1/60);assert(!fx.live);
/* by night no sand and no smoke, only stones out of the heap; under a high sun all of it, the air trembles, nothing leaves its ring, and all of it goes away again */for(let i=0;i<fx.dn;i++)assert.equal(fx.fd[i*12+8]|0,2);assert.equal(w.haze.length,0);fx.bright=1;let hazy=0;const step=fx.step.bind(fx);fx.step=(...a)=>{step(...a);hazy=Math.max(hazy,w.haze.length)};for(let i=0;i<3;i++)play(60,8);fx.step=step;assert(fx.dn>300&&fx.en>2&&fx.en<=24&&hazy===2,[fx.dn,fx.en,hazy]+'');assert(fx.fd.every(Number.isFinite)&&fx.fe.every(Number.isFinite));for(let i=0;i<60*8;i++)fx.step(1/60,1/60);assert(!fx.live);d0=draws;pic();assert.equal(draws,d0);assert.equal(w.haze.length,0);play(60,8);fx.clear();assert(!fx.live&&!w.haze.length);assert.equal(fx.dn+fx.en,0);fx.bright=0;
/* rubbish is passed over */fx.sample({hook:[NaN,0,0]});fx.bite({});fx.chain([]);fx.drag({id:1});fx.letGo({id:9});fx.taut();
fx.dispose();fx.dispose();await 0;await 0;assert.equal(w.shine.length+w.lays.length,0);assert.equal(killed,11);assert.equal(w.hookFx,null);console.log('hook-fx: all right,',grains,'grains,',draws,'draws');
