/* WHAT THE OPEN COUNTRY IS DRESSED WITH: the models: those of the region's own kit (assets/world/green/, its kit.json says how each is placed) and some out of other places of the game. No three in here: the worker, the page and the bake read it.
   file: under assets/. size: [half width, how high], metres, as the sculpt stands (the worker puts it down by these). tint: times its own colour. moss: how much of it grows over its upper sides, 0 to 1. grey: how much of its own colour is taken out. earth: in place of tint for what of the piece is not green (turf and mud in one). base: what of the sculpt is to lie at nought (some were cut out of a larger piece). cut: nothing of it above this height. shade false: too low to throw a shadow worth drawing.
   crown: [from how high, to how high, how wide, metres]: leaves cut out of a picture, each leaflet by itself: they sway, throw the shade of leaflets, and light is asked for among them. maybe: a model its maker has not handed over yet, and the kind (grow.js) that stands for it until then: when its file is there, run kit.mjs and it is used
   solid may be several: [[x, z, radius], [x, z, half x, half z] ...]
   under: he walks on it or inside it: it covers nobody (tools/vista/world/hides.mjs)
   solid: what stops him: a radius in metres, or [half x, half z]; left out: nothing
   afar: [which, metres from the eye]: a light model its maker has made for the distance, with the same place, turn and size: it stands instead of this one beyond so many metres, never with it. It is an entry of its own, with shade:false (this one goes on throwing the shadow and giving the light copy)
   made: {of: what it is made of, ..} for what is built in code: gpu/wild/hewn.js paints it, its corners carry metres
   After a change of file, base or cut, and after a new model: node tools/vista/world/kit.mjs (the shorter lists of triangles for the distance, their shadows, their light copies) */
