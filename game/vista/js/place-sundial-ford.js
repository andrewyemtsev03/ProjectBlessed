// THE FORD CRABS' SHALLOWS, until the green region's own fords are there for them: the sand of the Hermit's floor (place-sundial-hermit.js) without his steps and his mouth, the sea half in, so that a bright hand of water lies over its far side. Only for ?enemy=fordcrabs (fight-foes.js). The waterline is written out in roam-places.js (fordcrabs: water)
import {build as landing} from './place-sundial-hermit.js';
/* x, z, turned, which of three, how large: a few sunken slabs of an old crossing, and no more */
const FORD={tide:.62,slabs:[[-5.6,1.4,.14,1,2.1],[-7.9,-3.4,-.22,0,2.0],[7.4,-1.0,.3,2,2.2],[9.2,-9.8,.1,0,2.0]],spots:[0,2.6,Math.PI],home:[0,-7,0]};
export const build=o=>landing(o,FORD);
