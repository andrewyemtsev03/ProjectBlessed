/* WHAT LIES ON THE SAND OF THE SHORE AND WHERE, by hand. node bits.mjs writes assets/shore/bits.json; js/shore-bits.js gives each piece its shape. No picture is to be full of it: a stretch with something on it, then clear sand; at the temple hardly anything, and where a pack or a great beast stands nothing that could be taken for a sign.
   A line begins with where:   tide  along the edge the last tide has left      wave  along that of the last hour's waves      storm  up on the ridge of the last storm      from x to x, and what of it is strewn there
                               at    x z, and round about how far, metres
   then the pieces, each: how many, kind, from what size to what size (centimetres), its colours from to (0 to 1), after that for a shell `up` when it lies open, for weed how many heaps are in a mat (0: a few loose ribbons; left out: as its length asks for).
   These are the shells of the first days of the world: a cockle is as wide as a hand. From the game's camera a hundredweight of small ones would be a swarm of dots, and one of eight centimetres nothing at all.
   The numbers along the edge are the same as those of the damp sand (js/shore-bits.js: EDGE), so weed and shells lie on its rim as the water has left them, the weed with its long side along it */
import fs from 'node:fs';import {fileURLToPath} from 'node:url';import {at,WL} from './land.mjs';import {WIND,DUNES} from './plan.mjs';import {EDGE} from '../../../game/vista/js/shore-bits.js';
const LIST=`
# THE ARRIVAL COVE. The first thing one finds, beside the way
at -86.9 4.7 0 | 1 nautilus 56 0
tide -91.6 -85.4 | 5 weed 30 95 0 .5 | 2 weed 30 50 .1 .6 0 | 6 cockle 14 22 0 1 | 1 cockle 18 21 0 .3 up | 4 pebble 8 15 .1 .9
at -92.7 6.2 .9 | 6 pebble 8 19 0 .8 | 1 cockle 17 19 .5 .6
at -92.4 -.7 .8 | 5 pebble 7 16 .1 .7
storm -88.5 -84.0 | 2 stick 70 125 0 .7 | 2 cockle 15 20 .4 1
# round the bleached tree: what caught on its side toward the sea
at -82.6 7.0 .9 | 2 weed 40 75 .2 .7 | 3 stick 50 100 .2 1 | 3 cockle 14 19 0 1
tide -78.8 -74.6 | 3 weed 30 75 .1 .8 | 1 weed 40 45 .4 .5 0 | 4 cockle 14 22 0 1 | 2 pebble 8 13 .2 .8
wave -76.5 -66.0 | 4 cockle 13 18 0 .8 | 2 pebble 8 12 0 .6
# THE LONG BEACH
at -65.4 7.7 0 | 1 ammonite 64 .2
tide -66.4 -57.4 | 7 weed 30 115 0 .6 | 3 weed 30 55 .1 .7 0 | 7 cockle 14 23 0 1 | 2 cockle 16 21 0 .6 up | 3 pebble 8 14 .1 1
storm -57.4 -50.6 | 3 stick 60 145 0 1 | 3 cockle 15 21 .2 1 | 1 weed 40 45 .3 .5
at -50.9 9.3 .5 | 1 nautilus 46 0 | 2 cockle 14 18 .4 .8
tide -44.0 -34.6 | 6 weed 30 105 .1 .7 | 2 weed 30 50 .1 .7 0 | 6 cockle 14 22 0 1 | 1 cockle 18 19 .2 .4 up | 2 pebble 8 13 0 .9
at -40.4 5.0 1.1 | 2 bone 22 27 0
at -48.9 3.4 .7 | 1 bone 24 0
storm -32.0 -26.4 | 2 stick 60 120 .1 1 | 2 cockle 15 21 0 1
at -30.3 9.2 0 | 1 ammonite 48 .8
wave -33.0 -21.0 | 5 cockle 13 19 0 .9 | 2 pebble 8 12 .1 .7
# BEFORE THE TEMPLE: a few shells, no more
wave -10.4 -5.0 | 3 cockle 14 20 0 .7
tide 10.6 14.2 | 3 cockle 14 21 0 1 | 1 cockle 18 19 .1 .4 up
# THE RIVER'S MOUTH: it brings stones and wood
tide 15.4 23.0 | 4 weed 30 90 .1 .7 | 1 weed 40 45 .3 .5 0 | 4 cockle 14 21 0 1 | 8 pebble 8 18 0 1 | 2 stick 50 110 .3 1
at 17.7 3.0 0 | 1 nautilus 50 0
at 25.8 .6 1.3 | 8 pebble 8 20 0 .9
at 37.9 1.8 1.4 | 9 pebble 8 21 0 .9 | 1 stick 90 .5
tide 38.6 44.6 | 4 weed 30 95 .1 .7 | 1 weed 40 45 .3 .5 0 | 4 cockle 14 21 0 1 | 4 pebble 8 15 0 1 | 3 stick 50 130 .1 1
# BELOW THE NESTS
storm 46.0 52.0 | 2 stick 60 120 0 .8 | 2 cockle 15 21 0 1
at 51.6 4.7 0 | 1 ammonite 70 .4
tide 50.4 58.8 | 5 weed 30 95 0 .6 | 2 weed 30 50 .1 .7 0 | 6 cockle 14 22 0 1 | 1 cockle 18 20 0 .4 up | 2 pebble 8 13 .1 .9
wave 58.0 65.0 | 3 cockle 13 18 0 1 | 3 pebble 8 14 0 .8
# THE HEADLAND. What the flyers have let fall under their nests
at 83.0 -9.6 1.0 | 4 stick 45 95 .5 1 | 2 bone 20 26 0
at 80.3 -12.9 .7 | 3 stick 40 80 .5 1
# what the sea has left in its pools, and between the rocks round them
at 79.4 10.3 .2 | 1 nautilus 40 0
at 76.0 7.9 .5 | 2 cockle 14 18 .2 .7 | 4 pebble 8 14 0 .7
at 83.9 6.9 .1 | 1 ammonite 46 .5
at 81.3 4.9 .9 | 6 pebble 8 20 0 .9 | 2 cockle 14 19 0 .8
at 73.9 6.6 .9 | 5 pebble 8 18 0 .9 | 1 weed 40 50 .2 .5
at 82.9 11.4 .8 | 7 pebble 8 21 0 .8 | 2 weed 30 60 .1 .6
# THE BAY BEFORE THE CAVE
tide 88.8 93.8 | 4 weed 30 95 .1 .7 | 3 cockle 14 21 0 1 | 5 pebble 8 18 0 .8
at 97.8 5.4 .8 | 4 pebble 8 17 0 .7 | 1 stick 80 .2
`;
const dice=s=>()=>{s|=0;s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296},mix=(a,b,t)=>a+(b-a)*t,num=v=>{if(!Number.isFinite(+v))throw Error('not a number: '+v);return+v};
const seaAt=x=>{let i=0;while(i<WL.length-2&&WL[i+1][0]<x)i++;const a=WL[i],b=WL[i+1];return a[1]+(b[1]-a[1])*Math.min(1,Math.max(0,(x-a[0])/(b[0]-a[0]||1)))};
// where, on a line across the beach at x, it is so many metres inland
const inland=(x,S)=>{let a=seaAt(x)-S-5,b=seaAt(x)+1;for(let i=0;i<24;i++){const m=(a+b)/2;at(x,m).S>S?a=m:b=m}return(a+b)/2};
/* how far from the edge it is thrown, inland and seaward: weed lies on it, the light shells reach farther up, stones stay below */const OFF={weed:[.12,-.10],cockle:[.75,-.45],pebble:[.35,-.75],stick:[.5,-.4],bone:[.3,-.3],nautilus:[.2,-.2],ammonite:[.2,-.2]};
// which way the edge of the water runs there: weed lies along it, give or take
const along=(x,z,R)=>{const S=at(x,z).S,a=inland(x-.7,S),b=inland(x+.7,S);return Math.round(Math.atan2(a-b,1.4)*180/Math.PI+(R()+R()-1)*22)};
const out=[],left=[];let seed=77;for(const l of LIST.split('\n')){const [head,...parts]=l.split('|').map(s=>s.trim());if(!head||head[0]==='#')continue;const h=head.split(/\s+/),R=dice(seed+=7919);
 for(const p of parts){const w=p.split(/\s+/),n=num(w[0]),kind=w[1],one=kind==='nautilus'||kind==='ammonite'||w.length<5&&n===1;if(!OFF[kind])throw Error('no such thing: '+p);const s0=num(w[2]),s1=one?s0:num(w[3]),t0=num(w[one?3:4]??0),t1=one?t0:num(w[5]??t0),more=w[one?4:6];
  for(let i=0;i<n;i++){let x,z,ok=false;for(let t=0;t<14&&!ok;t++){if(h[0]==='at'){const a=R()*6.283,r=num(h[3])*Math.sqrt(R());x=num(h[1])+Math.cos(a)*r;z=num(h[2])+Math.sin(a)*r}else{/* they lie closer together in some places than in others */const u=(i+R())/n,k=u+.10*Math.sin(u*9+seed);x=mix(num(h[1]),num(h[2]),Math.min(1,Math.max(0,k)));const q=R()+R()-1,o=OFF[kind],S=(h[0]==='storm'?7.35+.5*Math.sin(x*.7):EDGE[h[0]](x))+(q>0?q*o[0]:-q*o[1]);z=inland(x,S)}
     /* none within the other */ok=out.every(([k,X,Z,,s])=>Math.hypot(X-x,Z-z)>(k==='weed'||kind==='weed'?.10:.55*(s+mix(s0,s1,.5)/100)));}if(!ok){left.push(p);continue}
    out.push([kind,+x.toFixed(2),+z.toFixed(2),kind==='weed'?along(x,z,R):Math.round(R()*360),+(mix(s0,s1,Math.pow(R(),1.4))/100).toFixed(3),+mix(t0,t1,R()).toFixed(2),...more?[more==='up'?'up':num(more)]:[]])}}}
const f=fileURLToPath(new URL('../../../game/vista/assets/shore/bits.json',import.meta.url));fs.writeFileSync(f,'{"note":"written by tools/vista/shore/bits.mjs: change it there. wind and dunes: plan.mjs. bits: kind, x, z, turn, size, tone, more","wind":'+JSON.stringify(WIND)+',"dunes":'+JSON.stringify(DUNES)+',"bits":[\n'+out.map(q=>JSON.stringify(q)).join(',\n')+'\n]}\n');const c={};for(const q of out)c[q[0]]=(c[q[0]]||0)+1;console.log(out.length,'pieces',JSON.stringify(c),(fs.statSync(f).size/1024).toFixed(0)+' kB',left.length?left.length+' found no room':'');
