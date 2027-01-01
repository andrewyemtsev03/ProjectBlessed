/* Where the temple's sculpts go and how they are stretched to the plan. Local metres of the temple: X to the right of whoever looks at the gate, Y up from the sand before the lowest step, Z out of the gate toward him (minus the plan's u).
   A sculpt is given as it came: its front looks along its +x, its right side (his right, looking at it) along its -z. */
import {TEMPLE as T} from '../plan.mjs';
const top=T.steps*T.rise,deep=(T.steps-1)*T.run,land=deep+T.landing,side=(z,a0,a1,w0,w1)=>{const a=Math.abs(z),s=Math.sign(z);return-s*(a<=a0?a*w0/a0:w0+(a-a0)*(w1-w0)/(a1-a0))};
const AT=[-.119,-.085,-.053,-.024,.004,.029,.055,.079,.103,.127],TREAD=y=>{const i=AT.findIndex(t=>t>y);return i===0?1+(y-AT[0])*36:i<0?10+(y-AT[9])*36:i+(y-AT[i-1])/(AT[i]-AT[i-1])};
/* the head of the great stair in the sea cave: the heights its seven treads were sculpted at, from the landing up, and how high the tops of its side walls lie over them along x */
const HEAD={rise:.137,at:[-.0905,-.0665,-.0425,-.0182,.0060,.0286,.0515,.0665],wall:[[-.49,.1058],[-.39,.1045],[-.315,.1025],[-.265,.0990],[-.19,.0940],[-.115,.0885],[-.04,.0830],[.01,.0790],[.06,.0735],[.11,.0660],[.16,.0595],[.21,.0543],[.26,.0485],[.31,.0423],[.36,.0358],[.41,.0291],[.46,.0234],[.49,.0220]]},
 line=(L,v)=>{let i=1;while(i<L.length-1&&v>L[i][0])i++;const [a,p]=L[i-1],[b,q]=L[i];return p+(q-p)*(v-a)/(b-a)},
 headstep=y=>{const A=HEAD.at,n=A.length-1;return HEAD.rise*(y<=A[0]?(y-A[0])/.0236:y>=A[n]?n+(y-A[n])*.30/.0236:line(A.map((a,i)=>[a,i]),y))},
 /* the walls beside the steps fell with them: here they go on nearly level, 30 cm over the floor of the hall at its head and 10 cm over it between the pillars, and only what is plain stone in them is drawn out for it, not the band on their top */
 headwall=(x,y)=>{const lip=x<-.308?.086:Math.max(-.052,.086-.2887*(x+.308));if(y<=lip)return headstep(y);const t=line(HEAD.wall,x)-.022,top=7*HEAD.rise+(x<-.308?.30:.30-.20*(x+.308)/.798),foot=headstep(lip),band=top-.022*5.8;return y>=t?band+(y-t)*5.8:foot+(y-lip)/Math.max(.004,t-lip)*(band-foot)};
