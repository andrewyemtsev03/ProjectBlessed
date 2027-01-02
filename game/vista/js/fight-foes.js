// Who can be fought. A new enemy is one file of its own (see fight-foe.js for what stands in it) and one line here; fight.html offers what is listed.
//  name: over his bar and on the page   file: his module
//  place: where he is fought, if not on the frozen shrine (a module with build(ctx), like place-shrine.js)   spots: where the hero stands first, and where he comes back, [x, z, which way he looks] (or the enemy says it, stage.spots)   marks: lines across his bar, shares of his health (without it one, at the half)
//  gpu: where he is fought on the WebGPU page alone; gpu-fight.html puts it in the place of `place`. The old renderer cannot draw such a place and keeps him at the shrine
import {here} from './roam-places.js';
export const FOES={
 bellwraith:{name:'Bellwraith',title:'The Bellwraith',file:'./fight-bellwraith.js',gpu:'./place-ringers.js'},
 wheel:{name:'The Broken Wheel',title:'The Broken Wheel',file:'./fight-wheel.js'},
 // a pack of small ones, each struck and killed by himself (fight-pack.js: targets). Only the WebGPU page has their court
 pack:{name:'The Broken Wheels',title:'The Broken Wheels',file:'./fight-pack.js',gpu:'./place-court.js'},
 // many weak ones: every hit kills and throws them (hit-force.js). At the shrine, on the WebGPU page alone
 dead:{name:'The Frozen Dead',title:'The Frozen Dead',file:'./fight-dead.js',marks:[]},
 crow:{name:'The Scythecrow',title:'The Scythecrow',file:'./fight-crow.js',gpu:'./place-field.js'},
 serpent:{name:'The Two-Headed Serpent',title:'The Two-Headed Serpent',file:'./fight-serpent.js',gpu:'./place-field.js'},
 door:{name:'The Last Door',title:'The Last Door',file:'./fight-door.js',gpu:'./place-glassworks.js',marks:[.66,.33]},
 hand:{name:'The Bottled Hand',title:'The Bottled Hand',file:'./fight-hand.js',gpu:'./place-ossuary.js'},
 // on its sundial in the desert, on the WebGPU page alone. aside: not in the row of names, only the address leads to it (?enemy=scorpion)
 scorpion:{name:'The Sting-Tailed Beast',title:'The Sting-Tailed Beast',file:'./fight-scorpion.js',gpu:'./place-sundial.js',marks:[.6,.25],aside:true},
 // a pack of wild hogs that charge in straight lines: a place to roam with nothing else in it (roam-places.js: hogs), on the WebGPU page alone
 hogs:{name:'The Tusk Hogs',title:'The Tusk Hogs',file:'./roam.js',gpu:'./place-sundial.js',marks:[]},
 // three of them, slower and weaker: the first fight on the road from the town
 barnhogs:{name:'The Barn Hogs',title:'The Barn Hogs',file:'./roam.js',gpu:'./place-sundial.js',marks:[]},
 // masked men, two by two with one rope between them (roam-hauler.js)
 haulers:{name:'The Haulers',title:'The Haulers',file:'./roam.js',gpu:'./place-sundial.js',marks:[]},
 // sling and hook (roam-ropeman.js), and both kinds together as they stand on the Carved Road
 ropemen:{name:'The Rope Men',title:'The Rope Men',file:'./roam.js',gpu:'./place-sundial.js',marks:[]},
 watch:{name:'The Watch',title:'The Watch',file:'./roam.js',gpu:'./place-sundial.js',marks:[]},
 // three lean apes and two trunks (roam-ape.js): one drops out of a tree, one throws, the others come in two at a time
 apes:{name:'The Bough Apes',title:'The Bough Apes',file:'./roam.js',gpu:'./place-sundial-apes.js',marks:[]},
 // three or four flat crabs in the sand of a ford (roam-fordcrab.js): only their eyes stand out, until he walks over one
 fordcrabs:{name:'The Ford Crabs',title:'The Ford Crabs',file:'./roam.js',gpu:'./place-sundial-ford.js',marks:[]},
 // seven round blue crabs along a tide line (roam-palmthief.js): they run sideways, and a push throws them on their backs
 palmthieves:{name:'The Palm Thieves',title:'The Palm Thieves',file:'./roam.js',gpu:'./place-sundial-strand.js',marks:[]},
 // three masked men behind giant clam shells (roam-shelldiver.js), who come up out of the water
 shelldivers:{name:'The Shell Divers',title:'The Shell Divers',file:'./roam.js',gpu:'./place-sundial-cove.js',marks:[]},
 // five drowned men of a city's night watch in one row across the way (roam-watchman.js), who lie under a hand of water until he comes
 watchmen:{name:'The Drowned Watchmen',title:'The Drowned Watchmen',file:'./roam.js',gpu:'./place-sundial-landing.js',marks:[]},
 // the first great fight of the mainland: a silver ape with a mason's block on a rope (roam-quarryking.js), on a court of slabs between two guardians
 quarryking:{name:'The Quarry King',title:'The Quarry King',file:'./roam.js',gpu:'./place-sundial-king.js',marks:[.65,.3]},
 // the great fight of the Watch: he stands on a stone sledge that eight Haulers draw (roam-foreman.js), on a floor of stone chips before a cut rock
 foreman:{name:'The Foreman',title:'The Foreman',file:'./roam.js',gpu:'./place-sundial-foreman.js',marks:[.45]},
 // he who stands alone at the longest of all steps (roam-mason.js), and makes guardians with every blow that misses
 mason:{name:'The Mason',title:'The Mason',file:'./roam.js',gpu:'./place-sundial-mason.js',marks:[.40]},
 // a thin man in a coat of living fronds (roam-hunter.js), in a glade with five ferns, of which one is him
 nighthunter:{name:'The Night Hunter',title:'The Night Hunter',file:'./roam.js',gpu:'./place-sundial-glade.js',marks:[.50]},
 // five dragonflies as long as a man over still water (roam-glasswing.js): they hang, jump and dart, two at once at right angles
 glasswings:{name:'The Glass Wings',title:'The Glass Wings',file:'./roam.js',gpu:'./place-sundial-reeds.js',marks:[]},
 // four otters that swim as one long body until they see him (roam-otter.js): one shoots out of the river, one comes round behind
 otters:{name:'The River Otters',title:'The River Otters',file:'./roam.js',gpu:'./place-sundial-river.js',marks:[]},
 // she who stands among the reeds and is one of them (roam-mantis.js), until somebody is five metres away
 mantis:{name:'The Green Mantis',title:'The Green Mantis',file:'./roam.js',gpu:'./place-sundial-reeds.js',marks:[.50]},
 // a ground sloth under fourteen cushions of moss, asleep in a ring of grey stones (roam-sloth.js): what it loses in health falls off its back
 sloth:{name:'The Moss Sloth',title:'The Moss Sloth',file:'./roam.js',gpu:'./place-sundial-ring.js',marks:[.40]},
 // eight metres of millipede that draw a ring round him (roam-plated.js)
 plated:{name:'The Plated One',title:'The Plated One',file:'./roam.js',gpu:'./place-sundial-kettle.js',marks:[.667,.333]},
 // a big cat on a warm stone (roam-suncat.js): it is where he is not looking
 // a pride of light ones (roam-suncats.js): all of them run at him at once
 suncats:{name:'The Sun Cats',title:'The Sun Cats',file:'./roam.js',gpu:'./place-sundial-lair.js',marks:[]},
 suncat:{name:'The Sun Cat',title:'The Sun Cat',file:'./roam.js',gpu:'./place-sundial-lair.js',marks:[.50]},
 // the great fight of the Drowned Steps: a hermit crab in the missing head of a guardian (roam-hermit.js), on a landing of slabs and sand where the tide comes and goes
 hermit:{name:'The Hermit',title:'The Hermit',file:'./roam.js',gpu:'./place-sundial-hermit.js',marks:[.60,.25]},
 // no enemy: a place to walk about in (place-shore.js), on the WebGPU page alone. ?place=shore leads there as well (gpu-fight.html)
 shore:{name:'The Lost Shore',title:'The Lost Shore',file:'./fight-shore.js',gpu:'./place-shore.js',marks:[],aside:true},
 // the same for the landing where the Hermit will sleep and the Black Breath begins (place-steps.js): ?place=steps
 steps:{name:'The Drowned Steps',title:'The Drowned Steps',file:'./fight-shore.js',gpu:'./place-steps.js',marks:[],aside:true},
 // the same for the square of the hero's home town (place-town.js): ?place=town
 town:{name:'The Town',title:'The Town',file:'./fight-shore.js',gpu:'./place-town.js',marks:[],aside:true},
 // she is fought in the Sunken Crypt Choir. gpu-fight.html puts place-choir.js in the place of fight-choir.js (its import map); the old renderer cannot draw the crypt, so she is not offered there (below)
 lady:{name:'Our Lady of the Fallen Window',title:'Our Lady of the Fallen Window',file:'./fight-lady.js',place:'./fight-choir.js',marks:[1/3,2/3]}};
