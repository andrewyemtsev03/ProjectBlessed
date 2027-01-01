// THE OPEN COUNTRY HEARD (world.html). Two lines switch it on, in gpu/wild/main.js:
//     import {hear} from '../../js/wild-snd.js';                once at the top, and after `const V=globalThis.VISTA={..}`:   const sound=hear(V);
//     sound.step(paused?0:dt);                                  in `one`, behind world.step(..)
// That makes V.ear (js/ear.js: his steps, the wind, the page's one way out) and lays the beds of the place round him. It reads from the plan where the sea, the rivers and the jungle are. What the plan does not know is said as it is built, in metres of the plan:
//     hear(V,{streams:[{line:[[x,z],..],width:2}],  open:[{position:[x,z],radius:12}],  falls:[..],  rocks:[..],  caves:[..]})       a brook beside the road; clearings in which the leaves are farther off; the same ways of saying where as in shore-place-snd.js, and {ring:[[x,z],..]}
// WHICH OF THE THREE GROUNDS HE IS ON: the jungle is read from the plan. The works and the wet ground are the outlines of design/world/first-green (GROUNDS below). To change them, or to add one:  hear(V,{works:[{ring:[[x,z],..]},{position:[x,z],radius:20}],  wet:[..],  yard:[x,z]})   yard: where the one chisel is heard from. sound.ground() says which one it is just now.
// The beds are the green region's own (green-snd.js). Were 'green-beds' put back into unheard.js: those of the Lost Shore (snd/place/shore/).
import {Ear} from './ear.js';import {ShorePlaceSound,away} from './shore-place-snd.js';import {GreenSound} from './green-snd.js';import {held} from './unheard.js';
export const GROUNDS={
 works:[{ring:[[-490,1590],[-370,1580],[-350,1650],[-370,1720],[-500,1720],[-570,1690],[-580,1620]]}/* the Carvers' Camp */,{ring:[[-500,1720],[-370,1720],[-330,1780],[-240,1810],[-235,1930],[-260,1990],[-420,1990],[-430,1900],[-430,1800]]}/* the Carvers' Yard */],
 /* of these only what lies within SPLASH metres of the sea */wet:[{ring:[[-595,1172],[-400,1180],[-395,1290],[-375,1370],[-405,1410],[-470,1430],[-560,1440],[-610,1300]]}/* the Strand */,{ring:[[-1480,1010],[-1530,950],[-1620,1000],[-1740,1130],[-1760,1280],[-1730,1380],[-1600,1400],[-1540,1340],[-1550,1200],[-1560,1100]]}/* the Drowned Steps */],
 yard:[-330,1900]};const SPLASH=22;
const hyp=Math.hypot,CELL=64,FAR=190,LEAVES=25;/* so many metres of beach lie between the water and the first leaves */
const near=(ax,az,bx,bz,x,z)=>{const u=bx-ax,v=bz-az,k=Math.max(0,Math.min(1,((x-ax)*u+(z-az)*v)/(u*u+v*v||1)));return hyp(x-ax-u*k,z-az-v*k)};
// metres from a ring, below 0 inside
const ring=L=>(x,z)=>{let d=1e9,q=false;for(let i=0,j=L.length-1;i<L.length;j=i++){const [a,b]=L[i],[c,e]=L[j];d=Math.min(d,near(a,b,c,e,x,z));if((b>z)!==(e>z)&&x<(c-a)*(z-b)/(e-b)+a)q=!q}return q?-d:d};
// metres from the line of the sea (assets/world/coast.bin: pairs every five metres, lines apart by a pair of NaN); 999 where it is farther than FAR
export function coast(f){const M=new Map(),key=(i,j)=>(i+2048)*4096+j+2048;for(let i=2;i<f.length;i+=2){const s=[f[i-2],f[i-1],f[i],f[i+1]];if(s.some(v=>v!==v))continue;const k=key(Math.floor((s[0]+s[2])/2/CELL),Math.floor((s[1]+s[3])/2/CELL));M.has(k)?M.get(k).push(s):M.set(k,[s])}
 return(x,z)=>{let d=FAR;const I=Math.floor(x/CELL),J=Math.floor(z/CELL);for(let j=J-3;j<=J+3;j++)for(let i=I-3;i<=I+3;i++)for(const s of M.get(key(i,j))||[])d=Math.min(d,near(...s,x,z));return d<FAR?d:999}}
/* where everything is, asked in the page's own numbers */
export function places(land,line,{streams=[],open=[],rocks=[],caves=[],falls=[],works=GROUNDS.works,wet=GROUNDS.wet,yard=GROUNDS.yard}={}){const J=land.J,[ox,oz]=land.O,far=line?coast(line):()=>999,rim=id=>ring(J.lands.find(l=>l.id===id).ring),green=rim('jungle'),farm=rim('farm')/* the town's fields lie over the jungle's edge */,wood=(x,z)=>Math.max(green(x,z),-farm(x,z)),clear=away(open),rings=L=>away(L.map(q=>q.ring?ring(q.ring):q)),shop=rings(works),damp=rings(wet);
 const at=f=>(x,z)=>f(x+ox,z+oz),runs=J.rivers.filter(r=>r.kind==='river').map(r=>({line:r.line.map(p=>[p[0],p[1]]),width:r.w})),river=away([...runs,...streams]);
 /* from above he is as far from the surf as the air between: the height counts too */const sea=(x,z)=>{const d=far(x+ox,z+oz),h=land.ground(x,z);return h<0?-d:hyp(d,Math.max(0,h-2))};
 return{water:sea,depth:(x,z)=>land.deep(x,z),areas:{river:at(river),jungle:(x,z)=>Math.max(wood(x+ox,z+oz),-clear(x+ox,z+oz),LEAVES-sea(x,z)),rocks:at(away(rocks)),cave:at(away(caves)),...(falls.length?{fall:at(away(falls))}:{})},works:at(shop),wet:(x,z)=>Math.max(damp(x+ox,z+oz),sea(x,z)-SPLASH),yard:yard&&[yard[0]-ox,yard[1]-oz]}}
export function hear(V,more){let snd=null,gone=false;const ear=V.ear??=new Ear(V.world,V.rig);
 const ready=fetch(new URL('../assets/world/coast.bin',import.meta.url)).then(r=>r.ok?r.arrayBuffer():Promise.reject(Error(r.status))).then(b=>new Float32Array(b)).catch(e=>{console.warn('wild-snd: no line of the sea ('+e.message+')');return null}).then(l=>{if(!gone)V.place.snd=me.place=snd=new(held('green-beds')?ShorePlaceSound:GreenSound)(ear,{calls:false/* the far calls belong to the island: only there are dinosaurs, and from the mainland nobody can tell what lives on it (design/world/first-green) */,...places(V.land,l,more)})});
 const me={ear,ready,place:null,step(dt){if(!(dt>0))return;ear.step(dt);snd?.step(dt)},ground:()=>snd?.ground?.()??null,dispose(){gone=true;snd?.dispose()}};return me}
