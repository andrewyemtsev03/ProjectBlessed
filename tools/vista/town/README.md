# The bridge town: the square and the lift

Open it: `gpu-fight.html?place=town`. Nobody to fight. He begins between the lift and the Rest Place (`FIRST` in `place-town.js`): until he has gone eight metres the eye stands 30 m off instead of 22 and a little beside him, so that the lift, the fire, the mouths of the Shore and the Rain Arm and the falls are in the first picture. After a death it is the same again. Target picture: `design/approved/town-lift-in-play.png`. Plan: `design/world/town.json` (origin: middle of the lift, +x east, +z south, paving at y 0, bearings in degrees from north).

## What is where

| File (in `game/vista/`) | What |
|---|---|
| `js/place-town.js` | puts it together: houses, stalls, parapets, chains over the arms, birds, light, where the camera leans |
| `js/town-streets.js` | the open arms: what stands on each and where, how wide the road outside is. An arm that is listed here is open: its chain hangs beyond its gate |
| `gpu/town-lands.js` | the traces each land leaves on the paving of its arm, and the ground behind its gate |
| `gpu/town-halls.js` | two of the four halls, built from blocks and bronze, no sculpts: the Rest Place (`restHall`, its bowl `BOWL`) and the Fourteen Niches (`nicheHall`) |
| `gpu/town-lift.js` | the lift. Everything that will go down with it hangs in the group `plate`; chains, pedestals, headframe and cage stay |
| `gpu/town-bridge.js` | the square and five arms on their piers; where he may walk |
| `gpu/town-gorge.js` | walls, river, crags, falls, the two overflows beside the lift |
| `gpu/town-paint.js`, `gpu/town-shapes.js` | the surfaces; the little kit the shapes are made with |
| `gpu/town-river.js` | which way the river runs and where its foam goes, worked out once as a picture of the gorge floor |
| `gpu/town-water.js`, `gpu/wgsl/town-water.wgsl` | the falls: sheets, clumps and spray |
| `gpu/town-feet.js` | worn ways, dirt, damp and old blots on the paving, as one picture of the whole bridge |
| `gpu/town.js`, `gpu/wgsl/town-haze.wgsl` and others | the light of the day, the mist in the gorge |
| `assets/town/` | the sculpts and the textures |

