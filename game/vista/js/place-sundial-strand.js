// THE PALM THIEVES' STRETCH OF SAND, until The Strand is there for them: the Ford crabs' floor (place-sundial-ford.js) seen from its dry side: a tide line, and behind it open flat sand with three sunken slabs, on which their feet tap. Only for ?enemy=palmthieves (fight-foes.js). The waterline is written out in roam-places.js (palmthieves: water)
import {build as landing} from './place-sundial-hermit.js';
/* x, z, turned, which of three, how large */
const STRAND={tide:.62,slabs:[[-4.6,4.6,.20,1,2.1],[5.2,2.4,-.16,0,2.0],[9.4,7.6,.35,2,2.2],[-10.2,-1.2,.1,0,2.0]],spots:[0,8.6,Math.PI],home:[0,-2,0]};
export const build=o=>landing(o,STRAND);