import {SCORED} from './court.js';import {FIRE,PIT} from './camp.js';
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
 moss_grass:{file:'world/green/moss_grass/moss_grass',maybe:'fern',tint:[.80,.88,.66],shade:false},
 moss_grass_b:{file:'world/green/moss_grass_b/moss_grass_b',tint:[.80,.88,.66],shade:false},
 ...Object.fromEntries(['a','b','c','d'].map(k=>['paving_slab_'+k,{file:`world/green/paving_slab_${k}/paving_slab_${k}`,tint:[.66,.67,.66],grey:.5,moss:.5,shade:false}])),
 /* 0 is the water, he walks .22 over it (`steps` in the stretch's list) */...Object.fromEntries(['','_b','_c','_d'].map(k=>['step_stone'+k,{file:`world/green/step_stone${k}/step_stone${k}`}])),
 /* the Warm Stones (falls.js): the same, dry and pale */...Object.fromEntries(['','_b','_c','_d'].map(k=>['warm_stone'+k,{file:`world/green/step_stone${k}/step_stone${k}`,tint:[1.34,1.28,1.16],grey:.35}])),/* the carvers' yard and camp (kit.json: where a load lies, what opens where) */half_guardian:{file:'world/green/half_guardian/half_guardian',solid:[4,2.5]},half_guardian_back:{file:'world/green/half_guardian_back/half_guardian_back',solid:[4,2.4]},block:{file:'world/green/block/block',solid:[3,1.5]},scaffold:{file:'world/green/scaffold/scaffold',solid:[2,1.25]},
 camp_kit:{file:'world/green/camp_kit/camp_kit',solid:[[-1.42,-.1,.88],[.92,-.86,.85]]},/* open on all sides, hides whoever is under it: beside the way only */leaf_roof:{file:'world/green/leaf_roof/leaf_roof',solid:[[-2.05,1.7,.2],[1.7,1.55,.2],[-2.35,-1.55,.2],[1.9,-1.55,.2],[-.3,.55,1.6,.6]]},
 cliff:{file:'shore/cliff',tint:[.80,.78,.72],moss:.45,grey:.62,solid:[5.2,1.9]},
 fig:{file:'world/green/fig/fig',maybe:'jungle',solid:3.2,crown:[6,20.6,9.5]},
 fig_root:{file:'world/green/fig_root/fig_root',tint:[.50,.47,.42],grey:.45,moss:.45},
 reed:{file:'world/green/reed/reed',maybe:'reeds',shade:false},
 reed_b:{file:'world/green/reed_b/reed_b',shade:false},
 mangrove:{file:'world/green/mangrove/mangrove',maybe:'jungle',solid:1.6,crown:[3.7,8.7,4.6]},
 road_wall:{file:'world/green/road_wall/road_wall',tint:[.95,.96,1.0],grey:.34,solid:[1.21,.3]},
 road_wall_wave:{file:'world/green/road_wall_wave/road_wall_wave',tint:[.95,.96,1.0],grey:.34,solid:[1.21,.3]},
 road_wall_walkers:{file:'world/green/road_wall_walkers/road_wall_walkers',tint:[.95,.96,1.0],grey:.34,solid:[1.21,.3]},
 road_wall_broken:{file:'world/green/road_wall_broken/road_wall_broken',tint:[.95,.96,1.0],grey:.34,solid:[1.21,.3]},
 road_wall_low_post:{file:'world/green/road_wall_low_post/road_wall_low_post',tint:[.95,.96,1.0],grey:.34,solid:[.34,.34]},
 road_wall_post:{file:'world/green/road_wall_post/road_wall_post',tint:[.95,.96,1.0],grey:.34,solid:[.48,.48]},
 old:{file:'shore/oldtree',tint:[1.02,.95,.80],moss:.95,grey:.4,wrap:.92,solid:1.15},
 stem:{file:'shore/trunk',tint:[.80,.74,.66],moss:.35,grey:.2,cut:1.84,solid:.45},
 giant:{file:'shore/giant',tint:[.70,.66,.58],moss:.8,grey:.35,solid:[1.15,6.4]},
 /* THE HOLLOW ROCK of the Fern Steps: face +z, its water over the lip at x .3, z 3.3; one goes in behind it, and no farther back than half a metre before the middle */grotto:{file:'shore/grotto',tint:[.74,.74,.70],moss:.75,grey:.5,under:true,solid:[[0,-3.25,5.4,3.15],[-5.6,.5,1.45,3],[5.5,.4,1.5,3.2],[-4.2,3.9,1.1,1.4]]},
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
 sheaf_lying:{file:'field/props/sheaf_lying',tint:[1,1,1]},
 sheaf_burst:{file:'field/props/sheaf_burst',tint:[1,1,1]},
 hay_b:{file:'field/props/hay_heap_b',tint:[1,1,1]},
 straw_a:{file:'field/props/straw_a',tint:[1,1,1],shade:false},
 straw_c:{file:'field/props/straw_c',tint:[1,1,1],shade:false},
 wattle_fallen:{file:'field/props/wattle_fallen',tint:[1,1,1],moss:.2},
 /* burnt ones, made paler */stakes_a:{file:'field/props/stakes_a',tint:[6,5.6,5.2],moss:.12},
 stakes_c:{file:'field/props/stakes_c',tint:[6,5.6,5.2],moss:.12},
 plough:{file:'field/props/plough',tint:[1,1,1],solid:[.35,1.5]},
};
/* THE FIRST MEADOW (its kit.json, group 8, says how each is placed). node: only this piece of the file: the seven grasses and herbs lie in one, with one picture (tools/vista/world/meadow.mjs). sway: how far its tips go with the wind. far: its own distances instead of FAR. shade {name:false}: that piece of it throws none */
Object.assign(KIT,Object.fromEntries(['meadow_grass','meadow_grass_b','meadow_grass_c','meadow_grass_d','herb_yarrow','herb_knapweed','herb_agrimony'].map((n,i)=>[n,{file:'world/meadow',node:n,shade:false,tint:[[1.50,1.46,1.02],[1.16,1.44,.96],[1.34,1.44,1.12],[1.42,1.36,1.0],[1.3,1.4,1.2],[1.3,1.4,1.2],[1.3,1.4,1.0]][i],grey:-.10,/* how much of a picture's point has to be leaf: less, and from afar stems run together into fans */thin:.40,sway:[.62,.44,.46,.16,.30,.34,.40][i],far:[17,30,52,120]}])),
 Object.fromEntries(['earth_trodden','earth_trodden_b','hog_wallow'].map(n=>[n,{file:`world/green/${n}/${n}`,shade:false,/* as the painted earth of the country is */...(n==='hog_wallow'?{}:{tint:[.56,.50,.46]})}])),
 {field_wall:{file:'world/green/field_wall/field_wall',solid:[1.5,.36]},field_wall_end:{file:'world/green/field_wall_end/field_wall_end',solid:[[-.55,0,.95,.36]]},field_wall_gap:{file:'world/green/field_wall_gap/field_wall_gap'},
 old_slab:{file:'world/green/old_slab/old_slab'},old_slab_b:{file:'world/green/old_slab_b/old_slab_b'},old_slab_c:{file:'world/green/old_slab_c/old_slab_c',solid:.5},old_drum:{file:'world/green/old_drum/old_drum',solid:[.75,.53]},
 old_stump:{file:'world/green/old_stump/old_stump',solid:.85,shade:{leaves:false}},hay_heap:{file:'world/green/hay_heap/hay_heap',solid:1.5,shade:{leaves:false}},hay_rack:{file:'world/green/hay_rack/hay_rack',solid:[1.6,.9],shade:{leaves:false}}});
