/* THE CITY ROAD, its first hundred and fifty metres: what lies beyond the town's West Gate, the first hint of Rainward: a salt marsh far from the sea, wet stone, the wind from the coast. No rain: that begins where the land ends. How such a file is written: js/wild/README.md. The ground, the Ark and the causeway are the town's own (js/town-beyond-west.js); here stands what grows.
   As he walks it: the town's last slabs; the tide stone and an anchor in the grass; at metre 84 on the left THE ARK, a ship on stocks in a wet field, its stern open to the road, and he can walk in between its ribs to the bow; then the first stones of the causeway lie in the mud, more and more of them, until it runs whole between its posts.
   He goes up and to the right in the picture: left of the road is up the picture, right is toward the eye, and nothing over his waist stands there beside him */
import {ARK} from '../../town-beyond-lay.js';
/* THE MARSH'S WATER (js/wild/stream.js says how a line is written; heights over the sea): [metres along, beside, how high it stands, to the left bank, to the right, deep, how steep either bank is]. Still pools, each a little lower than the turf round it, and three creeks that wind from one to the next and carry the field's water to the left, where the land falls */
const k=.14,K=.22,h=y=>56+y;
export const WATER=[
 {brook:'the creek over the road',still:true,line:[[106,23,h(-3.9),1.1,1.3,.3,k,K],[101.5,17,h(-4.5),1.5,1.9,.38,k,k],[99.5,11.5,h(-4.95),2.2,1.5,.38],[97,7.5,h(-5.2),2.0,2.6,.36],[97.5,1,h(-5.31),2.6,2.0,.32],[96.8,-4,h(-5.38),2.0,2.4,.34],[101,-8.5,h(-5.72),1.8,1.5,.38],[104.5,-13.5,h(-6.2),2.3,1.7,.42],[106,-19,h(-6.75),2.0,2.6,.42],[104,-25,h(-7.42),3,3,.45]]},
 {brook:'the creek beside the causeway',still:true,line:[[168,-17,h(-4.2),1.2,1.2,.3,k,k],[161,-12.5,h(-4.28),1.8,2.6,.38],[154,-10.5,h(-4.40),2.6,1.7,.42],[147,-13.5,h(-4.55),1.6,2.3,.42],[140,-10.2,h(-4.72),2.4,1.6,.42],[133.5,-12.5,h(-4.90),3.4,2.6,.5],[127,-11,h(-5.15),2.2,2.4,.48],[120.5,-14.5,h(-5.65),1.5,1.9,.45],[116,-21,h(-6.35),1.9,1.6,.45],[109,-26,h(-7.42),2.6,2.4,.45]]},
 {brook:'the pool under the bow',still:true,line:[[112,-27,h(-7.48),2.2,2.2,.3,k,k],[105,-26,h(-7.48),4.2,3.2,.5],[97.5,-25.5,h(-7.48),3.0,4.4,.5],[90,-27.5,h(-7.48),3.6,2.6,.45],[84,-31,h(-7.48),2.2,2.6,.3]]},
 {brook:'the creek behind the Ark',still:true,line:[[69,-15.5,h(-4.62),1.3,1.5,.3,k,k],[73.5,-17.5,h(-5.0),2.5,2.0,.4],[79,-19,h(-5.5),1.7,2.5,.4],[83.5,-23,h(-6.35),1.9,1.5,.4],[86,-28,h(-7.44),1.9,2.1,.4]]},
 {brook:'the long pool',still:true,line:[[72,7.5,h(-4.96),1.2,1.2,.15,k,k],[78,9.5,h(-4.97),2.4,1.7,.35],[84,8.8,h(-4.98),1.7,2.6,.35],[89,9.8,h(-5.0),1.2,1.4,.2]]},
 {brook:'the eye pools',still:true,line:[[121,8.5,h(-4.3),1.2,1.2,.15,k,k],[126,8,h(-4.3),2.2,1.5,.35],[131,9.5,h(-4.3),1.6,2.3,.3],[136,9,h(-4.3),1.2,1.1,.15]]},
 {brook:'the boat pool',still:true,line:[[146,8.4,h(-4.18),1.3,1.2,.15,k,k],[152,7.6,h(-4.18),2.3,2.6,.4],[158,9,h(-4.18),1.9,1.7,.3],[163,8.4,h(-4.18),1.1,1.2,.15]]},
 {brook:'pools by the gate, right',still:true,line:[[55,9,h(-4.38),1,1.1,.12,k,k],[60,8.2,h(-4.38),2.1,1.6,.3],[65,9.5,h(-4.38),1.2,1.9,.25]]},
 {brook:'the far pool',still:true,line:[[126,-22,h(-5.95),1.2,1.2,.15,k,k],[131,-24.5,h(-5.95),2.6,1.8,.35],[137,-24,h(-5.95),1.5,2.4,.3]]},
 {brook:'the farther pool',still:true,line:[[149,-21,h(-4.85),1.3,1.2,.15,k,k],[154,-22.5,h(-4.85),2.2,2.6,.35],[160,-22,h(-4.85),1.5,1.5,.2]]}];
export default{id:'city-road',way:'west',long:190,floors:ARK.floors,banks:WATER,fords:[[92.5,101.5]],
 ground:[{kind:'marsh',band:[40,196,-46,40]}],
 grass:[{band:[36,186,-40,36],thick:.35,high:.26,dry:.55,flowers:.02,soft:5},{band:[44,186,-9,-4.6],thick:.5,high:.34,dry:.6,flowers:.03,soft:1.5},{band:[44,186,4.6,10],thick:.5,high:.30,dry:.6,flowers:.03,soft:1.5},{band:[36,186,-3.2,3.2],thick:0,high:.1,soft:.9},{band:[74,92,-26,-4],thick:.12,high:.2,dry:.6,soft:2}],
 things:[]};
