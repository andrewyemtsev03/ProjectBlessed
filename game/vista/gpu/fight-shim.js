// js/fight-fx.js asks js/pipeline.js for a full screen pass and for the lamps of the WebGL version. On the WebGPU page (gpu-fight.html) it gets these instead: they keep the numbers and draw nothing.
export {frame} from './frame.js';
export const lights={};
export class Pass{constructor(src,u){this.src=src;this.u=u}to(){}}