Sizes: platform 14 m across, flush with the paving, and he can walk on it; its three chains run up over the mouths of the arms to brackets on the two towers behind the halls (`HEADS` in `town-lift.js`: bearings 149, 205, 295, 34 m out), so that from the paving before each hall none hangs between it and the eye, and none near the lens: keep that when a pedestal or a hall moves; bars, locks, hub, pedestals and cage are solid. Everything is even, as the owner asked: five arms 72 degrees apart (6, 78, 150, 222, 294) and all alike, 12 m clear between the fronts; the square is round all the way (edge at 22.4 m); every row stands on the same footprints (`ROWS` in `town-bridge.js`: 12 m for two houses, 6 m deep, from 29 m out), ten metres high across from the eye; on its own side the houses hang under the edge (`RIDGE`: how high the roof's ridge stands over the paving). Four equal halls stand between the arms (`HALLS` in `place-town.js`), the fifth side is open towards the eye. One looks down between the halls and the first houses, and over the open side. An arm that is not open yet can be walked to 36.8 m (`WALK`), where a chain hangs across. The Rain Arm (west) is open to 118 m (`END`), 18 m beyond the middle of its gate; the head of the City Road goes on to 135 m, 7.4 m wide. The Shore Arm is open: Long Well at 60 m (`WELL`), gate at 100 (`GATE`), and the walk ends at 118 (`END`) on the head of the Carved Road: x -79, z 87.7, y -4 (52 m above the sea), heading 222 degrees. To join the land beyond, take away the chain on 'shore' in `place-town.js` and carry the walk on from there. Edge stones and plants outside the gate are the green kit's (`assets/world/green/`). The wheel's two towers stand behind the halls at 186 and 258 degrees, where nobody can walk behind them. The river is 46 m down.

THE RULE: inside the gates every arm has the stone and the weather of the square. What tells of its land is what people brought and built; only near the gate a trace of it on the stone, and the ground beyond the gate leans toward its section. No arm has its own weather.

The Lantern Arm (north): cairn lamps, firewood, wool and furs, sledges, plank shutters, smoke from every chimney (`place.smoke`, `Smoke` in `town-water.js`, `wgsl/town-smoke.wgsl`), grit and salt on the paving. From 64 m out rime in the shaded joints and on stone that looks north (`rimed`), from 76 m frost-split slabs; old snow only outside. Four sculpts were made with snow on them: `plain(..., clean)` and `fir` in `town-paint.js` take it off. `cairns` in `town-streets.js`: [metres out, side]. The Smithy: the forge (`FORGE`, `ANVIL` in `place-town.js`) is `place.fires[1]`: `gpu/town.js` gives it its own flame and lets both fires burn only within 32 m of him.

The Harvest Arm (east): bakers' stalls, an oven with its fire in and smoke over it (`OVEN`, `EMBER`, `POT` in `place-town.js`), grain stacks with millstones, sheaves under the eaves (`sheaves` in `town-streets.js`), linen over doors, and the small mill in the gap of the tall side (`MILL`; its sails are built there and turn in `update`). Two cart ruts and some straw in the joints; chalk dust from 66 m on; the chalk road and dry grass only outside. Open to 118 m. The Crane House (114): the hall with its treadwheel on the same footprint as the others, closed; behind it over the drop a plank stage without a railing and the crane (`CRANE`).

The Caravan Arm (south): jars, two potters' benches under striped cloth, dye vats, dyed cloth on lines over the drop in the gap of the tall side, cloth over doors and parapet (`jars`, `pots`, `vats` in `town-streets.js`). Red sand in the joints from 66 m on and in thin fans at the edges near the gate, the middle swept; red earth only outside. There the paving has no edge: the earth creeps in over its last slabs (`reach` and `cover` in `town-lands.js`), some have come up, and low drifts lie over them (`lifted slabs`, `drifts`). Open to 118 m. The heads of the four roads go down into the ground on both sides (`road verge` in `town-bridge.js`), so that no seam shows. Now all five arms are open.

The Rest Place (258): a roofless hearth hall, its far side open to the falls, the fire in the bronze bowl of the lift's makers (`place.fires[0]`, light 'hearth'). The Fourteen Niches (186): two rows of seven, all empty; `place.niches` is a list of fourteen `{pos,yaw}`, lower row first: where a trophy stands and which way it looks.

The signs: `signs.mjs` draws `banner.webp` on the painted cloth `art/cloth.webp`: five cloths side by side, the bridge seen from above, the arm one stands on in gold.

## What stirs, and what was just left

- `game/vista/gpu/town-stir.js`: the motion in the shader. A surface with `sway:CLOTH` or `sway:HUNG` moves by the attribute `aSway`, metres of cloth or rope between a corner and what holds it (`Heap.loose`); every mesh of such a surface needs the attribute, and `Heap.mesh` gives it noughts by itself. `TAUT` is the jerk in the lift's chains, every `EVERY` (41) seconds. The gusts are the one wind of `gpu/material.js`.
- What sways throws its shadow from a copy that is not drawn and lies 40 cm farther from the sun (end of `place-town.js`), else it would fall into its own shade. That shadow stands still.
- `game/vista/js/town-life.js`: wheel, loose shutters, door, gulls, nets, signs, hoists, and the places where work was just put down, arm by arm.
- Smoke list (`steam`): a fourth number below nought is steam, from ten on it is chaff (`gpu/town-water.js`).
- Gutters run off the rim at `RUNNELS` (`gpu/town-gorge.js`); `MOST` in `town-water.js` and the 39u in `wgsl/town-water.wgsl` (three times MOST) belong together.
- `try.mjs --from x,y,z --to x,y,z` draws from anywhere.

## Build it again

1. A picture (`art/`, painted with ChatGPT) becomes a sculpt in Tripo (image to model, v3.5, detailed, with PBR); export as glb.
2. `node tools/vista/shore/props/raw.mjs <raw>/<name>` unpacks it, `node tools/vista/town/thin.mjs <raw> <name>` thins it and writes `assets/town/<name>.glb`. Sizes are in `fit.mjs`.
3. `stuff.mjs` makes the textures out of the painted ones in `art/`.
4. `far.mjs .14 <names>` adds the light version of a house or parapet that the closed arms use (run it after `thin.mjs`; houses, hung houses and parapet have one). `LIST=mid node far.mjs .42 <names>` adds the middle version (houses, hung houses, parapet, gate tower); `thin` in `place-town.js` says who uses it: all hung houses, all gate towers, the parapets beyond 40 m and the back rows of the Caravan Arm; the standing fronts of the other arms keep all they have. `light.mjs` writes `light.json`: fewer triangles for the sheaves, rocks and bare trees borrowed from other places, whose own files stay as they are.
5. After anything has moved: `node tools/vista/gpu/bake.mjs town`. Then `node tools/vista/world/town.mjs`: the open country (`world.html`) keeps its own light copy of the town. Without it the page works but takes about 35 s to open instead of 10.

To look: `try.mjs <picture.jpg> [view]` draws the shapes without a browser in 4 s (`--list` the views, `--feet` the numbers for FOOT in `town-haze.wgsl`, needed whenever a fall moves). `look.mjs <folder> [x,z,yaw ...]` takes stills in the running game. `walk.mjs <picture.png> [west | north | east | south]` walks him against the lift, the parapets and a chain. `peek.mjs` and `sheet.mjs` show single sculpts.

## Tripo: 40 generations, one for each sculpt (`stall-nets`: task 01a2d31f-7ec3-7027-bea1-ec56f08287d5 failed there, task 01a2d325-55c0-7956-91fc-3a5fb58e1501, the second try, ran out of time; it is not in the game). The pictures `rest-hall`, `bowl`, `stall-pots`, `jars` and `vats` in `art/` were only looked at: those things are built in code

| Sculpt | Model |
|---|---|
| lock-gear (east) | 01a2d2c6-888a-7472-912e-aada2194bf80 |
| lock-globe (south) | 01a2d2c6-76bd-73c6-939e-95e19f5643be |
| lock-griffin (west) | 01a2d2c7-1b78-7491-bdd6-afb14fe9b857 |
| lock-spire (shore) | 01a2d2c5-a2f7-7094-814f-8e369525f915 |
| lock-veiled (north) | 01a2d2c6-9634-7a4e-a9af-ddd0abf854ce |
| pedestal | 01a2d2c6-95ce-72e7-99a4-1745341e694b |
| hub | 01a2d2c6-0fa0-7ed3-821b-30366c5f5f3e |
| bar | 01a2d2c5-22ea-7b39-926e-e1f88f2c8386 |
| house-timber | 01a2d2c7-4af7-72b8-9ca4-0d0eb3d53e3e |
| house-stone | 01a2d2c7-8a92-74b9-a445-9e36a7921cd0 |
| house-gallery | 01a2d2c7-d1e1-7997-9d9c-c997205b40b0 |
| house-low (no longer used, replaced by the two hung houses) | 01a2d2ca-22fd-78ec-bfab-e4d6ebe9ea45 |
| house-guild (no longer used) | 01a2d2e7-2204-701f-9230-e65214c85636 |
| parapet | 01a2d2c5-a301-71c4-87b9-4957a1890e78 |
| stall-fruit | 01a2d2cb-47a2-7799-8474-3f7f0fa66dd5 |
| stall-copper | 01a2d2c9-eaa1-7174-a627-f1d7b210edee |
| winder | 01a2d2c6-4b43-7eed-8c62-d41dfc7d0d29 |
| hung-gable | 01a2d2fd-acc4-709e-a1d3-62cb6ea4f1b7 |
| hung-stone | 01a2d2fe-45bd-717e-9330-061ed77871ba |
| gate-tower | 01a2d2fd-db0a-7ee5-a168-0486b71ec6c1 |
| well | 01a2d2fe-4fd6-7cf6-990d-2b6750f2352c |
| lamp | 01a2d2fb-df6b-787d-8378-be22bf1c729f |
| cart | 01a2d2fd-8bc3-76a2-b618-14d238eba5b5 |
| goods | 01a2d2fd-72f0-7e12-9718-cb4a4068d1c6 |
| hearth (no longer used, replaced by the bowl) | 01a2d321-dc7d-7bf6-bbd6-be71a36bdb44 |
| boat | 01a2d323-5b2e-7ca2-a0a2-865bd68ce11b |
| smithy | 01a2d34d-a757-71d0-aefb-743a8faf93ac |
| forge | 01a2d34c-8b39-7f2e-a101-7400248f81b3 |
| anvil | 01a2d34c-a911-76c4-a452-3489be48b11c |
| cairn-lamp | 01a2d34c-95c7-7e53-a64e-4ed2ef8a7cd3 |
| stall-furs | 01a2d351-4dce-7da5-a9c6-47a5f77369ea |
| wood-stack | 01a2d34e-7f5b-7eff-aa8e-e94075d62fbc |
| sledge | 01a2d34c-f5db-7193-803b-c70a8957cb8e |
| snow-spruce | 01a2d34e-5357-759d-8992-bb8a02a43699 |
| crane-house | 01a2d378-458f-78c1-9251-4ad649d886ac |
| crane | 01a2d375-3270-7642-bce1-1e4643e6af67 |
| mill (without its sails) | 01a2d376-9d75-771c-9820-0898673eb2e3 |
| stall-bread | 01a2d37a-4640-7efc-8125-acda2a02159f |
| grain | 01a2d376-f061-78af-b702-40576224af80 |
| oven | 01a2d377-cc7f-75ee-abda-692a34d7181b |

## The Smithy and the Crane House (gpu/town-works.js)

Both are walked into from the paving and have no roof over their middle. In the hall's own numbers, as in gpu/town-halls.js.

- Smithy (330): forge court 7.6 m deep. Roofs go down towards the eye: 3.8 m at the far wall, 3.1 at the back, 1.1 over the coal. SMITHY holds where forge, anvil and the white end of the big link are; js/place-town.js takes FORGE, ANVIL and WHITE from it. The bellows are lifted by the falls, one breath every BREATH seconds (gpu/town-stir.js: breath for what moves, blown for the coals; both from the same clock).
- Crane House (114): floor of beams 7.85 m deep, shaft 5.1 by 2.7 m with a kerb as high as his knee. Nothing of stone is under it. The treadwheel creeps, drum, rope and load go with it.
- FLOORS in gpu/town-bridge.js: the floors of the three halls he may enter. The sculpts smithy.glb and crane-house.glb are no longer asked for.
- What moves is given back as groups of its own (`moving`), what stands as `root`.

Shadows of cloth, lanterns, signs and nets: gpu/town-sway.js draws them with every picture, where the wind has them. wgsl/town-sway.wgsl repeats CLOTH and HUNG of gpu/town-stir.js: change both. In world.html they still stand still.

## Beyond the gates (world.html only)

The first 150 m of a road beyond a town gate is written in two places:

- js/wild/dress/<name>.js: the stretch (what grows, what comes out of the country's kit). East: long-gold.js.
- js/town-beyond.js with gpu/town-beyond-paint.js: the ground of road and fields, laid 5 cm over the country as a net, and the one thing built there. Only with `chains`, so the town page and its bake know nothing of it. What both need stands in js/town-beyond-lay.js.

A gate lets him out only when its id is in JOINED of gpu/wild/town.js. What moves out there (sails, corn) moves while he is within 340 m of the lift (MOVES in the same file).
- North: lantern-road.js and js/town-beyond-north.js. The Wood Ring is laid log by log from RING (js/town-beyond-lay.js); RING.lane says how the lane runs, and what stops him follows from it.
- js/town-beyond-grow.js: trees and firs leaf by leaf, tufts of which no two neighbours are alike, spilled grain and straw. They stand for the country's own while its kit has only green ones.
- `thaw` in gpu/town-lands.js: in world.html no snow lies outside the North Gate; the town's own page still has its thin old snow there.
- West: city-road.js and js/town-beyond-west.js. The Ark is drawn from ARK (js/town-beyond-lay.js); its stage and ramp are ARK.floors. `sweep` there draws any timber along points.
- South: caravan-road.js and js/town-beyond-south.js. The Dyers' Eye is drawn from DYE (js/town-beyond-lay.js): rings, basins, stairs, DYE.floors. Its colours are `dyes(h)` in gpu/town-beyond-paint.js, h 0 to 4 round the wheel. The ground is sunk by `level` in the stretch.
- One shape many times out there is one draw: `many` in js/town-beyond-grow.js; `tufts` collects its rows and draws them at `.done()`.
- All four gates are in JOINED now, so no street has chains any more (js/place-town.js makes none then).
- The marsh's water is the open country's own: WATER in js/wild/dress/city-road.js (`banks`, all `still`). Let a creek fall gently all along (under 5 in 100 where he sees it from the road): steeper, or in steps, it turns white. The ground's paint gets the metres to the nearest bank as uv.x (js/town-beyond-west.js, `wet`).
- The clay pits follow from PITS in js/town-beyond-lay.js: levels (the hole in the land), floors (where he stands), walls and stair (js/town-beyond-south.js).