/* THE COURT AND THE CAMP (court.js, camp.js). scored: old lines a block has ploughed into the slabs, drawn into its own colour. The sledge stops him by its two beams, and by what lies on it; its ropes and the King's (tools/vista/world/court.mjs) he steps over */
Object.assign(KIT,{court_floor:{file:'world/green/watch_floor/watch_floor',shade:false,scored:SCORED},guardian_fallen:{file:'world/green/guardian_fallen/guardian_fallen',solid:[[-4.8,0,2.6,1.8],[5.1,0,2.4,1.5],[5,-3.9,2.3]]},
 sledge:{file:'world/green/sledge/sledge',solid:[[0,-1.75,5.4,.45],[0,1.75,5.4,.45]]},sledge_ropes:{file:'world/green/sledge_ropes/sledge_ropes',shade:false},
 hair_fig:{file:'world/court',node:'hair_fig',shade:false},hair_bark:{file:'world/court',node:'hair_bark',shade:false}});
/* WHAT HANDS HAVE MADE OR LEFT (tools/vista/world/works.mjs): in the Carvers' Yard, before their camp, and the Dry Stair. One thing may be several of these, set at one and the same place: a bar of wood, and the cloths, masks and rope on it */
const works=(n,made,o)=>({file:'world/works',node:n,made,...o});
Object.assign(KIT,{chip_heap:works('chip_heap',{of:'chips'},{solid:1.05}),chip_bank:works('chip_bank',{of:'chips'},{solid:[1.7,.5]}),chip_spill:works('chip_spill',{of:'chips'},{shade:false}),half_freed:works('half_freed',{of:'hewn',own:5,lines:0},{solid:[[0,-1.55,2.9,.35]]}),levers:works('levers',{of:'wood'}),
 fire_wood:works('fire_wood',{of:'wood'},{solid:[1.15,.3]}),chop_block:works('chop_block',{of:'wood'},{solid:.34}),axe_iron:works('axe_iron',{of:'iron'},{shade:false}),wood_chips:works('wood_chips',{of:'wood'},{shade:false}),
 line_wood:works('line_wood',{of:'wood'},{solid:[[-2.1,0,.12],[2.1,0,.12]]}),line_cloth:works('line_cloth',{of:'linen'},{solid:[[0,0,1.9,.10]]}),line_masks:works('line_masks',{of:'mask'},{shade:false}),line_rope:works('line_rope'),rope_coil:works('rope_coil',undefined,{tint:[.80,.76,.70],shade:false}),jars:works('jars',{of:'clay'},{solid:[[-.42,.05,.24],[.3,-.1,.26]]}),
 camp_coals:works('camp_coals',{of:'coals',glow:[FIRE[0],FIRE[1]+.11,FIRE[2]],wide:.60}),
 dry_stair:works('dry_stair',{of:'hewn',own:2,wet:.6,pale:1.16,steps:[PIT.run/22,PIT.y-.08],sinks:[PIT.y-.3,PIT.y-PIT.deep+.3]}),dry_door:works('dry_door',{of:'hewn',own:7,pale:.55,sinks:[PIT.y-.6,PIT.y-PIT.deep+.3]},{solid:[[0,0,.3,2.1]]}),
 rock_door:{file:'world/green/rock_door/rock_door',solid:[[-4,0,2,3.2],[4,0,2,3.2]]},wall_walkers:{file:'world/deep/wall_walkers/wall_walkers'},wall_walkers_back:{file:'world/deep/wall_walkers_back/wall_walkers_back'},road_kerb:{file:'world/deep/road_kerb/road_kerb',solid:[1.5,.3]},road_kerb_end:{file:'world/deep/road_kerb_end/road_kerb_end',solid:[.4,.3]},windlass:{file:'world/deep/windlass/windlass',solid:1},
 /* her neighbour by the court, so long down and so grown over that one has to look twice */guardian_green:{file:'world/green/guardian/guardian',tint:[.74,.78,.66],moss:1,grey:.5,wrap:.9,solid:[2.26,2.39]}});
