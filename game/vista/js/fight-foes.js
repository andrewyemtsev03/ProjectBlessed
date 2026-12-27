// Who can be fought. A new enemy is one file of its own (see fight-foe.js for what stands in it) and one line here; fight.html offers what is listed.
//  name: over his bar and on the page   file: his module   warn: the words under the name while the place is loading
export const FOES={
 bellwraith:{name:'Bellwraith',title:'The Bellwraith',file:'./fight-bellwraith.js'},
 wheel:{name:'The Broken Wheel',title:'The Broken Wheel',file:'./fight-wheel.js'},
 crow:{name:'The Scythecrow',title:'The Scythecrow',file:'./fight-crow.js'},
 door:{name:'The Last Door',title:'The Last Door',file:'./fight-door.js'},
 hand:{name:'The Bottled Hand',title:'The Bottled Hand',file:'./fight-hand.js'}};
const q=new URLSearchParams(location.search).get('enemy');
export const chosen=q&&Object.hasOwn(FOES,q)?q:'bellwraith';
