/* THE CITY ROAD, its first hundred and fifty metres: what lies beyond the town's West Gate, the first hint of Rainward: a salt marsh far from the sea, wet stone, the wind from the coast. No rain: that begins where the land ends. How such a file is written: js/wild/README.md. The ground, the Ark and the causeway are the town's own (js/town-beyond-west.js); here stands what grows.
   As he walks it: the town's last slabs; the tide stone and an anchor in the grass; at metre 84 on the left THE ARK, a ship on stocks in a wet field, its stern open to the road, and he can walk in between its ribs to the bow; then the first stones of the causeway lie in the mud, more and more of them, until it runs whole between its posts.
   He goes up and to the right in the picture: left of the road is up the picture, right is toward the eye, and nothing over his waist stands there beside him */
import {ARK} from '../../town-beyond-lay.js';
export default{id:'city-road',way:'west',long:190,floors:ARK.floors,
 ground:[{kind:'marsh',band:[40,196,-46,40]}],
 grass:[{band:[36,186,-40,36],thick:.35,high:.26,dry:.55,flowers:.02,soft:5},{band:[44,186,-9,-4.6],thick:.7,high:.42,dry:.6,flowers:.03,soft:1.5},{band:[44,186,4.6,10],thick:.7,high:.36,dry:.6,flowers:.03,soft:1.5},{band:[36,186,-3.2,3.2],thick:0,high:.1,soft:.9},{band:[74,92,-26,-4],thick:.12,high:.2,dry:.6,soft:2}],
 things:[]};