/* THE WHITE FALLS' ROCK (assets/world/green, its kit.json, group 14): 0 is the water, the water runs toward +z, a bank has its land at -x; the vent's 0 is the ground */
const river=(n,o)=>({file:`world/green/${n}/${n}`,...o});
Object.assign(KIT,{falls_lip:river('falls_lip',{solid:[[0,1.6,9,4.4]]}),falls_boulders:river('falls_boulders',{solid:[[-.9,-.7,1.3],[.95,.1,.95],[-.55,.95,.7],[-2.15,.35,.65],[.62,-1.35,.55],[1.75,1.15,.45]]}),falls_split:river('falls_split',{solid:[[0,-.5,.8],[.05,.6,.55],[1.75,.9,.5],[-1.65,1.3,.4]]}),
 bank_undercut:river('bank_undercut'),bank_gravel:river('bank_gravel'),bank_shelves:river('bank_shelves'),bank_trunk:river('bank_trunk',{solid:[[-3.5,-1,.75],[-2.3,-.7,.55],[-1.1,-.3,.5],[.1,.15,.45],[1.2,.35,.42],[2.3,.9,.38],[3.3,1.4,.34]]}),/* the same four in a mirror, for the near bank: land at +x */bank_undercut_near:river('bank_undercut_near'),bank_gravel_near:river('bank_gravel_near'),bank_shelves_near:river('bank_shelves_near'),bank_trunk_near:river('bank_trunk_near',{solid:[[3.5,-1,.75],[2.3,-.7,.55],[1.1,-.3,.5],[-.1,.15,.45],[-1.2,.35,.42],[-2.3,.9,.38],[-3.3,1.4,.34]]}),warm_crust:river('warm_crust',{shade:false}),warm_vent:river('warm_vent',{solid:[[0,0,.5],[-.8,.6,.35]]})});
/* THE SET PIECES OF THE TWO GREAT FIGHTS (assets/world/green, its kit.json, groups 9 and 10: how each is laid). Flat ones he walks over. The patches of chips lie at 0 on the ground, never lifted: their edge has to go under. Not taken: the track in chips (`sledge_track*`), for this yard's sledge runs in rock. `split_block` is their wedge_row */
const set=(n,o)=>({file:`world/green/${n}/${n}`,...o}),flat={shade:false};
Object.assign(KIT,{...Object.fromEntries(['king_scar','king_scar_bend','king_scar_hit','king_scar_hole','king_groove','king_groove_bend','king_sunk'].map(n=>[n,set(n,flat)])),king_slab:set('king_slab'),king_heap:set('king_heap',{solid:[1.9,1.3]}),king_trunk:set('king_trunk',{solid:[3.05,.5],shade:{hair:false}}),
 king_rope_end:set('king_rope_end',flat),king_rope_end_b:set('king_rope_end_b',flat),king_ropes:set('king_ropes',{shade:{worn:false}}),
 chip_heap_l:set('chip_heap_l',{solid:[2.6,1.7]}),chip_heap_m:set('chip_heap_m',{solid:1.1}),chip_heap_s:set('chip_heap_s',{solid:false}),yard_ground:set('yard_ground',flat),yard_ground_b:set('yard_ground_b',flat),...Object.fromEntries(['cut_bed','wedge_line','wedge_line_long','mason_marks','rock_track','rock_track_end'].map(n=>[n,set(n,flat)])),half_block:set('half_block',{solid:[[0,-.3,2.1,1.35]]}),roller_stack:set('roller_stack',{solid:[1.7,.75]}),split_block:set('wedge_row',{solid:[2.15,1.3]}),/* the climb to the back of the Yard (group 20): on the ramp and the steps he walks (`ramps` of the stretch) */yard_ramp:set('yard_ramp',{under:true}),yard_steps:set('yard_steps',{under:true}),yard_steps_bend:set('yard_steps_bend',{under:true}),yard_steps_bend_b:set('yard_steps_bend_b',{under:true}),yard_post:set('yard_post',{solid:.38}),yard_post_low:set('yard_post_low',{solid:.34}),yard_post_broken:set('yard_post_broken',{solid:[[0,0,.38],[.98,.38,.34]]}),spoil_fan:set('spoil_fan',{solid:[[3.35,-1.1,.5],[3.75,.95,.55],[2.55,-2,.4]]}),block_rollers:set('block_rollers',{solid:[1.85,1.1]}),sledge_lashing:set('sledge_lashing'),
 /* before the Carvers' Camp (group 12) */rope_walk:set('rope_walk',{solid:[[0,0,5.3,.7],[-2.55,-1.3,1.5,.15]]}),rope_coils:set('rope_coils',{solid:[[.66,-.3,.45]]}),hook_rack:set('hook_rack',{solid:[1.45,.7]}),hide_frame:set('hide_frame',{solid:[1.25,1.1]}),fern_logs:set('fern_logs',{solid:[[0,-.15,1.75,.95],[-.4,1.35,1.35,.22]]}),tally_post:set('tally_post',{solid:.2}),sledge_runner:set('sledge_runner',{solid:[2.1,.5]}),shell_midden:set('shell_midden',{shade:{shells:false}})});
