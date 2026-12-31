// tools/vista/roam/bots.mjs with the real flyers in place of the trial's: the same script and the same bots, only the table is that of js/roam-flyer.js.   node bots.mjs [seed]
import {registerHooks} from 'node:module';
registerHooks({load(url,ctx,next){const r=next(url,ctx);if(!/\/js\/roam-trial\.js$/.test(url))return r;const s=String(r.source),n=s.replace(/export const FLYER=/,"import {FLYER as REAL} from './roam-flyer.js';export {REAL as FLYER};const FLYER=");if(n===s)throw Error('roam-trial.js no longer has FLYER');return{...r,source:n}}});
await import('../../roam/bots.mjs');
