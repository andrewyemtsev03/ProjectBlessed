// The sound of the Vista: a frozen mountain shrine in a storm. Web Audio, no libraries.
// Real-world sound only. Nothing in here is music, and nothing may become music.
//
//   import { createSound } from './js/sound.js';
//   const sound = createSound({ base: 'snd/' });            // folder that holds sounds.json, relative to the page
//   addEventListener('pointerdown', () => sound.start(), { once: true });
//   addEventListener('keydown', () => sound.start(), { once: true });
//   // every frame, dt in seconds:
//   sound.update(dt, state);
//
// createSound options, all but `base` optional:
//   volume   0..1, default 1
//   auto     true (default): the module places drips, snow slides, rock cracks and crows by itself at random.
//            The first time the game calls drip(), snowslide(), crack() or crow(), the module stops doing that one kind
//            and leaves it to the game, so a drip you see and a drip you hear are never two drips.
//   bridge   {pos, radius}  where the crevasse is heard from, default {pos:[0,0,0], radius:4} (the bridge deck centre)
//   alcove   {pos, radius}  the sheltered landing. Default: around the first fire in state.fires, radius 3.5
//
// state, every field optional. A position is a THREE.Vector3, any {x,y,z}, or [x,y,z], in metres, +X screen right:
//   listener   the followed figure (not the camera, which is high above)
//   right      the camera's right on the ground, {x,z}; only needed if the camera can turn. Default {x:1,z:0}
//   wind       {strength 0..1, gust 0..1, direction}  direction: where the wind blows TO, as {x,z} (or a Vector3) or an
//              angle in radians (0 = +X, PI/2 = +Z). Let gust rise and fall over a second or more; each rise starts a gust.
//   fires      [{pos, intensity 0..1}]   keep the order stable from frame to frame; intensity 0 is a cold brazier
//   chains     [{pos, swing 0..1}]       how strongly it moves, not the momentary angle
//   ribbons    [{pos, flutter 0..1}]
//   lanterns   [{pos, swing 0..1}]       only if there are any; creaks
//   shelter    0..1, overrides the alcove muffling
//
// Other places. createSound({ ..., place: 'choir' }) gives the place its own sounds (snd/<place>/sounds.json), its own bed and its own
// reverb; without `place` everything is the shrine, as ever. A place in the 3D game says it in its `hear`: { place: 'choir', room: {...} }.
//   room, for 'choir', all optional, positions as above:
//     center, radius   the middle of the water and where the wall stands. Default [0,0,0] and 11
//     window           the broken window. Default [-6,8,-8]        shaft   where its snow meets the water. Default [-1,0,0]
//     piers            [pos]  where water laps; default eight, evenly round the edge
//     drips            [{pos, onto: 'water' | 'stone', height}]    where drops land and how far they fell; default anywhere
//   In the choir state.wind is the storm outside, state.fires still are fires (a torch, a bowl) and state.candles (0..1, default 1) says
//   how many of the candles burn. footstep() also takes surface 'water', walking or running (run: true, or a weight over 1.1).
//   room, for 'field' (the burning wheat field), all optional:
//     center           the middle of the trampled circle. Default [0,0,0]
//     ring             [inner, outer] radius of the creeping fire. Default [12, 13.5]
//     post, cart, farm the scarecrow's post, the cart's free wheel, the farmhouse with the loose shutter. Default [0,0,-1], [8,0,1], [32,0,-78]
//   In the field state.wind bends the wheat, stirs the fire and moves everything that is loose. The ring needs no state.fires: a fire listed there
//   that stands in the ring is taken as light only, others (his torch) sound as ever. state.ring (0..1, default 1) says how strongly the ring burns.
//   footstep() takes 'earth' | 'stubble' | 'straw' | 'ash'; anything else becomes the ground that lies there: ash by the fire, else earth or stubble.
//   room, for 'glassworks' (the abandoned glassblowers' hall), all optional. A spot is a position or {pos, radius}; every list may be left out:
//     kilns            the three glowing mouths. Default [0,1.2,-9], [-9.5,1.1,-7], [9.5,1.1,-7]
//     puddles, shards, sand    what lies on the floor and how far it reaches (radius, default 1.3, 1.5 and .9): heard under rain and under his feet
//     glass, timber    where rain lands on carboys and bottle racks, on fallen beams          pipes   racks of blowpipes that shift in a gust
//     drips            [pos, or {pos, onto: 'brick' | 'glass' | 'kiln'}]   where broken beams drip          slates   loose ones on what is left of the roof
//   There state.rain (0..1, default 1) is the rain through the roof and state.kilns (0..1, or one number for each kiln, default 1) how hard they still burn.
//   A fire listed in state.fires within 2.2 m of a kiln mouth is taken as light only. footstep() takes 'brick' | 'puddle' | 'shards' | 'sand';
//   anything else becomes the floor that lies there.
//
//   room, for 'ossuary' (the reliquary ossuary), all optional, spots as in the glassworks:
//     center, radius   the middle of the tiled floor and where the bone walls stand. Default [0,0,0] and 11
//     lamps            every little flame [pos]. Default sixteen round the wall                jars    glass that ticks as it warms and has a moth at it; default: the lamps
//     stacks           where bones lie stacked. Default ten round the wall                    roots   where roots come through and grit runs down. Default six, 4 m up
//     dust, bones, glass    what lies on the floor and how far it reaches (radius, default 1.6, 1.2 and 1.7)
//   There state.lamps (0..1, or one number for each lamp, default 1) says how they burn. Nothing is wet: drip() does nothing. A fire listed in state.fires
//   within .8 m of a lamp is taken as light only. footstep() takes 'tile' | 'dust' | 'bone' | 'glass'; anything else becomes the floor that lies there.
//
//   room, for 'court' (the red canyon court), all optional, spots as in the glassworks:
//     falls            where sand runs off a ledge [{to, width}]: `to` is where it lands                     cloth   awnings and banners
//     poles, wood      what creaks when cloth pulls at it; old wood that ticks in the heat                   rubble  heaps of broken stone (radius, default 1.6)
//     birds            where the vultures sit                                 arcades  [[x1,z1,x2,z2]] walls and arches near the ground: beside them the echo is short and dry
//     ground           {at:[x,z], step, rows:['sp.']}  the floor from above, a letter for each square: s deep sand, p sandy paving, . bare slab. Default: the court as it was painted
//   There state.hour (0..24, default 16) is the time of day: noon is nearly silent, evening windy, night cold and wide with more of the far wall in it. Nothing is wet: drip() does
//   nothing. footstep() takes 'sand' | 'paving' | 'slab' | 'rubble'; anything else becomes the ground that lies there. This echo is two: the far wall, and the arcades close by.
//
//   room, for 'ringers' (the ringers' gallery), all optional, positions as above:
//     center, radius   the middle of the planks and how far they reach. Default [0,0,0] and 10        height   where the ropes go through the ceiling. Default 7.6
//     shutters         [pos] the shut windows, the only way the wind is heard. Default two north, two east, two west
//     arch, passage    [x] west of the first is the landing and the stair, west of the second the passage: the room is heard from outside there. Default -10.5 and -18.5
//   There state.wind is the night outside, nothing is wet and drip() does nothing. The clock and the dead only sound when the game says so. footstep() takes 'wood'; anything else is the stone of the stair.
//
// Methods:
//   prepare()          while the page loads: builds the desk and reads the recordings, all that would hold up the picture of the first key. Nothing is heard and nothing runs until start()
//   start()            call inside a click or key handler. Returns a promise that resolves when everything is loaded. Safe to repeat.
//   update(dt, state)  safe to call before start()
//   footstep({pos, surface, weight, gait, side})   surface: 'snow' | 'deepsnow' | 'wetstone' | 'stone'; weight 0..1.5, default 1; gait 'walk' | 'run' | 'sprint'; side 1 left, -1 right. Call when the foot lands
//   drip(pos)  snowslide(pos)  crack(pos)  crow(pos, {wings:false})  wings(pos)
//   drip(pos, {onto, height})      in the choir
//   splash(kind, {pos, weight})    the hero in water: 'roll' 'slide' 'fall' 'rise' 'drag'
//                                  in the field the same five on dry ground; there also {surface}, as for footstep()
//   detail(kind, pos)              'gutter' 'wax' 'drown' (a flame goes under) 'clump' (snow into water) 'grit' 'settle'; as with drip(), the first
//                                  call takes that kind over from the module. 'drown' only ever happens when the game says so
//                                  in the field: 'creak' 'rope' (post) 'wheel' (cart) 'skitter' (loose straw) 'shutter' 'crow' 'flare' 'spit' (the fire ring)
//                                  in the glassworks: 'shard' 'bottle' 'slate' 'pipes' 'tick' 'settle' (a kiln) 'sizzle' 'puff' (steam) 'thunder'
//                                  in the ossuary: 'earth' 'grit' 'shift' (a bone) 'creak' (a root) 'tick' 'breath' (a lamp) 'glass' (a jar warms) 'moth'
//                                  in the court: 'snap' 'flap' (cloth) 'creak' (a pole) 'tick' (hot wood) 'pebble' 'rock' (far off) 'grunt' 'hiss' 'shake' (a vulture)
//                                  in the ringers' gallery: 'clock_tick' 'clock_tock' 'clock_ratchet' 'rope_creak' 'body_brushed' 'body_struck' 'body_knocks', and 'settle' (old timber)
//   shatter(kind, {pos, weight})   things that break, only when the game says so. In the glassworks: 'flask' 'bottle' 'carboy' 'rack' 'scatter'
//                                  in the ossuary: 'belljar' 'reliquary' (glass and thin metal) 'bones' (a stack comes down) 'splinters' (of bone) 'scatter' (of glass)
//                                  in the court: 'jar' 'bigjar' 'sherds' (of clay) 'splinter' (a board is struck) 'wagon' (its side breaks) 'awning' 'stall' (each comes down)
//   bird(what, pos)                in the court, when it is seen: 'up' (a vulture takes off: that perch is empty until) 'down' (it has landed again)
//   setVolume(v)  mute(bool)  dispose()
//   debug()            levels in dB per bus, live values, how often each group has played. For the test page.
//   ready, context     whether all sounds are loaded; the AudioContext, null before start()
//   early              the same AudioContext as soon as it is prepared, asleep: for getting recordings and echoes ready, never for playing
//   echo               after start(): the way into this place's reverb. Anything may be connected to it (the fight's sounds, say)

const clamp = (v, a = 0, b = 1) => v > a ? (v < b ? v : b) : a; // NaN becomes a
const mix = (a, b, t) => a + (b - a) * t;
const rnd = (a, b) => a + Math.random() * (b - a);
const smooth = t => (t = clamp(t), t * t * (3 - 2 * t));
const dB = v => Math.pow(10, v / 20);

function point(p) {
  if (!p) return null;
  const q = Array.isArray(p) || ArrayBuffer.isView(p) ? { x: +p[0], y: +p[1], z: +p[2] } : { x: +p.x, y: +(p.y ?? 0), z: +p.z };
  return Number.isFinite(q.x + q.y + q.z) ? q : null;
}

