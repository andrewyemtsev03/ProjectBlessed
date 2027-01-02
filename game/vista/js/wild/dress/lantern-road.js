/* THE LANTERN ROAD, its first hundred and fifty metres: what lies beyond the town's North Gate, the first hint of the High White: cold rock, sere turf, the first firs. No snow: that begins far up the mountain. How such a file is written: js/wild/README.md. The ground, the stack, the lamps and everything of wood are the town's own (js/town-beyond-north.js); here stands what grows, and what comes out of the kit.
   As he walks it: the town's last kerbs; long trunks waiting for the saw on the left, the chopping place on the right; at metre 80 THE WOOD RING on the left, a stack of firewood as large as a house with the first of the Lantern Road's lamps in its middle: whoever goes up takes a log for the lamps, and what has been taken in all these years is a lane that winds through the stack to the light; then the road climbs over logs laid across it for the sledges, between rock on the left and firs, and the next lamps stand over one another.
   He goes down and to the right in the picture: left of the road is up the picture, right is toward the eye, and nothing over his waist stands there beside him */
import {RING} from '../../town-beyond-lay.js';
export default{id:'lantern-road',way:'north',long:190,
  level:[{at:RING.at,r:RING.r+1.6,y:RING.y,soft:7}],
 ground:[{kind:'rock',band:[84,196,-46,-8]}],
 grass:[{band:[30,186,-40,40],thick:.34,high:.20,dry:.9,flowers:.02,soft:5},{band:[40,186,-7,-4.4],thick:.7,high:.30,dry:.9,flowers:.05,soft:1.2},{band:[40,186,4.4,9],thick:.7,high:.30,dry:.9,flowers:.05,soft:1.2},{band:[92,186,-40,-9],thick:.16,high:.18,dry:.9,soft:3},
  {band:[30,186,-3.1,3.1],thick:0,high:.1,soft:.9},{spot:[RING.m,RING.off,10.2],thick:0,high:.1,soft:1.4},{spot:[58.5,7.2,4.2],thick:0,high:.1,soft:1},{spot:[56,-8.4,4.6],thick:.05,high:.1,soft:1}],
 things:[
  /* ---- the chopping place ---- */['chop_block',58.6,6.6,{turn:20}],['axe_iron',58.6,6.6,{turn:60}],['wood_chips',59.4,7.3,{turn:0}],['wood_chips',57.9,7.6,{turn:130,s:1.1}],['fire_wood',60.9,8.2,{turn:25}],['fire_wood',56.3,8.0,{turn:-50}],
  /* its rock and its trees: js/town-beyond-north.js, for the country's own are mossy and green */],
};
