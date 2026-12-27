// Who can be fought. A new enemy is one file of its own (see fight-foe.js for what stands in it) and one line here; fight.html offers what is listed.
//  name: over his bar and on the page   file: his module
//  place: where he is fought, if not on the frozen shrine (a module with build(ctx), like place-shrine.js)   spots: where the hero stands first, and where he comes back, [x, z, which way he looks] (or the enemy says it, stage.spots)   marks: lines across his bar, shares of his health (without it one, at the half)
export const FOES={
 bellwraith:{name:'Bellwraith',title:'The Bellwraith',file:'./fight-bellwraith.js'},
 wheel:{name:'The Broken Wheel',title:'The Broken Wheel',file:'./fight-wheel.js'},
 crow:{name:'The Scythecrow',title:'The Scythecrow',file:'./fight-crow.js'},
 door:{name:'The Last Door',title:'The Last Door',file:'./fight-door.js'},
 hand:{name:'The Bottled Hand',title:'The Bottled Hand',file:'./fight-hand.js'}};
// Made, but not to be reached from the page: no parameter and no link leads here. The test tools say window.__fight='lady' before the page loads (tools/vista/fight/lib.mjs). To let her out, move her line up into FOES.
// place: a bare floor in place of the Sunken Crypt Choir. When that stands as a place, only this file name changes: she takes every measure from its `anchors` (fight-lady.js: measure)
const COMING={
 lady:{name:'Our Lady of the Fallen Window',title:'Our Lady of the Fallen Window',file:'./fight-lady.js',place:'./fight-choir.js',marks:[1/3,2/3]}};
if(Object.hasOwn(COMING,window.__fight||''))FOES[window.__fight]=COMING[window.__fight];
const q=new URLSearchParams(location.search).get('enemy');
export const chosen=q&&Object.hasOwn(FOES,q)?q:'bellwraith';