// How each group of recordings is played.
// lufs: how loud it is within `ref` metres (the files carry their own measured loudness, so this is the mix itself); far: silent beyond; rate/vary: random speed and level spread;
// wet: how much goes to the echo of the gorge; gap: shortest time between two of them, in seconds.
const KIND = {
  wind_gust:     { bus: 'wind',   lufs: -21, rate: .07, vary: 1.5 },
  fire_flare:    { bus: 'fire',   lufs: -27, ref: 2,   far: 26, rate: .1,  vary: 2,   wet: .05, gap: .8 },
  fire_pop:      { bus: 'fire',   lufs: -41, ref: 2,   far: 18, rate: .14, vary: 4,   wet: .03, gap: .09 },
  chain_creak:   { bus: 'detail', lufs: -30, ref: 2.5, far: 20, rate: .08, vary: 3,   wet: .12, gap: .9 },
  chain_clink:   { bus: 'detail', lufs: -33, ref: 2.5, far: 20, rate: .08, vary: 4,   wet: .12, gap: .35 },
  ribbon_flutter:{ bus: 'detail', lufs: -34, ref: 2,   far: 14, rate: .1,  vary: 3,   wet: .02, gap: .6 },
  ribbon_snap:   { bus: 'detail', lufs: -35, ref: 2,   far: 16, rate: .12, vary: 4,   wet: .05, gap: .3 },
  /* his steps on dry ground lie 6 dB lower than they were made (Astra, 2027-01-01): a step is no blow. In shallow water they were right. Now and then the leather of the boot's shaft (tools/vista/sound/real/real.py) */
  boot_leather:  { bus: 'feet',   lufs: -47, ref: 3,   far: 14, rate: .1,  vary: 2.5 },
  step_snow:     { bus: 'feet',   lufs: -33, ref: 4,   far: 30, rate: .05, vary: 1.5, wet: .02 },
  step_deepsnow: { bus: 'feet',   lufs: -36, ref: 4,   far: 30, rate: .05, vary: 1.5, wet: .02 },
  step_wetstone: { bus: 'feet',   lufs: -38, ref: 4,   far: 30, rate: .05, vary: 1.5, wet: .07 },
  step_stone:    { bus: 'feet',   lufs: -34, ref: 4,   far: 30, rate: .05, vary: 1.5, wet: .07 },
  drip:          { bus: 'detail', lufs: -33, ref: 2,   far: 13, rate: .12, vary: 4,   wet: .1,  gap: .12 },
  snowslide:     { bus: 'detail', lufs: -28, ref: 4,   far: 45, rate: .1,  vary: 2,   wet: .2,  gap: 3 },
  crack:         { bus: 'detail', lufs: -25, ref: 14,  far: 140,rate: .12, vary: 3,   wet: .3,  gap: 6 },
  crow:          { bus: 'detail', lufs: -27, ref: 8,   far: 90, rate: .05, vary: 2,   wet: .4,  gap: 2 },
  wings:         { bus: 'detail', lufs: -31, ref: 4,   far: 40, rate: .06, vary: 2,   wet: .1,  gap: 1 },
  lantern_creak: { bus: 'detail', lufs: -33, ref: 2,   far: 14, rate: .08, vary: 3,   wet: .04, gap: 1.2 },
  // the Sunken Crypt Choir
  window_gust:   { bus: 'wind',   lufs: -35, ref: 9,   far: 60, rate: .07, vary: 2,   wet: 1.1 },
  drip_water:    { bus: 'detail', lufs: -38, ref: 3,   far: 50, rate: .1,  vary: 3,   wet: .8,  gap: .05 },
  drip_stone:    { bus: 'detail', lufs: -40, ref: 3,   far: 50, rate: .1,  vary: 3,   wet: .8,  gap: .05 },
  candle_gutter: { bus: 'fire',   lufs: -41, ref: 2,   far: 26, rate: .12, vary: 3,   wet: .5,  gap: .3 },
  wax_tick:      { bus: 'fire',   lufs: -47, ref: 2,   far: 20, rate: .15, vary: 4,   wet: .55, gap: .1 },
  candle_drown:  { bus: 'fire',   lufs: -34, ref: 2.5, far: 40, rate: .08, vary: 2,   wet: .65,  gap: .05 },
  snow_clump:    { bus: 'detail', lufs: -34, ref: 4,   far: 50, rate: .1,  vary: 2,   wet: .8,  gap: 1 },
  stone_settle:  { bus: 'detail', lufs: -33, ref: 9,   far: 90, rate: .1,  vary: 2,   wet: 1.4,  gap: 4 },
  stone_grit:    { bus: 'detail', lufs: -36, ref: 5,   far: 60, rate: .1,  vary: 3,   wet: 1.1,  gap: 2 },
  step_water:    { bus: 'feet',   lufs: -29, ref: 4,   far: 40, rate: .06, vary: 1.5, wet: .45 },
  step_water_run:{ bus: 'feet',   lufs: -29, ref: 4,   far: 40, rate: .09, vary: 2.2, wet: .45 },
  roll_water:    { bus: 'feet',   lufs: -24, ref: 4,   far: 40, rate: .05, vary: 1,   wet: .48 },
  slide_water:   { bus: 'feet',   lufs: -25, ref: 4,   far: 40, rate: .05, vary: 1,   wet: .45 },
  fall_water:    { bus: 'feet',   lufs: -21, ref: 5,   far: 50, rate: .05, vary: 1,   wet: .6 },
  rise_water:    { bus: 'feet',   lufs: -28, ref: 4,   far: 40, rate: .05, vary: 1,   wet: .45 },
  drag_water:    { bus: 'feet',   lufs: -37, ref: 3,   far: 25, rate: .08, vary: 2,   wet: .4 },
  // the burning field
  field_gust:    { bus: 'wind',   lufs: -24, rate: .07, vary: 1.5 },
  wheat_wave:    { bus: 'wind',   lufs: -28, rate: .08, vary: 1.5 },
  stubble_spit:  { bus: 'fire',   lufs: -39, ref: 2.5, far: 40, rate: .15, vary: 4,   gap: .03 },
  stubble_flare: { bus: 'fire',   lufs: -27, ref: 3,   far: 60, rate: .1,  vary: 2,   wet: .05, gap: .5 },
  post_creak:    { bus: 'detail', lufs: -32, ref: 3,   far: 40, rate: .1,  vary: 2.5, wet: .04, gap: 1.6 },
  rope_tap:      { bus: 'detail', lufs: -36, ref: 3,   far: 35, rate: .12, vary: 4,   wet: .04, gap: .14 },
  wheel_turn:    { bus: 'detail', lufs: -33, ref: 3,   far: 45, rate: .07, vary: 2,   wet: .04, gap: 5 },
  straw_skitter: { bus: 'detail', lufs: -38, ref: 3,   far: 25, rate: .1,  vary: 3,   gap: .5 },
  shutter_bang:  { bus: 'detail', lufs: -34, ref: 40,  far: 400,rate: .08, vary: 2.5, wet: .3,  gap: 1.5 },
  far_crow:      { bus: 'detail', lufs: -38, ref: 30,  far: 300,rate: .06, vary: 2.5, wet: .3,  gap: 2 },
  step_earth:    { bus: 'feet',   lufs: -34, ref: 4,   far: 30, rate: .06, vary: 1.5 },
  step_litter:   { bus: 'feet',   lufs: -33, ref: 4,   far: 30, rate: .06, vary: 1.5 },   // wet leaves on the road; and mud: both have no old sound (GROWN)
  step_mud:      { bus: 'feet',   lufs: -33, ref: 4,   far: 30, rate: .06, vary: 1.5 },
  step_stubble:  { bus: 'feet',   lufs: -34, ref: 4,   far: 30, rate: .06, vary: 1.5 },
  step_straw:    { bus: 'feet',   lufs: -35, ref: 4,   far: 30, rate: .06, vary: 1.5 },
  step_ash:      { bus: 'feet',   lufs: -36, ref: 4,   far: 30, rate: .06, vary: 1.5 },
  roll_earth:    { bus: 'feet',   lufs: -25, ref: 4,   far: 40, rate: .05, vary: 1,   wet: .05 },
  slide_earth:   { bus: 'feet',   lufs: -26, ref: 4,   far: 40, rate: .05, vary: 1,   wet: .05 },
  fall_earth:    { bus: 'feet',   lufs: -21, ref: 5,   far: 50, rate: .05, vary: 1,   wet: .1 },
  rise_earth:    { bus: 'feet',   lufs: -30, ref: 4,   far: 40, rate: .05, vary: 1 },
  drag_straw:    { bus: 'feet',   lufs: -39, ref: 3,   far: 25, rate: .08, vary: 2 },
  // the glassworks
  roof_gust:     { bus: 'wind',   lufs: -30, rate: .07, vary: 1.5 },
  far_thunder:   { bus: 'wind',   lufs: -34, rate: .06, vary: 2,   gap: 45 },
  kiln_tick:     { bus: 'fire',   lufs: -38, ref: 2.5, far: 50, rate: .14, vary: 4,   wet: .3,  gap: .07 },
  kiln_settle:   { bus: 'fire',   lufs: -33, ref: 3.5, far: 60, rate: .1,  vary: 2,   wet: .4,  gap: 5 },
  drop_sizzle:   { bus: 'fire',   lufs: -38, ref: 3,   far: 45, rate: .14, vary: 3.5, wet: .25, gap: .12 },
  steam_puff:    { bus: 'fire',   lufs: -38, ref: 3,   far: 45, rate: .1,  vary: 2.5, wet: .25, gap: 3 },
  beam_drip:     { bus: 'detail', lufs: -37, ref: 2.5, far: 45, rate: .1,  vary: 3,   wet: .35, gap: .05 },
  glass_drop:    { bus: 'detail', lufs: -40, ref: 2.5, far: 40, rate: .14, vary: 3.5, wet: .3,  gap: .2 },
  shard_slide:   { bus: 'detail', lufs: -35, ref: 3,   far: 45, rate: .1,  vary: 3,   wet: .35, gap: 2 },
  bottle_roll:   { bus: 'detail', lufs: -35, ref: 3,   far: 45, rate: .08, vary: 2,   wet: .35, gap: 6 },
  slate_shift:   { bus: 'detail', lufs: -34, ref: 5,   far: 60, rate: .1,  vary: 2.5, wet: .35, gap: 3 },
  pipe_shift:    { bus: 'detail', lufs: -36, ref: 3,   far: 45, rate: .1,  vary: 2.5, wet: .3,  gap: 2 },
  step_brick:    { bus: 'feet',   lufs: -34, ref: 4,   far: 40, rate: .06, vary: 1.5, wet: .16 },
  step_puddle:   { bus: 'feet',   lufs: -33, ref: 4,   far: 40, rate: .06, vary: 1.5, wet: .16 },
  step_shards:   { bus: 'feet',   lufs: -30, ref: 4,   far: 45, rate: .07, vary: 1.5, wet: .2 },
  step_grind:    { bus: 'feet',   lufs: -35, ref: 4,   far: 40, rate: .08, vary: 2.5, wet: .16 },
  step_sand:     { bus: 'feet',   lufs: -35, ref: 4,   far: 35, rate: .06, vary: 1.5, wet: .1 },
  roll_brick:    { bus: 'feet',   lufs: -25, ref: 4,   far: 40, rate: .05, vary: 1,   wet: .2 },
  slide_brick:   { bus: 'feet',   lufs: -26, ref: 4,   far: 40, rate: .05, vary: 1,   wet: .2 },
  fall_brick:    { bus: 'feet',   lufs: -21, ref: 5,   far: 50, rate: .05, vary: 1,   wet: .25 },
  rise_brick:    { bus: 'feet',   lufs: -29, ref: 4,   far: 40, rate: .05, vary: 1,   wet: .16 },
  drag_wet:      { bus: 'feet',   lufs: -40, ref: 3,   far: 25, rate: .08, vary: 2,   wet: .1 },
  glass_flask:   { bus: 'detail', lufs: -27, ref: 4,   far: 60, rate: .07, vary: 1.5, wet: .3 },
  glass_bottle:  { bus: 'detail', lufs: -24, ref: 4,   far: 60, rate: .06, vary: 1.5, wet: .3 },
  glass_carboy:  { bus: 'detail', lufs: -19, ref: 5,   far: 80, rate: .05, vary: 1,   wet: .35 },
  glass_rack:    { bus: 'detail', lufs: -17, ref: 6,   far: 90, rate: .04, vary: .5,  wet: .35, gap: .3 },
  shard_scatter: { bus: 'detail', lufs: -28, ref: 4,   far: 50, rate: .08, vary: 2,   wet: .3,  gap: .06 },
  // the reliquary ossuary
  earth_settle:  { bus: 'wind',   lufs: -37, ref: 6,   far: 60, rate: .08, vary: 2,   gap: 6 },
  grit_fall:     { bus: 'detail', lufs: -43, ref: 2.5, far: 30, rate: .1,  vary: 3,   wet: .25, gap: .4 },
  bone_shift:    { bus: 'detail', lufs: -40, ref: 3,   far: 35, rate: .1,  vary: 3,   wet: .3,  gap: .8 },
  root_creak:    { bus: 'detail', lufs: -42, ref: 3.5, far: 35, rate: .08, vary: 2,   wet: .3,  gap: 4 },
  lamp_tick:     { bus: 'fire',   lufs: -48, ref: 2,   far: 25, rate: .12, vary: 4,   wet: .2,  gap: .06 },
  lamp_breath:   { bus: 'fire',   lufs: -44, ref: 2,   far: 25, rate: .1,  vary: 3,   wet: .2,  gap: .3 },
  glass_tick:    { bus: 'detail', lufs: -47, ref: 2,   far: 25, rate: .12, vary: 3.5, wet: .25, gap: .15 },
  moth_jar:      { bus: 'detail', lufs: -44, ref: 2,   far: 22, rate: .08, vary: 2,   wet: .15, gap: 2 },
  step_tile:     { bus: 'feet',   lufs: -35, ref: 4,   far: 30, rate: .06, vary: 1.5, wet: .20 },
  step_dust:     { bus: 'feet',   lufs: -38, ref: 4,   far: 30, rate: .06, vary: 1.5, wet: .13 },
  step_bone:     { bus: 'feet',   lufs: -35, ref: 4,   far: 30, rate: .09, vary: 2.5, wet: .18 },
  step_bone_snap:{ bus: 'feet',   lufs: -32, ref: 4,   far: 30, rate: .08, vary: 1.5, wet: .20 },
  step_glass:    { bus: 'feet',   lufs: -36, ref: 4,   far: 30, rate: .08, vary: 2.5, wet: .16 },
  step_glass_crack:{bus: 'feet',  lufs: -33, ref: 4,   far: 30, rate: .07, vary: 1.5, wet: .18 },
  roll_tile:     { bus: 'feet',   lufs: -26, ref: 4,   far: 40, rate: .05, vary: 1,   wet: .20 },
  slide_tile:    { bus: 'feet',   lufs: -27, ref: 4,   far: 40, rate: .05, vary: 1,   wet: .20 },
  fall_tile:     { bus: 'feet',   lufs: -22, ref: 5,   far: 50, rate: .05, vary: 1,   wet: .21 },
  rise_tile:     { bus: 'feet',   lufs: -30, ref: 4,   far: 40, rate: .05, vary: 1,   wet: .16 },
  drag_dry:      { bus: 'feet',   lufs: -42, ref: 3,   far: 25, rate: .08, vary: 2,   wet: .10 },
  glass_belljar: { bus: 'detail', lufs: -21, ref: 4,   far: 60, rate: .06, vary: 1.5, wet: .35 },
  reliquary_break:{bus: 'detail', lufs: -22, ref: 4,   far: 60, rate: .06, vary: 1.5, wet: .35 },
  bone_collapse: { bus: 'detail', lufs: -19, ref: 5,   far: 60, rate: .05, vary: 1,   wet: .35, gap: .2 },
  bone_scatter:  { bus: 'detail', lufs: -29, ref: 4,   far: 45, rate: .09, vary: 2,   wet: .3,  gap: .06 },
  glass_scatter: { bus: 'detail', lufs: -30, ref: 4,   far: 45, rate: .08, vary: 2,   wet: .3,  gap: .06 },
  // the red canyon court
  canyon_gust:    { bus: 'wind',   lufs: -25, rate: .07, vary: 1.5 },
  sand_gust:      { bus: 'wind',   lufs: -39, ref: 3, far: 40, rate: .1, vary: 2.5, gap: .8 },
  cloth_snap:     { bus: 'detail', lufs: -31, ref: 3, far: 45, rate: .1, vary: 3.5, wet: .16, gap: .12 },
  cloth_flap:     { bus: 'detail', lufs: -32, ref: 3, far: 45, rate: .09, vary: 2.5, wet: .08, gap: .9 },
  pole_creak:     { bus: 'detail', lufs: -36, ref: 3, far: 35, rate: .09, vary: 2.5, wet: .05, gap: 1.8 },
  wood_tick:      { bus: 'detail', lufs: -42, ref: 2.5, far: 28, rate: .12, vary: 4, wet: .08, gap: .15 },
  pebble_fall:    { bus: 'detail', lufs: -38, ref: 5, far: 70, rate: .1, vary: 3, wet: .4, gap: 3 },
  rock_far:       { bus: 'detail', lufs: -39, ref: 30, far: 300, rate: .08, vary: 2, wet: .7, gap: 15 },
  vulture_grunt:  { bus: 'detail', lufs: -37, ref: 3.5, far: 45, rate: .07, vary: 2.5, wet: .1, gap: 3 },
  vulture_hiss:   { bus: 'detail', lufs: -34, ref: 3, far: 35, rate: .07, vary: 2, wet: .08, gap: 3.5 },
  vulture_shake:  { bus: 'detail', lufs: -41, ref: 2.5, far: 25, rate: .08, vary: 3, wet: .04, gap: 2 },
  vulture_up:     { bus: 'detail', lufs: -25, ref: 4, far: 60, rate: .05, vary: 1.5, wet: .16, gap: .1 },
  vulture_land:   { bus: 'detail', lufs: -30, ref: 3.5, far: 45, rate: .05, vary: 1.5, wet: .1, gap: .1 },
  step_drift:     { bus: 'feet',   lufs: -36, ref: 4, far: 30, rate: .06, vary: 1.5, wet: .01 },
  step_paving:    { bus: 'feet',   lufs: -35, ref: 4, far: 30, rate: .06, vary: 1.5, wet: .04 },
  step_slab:      { bus: 'feet',   lufs: -34, ref: 4, far: 30, rate: .06, vary: 1.5, wet: .06 },
  step_rubble:    { bus: 'feet',   lufs: -35, ref: 4, far: 30, rate: .09, vary: 2.5, wet: .05 },
  step_rubble_slip: { bus: 'feet',   lufs: -32, ref: 4, far: 30, rate: .08, vary: 1.5, wet: .08 },
  roll_court:     { bus: 'feet',   lufs: -25, ref: 4, far: 40, rate: .05, vary: 1, wet: .08 },
  slide_court:    { bus: 'feet',   lufs: -26, ref: 4, far: 40, rate: .05, vary: 1, wet: .07 },
  fall_court:     { bus: 'feet',   lufs: -21, ref: 5, far: 50, rate: .05, vary: 1, wet: .14 },
  roll_drift:     { bus: 'feet',   lufs: -26, ref: 4, far: 40, rate: .05, vary: 1, wet: .04 },
  slide_drift:    { bus: 'feet',   lufs: -27, ref: 4, far: 40, rate: .05, vary: 1, wet: .03 },
  fall_drift:     { bus: 'feet',   lufs: -22, ref: 5, far: 50, rate: .05, vary: 1, wet: .08 },
  rise_court:     { bus: 'feet',   lufs: -30, ref: 4, far: 40, rate: .05, vary: 1, wet: .04 },
  drag_court:     { bus: 'feet',   lufs: -42, ref: 3, far: 25, rate: .08, vary: 2 },
  jar_small:      { bus: 'detail', lufs: -24, ref: 4, far: 70, rate: .07, vary: 1.5, wet: .22 },
  jar_big:        { bus: 'detail', lufs: -20, ref: 5, far: 90, rate: .06, vary: 1.5, wet: .28 },
  clay_scatter:   { bus: 'detail', lufs: -30, ref: 4, far: 45, rate: .09, vary: 2, wet: .08, gap: .06 },
  wood_splinter:  { bus: 'detail', lufs: -24, ref: 4, far: 70, rate: .08, vary: 1.5, wet: .22 },
  wagon_break:    { bus: 'detail', lufs: -17, ref: 6, far: 120, rate: .05, vary: 1, wet: .34, gap: .2 },
  awning_fall:    { bus: 'detail', lufs: -21, ref: 5, far: 80, rate: .05, vary: 1, wet: .2, gap: .2 },
  stall_break:    { bus: 'detail', lufs: -17, ref: 6, far: 120, rate: .05, vary: 1, wet: .32, gap: .2 },
  // the ringers' gallery. The clock hardly varies: a machine does not
  clock_tick:    { bus: 'detail', lufs: -24.5, ref: 6.5, far: 90, rate: .006, vary: .6, wet: .28 },
  clock_tock:    { bus: 'detail', lufs: -24, ref: 6.5, far: 90, rate: .006, vary: .6, wet: .28 },
  clock_ratchet: { bus: 'detail', lufs: -25, ref: 6.5, far: 90, rate: .03, vary: 1,  wet: .28 },
  rope_creak:    { bus: 'detail', lufs: -33, ref: 5,   far: 50, rate: .08, vary: 2.5, wet: .25, gap: .42 },
  body_brushed:  { bus: 'detail', lufs: -33, ref: 3,   far: 35, rate: .08, vary: 2,   wet: .15, gap: .25 },
  body_struck:   { bus: 'detail', lufs: -25, ref: 4,   far: 45, rate: .06, vary: 1.5, wet: .2,  gap: .1 },
  body_knocks:   { bus: 'detail', lufs: -28, ref: 4,   far: 50, rate: .07, vary: 2,   wet: .28, gap: .2 },
  timber_settle: { bus: 'detail', lufs: -40, ref: 6,   far: 60, rate: .08, vary: 2.5, wet: .45, gap: 5 },
  step_plank:    { bus: 'feet',   lufs: -32, ref: 4,   far: 40, rate: .05, vary: 1.5, wet: .14 },
  plank_creak:   { bus: 'feet',   lufs: -38, ref: 4,   far: 30, rate: .08, vary: 2.5, wet: .14, gap: 1.4 },
};
const SURFACE = { snow: 'step_snow', deepsnow: 'step_deepsnow', wetstone: 'step_wetstone', stone: 'step_stone', water: 'step_water' };
const SPLASH = { roll: 'roll_water', slide: 'slide_water', fall: 'fall_water', rise: 'rise_water', drag: 'drag_water' };
const DETAIL = { gutter: 'candle_gutter', wax: 'wax_tick', drown: 'candle_drown', clump: 'snow_clump', grit: 'stone_grit', settle: 'stone_settle' };
import { held } from './unheard.js';
const EVERYWHERE = new Set(['boot_leather']);
// HIS STEPS OUT OF THE PASSAGES OF ONE WALKER (snd/steps/, made by tools/vista/sound/steps/steps.py): which of the old sets a ground takes the place of, and how loud he walks, runs and sprints on it. Each gait has recordings of its own, and each of his two feet (a, b).
// The loudness is that of the loudest twentieth of a second. A ground whose set is held back (unheard.js) keeps the old one.
const STRIDES = { stone: { was: 'step_stone', walk: -32, run: -32, sprint: -31.6 }, boards: { was: 'step_plank', walk: -31.5, run: -33.4, sprint: -31.6 }, sand: { was: 'step_drift', walk: -34, run: -34, sprint: -33.2 }, paving: { was: 'step_paving', walk: -33, run: -33, sprint: -34.4 }, slab: { was: 'step_slab', walk: -32.5, run: -32.5, sprint: -33 }, snow: { was: 'step_snow', walk: -31.5, run: -31.5, sprint: -31 }, deepsnow: { was: 'step_deepsnow', walk: -32.5, run: -32.5, sprint: -32 }, tile: { was: 'step_tile', walk: -32, run: -32, sprint: -33.6 }, wetstone: { was: 'step_wetstone', walk: -32, run: -32, sprint: -31.5 }, brick: { was: 'step_brick', walk: -32, run: -32, sprint: -32.5 }, earth: { was: 'step_earth', walk: -34, run: -34, sprint: -33.5 }, rubble: { was: 'step_rubble', walk: -33, run: -33, sprint: -32.5 }, bone: { was: 'step_bone', walk: -33, run: -33, sprint: -32.5 }, glass: { was: 'step_glass', walk: -33.5, run: -33.5, sprint: -33 }, shards: { was: 'step_grind', walk: -32.5, run: -32.5, sprint: -32 }, kilnsand: { was: 'step_sand', walk: -34, run: -34, sprint: -33.5 }, litter: { was: 'step_litter', walk: -33, run: -33, sprint: -32.5 }, mud: { was: 'step_mud', walk: -33, run: -32.5, sprint: -32 } }, LENT = { tile: 'stone', litter: 'earth', mud: 'earth' };   // LENT: whose steps a ground has for a gait of its own that is held back (unheard.js: steps-<ground>-<gait>); any other ground keeps the old step there
for (const [n, s] of Object.entries(STRIDES)) for (const m of ['walk', 'run', 'sprint']) for (const f of 'ab') KIND[`${n}_${m}_${f}`] = { ...KIND[s.was], lufs: s[m], rate: .03, vary: 1, was: s.was };
const STRIDE = Object.fromEntries(Object.entries(STRIDES).map(([n, s]) => [s.was, n]));
// The first step onto loose stuff broke something, with a burst of its own; where the new steps are in, it is one of them, a little firmer: his own weight makes the difference, not an explosion
const FRESH = { step_shards: 'step_grind', step_bone_snap: 'step_bone', step_glass_crack: 'step_glass', step_rubble_slip: 'step_rubble' };
const SOIL = { earth: 'step_earth', stubble: 'step_stubble', straw: 'step_straw', ash: 'step_ash' };
const TUMBLE = { roll: 'roll_earth', slide: 'slide_earth', fall: 'fall_earth', rise: 'rise_earth', drag: 'drag_straw' };
const LOOSE = { creak: 'post_creak', rope: 'rope_tap', wheel: 'wheel_turn', skitter: 'straw_skitter', shutter: 'shutter_bang', crow: 'far_crow', flare: 'stubble_flare', spit: 'stubble_spit' };
const FLOOR = { brick: 'step_brick', puddle: 'step_puddle', shards: 'step_shards', sand: 'step_sand' };
const TOPPLE = { roll: 'roll_brick', slide: 'slide_brick', fall: 'fall_brick', rise: 'rise_brick', drag: 'drag_wet' };
const RUIN = { shard: 'shard_slide', bottle: 'bottle_roll', slate: 'slate_shift', pipes: 'pipe_shift', tick: 'kiln_tick', settle: 'kiln_settle', sizzle: 'drop_sizzle', puff: 'steam_puff', thunder: 'far_thunder' };
const GLASS = { flask: 'glass_flask', bottle: 'glass_bottle', carboy: 'glass_carboy', rack: 'glass_rack', scatter: 'shard_scatter' };
const TILES = { tile: 'step_tile', dust: 'step_dust', bone: 'step_bone', glass: 'step_glass' };
const TUMULT = { roll: 'roll_tile', slide: 'slide_tile', fall: 'fall_tile', rise: 'rise_tile', drag: 'drag_dry' };
const TOMB = { earth: 'earth_settle', grit: 'grit_fall', shift: 'bone_shift', creak: 'root_creak', tick: 'lamp_tick', breath: 'lamp_breath', glass: 'glass_tick', moth: 'moth_jar' };
const RELIC = { belljar: 'glass_belljar', reliquary: 'reliquary_break', bones: 'bone_collapse', splinters: 'bone_scatter', scatter: 'glass_scatter' };
const SANDS = { sand: 'step_drift', paving: 'step_paving', slab: 'step_slab', rubble: 'step_rubble', earth: 'step_earth', litter: 'step_litter', mud: 'step_mud', boards: 'step_plank', wetstone: 'step_wetstone' };
const GROWN = ['earth', 'litter', 'mud', 'boards', 'wetstone'];      // what lies under his boots only in the open country (PLACES: green)
const SPRAWL = { roll: 'roll_court', slide: 'slide_court', fall: 'fall_court', rise: 'rise_court', drag: 'drag_court' };
const SINK = { ...SPRAWL, roll: 'roll_drift', slide: 'slide_drift', fall: 'fall_drift' };
const HEAT = { snap: 'cloth_snap', flap: 'cloth_flap', creak: 'pole_creak', tick: 'wood_tick', pebble: 'pebble_fall', rock: 'rock_far', grunt: 'vulture_grunt', hiss: 'vulture_hiss', shake: 'vulture_shake' };
const WARES = { jar: 'jar_small', bigjar: 'jar_big', sherds: 'clay_scatter', splinter: 'wood_splinter', wagon: 'wagon_break', awning: 'awning_fall', stall: 'stall_break' };
const TOWER = { clock_tick: 'clock_tick', clock_tock: 'clock_tock', clock_ratchet: 'clock_ratchet', rope_creak: 'rope_creak', body_brushed: 'body_brushed', body_struck: 'body_struck', body_knocks: 'body_knocks', settle: 'timber_settle' };
// The floor of the court from above, one letter a square metre, the first at x -15, z -15: s sand, p sandy paving, . slab. Read from the sand the court was built with.
const COURT = 'ssssssssssp.pp.ssspssssssssppss ssssssssss.pssspsspssssspssppp. sssssssssssssssssssssssssssss.p sssssspsppspppsssssss.sssssssss sssssssspsp...pssspps.pp.pppsss sssssssssp.....ppsss........pss ssssssssp.p.p....pp.........pss ssssssssss...p....pp...pssp.sss sssssssssp..........p...psspsss ssssssssppssssp....ps...ppp.pss sssssssp..sspssp............pss sssspps..................pppsss sppp..p....................psss ss.........................psss ssp........................psss sssssp.....................ssss sssssss..........p........p.sss ssssssss.........p........sppss ssssssssspp...............p.pss sssssssssp...............psppss sssssssssssp.p.p.........pp.sss ssssspssssssp..psp.......pspsss ssssspsssssssssssp......ppsssss sssssp.sssssssp..p...pspsssssss sssssp.....pppp.pp...psssssssss ssppp..p.......psp......pssssss ssssssssssssss.pspppssspsssssss sssssssssssssssssssssssssssssss sssssssssssspppssssssssssssssss sssssssssssssssssssssssssssssss sssssssssssssssssssssssssssssss'.split(' ');
// What the hours do there. h: hour; wind: dB on the wind; tick: how busily wood ticks; night: 0 day, 1 night
const HOURS = [[0, -5, .1, 1], [4.6, -7, .05, 1], [6.5, -5, .1, .6], [8, -3, .5, 0], [10.5, -4, 1, 0], [12.2, -9, 1.5, 0], [13.6, -9, 1.6, 0], [15.5, -2, 1.2, 0], [17.5, 2, .9, 0], [19, 2.5, 1.3, .25], [20.6, 0, 1.1, .8], [22.5, -4, .3, 1], [24, -5, .1, 1]];
// Places that are not the shrine: which folder, which of the shrine's sounds they also use, and how much of those goes into their reverb.
const PLACES = {
  choir: { dir: 'choir/', keep: ['fire', 'fire_roar', 'fire_pop', 'step_stone', 'step_wetstone'], wet: { step_stone: .45, step_wetstone: .45, fire_pop: .45 }, fire: .25 },
  field: { dir: 'field/', keep: ['fire', 'fire_roar', 'fire_pop', 'wings'], wet: { fire_pop: 0, wings: .1 }, open: true },   // open: no walls, so the echo of a far sound is as faint as the sound
  glassworks: { dir: 'glassworks/', keep: ['fire', 'fire_roar', 'fire_pop'], wet: { fire_pop: .3 }, fire: .15 },
  ossuary: { dir: 'ossuary/', keep: ['fire', 'fire_roar', 'fire_pop'], wet: { fire_pop: .25 }, fire: .15 },
  ringers: { dir: 'ringers/', keep: ['fire', 'fire_roar', 'fire_pop', 'step_stone'], wet: { fire_pop: .14, step_stone: .2 }, fire: .08 },
  court: { dir: 'court/', keep: ['fire', 'fire_roar', 'fire_pop'], wet: { fire_pop: .02 }, fire: .02, open: true },
  shore: { dir: 'court/', keep: ['fire', 'fire_roar', 'fire_pop'], more: ['choir/', /^(step|roll|slide|fall|rise|drag)_water/], wet: { fire_pop: .02, step_water: .03, step_water_run: .03, roll_water: .05, slide_water: .05, fall_water: .08, rise_water: .04, drag_water: .02 }, fire: .02, open: true },   // the sand of the court and, where he wades, the water of the choir
};
PLACES.green = { ...PLACES.shore, grown: true };      // the open country (world.html): the shore's grounds, and earth, wet leaves and mud
const MAX_VOICES = 30, FIRE_SLOTS = 4, SECTORS = 8;
const LIFT = 4.5; // dB on everything: the one number to turn if the whole scene should be louder or quieter

