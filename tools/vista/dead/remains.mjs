// Does one loose bone that falls off the bridge take the rest of him away, who still lies up there? node tools/vista/dead/remains.mjs [--rows]
//  No page and no graphics card, some seconds: the game's own fight-dead.js (Mind), thrown.js, hit-force.js and skeleton.js with his real model run in Node, on the shrine's real walk.glb and with its real posts. Stood in for: picture, sound, HUD, the hero, and the rocks beside the bridge (there is nothing there: whatever leaves the path falls).
//  Each throw runs a second time in a Thrown of its own, which nobody touches: whose hips fall must go exactly as there, and who loses nothing must lie to the last digit as there.
//  GAME=<another copy's game folder> tests that copy. HERO_MODULES=<folder with node_modules/three> as for tools/vista/hero
import '../hero/modules.mjs';import {readFile} from 'node:fs/promises';import path from 'node:path';import {fileURLToPath,pathToFileURL} from 'node:url';
const game=path.resolve(process.env.GAME||fileURLToPath(new URL('../../../game',import.meta.url))),vista=pathToFileURL(game+'/vista/').href,js=f=>import(vista+'js/'+f),ROWS=process.argv.includes('--rows');
let bad=0;const say=(ok,t,d='')=>{if(!ok)bad++;console.log((ok?'  ok    ':'  FAILS ')+t,d)},t0=performance.now();
/* the same dice every time */let s0=12345;Math.random=()=>{s0=s0+0x6D2B79F5|0;let t=Math.imul(s0^s0>>>15,1|s0);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
const nothing=()=>{const f=function(){};const p=new Proxy(f,{get:(t,k)=>k in t&&k!=='name'&&k!=='length'?t[k]:k===Symbol.toPrimitive?()=>0:k===Symbol.iterator?function*(){}:k==='then'?undefined:p,set:(t,k,v)=>(t[k]=v,true),apply:()=>p,construct:()=>p});return p};
globalThis.location={search:'',pathname:'/vista/gpu-fight.html',href:'http://x/'};globalThis.innerWidth=1280;globalThis.innerHeight=720;globalThis.addEventListener??=()=>{};globalThis.localStorage??={getItem:()=>null,setItem(){}};globalThis.document??={querySelector:()=>null,querySelectorAll:()=>[],getElementById:()=>null,createElement:()=>nothing(),head:nothing(),body:nothing(),addEventListener(){},hidden:false};globalThis.self??=globalThis;globalThis.window??=globalThis;
const THREE=await import('three'),{GLTFLoader}=await import('three/examples/jsm/loaders/GLTFLoader.js'),{MeshoptDecoder}=await import('three/examples/jsm/libs/meshopt_decoder.module.js');
// a model without its pictures
const model=async u=>{const b=await readFile(new URL(u)),l=b.readUInt32LE(12),J=JSON.parse(b.subarray(20,20+l));for(const k of ['images','textures','samplers'])delete J[k];for(const k of ['extensionsUsed','extensionsRequired'])J[k]=(J[k]||[]).filter(e=>!/texture/.test(e));for(const m of J.materials||[]){for(const o of [m,m.pbrMetallicRoughness||{}])for(const k in o)if(/Texture$/.test(k))delete o[k];delete m.extensions}let t=Buffer.from(JSON.stringify(J));t=Buffer.concat([t,Buffer.alloc((4-t.length%4)%4,32)]);const out=Buffer.concat([b.subarray(0,20),t,b.subarray(20+l)]);out.writeUInt32LE(t.length,12);out.writeUInt32LE(out.length,8);return new Promise((ok,no)=>new GLTFLoader().setMeshoptDecoder(MeshoptDecoder).parse(out.buffer.slice(out.byteOffset,out.byteOffset+out.length),'',ok,no))};
const {Mind,DEAD,cast}=await js('fight-dead.js'),{stage}=await js('fight-cast.js'),{Thrown,BODY}=await js('thrown.js'),{RIG,PARTS}=await js('skeleton-rig.js');stage.real??={};
await cast({ctx:{assets:{once:(k,f)=>f(),g:{loadAsync:model}}},place:{root:new THREE.Group()}});

/* ---- the ground: the highest walkable place over each spot, as world.js reads it off walk.glb ---- */
const deck=await(async()=>{const N=700,x0=-17.5,z0=-12.5,sx=35.5/N,sz=33/N,h=new Float32Array(N*N).fill(-999),g=(await model(vista+'assets/shrine/walk.glb')).scene;g.updateMatrixWorld(true);g.traverse(m=>{if(!m.isMesh)return;const p=m.geometry.attributes.position,I=m.geometry.index,P=i=>new THREE.Vector3().fromBufferAttribute(p,I?I.getX(i):i).applyMatrix4(m.matrixWorld);for(let t=0;t<(I?I.count:p.count);t+=3){const [a,b,c]=[P(t),P(t+1),P(t+2)],D=(b.z-c.z)*(a.x-c.x)+(c.x-b.x)*(a.z-c.z);if(Math.abs(D)<1e-9)continue;const lo=(q,o,s)=>Math.max(0,Math.floor((Math.min(a[q],b[q],c[q])-o)/s)),hi=(q,o,s)=>Math.min(N-1,Math.ceil((Math.max(a[q],b[q],c[q])-o)/s));for(let j=lo('z',z0,sz);j<=hi('z',z0,sz);j++)for(let i=lo('x',x0,sx);i<=hi('x',x0,sx);i++){const x=x0+(i+.5)*sx,z=z0+(j+.5)*sz,u=((b.z-c.z)*(x-c.x)+(c.x-b.x)*(z-c.z))/D,v=((c.z-a.z)*(x-c.x)+(a.x-c.x)*(z-c.z))/D;if(u<-1e-6||v<-1e-6||u+v>1+1e-6)continue;h[j*N+i]=Math.max(h[j*N+i],a.y*u+b.y*v+c.y*(1-u-v))}}});return(x,z)=>{const i=Math.floor((x-x0)/sx),j=Math.floor((z-z0)/sz),y=i<0||j<0||i>=N||j>=N?-999:h[j*N+i];return y<-900?null:y}})();
const posts=[];{const J=JSON.parse(await readFile(new URL('assets/shrine/anchors.json',vista)));for(const c of J.chains)for(const q of c.posts)posts.push([q.position[0],q.position[2],.24])}
const slab=(x,z)=>Math.abs(x)<3&&Math.abs(z)<3?0:null;

/* ---- a fight with nothing in it but them ---- */
function field(y,sol=[]){const heard=[],F={log:[],clock:0,over:0,stop:0,fallen:0,state:'free',st:0,hp:100,safe:0,out:false,face:0,told:{met:1},pos:new THREE.Vector3(0,0,0),hud:nothing(),snd:{hear(){}},fx:nothing(),world:{trail:null,weather:null,place:{}},rig:nothing(),rule:{R0:.42,ROLL:{safe:.3}},f:{},
  arena:{sol,b:{min:{x:0,z:0},max:{x:0,z:0}},C:.25,g:[],gw:1,gh:1,hy:[],y,top:()=>-99,on:(x,z)=>y(x,z)!==null,air:(x,z)=>y(x,z)===null,line:()=>true,path:()=>null,keep(){}},go(s){this.state=s==='die'?'free':this.state},act(){return 1},note(k,d){this.log.push({k,...d})}};F.fx.g={bit(){},puff(){}};
 const M=new Mind(F);F.him=M;M.reset();for(const q of M.all)q.b.hide();M.all=[];M.up=[];M.mode='hunt';M.to=0;M.next=1e9;M.left=1e6;M.on((n,e)=>heard.push({n,...e,t:M.t}));
 // the same throw for the one nobody touches
 const thrown=new Map(),put=M.W.throw.bind(M.W);M.W.throw=o=>{thrown.set(o.id,{...o,points:[...o.points]});return put(o)};
 const stand=(x,z,face=0)=>{M.rises(x,z,0);const q=M.all.at(-1);q.stands=true;q.guard=true;q.slack=1e9;q.face=face;M.go(q,'guard',{fade:0});q.b.place(q.x,q.y,q.z,face);q.b.step(0);return q};
 return{F,M,heard,thrown,stand,step(dt=1/60){F.clock+=dt;M.step(dt,dt)}}}
// where his hips are, by the name of the piece and not by its number
const hips=B=>{let x=0,y=0,z=0,m=0;for(let i=0;i<B.n;i++)if(B.rig.seg[i]===0){x+=B.x[i*3]*B.m[i];y+=B.x[i*3+1]*B.m[i];z+=B.x[i*3+2]*B.m[i];m+=B.m[i]}return[x/m,y/m,z/m]},over=(B,y)=>{const h=hips(B),g=y(h[0],h[2]);return g!==null&&h[1]>g-.5};
const strike=(M,q,a,hand,dmg)=>{const s=hand==='r'?1:-1;M.F.pos.set(q.x-Math.sin(a)*1.5,q.y,q.z-Math.cos(a)*1.5);M.hit(q,{dmg,p:[q.x,q.y+1.1,q.z],way:[s*.8,.7],goes:[(Math.cos(a)*s*.9+Math.sin(a)*.39),-.2,(-Math.sin(a)*s*.9+Math.cos(a)*.39)],strike:{weapon:'longsword',dir:s}})};

/* ---- one: he lies in the middle of a stone, and a forearm of his goes over the edge ---- */
console.log('\none bone, and nothing else, falls (game: '+game+')');
{const S=field(slab),{M}=S,q=S.stand(0,0),J=RIG.joints.findIndex(j=>PARTS[RIG.seg[j[1]]].bone==='LeftForeArm');q.stay=9;M.kill(q,{v:[0,.4,.6],spin:[.4,0,0]});q.stay=9;for(let i=0;i<50;i++)S.step();const B=q.B;
 /* while he still settles: off with it, over the edge */B.joints[J].on=false;B.loose=1;const arm=RIG.seg.flatMap((s,i)=>PARTS[s].bone==='LeftForeArm'?[i]:[]);for(const i of arm){B.x[i*3]+=6;B.o[i*3]+=6}const n0=S.heard.length;let t=0,went=null,seen=0,below=0,sink=null,ask=null;
 for(;t<40&&M.all.includes(q);t+=1/60){S.step();if(t>7&&t<7.02){ask=hips(q.B);if(q.b.seen)for(const m of q.b.M){const [x,y,z]=[12,13,14].map(k=>m.elements[k]-ask[k-12]);if(y+ask[1]<BODY.deep)below++;else if(Math.hypot(x,y,z)<1.6&&y+ask[1]>-.05)seen++}}if(q.sink&&sink===null)sink=t}went=t;
 say(!S.F.log.some(l=>l.k==='gone')&&S.F.log.some(l=>l.k==='lies'),'he is not gone with it, he lies',S.F.log.map(l=>l.k).join());
 say(!!ask&&ask[1]>0&&ask[1]<.6&&slab(ask[0],ask[2])!==null,'seven seconds later his hips are on the stone');say(below===5&&seen===q.b.M.length-5,'and all of him is drawn there but the forearm with its hand, which is down where nobody sees it',`${seen} up here, ${below} down there, of ${q.b.M.length}`);
 say(sink!==null&&sink>9&&went<sink+DEAD.sinks+.1&&!q.b.seen,'then he goes under in his own time, and his place is free',`sinks after ${sink?.toFixed(1)} s, away after ${went.toFixed(1)} s`);
 say(!M.W.all.length,'nothing of him goes on being reckoned');say(!S.heard.slice(n0).some(e=>e.n==='gone'||e.n==='lands'&&e.x>3),'and the deep makes no sound')}
/* what does not hold to him, but he to it, does not hold him up either; and a leg that hangs over the edge on its joint is still his */
{const S=field(slab),{M}=S,q=S.stand(0,0);M.kill(q,{v:[0,.4,.6],spin:[.4,0,0]});for(let i=0;i<200;i++)S.step();const B=q.B;B.asleep=false;B.rest=0;for(let i=0;i<B.n;i++)if(PARTS[RIG.seg[i]].bone==='LeftForeArm'){B.x[i*3+1]=B.o[i*3+1]=-12}M.sheds?.(q);say(B.n===RIG.r.length,'what still hangs on him stays his, however low')}

/* ---- two: throws all over the shrine ---- */
console.log('\nthrown off and along the real bridge and path');
{const spots=[];for(let x=-17;x<17.5;x+=.9)for(let z=-12;z<20;z+=.9)if(deck(x,z)!==null&&[0,1,2,3].every(k=>deck(x+[.5,-.5,0,0][k],z+[0,0,.5,-.5][k])!==null))spots.push([x,z]);
 const T=[];let most=0,n=0;for(let i=0;T.length<260;){const S=field(deck,posts),{M}=S,mine=[];for(let k=0;k<20&&T.length<260;k++,i++){const [x,z]=spots[i*37%spots.length],q=S.stand(x,z,i),r={i,q,x,z};M.up=[];strike(M,q,i*2.399,'rl'[i%2],i%5===4?67:31+i%12);r.of=S.thrown.get(q.id);mine.push(r);r.solids=M.W.solids;T.push(r)}
  for(let t=0;t<40&&M.all.length;t+=1/60){const was=M.W.all.length;for(const r of mine)if(!r.end&&M.all.includes(r.q)){r.land=over(r.q.B,deck)}S.step();most=Math.max(most,M.W.all.length,was);for(const r of mine){const l=S.F.log.find(l=>l.id===r.q.id&&(l.k==='gone'||l.k==='lies'));if(l&&!r.end){r.end=l.k;r.t=r.q.B.t;r.metres=l.metres;r.on=over(r.q.B,deck);r.lost=RIG.r.length-r.q.B.n;r.x_=[...r.q.B.x]}if(!r.away&&!M.all.includes(r.q)){r.away=true;r.took=t;r.hid=!r.q.b.seen}}}
  n+=M.W.all.length}
 /* and each alone in a world of its own */for(const r of T){const W=new Thrown({ground:(x,z)=>deck(x,z)??-1e6,solids:r.solids});const B=W.throw(r.of);let lost=false;for(let t=0;t<18&&!B.asleep&&!B.gone;t+=1/60)W.step(1/60);r.ref={end:B.gone?'gone':'lies',t:B.t,on:over(B,deck),x:[...B.x],metres:+Math.hypot(B.c[0]-r.x,B.c[2]-r.z).toFixed(1)}}
 const fault=T.filter(r=>r.end==='gone'&&r.on),was=T.filter(r=>r.ref.end==='gone'&&r.ref.on),fell=T.filter(r=>r.end==='gone'&&!r.on),kept=T.filter(r=>r.end==='lies'&&r.lost),whole=T.filter(r=>r.end==='lies'&&!r.lost);
 if(ROWS)for(const r of T)console.log('   ',r.i,r.end,r.on?'on land':'fallen',r.t?.toFixed(2),r.metres,'lost',r.lost,'| alone',r.ref.end,r.ref.on?'on land':'fallen',r.ref.t.toFixed(2),r.ref.metres);
 console.log(`        ${T.length} throws: ${fell.length} fell, ${whole.length} lie whole, ${kept.length} lie and lost something to the deep. thrown.js alone would have taken ${was.length} away from the ground they lay on`);
 say(kept.length+fault.length>=5,'the throws show it',kept.length+fault.length);say(!fault.length,'nobody whose hips lie on the path is taken away as fallen',fault.length+' were');
 say(T.every(r=>r.end&&r.away&&r.hid)&&!n,'everyone ends, is taken away and makes room',`the slowest after ${Math.max(...T.map(r=>r.took??99)).toFixed(1)} s, at most ${most} bodies`);
 const plain=fell.filter(r=>r.lost===0);if(fell.length>plain.length)console.log('        '+(fell.length-plain.length)+' more lost a piece first and fell after it');say(plain.length>50&&plain.every(r=>r.ref.end==='gone'&&r.t===r.ref.t&&r.metres===r.ref.metres),'who falls, falls as before: the same moment, the same metres',plain.length);
 say(whole.length>10&&whole.every(r=>r.ref.end==='lies'&&r.t===r.ref.t&&r.x_.every((v,i)=>v===r.ref.x[i])),'who loses nothing lies to the last digit as before',whole.length);
 /* the same throw at other pictures a second */if(kept.length){const far=[];for(const r of kept.slice(0,6))for(const fps of [20,30,144]){const S=field(deck,posts),{M}=S;M.count=r.of.seed-1;const q=S.stand(r.x,r.z);M.up=[];q.b.points=()=>[...r.of.points];M.kill(q,{v:r.of.v,spin:r.of.spin});q.stay=99;for(let t=0;t<18&&!q.told;t+=1/fps)S.step(1/fps);const h=hips(q.B),g=hips({...r.q.B,x:r.x_});far.push(q.told?Math.hypot(...h.map((v,i)=>v-g[i])):99)}say(Math.max(...far)<1e-6,'at 20, 30 and 144 pictures a second he lies where he lies at 60',Math.max(...far).toExponential(1)+' m apart')}
 say(T.every(r=>r.x_.every(Number.isFinite)),'no broken number')}

/* ---- three: the whole horde, to the end ---- */
console.log('\nthe horde on the bridge, one after the other');
{const S=field(deck,posts),{M,F}=S;M.left=DEAD.all;let most=0,won=null,k=0;for(let t=0;t<90;t+=1/60){if(k<DEAD.all&&t>k*.35&&M.all.length<DEAD.slots){const q=S.stand(k%3*.8-.8,(k%3*.8-.8)*.625,k);M.up=[];strike(M,q,k*2.399,'rl'[k%2],36);k++}S.step();most=Math.max(most,M.all.length);if(F.f.dead&&won===null)won=t}
 say(M.left===0&&F.f.dead&&M.mode==='dead'&&F.over>0&&S.heard.filter(e=>e.n==='won').length===1,'the last one ends the fight, once',`after ${won?.toFixed(1)} s`);say(most<=DEAD.slots&&!M.all.length&&!M.W.all.length,'never more bodies than places, and none left at the end',most+' at most');
 say(F.log.filter(l=>l.k==='thrown').length===DEAD.all&&F.log.filter(l=>l.k==='gone'||l.k==='lies').length===DEAD.all,'each is told of once')}
/* ---- frozen, where that is in (fight-foe.js) ---- */
if(Mind.prototype.ices){const S=field(slab),{M}=S,a=S.stand(1,0),b=S.stand(-1,0);M.ices(a.id);M.ices(b.id);M.kill(a,{v:[0,.4,.6],spin:[.4,0,0]});for(let i=0;i<60;i++)S.step();say(b.lives&&b.iced&&a.B&&!a.lives,'one dies in the ice, the other stands in it');M.thaws(b.id);say(!b.iced&&b.lives,'and thaws')}
console.log(`\n${((performance.now()-t0)/1000).toFixed(1)} s. `+(bad?bad+' FAILED':'all good'));process.exit(bad?1:0);
