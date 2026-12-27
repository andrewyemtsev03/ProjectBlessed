// Who can be fought. A new enemy is one file of its own (see fight-foe.js for what stands in it) and one line here; fight.html offers what is listed.
//  name: over his bar and on the page   file: his module
//  place: where he is fought, if not on the frozen shrine (a module with build(ctx), like place-shrine.js)   spots: where the hero stands first, and where he comes back, [x, z, which way he looks]   marks: lines across his bar, shares of his health (without it one, at the half)
export const FOES={
 bellwraith:{name:'Bellwraith',title:'The Bellwraith',file:'./fight-bellwraith.js'},
 wheel:{name:'The Broken Wheel',title:'The Broken Wheel',file:'./fight-wheel.js'},
 crow:{name:'The Scythecrow',title:'The Scythecrow',file:'./fight-crow.js'},
 door:{name:'The Last Door',title:'The Last Door',file:'./fight-door.js'},
 hand:{name:'The Bottled Hand',title:'The Bottled Hand',file:'./fight-hand.js'}};
/* Not finished, so not on the list and not to be reached from the page (fight-lady.js, fight-choir.js). Her line, for when she is:
   the arena: a bare stand-in, until the Sunken Crypt Choir is built. Then only this one file name changes
 lady:{name:'Our Lady of the Fallen Window',title:'Our Lady of the Fallen Window',file:'./fight-lady.js',place:'./fight-choir.js',spots:{first:[0,9.4,Math.PI],again:[0,9.4,Math.PI]},marks:[1/3,2/3]} */
const q=new URLSearchParams(location.search).get('enemy');
export const chosen=q&&Object.hasOwn(FOES,q)?q:'bellwraith';
