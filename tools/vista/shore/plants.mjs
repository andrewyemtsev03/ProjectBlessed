/* WHERE EVERY PLANT OF THE SHORE STANDS, by hand. node plants.mjs writes assets/shore/plants.json and says what stands where one walks.
   A line is one plant: C cycad size, height of its trunk | T tree fern size, height | F fern size | B bush half its width, height | U round leaves size | S young cycad size | D dry frond lying on the sand, turn | R boulder size (1: 2.6 m wide), turn, how far it leans (degrees)
   So far the forecourt of the temple and what one sees from it; the rest of the shore follows when the look of this corner is agreed */
import fs from 'node:fs';import {fileURLToPath} from 'node:url';import {at} from './land.mjs';
const LIST=`
# the tip of the wood west of the stair: the first green one sees, as in the approved picture
C -15.8 -9.9 1.12 .95
F -17.0 -9.2 1.10 | F -14.7 -9.3 .95 | F -15.8 -8.5 .70 | F -18.1 -10.2 1.15 | F -14.0 -10.6 1.0 | U -16.9 -10.7 1.0 | S -18.9 -10.9 .9
B -17.3 -12.0 1.25 1.7 | B -14.7 -12.0 1.1 1.5 | B -19.9 -12.1 1.15 1.4 | U -18.6 -11.9 1.05
T -16.0 -13.0 1.12 2.7
# its western edge toward the lair, its eastern along the passage
F -20.9 -12.4 1.05 | B -21.6 -13.6 1.2 1.6 | F -22.8 -13.8 1.1 | C -23.2 -15.4 1.05 1.2 | F -24.0 -15.9 .95 | B -23.7 -17.4 1.2 1.6 | F -24.2 -19.2 1.1 | B -23.6 -21.0 1.2 1.7
F -14.0 -13.7 1.05 | F -14.0 -15.4 1.0 | U -14.3 -16.9 1.0 | F -13.9 -18.6 1.1 | B -15.2 -15.8 1.15 1.7 | B -15.1 -18.6 1.2 1.8 | F -14.2 -20.6 1.05 | B -15.4 -21.6 1.2 1.7
# inside
T -20.4 -14.8 1.15 3.1 | B -18.2 -14.4 1.3 2.0 | U -19.6 -13.6 1.1 | B -17.3 -16.4 1.3 1.9 | B -20.9 -16.9 1.35 2.1 | F -19.0 -16.2 1.2 | T -17.6 -18.9 1.1 3.4 | B -19.6 -19.0 1.3 2.0 | B -21.9 -19.2 1.3 1.9 | F -20.7 -20.8 1.2 | B -18.0 -21.4 1.35 2.1 | U -16.4 -20.2 1.1
# between the passage and the temple: a cycad leans over the flank of the stair
C -9.7 -10.3 1.0 1.25
F -9.8 -8.9 1.0 | F -8.7 -9.1 .80 | U -9.3 -9.6 .9 | F -9.4 -12.0 1.05 | B -8.7 -13.6 1.0 1.6 | F -9.6 -14.6 1.0 | B -8.6 -16.0 1.1 1.8 | F -9.7 -17.4 1.05 | T -8.4 -18.3 1.1 3.2 | B -9.4 -19.8 1.15 1.8 | F -10.1 -21.4 1.0 | B -8.4 -21.8 1.2 1.9
# east of the gate, behind the great beast of stone: where the wood closes round the hidden nook
T 5.3 -11.6 1.18 3.1
F 3.9 -9.6 1.0 | F 5.0 -9.3 .85 | F 6.1 -9.9 1.05 | U 4.8 -10.4 1.0 | F 7.4 -10.7 1.0 | F 8.8 -10.9 .95 | U 10.1 -10.8 1.0 | F 11.4 -10.3 1.05 | F 12.6 -9.8 .90
B 6.9 -12.2 1.25 1.9 | B 8.8 -12.4 1.3 2.1 | B 10.9 -12.0 1.2 1.7 | B 12.7 -11.2 1.15 1.5
C 14.6 -10.4 1.18 1.7
# the edge from the statue to the river
F 13.9 -8.8 1.0 | F 15.4 -8.8 .80 | U 15.9 -9.6 1.0 | C 17.6 -9.3 1.05 .75 | F 16.6 -8.7 .75 | F 18.8 -8.8 .95 | F 19.7 -9.4 1.1 | S 21.0 -9.6 1.0 | B 16.3 -11.3 1.25 1.8 | B 19.1 -10.9 1.25 1.7 | B 21.4 -11.1 1.15 1.5 | F 22.6 -10.7 1.05 | U 22.5 -12.0 1.05 | F 23.9 -11.6 1.0
C 24.0 -13.0 1.1 1.5 | F 24.9 -12.7 .85 | B 23.0 -14.4 1.2 1.7 | F 24.8 -14.6 1.05 | B 24.1 -16.6 1.2 1.7 | F 25.0 -18.2 1.0 | B 23.9 -19.4 1.25 1.8 | F 24.6 -21.2 1.05
# the wood behind that edge
T 10.0 -14.2 1.2 3.5 | T 18.0 -12.8 1.15 2.9 | T 21.4 -14.8 1.2 3.4 | T 13.9 -14.6 1.1 3.1
B 6.2 -14.4 1.3 2.1 | F 8.1 -14.3 1.2 | B 12.0 -13.8 1.3 2.0 | F 14.3 -12.6 1.2 | B 16.1 -13.9 1.3 2.1 | F 19.8 -13.2 1.2 | B 19.7 -15.0 1.3 2.0
B 7.6 -16.6 1.35 2.2 | U 9.4 -16.4 1.15 | B 11.6 -16.4 1.35 2.1 | F 13.4 -16.6 1.2 | B 15.4 -16.6 1.35 2.2 | F 17.6 -15.7 1.2 | B 18.2 -17.6 1.35 2.2 | F 21.6 -17.2 1.2 | B 21.9 -19.6 1.3 2.0
T 6.6 -19.2 1.15 3.3 | B 9.4 -19.0 1.35 2.2 | T 14.6 -19.6 1.2 3.6 | B 12.4 -19.4 1.35 2.1 | B 17.0 -20.2 1.35 2.2 | F 19.6 -20.0 1.2 | B 5.2 -17.0 1.3 2.1 | F 10.9 -21.4 1.2 | B 7.6 -21.8 1.35 2.1
# behind the house of the gate, for whoever pulls the camera far out
B -6.6 -19.4 1.3 2.1 | B -4.4 -18.4 1.35 2.2 | T -2.4 -19.0 1.2 3.6 | B -.6 -17.8 1.35 2.2 | B 1.6 -17.3 1.35 2.2 | T 3.2 -18.2 1.15 3.4 | B 3.4 -16.0 1.25 2.0 | B -5.2 -21.2 1.35 2.1 | F -2.8 -20.9 1.2 | B .2 -20.3 1.35 2.2 | B 2.4 -20.6 1.35 2.1
# stones along the foot of the wood, always two or three together, never in the open sand
R -18.7 -9.5 .40 35 | R -19.4 -9.7 .19 210 -8 | R -14.1 -8.3 .24 130 6 | R -10.6 -8.4 .33 75 | R -10.95 -7.75 .15 250 10
R -9.15 -5.75 .20 15 | R -9.05 -5.1 .11 300 -8
R 3.7 -8.85 .30 20 5 | R 3.45 -8.2 .14 190 | R 9.7 -10.0 .36 100 | R 10.4 -9.6 .18 320 -6
R 13.0 -8.45 .38 62 | R 12.35 -8.25 .16 200 8 | R 16.5 -8.25 .21 140 | R 20.2 -8.75 .52 250 4 | R 21.2 -8.9 .26 30 | R 20.75 -8.1 .13 100 -10 | R 23.6 -10.5 .33 205
R 9.95 -2.05 .15 80 | R 10.1 -1.6 .08 10
# what the wind has thrown down
D -13.2 -8.0 70 | D 18.9 -7.5 205`;
const KIND={C:['cycad','s','h'],T:['treefern','s','h'],F:['fern','s'],B:['broad','r','h'],U:['umbrella','s'],S:['sago','s'],D:['dry','turn'],R:['rock','s','turn','tip']},plants=[],bad=[];
for(const l of LIST.split('\n')){if(!l.trim()||l[0]==='#')continue;for(const q of l.split('|')){const [k,x,z,...n]=q.trim().split(/\s+/),[kind,...names]=KIND[k],o={};names.forEach((a,i)=>{if(n[i]!==undefined)o[a]=+n[i]});if(![x,z,...n].every(v=>Number.isFinite(+v)))throw Error('cannot read: '+q);plants.push([kind,+x,+z,o]);/* ferns may stand on the edge itself: whoever goes there brushes through them */const w=at(+x,+z).W;if(!'DR'.includes(k)&&w>('FSU'.includes(k)?.3:-.1))bad.push(`${kind} ${x} ${z}: ${w.toFixed(2)} m inside the ground one walks on`)}}
const out=fileURLToPath(new URL('../../../game/vista/assets/shore/plants.json',import.meta.url));fs.writeFileSync(out,'{"note":"written by tools/vista/shore/plants.mjs: change it there","plants":[\n'+plants.map(p=>JSON.stringify(p)).join(',\n')+'\n]}\n');const c={};for(const p of plants)c[p[0]]=(c[p[0]]||0)+1;console.log(plants.length,'plants',JSON.stringify(c));for(const b of bad)console.log('NOT GOOD:',b);
