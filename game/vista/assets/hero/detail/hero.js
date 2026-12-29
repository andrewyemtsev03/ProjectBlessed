// js/hero.js as it is, only that the broken halo and its two lights stay away: with halo:false neither the ring nor "arc" is made. For the preview; when js/hero.js leaves them out by itself, this file does nothing any more. The joint "halo" stays in the skeleton.
import {Hero as Was} from '../../../js/hero.js';
export * from '../../../js/hero.js';
export class Hero extends Was{static make(as,place,o={}){return super.make(as,place,{...o,halo:false})}}
export {Hero as Subject};
