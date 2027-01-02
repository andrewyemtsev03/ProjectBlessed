// THE LAST POST, until the landing in the Kettle Hills is there for the Drowned watchmen: the Ford crabs' floor (place-sundial-ford.js) with the slabs of an old landing across it, under a hand of water, and a strip of silt between its slabs, in which they lie. Only for ?enemy=watchmen (fight-foes.js). Who lives there stands in roam-places.js (watchmen)
import {build as landing} from './place-sundial-hermit.js';
/* x, z, turned, which of three, how large: two rows of slabs across the way, and what is left of a third */
const POST={tide:.93,slabs:[[-4.9,-1.7,.04,0,2.1],[-1.6,-1.55,-.03,1,2.3],[1.8,-1.7,.02,0,2.15],[5.1,-1.6,-.04,2,2.35],[-6.6,-7.9,-.05,2,2.3],[-3.3,-7.8,.03,0,2.1],[.1,-7.95,-.02,1,2.3],[3.4,-7.8,.05,0,2.1],[6.7,-7.9,.04,1,2.2],[-1.4,-10.9,.16,1,2.2],[2.6,-11.2,-.1,2,2.1],[8.9,-10.8,.3,2,2.1],[-8.6,-4.4,.4,1,2.0]],spots:[0,5.0,Math.PI],home:[0,-5,0]};
export const build=o=>landing(o,POST);
