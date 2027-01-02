# The kit of the First Green

Models for dressing the south-west mainland, in `game/vista/assets/world/green/<name>/<name>.glb`; `kit.json` beside them lists size, footprint, triangles and how to place each. **No beasts on anything**: the owner keeps the dinosaurs to the island. Same pipeline as the Lost Shore's sculpts (`tools/vista/shore/props/`).

Names come from `design/world/first-green/assets.md`; a variant is a file of its own, for the game draws a file as one thing. Done: the road's edge stones (`road_wall*`), tree ferns and cycads, the watchers, waystones, bridge, watch floor, the carvers' doorway, sledge, blocks, half-cut guardians and scaffold, the strangler fig, the Lone Fig and its inn, mangrove, reeds, turf and the temple road, the camp's tools, the work roof, raft and hull, the brook's stepping stones. `warm_room` and `stilt_house`. The first meadow outside the Shore Gate: grasses, herbs, bare earth, wallow, field wall, old road slabs, fallen drum, hay rack and heap, stump. The list is done. No roof in this game is ever taken off or made thin: houses keep what matters on an open floor on the camera's side (`front` in kit.json).

## Order

`HERO_MODULES=<folder with node_modules>` (gltf-transform, meshoptimizer, sharp); Python with numpy, scipy, Pillow and bpy.

