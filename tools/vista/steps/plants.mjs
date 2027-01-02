/* WHAT GROWS ON THE DROWNED STEPS, by hand. lay.mjs asks it and writes assets/steps/plants.json; js/shore-plants.js says how each kind is made, as on the Lost Shore.
   A line is one plant: C cycad size, height of its trunk | T tree fern size, height | F fern size | B bush half its width, height | U round leaves size | S young cycad size | D old frond lying there, turn | R boulder size (1: 2.6 m wide), turn, lean | H horsetails how high, how far they reach | K the roof of a tree: size of its leaves, half its width, height of its lowest leaves
   ^ behind it: it grows on top of the rock that stands there (things.mjs), not on the ground under it
   G name x z turn size: one of the groups below, put down with its front that way (0 south, 90 east, 180 north). In a group: to the right along the edge, out toward the open
   THE EYE stands in the north-west and looks south-east. So the north of every way is fern and nothing higher than one sees over, and what is tall stands in the south and west. The old trees of things.mjs get their roof here by themselves */
import {at,free} from './land.mjs';import {read} from './things.mjs';import {above} from '../shore/stamp.mjs';
const GROUPS=`
= low: nothing over one's hip, for the side the eye looks from
F -2.7 -.2 1.0 | F -1.5 .1 .85 | F -.3 -.3 1.05 | S .9 -.1 .8 | F 2.0 0 .95 | F 3.0 -.4 1.0 | U -2.0 -1.4 .9 | F -.8 -1.6 1.1 | F .5 -1.3 1.0 | U 1.8 -1.5 .95 | F 3.0 -1.7 1.05
= fringe: ferns alone, a loose row
F -2.4 .1 .9 | F -1.2 -.5 1.1 | F .2 -.1 .8 | F 1.3 -.7 1.05 | F 2.6 0 .9 | F -2.0 -1.7 1.15 | F .4 -1.9 1.2 | U 2.3 -1.8 1.0
= round: the great round leaves
U -1.3 -.2 1.15 | U .3 -.5 1.2 | F 1.7 .05 .95 | F -2.5 .05 .9 | F -.5 .5 .75 | U 2.8 -.7 1.05 | F -.9 -1.9 1.2 | U 1.4 -2.1 1.2 | F -3.0 -1.3 1.1 | F 3.1 -2.3 1.15
= lean: a cycad steps out of the wood, ferns at its foot, a stone beside it
C .2 -.7 1.15 1.15 | F -1.5 .05 1.0 | F -.5 .5 .75 | F 1.3 .2 .9 | U 2.4 -.6 1.0 | S -2.9 -.3 .95 | B -2.1 -2.1 1.25 1.6 | B .9 -2.6 1.3 1.8 | B 3.1 -2.3 1.2 1.6 | F -3.7 -1.4 1.0 | R -1.2 1.15 .30 40 | R -.55 1.35 .13 200
= bank: low, the wood stands back
F -2.9 -.3 1.0 | F -1.7 .15 .85 | U -.4 -.4 1.05 | F .8 .2 .95 | F 1.9 -.2 1.1 | S 3.0 -.4 .9 | B -2.2 -1.9 1.2 1.3 | F -.6 -1.7 1.15 | B .9 -1.9 1.25 1.5 | B 2.9 -2.0 1.2 1.6
= treefern: a tree fern over a bed of ferns
T 0 -1.7 1.2 2.9 | F -1.1 0 .95 | F 0 .35 .8 | U 1.2 -.3 1.1 | F 2.4 0 1.0 | B -2.2 -1.6 1.25 1.7 | B 2.3 -2.0 1.3 1.8 | F -2.6 -.2 1.05 | B .5 -3.4 1.35 2.1 | B -2.0 -3.6 1.3 1.9
= thick: the wood behind the first row
B -2.4 0 1.35 2.0 | B .1 .4 1.35 2.1 | B 2.5 -.1 1.35 2.0 | F -1.2 -1.4 1.2 | B 1.4 -2.2 1.35 2.1 | B -1.9 -2.5 1.3 1.9 | F 3.4 -1.9 1.2 | U 0 -3.6 1.15
= fernery: tree ferns, one over the other
T -1.6 -.4 1.15 2.7 | T 1.7 .2 1.2 3.3 | F -.1 .9 1.1 | F -3.0 .7 1.05 | F 3.2 1.2 1.0 | B 0 -1.6 1.3 1.9 | B -2.9 -1.8 1.3 1.8 | B 2.9 -1.9 1.3 2.0 | U .4 -.1 1.05`;
const LIST=`
# NORTH OF THE LANDING, under the eye: ferns on a bank of earth, and between them places where only old leaves lie
G low -28.6 -14.2 38 .95 | G fringe -21.6 -17.0 24 | G round -13.4 -20.1 12 | G low -3.2 -21.4 4 | G fringe 6.4 -22.2 2 | G bank 14.8 -22.9 0 | G low 24.6 -24.0 10 | G round 33.4 -26.3 24 .95 | G fringe 40.6 -30.6 38
G thick -26.8 -20.6 30 | G bank -16.0 -24.6 12 | G thick -6.4 -26.2 0 | G treefern 2.6 -27.0 0 | G thick 11.0 -27.8 0 | G fernery 20.4 -28.8 8 | G thick 29.6 -30.6 20 | G thick 37.8 -36.0 34
F -9.3 -19.5 .75 | F 2.0 -21.1 .7 | F 19.6 -22.4 .8 | F 29.3 -23.9 .75
R -17.5 -18.3 .42 30 | R -18.5 -17.8 .16 210 | R 10.6 -21.3 .55 140 6 | R 11.9 -21.0 .20 60 | R 28.2 -23.3 .34 260 | R 38.0 -25.6 .62 75 -5 | R 39.3 -24.9 .24 190
# NORTH OF THE LOWER STAIR
G fringe -31.8 -13.4 8 .9 | G low -38.6 -13.5 0 .95 | G round -45.4 -13.6 0 .95 | G fringe -51.6 -13.7 0 .9 | G low -57.6 -13.6 -12 .95
G bank -35.0 -18.0 0 | G thick -42.4 -18.4 0 | G bank -50.0 -18.2 0 | G thick -57.0 -18.6 -10
# and of the upper one, up to its head
G fringe -62.6 -16.2 -38 .9 | G low -67.2 -20.2 -38 .9 | G fringe -71.6 -23.4 -38 .9 | G round -75.0 -27.4 -60 .85
G bank -66.0 -24.6 -38 | G thick -71.2 -29.4 -50 | G thick -62.4 -21.4 -30
# THE WAY FROM THE NORTH AND THE HEAD OF THE STAIR
G fringe -84.9 -28.6 90 .9 | G low -84.3 -34.8 90 .9 | G fringe -84.0 -41.4 90 .95 | G low -76.1 -33.4 -90 .9 | G fringe -75.9 -39.8 -90 .95 | G round -76.0 -46.2 -90 .95
G bank -89.0 -31.6 90 | G thick -89.0 -38.6 90 | G bank -88.6 -45.4 90 | G thick -71.4 -36.6 -90 | G bank -71.2 -43.4 -90
# its right side in the picture, where the great trees stand
G treefern -86.6 -23.6 78 | G round -85.0 -17.6 62 | G fernery -81.6 -11.4 52 | G lean -75.2 -8.6 52 | G bank -70.0 -3.2 52 | G fernery -64.2 2.0 50
G thick -91.0 -19.0 70 | G thick -87.0 -12.4 58 | G thick -80.4 -6.0 52 | G thick -74.0 -1.2 52 | G thick -68.0 4.0 50 | G treefern -72.6 7.0 40 | G thick -62.0 8.4 30
# ON THE ROCK BEHIND THE FLOOR HALF WAY UP
F -61.0 2.6 .9 ^ | U -59.2 3.0 1.0 ^ | F -57.4 2.8 1.05 ^ | F -55.6 3.0 .85 ^ | U -53.9 2.7 1.0 ^ | F -51.9 2.6 .95 ^
G thick -57.0 6.2 180 | G fernery -51.4 6.4 186 | G bank -47.2 2.8 190 | G thick -45.0 7.6 190
# THE WALL BEHIND THE LAST STEP: what hangs over its edge
F -41.6 1.0 .75 | F -42.0 2.9 .85 | U -41.6 4.9 .85 | F -41.2 6.8 .9 | F -40.1 8.7 1.05 | U -38.6 10.4 1.0
G bank -46.0 3.8 92 | G thick -41.8 12.0 128
F -37.2 12.6 .9 | U -36.3 13.9 1.0 | F -34.5 14.2 .85 | F -32.6 13.9 1.0 | F -31.6 12.4 .9
F -30.4 12.3 1.0 ^ | F -28.7 12.2 .8 ^ | U -27.0 12.0 .95 ^
F -25.2 11.2 .85 | F -23.7 10.9 .7 | F -22.2 11.3 .95 | U -20.6 11.1 .9 | F -19.0 11.2 .8
F -15.6 12.2 .85 | U -14.0 12.6 .95 | F -12.3 13.0 .75 | F -10.6 13.3 .95
G treefern -33.6 17.4 180 | G thick -26.6 15.6 184 | G fernery -19.4 15.0 180 | G thick -12.2 17.0 170
# THE WALL FARTHER ON, to the sea
F -7.6 14.0 .9 | F -5.9 16.4 .95 ^ | U -4.2 17.4 1.0 ^ | F -2.0 17.7 .9 ^ | F -.3 18.4 1.0
F 1.6 20.6 .85 ^ | F 3.4 21.6 .95 ^ | U 5.4 21.7 1.0 ^ | F 7.2 21.6 .8 ^ | F 9.0 22.2 1.0
F 10.8 24.0 .9 ^ | F 12.7 24.5 1.0 ^ | U 14.6 24.6 .95 ^ | F 16.6 24.4 .85 ^ | F 18.3 24.2 1.0
F 24.9 25.1 .95 | F 27.6 27.6 .9 ^ | U 29.6 28.0 1.0 ^ | F 31.8 27.9 .85 ^ | F 34.2 27.9 1.0 | F 36.4 28.9 .95
G thick -5.0 20.4 156 | G fernery 3.0 24.4 160 | G thick 10.6 27.4 168 | G treefern 19.4 27.6 172 | G thick 26.6 30.4 170 | G fernery 34.6 31.6 164 | G thick 41.4 36.0 150
# and the hill over it, for who pulls the eye far out
G fernery -30.0 21.6 180 | G thick -21.6 20.8 180 | G treefern -13.0 21.6 174 | G thick -2.4 25.2 160 | G treefern 7.4 31.4 166 | G thick 16.0 32.4 172 | G fernery 24.8 35.4 170 | G thick 33.6 37.0 160
# tall ferns and cycads that stand alone
T -75.6 -7.7 1.5 4.6 | T -50.2 4.4 1.55 5.0 | T -29.8 14.9 1.5 4.4 | T -47.6 7.3 1.45 4.2 | T -5.4 18.9 1.5 4.6 | T 17.8 26.4 1.5 4.4 | T -87.2 -14.6 1.45 4.0
C -24.4 13.1 1.05 1.7 | C -13.2 14.6 1.1 1.9 | C 26.0 26.8 1.05 1.6 | C -62.9 3.0 1.0 1.5 | C -77.9 -13.4 1.05 1.8
# WHERE THE SEA BEGINS: horsetails with their feet in it, in the quiet water behind the mangroves
H 38.6 26.0 1.25 .7 | H 40.4 27.4 1.45 .6 | H 39.4 -25.6 1.2 .8 | H 41.2 -27.0 1.4 .6 | H 37.6 -24.5 1.0 .45
# in the trench: at its west end, and along the foot of the stair's flank, where nobody goes
F -38.9 7.2 .85 | U -39.0 3.1 .9 | F -38.6 1.6 .75 | R -38.7 5.2 .40 20 | R -37.4 8.9 .22 130
R -36.9 .9 .46 70 | R -35.4 .3 .30 200 | F -34.2 .0 .8 | F -36.2 .1 .8 | R -31.6 .0 .38 310 | R -30.5 -.3 .20 90 | F -32.9 -.3 .75 | R -27.6 -.5 .24 30
# and what has fallen
D -47.0 -3.4 40 | D -69.8 -11.9 300 | D -82.0 -22.4 150 | D -30.6 -14.9 20 | D -8.6 -18.9 75 | D -79.0 -31.5 10`;
const KIND={C:['cycad','s','h'],T:['treefern','s','h'],F:['fern','s'],B:['broad','r','h'],U:['umbrella','s'],S:['sago','s'],D:['dry','turn'],R:['rock','s','turn','tip'],K:['crown','s','r','h'],H:['horsetail','s','r']},r2=v=>+v.toFixed(2);
/* how high each is, and how far round its middle it is that high */const TALL={cycad:o=>[(o.h??1)+.85*o.s,1.1*o.s],treefern:o=>[o.h+.9*o.s,1.3*o.s],fern:o=>[.75*o.s,.5*o.s],umbrella:o=>[.95*o.s,.7*o.s],sago:o=>[.7*o.s,.5*o.s],broad:o=>[o.h*.92,o.r*.75],horsetail:o=>[o.s*.85,(o.r??.8)*.7]};
export async function plants(){const all=[],num=(q,l)=>l.map(v=>{if(!Number.isFinite(+v))throw Error('cannot read: '+q);return+v}),add=(q,to)=>{const up=/\^\s*$/.test(q),[k,...l]=q.replace(/\^\s*$/,'').trim().split(/\s+/);if(!KIND[k])throw Error('no such plant: '+q);const [x,z,...n]=num(q,l),[kind,...names]=KIND[k],o={};names.forEach((a,i)=>{if(n[i]!==undefined)o[a]=n[i]});if(up)o.y=1;to.push([kind,x,z,o])};
 const groups={};let g;for(const l of GROUPS.split('\n')){if(!l.trim())continue;if(l[0]==='='){groups[l.slice(1).split(':')[0].trim()]=g=[];continue}for(const q of l.split('|'))add(q,g)}
 for(const l of LIST.split('\n')){if(!l.trim()||l[0]==='#')continue;for(const q of l.split('|')){if(q.trim()[0]!=='G'){add(q,all);continue}const [,name,...w]=q.trim().split(/\s+/),[x,z,turn=0,k=1]=num(q,w);if(!groups[name])throw Error('no such group: '+q);const a=turn*Math.PI/180,c=Math.cos(a),s=Math.sin(a);for(const [kind,u,v,o] of groups[name]){const p={...o};for(const e of ['s','r','h'])if(p[e]&&kind!=='rock')p[e]=r2(p[e]*k);if(p.turn!==undefined)p.turn=r2(p.turn+turn);all.push([kind,r2(x+(u*c+v*s)*k),r2(z+(-u*s+v*c)*k),p])}}}
 const V=(x,z)=>at(x,z).V;/* the roof of each old tree */for(const t of read())if(t.kind==='mangrove'){const k=t.size[0];all.push(['crown',t.x,t.z,{y:0,s:r2(1.15*k),r:r2(4.2*k),h:r2(4.7*k+t.y)}])}else if(t.kind==='oldtree'){const k=t.size[0];all.push(['crown',t.x,t.z,{s:r2(1.12*k),r:r2(3.5*k),h:r2(5.62*t.size[1]-(t.foot||0)-.35)}])}
 /* what grows on a rock stands on its top */const rocks=read().filter(t=>/cliff|hollow|spur|rockfall|door/.test(t.kind)).map(t=>({...t,y:t.y??V(t.x,t.z)-(t.foot||0)})),had=new Map();for(const [kind,x,z,o] of all){if(!o.y)continue;let y=-99;for(const t of rocks){if(Math.hypot(t.x-x,t.z-z)>8)continue;if(!had.has(t))had.set(t,await above(t));y=Math.max(y,had.get(t).top(x,z))}if(y<V(x,z))delete o.y;else o.y=r2(y-.04)}
 /* nothing grows where he walks, and nothing stands before him: the line from his chest to the eye goes 1.19 m up for each metre to the north-west */const bad=[];for(const [kind,x,z,o] of all){const w=free(x,z);if(o.y===undefined&&!/dry|rock|horsetail|crown/.test(kind)&&w>(/^fern$|sago|umbrella/.test(kind)?.45:-.1))bad.push(`${kind} ${x} ${z}: ${w.toFixed(1)} m inside the ground he walks on`);if(!TALL[kind])continue;const [top,wide]=TALL[kind](o),y=(o.y??V(x,z))+top;let worst=0,where;for(let t=.4;t<11;t+=.4)for(const e of [-1,0,1]){const px=x+t*.707+e*wide*.707,pz=z+t*.707-e*wide*.707;if(free(px,pz)<.2)continue;const q=at(px,pz),over=y-Math.max(q.H,q.V)-1.15-1.19*Math.max(0,t-wide*(e?.2:1));if(over>worst){worst=over;where=[px,pz]}}if(worst>.3)bad.push(`${kind} ${x} ${z} hides him at ${where.map(v=>v.toFixed(0))} by ${worst.toFixed(1)} m`)}
 for(const b of bad)console.log('NOT GOOD:',b);return all}