/* THE FORD (group 13; dress/fords.js). 0 is the sand under .25 to .4 m of water that runs toward its +z; on ford_slabs he walks .47 over it (`steps` of the stretch). The sand that crabs have thrown out throws no shadow */
Object.assign(KIT,{ford_slabs:set('ford_slabs'),ford_slabs_broken:set('ford_slabs_broken',{solid:[[2.55,.85,.55],[-.55,1.05,.55]]}),ford_rail:set('ford_rail',{solid:[[-3.8,0,.14],[-1.95,0,.14],[-.05,0,.14],[2,.2,.16],[3.7,0,.14]]}),ford_wrack:set('ford_wrack',{solid:[1.9,.85]}),ford_bitten:set('ford_bitten',{solid:[[-1.5,-.05,.14],[.15,.1,.12],[1.75,-.1,.12]]}),
 crab_holes:set('crab_holes',flat),crab_hoard:set('crab_hoard',{solid:[[1,.45,.42],[-1.55,.15,.3]]}),crab_cast:set('crab_cast')});
/* THE COVE (dress/cove.js): the raft on its rollers, +x the way it is to go; the broken hull, torn open at +x, its ribs bare on the side of -z */
Object.assign(KIT,{raft:set('raft',{solid:[4.5,3]}),raft_hull:set('raft_hull',{solid:[4,1.65]})});
/* THE COVE BY HAND (assets/world/green, its kit.json, group 15: how each is laid). 0 is the water for cove_catch, great_raft and sunk_raft, the ground for the others. great_raft has a deck he walks on (`decks` of the stretch) and stands once, as does sea_chart */
/* they are fine work, 50 to 140 thousand triangles each, and large: counted by their size (FAR) they would stand there whole to seventy metres. far: whole to some thirty metres from the eye, a quarter of it to seventy */const NEAR_=[4.3,10,28,200];
Object.assign(KIT,{cove_catch:set('cove_catch',{solid:[[-5.6,-2.6,.75],[5.9,-1.9,.75]],far:NEAR_}),log_way:set('log_way',{solid:[[0,-1.6,.4],[0,-.7,.4],[0,.2,.4],[0,1.1,.4],[-.05,2,.4],[-.1,2.9,.4],[.15,-5,.25]]}),raft_slip:set('raft_slip',{solid:[3.1,4.4]}),
 great_raft:set('great_raft',{solid:[[-2.55,-1.18,.85],[-2.55,.15,.85],[-3.2,2.2,.9],[-1.9,2.2,.9],[-.6,2.2,.9],[.75,-2.72,.15],[.75,2.72,.15],[-6.6,-5.25,.2],[6.4,-5.05,.2]],under:true,far:[3.1,7,20,160],afar:['great_raft_far',35]}),great_raft_far:set('great_raft_far',{shade:false}),raft_decking:set('raft_decking',{solid:[3.75,2.2]}),raft_bed:set('raft_bed',{solid:[3.75,2.5]}),
 lashing_yard:set('lashing_yard',{solid:[[-3,0,.8],[-2,0,.3],[-1,0,.3],[0,0,.3],[1,0,.4],[2,0,.6],[3,0,.8],[-.9,-2.05,.55],[.2,-2.15,.55],[1.3,-2.25,.55],[3.05,-2.1,.45],[-3.05,-2.35,.8],[-1.95,2.15,.65]],far:NEAR_}),gourd_store:set('gourd_store',{solid:[[0,0,2.9,1.3],[3.95,.75,.95],[-3.75,.75,.45]]}),
 sunk_raft:set('sunk_raft',{solid:[[0,0,2.3],[2.4,0,1.9],[-2.2,0,1.9]],far:NEAR_}),raft_undone:set('raft_undone',{solid:[[-2.5,-3.1,.8],[-1.2,-3.1,.8],[0,-3.1,.8],[1.2,-3.1,.8],[2.5,-3.1,.8]],far:NEAR_}),sea_chart:set('sea_chart',{solid:[4.9,3.3],far:NEAR_})});