export function createSound({ base = 'snd/', volume = 1, auto = true, bridge, alcove, place: where = 'shrine', room } = {}) {
  if (!base.endsWith('/')) base += '/';
  const root = new URL(base, document.baseURI).href;
  const bridgeAt = point(bridge?.pos) || { x: 0, y: 0, z: 0 }, bridgeR = bridge?.radius ?? 4;
  const alcoveAt = point(alcove?.pos), alcoveR = alcove?.radius ?? 3.5;

  const inside = PLACES[where] || null;    // null: the shrine
  if (!inside && where !== 'shrine') console.warn('[sound] no such place:', where);
  const field = where === 'field';
  const works = where === 'glassworks';
  const tomb = where === 'ossuary';
  const court = where === 'court' || where === 'shore' || where === 'green';
  const loft = where === 'ringers';
  const pit = inside && (field ? ground : works ? hall : tomb ? vault : court ? yard : loft ? gallery : chamber)(room || {});

  let ctx = null, reading = null, starting = null, ready = false, dead = false, muted = false;
  let master, limiter, busses, echo, taps, door;
  const groups = {};             // name -> [{buffer, name}]
  const loops = {};              // name -> {buffer, start, end}
  const bags = {}, last = {}, played = {}, voices = new Set();
  const layer = {}, fireSlots = [];
  const live = { gust: 0, strength: 0, shelter: 0, crevasse: 0, fire: 0 };
  let ear = { x: 0, y: 0, z: 0 }, right = { x: 1, z: 0 }, toward = { x: 1, z: 0 };
  let armed = true, sinceGust = 99, tick = 0, foot = 1, unblock = null;
  const stride = { gait: 'walk', side: 1 };   // how he goes just now, and on which foot
  const owned = {};              // detail kinds the game drives itself
  const wait = { drip: rnd(1, 4), snowslide: rnd(18, 45), crack: rnd(12, 40), crow: rnd(15, 50) };

  // Fetching needs no click, so it begins at once; decoding waits for start().
  const list = dir => fetch(root + dir + 'sounds.json').then(r => {
    if (!r.ok) throw new Error('sounds.json ' + r.status);
    return r.json();
  });
  const wanted = !inside ? list('') : Promise.all([list(''), inside.dir ? list(inside.dir) : [], inside.more ? list(inside.more[0]) : []]).then(([a, b, c]) => [...a.filter(s => inside.keep.includes(s.group) || EVERYWHERE.has(s.group)), ...b.map(s => ({ ...s, file: inside.dir + s.file })), ...c.filter(s => inside.more[1].test(s.group)).map(s => ({ ...s, file: inside.more[0] + s.file }))]);
  // the new steps, for the grounds this place has and that are not held back: they come in the place of the old
  const trodden = wanted.then(async L => {
    const on = Object.keys(STRIDES).filter(n => !held('steps-' + n) && (L.some(s => s.group === STRIDES[n].was) || inside?.grown && GROWN.includes(n)) || held('steps-' + n) && LENT[n] && inside?.grown); if (!on.length) return L;
    const S = await list('steps/').catch(() => []), of = (n, m) => held(`steps-${n}-${m}`) || held('steps-' + n) ? LENT[n] : n, gone = new Set(), more = [];
    for (const n of on) {
      const G = ['walk', 'run', 'sprint'].map(m => S.filter(s => of(n, m) && s.group.startsWith(`${of(n, m)}_${m}_`)).map(s => ({ ...s, group: `${n}_${m}${s.group.slice(-2)}`, file: 'steps/' + s.file })));
      more.push(...G.flat()); if (G.every(g => g.length)) gone.add(STRIDES[n].was);
    }
    return [...L.filter(s => !gone.has(s.group)), ...more];
  });
  const files = trodden.then(list => Promise.all(list.map(async s => {
    try {
      const r = await fetch(root + s.file);
      if (!r.ok) throw new Error(r.status);
      return { ...s, bytes: await r.arrayBuffer() };
    } catch (e) { console.warn('[sound] missing', s.file, e.message); return null; }
  }))).catch(e => { console.warn('[sound] no sounds:', e.message); return []; });

  // ---- the mixing desk -------------------------------------------------------------------------------------------

  function gainNode(v, to) { const g = ctx.createGain(); g.gain.value = v; if (to) g.connect(to); return g; }
  function glide(param, v, tau) { if (Number.isFinite(v)) param.setTargetAtTime(v, ctx.currentTime, tau); }

  function desk() {
    // Slow, soft limiter. The browser's compressor adds make-up gain of its own; `trim` takes it out again.
    limiter = ctx.createDynamicsCompressor();
    limiter.threshold.value = -9; limiter.knee.value = 6; limiter.ratio.value = 20; limiter.attack.value = .004; limiter.release.value = .28;
    const trim = gainNode(dB(-5.2), null);
    master = gainNode(0, limiter);
    // The way out of the page, for the storm and for a fight's own player (fight-snd.js) alike: each has a limiter, but the two together can pass 1. Up to .8 nothing is changed, above it bends softly and never passes .98.
    door = ctx.createWaveShaper(); const half = gainNode(.5, door), C = new Float32Array(8193);
    for (let i = 0; i < C.length; i++) { const x = (i / 4096 - 1) * 2, a = Math.abs(x); C[i] = a < .8 ? x : Math.sign(x) * (.8 + .18 * Math.tanh((a - .8) / .18)); }
    door.curve = C; door.connect(ctx.destination); door.into = half;
    limiter.connect(trim).connect(half);
    busses = {}; taps = {};
    for (const [b, v] of Object.entries({ wind: 1, fire: 1, detail: 1, feet: 1, echo: .8 })) {
      busses[b] = gainNode(v, master);
      const a = taps[b] = ctx.createAnalyser(); a.fftSize = 8192; busses[b].connect(a);
    }
    const out = taps.out = ctx.createAnalyser(); out.fftSize = 8192; trim.connect(out);

    if (court) { echo = gainNode(1, null); busses.echo.gain.value = 1; return; }      // two echoes behind one door, see start()
    if (inside) { echo = ctx.createConvolver(); echo.normalize = false; echo.connect(busses.echo); return; } // its room comes with the recordings, see start()

    // The gorge: a few late slaps off the far wall and a dark tail. Made of noise, so it has no note of its own.
    const n = Math.floor(ctx.sampleRate * 3.2), ir = ctx.createBuffer(2, n, ctx.sampleRate);
    for (let c = 0; c < 2; c++) {
      const d = ir.getChannelData(c); let lp = 0;
      const slaps = [.11, .23, .37, .52, .81].map(t => [t + rnd(0, .03), rnd(.5, 1) * Math.exp(-t * 1.6)]);
      for (let i = 0; i < n; i++) {
        const t = i / ctx.sampleRate; let e = .16 * Math.exp(-t * 1.9) * smooth(t / .12);
        for (const [s, a] of slaps) if (t > s) e += a * Math.exp(-(t - s) * 42);
        lp += (Math.random() * 2 - 1 - lp) * mix(.5, .05, clamp(t / 1.6));
        d[i] = lp * e * clamp((3.2 - t) * 4);
      }
    }
    echo = ctx.createConvolver(); echo.buffer = ir; echo.connect(busses.echo);
  }

  // ---- where things are --------------------------------------------------------------------------------------------

  function place(pos, ref, far) {
    if (!pos) return { d: 0, gain: 1, cut: 20000, pan: 0 };
    const dx = pos.x - ear.x, dy = pos.y - ear.y, dz = pos.z - ear.z, d = Math.hypot(dx, dy, dz);
    const past = Math.max(0, d - ref);
    const side = dx * right.x + dz * right.z, veil = loft ? behind(pos) : 1;      // veil: how much a wall between leaves of it
    return {
      d, veil, gain: veil * ref / (ref + past) * (1 - smooth((d - far * .6) / (far * .4))),
      cut: Math.max(700, 20000 * veil * veil * Math.exp(-past / 16)),      // air takes the top off first
      pan: clamp(side / (Math.hypot(dx, dz) + 3), -1, 1) * .85, // never hard left or right, and centred when close
    };
  }

  // ---- playing one recording ---------------------------------------------------------------------------------------

  // A shuffled bag per group: every variation is heard before one comes back, and never twice in a row.
  function pick(name) {
    const g = groups[name]; if (!g?.length) return null;
    const b = bags[name] ||= { left: [], last: -1 };
    if (!b.left.length) {
      b.left = g.map((_, i) => i).sort(() => Math.random() - .5);
      if (g.length > 1 && b.left.at(-1) === b.last) b.left.unshift(b.left.pop());
    }
    return g[b.last = b.left.pop()];
  }

  function play(name, { pos = null, level = 1, delay = 0, rate = 1, pan = 0, sweep = 0, into = null } = {}) {
    if (!ready || dead || ctx.state !== 'running' || !(level > 0)) return null;
    const k = KIND[name], now = ctx.currentTime;
    if (k.gap && now + delay - (last[name] ?? -99) < k.gap) return null;
    const at = place(pos, k.ref ?? 1, k.far ?? 1e9);
    if (at.gain < .004) return null;
    if (voices.size >= MAX_VOICES && k.bus !== 'feet') return null;
    const take = pick(name); if (!take) return null;
    last[name] = now + delay; played[name] = (played[name] || 0) + 1;

    const src = ctx.createBufferSource(); src.buffer = take.buffer;
    src.playbackRate.value = rate * (1 + rnd(-k.rate, k.rate));
    const lp = ctx.createBiquadFilter(); lp.type = 'lowpass'; lp.Q.value = .4; lp.frequency.value = Math.min(at.cut, ctx.sampleRate * .45);
    const g = gainNode(dB(k.lufs - take.lufs + rnd(-k.vary, k.vary)) * level * at.gain);
    const p = ctx.createStereoPanner(), side = clamp(at.pan + pan, -1, 1);
    p.pan.value = side;
    const secs = take.buffer.duration / src.playbackRate.value;
    if (sweep) { p.pan.setValueAtTime(clamp(side - sweep, -1, 1), now); p.pan.linearRampToValueAtTime(clamp(side + sweep, -1, 1), now + secs); }
    src.connect(lp).connect(g).connect(p).connect(into || busses[k.bus]);
    let send = null;
    const wet = inside ? inside.wet[name] ?? inside.wet[k.was] ?? k.wet : k.wet;
    // Between walls the echo of a far sound is as loud as that of a near one, so there the send makes up for most of the distance.
    if (wet) { send = gainNode(inside && !inside.open ? wet * Math.min(8, Math.pow(at.gain / (at.veil || 1), -.65)) : wet); g.connect(send); send.connect(echo); }
    voices.add(src);
    src.onended = () => { voices.delete(src); for (const x of [src, lp, g, p, send]) x?.disconnect(); };
    src.start(now + delay);
    return take.name;
  }

  // ---- things that sound all the time ------------------------------------------------------------------------------

  function loop(name, bus, rate = 1, wet = 0) {
    const l = loops[name]; if (!l) return null;
    const src = ctx.createBufferSource(); src.buffer = l.buffer; src.loop = true; src.loopStart = l.start; src.loopEnd = l.end; src.playbackRate.value = rate;
    const lp = ctx.createBiquadFilter(); lp.type = 'lowpass'; lp.Q.value = .3; lp.frequency.value = 8000;
    const g = gainNode(0), p = ctx.createStereoPanner();
    src.connect(lp).connect(g).connect(p).connect(busses[bus]);
    if (wet) g.connect(gainNode(wet, echo));
    src.start(0, l.start + Math.random() * (l.end - l.start));   // never the same opening twice
    return {
      set(level, cut, pan, tau = .25) { glide(g.gain, level * l.trim, tau); glide(lp.frequency, clamp(cut, 60, ctx.sampleRate * .45), tau); glide(p.pan, clamp(pan, -1, 1), tau); },
      stop() { src.stop(); },
    };
  }

  function begin() {
    if (field) {
      for (const [k, name, bus] of [['wind', 'field_wind', 'wind'], ['rush', 'wheat_rush', 'wind'], ['rattle', 'wheat_rattle', 'wind']]) layer[k] = loop(name, bus);
      // The line of fire is SECTORS arcs. Each sounds from its nearest point, so walking along the ring it stays beside him and slides past.
      for (let i = 0; i < SECTORS; i++) pit.arcs.push({ from: i / SECTORS * Math.PI * 2, heat: rnd(.4, 1), aim: 1, until: 0, crackle: loop('stubble_fire', 'fire', rnd(.94, 1.06)), roar: i % 2 ? null : loop('stubble_roar', 'fire', rnd(.92, 1.06)) });
      layer.gusts = gainNode(0, busses.wind);
      ready = true; setMaster(1.2); return;
    }
    if (works) {
      // Rain through an open roof has no place, rain on things has: `wet` is the hall around it.
      for (const [k, name, bus, wet] of [['open', 'rain_open', 'wind', 0], ['brick', 'rain_brick', 'wind', .12], ['puddle', 'rain_puddle', 'wind', .2], ['glass', 'rain_glass', 'wind', .25], ['timber', 'rain_timber', 'wind', .2], ['hiss', 'rain_kiln', 'fire', .2]]) layer[k] = loop(name, bus, 1, wet);
      pit.kilns.forEach((k, i) => { k.roar = loop('kiln_roar', 'fire', [1, .93, 1.06][i % 3] * rnd(.98, 1.02), .2); k.mouth = loop('kiln_mouth', 'fire', [1, 1.05, .94][i % 3] * rnd(.98, 1.02), .15); });
      layer.gusts = gainNode(0, busses.wind);
      ready = true; setMaster(1.2); return;
    }
    if (tomb) {
      for (const [k, name, bus, wet] of [['air', 'tomb_air', 'wind', 0], ['flames', 'lamp_bed', 'fire', .15], ['near', 'lamp_near', 'fire', .15], ['sift', 'root_sift', 'detail', .2]]) layer[k] = loop(name, bus, 1, wet);
      ready = true; setMaster(1.2); return;
    }
    if (court) {
      for (const [k, name, bus, wet] of [['air', 'court_air', 'wind', 0], ['wind', 'canyon_wind', 'wind', 0], ['arches', 'arcade_wind', 'wind', 0], ['sand', 'sand_blown', 'wind', 0], ['fall', 'sand_fall', 'detail', .03], ['luff', 'cloth_luff', 'detail', .04]]) layer[k] = loop(name, bus, 1, wet);
      layer.gusts = gainNode(0, busses.wind);
      ready = true; setMaster(1.2); return;
    }
    if (loft) {
      for (const [k, name, bus] of [['air', 'gallery_air', 'wind'], ['shutters', 'shutter_wind', 'wind']]) layer[k] = loop(name, bus);
      ready = true; setMaster(1.2); return;
    }
    if (inside) {
      for (const [k, name, bus, wet] of [['air', 'room_air', 'wind', 0], ['storm', 'room_storm', 'wind', .45], ['lap', 'water_lap', 'detail', .5], ['trickle', 'water_trickle', 'detail', .75], ['flames', 'candle_bed', 'fire', .4], ['sift', 'snow_sift', 'detail', .45]]) layer[k] = loop(name, bus, 1, wet);
      ready = true; setMaster(1.2); return;
    }
    layer.wind = loop('wind_base', 'wind');
    layer.spray = loop('wind_spindrift', 'wind');
    layer.gorge = loop('wind_crevasse', 'wind');
    layer.gusts = gainNode(0); layer.gustCut = ctx.createBiquadFilter(); layer.gustCut.type = 'lowpass'; layer.gustCut.Q.value = .3; layer.gustCut.frequency.value = 12000;
    layer.gusts.connect(layer.gustCut).connect(busses.wind);
    ready = true;
    setMaster(1.2); // the storm comes up instead of switching on
  }

  function setMaster(tau = .08) { if (master) { master.gain.cancelScheduledValues(ctx.currentTime); glide(master.gain, muted || document.hidden ? 0 : volume * volume * dB(LIFT), tau); } }

  function onHide() {
    if (!ctx || dead) return;
    setMaster(.05);
    if (document.hidden) setTimeout(() => { if (document.hidden && !dead) ctx.suspend(); }, 300);
    else ctx.resume();
  }

  function prepare() {
    if (dead || reading) return;
    ctx ||= new (window.AudioContext || window.webkitAudioContext)({ latencyHint: 'interactive' });
    if (!starting) ctx.suspend().catch(() => {}); // a browser that lets a page sound by itself must not begin here either
    desk();
    reading = files.then(list => Promise.all(list.filter(Boolean).map(read)));
  }

  async function read(s) {
    try {
      const buffer = await ctx.decodeAudioData(s.bytes); s.bytes = null;
      if (s.ir && court) { const c = ctx.createConvolver(); c.normalize = false; c.buffer = buffer; echo.connect(pit.echoes[s.group] = gainNode(0, c)); c.connect(gainNode(s.ir, busses.echo)); return; }
      if (s.ir) { echo.buffer = buffer; busses.echo.gain.value = s.ir; } // s.ir brings the room to unit gain between 250 and 4000 Hz, so `wet` is the true share of echo
      else if (s.loop) loops[s.group] = { buffer, start: s.loop[0], end: s.loop[1], trim: dB(-s.lufs) };
      else (groups[s.group] ||= []).push({ buffer, name: s.file, lufs: s.lufs });
    } catch (e) { if (!dead) console.warn('[sound] cannot decode', s.file, e.message); }
  }

  function start() {
    if (dead) return Promise.resolve();
    if (starting) { if (ctx.state === 'suspended' && !document.hidden) ctx.resume(); return starting; }
    prepare();
    ctx.resume();
    // If the browser did not accept this as a click, the next real one will do.
    unblock = () => { if (ctx.state === 'suspended' && !document.hidden) ctx.resume(); };
    addEventListener('pointerdown', unblock); addEventListener('keydown', unblock);
    document.addEventListener('visibilitychange', onHide);
    return starting = reading.then(() => { if (!dead) begin(); });
  }

  // ---- every frame -------------------------------------------------------------------------------------------------

  // True on average `perSecond` times a second, at moments that follow no pattern.
  const chance = (perSecond, dt) => Math.random() < 1 - Math.exp(-perSecond * dt);

  // Nearest things matter most and there can be dozens, so pick one by how loud it would be here.
  function busiest(list, key, far) {
    let total = 0, chosen = null;
    for (const it of list || []) {
      const pos = point(it?.pos), move = clamp(it?.[key]); if (!pos || move < .04) continue;
      const w = move * Math.max(0, 1 - Math.hypot(pos.x - ear.x, pos.y - ear.y, pos.z - ear.z) / far); if (!w) continue;
      total += w; if (Math.random() * total < w) chosen = { pos, move };
    }
    return chosen && { ...chosen, total };
  }

  function update(dt, state) {
    state ||= {};
    if (!ready || dead || ctx.state !== 'running') return;
    dt = clamp(dt, 0, .1);
    ear = point(state.listener) || ear;
    const r = state.right; if (r && Number.isFinite(r.x + r.z)) { const l = Math.hypot(r.x, r.z) || 1; right = { x: r.x / l, z: r.z / l }; }
    const w = state.wind || {}, blow = w.direction;
    if (typeof blow === 'number' && Number.isFinite(blow)) toward = { x: Math.cos(blow), z: Math.sin(blow) };
    else if (blow) { const q = point(blow), l = q && Math.hypot(q.x, q.z); if (l) toward = { x: q.x / l, z: q.z / l }; }
    const across = toward.x * right.x + toward.z * right.z;   // -1 blows to the left of the screen, 1 to the right
    const gust = clamp(w.gust), strength = clamp(w.strength ?? .5);
    live.gust += (gust - live.gust) * (1 - Math.exp(-dt / (gust > live.gust ? .25 : .9)));
    live.strength += (strength - live.strength) * (1 - Math.exp(-dt / .5));

    // Shelter of the alcove, and how near the gorge is.
    const fires = (state.fires || []).map(f => ({ pos: point(f?.pos), heat: clamp(f?.intensity) }));
    const lee = alcoveAt || fires.find(f => f.pos && f.heat > .05)?.pos;
    live.shelter = Number.isFinite(state.shelter) ? clamp(state.shelter)
      : lee ? 1 - smooth((Math.hypot(lee.x - ear.x, lee.y - ear.y, lee.z - ear.z) - alcoveR) / 4) : 0;
    live.crevasse = 1 - smooth((Math.hypot(bridgeAt.x - ear.x, bridgeAt.z - ear.z) - bridgeR) / 14);

    sinceGust += dt;
    if (inside) return (field ? meadow : works ? glassworks : tomb ? ossuary : court ? canyon : loft ? belfry : choir)(dt, state, gust, across, fires);
    if (gust < .18) armed = true;
    if (gust > .28 && (armed || (gust > .5 && sinceGust > 4.5))) {
      armed = false; sinceGust = 0;
      play('wind_gust', { sweep: .6 * across, into: layer.gusts });
    }

    if ((tick -= dt) <= 0) { tick = .05; mixLayers(across, fires); }

    burn(dt, fires, gust);

    // Iron, cloth. How often follows how much of it moves around you, how loud follows how much that one moves.
    const busy = 1 + live.gust;
    const c = busiest(state.chains, 'swing', 20);
    if (c) {
      if (chance(.32 * busy * Math.min(2, c.total), dt)) play('chain_creak', { pos: c.pos, level: mix(.35, 1, c.move) });
      if (c.move > .2 && chance(.5 * busy * Math.min(2, c.total), dt)) play('chain_clink', { pos: c.pos, level: mix(.25, 1, c.move) });
    }
    const b = busiest(state.ribbons, 'flutter', 14);
    if (b) {
      if (chance(.6 * Math.min(2, b.total), dt)) play('ribbon_flutter', { pos: b.pos, level: mix(.25, 1, b.move), rate: mix(.9, 1.1, b.move) });
      if (b.move > .5 && chance(.7 * b.move * Math.min(1.5, b.total), dt)) play('ribbon_snap', { pos: b.pos, level: mix(.3, 1, b.move) });
    }
    const l = busiest(state.lanterns, 'swing', 14);
    if (l && chance(.35 * Math.min(1.5, l.total), dt)) play('lantern_creak', { pos: l.pos, level: mix(.4, 1, l.move) });

    if (auto) details(dt, fires);
  }

  // Fire: small pops all the time, a flare when the wind gets into it.
  function burn(dt, fires, gust) {
    for (const f of fires) {
      if (!f.pos || f.heat < .05) continue;
      if (chance(.55 * f.heat * (1 + 2.5 * live.gust), dt)) play('fire_pop', { pos: f.pos, level: rnd(.5, 1) * mix(.6, 1, f.heat) });
      if (gust > .35 && chance(.5 * gust * f.heat, dt)) play('fire_flare', { pos: f.pos, level: mix(.45, 1, gust) * mix(.5, 1, f.heat) });
    }
  }

  // The numbers inside dB() are loudness in LUFS: what that layer alone would measure.
  function mixLayers(across, fires) {
    const s = live.strength, g = live.gust, lee = live.shelter;
    const open = mix(1, .5, lee);                            // the alcove takes the wind down and, more, its top
    layer.wind?.set(dB(mix(-38, -25, s) + 4 * g) * (s > .001 || g > .01 ? 1 : 0) * open, mix(2600, 13000, clamp(s * .6 + g * .6)) * mix(1, .16, lee), -.12 * across);
    layer.spray?.set(dB(mix(-50, -35, s) + 8 * g) * smooth((s + g) * 4) * mix(1, .25, lee), mix(6000, 16000, clamp(s + g)) * mix(1, .4, lee), .25 * across);
    layer.gorge?.set(dB(mix(-38, -28, clamp(s + .3 * g)) + 3 * g) * mix(.05, 1, live.crevasse) * mix(1, .6, lee), mix(350, 2200, live.crevasse), 0, .4);
    glide(layer.gusts.gain, g * mix(1, .5, lee), .12);
    glide(layer.gustCut.frequency, mix(14000, 2200, lee), .25);

    mixFires(fires);
  }

  function mixFires(fires, g = live.gust, held = 1) {      // g: how much wind gets at them, held: how high they burn
    live.fire = 0;
    for (let i = 0; i < Math.min(FIRE_SLOTS, fires.length); i++) {
      const f = fires[i], at = f.pos && place(f.pos, 1.6, 30);
      const on = at && f.heat > .02 ? Math.pow(f.heat, .7) * at.gain : 0;
      if (on && !fireSlots[i]) fireSlots[i] = { crackle: loop('fire', 'fire', 1 + rnd(-.03, .03), inside?.fire), roar: loop('fire_roar', 'fire', 1 + rnd(-.04, .04), inside?.fire) };
      const slot = fireSlots[i]; if (!slot) continue;
      live.fire = Math.max(live.fire, on);
      // Close by it is bright and crackling; far off only the low part is left.
      const near = at ? Math.exp(-Math.max(0, at.d - 1.6) / 5) : 0;
      slot.crackle?.set(on * held * dB(-25 + 2 * g), mix(1100, 17000, near), at?.pan || 0, .15);
      slot.roar?.set(on * held * dB(-29 + 9 * g), mix(260, 1500, clamp(near * .6 + g * .5)), (at?.pan || 0) * .6, .15);
    }
    for (let i = fires.length; i < fireSlots.length; i++) { fireSlots[i]?.crackle?.set(0, 1000, 0); fireSlots[i]?.roar?.set(0, 300, 0); }
  }

  // The rare things. Gaps are drawn from a long-tailed random spread, so there is no rhythm to notice.
  function details(dt, fires) {
    const again = (least, mean) => least + -Math.log(1 - Math.random()) * mean;
    const around = (a, b, y) => { const t = rnd(0, Math.PI * 2), d = rnd(a, b); return { x: ear.x + Math.cos(t) * d, y: ear.y + y, z: ear.z + Math.sin(t) * d }; };
    if (!owned.drip && (wait.drip -= dt) <= 0) {
      wait.drip = again(.35, 2.6);
      const hot = fires.filter(f => f.pos && f.heat > .15), f = hot[Math.floor(Math.random() * hot.length)];
      if (f) play('drip', { pos: { x: f.pos.x + rnd(-2.8, 2.8), y: f.pos.y, z: f.pos.z + rnd(-2.8, 2.8) } });
    }
    if (!owned.snowslide && (wait.snowslide -= dt * (1 + 2 * live.gust)) <= 0) { wait.snowslide = again(22, 40); play('snowslide', { pos: around(5, 16, 3) }); }
    if (!owned.crack && (wait.crack -= dt) <= 0) { wait.crack = again(28, 45); play('crack', { pos: { x: bridgeAt.x + rnd(-25, 25), y: bridgeAt.y - rnd(12, 35), z: bridgeAt.z + rnd(-25, 25) }, rate: rnd(.8, 1) }); }
    if (!owned.crow && (wait.crow -= dt) <= 0) { wait.crow = again(45, 70); crowAt(around(12, 34, 9), Math.random() < .35); }
  }

  function crowAt(pos, wings) {
    play('crow', { pos, level: rnd(.7, 1) });
    if (wings) play('wings', { pos, delay: rnd(1.4, 2.6) });
  }

  // ---- the Sunken Crypt Choir --------------------------------------------------------------------------------------

  function chamber(o) {
    const c = point(o.center) || { x: 0, y: 0, z: 0 }, radius = o.radius ?? 11, at = (x, y, z) => ({ x: c.x + x, y: c.y + y, z: c.z + z });
    const piers = (o.piers || []).map(point).filter(Boolean);
    if (!piers.length) for (let i = 0; i < 8; i++) piers.push(at(Math.sin(i * Math.PI / 4 + .2) * radius, 0, Math.cos(i * Math.PI / 4 + .2) * radius));
    const drips = (o.drips || []).map(d => ({ pos: point(d?.pos), onto: d?.onto, height: d?.height })).filter(d => d.pos);
    return { c, radius, piers, drips, window: point(o.window) || at(-6, 8, -8), shaft: point(o.shaft) || at(-1, 0, 0), since: 0, wait: { drip: .5, gutter: 2, wax: 1, clump: rnd(8, 20), grit: rnd(15, 40), settle: rnd(20, 60) } };
  }

  function choir(dt, state, gust, across, fires) {
    const candles = clamp(state.candles ?? 1), s = live.strength, g = live.gust;
    if (gust < .3) armed = true;
    if (gust > .45 && armed && pit.since <= 0) { armed = false; pit.since = rnd(7, 16); play('window_gust', { pos: pit.window, level: mix(.5, 1, gust) }); } // only now and then does one find the window
    pit.since -= dt;

    if ((tick -= dt) <= 0) {
      tick = .05;
      const dx = ear.x - pit.c.x, dz = ear.z - pit.c.z, off = Math.hypot(dx, dz), edge = clamp(1 - (pit.radius - off) / pit.radius), wall = clamp((dx * right.x + dz * right.z) / pit.radius, -1, 1);
      const pier = Math.max(...pit.piers.map(p => 1.5 / Math.max(1.5, Math.hypot(p.x - ear.x, p.z - ear.z)))), shaft = place(pit.shaft, 2.5, 30), hole = place(pit.window, 10, 80);
      layer.air?.set(dB(-38), 9000, 0, .5);
      layer.storm?.set(dB(mix(-44, -36, s) + 4 * g) * mix(.7, 1, hole.gain), mix(300, 900, g), hole.pan * .4, .6);
      layer.lap?.set(dB(mix(-46, -37, pier)), mix(2600, 8000, pier), wall * .35, .4);
      layer.trickle?.set(dB(mix(-53, -43.5, edge * edge)), mix(2500, 9000, edge), wall * .5, .4);
      layer.flames?.set(dB(mix(-46, -39, edge) + 3 * g) * Math.sqrt(candles), mix(4000, 9000, edge), wall * .25, .3);
      layer.sift?.set(dB(mix(-46, -41, s)) * shaft.gain, Math.min(9000, shaft.cut), shaft.pan, .4);
      live.edge = edge; mixFires(fires);
    }
    burn(dt, fires, 0);

    if (!auto) return;
    const w = pit.wait, again = (least, mean) => least - Math.log(1 - Math.random()) * mean, from = l => l[Math.floor(Math.random() * l.length)];
    const wet = far => { const a = rnd(0, Math.PI * 2), d = Math.sqrt(Math.random()) * far; return { x: pit.c.x + Math.sin(a) * d, y: pit.c.y, z: pit.c.z + Math.cos(a) * d }; };
    const ledge = () => { const p = from(pit.piers); return { x: p.x + rnd(-1.5, 1.5), y: p.y + rnd(.4, 2.2), z: p.z + rnd(-1.5, 1.5) }; };
    if (!owned.drip && (w.drip -= dt) <= 0) { w.drip = again(.08, .75); const d = pit.drips.length ? from(pit.drips) : { pos: wet(pit.radius), onto: Math.random() < .78 ? 'water' : 'stone', height: rnd(4, 11) }; drop(d.pos, d); }
    if (candles > .05) {
      if (!owned.gutter && (w.gutter -= dt * (1 + 3 * g)) <= 0) { w.gutter = again(.6, 4) / Math.sqrt(candles); play('candle_gutter', { pos: ledge(), level: rnd(.4, 1) }); }
      if (!owned.wax && (w.wax -= dt) <= 0) { w.wax = again(.3, 2.2) / Math.sqrt(candles); play('wax_tick', { pos: ledge() }); }
    }
    if (!owned.clump && (w.clump -= dt * (1 + 2 * g)) <= 0) { w.clump = again(14, 30); play('snow_clump', { pos: { x: pit.shaft.x + rnd(-2, 2), y: pit.shaft.y, z: pit.shaft.z + rnd(-2, 2) }, level: rnd(.4, 1) }); }
    if (!owned.grit && (w.grit -= dt) <= 0) { w.grit = again(20, 40); play('stone_grit', { pos: wet(pit.radius * 1.2), level: rnd(.4, 1) }); }
    if (!owned.settle && (w.settle -= dt) <= 0) { w.settle = again(35, 60); play('stone_settle', { pos: { ...wet(pit.radius), y: pit.c.y + 10 } }); }
  }

  // The further a drop falls, the heavier it lands.
  function drop(pos, { onto = 'water', height = 7 } = {}) {
    const h = clamp((Number.isFinite(height) ? height : 7) / 12);
    return play(onto === 'stone' ? 'drip_stone' : 'drip_water', { pos, level: mix(.5, 1.15, h), rate: mix(1.18, .86, h) });
  }

  // ---- the burning field --------------------------------------------------------------------------------------------

  function ground(o) {
    const c = point(o.center) || { x: 0, y: 0, z: 0 }, at = (x, y, z) => ({ x: c.x + x, y: c.y + y, z: c.z + z }), ring = [+o.ring?.[0] || 12, +o.ring?.[1] || 13.5];
    return { c, ring, r: (ring[0] + ring[1]) / 2, arcs: [], post: point(o.post) || at(0, 0, -1), cart: point(o.cart) || at(8, 0, 1), farm: point(o.farm) || at(32, 0, -78), wait: { spit: .2, creak: 3, rope: 2, wheel: rnd(6, 14), skitter: 2, shutter: rnd(8, 20), crow: rnd(12, 40) } };
  }

  const onRing = a => ({ x: pit.c.x + Math.cos(a) * pit.r, y: pit.c.y, z: pit.c.z + Math.sin(a) * pit.r });
  const inRing = p => { const d = Math.hypot(p.x - pit.c.x, p.z - pit.c.z); return d > pit.ring[0] - 1.2 && d < pit.ring[1] + 1.2 && Math.abs(p.y - pit.c.y) < .9; };

  function flare(i, level) {
    const arc = pit.arcs[i]; arc.until = 1.6; const a = arc.from + rnd(0, Math.PI * 2 / SECTORS);
    return play('stubble_flare', { pos: onRing(a), level });
  }

  function meadow(dt, state, gust, across, fires) {
    const s = live.strength, g = live.gust, burnt = clamp(state.ring ?? 1);
    if (gust < .18) armed = true;
    if (gust > .28 && (armed || (gust > .5 && sinceGust > 5))) {        // the front arrives: first the air, then the wheat goes over
      armed = false; sinceGust = 0;
      play('field_gust', { sweep: .6 * across, into: layer.gusts });
      play('wheat_wave', { sweep: .75 * across, delay: rnd(.15, .5), into: layer.gusts });
    }

    const TURN = Math.PI * 2, step = TURN / SECTORS, dx = ear.x - pit.c.x, dz = ear.z - pit.c.z, off = Math.hypot(dx, dz), mine = Math.atan2(dz, dx), open = fires.filter(f => !f.pos || !inRing(f.pos));
    if ((tick -= dt) <= 0) {
      tick = .05;
      const edge = clamp(off / pit.r);        // the wheat stands behind the fire
      layer.wind?.set(dB(mix(-42, -29, s) + 5 * g) * (s > .001 || g > .01 ? 1 : 0), mix(1100, 3600, clamp(s * .5 + g * .7)), -.12 * across);
      layer.rush?.set(dB(mix(-56, -44, s) + 9 * g) * smooth((s + g) * 4) * mix(.75, 1.15, edge), mix(1600, 4500, clamp(s * .4 + g * .8)), .2 * across, .3);
      layer.rattle?.set(dB(mix(-52, -42, s) + 10 * g) * smooth((s + g) * 4) * mix(.7, 1.2, edge), mix(4500, 12000, g), .3 * across, .2);
      glide(layer.gusts.gain, .25 + .75 * g, .12);
      live.fire = 0;
      for (const arc of pit.arcs) {
        let a = ((mine - arc.from) % TURN + TURN) % TURN; if (a > step) a = a < step / 2 + Math.PI ? step : 0;
        const spot = onRing(arc.from + a), at = place(spot, 2, 60), pan = clamp(((spot.x - ear.x) * right.x + (spot.z - ear.z) * right.z) / (at.d + .7), -.85, .85);
        if (chance(.35, .05)) arc.aim = rnd(.35, 1);                    // it creeps: here it finds straw, there it starves
        arc.until -= .05; arc.heat += (Math.min(1.5, arc.aim * (1 + .4 * g) + (arc.until > 0 ? .6 : 0)) - arc.heat) * .12;
        const on = burnt * Math.pow(arc.heat, .6) * at.gain, near = Math.exp(-Math.max(0, at.d - 1.6) / 6);
        live.fire = Math.max(live.fire, on);
        arc.crackle?.set(on * dB(-31 + g), mix(2600, 17000, near), pan, .12);
        arc.roar?.set(on * dB(-30 + 5 * g), mix(260, 1100, clamp(near * .7 + g * .4)), pan * .7, .15);
      }
      live.edge = edge; mixFires(open);
    }
    burn(dt, open, 0);

    if (!auto) return;
    const w = pit.wait, again = (least, mean) => least - Math.log(1 - Math.random()) * mean, stir = 1 + 5 * g * g, somewhere = Math.random() * TURN;
    const due = (k, speed, least, mean) => !owned[k] && (w[k] -= dt * speed) <= 0 && ((w[k] = again(least, mean)), true);
    if (burnt > .05) {
      // Half of the spits come from the stretch of fire he stands closest to: those are the ones he can tell apart.
      if (due('spit', burnt * (1 + 2 * g), .04, .42)) play('stubble_spit', { pos: onRing(Math.random() < .5 ? mine + rnd(-.5, .5) : somewhere), level: rnd(.4, 1) });
      if (!owned.flare && chance(burnt * (.03 + .5 * g * g), dt)) flare(Math.floor(Math.random() * SECTORS), mix(.45, 1, gust));
    }
    const up = (p, y) => ({ x: p.x, y: p.y + y, z: p.z });
    if (due('creak', stir, 2.5, 9)) play('post_creak', { pos: up(pit.post, 1.4), level: mix(.4, 1, g) });
    if (due('rope', stir, .3, 4.5)) play('rope_tap', { pos: up(pit.post, 1.8), level: mix(.35, 1, g) });
    if (due('wheel', stir, 9, 20)) play('wheel_turn', { pos: up(pit.cart, .8), level: mix(.45, 1, g), rate: mix(.92, 1.06, g) });
    if (due('skitter', stir, 1.5, 6)) { const d = rnd(1.5, 7); play('straw_skitter', { pos: { x: ear.x + Math.cos(somewhere) * d, y: pit.c.y, z: ear.z + Math.sin(somewhere) * d }, level: mix(.4, 1, g), sweep: .4 * across }); }
    if (due('shutter', stir, 10, 28)) play('shutter_bang', { pos: up(pit.farm, 2), level: mix(.5, 1, g) });
    if (due('crow', 1, 28, 45)) play('far_crow', { pos: { x: pit.c.x + Math.cos(somewhere) * rnd(45, 90), y: pit.c.y + 9, z: pit.c.z + Math.sin(somewhere) * rnd(45, 90) } });
  }

  // The ground under pos, when the game does not name one of the field's own.
  function soil(surface, pos) {
    if (SOIL[surface]) return surface;
    const p = pos || ear, d = Math.hypot(p.x - pit.c.x, p.z - pit.c.z);
    if (d > pit.ring[0] - 1.4) return 'ash';
    return Math.sin(p.x * 1.3 + 2) + Math.sin(p.z * 1.1 + p.x * .4) > .35 ? 'stubble' : 'earth';                              // patches, the same ones every time
  }

  // ---- the glassworks -------------------------------------------------------------------------------------------------

  // A list of places as the game gives it, or this module's own. An empty list means there are none.
  function listed(c) { return (list, r, own) => {
    const l = (Array.isArray(list) ? list : []).map(s => ({ pos: point(s?.pos ?? s), r: +(s?.radius ?? s?.r) || r, onto: s?.onto })).filter(s => s.pos);
    return l.length || Array.isArray(list) && !list.length ? l : own.map(([x, y, z, onto]) => ({ pos: { x: c.x + x, y: c.y + y, z: c.z + z }, r, onto }));
  }; }

  function hall(o) {
    const c = point(o.center) || { x: 0, y: 0, z: 0 }, spots = listed(c);
    return {
      c, since: 0, kilns: spots(o.kilns, 1, [[0, 1.2, -9], [-9.5, 1.1, -7], [9.5, 1.1, -7]]).slice(0, 6),
      puddles: spots(o.puddles, 1.3, [[-2.5, 0, -2.5], [-5, 0, -1], [-1, 0, 4], [4, 0, 2.5], [3.5, 0, -4]]), shards: spots(o.shards, 1.5, [[6, 0, 8], [10, 0, 6], [-8, 0, 6], [-10, 0, 3]]), sand: spots(o.sand, .9, []),
      glass: spots(o.glass, 1, [[-10, 1, 4], [-8, 1, 6], [10, 1, 6], [-6, 1.2, -8], [6, 1.2, -8]]), timber: spots(o.timber, 1, [[-7, 1, 9], [8, 0, 9]]), pipes: spots(o.pipes, 1, [[7, 1, -6], [-7, 1, 8]]),
      drips: spots(o.drips, 1, [[-7, 0, 8.5], [2.5, 0, 6], [8, 0, 3], [-9.5, .9, 4, 'glass']]).map(d => ({ ...d, wait: rnd(.2, 2), every: rnd(1.3, 3.4) })), slates: spots(o.slates, 1, [[-10, 6, 0], [11, 6, 2], [5, 6.5, -9]]),
      wait: { tick: 1, settle: rnd(12, 40), sizzle: .5, puff: rnd(4, 12), glass: 2, shard: rnd(6, 20), bottle: rnd(20, 60), slate: rnd(10, 35), pipes: rnd(5, 18), thunder: rnd(70, 200) },
    };
  }

  // A sound that comes from many spots at once: all of them add up, and the side they are on is the side most of it comes from. Nothing jumps when another becomes the nearest.
  function many(list, ref, far) {
    let sum = 0, pan = 0, near = 1e9;
    for (const s of list) { const at = place(s.pos, ref + s.r - 1, far), w = at.gain * at.gain; sum += w; pan += w * at.pan; near = Math.min(near, Math.max(0, at.d - s.r)); }
    return { gain: Math.min(1.5, Math.sqrt(sum)), pan: sum ? pan / sum : 0, near: Math.exp(-near / 5) };
  }
  const burning = (state, i) => clamp((Array.isArray(state.kilns) ? state.kilns[i] : state.kilns) ?? 1);
  const dome = k => ({ x: k.pos.x + rnd(-1.2, 1.2), y: k.pos.y + 2.2, z: k.pos.z + rnd(-1.2, .6) });

  function glassworks(dt, state, gust, across, fires) {
    const rain = clamp(state.rain ?? 1), s = live.strength, g = live.gust, kilns = pit.kilns, open = fires.filter(f => !f.pos || !kilns.some(k => Math.hypot(k.pos.x - f.pos.x, k.pos.z - f.pos.z) < 2.2));
    if (gust < .25) armed = true;
    if (gust > .35 && armed && pit.since <= 0) { armed = false; pit.since = rnd(4, 9); play('roof_gust', { sweep: .5 * across, into: layer.gusts }); }     // it passes over the open roof
    pit.since -= dt;

    if ((tick -= dt) <= 0) {
      tick = .05;
      const wet = Math.sqrt(rain), puddle = many(pit.puddles, 1.6, 40), glass = many(pit.glass, 2, 40), timber = many(pit.timber, 2, 40), hot = many(kilns.map(k => ({ pos: k.pos, r: 1.8 })), 2.2, 45);
      layer.open?.set(wet * dB(-43.5 + 2 * g + s), mix(10000, 15000, g), -.1 * across, .4);
      layer.brick?.set(wet * dB(-45 + 1.5 * g), 13000, 0, .4);
      layer.puddle?.set(wet * dB(-43) * puddle.gain, mix(4000, 14000, puddle.near), puddle.pan, .2);
      layer.glass?.set(wet * dB(-43.5) * glass.gain, mix(3000, 12000, glass.near), glass.pan, .2);
      layer.timber?.set(wet * dB(-44) * timber.gain, mix(2500, 9000, timber.near), timber.pan, .2);
      layer.hiss?.set(wet * dB(-40) * hot.gain * Math.sqrt(kilns.reduce((a, k, i) => a + burning(state, i), 0) / Math.max(1, kilns.length)), mix(4500, 16000, hot.near), hot.pan, .2);
      glide(layer.gusts.gain, .25 + .75 * g, .12);
      live.fire = 0;
      kilns.forEach((k, i) => {
        const heat = Math.pow(burning(state, i), .7), at = place(k.pos, 2.7, 60), near = Math.exp(-Math.max(0, at.d - 1.8) / 4), pan = clamp(((k.pos.x - ear.x) * right.x + (k.pos.z - ear.z) * right.z) / (at.d + 1), -.85, .85);
        live.fire = Math.max(live.fire, heat * at.gain);
        k.roar?.set(heat * at.gain * dB(-28 - 3 * near + 2 * g), mix(260, 1100, near), pan * .8, .15);
        k.mouth?.set(heat * at.gain * dB(-32 + 5 * near + 2 * g), mix(900, 9000, near), pan, .15);
      });
      mixFires(open);
    }
    burn(dt, open, 0);

    if (!auto) return;
    const w = pit.wait, again = (least, mean) => least - Math.log(1 - Math.random()) * mean, stir = 1 + 4 * g * g, from = l => l[Math.floor(Math.random() * l.length)];
    const due = (k, speed, least, mean) => !owned[k] && (w[k] -= dt * speed) <= 0 && ((w[k] = again(least, mean)), true), at = (l, y, spread) => { const p = from(l).pos; return { x: p.x + rnd(-spread, spread), y: p.y + y, z: p.z + rnd(-spread, spread) }; };
    const lit = kilns.filter((k, i) => burning(state, i) > .05);
    if (lit.length) {
      if (due('tick', 1, .15, 1.3)) play('kiln_tick', { pos: at(lit, .5, 1), level: rnd(.4, 1) });
      if (due('settle', 1, 22, 40)) play('kiln_settle', { pos: at(lit, .2, .6), level: rnd(.5, 1) });
      if (rain > .02) {
        if (due('sizzle', rain, .15, 1.6)) play('drop_sizzle', { pos: dome(from(lit)), level: rnd(.35, 1) });
        if (due('puff', rain, 9, 18)) play('steam_puff', { pos: dome(from(lit)), level: rnd(.5, 1) });
      }
    }
    if (!owned.drip) for (const d of pit.drips) if ((d.wait -= dt * mix(.25, 1, rain)) <= 0) {        // each beam keeps its own pace, but never evenly: now two together, now a pause
      d.wait = Math.random() < .14 ? rnd(.12, .3) : d.every * rnd(.55, 1.5) + (Math.random() < .1 ? rnd(1, 4) : 0); fallen(d.pos, { onto: d.onto });
    }
    if (rain > .02 && pit.glass.length && due('glass', rain, .8, 5)) play('glass_drop', { pos: at(pit.glass, .3, .8), level: rnd(.4, 1) });
    if (pit.shards.length && due('shard', 1 + g, 14, 26)) play('shard_slide', { pos: at(pit.shards, .3, .7), level: rnd(.5, 1) });
    if (pit.glass.length && due('bottle', stir, 40, 60)) play('bottle_roll', { pos: { ...at(pit.glass, 0, 1), y: pit.c.y }, level: rnd(.6, 1), sweep: rnd(-.15, .15) });
    if (pit.slates.length && due('slate', stir, 20, 45)) play('slate_shift', { pos: at(pit.slates, 0, 1), level: rnd(.5, 1) });
    if (pit.pipes.length && due('pipes', g > .25 ? stir : .12, 7, 14)) play('pipe_shift', { pos: at(pit.pipes, 0, .3), level: mix(.45, 1, g) });     // hardly ever without a gust
    if (due('thunder', 1, 150, 170)) play('far_thunder', { level: rnd(.5, 1), pan: rnd(-.4, .4) });
  }

  // A drop off a beam: on brick, on a carboy, on a kiln.
  function fallen(pos, { onto, height = 5 } = {}) {
    const h = clamp((Number.isFinite(height) ? height : 5) / 9);
    return play(onto === 'glass' ? 'glass_drop' : onto === 'kiln' ? 'drop_sizzle' : 'beam_drip', { pos, level: mix(.5, 1.2, h), rate: mix(1.12, .9, h) });
  }

  // Whether this step breaks something whole. Said of every step onto a heap: the first one does, later only one in four to nine.
  function breaks() {
    const now = performance.now(); pit.trod = now - (pit.trodAt ?? -1e9) < 1500 ? pit.trod + 1 : 0; pit.trodAt = now;
    if (pit.trod && pit.trod < pit.next) return false;
    pit.trod = 1; pit.next = 4 + Math.floor(Math.random() * 6); return true;
  }

  // The floor under pos, when the game does not name it.
  function paving(surface, pos) {
    if (FLOOR[surface]) return surface;
    if (surface === 'water') return 'puddle'; if (surface === 'glass') return 'shards';
    const p = pos || ear, on = l => l.some(s => Math.hypot(p.x - s.pos.x, p.z - s.pos.z) < s.r);
    return on(pit.shards) ? 'shards' : on(pit.puddles) ? 'puddle' : on(pit.sand) ? 'sand' : 'brick';
  }

  // ---- the reliquary ossuary -----------------------------------------------------------------------------------------

  function vault(o) {
    const c = point(o.center) || { x: 0, y: 0, z: 0 }, radius = +o.radius || 11, spots = listed(c), ring = (n, r, y, off) => Array.from({ length: n }, (_, i) => { const a = (i + off) / n * Math.PI * 2; return [Math.sin(a) * r, y + (i * 7 % 3 - 1) * .4, Math.cos(a) * r]; });
    const lamps = spots(o.lamps, 1, ring(16, radius + .3, 1.6, .5));
    return {
      c, radius, lamps, jars: spots(o.jars, 1, []), stacks: spots(o.stacks, 1, ring(10, radius + .8, 1.4, .2)), roots: spots(o.roots, 1, ring(6, radius * .72, 4, .35)),
      dust: spots(o.dust, 1.6, [[-6.5, 0, 5], [6, 0, -6], [8, 0, 3]]), bones: spots(o.bones, 1.2, [[-8, 0, -4.5], [5.5, 0, 7.5], [-4, 0, 8.5]]), glass: spots(o.glass, 1.7, [[0, 0, 0]]),
      wait: { earth: rnd(12, 40), grit: 2, shift: rnd(3, 9), creak: rnd(15, 45), tick: .3, breath: 1, glass: 2, moth: rnd(5, 14) }, moth: null, stay: 0,
    };
  }

  function ossuary(dt, state, gust, across, fires) {
    const burns = i => clamp((Array.isArray(state.lamps) ? state.lamps[i] : state.lamps) ?? 1), lit = pit.lamps.filter((l, i) => burns(i) > .05), light = pit.lamps.length ? pit.lamps.reduce((a, l, i) => a + burns(i), 0) / pit.lamps.length : 0;
    const open = fires.filter(f => !f.pos || !pit.lamps.some(l => Math.hypot(l.pos.x - f.pos.x, l.pos.y - f.pos.y, l.pos.z - f.pos.z) < .8));
    if ((tick -= dt) <= 0) {
      tick = .05;
      const near = many(lit, 1.2, 9), sift = many(pit.roots, 2.5, 18);
      layer.air?.set(dB(-46), 2500, 0, .5);
      layer.flames?.set(dB(-49) * Math.sqrt(light), 5000, 0, .4);
      let side = 0, sum = 1e-9; for (const l of lit) { const a = place(l.pos, 1.2, 9), g = a.gain * a.gain; sum += g; side += g * ((l.pos.x - ear.x) * right.x + (l.pos.z - ear.z) * right.z) / (a.d + .5); }     // a lamp at his shoulder is on that side
      layer.near?.set(dB(-42) * near.gain, mix(900, 6000, near.near), side / sum * .85, .15);
      layer.sift?.set(dB(-52) * sift.gain, mix(2500, 8000, sift.near), sift.pan, .3);
      live.fire = near.gain; mixFires(open);
    }
    burn(dt, open, 0);

    if (!auto) return;
    const w = pit.wait, again = (least, mean) => least - Math.log(1 - Math.random()) * mean, from = l => l[Math.floor(Math.random() * l.length)], at = (l, spread = .3) => { const p = from(l).pos; return { x: p.x + rnd(-spread, spread), y: p.y, z: p.z + rnd(-spread, spread) }; };
    const due = (k, least, mean) => !owned[k] && (w[k] -= dt) <= 0 && ((w[k] = again(least, mean)), true);
    // Half of the small things happen among the few that are closest: only those can be told apart.
    const close = l => { if (Math.random() < .5) return l; const s = [...l].sort((a, b) => Math.hypot(a.pos.x - ear.x, a.pos.z - ear.z) - Math.hypot(b.pos.x - ear.x, b.pos.z - ear.z)); return s.slice(0, 4); };
    if (lit.length) {
      if (due('tick', .08, .8)) play('lamp_tick', { pos: at(close(lit)), level: rnd(.35, 1) });
      if (due('breath', .8, 3.5)) play('lamp_breath', { pos: at(close(lit)), level: rnd(.4, 1) });
      const jars = pit.jars.length ? pit.jars : lit;
      if (due('glass', 1.2, 5)) play('glass_tick', { pos: at(close(jars)), level: rnd(.4, 1) });
      if (due('moth', 1.5, 6)) {                         // one moth. It stays with its jar for a while, rests, then tries another
        if (!pit.moth || --pit.stay <= 0) { pit.moth = from(close(jars)).pos; pit.stay = 2 + Math.floor(Math.random() * 5); w.moth += rnd(8, 25); }
        play('moth_jar', { pos: pit.moth, level: rnd(.5, 1) });
      }
    }
    if (pit.roots.length && due('grit', 1.5, 6)) { const p = at(pit.roots, .5); play('grit_fall', { pos: { ...p, y: pit.c.y + .1 }, level: rnd(.35, 1) }); }
    if (pit.stacks.length && due('shift', 4, 11)) play('bone_shift', { pos: at(close(pit.stacks), .6), level: rnd(.4, 1) });
    if (pit.roots.length && due('creak', 25, 45)) play('root_creak', { pos: at(pit.roots), level: rnd(.5, 1) });
    if (due('earth', 28, 45)) play('earth_settle', { pos: { x: pit.c.x + rnd(-6, 6), y: pit.c.y + 5, z: pit.c.z + rnd(-6, 6) }, level: rnd(.6, 1) });
  }

  function tiles(surface, pos) {
    if (TILES[surface]) return surface;
    if (surface === 'shards') return 'glass'; if (surface === 'bones') return 'bone';
    const p = pos || ear, on = l => l.some(s => Math.hypot(p.x - s.pos.x, p.z - s.pos.z) < s.r);
    return on(pit.glass) ? 'glass' : on(pit.bones) ? 'bone' : on(pit.dust) ? 'dust' : 'tile';
  }

  // ---- the red canyon court --------------------------------------------------------------------------------------------

  function yard(o) {
    const c = point(o.center) || { x: 0, y: 0, z: 0 }, spots = listed(c), g = o.ground || {}, line = l => Array.isArray(l) && l.length > 3 && l.slice(0, 4).every(Number.isFinite), lands = (Array.isArray(o.falls) ? o.falls : null)?.map(f => ({ pos: f?.to ?? f?.pos ?? f, radius: +f?.width || 1 }));
    return {
      c, falls: spots(lands, 1, [[-14.4, .6, -11.7], [-14.4, .4, -1.4], [14.4, .5, -3.9], [14.5, .5, -1], [-13.4, .4, -13.6]]), cloth: spots(o.cloth, 1, [[-14, 2.4, -2], [-14, 2.4, 1], [8, 2.4, -12.3], [2.5, 4, -12.9], [14.9, 4, -.5], [14.9, 4, 7], [-15.1, 4, -3.9]]),
      poles: spots(o.poles, 1, [[-13.4, 1.6, -2], [-15, 1.4, 2.9], [8, 1.6, -11.8]]), wood: spots(o.wood, 1, [[14.3, .8, 3], [15, .8, -6], [12.8, 1, -13], [-14.4, .5, -2.8], [-8, .5, 12.2], [-14.8, 5, -8.6]]), rubble: spots(o.rubble, 1.6, [[-13.8, 0, -11.6], [-5.3, 0, -12.3], [14.6, 0, -13]]),
      birds: spots(o.birds, 1, [[-15.8, 5.7, 2.3], [16.3, 9, -8.6], [-6, 10.2, -14.8], [-11.8, .1, 10.8]]).map(b => ({ ...b, away: false })), arcades: Array.isArray(o.arcades) ? o.arcades.filter(line) : [[-5, -13.4, 15, -13.4], [15.4, -12, 15.4, 7.7], [-15.6, -13.7, -15.6, 2]].map(l => [l[0] + c.x, l[1] + c.z, l[2] + c.x, l[3] + c.z]),
      rows: Array.isArray(g.rows) && g.rows.every(r => typeof r === 'string') && g.rows.length ? g.rows : COURT, from: point([g.at?.[0], 0, g.at?.[1]]) || { x: c.x - 15, z: c.z - 15 }, step: +g.step > 0 ? +g.step : 1,
      echoes: {}, wait: { sand: 1, creak: 3, tick: 1, pebble: rnd(8, 25), rock: rnd(30, 80), grunt: rnd(4, 14), shake: rnd(4, 12) }, flap: 0,
    };
  }

  // What a list of hours says about this one. Midnight closes the ring.
  function hours(h) { h = ((Number.isFinite(h) ? h : 16) % 24 + 24) % 24; const i = HOURS.findIndex(q => q[0] > h), a = HOURS[i - 1], b = HOURS[i], t = smooth((h - a[0]) / (b[0] - a[0])); return { hour: h, wind: mix(a[1], b[1], t), tick: mix(a[2], b[2], t), night: mix(a[3], b[3], t) }; }

  // 1 beside or under the arcades, 0 out in the open.
  function beside() {
    let d = 99; for (const [x, z, X, Z] of pit.arcades) { const a = X - x, b = Z - z, t = clamp(((ear.x - x) * a + (ear.z - z) * b) / (a * a + b * b || 1)); d = Math.min(d, Math.hypot(x + a * t - ear.x, z + b * t - ear.z)); }
    return 1 - smooth((d - 1.2) / 5);
  }

  function canyon(dt, state, gust, across, fires) {
    if (where === 'shore' || where === 'green') { if ((tick -= dt) <= 0) { tick = .05; mixFires(fires); } burn(dt, fires, 0); return; }
    const day = hours(state.hour), s = live.strength, g = live.gust, blown = dB(day.wind);
    live.hour = day.hour; live.night = day.night;
    if (gust < .18) armed = true;
    if (gust > .28 && sinceGust > 4 && (armed || gust > .5)) { armed = false; sinceGust = 0; play('canyon_gust', { sweep: .6 * across, level: blown, into: layer.gusts }); }
    if ((tick -= dt) <= 0) {
      tick = .05;
      const on = s > .001 || g > .01 ? 1 : 0, lee = live.arcade = beside(), falls = many(pit.falls, 1.7, 24), cloth = many(pit.cloth, 2.2, 26);
      layer.air?.set(dB(mix(-45, -41, day.night)), mix(1500, 3000, day.night), 0, .8);
      layer.wind?.set(on * blown * dB(mix(-43, -32, s) + 6 * g), mix(700, 3400, clamp(s * .4 + g * .7)) * mix(1, .7, day.night), -.12 * across);
      layer.arches?.set(on * blown * dB(mix(-52, -41, s) + 8 * g) * mix(.4, 1.25, lee), mix(900, 2600, g), .1 * across, .3);
      layer.sand?.set(on * Math.sqrt(blown) * dB(mix(-62, -53, s) + 13 * g) * smooth((s + g) * 3), mix(3400, 6200, g), .3 * across, .2);
      layer.fall?.set(dB(-42 + 2 * g) * falls.gain, mix(2200, 7500, falls.near), falls.pan, .2);
      layer.luff?.set(on * dB(-54 + 15 * g) * cloth.gain, mix(900, 3200, cloth.near), cloth.pan, .15);
      glide(layer.gusts.gain, .2 + .8 * g, .12);
      // The far wall answers in the open, and more so in the thin cold air of the night. Beside the arcades their own short answer covers it.
      if (pit.echoes.canyon_ir) glide(pit.echoes.canyon_ir.gain, mix(1, .4, lee) * mix(1, 1.7, day.night), .4);
      if (pit.echoes.arcade_ir) glide(pit.echoes.arcade_ir.gain, mix(.25, 2.2, lee), .3);
      mixFires(fires);
    }
    burn(dt, fires, 0);

    if (!auto) return;
    const w = pit.wait, again = (least, mean) => least - Math.log(1 - Math.random()) * mean, stir = 1 + 6 * g * g, from = l => l[Math.floor(Math.random() * l.length)], at = (l, spread = .4) => { const p = from(l).pos; return { x: p.x + rnd(-spread, spread), y: p.y, z: p.z + rnd(-spread, spread) }; };
    const due = (k, speed, least, mean) => !owned[k] && (w[k] -= dt * speed) <= 0 && ((w[k] = again(least, mean)), true);
    // Most of what is small happens among the few that are closest: only those can be told apart.
    const close = (l, n = 3) => { if (Math.random() < .35) return l; const d = q => Math.hypot(q.pos.x - ear.x, q.pos.z - ear.z); return [...l].sort((a, b) => d(a) - d(b)).slice(0, n); };
    // Cloth is as loud as it moves: that is seen, so no hour takes it away. One that cracks once often cracks again.
    if (pit.cloth.length && gust > .3) {
      if (!owned.snap && chance(1.3 * (gust - .25) * (pit.flap > 0 ? 2.2 : 1), dt)) { play('cloth_snap', { pos: at(close(pit.cloth)), level: mix(.3, 1, gust) }); pit.flap = 1.2; }
      if (!owned.flap && chance(.5 * (gust - .2), dt)) play('cloth_flap', { pos: at(close(pit.cloth)), level: mix(.4, 1, gust), rate: mix(.92, 1.06, gust) });
    }
    pit.flap -= dt;
    if (g > .22 && due('sand', stir, .8, 4)) { const a = rnd(0, Math.PI * 2), d = rnd(1.5, 6); play('sand_gust', { pos: { x: ear.x + Math.cos(a) * d, y: ear.y, z: ear.z + Math.sin(a) * d }, level: mix(.35, 1, g), sweep: .5 * across }); }
    if (pit.poles.length && due('creak', g > .2 ? stir : .1, 3, 9)) play('pole_creak', { pos: at(close(pit.poles), .2), level: mix(.4, 1, g) });
    if (pit.wood.length && due('tick', day.tick, .5, 4.2)) { const p = at(close(pit.wood), .5); play('wood_tick', { pos: p, level: rnd(.35, 1) }); if (Math.random() < .25) play('wood_tick', { pos: p, delay: rnd(.18, .7), level: rnd(.25, .7) }); }
    const wall = r => { const a = rnd(0, Math.PI * 2); return { x: pit.c.x + Math.cos(a) * r, y: pit.c.y + 2, z: pit.c.z + Math.sin(a) * r }; };
    if (due('pebble', 1 + g + day.night, 18, 34)) play('pebble_fall', { pos: wall(rnd(17, 24)), level: rnd(.5, 1) });                 // the rock cools at night and lets go
    if (due('rock', .6 + 1.2 * day.night, 60, 90)) play('rock_far', { pos: wall(60), level: rnd(.6, 1) });
    const birds = pit.birds.filter(b => !b.away);
    if (birds.length) {
      if (due('grunt', mix(1, .25, day.night), 12, 24)) play('vulture_grunt', { pos: at(close(birds), .1), level: rnd(.5, 1) });
      if (due('shake', mix(1, .4, day.night), 6, 12)) play('vulture_shake', { pos: at(close(birds), .1), level: rnd(.5, 1) });
      // Before it goes up it says so.
      if (!owned.hiss) for (const b of birds) if (Math.hypot(b.pos.x - ear.x, (b.pos.y - ear.y) * .6, b.pos.z - ear.z) < 5 && chance(.35, dt)) play('vulture_hiss', { pos: b.pos, level: rnd(.6, 1) });
    }
  }

  function footing(surface, pos) {
    if (SANDS[surface] && (groups[surface + '_walk_a'] || !GROWN.includes(surface))) return surface;
    const p = pos || ear; if (pit.rubble.some(s => Math.hypot(p.x - s.pos.x, p.z - s.pos.z) < s.r)) return 'rubble';
    const c = pit.rows[Math.round((p.z - pit.from.z) / pit.step)]?.[Math.round((p.x - pit.from.x) / pit.step)];
    return c === 's' ? 'sand' : c === '.' ? 'slab' : c === 'p' ? 'paving' : p.x > pit.c.x + 15 || p.z < pit.c.z - 15 ? 'paving' : 'sand';      // beyond the edge: sandy floor under the arches, else the canyon's sand
  }

  // ---- the ringers' gallery ---------------------------------------------------------------------------------------------

  function gallery(o) {
    const c = point(o.center) || { x: 0, y: 0, z: 0 }, spots = listed(c);
    return { c, radius: +o.radius || 10, height: +o.height || 7.6, arch: +(o.arch ?? c.x - 10.5), passage: +(o.passage ?? c.x - 18.5), shutters: spots(o.shutters, 1, [[-5.1, 3.1, -10.5], [-3.6, 3.1, -10.5], [10.5, 3.1, -.8], [10.5, 3.1, .8], [-10.5, 3.1, -3.6], [-10.5, 3.1, -5.1]]), wait: { settle: rnd(5, 14) } };
  }

  // What is left of a sound in the room for someone on the stair (through the arch, about half) or in the passage (round the corner and through the wall, a third).
  function behind(pos) { return pos.x < pit.arch ? 1 : dB(-5 * smooth((pit.arch - ear.x) / 2.5) - 5 * smooth((pit.passage + .5 - ear.x) / 2)); }

  // The clock, the ropes and the bodies come from the game, each at its place. Here is only what is always there: next to nothing.
  function belfry(dt, state, gust, across, fires) {
    if ((tick -= dt) <= 0) {
      tick = .05;
      const s = live.strength, g = live.gust, out = behind(pit.c), near = many(pit.shutters, 2.5, 40);
      layer.air?.set(dB(-47) * mix(.7, 1, out), mix(500, 1200, out), 0, .6);
      layer.shutters?.set(dB(mix(-48, -42, s) + 5 * g) * near.gain, mix(600, 1700, clamp(near.near + .4 * g)) * out, near.pan * .7, .5);
      mixFires(fires, 0, .5);      // no wind in here: his torch burns low and steady, and the clock is heard over it
    }
    burn(dt, fires, 0);
    if (auto && !owned.settle && (pit.wait.settle -= dt) <= 0) {      // up in the beams, or in a wall
      pit.wait.settle = 9 - Math.log(1 - Math.random()) * 13; const a = rnd(0, Math.PI * 2), r = Math.random() < .6 ? rnd(2, pit.radius) : pit.radius;
      play('timber_settle', { pos: { x: pit.c.x + Math.cos(a) * r, y: pit.c.y + (r < pit.radius ? pit.height : rnd(1, pit.height)), z: pit.c.z + Math.sin(a) * r }, level: rnd(.4, 1) });
    }
  }

  // one dry step: the ground's own recording, and one time in six the boot itself as the ankle bends
  function tread(name, o) {
    if (Math.random() < .16) play('boot_leather', { pos: o.pos, pan: o.pan, delay: rnd(.07, .15), level: rnd(.5, 1) });
    const n = STRIDE[FRESH[name] || name]; if (n) { const s = `${n}_${stride.gait}_${stride.side < 0 ? 'b' : 'a'}`; if (groups[s]) return play(s, { ...o, rate: 1, level: (o.level ?? 1) * (FRESH[name] ? 1.15 : 1) }); }
    return play(name, o);
  }
  // the same ground under something else of his: a fall, a roll
  function beneath(name, o) { const s = `${STRIDE[name]}_run_${Math.random() < .5 ? 'a' : 'b'}`; return play(groups[s] ? s : name, o); }

  // ---- what the game can call --------------------------------------------------------------------------------------

  return {
    prepare, start, update,
    footstep({ pos, surface = 'snow', weight = 1, run, gait, side } = {}) {
      foot = -foot; stride.side = side || foot; stride.gait = gait || ((run ?? weight > 1.1) ? 'run' : 'walk');
      if (field) {
        const fast = run ?? weight > 1.1, on = soil(surface, point(pos));
        if (on !== 'ash' && Math.random() < (on === 'earth' ? .12 : .35)) play('drag_straw', { pos: point(pos), delay: rnd(.08, .2), level: rnd(.5, 1) });
        return tread(SOIL[on], { pos: point(pos), level: clamp(weight, 0, 1.5), rate: fast ? 1.07 : .97, pan: .05 * foot });
      }
      if (works) {
        const p = point(pos), fast = run ?? weight > 1.1, on = paving(surface, p), level = clamp(weight, 0, 1.5);
        if (on === 'shards') {     // The first step onto a heap breaks glass, after that only one now and then: the rest is crushed, ground and pushed aside.
          const fresh = breaks();
          if (fresh && Math.random() < .5) play('shard_scatter', { pos: p, delay: rnd(.06, .16), level: level * rnd(.2, .4) });          // what his boot kicks away
          return (groups.shards_walk_a ? tread : play)(fresh ? 'step_shards' : 'step_grind', { pos: p, level, rate: fast ? 1.05 : .97, pan: .05 * foot });
        }
        if (Math.random() < .2) play('drag_wet', { pos: p, delay: rnd(.08, .2), level: rnd(.5, 1) });                                  // the hem of his soaked coat
        return tread(FLOOR[on], { pos: p, level, rate: fast ? 1.06 : .97, pan: .05 * foot });
      }
      if (tomb) {
        const p = point(pos), fast = run ?? weight > 1.1, on = tiles(surface, p), level = clamp(weight, 0, 1.5), fresh = (on === 'bone' || on === 'glass') && breaks();
        if (fresh && Math.random() < .5) play(on === 'bone' ? 'bone_scatter' : 'glass_scatter', { pos: p, delay: rnd(.06, .16), level: level * rnd(.2, .4) });
        else if (Math.random() < .2) play('drag_dry', { pos: p, delay: rnd(.08, .2), level: rnd(.5, 1) });
        return tread(fresh ? (on === 'bone' ? 'step_bone_snap' : 'step_glass_crack') : TILES[on], { pos: p, level, rate: fast ? 1.06 : .97, pan: .05 * foot });
      }
      if (court && surface !== 'water') {
        const p = point(pos), fast = run ?? weight > 1.1, on = footing(surface, p), level = clamp(weight, 0, 1.5), slips = on === 'rubble' && breaks();
        if (Math.random() < .18) play('drag_court', { pos: p, delay: rnd(.08, .2), level: rnd(.5, 1) });
        return tread(slips ? 'step_rubble_slip' : SANDS[on], { pos: p, level, rate: fast ? 1.06 : .97, pan: .05 * foot });
      }
      if (loft) {
        const p = point(pos), fast = run ?? weight > 1.1, wood = surface === 'wood', level = clamp(weight, 0, 1.5);
        if (wood && Math.random() < .14) play('plank_creak', { pos: p, delay: rnd(.06, .2), level: level * rnd(.4, 1) });      // now and then a board gives under him
        return tread(wood ? 'step_plank' : 'step_stone', { pos: p, level, rate: fast ? 1.05 : .97, pan: .05 * foot });
      }
      if (surface === 'water') {
        const fast = run ?? weight > 1.1;
        if (Math.random() < .35) play('drag_water', { pos: point(pos), delay: rnd(.1, .22), level: rnd(.5, 1) }); // the hem of his coat
        return play(fast ? 'step_water_run' : 'step_water', { pos: point(pos), level: clamp(run === undefined && fast ? weight / 1.25 : weight, 0, 1.5), pan: .05 * foot });
      }
      return tread(SURFACE[surface] || 'step_snow', { pos: point(pos), level: clamp(weight, 0, 1.5), pan: .05 * foot });
    },
    // what lies under him where he rolls: 'dirt' 'stone' 'wood' 'sand' 'snow' (the fight's recordings of it: fight-snd.js)
    ground({ pos, surface = 'snow' } = {}) {
      const p = point(pos), on = field ? soil(surface, p) : works ? paving(surface, p) : tomb ? tiles(surface, p) : court && surface !== 'water' ? footing(surface, p) : loft && surface !== 'wood' ? 'stone' : surface;
      return field ? 'dirt' : on === 'sand' || on === 'wood' ? on : on === 'boards' ? 'wood' : on === 'snow' || on === 'deepsnow' ? 'snow' : on === 'earth' || on === 'litter' || on === 'mud' || on === 'straw' || on === 'stubble' || on === 'ash' ? 'dirt' : 'stone';
    },
    splash(kind, { pos, weight = 1, surface } = {}) {
      if (field) {
        if (!TUMBLE[kind]) return null;
        const p = point(pos), on = soil(surface, p), level = clamp(weight, 0, 1.5);
        if (on !== 'earth' && kind !== 'drag') beneath(SOIL[on], { pos: p, level: level * (kind === 'fall' ? 1.2 : .9), delay: kind === 'rise' ? .35 : .01, rate: .85 });  // what he lands in, over the thud
        return play(TUMBLE[kind], { pos: p, level });
      }
      if (works) {
        if (!TOPPLE[kind]) return null;
        const p = point(pos), on = paving(surface, p), level = clamp(weight, 0, 1.5);
        if (on !== 'brick' && kind !== 'drag') beneath(FLOOR[on], { pos: p, level: level * (kind === 'fall' ? 1.2 : .9), delay: kind === 'rise' ? .4 : .01, rate: .88 });
        if (on === 'shards') play('shard_scatter', { pos: p, level: level * (kind === 'drag' ? .3 : .9), delay: kind === 'rise' ? .3 : .05 });
        return play(TOPPLE[kind], { pos: p, level });
      }
      if (tomb) {
        if (!TUMULT[kind]) return null;
        const p = point(pos), on = tiles(surface, p), level = clamp(weight, 0, 1.5), late = kind === 'rise' ? .4 : .01;
        if (kind !== 'drag') {
          if (on === 'dust') beneath('step_dust', { pos: p, level: level * 1.2, delay: late, rate: .85 });
          if (on === 'bone' || on === 'glass') {
            play(on === 'bone' ? 'step_bone_snap' : 'step_glass_crack', { pos: p, level: level * (kind === 'fall' ? 1.2 : .8), delay: late, rate: .88 });
            play(on === 'bone' ? 'bone_scatter' : 'glass_scatter', { pos: p, level: level * .9, delay: late + .05 });
          }
        }
        return play(TUMULT[kind], { pos: p, level });
      }
      if (court && where !== 'shore' && where !== 'green') {
        const on = footing(surface, point(pos)), name = (on === 'sand' ? SINK : SPRAWL)[kind]; if (!name) return null;
        const p = point(pos), level = clamp(weight, 0, 1.5), late = kind === 'rise' ? .4 : .01;
        if (kind !== 'drag' && on === 'rubble') play('step_rubble_slip', { pos: p, level: level * (kind === 'fall' ? 1.2 : .8), delay: late, rate: .88 });
        if (kind !== 'drag' && kind !== 'slide' && on === 'paving') beneath('step_paving', { pos: p, level: level * .9, delay: late, rate: .85 });
        return play(name, { pos: p, level });
      }
      return SPLASH[kind] ? play(SPLASH[kind], { pos: point(pos), level: clamp(weight, 0, 1.5) }) : null;
    },
    detail(kind, pos) {
      if (field) { if (!LOOSE[kind]) return null; owned[kind] = true; return play(LOOSE[kind], { pos: point(pos) }); }
      if (works) { if (!RUIN[kind]) return null; owned[kind] = true; return play(RUIN[kind], { pos: point(pos) }); }
      if (tomb) { if (!TOMB[kind]) return null; owned[kind] = true; return play(TOMB[kind], { pos: point(pos) }); }
      if (court) { if (!HEAT[kind]) return null; owned[kind] = true; return play(HEAT[kind], { pos: point(pos) }); }
      if (loft) { if (!TOWER[kind]) return null; owned[kind] = true; const rope = kind === 'rope_creak'; if (rope && ready && Math.random() > .05 + (ctx.currentTime - (last.rope_creak ?? -9)) / 6) return null; return play(TOWER[kind], { pos: point(pos), level: rope ? rnd(.3, 1) : 1 }); }      // of many ropes that swing at once only a few complain
      if (!DETAIL[kind]) return null; owned[kind] = true; return play(DETAIL[kind], { pos: point(pos) });
    },
    shatter(kind, { pos, weight = 1 } = {}) { const name = (works ? GLASS : tomb ? RELIC : court ? WARES : {})[kind]; return name ? play(name, { pos: point(pos), level: clamp(weight, 0, 1.5) }) : null; },
    drip(pos, how) { if (field || tomb || court || loft) return null; if (works) { owned[{ glass: 'glass', kiln: 'sizzle' }[how?.onto] || 'drip'] = true; return fallen(point(pos), how); } owned.drip = true; if (inside) return drop(point(pos), how); return play('drip', { pos: point(pos) }); },
    snowslide(pos) { owned.snowslide = true; return play('snowslide', { pos: point(pos) }); },
    crack(pos) { owned.crack = true; return play('crack', { pos: point(pos) }); },
    crow(pos, { wings = false } = {}) { owned.crow = true; if (field) { play('far_crow', { pos: point(pos) }); if (wings) play('wings', { pos: point(pos) }); return; } crowAt(point(pos), wings); },
    wings(pos) { return play('wings', { pos: point(pos) }); },
    bird(what, pos) {
      if (!court) return null;
      const p = point(pos), b = p && pit.birds.map(b => ({ b, d: Math.hypot(b.pos.x - p.x, b.pos.y - p.y, b.pos.z - p.z) })).sort((m, n) => m.d - n.d)[0]; if (b?.d < 2.5) b.b.away = what === 'up';
      return what === 'up' ? play('vulture_up', { pos: p }) : what === 'down' ? play('vulture_land', { pos: p }) : null;
    },
    setVolume(v) { volume = clamp(+v); setMaster(); },
    mute(on = true) { muted = !!on; setMaster(); },
    // The whole place holds its breath for a moment, then it is back as it was (gpu/relic-stomp.js)
    hush(sec = .2, left = .08) { if (!master || muted || document.hidden) return; const v = volume * volume * dB(LIFT), T = ctx.currentTime; master.gain.cancelScheduledValues(T); master.gain.setTargetAtTime(v * left, T, .012); master.gain.setTargetAtTime(v, T + sec, .09); },
    dispose() {
      if (dead) return; dead = true; ready = false;
      document.removeEventListener('visibilitychange', onHide);
      if (unblock) { removeEventListener('pointerdown', unblock); removeEventListener('keydown', unblock); }
      ctx?.close();
    },
    debug() {
      const levels = {};
      for (const k in taps) {
        const a = new Float32Array(taps[k].fftSize); taps[k].getFloatTimeDomainData(a);
        let s = 0, p = 0; for (const v of a) { s += v * v; p = Math.max(p, Math.abs(v)); }
        levels[k] = { rms: 10 * Math.log10(s / a.length + 1e-12), peak: 20 * Math.log10(p + 1e-6) };
      }
      return { levels, ...live, voices: voices.size, played: { ...played }, limiting: limiter?.reduction ?? 0, variations: Object.fromEntries(Object.entries(groups).map(([k, v]) => [k, v.length])), loops: Object.keys(loops), taps };
    },
    get ready() { return ready; },
    get context() { return starting && ctx; },
    get early() { return ctx; },
    get out() { return door?.into || null; },
    get echo() { return echo || null; },
  };
}
