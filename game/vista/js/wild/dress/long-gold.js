/* THE HARVEST ROAD, its first hundred and fifty metres: what lies beyond the town's East Gate, the first hint of the Long Gold. How such a file is written: js/wild/README.md. The chalk of the road, the floor of the fields, the threshing floor itself and the mill are the town's own (js/town-beyond.js); here stands what grows, and what comes out of the kit.
   As he walks it: the town's fence and its last sheaves; at metre 62 the road runs over THE SUN FLOOR, round and white, the sheaves laid on it like rays and the shade of the mill's sails going round on it: whoever leaves by the East Gate helps to tread the corn; then a row of poplars with the mill's stubble and its stooks behind it, and on the left the same field half ploughed, the plough still in its furrow; at 120 the corn nobody has cut yet.
   He goes away from the eye's upper side: right of the road is up the picture, left is toward the eye, and nothing over his waist stands there */
import {FLOOR} from '../../town-beyond-lay.js';
const [X,Z]=FLOOR.at,RAD=Math.PI/180,/* round the floor: b bearing (0 north, 90 east), r metres from its middle */F=(kind,b,r,turn=0,h={})=>[kind,'at',X+Math.sin(b*RAD)*r,Z-Math.cos(b*RAD)*r,{level:FLOOR.y+.03,face:180-b+turn,...h}],
 /* THE SHEAVES LAID OUT, ears inward, in two rings that lie over one another like tiles. from and to: bearings */laid=(r,from,to,step,s)=>{const o=[];for(let b=from,i=0;b<to;b+=step/r/RAD,i++)o.push(F('sheaf_lying',b+1.3*Math.sin(i*2.7),r+.13*Math.sin(i*1.9),90+7*Math.sin(i*3.3),{s:s*(1+.07*Math.sin(i*5.1)),level:FLOOR.y+.03+(i%3)*.02}));return o},
 /* a stook: six sheaves set up against each other, as the reapers leave them */stook=(m,o,t=0)=>[[-.34,-.24],[0,-.27],[.34,-.25],[-.33,.24],[.02,.28],[.35,.23]].map(([a,b],i)=>['sheaf',m+a*Math.cos(t)-b*Math.sin(t),o+a*Math.sin(t)+b*Math.cos(t),{s:.98+.09*Math.sin(i*2.1+m),turn:i*61+m*17}]),
 tuft=(k,m,o,s=1)=>[k,m,o,{s,turn:(m*41+o*29)%360}],
 /* dry tussocks and seed heads along a verge: a letter each, a stride apart */verge=(m,o,plan)=>[...plan].flatMap((c,i)=>c==='.'?[]:[tuft({d:'meadow_grass_d',a:'meadow_grass',b:'meadow_grass_b',c:'meadow_grass_c',k:'herb_knapweed',y:'herb_yarrow'}[c],m+i*.86+.2*Math.sin(i*3.1),o+.42*Math.sin(i*2.3+m),[1,.8,1.15,.9][i%4])]);
