// THE SLOW WATER AND THE FOUR ROADS OUT OF THE TOWN, HEARD. Each of them is a book (town-snd.js: TownSound) with what runs on, what stirs, and what lies under his boots; it is made as he comes near and let go when it is far behind. wild-snd.js asks for it, no other file knows of it
//   roads(ear,V)      .step(dt)      .dispose()      .live: {name: the one that sounds now}
// Cut from what the listener picked by tools/vista/sound/green/roads.py; files and loop points: snd/place/road/sounds.json. Where things stand is read from the dressing itself (wild/dress/*, town-beyond-lay.js); what those builders keep to themselves (the kiln, the lines, the slings, the lamps) stands here in the same metres along the road and beside it that they have.
// Nothing keeps a beat. What moves in the wind asks the wind for its own place, and most of the time there is nothing. REEDS NEVER RUN ON: a layer of them that does not stop sounds like rain.
// Held by parts (unheard.js): slow-reeds, slow-water, slow-house, slow-steps, west-road, south-road, long-gold, north-road.
import {TownSound} from './town-snd.js';import {held} from './unheard.js';import {Stretch} from './wild/dress/plan.js';import {HOUSE,from} from './wild/dress/slow-water.js';import west,{BOATS,WEIR} from './wild/dress/slow-west.js';import {ARK,DYE,PITS,FLOOR,RING} from './town-beyond-lay.js';
const DIR=new URL('../snd/place/road/',import.meta.url),R=Math.random,rnd=(a,b)=>a+(b-a)*R(),hyp=Math.hypot,pick=L=>L[R()*L.length|0],TAU=Math.PI*2;
// LUFS as it leaves the page (the old town's rain lies at -40, his steps near -30); ref: metres at which it begins to fall off, far: where nothing is left, gap: seconds between two
const ONCE={slow_reeds:{lufs:-41,ref:7,far:45,gap:2.5},slow_touch:{lufs:-42,ref:4,far:26,gap:2},/* 6 dB under what the jungle has of them (green-snd.js: LEVEL) */slow_hum:{lufs:-54,ref:12,far:45,gap:3},slow_near:{lufs:-50,ref:3,far:16,gap:40},slow_lap:{lufs:-43,ref:4,far:24,gap:1.6},slow_under:{lufs:-43,ref:3,far:20,gap:2.5},slow_creak:{lufs:-41,ref:3,far:20,gap:4},slow_cord:{lufs:-42,ref:3.5,far:24,gap:.3},
 west_rib:{lufs:-36,ref:5,far:45,gap:5},west_trestle:{lufs:-40,ref:3.5,far:28,gap:9},west_cloth:{lufs:-38,ref:5,far:36,gap:2},west_boat:{lufs:-39,ref:4,far:30,gap:5},west_reeds:{lufs:-41,ref:7,far:42,gap:3},west_trickle:{lufs:-45,ref:2.5,far:16,gap:1},
 south_cloth:{lufs:-36,ref:5,far:42,gap:1.5},south_drip:{lufs:-43,ref:2.5,far:16,gap:.8},south_well:{lufs:-48,ref:2,far:11,gap:5},south_pit:{lufs:-44,ref:3,far:18,gap:2},
 gold_sail:{lufs:-35,ref:7,far:60,gap:2},gold_corn:{lufs:-38,ref:8,far:55,gap:2.5},
 north_firs:{lufs:-39,ref:9,far:60,gap:3},north_slide:{lufs:-37,ref:4,far:34,gap:40},north_tick:{lufs:-44,ref:2.5,far:16,gap:.5},north_rope:{lufs:-41,ref:3,far:22,gap:5}};
