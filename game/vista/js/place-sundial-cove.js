// THE SHELL DIVERS' WATER, until Raftmakers' Cove is there for them: the Ford crabs' floor (place-sundial-ford.js), and beyond its shallows a basin that goes down to a man's waist, out of which they rise. Only for ?enemy=shelldivers (fight-foes.js). The waterline is written out in roam-places.js (shelldivers: water)
import {build as landing} from './place-sundial-hermit.js';
/* x, z, turned, which of three, how large */
const COVE={tide:.62,deep:.72,slabs:[[-5.6,1.4,.14,1,2.1],[6.4,3.2,-.2,2,2.2]],spots:[0,4.6,Math.PI],home:[0,-8,0]};
export const build=o=>landing(o,COVE);
