// THE FALLS OF THE OPEN COUNTRY HEARD (green-snd.js, wild-snd.js). Where they are and how high is not written here: it is read from what is drawn (wild/dress/falls.js and fern-steps.js: FALLS, STEPS). Files: snd/place/falls/, cut by tools/vista/sound/green/falls.py
//   the Fern Steps     fern_fall    one sheet, 5.6 m into the green pool. Heard from the path through the fern, full at the shore
//                      fern_behind  the same from the hollow behind it: dull, close, on all sides; the jungle outside is gone
//                      fern_ledge   the two low ledges, each only when one is near it
//   the White Falls    big_fall     42 m into the sea: a dark rush one hears long before one sees it, and from the edge far below
//                      big_fall_lip   the lip of a large fall: it comes up as he goes to the edge
//                      big_fall_near  the steps above it and the second arm: water on rock, quietly
// Each of the two is held by a name of its own in unheard.js: fern-falls, white-falls
import {held} from './unheard.js';import * as W from './wild/dress/falls.js';import * as F from './wild/dress/fern-steps.js';
// LUFS as it leaves the page. The glade's fall has -34 at its foot, the old town's rain -40
export const LEVEL={fern_fall:-35,fern_behind:-33,fern_ledge:-39,big_fall:-34,big_fall_lip:-37,big_fall_near:-40};
const SETS={fern_fall:'fern-falls',fern_behind:'fern-falls',fern_ledge:'fern-falls',big_fall:'white-falls',big_fall_lip:'white-falls',big_fall_near:'white-falls'};
const hyp=Math.hypot,cl=(x,a=0,b=1)=>Math.max(a,Math.min(b,x)),ss=(a,b,x)=>{x=cl((x-a)/(b-a));return x*x*(3-2*x)},db=x=>10**(x/20);
/* where each comes down: its lip, and a little on the way it leaps */const foot=q=>{const l=hyp(...q.out)||1,h=q.lip[1]-q.down,s=q.fast*Math.sqrt(2*h/9.81);return{x:q.lip[0]+q.out[0]/l*s,z:q.lip[2]+q.out[1]/l*s,y:q.down,h}};
const list=L=>(L||[]).map(foot),near=(L,x,z)=>{let b=null,d=999;for(const q of L){const e=hyp(q.x-x,q.z-z);if(e<d){d=e;b=q}}return[d,b]};
const all=list(W.FALLS),BIG=all.filter(q=>q.h>20),ROCKS=[...all.filter(q=>q.h<=20),...list(W.STEPS)],SHEET=(F.FALLS||[])[0],POOL=SHEET&&foot(SHEET),LEDGES=POOL?list(F.STEPS).filter(q=>hyp(q.x-POOL.x,q.z-POOL.z)>7):[];
/* 0 to 1: how far he stands behind the sheet, in the hollow under its edge. y: how high he stands; over the edge one is not behind it */
export const behind=(x,z,y)=>{if(!SHEET)return 0;const [lx,ly,lz]=SHEET.lip,l=hyp(...SHEET.out),a=SHEET.out[0]/l,b=SHEET.out[1]/l,s=(x-lx)*a+(z-lz)*b,t=Math.abs((x-lx)*b-(z-lz)*a);return y>ly-3?0:(1-ss(-.6,1.5,s))*ss(-8,-6,s)*(1-ss(3,4.6,t))};
/* metres of the plan and his height in, {name:[loudness, treble in Hz, the way it comes from]} out, and how much of everything else is left. Pure, so that it can be looked at without a page */
export function fallsAt(x,z,y){const o={},far=(d,r,k)=>1/(1+Math.max(0,d-r)/k),g=(n,k,cut,at)=>{if(k>0&&!held(SETS[n]))o[n]=[db(LEVEL[n])*k,cut,at]};let left=1;
 if(POOL&&hyp(x-POOL.x,z-POOL.z)<140){const d=hyp(POOL.x-x,POOL.z-z,Math.max(0,y-POOL.y-1)*1.2),b=behind(x,z,y);g('fern_fall',Math.cos(b*Math.PI/2)*far(d,3.5,14)*(1-ss(45,75,d)),12000*Math.exp(-Math.max(0,d-3)/13)+650,POOL);g('fern_behind',Math.sin(b*Math.PI/2),6000,null);if(!held('fern-falls'))left=1-.82*b;
  const [e,q]=near(LEDGES,x,z);if(q)g('fern_ledge',far(e,2,10)*(1-ss(18,32,e))*(1-b),11000*Math.exp(-Math.max(0,e-2)/10)+1200,q)}
 if(BIG.length){const [e,q]=near(BIG,x,z);if(e<330){const d=hyp(e,y-q.y);/* its edge is 42 m over its foot: there it is as loud as it ever gets */g('big_fall',far(d,42,55)*(1-ss(150,310,d)),4200*Math.exp(-Math.max(0,d-42)/95)+380,q);const up=hyp(e,y-q.y-q.h);g('big_fall_lip',far(up,7,12)*(1-ss(35,70,up)),11000*Math.exp(-Math.max(0,up-7)/22)+900,q);const [f,p]=near(ROCKS,x,z);g('big_fall_near',far(f,3,10)*(1-ss(45,80,f)),12000*Math.exp(-Math.max(0,f-4)/16)+600,p)}}
 return{beds:o,left}}
export const NAMES=Object.keys(LEVEL);
export const FILES=()=>{const on=NAMES.filter(n=>!held(SETS[n]));return on.length?fetch(new URL('../snd/place/falls/sounds.json',import.meta.url)).then(r=>r.json()).then(L=>L.filter(l=>on.includes(l.group)).map(l=>({...l,file:'../falls/'+l.file}))):Promise.resolve([])};