/* a road asked back: which metre of it a place is, and how far beside its middle */
const asked=(S,m0,m1)=>{const L=[];for(let m=m0;m<=m1;m+=1.5)L.push([...S.at(m,0),m]);return(x,z)=>{let b=null,d=1e9;for(const q of L){const e=(q[0]-x)**2+(q[1]-z)**2;if(e<d){d=e;b=q}}const a=Math.sin(b[2]),c=Math.cos(b[2]),X=x-b[0],Z=z-b[1];return[b[3]+X*a+Z*c,Z*a-X*c,Math.sqrt(d)]}};
/* a place round him, so near and so far, for which ok says yes */
const round=(S,a,b,y,ok,n=9)=>{const X=S.p.x-S.o[0],Z=S.p.z-S.o[1];for(let i=0;i<n;i++){const t=rnd(0,TAU),r=rnd(a,b),x=X+Math.sin(t)*r,z=Z+Math.cos(t)*r;if(!ok||ok(x,z))return[x,z,y]}return null};
function books(land){const J=land.J,way=(id,m1=190)=>{const S=new Stretch({id:'heard',way:id,long:900},J);return[(m,o,y=1)=>{const p=S.at(m,o);return[p[0],p[1],y]},asked(S,40,m1)]},[ox,oz]=land.O,deep=(x,z)=>land.deep(x-ox,z-oz),B=[],near=(q,x,z)=>hyp(q[0]-x,q[1]-z);
 /* ---- THE SLOW WATER ---- */
 {const S=new Stretch(west,J),REEDROAD=asked(S,1262,1386),hus=(x,z,y)=>[...from(HOUSE.at,x,-z),y],D=HOUSE.deck,MID=(D.z0+D.z1)/2,L=hyp(BOATS.to[0]-BOATS.at[0],BOATS.to[1]-BOATS.at[1]),over=(s,y=.6)=>[BOATS.at[0]+(BOATS.to[0]-BOATS.at[0])*s/L,BOATS.at[1]+(BOATS.to[1]-BOATS.at[1])*s/L,y],CUT=[611,1980],boards=(x,z)=>near(from(HOUSE.at,0,-MID),x,z)<12||x>BOATS.to[0]-3&&x<BOATS.at[0]+3&&near(over(18),x,z)<22;
  /* where reeds stand the water is over what he wades (slow-water.js: THE RULE OF ITS LANES); round the house and in the weir it is deep and open. Beside the reed road they stand dry */
  const reeds=(x,z)=>{if(near(CUT,x,z)<13)return true;if(near(HOUSE.at,x,z)<34||near(WEIR.at,x,z)<25||boards(x,z))return false;if(deep(x,z)>1.1)return true;const [m,o]=REEDROAD(x,z);return m>1262&&m<1386&&Math.abs(o)>2.8&&Math.abs(o)<14&&near(S.at(m,o),x,z)<6},water=(x,z)=>{const d=deep(x,z);return d>.05&&d<1.2};
  B.push({id:'slow',near:[[565,1725],[567,1775],[568,1830],[605,1820],[611,1980],[620,2110],[640,2216],[612,2320],[560,2330],[493,2320],[420,2300],[345,2286],[289,2306],[200,2262],[129,2236]],dir:DIR,once:ONCE,grounds:['slow_planks','slow_wade'],boots:{slow_planks:{lufs:-30.5},slow_wade:{lufs:-30}},
   sets:{'slow-reeds':/^slow_(reeds|touch|hum|near)$/,'slow-water':/^slow_(lap|under)$/,'slow-house':/^slow_(creak|cord)$/,'slow-steps':/^slow_(planks|wade)_/},loops:[],
   stirs:[{n:'slow_reeds',find:S=>round(S,5,16,2,reeds,12),every:[3,10],calm:.10,rate:[.9,1.05]},{n:'slow_touch',find:S=>round(S,2,8,1.5,reeds,8),every:[5,16],calm:.10,rate:[.92,1.05]},
    {n:'slow_hum',find:S=>round(S,10,24,2),every:[5,17],calm:1,rate:[.94,1.04]},{n:'slow_near',find:S=>round(S,3,7,1,(x,z)=>deep(x,z)<.3),every:[70,190],calm:1},
    {n:'slow_lap',find:S=>round(S,2,11,-.5,water,6),every:[2,8],calm:.55,rate:[.88,1.05]},
    ...[hus(-2.4,MID,-1.4),hus(2.2,MID+1,-1.4),over(8,-.5),over(18,-.5),over(28,-.5)].map(at=>({n:'slow_under',at,every:[4,13],calm:.55,rate:[.86,1]})),
    ...[hus(-3,D.z0+.5,1.6),hus(2.6,D.z0+.5,1.6),over(7),over(22),over(31)].map(at=>({n:'slow_creak',at,every:[14,45],calm:.35,rate:[.84,1]}))],
   /* one quiet tap of a mask on its cord, sometimes a much softer second, never a third */
   more(S,T){if(!S.sets.slow_cord||(S.taps=(S.taps??rnd(3,12))-T)>0)return;const at=pick([hus(-2.6,D.z0+.5,1.5),hus(-.9,D.z0+.5,1.5),hus(1.2,D.z0+.5,1.5),hus(4.9,-13.3,1.6),hus(-10.5,9.5,1.6)]),g=S.wind(at[0]+S.o[0],at[1]+S.o[1]);S.taps=rnd(7,26)*(1.7-g);if(S.far(at)>24)return;const k=rnd(.45,1);S.put('slow_cord',at,{k,rate:rnd(.88,1.02)});if(R()<.3)S.put('slow_cord',at,{k:k*.3,rate:rnd(.95,1.08),delay:rnd(.34,.8)})},
   tread:(x,z,y,on)=>on==='boards'&&boards(x,z)?'slow_planks':on==='water'&&deep(x,z)<.8?'slow_wade':null,
   trod(S,g,x,z){if(g==='slow_planks'&&R()<.07)S.play('slow_creak',x,z,{k:rnd(.4,.8),rate:rnd(.88,1.02),delay:.05})}})}
 /* ---- WEST, THE CITY ROAD ---- */
 {const [at,ask]=way('west'),to=(u,v,y)=>[ARK.at[0]+ARK.to[0]*u+ARK.right[0]*v,ARK.at[1]+ARK.to[1]*u+ARK.right[1]*v,y],stage=(x,z)=>ARK.floors.some(f=>near(f.at,x,z)<f.r);
  B.push({id:'west',near:[at(60,0),at(110,0),at(160,0)],dir:DIR,once:ONCE,grounds:['west_turf','west_creek','planks'],boots:{west_creek:{lufs:-29.5},west_turf:{lufs:-31}},sets:{'west-road':/^(west_|planks)/},loops:[],
   /* the boards of the stage in the ship are those of the Crane House */files:()=>Promise.all(['','../town/'].map(d=>fetch(new URL(d+'sounds.json',DIR)).then(r=>r.json()).then(L=>d?L.filter(l=>/^planks_/.test(l.group)).map(l=>({...l,file:d+l.file})):L))).then(L=>L.flat()),
   stirs:[...[[4,-2.6,2],[9,2.8,2],[15,-2.4,2.5]].map(p=>({n:'west_rib',at:to(...p),every:[9,30],calm:.25,rate:[.84,1]})),{n:'west_trestle',at:to(.6,-6,.8),every:[22,70],calm:.3,rate:[.9,1.04]},...[[6,2.6,3.5],[12,-2.8,3.5]].map(p=>({n:'west_cloth',at:to(...p),every:[5,15],calm:.05,rate:[.88,1.04]})),
    ...[[133.2,-12.2],[152.3,8.2]].map(p=>({n:'west_boat',at:at(...p,0),every:[8,26],calm:.45,rate:[.86,1]})),...[[126,8.8],[140,-12],[131,-24],[156,9.5],[97,-25]].map(p=>({n:'west_reeds',at:at(...p,1.5),every:[7,20],calm:.08,rate:[.9,1.05]})),
    /* where one creek falls into the next, lower one */...[[101.5,-9],[72,-16.5]].map(p=>({n:'west_trickle',at:at(...p,0),every:[1.6,5],calm:1,rate:[.94,1.06]}))],
   tread(x,z,y,on){if((on==='slab'||on==='boards')&&stage(x,z))return'planks';const [m,o,d]=ask(x,z);if(m<50||m>186||d>46)return null;if(on==='water')return deep(x,z)<.7?'west_creek':null;return on==='earth'||on==='mud'?'west_turf':null}})}
 /* ---- SOUTH, THE CARAVAN ROAD ---- */
 {const [at,ask]=way('south'),dug=(x,z)=>PITS.some(p=>near(p.at,x,z)<p.R[0]-.15),[CX,CZ]=DYE.at;
  B.push({id:'south',near:[at(60,0),at(105,0),at(150,0)],dir:DIR,once:ONCE,grounds:['south_drymud','south_clay'],boots:{south_drymud:{lufs:-31},south_clay:{lufs:-31}},sets:{'south-road':/^south_/},
   loops:[{n:'south_kiln',at:at(62.5,7.2,.5),lufs:-43,ref:2.4,far:22}],
   stirs:[...[107.5,111.7,116,120].map((m,i)=>({n:'south_cloth',at:at(m,6.4,1.6),every:[3.5,12],calm:.05,rate:[.86,1.04]})),{n:'south_cloth',at:at(138,5.6,1),every:[9,26],calm:.04,rate:[1.05,1.15]},
    {n:'south_drip',find:S=>{const a=rnd(0,TAU),r=pick([3.74,6.5,6.5]);return[CX+Math.cos(a)*r,CZ+Math.sin(a)*r,-.2]},only:S=>near([S.p.x-S.o[0],S.p.z-S.o[1]],CX,CZ)<20,every:[1.8,8],calm:.7,rate:[.9,1.06]},{n:'south_well',at:[CX,CZ,-1],every:[8,26],calm:1},
    {n:'south_pit',at:[...PITS[0].at,-2.7],every:[3.5,13],calm:1,rate:[.9,1.05]},{n:'south_pit',at:[...PITS[1].at,-1],every:[11,32],calm:1,rate:[.95,1.1]}],
   tread(x,z,y,on){if(on==='water')return null;const [m,,d]=ask(x,z);if(m<46||m>186||d>46)return null;if(dug(x,z))return'south_clay';return on==='earth'||on==='sand'||near(DYE.at,x,z)<DYE.r?'south_drymud':null}})}
 /* ---- EAST, THE LONG GOLD ---- */
 {const [at,ask]=way('east'),sail=[FLOOR.mill[0]-.3*3.42,FLOOR.mill[1]-.954*3.42,5],corn=(x,z)=>{const [m,o]=ask(x,z);return m>122&&m<188&&o>5.2&&o<36};
  B.push({id:'east',near:[at(60,0),at(110,0),at(160,0)],dir:DIR,once:ONCE,grounds:['gold_chalk','gold_straw'],boots:{gold_chalk:{lufs:-30.5},gold_straw:{lufs:-31}},sets:{'long-gold':/^gold_/},loops:[],
   stirs:[{n:'gold_corn',find:S=>round(S,5,22,.6,corn,10)||at(rnd(126,150),rnd(7,14),.6),every:[3.5,13],calm:.10,rate:[.88,1.04]}],
   /* one of the four arms goes by below whenever the sails have turned a quarter (town-beyond.js turns them so) */
   more(S){const t=S.w.t,q=Math.floor((t*.36+.5*Math.sin(t*.13+1)+1.1)/(Math.PI/2));if(S.q!==undefined&&q>S.q&&R()<.85)S.put('gold_sail',sail,{k:rnd(.55,1),rate:rnd(.8,.95)});S.q=q},
   tread(x,z,y,on){if(on==='water')return null;if(near(FLOOR.at,x,z)<FLOOR.r)return'gold_straw';const [m,o,d]=ask(x,z);if(m<46||m>186||d>40||on!=='earth'&&on!=='mud')return null;return Math.abs(o)<3?'gold_chalk':m>84&&(o>4.9||o<-11.2)?'gold_straw':null}})}
 /* ---- NORTH, THE LANTERN ROAD ---- */
 {const [at,ask]=way('north'),lamps=[[95.5,-4.8],[110.5,4.7],[124.5,-4.8],[139.5,4.8],[154,-4.8],[169,4.8]],firs=[[104,-11],[112,10],[121,-10],[130,9],[140,-12],[150,9],[161,-10],[172,10]].map(p=>at(...p,3)),ring=(x,z)=>near(RING.at,x,z)<RING.r+.4,chops=at(58.6,6.6);
  B.push({id:'north',near:[at(60,0),at(110,0),at(160,0)],dir:DIR,once:ONCE,grounds:['north_gravel','north_bark','north_barkrun','north_logs'],boots:{north_gravel:{lufs:-31},north_bark:{lufs:-31},north_barkrun:{lufs:-30.5},north_logs:{lufs:-30}},sets:{'north-road':/^north_/},
   /* the court in the middle of the stack: the wind stays outside */loops:[{n:'north_stack',at:[...RING.at,0],lufs:-48,ref:5.5,far:11},{n:'north_lamp',at:[...RING.at,1.2],lufs:-49,ref:1.6,far:9},...lamps.map(([m,o],i)=>({n:'north_lamp',at:at(m,o,1.1),lufs:-50,ref:1.5,far:9,rate:[1,.96,1.04,.98,1.05,.94][i]}))],
   stirs:[{n:'north_firs',find:S=>pick(firs),every:[4,14],calm:.10,rate:[.88,1.02]},{n:'north_slide',find:S=>{const a=rnd(0,TAU);return R()<.7?[RING.at[0]+Math.sin(a)*6,RING.at[1]+Math.cos(a)*6,1]:at(66,-7,.6)},every:[60,190],calm:.5,rate:[.84,1]},{n:'north_tick',find:S=>{const a=rnd(0,TAU),r=rnd(3,7.4);return[RING.at[0]+Math.sin(a)*r,RING.at[1]+Math.cos(a)*r,1.2]},every:[2.5,12],calm:.8,rate:[.9,1.06]},{n:'north_rope',at:at(90.2,-6,1.4),every:[6,20],calm:.08,rate:[.9,1.04]}],
   /* the logs across the road lie .86 m apart from metre 93 on: on one of them, or between two */
   tread(x,z,y,on,run){if(on==='water')return null;if(ring(x,z)||near(chops,x,z)<4)return run?'north_barkrun':'north_bark';const [m,o,d]=ask(x,z);if(m<46||m>186||d>8)return null;if(m>92.8&&m<168&&Math.abs(o)<1.6){const f=(((m-93)/.86)%1+1)%1;if(f<.27||f>.73)return'north_logs'}return Math.abs(o)<3.4&&(on==='earth'||on==='mud'||on==='sand')?'north_gravel':null}})}
 return B.filter(b=>!Object.keys(b.sets).every(held))}
export function roads(ear,V,{comes=85,goes=150}={}){const land=V.land,B=books(land),live={},at=[-land.O[0],-land.O[1]];let wait=0;
 return{books:B,live,step(dt){const p=V.world?.subject?.p;if(!p)return;if((wait-=dt)<=0){wait=.5;const x=p.x-at[0],z=p.z-at[1];for(const b of B){const d=Math.min(...b.near.map(q=>hyp(q[0]-x,q[1]-z)));if(!live[b.id]&&d<comes)live[b.id]=new TownSound(ear,{world:V.world,at,book:b});else if(live[b.id]&&d>goes){live[b.id].dispose();delete live[b.id]}}}for(const k in live)live[k].step(dt)},
  dispose(){for(const k in live){live[k].dispose();delete live[k]}}}}
