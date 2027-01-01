/* WHAT THE OPEN COUNTRY IS DRESSED WITH: the models: those of the region's own kit (assets/world/green/, its kit.json says how each is placed) and some out of other places of the game. No three in here: the worker, the page and the bake read it.
   file: under assets/. size: [half width, how high], metres, as the sculpt stands (the worker puts it down by these). tint: times its own colour. moss: how much of it grows over its upper sides, 0 to 1. grey: how much of its own colour is taken out. base: what of the sculpt is to lie at nought (some were cut out of a larger piece). cut: nothing of it above this height. shade false: too low to throw a shadow worth drawing.
   crown: [from how high, to how high, how wide, metres]: leaves cut out of a picture, each leaflet by itself: they sway, throw the shade of leaflets, and light is asked for among them. maybe: a model its maker has not handed over yet, and the kind (grow.js) that stands for it until then: when its file is there, run kit.mjs and it is used
   under: he walks on it or inside it: it covers nobody (tools/vista/world/hides.mjs)
   solid: what stops him: a radius in metres, or [half x, half z]; left out: nothing
   After a change of file, base or cut, and after a new model: node tools/vista/world/kit.mjs (the shorter lists of triangles for the distance, their shadows, their light copies) */
export const KIT={
/* the First Green's own stone, as its maker left it: no moss of ours; the yellow in it taken back a little where it lies beside the road's pale slabs */
 guardian:{file:'world/green/guardian/guardian',solid:[2.26,2.39]},
 guardian_headless:{file:'world/green/guardian_headless/guardian_headless',solid:[2.26,2.39]},
 guardian_fallen_worn:{file:'world/green/guardian_fallen_worn/guardian_fallen_worn',solid:[7.1,1.6]},
 bridge_span:{file:'world/green/bridge_span/bridge_span',tint:[.98,1.0,1.02],grey:.34,under:true},
 bridge_span_pier:{file:'world/green/bridge_span_pier/bridge_span_pier',tint:[.98,1.0,1.02],grey:.34,under:true},
 watch_floor:{file:'world/green/watch_floor/watch_floor',shade:false},
 watch_floor_step:{file:'world/green/watch_floor_step/watch_floor_step',shade:false},
 watch_floor_shell:{file:'world/green/watch_floor_shell/watch_floor_shell',shade:false},
 watch_floor_rim:{file:'world/green/watch_floor_rim/watch_floor_rim',under:true},
 waystone:{file:'world/green/waystone/waystone',solid:[.52,.32]},
 waystone_left:{file:'world/green/waystone_left/waystone_left',solid:[.52,.32]},
 'treefern-8':{file:'world/green/treefern-8/treefern-8',tint:[.70,.82,.74],grey:.10,solid:.45,crown:[4.5,7.9,3.1]},
 'treefern-12':{file:'world/green/treefern-12/treefern-12',tint:[.66,.80,.74],grey:.10,solid:.55,crown:[7,11.9,4]},
 'cycad-2':{file:'world/green/cycad-2/cycad-2',tint:[.86,.92,.86],solid:.45,crown:[.9,2,1.5]},
 'cycad-3':{file:'world/green/cycad-3/cycad-3',tint:[.82,.90,.86],solid:.6,crown:[1.6,3.45,2.2]},
 moss_grass:{file:'world/green/moss_grass/moss_grass',maybe:'fern'},
 step_stone:{file:'world/green/step_stone/step_stone',maybe:'shaft'},
 fig:{file:'world/green/fig/fig',maybe:'jungle',solid:3.2},
 reed:{file:'world/green/reed/reed',maybe:'reeds'},
 mangrove:{file:'world/green/mangrove/mangrove',maybe:'jungle',solid:1.6},
 road_wall:{file:'world/green/road_wall/road_wall',tint:[.95,.96,1.0],grey:.34,solid:[1.21,.3]},
 road_wall_wave:{file:'world/green/road_wall_wave/road_wall_wave',tint:[.95,.96,1.0],grey:.34,solid:[1.21,.3]},
 road_wall_walkers:{file:'world/green/road_wall_walkers/road_wall_walkers',tint:[.95,.96,1.0],grey:.34,solid:[1.21,.3]},
 road_wall_broken:{file:'world/green/road_wall_broken/road_wall_broken',tint:[.95,.96,1.0],grey:.34,solid:[1.21,.3]},
 road_wall_low_post:{file:'world/green/road_wall_low_post/road_wall_low_post',tint:[.95,.96,1.0],grey:.34,solid:[.34,.34]},
 road_wall_post:{file:'world/green/road_wall_post/road_wall_post',tint:[.95,.96,1.0],grey:.34,solid:[.48,.48]},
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
/* the temple's broad stair: plain blocks. He walks on the ground under it (js/wild/soil.js: stair) */
 stair:{file:'shore/stair',tint:[.92,.90,.84],moss:.35,grey:.5},
 blocks:{file:'court/props/blocks_a',tint:[.95,1.0,.98],moss:.6,grey:.85,solid:1.1},
 ruin:{file:'court/props/ruin_a',tint:[.95,1.0,.98],moss:.6,grey:.85,solid:[1.35,.5]},
 shaft:{file:'sundial/ruins/column_stub_b',tint:[.86,.86,.78],moss:.55,grey:.8,solid:.72},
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