/* only the WebGPU page can draw her */if(typeof location!=='undefined'&&!/gpu/.test(location.pathname)){delete FOES.serpent;delete FOES.dead;delete FOES.scorpion;delete FOES.hogs;delete FOES.barnhogs;delete FOES.haulers;delete FOES.ropemen;delete FOES.apes;delete FOES.fordcrabs;delete FOES.palmthieves;delete FOES.shelldivers;delete FOES.watchmen;delete FOES.watch;delete FOES.quarryking;delete FOES.foreman;delete FOES.hermit;delete FOES.mason;delete FOES.nighthunter;delete FOES.glasswings;delete FOES.otters;delete FOES.mantis;delete FOES.sloth;delete FOES.suncat;delete FOES.suncats;delete FOES.plated;delete FOES.shore;delete FOES.town}
// a page without her crypt has only a bare floor to practise on: no link and no address leads to her there. The test tools ask for it by name (tools/vista/fight/lib.mjs)
if(!import.meta.resolve('./fight-choir.js').endsWith('/place-choir.js')&&window.__fight!=='lady')delete FOES.lady;
/* nor can the old page draw the Drowned Steps */if(typeof location!=='undefined'&&!/gpu/.test(location.pathname))delete FOES.steps;
/* the shrine he left, kept on the WebGPU page beside his gallery; every other page has him there anyway */if(typeof location!=='undefined'&&/gpu-fight/.test(location.pathname))FOES.bellshrine={...FOES.bellwraith,name:'Bellwraith (shrine)',gpu:undefined};
/* a place to roam instead of a fight: ?roam=<name> (roam-places.js) */if(here&&!here.foe)FOES.roam={name:here.name,title:here.name,file:'./roam.js',gpu:here.gpu,marks:[],aside:true};
const q=here&&!here.foe?'roam':new URLSearchParams(location.search).get('enemy');
export const chosen=q&&Object.hasOwn(FOES,q)?q:'bellwraith';