1. `art/`: the painted pictures (ChatGPT, `make_image`); `_style.webp` is the piece of the approved fern road they follow. `TRIPO.md`: every generation.
2. `../shore/props/raw.mjs <raw>/<name>` unpacks a sculpt. `fit.mjs`: where its corners go; `quad` lays the four corners it really has onto a true rectangle, so the edge stones join. `thin.mjs <raw> <name>` makes the game's file (a copy of the shore's with its own list and folder).
3. Plants: `thin.mjs <raw> fern-trunk <raw>/fern-trunk/thin.glb`, `stem.py <raw>/fern-trunk <raw>/fern-trunk` (foot and shaft taken off as on a lathe), `leaves.py <leaves>` (side leaves cut out of a painted frond), `plants.mjs <raw> <leaves>`. Every crown is set by the numbers in `PLANTS`.
4. The watch floor and the bridge's paving: `flat.py <raw>/floor-bands <floor.npz>` (the carved panel as pictures), `floor.py <floor.npz> <flat>` (its courses bent round the half circle, wear laid over all), `sheet.mjs <flat>` (the game's files), `ropes.py <flat>` (the sledge's ropes), `rim.mjs <raw>` (the low wall, out of two edge stones). Do this before `thin.mjs` makes `bridge_span` and `guardian_headless`: they take their deck and their broken stone from `<flat>` (`SHEETS`).
   `camp.mjs <raw>` makes `camp_kit` out of its three sculpts.
5. `kit.mjs` writes `kit.json`. `look.py` a render without a window, `ingame.mjs <out.png> [road|watchers|giant] [distance]` one look in `world.html`, in the place of its test court; no file of the game is changed.

Leaves are matt on purpose (roughness .92 and .80): glossier ones turn white under the open country's sky.

`light.mjs` after every change of `great_fig`: its thinned copy for light and shade.

The great trees: `thin.mjs <raw> fig <raw>/fig/thin.glb` (so too great_fig, mangrove), `boughs.py <leaves>` (leaf pictures), `trees.mjs <raw> <leaves> [name ..]` (limbs, crowns, turf, reeds). Where the limbs were sawn off (middle, direction, radius in the sculpt's measures) stands in `cuts/`. The game's sun takes cut-out leaves for whole squares: turf and reeds stand without a shadow.

The first meadow: `thin.mjs` for `old_stump`, `hay_heap`, `hay_rack` and `hog_wallow` writes to `<raw>/<name>/thin.glb`, for the walls, slabs and drum straight into the game; `meadow.py <leaves>` (pictures of plants and earth), `meadow.mjs <raw> <leaves> [name ..]` (all else, and what grows round those four). `TINT` in it holds the plants down to the turf's green: under the open country's sun, without shadows, the painted colours stood bleached. `matt` in `fit.mjs` is the least roughness: wet mud below .7 turns white from above.

The Quarry King's court (`king_*`) and the carvers' yard: `thin.mjs <raw> king_groove ..` for what was sculpted (out of one sculpt `fit.mjs` makes two: whole slabs for the road, `king_scar*` with only the wound for the carved floor, its rim diving into the carving), `thin.mjs <raw> king_trunk <raw>/king_trunk/thin.glb`. The edge of a sheet of chips (`flat`, `tracks`) is never cut out of its picture: through such holes one saw the black gap under the sheet. It thins down under the ground and wears the floor's colour there. The chip heaps are broken out of `block`: `cleave` strikes a body along a plane and gives it a fresh face, `chunk` takes a piece of the block that way, `shard` a splinter (pictures `rock-rubble`, `rock-split`). Then `works.py <works> <plain> [words]` (pictures and models made by hand: ropes laid on the watchers, tracks, chips, heaps, timber, wedges, lashing; `<plain>` holds uncompressed copies of guardian, block, sledge and king_trunk, which it measures with rays) and `works.mjs <works> <raw> [names]` (the game's files). `ingame.mjs <out.png> king|yard`.

The yard's worked floor: `rock.py <works> <plain> [pictures|names]`, then `works.mjs`. Height fields with their steep parts under pictures of their own; the rock is square 3 of the land's `grounds.avif`, so the pieces run out into it unseen (after a change of the land's rock: `pictures` again). `works.mjs` and the world's `kit.mjs` want no part under eighty triangles. Put `+z` of a piece to the camera where kit.json says `front`.

The White Falls (`falls_*`, `bank_*`, `warm_*`): `falls.py <works> <plain> [pictures|names]`, then `works.mjs`; 0 is the water. `falls_lip` writes `falls_lip_water.json` here as well (where it pours, where pools stand), which `kit.mjs` copies into `kit.json`. Its material is drawn from both sides, for its beds fold over their own corners.

The Raftmakers' Cove (`cove_catch` `log_way` `raft_slip` `great_raft` `lashing_yard` `gourd_store` `sunk_raft` `raft_undone` `sea_chart`) and the banks for the near side of a river (`bank_*_near`, the same bank in a mirror): `cove.py <works> <plain> [pictures|names]`, then `works.mjs`. The game's eye stands at plan (+x, -z), so at the cove it looks from the land out to sea: what is to be read on a moored raft looks to -z.

The Ford (`ford_*`, `crab_*`): `ford.py <works> <plain> [pictures|names]`, then `works.mjs`; 0 is the sand under the water, which runs toward +z. `crab_cast` is cut out of the crab's own model, so build it again if that changes. A sheet whose inside is seen needs `both()`: the game does not draw backs, Blender does.

The camp's approach: `campside.py <works> <plain> [pictures|names]` (RAW: the folder with `fern-trunk/stem_c.png`), then `works.mjs`. Whatever lies flat against a frame leans far back: the sun there stands up the picture, and a steep frame that looks to the camera is in its own shade. `write_model` in `works.py` splits parts of under ninety triangles finer, for the world's `kit.mjs`.

## The Drowned Steps: the Last Step and the two carved walls

`steps.py` (with `steps_mouth.py`) carves them as numbers, `steps.mjs` packs them: `python steps.py <out> picture haul down laststep`, then `HERO_MODULES=<..> node steps.mjs <out>`. `picture` needs `split_c.png` and `split_n.png` of `works.py` (`WORKS=<folder>`).
They are a plain swap of `game/vista/assets/steps/frieze.glb` (nodes `haul`, `down`) and `laststep.glb`: same names, axes, places and footprint. `tools/vista/steps/props/frieze.py` no longer makes them; running it and `thin.mjs` again would put the old ones back.
- A wall is one grid of distances, 1.25 cm fine. People, waves, ferns and strands run into the stone, 35 cm deep from the field to the front.
- The sand lies .84 m up `down` and .62 m up `haul` (over their foot), just at high water. All that tells the story stands above it. Weed and barnacles go 34 cm over the sand, as far as the wave out of the Last Step throws them; then salt, then clean stone. If the sand is moved, change `sand` in `wall()`.
- Ferns are closed leaves. Thin ones, far apart, looked like ribs and spines from above.
- The Last Step keeps its crest of 6.6 x 4.2 m. New: on its dry side the glass stands up in claws, to 1.19 m over the foot (.46 before). Everything black lies within 1.17 of the crest, because `gpu/steps-paint.js` paints sand from there on.
- After any change: `node tools/vista/gpu/bake.mjs steps`.

## The rafts that were never finished, and the far raft

`rafts.py <works> <plain> raft_decking|raft_bed|great_raft_far` on top of `cove.py`. The two go through `works.mjs`; the far one through `far.mjs <works> great_raft_far 12000`, which writes every part's own colour into its corners and makes it one piece with one small picture. `raft_decking` and `raft_bed` stand at size 1 where the stand-in `raft` stood at .72 and .68.
`great_raft_far` is a file of its own with the corners of `great_raft`. Whoever draws it changes one for the other by distance (35 m and more).

## The reeds of the Slow Water

`reeds.py <folder>` (numpy only) then `reeds.mjs <folder>`: ten clumps and their `_far`. Every stem, leaf and head is geometry; a whole reed is one connected piece, so the world's list maker (`tools/vista/world/kit.mjs`) leaves out whole reeds with the distance. The material says MASK, the game's word for leaves (both sides, light through them, `sway`), but its picture has no hole in it.
`game/vista/assets/world/green/reeds.js` is how they are placed: `bed(box,ask,{on:{level}})` and `bank(line,ask,{on:{level}})`, where `ask(x,z)` gives the height wanted there.

## Hoard baskets and drift

In `ford.py`: `basket()` is woven (stakes, weft, rim of two strands), used by `hoard_baskets`, `hoard_basket_torn` and `crab_hoard`; `wrack_line`, `wrack_line_b` and `ford_wrack` lay bent reeds with `lying()` and weed with `trail()`. Never a row of even trails: from above it looks like ribs.

## The Watcher's House

`watch_face.py <folder> [face] [masks]` then `watch.mjs <folder>`: one human face as a function of heights, `face(u,v,eye,mouth,brow)`. It makes `drowned_face` and, with the eyes opened step by step, `watch_masks`, `watch_mask_wide` and `watch_mask_shut`; the fine relief is in their normal pictures. `watch_seat.py <works> <plain>` then `works.mjs .. watch_seat`.

## The Fern Steps

`HERO_MODULES=.. python fernsteps.py <works> <plain> [moss|names]` then `works.mjs <works> <raw> <names>`. Each stone is a volume (`Field`, a few centimetres to a cell; D < 0 is stone) with the White Falls' beds and joints (`beds`). `mossed` lays moss on it as a body, `stone` takes the skin off, bakes the shade of its hollows into the corners, thins it (`fernsteps.mjs`) and cuts the triangles along the line where the moss ends. `curtain` and `fern` are geometry: no cut-outs. Upright grain on a standing stone reads as a tree stump, four wedges round a lying one as a beast: neither again.

## The standing wave of the Last Step

`python steps.py <folder> picture` once (the glass), `python steps_wave.py <folder>`, then `HERO_MODULES=.. node steps_wave.mjs <folder>`: `game/vista/assets/steps/standing_wave.glb`. `wave` sweeps three sections (`RISE`, `CURL`, `FALL`: z, y for the whole height) along x under the outline `HIGH`; its outline is one peak by the stair and a long shoulder to nothing (4.4 m are needed only over x -2 to 2); past z 1.36 the wall hides him, and the crest breaks toward the eye, or one sees only a back: a dark lump. The foot and the foam (`apron`: a sheet with real holes, bubbles of two sizes in patches; one size reads as lace) lie on the ground as measured in `steps_ground.json`: stand the wave elsewhere and measure again. `wave_end` still is the old closed sheet (`sheet`: path, height, flutes as [width, strength]; section `SPINE`). The second script ends by looking along the lines of `cover` in `gpu/wild/under.js`: all 18 must be closed from -1.5 to 1.5, none at -5. Its foot, turn and nodes are at the head of `steps_wave.py`. Flutes of one width, evenly set, read as the plates on a beast's back: keep them few, unequal and raked.

## The climb to the back of the Carvers' Yard

`HERO_MODULES=.. python climb.py <works> <plain> [names]` then `works.mjs <works> <raw> <names>`. Measures of the Long Drag (45 in 100, grooves 1.5 m from the middle). Everything cut into rock wears the yard's `reef`; `cut` only on steep faces, for its pick marks read as straw on a flat top. Polished places are `polish` brought to the tone of `reef` (`EVEN`), or they read as patches. No turf on them: a green rim shows as a rectangle on any other ground; the rock simply goes under.

## The Lone Fig and the trodden plain

`HERO_MODULES=.. python figplain.py <works> <plain> [pictures|names]` then `works.mjs <works> <raw> <names>`. Volumes again (`stone` of `fernsteps.py`, with a second skin of turf and a `third` where a function of the place says so: the top of the Sunning Stone, the earth heaped on the roots). A picture of strata belongs on the flanks only: on a flat top it reads as timber. The worn patch is the same picture rubbed smooth: another picture there reads as a cloth. Folds in the bark: few, unequal, raked; evenly spaced they are ribs. Round heaps of earth at a root's ends read as paws. `blades` are real blades of grass, both sides with the light of the upper one. `great_root` takes the nearest point of each branch (`ROOTS`: x, z, height of the crest, half width; wall: it stands on the ground all the way down), so the bark runs along the wood. `grass_step`: near its cut ends all that is uneven fades into one section, so any two join; `joins` in kit.json says where. A root with branches to both sides reads as a beast lying down: branches leave toward the thin end only. The game throws shade from 520 triangles: a shallow hollow in a flat top gets a black patch, so the cat's place is colour, not depth.