export const PIECES={
 // the lowest riser of the sculpt is higher than the others: it goes that much deeper into the sand. Fourteen treads of 5 hundredths, then the landing, that reaches under the gate
 stair:{want:90000,err:.0016,size:4096,tint:[1,1,1],to:(x,y,z)=>[side(z,.384,.468,T.width/2,T.width/2+T.flank),(y+.1789)*top/.3299,x>-.226?-(.470-x)*deep/.696:-deep-(-.226-x)*(T.landing+.35)/.2645]},
 gate:{want:170000,err:.0012,size:4096,tint:[1.16,1.17,1.16],to:(x,y,z)=>[-z*10.6,top-.04+(y+.381)*9.6,-land+(x>0?(x-.283)*10:-2.83+x*6.4)]},
 plinth:{want:60000,err:.0016,size:3072,tint:[1.06,1.06,1.05],to:(x,y,z)=>[T.plinth.at[0]-z*7.4,(y+.13)*6.2-.21,-T.plinth.at[1]+x*5.8]},
 statue:{want:130000,err:.0012,size:3072,tint:[.97,.98,1.06],to:(x,y,z)=>[T.plinth.at[0]-z*6.7,1.377-.02+(y+.230)*6.7,-T.plinth.at[1]+x*6.7]},
 // behind the jambs of the gate, its face nine tenths of a metre back; its rim is hidden by them. The print goes a hand and a half deep
 door:{want:50000,err:.0014,size:2048,tint:[.96,.97,1],to:(x,y,z)=>[-z*3.95-.05,top+.20+(y+.489)*4.38,-land-.93+(x-.135)*2.4]},
 // a boulder, 2.6 m wide, its foot at 0, its broken side before: it is used many times over, each turned and grown another way (plants.mjs, R)
 rock:{want:16000,err:.0025,size:2048,tint:[1,1,1],to:(x,y,z)=>[-z*2.65,(y+.166)*2.65,x*2.65]},
 // stands for itself: its foot at 0, the ring its fronds grow from at 1.80 m (js/shore-plants.js), the tip of the cone at 2.55
 trunk:{want:12000,err:.004,size:1024,tint:[.98,1,1.04],to:(x,y,z)=>[x*2.6,(y+.491)*2.6,z*2.6]},
 /* what lies and stands about on the rest of the shore (things.mjs says where). Each stands for itself, its foot at 0, its front along +z: the head of what had one, the roots of a tree, the face of a cliff, the side down which the steps of a shelf go */
 ribs:{want:64000,err:.0011,size:3072,tint:[1,1,1],to:(x,y,z)=>[x*9.8,(y+.185)*9.8,z*9.8]},
 skull:{want:26000,err:.0014,size:2048,tint:[1,1,1],to:(x,y,z)=>[-z*2.35,(y+.270)*2.35,x*2.35]},
 // on its side, the wound up
 fish:{want:24000,err:.0014,size:2048,tint:[1,1,1],to:(x,y,z)=>[-y*3.7,(x+.127)*3.7,z*3.7]},
 /* a whole tree the sea has brought. Not called driftwood: whatever begins with drift is snow for js/assets.js */
 wrack:{want:26000,err:.0014,size:2048,tint:[1,1,1],to:(x,y,z)=>[x*6.4,(y+.155)*6.4,z*6.4]},
 giant:{free:400,want:60000,err:.0011,size:3072,tint:[1,1,1],to:(x,y,z)=>[(x*.6871-z*.7266)*11.6,(y+.129)*11.6,(x*.7266+z*.6871)*11.6]},
 // its other side, along -z, is as good a face
 cliff:{want:56000,err:.0012,size:3072,tint:[1,1,1],to:(x,y,z)=>[(-.4352*x-.9003*z)*10.4,(y+.244)*10.4,(.9003*x-.4352*z)*10.4]},
 shelf:{want:40000,err:.0011,size:3072,tint:[1,1,1],to:(x,y,z)=>[-z*9.2,(y+.061)*9.2,x*9.2]},
 /* THE HEADLAND. Its flat top, cracked into slabs: the side on which it comes down in steps is +z. Flatter than it was sculpted, for a step of it is one of his */
 table:{want:60000,err:.0009,size:4096,tint:[1,1,1],to:(x,y,z)=>[-z*15.6,(y+.072)*10.8,x*15.6]},
 // the rock at the water with three basins, mussels and weed on its +z side
 pools:{want:52000,err:.0015,size:3072,tint:[1,1,1],to:(x,y,z)=>[-z*9.4,(y+.062)*8.2,x*9.4]},
 // the stack on which the flyers breed, 9.6 m high, three nests on it
 slab:{want:26000,err:.0020,size:2048,tint:[1,1,1],to:(x,y,z)=>[-z*3.1,(y+.275)*3.1,x*3.1]},
 rook:{want:64000,err:.0026,size:3072,tint:[1,1,1],to:(x,y,z)=>[-z*9.8,(y+.490)*9.8,x*9.8]},
 spur:{want:20000,err:.0030,size:2048,tint:[1,1,1],to:(x,y,z)=>[-z*2.9,(y+.491)*2.9,x*2.9]},
 // the mouth of the sea cave: its vault three metres high, wide enough for whoever lives in the bay. Its smooth side looks to -z
 arch:{want:60000,err:.0012,size:3072,tint:[1,1,1],to:(x,y,z)=>[(-.4818*x-.8763*z)*9.8,(y+.231)*11.4,(.8763*x-.4818*z)*9.8]},
 /* THE SEA CAVE. The gateway the carvers have hewn: twelve metres wide with the rock round it, and a passage goes right through it, 4.0 m wide, 3.7 m high, 6.4 m long. Its back is as good a face */
 gateway:{want:76000,err:.0011,size:3072,tint:[1,1,1],to:(x,y,z)=>[-z*12.2,(y+.297)*12.2,x*12.2]},
 // a wall the waves have hollowed, dripstone hanging in it
 hollow:{want:52000,err:.0013,size:3072,tint:[1,1,1],to:(x,y,z)=>[-z*9.8,(y+.273)*10.2,x*9.8]},
 // what has come down and closes the passage: its foot runs out to +z, its steep back stands in the dark. Steeper than it was sculpted
 rockfall:{want:42000,err:.0016,size:2048,tint:[1,1,1],to:(x,y,z)=>[(-.7071*x-.7071*z)*6.4,(y+.184)*9.2,(.7071*x-.7071*z)*6.4]},
 /* THE FERN GLADE. The rock its stream falls over: a bed worn into its top runs right through it and out over a slab, and under that it is hollow, six metres deep, with a floor of flagstones one walks on (things.mjs: HOW). 14.3 m wide, the slab 5.0 to 5.7 m over its foot, its right shoulder 7.9 m. Its moss was lime and has been toned to that of the other rocks before it came in here */
 grotto:{want:72000,err:.0018,size:3072,tint:[1,1,1],to:(x,y,z)=>[-z*14.6,(y+.272)*14.6,x*14.6]},
 /* THE FLOODED STAIR (plan.mjs: TIDE). The mouth, hewn into the foot of the cape: its opening is the middle, 3.65 m wide, its two jambs of fern stand with their faces at 0, 3.67 m high, and the bed of the lintel over them is empty. It came turned in its box. It is two metres thick and no more: what stands behind it is the gateway of the cave once again */
 mouth:{want:76000,err:.0011,size:3072,tint:[1,1,1],to:(x,y,z)=>[(-.3090*x-.9511*z-.016)*12,(y+.302)*10.8,(.9511*x-.3090*z-.08)*12]},
 // its lintel, which lies in it: five metres by one and a quarter, the face with the print at 0
 lintel:{want:26000,err:.0012,size:2048,tint:[1,1,1],to:(x,y,z)=>[-z*5.1,(y+.123)*5.1,x>.12?(x-.233)*5.1:-.576+(x-.12)*3.6]},
 /* the flight: ten steps of one height, 3.47 m wide, the lowest with its edge at 0, the floor of the water at height 0; the carved cheek at his right as he climbs, rough rock at his left. They were sculpted of ten heights, hence the list */
 flight:{want:52000,err:.0011,size:3072,tint:[1,1,1],to:(x,y,z)=>[-(z+.025)*6.2,TREAD(y)*.155,(x-.475)*6.2]},
 // the stone at its head, 2.6 m
 marker:{want:24000,err:.0012,size:2048,tint:[1,1,1],to:(x,y,z)=>[-z*2.66,(y+.489)*2.66,x*2.66]},
 /* THE HEAD OF THE GREAT STAIR, in the hall of the sea cave. The side down which it goes is +z: the riser of the landing at 0, the landing 2.6 m from there, seven steps of 13.7 cm up, and 1.2 m of its top; the landing at height 0. Four metres between its walls, as the gateway has them between its pillars. On the blocks at its head a hand, at the left of whoever comes to it from above, and a print of three toes */
 stairhead:{want:52000,err:.0010,size:1536,rough:768,tint:[1,1,1],to:(x,y,z)=>[side(z,.2315,.3265,2.0,2.62),headwall(x,y),x>.17?(x-.17)*8.1:(x-.17)*6.4]},
 // the stone that shuts it, 3.7 m: on it those who come up out of the sea bring the light, and the beast bows to it
 lampstone:{want:46000,err:.0022,size:1280,rough:640,warm:true,tint:[1,1,1],to:(x,y,z)=>[-z*3.80,(y+.490)*3.80,x*3.80]},
 // the two that stand before the pillars, each on its plinth, 3.3 m: the man with the shell, the tyrant with its head to its right
 hallman:{want:32000,err:.0022,size:1024,rough:512,tint:[1,1,1],to:(x,y,z)=>[-z*3.36,(y+.490)*3.36,x*3.36]},
 hallbeast:{want:36000,err:.0022,size:1024,rough:512,tint:[1,1,1],to:(x,y,z)=>[-z*3.36,(y+.490)*3.36,x*3.36]},
 /* the lamp that hangs before it, a scalloped bowl of bronze eighty centimetres wide, its middle at 0: js/shore-lamp.js hangs it up, on chains through its three rings */
 halllamp:{want:9000,err:.0035,size:768,rough:384,tint:[1,1,1],to:(x,y,z)=>[-z*.82,y*.82,x*.82]},
 // the foot of an old tree. Its crown grows on it as leaves (js/shore-plants.js: old), 5.6 m up, and hides the cut
 oldtree:{want:22000,err:.0024,size:2048,tint:[1,1,1],to:(x,y,z)=>[x*5.8,(y+.490)*5.8,z*5.8]},
 /* THE NESTING GROUND. The great nest, heaped up of rotting fern: size 1 is the first of NESTS (plan.mjs), eight metres with the sand that is raked up against it, its ring 5.4 m wide from crest to crest. The side on which it is trodden low is its right, seen from before */
 mound:{want:66000,err:.0014,size:3072,tint:[1,1,1],to:(x,y,z)=>[-z*8.2,(y+.066)*8.2,x*8.2]},
 // an older one, pressed flat and torn open: a quarter of its ring is dragged out to +x
 torn:{want:42000,err:.0016,size:2048,tint:[1,1,1],to:(x,y,z)=>[-z*5.2,(y+.088)*4.4,x*5.2]},
 // what is left of a mother who lay down round her nest and did not get up again: a horseshoe, open to +z, her skull at the left end of it, the club of her tail at the right
 mother:{want:66000,err:.0013,size:3072,tint:[1,1,1],to:(x,y,z)=>[-z*6.8,(y+.110)*6.4,x*6.8]},
 /* an egg thief, as tall as a runner, struck flat by such a club: the sculpt stood upright, here it lies on its side and is half as thick. Its head to +z, its back to +x, a piece of the shell still in its claws */
 thief:{want:30000,err:.0013,size:2048,tint:[1,1,1],to:(x,y,z)=>[y*3.15,(.116-x)*1.75,z*3.15]},
 // one of the eggs of the great nest, open toward +z, and who is in it asleep with its chin on the edge
 hatchling:{want:18000,err:.0020,size:1536,tint:[1,1,1],to:(x,y,z)=>[-z*1.06,(y+.490)*1.06,x*1.06]},
 egg:{want:2600,err:.004,size:1024,tint:[1,1,1],to:(x,y,z)=>[x*.66,(y+.490)*.66,z*.66]},
 // THE LAIR. What is left of a crested plant eater: its head along +z, its legs and the open flank to +x
 kill:{want:52000,err:.0011,size:3072,tint:[1,1,1],to:(x,y,z)=>[x*7.4,(y+.116)*7.4,z*7.4]},
 // the dead tree, seven metres and a half to its highest splinter; the marks of the claws on its +z side
 scored:{want:34000,err:.0012,size:2048,tint:[1,1,1],to:(x,y,z)=>[-z*7.6,(y+.491)*7.6,x*7.6]},
 /* six bones in one sculpt and on one picture. parts: each a thing of its own, lying as it would lie, its foot at 0 (things.mjs: bones/femur ..). of: which of them a point of the sculpt belongs to */
 bones:{want:26000,err:.0016,size:2048,tint:[1,1,1],of:(x,y,z)=>z>.145?(y>0?'femur':'jaw'):z<-.196?(y>0?'blade':'neck'):y>(z<-.1?.03:.05)?'rib':'spine',parts:{
  femur:(x,y,z)=>[(.3225-z)*5.4,(x+.078)*5.4,(.1165-y)*5.4],blade:(x,y,z)=>[(-.348-z)*5.6,(x+.049)*5.6,(.117-y)*5.6],rib:(x,y,z)=>[(-.0245-z)*6.4,(x+.034)*6.4,(.125-y)*6.4],
  // upright: the chin to +z | its spine up, the neck along x | on its back
  jaw:(x,y,z)=>[x*4.7,(y+.184)*4.7,(z-.323)*4.7],neck:(x,y,z)=>[(-.347-z)*4.0,(y+.189)*4.0,x*4.0],spine:(x,y,z)=>[(-.016-z)*3.7,(x+.096)*3.7,(-.0825-y)*3.7]}}};