/* THE REEDS OF THE SLOW WATER (group of Agent 188; assets/world/green/reeds.js sets them: bed, bank). Real blades. 0 is the water line, the stems go 1.1 m below it; they stop nobody. Beyond 45 m each one's light form */
for(const n of ['reeds_tall','reeds_tall_b','reeds_tall_c','reeds_mid','reeds_mid_b','reeds_low','reeds_low_b','reeds_edge','reeds_edge_b','reeds_broken']){KIT[n]={file:`world/green/${n}/${n}`,sway:.10,afar:[n+'_far',45]};KIT[n+'_far']={file:`world/green/${n}_far/${n}_far`,sway:.10,shade:false,/* light as it is: whole to over a hundred metres */far:[40,70,110,230]}}
/* what a flood has left along a bank, 6 and 3.6 m long: he walks over it; and the baskets of those who hoard shells, run out toward +z */
Object.assign(KIT,{wrack_line:set('wrack_line'),wrack_line_b:set('wrack_line_b'),hoard_baskets:set('hoard_baskets',{solid:.9}),hoard_basket_torn:set('hoard_basket_torn',{solid:.5})});
/* THE WATCHER'S HOUSE (assets/world/green, its kit.json, group 17: how each is laid). drowned_face: 0 is the water. watch_masks, watch_mask_wide: 0 is the boards; watch_mask_shut: 0 is its middle. watch_seat: 0 is the middle of the deck's front edge, on its boards, +z out over the water; only its tail stands in his way, 1.75 m back from that edge */
Object.assign(KIT,{drowned_face:set('drowned_face'),watch_masks:set('watch_masks'),watch_mask_wide:set('watch_mask_wide'),watch_mask_shut:set('watch_mask_shut'),watch_seat:set('watch_seat',{solid:[[0,-.875,.85,.875]]})});
/* THE LONE FIG (dress/lone-fig.js; assets/world/green, its kit.json, group 5). What stops him at its foot and how he climbs it is no matter of a radius: soil.js, lofts, and dress/great-fig.js. The inn stands on its deck. cairn_lamp: the one of the town's Lantern Road; 0 is the ground */
Object.assign(KIT,{great_fig:set('great_fig',{under:true,crown:[24,60,36]}),fig_inn:set('fig_inn',{under:true,solid:[4.6,2.7]}),cairn_lamp:{file:'town/cairn-lamp',tint:[.92,.90,.84],grey:.3,solid:.42}});
/* THE SAME PLANTS GONE DRY: the meadow's grasses golden, for the Long Gold and the edge of the marsh, and the reeds the colour of straw */
for(const [n,tint] of [['meadow_grass',[2.35,1.72,.66]],['meadow_grass_b',[2.1,1.62,.70]],['meadow_grass_c',[2.2,1.66,.74]],['meadow_grass_d',[2.25,1.60,.62]],['reed',[1.55,1.22,.72]],['reed_b',[1.62,1.30,.80]]])KIT[n.replace('meadow_','dry_').replace('reed','dry_reed')]={...KIT[n],tint,grey:.12,maybe:undefined};
/* WHAT LIES ON THE TRODDEN PLAIN: an ox that did not get up again, and what the herd drops */
Object.assign(KIT,{ox_bones:{file:'court/props/ox_bones',tint:[.92,.88,.78]},ox_skull:{file:'court/props/ox_skull',tint:[.92,.88,.78]},limb_bones:{file:'sundial/ruins/limb_bones',tint:[.9,.86,.76]},ribs_loose:{file:'sundial/ruins/ribs_loose',tint:[.9,.86,.76]},dung:{file:'shore/rock',tint:[.21,.15,.09],moss:0,grey:.5,shade:false}});
/* THE SUN TERRACES: the line of the next cut, five metres to a piece, its peg at -x; and the white stone at the end of every step */
/* THE SUN TERRACES' own stone (sun-terraces.js), older than the Watch: dark, moss on what looks up. He walks over the flights, the runs and the floors */
{const old=(own,how={})=>({of:'hewn',own,lines:.12,pale:.66,wet:.4,aged:1,...how});Object.assign(KIT,{terrace_flight:works('terrace_flight',old(4),{under:true}),water_run:works('water_run',old(5),{under:true}),water_run_b:works('water_run_b',old(5),{under:true}),water_fall:works('water_fall',old(6),{under:true,solid:[[0,.9,.42,.8]]}),
 sun_basin:works('sun_basin',old(8),{solid:[2.3,1.5]}),sun_water:works('sun_water',{of:'still'},{shade:false}),wash_trough:works('wash_trough',old(9),{solid:[1.65,.5]}),trough_water:works('trough_water',{of:'still',half:[9,9]},{shade:false}),dry_floor:works('dry_floor',old(2,{pale:.72,wet:.3,lines:0}),{shade:false}),dry_floor_b:works('dry_floor_b',old(7,{pale:.72,wet:.3,lines:0}),{shade:false}),spring_mouth:works('spring_mouth',old(3),{solid:[1.5,.5]}),path_flags:works('path_flags',old(2,{pale:.72,wet:.3,lines:0}),{shade:false}),path_flags_b:works('path_flags_b',old(7,{pale:.72,wet:.3,lines:0}),{shade:false}),culvert:works('culvert',old(2,{pale:.72,wet:.3,lines:0}),{shade:false}),mask_post:works('mask_post',{of:'wood'},{solid:.12})})}
