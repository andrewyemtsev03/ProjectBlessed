/* WHAT THE OPEN COUNTRY IS DRESSED WITH: the models, all of them out of other places of the game. No three in here: the worker, the page and the bake read it.
   file: under assets/. size: [half width, how high], metres, as the sculpt stands (the worker puts it down by these). tint: times its own colour. moss: how much of it grows over its upper sides, 0 to 1. grey: how much of its own colour is taken out. base: what of the sculpt is to lie at nought (some were cut out of a larger piece). cut: nothing of it above this height. shade false: too low to throw a shadow worth drawing.
   solid: what stops him: a radius in metres, or [half x, half z]; left out: nothing
   After a change of file, base or cut, and after a new model: node tools/vista/world/kit.mjs (the shorter lists of triangles for the distance, their shadows, their light copies) */
export const KIT={
 old:{file:'shore/oldtree',tint:[1.02,.95,.80],moss:.95,grey:.4,wrap:.92,solid:1.15},
 stem:{file:'shore/trunk',tint:[.80,.74,.66],moss:.35,grey:.2,cut:1.84,solid:.45},
 scored:{file:'shore/scored',tint:[.74,.72,.68],moss:.4,grey:.45,solid:1.35},
 giant:{file:'shore/giant',tint:[.70,.66,.58],moss:.8,grey:.35,solid:[1.15,6.4]},
 rock:{file:'shore/rock',tint:[.84,.81,.73],moss:.5,grey:.62,solid:1.0},
 rockfall:{file:'shore/rockfall',tint:[.78,.75,.68],moss:.55,grey:.62,solid:2.5},
 slab:{file:'shore/slab',tint:[.66,.64,.58],moss:.55,grey:.62,solid:[1.4,.8]},
 spur:{file:'shore/spur',tint:[.56,.55,.51],moss:.55,grey:.62,solid:1.05},
 kerb_a:{file:'sundial/ruins/kerb_a',tint:[.70,.72,.68],moss:.5,grey:.8,shade:false},
 kerb_b:{file:'sundial/ruins/kerb_b',tint:[.70,.72,.68],moss:.5,grey:.8,shade:false},
 kerb_c:{file:'sundial/ruins/kerb_c',tint:[.70,.72,.68],moss:.6,grey:.8,shade:false},
 way:{file:'shrine/props/waymarker',tint:[1.9,1.86,1.72],moss:.5,grey:.35,solid:.35},
/* a robed figure of stone out of the Frozen Shrine: here three times as large, a guardian who looks to the sea */
 watcher:{file:'shrine/props/statue',tint:[2.1,2.0,1.75],moss:.55,grey:.85,solid:.95},
/* and the same with its head gone: broken off at the neck */
 headless:{file:'shrine/props/statue',tint:[2.1,2.0,1.75],moss:.55,grey:.85,cut:2.16,solid:.95},
/* the temple's broad stair: plain blocks. He walks on the ground under it (js/wild/soil.js: stair) */
 stair:{file:'shore/stair',tint:[.92,.90,.84],moss:.35,grey:.5},
/* the low walls beside the road and round the floor over the sea, out of the Red Court */
 parapet:{file:'court/props/wall_low',tint:[.95,1.0,.98],moss:.6,grey:.85,solid:[2.9,.55]},
 blocks:{file:'court/props/blocks_a',tint:[.95,1.0,.98],moss:.6,grey:.85,solid:1.1},
 ruin:{file:'court/props/ruin_a',tint:[.95,1.0,.98],moss:.6,grey:.85,solid:[1.35,.5]},
 shaft:{file:'sundial/ruins/column_stub_b',tint:[.86,.86,.78],moss:.55,grey:.8,solid:.72},
 pillar:{file:'sundial/ruins/column_tall',tint:[.86,.86,.78],moss:.55,grey:.8,solid:.95},
 wall_a:{file:'sundial/ruins/wall_a',tint:[.68,.70,.66],moss:.6,grey:.8,solid:[1.35,.6]},
 wall_b:{file:'sundial/ruins/wall_b',tint:[.68,.70,.66],moss:.6,grey:.8,solid:[.85,.55]},
 stub:{file:'sundial/ruins/column_stub_a',tint:[.68,.70,.66],moss:.6,grey:.8,solid:.75},
 drum:{file:'sundial/ruins/drum_great',tint:[.68,.70,.66],moss:.65,grey:.8,solid:1.3},
 fence_a:{file:'field/props/fence_a',tint:[1,1,1],moss:.12,solid:[1.7,.16]},
 fence_b:{file:'field/props/fence_b',tint:[1,1,1],moss:.12,solid:[1.7,.16]},
 wattle:{file:'field/props/wattle_standing',tint:[1,1,1],moss:.12,solid:[1.65,.2]},
 cart:{file:'field/props/hay_cart',tint:[1,1,1],solid:[.8,1.5]},
 hay:{file:'field/props/hay_heap_a',tint:[1,1,1],solid:.9},
 sheaf:{file:'field/props/sheaf_standing',tint:[1,1,1]},
};
/* from how far off each shorter list is taken, in lengths of the thing itself; beyond the last it is not drawn */
export const FAR=[9,26,70,230];
