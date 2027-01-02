/* THE LINE OF THE SWALLOW, for the game (swallow.js) and for the hand that carves its glass (tools/vista/deep/glass.mjs): both must walk the very same one. CHANGE ANYTHING HERE AND THE GLASS HAS TO BE CARVED AGAIN (tools/vista/deep/README.md, The black glass).
   Metres of the plan, and how high. The sheet's first point is the door itself (js/wild/under.js, DOORS); the line sets out from six metres before it, along its direction */
import {way,ss} from './pipe.js';
export const LINE=[[-1650,1334,-3.5],[-1656,1352,-6.3],[-1640,1368,-10],[-1610,1372,-14.8],[-1575,1366,-19]],
 /* as the sheet has them, but for the one on the door's own floor. The first lies across the hewn stair, and the carvers cut their steps over it */RIBS=[[-1643,1332],[-1655,1343],[-1652,1357],[-1640,1368],[-1625,1371],[-1610,1372],[-1592,1370],[-1575,1366]],
 DRAIN=[-1630,1351],DEEP=-20,/* where the door's own slab ends and the glass begins, and the metres of the hewn stair */IN=6,GLASS=8.2,STAIR=[8.9,25.5];
/* here: metres of the plan => of whoever asks. door {x,z,y,dir,half}; after: the next stretch's first point beyond the joint */
export const line=({here,door,after})=>{const [a,b]=door.dir,out=t=>[door.x+a*t,door.z+b*t,door.y];
 return way({points:[out(-6),out(0),out(2.6),...LINE.map(([x,z,y])=>[...here([x,z]),y])],ribs:RIBS.map(here),after,/* as wide as the door, then seven metres */half:s=>door.half+(3.5-door.half)*ss(8.6,15,s),stairs:STAIR})};