Object.assign(KIT,{mark_rope:works('mark_rope'),mark_peg:works('mark_peg',{of:'wood'}),end_stone:{file:'world/green/block/block',tint:[1.22,1.17,1.06],grey:.3,moss:.06}});
/* THE TRODDEN PLAIN BY HAND (assets/world/green, its kit.json, group 19: how each is laid). 0 is the grass; for the three black rims it is the WATER, land at -x. They and the mud are walked on, nothing of them stops him */
const /* toward the grey of the tree they come from */BARK={tint:[1.14,1.16,1.14],grey:.25},TURF={tint:[.80,.75,.68],earth:[1.12,1.02,.84],grey:.06};
Object.assign(KIT,{sunning_stone:set('sunning_stone',{solid:[3,2.1]}),...Object.fromEntries(['black_rim_bay','black_rim_run','black_rim_wade'].map(n=>[n,set(n,{...flat,tint:[.80,.76,.70],earth:[.40,.30,.215],grey:.06})])),
 great_root_wall:set('great_root_wall',{solid:[[-5,.3,.5],[-4.1,-.25,.62],[-3.2,-.5,.66],[-2.3,-.55,.66],[-1.4,-.3,.6],[-.5,.2,.55],[.4,.65,.5],[1.3,.85,.42],[2.2,.95,.38]],...BARK}),great_root_fork:set('great_root_fork',{...BARK,solid:[[-4.4,.85,.45],[-3.6,.15,.5],[-2.8,-.45,.5],[-1.9,-.85,.5],[-1,-.7,.45],[-.1,-.35,.42],[.7,.05,.4]]}),great_root_loop:set('great_root_loop',{...BARK,solid:[[-2.6,.3,.4],[-.4,-.1,.4],[1.7,.2,.35],[2.3,.4,.35]]}),
 grass_step_long:set('grass_step_long',{solid:[2.4,4.7],...TURF}),grass_step_short:set('grass_step_short',{solid:[2.4,3.4],...TURF}),grass_step_end:set('grass_step_end',{solid:[2.3,2.6],...TURF}),grass_step_end_b:set('grass_step_end_b',{solid:[2.3,2.6],...TURF})});
/* from how far off each shorter list is taken, in lengths of the thing itself; beyond the last it is not drawn */
export const FAR=[9,26,70,230];
