/* THE CARAVAN ROAD, its first hundred and fifty metres: what lies beyond the town's South Gate, the first hint of the Hourless Sand: red earth, potters, dyers. No desert: that begins behind the red cliffs. How such a file is written: js/wild/README.md. The ground, the basins, the cloths and everything of clay are the town's own (js/town-beyond-south.js); here stands what grows.
   As he walks it: the potters' kiln and their jars on the right, a bank of broken ones beside the road; three thin runs of dye cross it at metre 92, and on the right they come out of THE DYERS' EYE: rings of basins let into the earth, pale without and deep within, and in the middle the black well into which all of them drain; cloths are laid out on the red ground round it like lashes. Then more cloth, clay pits on the left, and at metre 138 the wheel where every caravan ties a strip of its colour.
   He goes up and to the left in the picture: right of the road is up the picture, left is toward the eye, and nothing over his waist stands there beside him */
import {DYE,PITS} from '../../town-beyond-lay.js';
export default{id:'caravan-road',way:'south',long:190,floors:[...DYE.floors,...PITS.floors],
 level:[{at:DYE.at,r:9.3,y:DYE.y[2]-.14,soft:5.2},{at:DYE.at,r:5.9,y:DYE.y[0]-.95,soft:2.6},...PITS.levels],
 ground:[{kind:'canyon',band:[40,196,-46,46]}],
 grass:[{band:[34,186,-40,44],thick:.10,high:.24,dry:1,flowers:.01,soft:5},{band:[40,186,-10,-4.6],thick:.28,high:.30,dry:1,flowers:.02,soft:1.5},{band:[40,186,-3.4,3.4],thick:0,high:.1,soft:.9},{spot:[DYE.m,DYE.off,15.5],thick:0,high:.1,soft:2},{band:[104,136,3,20],thick:0,high:.1,soft:1.5},{band:[97,136,-19,-3],thick:0,high:.1,soft:1.5},{band:[48,74,4,15],thick:0,high:.1,soft:1.5}],
 things:[]};