export default{id:'long-gold',way:'east',long:190,
  floors:[{at:FLOOR.at,r:FLOOR.r,y:FLOOR.y,from:-2,to:-1}],
 ground:[{kind:'wheat',band:[30,196,-46,46]}],
 grass:[{band:[30,186,-40,40],thick:.5,high:.34,dry:1,flowers:.05,soft:5},
  /* the verges, waist high in places */{band:[46,84,-13,-4.6],thick:.9,high:.62,dry:.95,flowers:.16,soft:1.6},{band:[84,186,-4.6,-2.9],thick:.9,high:.5,dry:.95,flowers:.18,soft:.8},{band:[86,186,2.9,4.7],thick:.9,high:.45,dry:.95,flowers:.2,soft:.8},
  /* the floor and what is trodden round it */{spot:[62,1.4,11],thick:0,high:.1,soft:1.2},{band:[69,80,3,12],thick:.12,high:.14,dry:1,soft:1.5},
  /* stubble: short, stiff, in the rows the ground shows */{band:[88,122,4.9,34],thick:.8,high:.20,dry:1,soft:.6},{band:[84,186,-34,-11.2],thick:.8,high:.20,dry:1,soft:.6},
  /* turned earth */{band:[86,186,-11,-4.9],thick:0,high:.1,dry:1,soft:.5},
  /* the standing corn, its cut edge as straight as the last reaper left it */{band:[122,186,5.2,36],thick:1,high:.8,dry:1,flowers:.03,soft:.5},{band:[30,186,-2.5,2.5],thick:0,high:.1,soft:.9}],
 things:[
  /* ---- the Sun Floor ---- its upper half still lies as it was put down this morning; on the lower one the stone has been */
  ...laid(7.35,128,274,.60,1.04),...laid(6.25,133,266,.60,1),...laid(5.15,140,258,.60,.94),...laid(4.1,150,246,.58,.86),
  /* between the two, and where the road goes over it, they have burst */...[[121,7.0,1],[116,5.9,.95],[124,4.6,.9],[282,6.9,1],[276,5.6,.95],[290,5.2,.85]].map(([b,r,s],i)=>F('sheaf_burst',b,r,i*47,{s})),...[[108,6.6,0],[100,5.0,30],[84,6.6,10],[62,7.2,60],[18,5.9,0],[2,6.5,25],[332,5.4,80],[352,4.2,40],[300,3.4,15],[112,3.2,70]].map(([b,r,t],i)=>F(i%2?'straw_a':'straw_c',b,r,90+t,{s:.9})),
  /* what waits beside it */...[[208,10.1,20,0],[211.5,10.3,-30,0],[215,10.2,70,0],[210,10.2,10,.33],[213.4,10.3,55,.33],[211.6,10.2,35,.62]].map(([b,r,t,y])=>F('sheaf_lying',b,r,t,{level:undefined,y})),...[[176,10.0],[180,10.3],[184,9.9],[230,10.2],[234,10.5],[238,10.1],[252,10.4],[256,10.0]].map(([b,r],i)=>F('sheaf',b,r,i*50,{level:undefined,s:1+.08*(i%3)})),F('straw_c',292,10.6,40,{level:undefined}),F('straw_a',113,10.4,0,{level:undefined}),
  /* chaff and straw run out round the heaps: none of them ends in a line */...[[331,7.9,0],[338,5.6,40],[345,6.6,110],[326,6.4,75]].map(([b,r,t],i)=>F(i%2?'straw_a':'straw_c',b,r,t,{s:.8})),...[[341,10.7,20],[350,10.9,95],[346,8.3,50],[354,8.9,150],[1,10.1,10],[358,11.8,70],[352,11.9,30]].map(([b,r,t],i)=>F(i%2?'straw_a':'straw_c',b,r,t,{level:undefined,s:.95})),
  /* ---- before it, beside the road ---- */
  ...verge(36,-4.1,'k.y..kk.y'),
  ['rock',41.6,-4.9,{s:.34,turn:20}],['rock',42.5,-5.5,{s:.22,turn:150}],['old_slab_c',48.4,-5.2,{turn:40}],
  /* ---- 84 on: the row of poplars, and behind it the stubble ---- */
  ...[[87,6.2,1],[96.4,6.4,1.08],[105.6,6.1,.94],[114.8,6.3,1.04]].map(([m,o,s],i)=>['poplar',m,o,{s,turn:i*77}]),
  ...[[91.6,8.6],[100.8,8.9],[110.2,8.5],[118.8,8.8],[89,13.6],[98.2,13.9],[107.4,13.5],[116.6,13.8],[94,18.8],[103.4,19],[112.6,18.6]].flatMap(([m,o],i)=>stook(m,o,.3*Math.sin(i*2))),['sheaf_lying',104.8,9.6,{turn:50}],['sheaf_lying',105.6,10.3,{turn:110}],['straw_a',101.5,6.9,{turn:20}],['straw_c',108.8,11.1,{turn:5}],['straw_a',95.2,11.3,{turn:160}],['cart',119.6,11.9,{turn:14}],['sheaf',117.1,11.6,{turn:0}],['sheaf',116.9,12.3,{turn:90}],
  ...verge(88,4.1,'..k.y....kk....y..k...y.k....ky'),...verge(124,4.2,'.k..y...kk..y....k.y...k'),
  /* ---- on the left the same field: stubble, and what is turned already ---- */
  ['plough',118.6,-7.3,{turn:184}],['wattle',83.6,-6.2,{turn:84}],['wattle',83.2,-9.5,{turn:96}],['wattle_fallen',84.4,-12.7,{turn:70}],['stakes_a',84.0,-4.4,{turn:10}],
  ...verge(90,-4.0,'.y..k....y.k...k..y....k'),...[[96,-14],[106,-13.6],[116,-14.2],[126,-13.8],[136,-14]].flatMap(([m,o])=>stook(m,o)),
  ['rock',88.3,-4.3,{s:.3,turn:80}],['rock',101.2,-4.2,{s:.24,turn:10}],['rock',101.9,-4.6,{s:.17,turn:110}],['rock',131.5,-4.3,{s:.33,turn:200}],
  /* ---- two oaks of the home fields, the last ones ---- */['oak',78.6,20.5,{s:.95}],F('oak',232,15.5,0,{s:.82,level:undefined})],
};
