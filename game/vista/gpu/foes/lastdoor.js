// The Last Door on this renderer: his body, moves and data are js/lastdoor.js as it is. New is only that his second lamp throws shadows as well. It hangs before the seam while he is shut and rides on the burning end of the beam:
// whatever stands about throws a long shadow away from it, and the shadows run round as the beam sweeps.
export * from '../../js/lastdoor.js';import {createLastDoor as make} from '../../js/lastdoor.js';
export async function createLastDoor(ctx){const d=await make(ctx);Object.assign(d.lamps[1],{shadow:true,near:.04,skip:[]});return d}
